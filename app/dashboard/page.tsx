"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { auth, db, isBootstrappedAdminEmail } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import {
  Users,
  ShieldCheck,
  MessageSquare,
  SlidersHorizontal,
  LogOut,
  LogIn,
  UserPlus,
  Search,
  Calendar,
  Camera,
  Zap,
  Compass,
  User,
  ArrowRight,
  Wallet,
  MapPin,
  Radio,
  X,
  Home,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useMessagesStore } from "@/lib/stores/useMessages";
import { useProfileStore } from "@/lib/stores/useProfile";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { UserTier, getTierPermissions } from "@/lib/access";

// Components
import { TravelCrewHub } from "@/components/dashboard/TravelCrewHub";
import { SafetyDashboard } from "@/components/safety/SafetyDashboard";
import { ItineraryView } from "@/components/dashboard/ItineraryView";
import { MemoriesView } from "@/components/dashboard/MemoriesView";
import { CommunityFeed } from "@/components/dashboard/CommunityFeed";
import { LiveSpotsView } from "@/components/dashboard/LiveSpotsView";
import MessagesView from "@/components/messages/MessagesView";
import { ProfileSettings } from "@/components/dashboard/ProfileSettings";
import { TripBudgetTools } from "@/components/dashboard/TripBudgetTools";
import { KINS, type Kin } from "@/lib/data/kins";
import { destinations } from "@/lib/data";
import { subscribePublicProfiles, type PublicProfileRecord } from "@/lib/profiles/publicProfiles";
import {
  buildReputationMap,
  subscribePeerVouches,
  type PeerVouchRecord,
} from "@/lib/profiles/reputation";

type DashboardView = "explore" | "plans" | "messages" | "safety" | "profile";
type ExploreSubTab = "live" | "crew" | "pulse";
type PlansSubTab = "schedule" | "budget" | "memories";

const FEATURED_HUB_IDS = ["siargao", "el-nido", "cebu", "coron"] as const;

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAdmin: authIsAdmin } = useAuthContext();
  const isGuestAccount = !user;

  // For guests exploring the demo, allow switching between Guest, Member, and ID Verified
  const [previewTier, setPreviewTier] = useState<UserTier>("guest");
  const [activeTab, setActiveTab] = useState<DashboardView>("explore");
  const [exploreSubTab, setExploreSubTab] = useState<ExploreSubTab>("live");
  const [plansSubTab, setPlansSubTab] = useState<PlansSubTab>("schedule");
  const [selectedHub, setSelectedHub] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const profile = useProfileStore();
  const [firestoreIsAdmin, setFirestoreIsAdmin] = useState(false);
  const [liveProfiles, setLiveProfiles] = useState<PublicProfileRecord[]>([]);
  const [peerVouches, setPeerVouches] = useState<PeerVouchRecord[]>([]);
  const [chatTargetUid, setChatTargetUid] = useState<string | null>(null);
  const [chatTargetName, setChatTargetName] = useState<string | null>(null);

  const isAdmin = authIsAdmin || firestoreIsAdmin;
  const store = useMessagesStore();

  const effectiveTier: UserTier = isGuestAccount
    ? previewTier
    : isAdmin
    ? "admin"
    : profile.isVerified || profile.isLocalGuide
    ? "verified"
    : "member";

  const tierInfo = getTierPermissions(effectiveTier);

  const hubOptions = useMemo(() => {
    const allPh = destinations.filter((d) => d.id !== "philippines");
    const featured = FEATURED_HUB_IDS.map((id) =>
      allPh.find((d) => d.id === id)
    ).filter((d): d is NonNullable<typeof d> => Boolean(d));
    const more = allPh.filter(
      (d) => !(FEATURED_HUB_IDS as readonly string[]).includes(d.id)
    );
    return { featured, more, all: allPh };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setIsAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      const hubParam = params.get("hub");
      if (hubParam && destinations.some((d) => d.id === hubParam && d.id !== "philippines")) {
        setSelectedHub(hubParam);
      }
      if (tab === "hub" || tab === "crew") {
        setActiveTab("explore");
        setExploreSubTab("crew");
      } else if (tab === "explore" || tab === "live") {
        setActiveTab("explore");
        setExploreSubTab("live");
      } else if (tab === "pulse") {
        setActiveTab("explore");
        setExploreSubTab("pulse");
      } else if (tab === "budget") {
        setActiveTab("plans");
        setPlansSubTab("budget");
      } else if (tab === "memories") {
        setActiveTab("plans");
        setPlansSubTab("memories");
      } else if (tab === "itinerary" || tab === "plans") {
        setActiveTab("plans");
        setPlansSubTab("schedule");
      } else if (tab === "messages" || tab === "safety" || tab === "profile") {
        setActiveTab(tab);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        const providerPhoto = authUser.providerData?.find((p) => p?.photoURL)?.photoURL;
        const providerName = authUser.providerData?.find((p) => p?.displayName)?.displayName;
        useProfileStore.getState().updateProfile({
          name: authUser.displayName || providerName || authUser.email?.split("@")[0] || "Traveller",
          avatar: authUser.photoURL || providerPhoto || "",
          username: authUser.email?.split("@")[0] || "",
        });

        const bootstrappedAdmin = isBootstrappedAdminEmail(authUser.email);
        let adminFlag = bootstrappedAdmin;
        if (bootstrappedAdmin) {
          setFirestoreIsAdmin(true);
          useProfileStore.getState().updateProfile({ isVerified: true, isLocalGuide: true });
          useMessagesStore.getState().setVerified(true);
        }
        if (db) {
          try {
            const userDoc = await getDoc(doc(db, "users", authUser.uid));
            if (userDoc.exists()) {
              const userData = userDoc.data();
              if (userData?.role === "admin") {
                adminFlag = true;
              }
              useProfileStore.getState().updateProfile({
                isLocalGuide: bootstrappedAdmin || userData?.isLocalGuide === true,
                ...(bootstrappedAdmin || userData?.isVerified === true ? { isVerified: true } : {}),
              });
            }
          } catch (e) {
            console.error("Failed to check user role status", e);
          }
        }
        setFirestoreIsAdmin(adminFlag);
      } else {
        setFirestoreIsAdmin(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user?.uid) {
      setLiveProfiles([]);
      setPeerVouches([]);
      return;
    }
    const unsubProfiles = subscribePublicProfiles(
      (rows) => setLiveProfiles(rows.filter((p) => p.userId !== user.uid)),
      () => setLiveProfiles([])
    );
    const unsubVouches = subscribePeerVouches(
      (rows) => setPeerVouches(rows),
      () => setPeerVouches([])
    );
    return () => {
      unsubProfiles();
      unsubVouches();
    };
  }, [user?.uid]);

  const reputationMap = useMemo(
    () => buildReputationMap({ vouches: peerVouches }),
    [peerVouches]
  );

  const displayedKins: Kin[] = useMemo(() => {
    if (!user) return KINS;
    return liveProfiles.map((p): Kin => {
      const normalizedHub =
        typeof p.hubId === "string" && p.hubId.trim()
          ? p.hubId.trim()
          : "siargao";
      const rep = reputationMap[p.userId];
      return {
        id: p.userId,
        name: p.displayName,
        location: p.locationLabel || "Travelling in the Philippines",
        hubId: normalizedHub,
        vibe: p.vibe || "Solo Traveller",
        verified: p.isVerified,
        status: "online",
        image:
          p.avatarUrl ||
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=512&auto=format&fit=crop",
        lat: 9.7945,
        lng: 126.1585,
        trustCheck: {
          idAndLivenessVerified: p.isVerified,
          profileFaceMatched: p.isVerified,
          phoneVerified: p.isVerified,
          emergencyContactOnFile: false,
          completedTrips: rep?.hostedTotal ?? 0,
          mutualKins: [],
          safetyRating: rep && rep.vouchCount > 0 ? 5.0 : 0,
          videoIntroAvailable: false,
          ...(p.isVerified ? { verifiedDate: "Approved" } : {}),
        },
        vibeStats: {
          id: p.userId,
          rating: rep && rep.vouchCount > 0 ? 5.0 : 0,
          reviews: rep?.vouchCount ?? 0,
          tags: [],
          lastDiscovery: "",
        },
      };
    });
  }, [user, liveProfiles, reputationMap]);

  const handleTabChange = (
    tab: DashboardView,
    subTab?: ExploreSubTab | PlansSubTab
  ) => {
    setActiveTab(tab);
    setIsAccountMenuOpen(false);
    if (tab === "explore" && (subTab === "live" || subTab === "crew" || subTab === "pulse")) {
      setExploreSubTab(subTab);
    } else if (tab === "plans" && (subTab === "schedule" || subTab === "budget" || subTab === "memories")) {
      setPlansSubTab(subTab);
    }
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      let queryTab: string = tab;
      if (tab === "explore") {
        const nextExplore = (subTab === "live" || subTab === "crew" || subTab === "pulse") ? subTab : exploreSubTab;
        queryTab = nextExplore === "crew" ? "crew" : nextExplore === "pulse" ? "pulse" : "live";
      } else if (tab === "plans") {
        const nextPlans = (subTab === "schedule" || subTab === "budget" || subTab === "memories") ? subTab : plansSubTab;
        queryTab = nextPlans === "budget" ? "budget" : nextPlans === "memories" ? "memories" : "plans";
      }
      url.searchParams.set("tab", queryTab);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleHubChange = (hub: string) => {
    setSelectedHub(hub);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (hub === "all") {
        url.searchParams.delete("hub");
      } else {
        url.searchParams.set("hub", hub);
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  const showHeaderSearch =
    activeTab === "explore" && (exploreSubTab === "live" || exploreSubTab === "crew");

  const pageTitle =
    activeTab === "explore"
      ? "Community"
      : activeTab === "plans"
      ? "My Trip"
      : activeTab === "messages"
      ? "Messages"
      : activeTab === "safety"
      ? "Safety"
      : "Settings";

  const goToChat = (kinId: string) => {
    const matched = displayedKins.find((k) => k.id === kinId);
    setChatTargetUid(kinId);
    setChatTargetName(matched?.name || "Traveller");
    handleTabChange("messages");
  };

  const handleSignOut = async () => {
    try {
      if (auth && typeof auth.signOut === "function") {
        await auth.signOut();
      } else if (auth) {
        const { signOut } = await import("firebase/auth");
        await signOut(auth);
      }
      useProfileStore.getState().resetProfile();
      if (typeof window !== "undefined") {
        window.location.href = "/";
      }
    } catch (err) {
      console.error("Failed to sign out:", err);
    }
  };

  const totalUnread = user ? 0 : Object.values(store.sessions).reduce(
    (sum, session) =>
      sum + session.messages.filter((msg) => !msg.fromMe && msg.read === false).length,
    0
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col md:flex-row">
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate/10 flex-col p-6 space-y-8 fixed h-screen overflow-y-auto">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-slate tracking-tight whitespace-nowrap shrink-0 inline-flex items-baseline leading-none">
            <span>Travel</span>
            <span className="font-kin font-medium tracking-normal text-sunset text-[1.35em] leading-[0.85] pr-0.5">
              Kin
            </span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1.5" aria-label="Primary navigation">
          <SidebarItem
            active={activeTab === "explore"}
            onClick={() => handleTabChange("explore", exploreSubTab)}
            icon={Compass}
            label="Community"
          />
          <Link
            href="/destinations"
            className="w-full px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-slate/70 hover:bg-slate/5 hover:text-slate transition-all group"
          >
            <MapPin className="w-5 h-5 text-slate/65 group-hover:text-slate" strokeWidth={1.75} />
            <span className="text-sm tracking-tight">Destinations</span>
          </Link>
          <SidebarItem
            active={activeTab === "plans"}
            onClick={() => handleTabChange("plans", plansSubTab)}
            icon={Calendar}
            label="My Trip"
          />
          <SidebarItem
            active={activeTab === "messages"}
            onClick={() => handleTabChange("messages")}
            icon={MessageSquare}
            label="Messages"
            badge={totalUnread > 0 ? String(totalUnread) : undefined}
          />
          <SidebarItem
            active={activeTab === "safety"}
            onClick={() => handleTabChange("safety")}
            icon={ShieldCheck}
            label="Safety"
            className={activeTab === "safety" ? "bg-ocean text-white hover:bg-ocean" : "text-slate"}
          />
        </nav>

        <div className="pt-6 border-t border-slate/10 space-y-1.5">
          {isAdmin ? (
            <Link
              href="/admin"
              className="w-full px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-slate bg-slate/5 hover:bg-slate/10 transition-all"
            >
              <ShieldCheck className="w-5 h-5 text-sunset" strokeWidth={1.75} />
              <span className="text-sm tracking-tight">Admin</span>
            </Link>
          ) : effectiveTier === "verified" ? (
            <button
              type="button"
              onClick={() => handleTabChange("explore", "live")}
              className="w-full px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-slate/70 hover:bg-slate/5 hover:text-slate transition-all"
            >
              <Radio className="w-5 h-5 text-ocean" strokeWidth={1.75} />
              <span className="text-sm tracking-tight">Host a Trip</span>
            </button>
          ) : (
            <Link
              href="/verify?reason=local_guide"
              className="w-full px-4 py-3 rounded-xl flex items-center gap-3 font-bold text-slate/70 hover:bg-slate/5 hover:text-slate transition-all"
            >
              <ShieldCheck className="w-5 h-5 text-sunset" strokeWidth={1.75} />
              <span className="text-sm tracking-tight">Verify ID to Host</span>
            </Link>
          )}
          <SidebarItem
            active={activeTab === "profile"}
            onClick={() => handleTabChange("profile")}
            icon={SlidersHorizontal}
            label="Settings"
          />

          {isGuestAccount ? (
            <div className="pt-3 space-y-2">
              <Link
                href="/onboarding"
                className="w-full px-4 py-3 rounded-xl bg-sunset text-white flex items-center justify-center gap-2 text-sm font-bold shadow-sm hover:bg-sunset-dark transition-all"
              >
                <UserPlus className="w-4 h-4" strokeWidth={2} />
                <span>Join Free</span>
              </Link>
              <Link
                href="/login"
                className="w-full px-4 py-2.5 rounded-xl border border-slate/15 text-slate flex items-center justify-center gap-2 text-sm font-semibold hover:bg-slate/5 transition-all"
              >
                <LogIn className="w-4 h-4" strokeWidth={1.75} />
                <span>Sign In</span>
              </Link>
            </div>
          ) : (
            <SidebarItem
              icon={LogOut}
              label="Log Out"
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={handleSignOut}
            />
          )}
        </div>
      </aside>

      {/* Sidebar Spacer */}
      <div className="hidden md:block w-64 flex-shrink-0" />

      {/* ── Main Content Area ── */}
      <main className="flex-1 min-h-screen">
        {/* Guest Preview & Access Tier Bar (Light, Clean, Interactive for Demo) */}
        {isGuestAccount ? (
          <div className="bg-white text-slate px-6 md:px-10 py-3 border-b border-slate/10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate/75">
                <span className="font-bold text-slate">Preview Access Level:</span>
                <div className="inline-flex items-center p-0.5 bg-slate/5 border border-slate/10 rounded-lg">
                  {(
                    [
                      { id: "guest", label: "Guest" },
                      { id: "member", label: "Member" },
                      { id: "verified", label: "ID Verified" },
                    ] as const
                  ).map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setPreviewTier(role.id)}
                      className={cn(
                        "px-3 py-1 rounded-md text-xs font-bold transition-all whitespace-nowrap",
                        previewTier === role.id
                          ? "bg-slate text-white shadow-sm"
                          : "text-slate/70 hover:text-slate"
                      )}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>
                <span className="hidden xl:inline text-slate/60">
                  {previewTier === "guest" && "Browse freely. Create an account to share tips, personal stop ideas & photos."}
                  {previewTier === "member" && "Tips, personal stop ideas, photos & SOS free. Verify ID for crews, hosting, splits & 1:1 chat."}
                  {previewTier === "verified" && "Full access: Crew Trips, meetup/cost splits, hosting tours, Live Spots & 1:1 DMs."}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 rounded-lg border border-slate/15 text-xs font-semibold text-slate hover:bg-slate/5 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/onboarding"
                  className="px-4 py-1.5 rounded-lg bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Join Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ) : (
          effectiveTier === "member" && (
            <div className="bg-amber-50 text-amber-950 px-6 md:px-10 py-2.5 border-b border-amber-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-medium">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    <strong>Standard Member:</strong> Share local tips, personal stop ideas, photos &amp; use SOS free. Verify your ID to create/join crew trips, add meetup points or cost splits, host tours &amp; hangouts, unlock Live Spots, and send 1:1 messages.
                  </span>
                </div>
                <Link
                  href="/verify"
                  className="px-3.5 py-1.5 rounded-lg bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-colors shrink-0 w-fit"
                >
                  Verify ID Now
                </Link>
              </div>
            </div>
          )
        )}

        {/* Header: single non-wrapping row */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-md border-b border-slate/10 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link
              href="/"
              aria-label="Back to Travel Kin homepage"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate/5 hover:bg-slate/10 border border-slate/10 text-slate transition-colors shrink-0"
            >
              <Home className="w-4 h-4" strokeWidth={2} />
            </Link>
            <h1 className="text-lg sm:text-xl font-sans tracking-tight text-slate font-extrabold whitespace-nowrap shrink-0">
              {pageTitle}
            </h1>

            {activeTab === "explore" && (
              <div className="hidden sm:flex items-center gap-1.5 pl-3 border-l border-slate/10 min-w-0">
                <MapPin className="w-4 h-4 text-slate/55 shrink-0" strokeWidth={1.75} />
                <select
                  aria-label="Filter Community by destination"
                  value={selectedHub}
                  onChange={(e) => handleHubChange(e.target.value)}
                  className="bg-transparent text-sm font-bold text-slate outline-none cursor-pointer pr-1 truncate max-w-[200px]"
                >
                  <option value="all">All Islands</option>
                  <optgroup label="Featured Hubs">
                    {hubOptions.featured.map((hub) => (
                      <option key={hub.id} value={hub.id}>
                        {hub.title}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="More Destinations">
                    {hubOptions.more.map((hub) => (
                      <option key={hub.id} value={hub.id}>
                        {hub.title}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {showHeaderSearch && (
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate/55 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    exploreSubTab === "live"
                      ? "Search live spots..."
                      : "Search travellers..."
                  }
                  aria-label={
                    exploreSubTab === "live"
                      ? "Search live spots"
                      : "Search travellers"
                  }
                  className="py-1.5 pl-9 pr-8 w-44 lg:w-64 bg-[#F8F9FA] border border-slate/10 rounded-full text-sm text-slate placeholder:text-slate/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate/15 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate/50 hover:text-slate"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <div className="relative shrink-0" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                aria-label="Account menu"
                aria-expanded={isAccountMenuOpen}
                className={cn(
                  "w-9 h-9 relative rounded-xl overflow-hidden border transition-all flex-shrink-0 bg-slate/5 flex items-center justify-center",
                  activeTab === "profile" || isAccountMenuOpen
                    ? "border-sunset ring-2 ring-sunset/20"
                    : "border-slate/15 hover:border-slate/30"
                )}
              >
                {profile.avatar ? (
                  <Image
                    src={profile.avatar}
                    alt="Profile"
                    fill
                    sizes="36px"
                    referrerPolicy="no-referrer"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <span className="text-sm font-extrabold text-slate/60">
                    {(profile.name || (isGuestAccount ? "G" : "T")).slice(0, 1).toUpperCase()}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {isAccountMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2.5 w-56 bg-white rounded-2xl shadow-xl border border-slate/10 p-2 z-40"
                  >
                    <div className="px-3 py-2 border-b border-slate/10 mb-1">
                      <p className="text-sm font-bold text-slate truncate">
                        {effectiveTier === "guest" ? "Guest Preview" : (profile.name || "Traveller")}
                      </p>
                      <p className="text-xs text-slate/65 truncate inline-flex items-center gap-1 mt-0.5">
                        {(effectiveTier === "admin" || effectiveTier === "verified" || effectiveTier === "host") && (
                          <ShieldCheck className="w-3.5 h-3.5 text-green-600 shrink-0" />
                        )}
                        {tierInfo.label}
                      </p>
                    </div>
                    <Link
                      href="/"
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-slate/70 hover:bg-slate/5 hover:text-slate transition-colors"
                    >
                      <Home className="w-4 h-4" strokeWidth={1.75} />
                      Back to Home
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleTabChange("profile")}
                      className={cn(
                        "w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors",
                        activeTab === "profile" ? "bg-slate/5 text-slate" : "text-slate/70 hover:bg-slate/5 hover:text-slate"
                      )}
                    >
                      <User className="w-4 h-4" strokeWidth={1.75} />
                      Profile &amp; Settings
                    </button>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setIsAccountMenuOpen(false)}
                        className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-bold text-slate hover:bg-slate/5 transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-sunset" strokeWidth={1.75} />
                        Admin
                      </Link>
                    )}
                    <div className="h-px bg-slate/10 my-1" />
                    {isGuestAccount ? (
                      <div className="space-y-1">
                        <Link
                          href="/onboarding"
                          className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-bold text-sunset hover:bg-sunset/10 transition-colors"
                        >
                          <UserPlus className="w-4 h-4" strokeWidth={1.75} />
                          Join Free
                        </Link>
                        <Link
                          href="/login"
                          className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-slate hover:bg-slate/5 transition-colors"
                        >
                          <LogIn className="w-4 h-4" strokeWidth={1.75} />
                          Sign In
                        </Link>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" strokeWidth={1.75} />
                        Log Out
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Mobile-only compact Destination + Search strip for Community */}
        {activeTab === "explore" && (
          <div className="sm:hidden px-4 py-2.5 bg-white border-b border-slate/10 flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8F9FA] border border-slate/10 min-w-0 shrink-0 max-w-[46%]">
              <MapPin className="w-3.5 h-3.5 text-slate/55 shrink-0" />
              <select
                aria-label="Filter Community by destination"
                value={selectedHub}
                onChange={(e) => handleHubChange(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate outline-none truncate w-full"
              >
                <option value="all">All Islands</option>
                {hubOptions.featured.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.title}
                  </option>
                ))}
                {hubOptions.more.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.title}
                  </option>
                ))}
              </select>
            </div>
            {showHeaderSearch && (
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate/55 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={exploreSubTab === "live" ? "Search spots..." : "Search travellers..."}
                  aria-label={exploreSubTab === "live" ? "Search live spots" : "Search travellers"}
                  className="w-full py-1.5 pl-8 pr-7 bg-[#F8F9FA] border border-slate/10 rounded-lg text-xs text-slate placeholder:text-slate/50 focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate/50 hover:text-slate"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Dynamic Content */}
        <div className="p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            {activeTab === "explore" && (
              <motion.div
                key="explore"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Community Sub-navigation: Activity-first (Live Now default) */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="inline-flex items-center p-1 bg-white border border-slate/10 rounded-xl shadow-sm max-w-full w-full sm:w-auto overflow-x-auto scrollbar-hide">
                    <button
                      type="button"
                      onClick={() => handleTabChange("explore", "live")}
                      className={cn(
                        "flex-1 sm:flex-none justify-center px-2.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0",
                        exploreSubTab === "live"
                          ? "bg-slate text-white"
                          : "text-slate/65 hover:text-slate"
                      )}
                    >
                      <Radio className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.75} />
                      Live Now
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTabChange("explore", "crew")}
                      className={cn(
                        "flex-1 sm:flex-none justify-center px-2.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0",
                        exploreSubTab === "crew"
                          ? "bg-slate text-white"
                          : "text-slate/65 hover:text-slate"
                      )}
                    >
                      <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.75} />
                      Travellers
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTabChange("explore", "pulse")}
                      className={cn(
                        "flex-1 sm:flex-none justify-center px-2.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0",
                        exploreSubTab === "pulse"
                          ? "bg-slate text-white"
                          : "text-slate/65 hover:text-slate"
                      )}
                    >
                      <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.75} />
                      Group Board
                    </button>
                  </div>

                  <Link
                    href="/destinations"
                    className="md:hidden inline-flex items-center gap-1 text-xs font-bold text-ocean hover:underline whitespace-nowrap shrink-0"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Destinations
                  </Link>
                </div>

                {exploreSubTab === "live" ? (
                  <LiveSpotsView
                    tier={effectiveTier}
                    userId={user?.uid ?? null}
                    displayName={
                      profile.name ||
                      user?.displayName ||
                      user?.email?.split("@")[0] ||
                      "Traveller"
                    }
                    isLocalGuide={profile.isLocalGuide}
                    isAdmin={isAdmin}
                    hubFilter={selectedHub}
                    onHubChange={handleHubChange}
                    searchQuery={searchQuery}
                    onClearSearch={() => setSearchQuery("")}
                    reputationMap={reputationMap}
                    peerVouches={peerVouches}
                  />
                ) : exploreSubTab === "crew" ? (
                  <TravelCrewHub
                    kins={displayedKins}
                    onChat={goToChat}
                    tier={effectiveTier}
                    userId={user?.uid ?? null}
                    displayName={
                      profile.name ||
                      user?.displayName ||
                      user?.email?.split("@")[0] ||
                      "Traveller"
                    }
                    selectedHub={selectedHub}
                    onHubChange={handleHubChange}
                    searchQuery={searchQuery}
                    onClearSearch={() => setSearchQuery("")}
                    onSwitchToLive={() => handleTabChange("explore", "live")}
                    reputationMap={reputationMap}
                    peerVouches={peerVouches}
                  />
                ) : (
                  <CommunityFeed
                    tier={effectiveTier}
                    currentUserId={user?.uid ?? null}
                    currentUserName={
                      profile.name ||
                      user?.displayName ||
                      user?.email?.split("@")[0] ||
                      "Traveller"
                    }
                    currentUserAvatar={profile.avatar || user?.photoURL || ""}
                    selectedHub={selectedHub}
                    isAdmin={isAdmin}
                    reputationMap={reputationMap}
                  />
                )}
              </motion.div>
            )}

            {activeTab === "plans" && (
              <motion.div
                key="plans"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="inline-flex items-center p-1 bg-white border border-slate/10 rounded-xl shadow-sm max-w-full overflow-x-auto scrollbar-hide">
                  <button
                    type="button"
                    onClick={() => handleTabChange("plans", "schedule")}
                    className={cn(
                      "px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0",
                      plansSubTab === "schedule"
                        ? "bg-slate text-white"
                        : "text-slate/65 hover:text-slate"
                    )}
                  >
                    <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    Trip Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabChange("plans", "budget")}
                    className={cn(
                      "px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0",
                      plansSubTab === "budget"
                        ? "bg-slate text-white"
                        : "text-slate/65 hover:text-slate"
                    )}
                  >
                    <Wallet className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    Currency &amp; Split
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabChange("plans", "memories")}
                    className={cn(
                      "px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap shrink-0",
                      plansSubTab === "memories"
                        ? "bg-slate text-white"
                        : "text-slate/65 hover:text-slate"
                    )}
                  >
                    <Camera className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    Trip Photos
                  </button>
                </div>

                {plansSubTab === "schedule" ? (
                  <ItineraryView
                    tier={effectiveTier}
                    currentUserId={user?.uid ?? null}
                    currentUserName={
                      profile.name ||
                      user?.displayName ||
                      user?.email?.split("@")[0] ||
                      "Traveller"
                    }
                    selectedHub={selectedHub}
                    isAdmin={isAdmin}
                  />
                ) : plansSubTab === "budget" ? (
                  <TripBudgetTools />
                ) : (
                  <MemoriesView tier={effectiveTier} />
                )}
              </motion.div>
            )}

            {activeTab === "safety" && (
              <motion.div
                key="safety"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <SafetyDashboard tier={effectiveTier} />
              </motion.div>
            )}

            {activeTab === "messages" && (
              <motion.div
                key="messages"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <MessagesView
                  onVerify={() => router.push("/verify?reason=direct_message")}
                  tier={effectiveTier}
                  currentUserId={user?.uid ?? null}
                  currentUserName={
                    profile.name ||
                    user?.displayName ||
                    user?.email?.split("@")[0] ||
                    "Traveller"
                  }
                  currentUserAvatar={profile.avatar || user?.photoURL || ""}
                  initialTargetUid={chatTargetUid}
                  initialTargetName={chatTargetName}
                  onClearInitialTarget={() => {
                    setChatTargetUid(null);
                    setChatTargetName(null);
                  }}
                />
              </motion.div>
            )}

            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ProfileSettings
                  tier={effectiveTier}
                  reputation={user?.uid ? reputationMap[user.uid] ?? null : null}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* ── Mobile Navigation ── */}
      <nav aria-label="Mobile navigation" className="md:hidden sticky bottom-0 left-0 right-0 min-h-[4.5rem] py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-white border-t border-slate/10 flex items-center justify-around px-2 sm:px-4 z-30">
        <MobileNavItem active={activeTab === "explore"} onClick={() => handleTabChange("explore", exploreSubTab)} icon={Compass} label="Community" />
        <MobileNavItem active={activeTab === "plans"} onClick={() => handleTabChange("plans", plansSubTab)} icon={Calendar} label="My Trip" />
        <MobileNavItem active={activeTab === "messages"} onClick={() => handleTabChange("messages")} icon={MessageSquare} label="Messages" badge={totalUnread} />
        <MobileNavItem active={activeTab === "safety"} onClick={() => handleTabChange("safety")} icon={ShieldCheck} label="Safety" />
      </nav>
    </div>
  );
}

/* ── UI COMPONENTS ── */

function SidebarItem({ icon: Icon, label, active, onClick, className, badge }: {
  icon: React.ElementType; label: string; active?: boolean;
  onClick?: () => void; className?: string; badge?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full px-4 py-3 rounded-xl flex items-center justify-between gap-3 font-bold transition-all group",
        active ? "bg-slate text-white shadow-sm" : "text-slate/70 hover:bg-slate/5 hover:text-slate",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className={cn("w-5 h-5", active ? "text-white" : "text-slate/65 group-hover:text-slate")} strokeWidth={1.75} />
        <span className="text-sm tracking-tight">{label}</span>
      </div>
      {badge && (
        <span className={cn(
          "px-2 py-0.5 text-xs rounded-md font-bold tabular-nums",
          active ? "bg-white/20 text-white" : "bg-slate/10 text-slate"
        )}>
          {badge}
        </span>
      )}
    </button>
  );
}

function MobileNavItem({ icon: Icon, label, active, onClick, badge }: {
  icon: React.ElementType; label: string; active?: boolean; onClick?: () => void; badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 p-2 rounded-xl transition-all relative",
        active ? "text-sunset" : "text-slate/65"
      )}
    >
      <div className="relative">
        <Icon className="w-5 h-5" strokeWidth={1.75} />
        {typeof badge === "number" && badge > 0 && (
          <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-sunset text-white text-xs font-bold tabular-nums flex items-center justify-center">
            {badge}
          </span>
        )}
      </div>
      <span className="text-xs font-bold">{label}</span>
    </button>
  );
}
