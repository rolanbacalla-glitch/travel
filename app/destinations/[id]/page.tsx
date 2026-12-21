"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calendar,
  Check,
  Compass,
  Heart,
  MapPin,
  Plane,
  Share2,
  ShieldCheck,
  Utensils,
  Wifi,
  Wallet,
  Bus,
  Sun,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import {
  destinations as fallbackDestinations,
  type DestinationMetadata,
} from "@/lib/data";
import {
  getDestinationFieldGuide,
  getDestinationSpendTier,
  SPEND_TIER_DESCRIPTIONS,
  type DestinationFieldGuide,
} from "@/lib/data/destinationGuides";
import { getFestivalsForDestination } from "@/lib/data/festivals";
import { cn } from "@/lib/utils";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  getCachedDestination,
  setCachedDestination,
} from "@/lib/destinations/cache";
import { trackEvent } from "@/lib/analytics";

const SAVED_STORAGE_KEY = "travelkin_saved_destinations";

const STALE_IMAGE_SIGNATURES = [
  "1540979388789-6cee28a1cdc9",
  "pexels-photo-20788066",
  "1516690561799-46d8f74f9abf",
];

const GENERIC_GALLERY_SIGNATURES = [
  "pexels-photo-13874296",
  "pexels-photo-3533659",
  "pexels-photo-13518466",
];

function isStaleImage(url?: string): boolean {
  if (!url) return true;
  return STALE_IMAGE_SIGNATURES.some((sig) => url.includes(sig));
}

function isLegacyGenericGallery(id: string, gallery?: string[]): boolean {
  if (!gallery || gallery.length === 0) return true;
  if (id === "siargao" || id === "el-nido" || id === "coron") return false;
  return gallery.every((url) =>
    GENERIC_GALLERY_SIGNATURES.some((sig) => url.includes(sig))
  );
}

function buildFallbackGuide(dest: DestinationMetadata): DestinationFieldGuide {
  return {
    idealStay: "3 – 5 days",
    bestMonths: dest.survivalGuide?.bestTime?.split("(")[0]?.trim() || "Dec – May",
    entryHub: dest.region || "Philippines",
    pace: dest.vibe || "Balanced & flexible",
    overviewHeadline: `Explore ${dest.title} at your own pace with practical local insight.`,
    overviewParagraphs: [
      dest.description ||
        `${dest.title} offers a distinct slice of ${dest.region}. Explore independently by day and connect with verified solo travellers when you want to split transport or guides.`,
    ],
    landmarks: [],
    activities: [],
    whereToStay: [],
    localFood: [],
    sampleFlow: [],
    logistics: {
      gettingThere: `Reach ${dest.title} via the main regional airport or ferry hub in ${dest.region}.`,
      gettingAround:
        dest.survivalGuide?.transport ||
        "Local tricycles, accredited drivers, and walkable town centres.",
      bestTime:
        dest.survivalGuide?.bestTime || "December to May (dry season across most regions).",
      connectivity:
        dest.survivalGuide?.connectivity || "4G/LTE in town centres; download offline maps ahead.",
      cashAndAtms:
        dest.survivalGuide?.cash || "Carry PHP cash alongside a backup bank card.",
      medicalAndSafety:
        "Save local emergency numbers (911) and verify your accommodation's nearest clinic on arrival.",
      localTip:
        "Confirm transport fares upfront and share your daily route check-in with a trusted contact.",
    },
    soloFitSummary: `Well-suited for independent travellers who enjoy ${dest.vibe.toLowerCase()} routes.`,
    budgetNote:
      "Local spend varies with your accommodation style, season, and whether you share boats or vans with a crew.",
  };
}

export default function DestinationDetail() {
  const { id } = useParams();
  const destId = typeof id === "string" ? id : Array.isArray(id) ? id[0] : "";

  const initialDestination = React.useMemo(() => {
    if (!destId) return null;
    const cached = getCachedDestination(destId);
    const fallback = fallbackDestinations.find((d) => d.id === destId);
    const guide = getDestinationFieldGuide(destId);
    if (cached) {
      return {
        ...(fallback || ({} as DestinationMetadata)),
        ...cached,
        fieldGuide: guide ?? fallback?.fieldGuide,
      } as DestinationMetadata;
    }
    if (fallback) {
      return { ...fallback, fieldGuide: guide } as DestinationMetadata;
    }
    return null;
  }, [destId]);

  const [destination, setDestination] = useState<DestinationMetadata | null>(initialDestination);
  const [loading, setLoading] = useState(!initialDestination);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"guide" | "logistics">("guide");
  const [activityFilter, setActivityFilter] = useState<
    "all" | "Great Solo" | "Better with a Crew"
  >("all");
  const [isSaved, setIsSaved] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];

  useEffect(() => {
    if (!destId) return;
    if (initialDestination) {
      setDestination(initialDestination);
      setLoading(false);
    }

    const fetchDestination = async () => {
      try {
        const fallback = fallbackDestinations.find((d) => d.id === destId);
        const guide = getDestinationFieldGuide(destId);

        if (!db) {
          if (fallback) setDestination({ ...fallback, fieldGuide: guide });
          else setDestination(null);
          return;
        }

        const docRef = doc(db, "destinations", destId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const remote = docSnap.data() as Partial<DestinationMetadata>;
          const mergedImage =
            remote.image && !isStaleImage(remote.image)
              ? remote.image
              : fallback?.image || remote.image || "/images/siargao.png";

          const mergedGallery =
            remote.gallery && !isLegacyGenericGallery(destId, remote.gallery)
              ? remote.gallery
              : fallback?.gallery || [];

          const mergedDest = {
            ...(fallback || ({} as DestinationMetadata)),
            ...remote,
            id: docSnap.id,
            image: mergedImage,
            gallery: mergedGallery,
            fieldGuide: guide ?? fallback?.fieldGuide,
          } as DestinationMetadata;

          setDestination(mergedDest);
          setCachedDestination(destId, {
            ...remote,
            id: docSnap.id,
            image: mergedImage,
            gallery: mergedGallery,
          });
        } else if (fallback) {
          setDestination({ ...fallback, fieldGuide: guide });
        } else {
          setDestination(null);
        }
      } catch {
        const fallback = fallbackDestinations.find((d) => d.id === destId);
        const guide = getDestinationFieldGuide(destId);
        if (fallback) setDestination({ ...fallback, fieldGuide: guide });
        else if (!initialDestination) setDestination(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDestination();
  }, [destId, initialDestination]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!destId || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      setIsSaved(Array.isArray(list) && list.includes(destId));
    } catch {
      setIsSaved(false);
    }
  }, [destId]);

  useEffect(() => {
    if (!destination?.id) return;
    trackEvent("destination_view", {
      destination_id: String(destination.id),
      region: String(destination.region || ""),
      tag: String(destination.tag || ""),
    });
  }, [destination?.id, destination?.region, destination?.tag]);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxImage]);

  const guide = useMemo(() => {
    if (!destination) return null;
    return (
      destination.fieldGuide ||
      getDestinationFieldGuide(destination.id) ||
      buildFallbackGuide(destination)
    );
  }, [destination]);

  const spendTier = useMemo(() => {
    if (!destination || !guide) return null;
    return getDestinationSpendTier(destination.id, guide.budgetNote);
  }, [destination, guide]);

  const destinationFestivals = useMemo(() => {
    if (!destination) return [];
    return guide?.festivals && guide.festivals.length > 0
      ? guide.festivals
      : getFestivalsForDestination(destination.id);
  }, [destination, guide]);

  const similarDestinations = useMemo(() => {
    if (!destination) return [];
    const candidates = fallbackDestinations.filter(
      (d) => d.id !== destination.id && (destination.id === "philippines" || d.id !== "philippines")
    );
    const scored = candidates.map((d) => {
      let score = 0;
      if (d.tag === destination.tag) score += 2;
      if (d.region === destination.region) score += 2;
      return { dest: d, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((s) => s.dest);
  }, [destination]);

  const handleToggleSave = () => {
    if (!destination || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      const next = list.includes(destination.id)
        ? list.filter((item) => item !== destination.id)
        : [...list, destination.id];
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      const nowSaved = next.includes(destination.id);
      setIsSaved(nowSaved);
      trackEvent("destination_save_toggle", {
        destination_id: destination.id,
        saved: nowSaved,
      });
    } catch {
      setIsSaved((prev) => !prev);
    }
  };

  const handleShare = async () => {
    if (!destination || typeof window === "undefined") return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${destination.title} — Travel Kin Field Guide`,
          text: destination.tagline,
          url,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2400);
      }
      trackEvent("destination_share", { destination_id: destination.id });
    } catch {
      // User cancelled native share sheet or clipboard unavailable
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-sm font-medium text-slate/65">
        Loading destination guide…
      </div>
    );
  }

  if (!destination || !guide) {
    notFound();
  }

  const titleParts = destination.title.split(" ");
  const firstPart = titleParts.slice(0, -1).join(" ").replace(/,\s*$/, "");
  const lastPart = titleParts[titleParts.length - 1];

  const filteredActivities =
    activityFilter === "all"
      ? guide.activities
      : guide.activities.filter((a) => a.format === activityFilter);

  const hasVerifiedGallery =
    Array.isArray(destination.gallery) && destination.gallery.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        isScrolled={isScrolled}
        navLinks={navLinks}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navLinks={navLinks}
      />

      <main>
        {/* ── Full Screen Hero ── */}
        <section className="relative min-h-screen w-full overflow-hidden bg-slate flex flex-col justify-between pt-28 sm:pt-32">
          <Image
            src={destination.image}
            alt={destination.title}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate/85 via-slate/45 to-slate/95 z-10" />
          <div className="absolute inset-0 bg-black/20 z-10" />

          {/* Hero Utility Bar */}
          <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center gap-3">
            <Link
              href="/destinations"
              className="group inline-flex items-center gap-2 px-3.5 sm:px-5 py-2.5 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/20 hover:bg-white hover:text-slate transition-all whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-widest">
                Back<span className="hidden sm:inline"> to Explore</span>
              </span>
            </Link>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share destination"
                className="inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/20 hover:bg-white hover:text-slate transition-all text-xs font-semibold whitespace-nowrap"
              >
                {shareCopied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Link copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Share</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleToggleSave}
                aria-label={isSaved ? "Remove from saved destinations" : "Save destination"}
                aria-pressed={isSaved}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2.5 backdrop-blur-md rounded-full border transition-all text-xs font-semibold whitespace-nowrap",
                  isSaved
                    ? "bg-sunset border-sunset text-white"
                    : "bg-white/10 border-white/20 text-white hover:bg-white hover:text-sunset"
                )}
              >
                <Heart className={cn("w-4 h-4", isSaved && "fill-current")} />
                <span className="hidden sm:inline">{isSaved ? "Saved" : "Save"}</span>
              </button>
            </div>
          </div>

          {/* Centered Staggered Hero Title */}
          <div className="relative z-20 w-full max-w-5xl mx-auto px-6 flex-1 flex flex-col justify-center items-center text-center py-12">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lagoon-light/15 border border-lagoon-light/35 text-lagoon-light text-xs sm:text-sm font-bold tracking-widest uppercase mb-6 sm:mb-8 backdrop-blur-md"
            >
              {destination.region} · {destination.subtitle || destination.tag}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-[40px] sm:text-5xl lg:text-[64px] font-bold text-white mb-6 leading-[1.1] tracking-tight drop-shadow-sm [text-wrap:balance]"
            >
              {firstPart ? (
                <>
                  {firstPart}
                  <span className="block font-script font-normal tracking-normal text-lagoon-light text-[58px] sm:text-[78px] lg:text-[98px] leading-[1.08] mt-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                    {lastPart}
                  </span>
                </>
              ) : (
                <span className="block font-script font-normal tracking-normal text-lagoon-light text-[64px] sm:text-[86px] lg:text-[108px] leading-[1.08] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                  {destination.title}
                </span>
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-lg md:text-xl text-white/85 max-w-2xl mx-auto leading-relaxed font-medium"
            >
              {destination.tagline}
            </motion.p>
          </div>

          {/* At-a-Glance Strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="relative z-20 border-t border-white/10 bg-white/5 backdrop-blur-xl"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-7 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-white text-center">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-white/65 tracking-wide">
                  Ideal Stay
                </p>
                <p className="text-sm sm:text-base lg:text-lg font-bold text-lagoon-light mt-1 tabular-nums">
                  {guide.idealStay}
                </p>
              </div>
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-white/65 tracking-wide">
                  Best Months
                </p>
                <p className="text-sm sm:text-base lg:text-lg font-bold text-lagoon-light mt-1">
                  {guide.bestMonths}
                </p>
              </div>
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-white/65 tracking-wide">
                  Main Entry Hub
                </p>
                <p className="text-sm sm:text-base lg:text-lg font-bold text-white mt-1 leading-snug">
                  {guide.entryHub}
                </p>
              </div>
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-white/65 tracking-wide">
                  Pace &amp; Rhythm
                </p>
                <p className="text-sm sm:text-base lg:text-lg font-bold text-white mt-1 leading-snug">
                  {guide.pace}
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ── Main Content Section ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-24">
          {/* Dual-Mode Switcher + Section Jump Links */}
          <div className="mb-10 sm:mb-14 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 pb-6 border-b border-slate/10">
            <div
              role="tablist"
              aria-label="Destination guide sections"
              className="flex sm:inline-flex items-center p-1 bg-white border border-slate/10 rounded-xl shadow-sm w-full sm:w-fit"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "guide"}
                onClick={() => setViewMode("guide")}
                className={cn(
                  "flex-1 sm:flex-initial justify-center px-3 sm:px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap",
                  viewMode === "guide"
                    ? "bg-slate text-white shadow-sm"
                    : "text-slate/65 hover:text-slate"
                )}
              >
                <Compass className="w-4 h-4 text-lagoon-light shrink-0" />
                <span>
                  Field Guide<span className="hidden sm:inline"> &amp; Landmarks</span>
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "logistics"}
                onClick={() => setViewMode("logistics")}
                className={cn(
                  "flex-1 sm:flex-initial justify-center px-3 sm:px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap",
                  viewMode === "logistics"
                    ? "bg-slate text-white shadow-sm"
                    : "text-slate/65 hover:text-slate"
                )}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  Getting There<span className="hidden sm:inline"> &amp; Safety</span>
                </span>
              </button>
            </div>

            {viewMode === "guide" ? (
              <nav
                aria-label="On this page"
                className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-slate/65"
              >
                {guide.landmarks.length > 0 && (
                  <a href="#landmarks" className="hover:text-sunset transition-colors whitespace-nowrap">
                    Landmarks
                  </a>
                )}
                {guide.activities.length > 0 && (
                  <a href="#things-to-do" className="hover:text-sunset transition-colors whitespace-nowrap">
                    What to Do
                  </a>
                )}
                {guide.whereToStay.length > 0 && (
                  <a href="#where-to-stay" className="hover:text-sunset transition-colors whitespace-nowrap">
                    Where to Stay
                  </a>
                )}
                {guide.sampleFlow.length > 0 && (
                  <a href="#sample-flow" className="hover:text-sunset transition-colors whitespace-nowrap">
                    Sample Flow
                  </a>
                )}
                {destinationFestivals.length > 0 && (
                  <a href="#festivals" className="hover:text-sunset transition-colors whitespace-nowrap">
                    Festivals &amp; Events
                  </a>
                )}
              </nav>
            ) : (
              <p className="text-sm text-slate/65 font-medium">
                Tailored transit, connectivity, cash, and safety notes for {destination.title}.
              </p>
            )}
          </div>

          {viewMode === "logistics" ? (
            /* ── Tailored Getting There & Safety View ── */
            <div className="space-y-10">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="p-7 bg-white border border-slate/10 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-ocean">
                    <Plane className="w-4 h-4 shrink-0" />
                    <span>Getting There</span>
                  </div>
                  <p className="text-sm text-slate/80 leading-relaxed">
                    {guide.logistics.gettingThere}
                  </p>
                </div>

                <div className="p-7 bg-white border border-slate/10 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-ocean">
                    <Bus className="w-4 h-4 shrink-0" />
                    <span>Getting Around Locally</span>
                  </div>
                  <p className="text-sm text-slate/80 leading-relaxed">
                    {guide.logistics.gettingAround}
                  </p>
                </div>

                <div className="p-7 bg-white border border-slate/10 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-ocean">
                    <Sun className="w-4 h-4 shrink-0" />
                    <span>Best Time &amp; Weather</span>
                  </div>
                  <p className="text-sm text-slate/80 leading-relaxed">
                    {guide.logistics.bestTime}
                  </p>
                </div>

                <div className="p-7 bg-white border border-slate/10 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-ocean">
                    <Wifi className="w-4 h-4 shrink-0" />
                    <span>Connectivity &amp; SIMs</span>
                  </div>
                  <p className="text-sm text-slate/80 leading-relaxed">
                    {guide.logistics.connectivity}
                  </p>
                </div>

                <div className="p-7 bg-white border border-slate/10 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-ocean">
                    <Wallet className="w-4 h-4 shrink-0" />
                    <span>Cash &amp; ATMs</span>
                  </div>
                  <p className="text-sm text-slate/80 leading-relaxed">
                    {guide.logistics.cashAndAtms}
                  </p>
                  {spendTier && (
                    <div className="pt-3 border-t border-slate/10 space-y-1">
                      <p className="text-xs font-semibold text-slate/80">
                        Spend tier:{" "}
                        <span className="text-ocean">{spendTier}</span>
                      </p>
                      <p className="text-xs text-slate/65 leading-relaxed">
                        {SPEND_TIER_DESCRIPTIONS[spendTier]}
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-7 bg-white border border-slate/10 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-sunset">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Medical &amp; Solo Safety</span>
                  </div>
                  <p className="text-sm text-slate/80 leading-relaxed">
                    {guide.logistics.medicalAndSafety}
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/dashboard?tab=safety"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sunset hover:underline"
                    >
                      Open Safety Tools
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {destinationFestivals.length > 0 && (
                <div className="p-6 sm:p-7 bg-white border border-slate/10 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-sunset">
                        Seasonal Booking &amp; Crowd Advisory
                      </p>
                      <h3 className="text-lg font-bold text-slate">
                        Major Events Affecting {destination.title}
                      </h3>
                    </div>
                    <Link
                      href="/guides#festivals"
                      className="text-xs font-semibold text-ocean hover:underline whitespace-nowrap"
                    >
                      View full 12-month calendar →
                    </Link>
                  </div>
                  <div className="divide-y divide-slate/10 border-t border-slate/10">
                    {destinationFestivals.map((event) => (
                      <div key={event.id} className="py-4 grid md:grid-cols-12 gap-3 text-sm">
                        <div className="md:col-span-4 space-y-0.5">
                          <p className="font-bold text-slate">{event.name}</p>
                          <p className="text-xs text-slate/60">
                            {event.monthLabel} · {event.crowdLevel}
                          </p>
                        </div>
                        <div className="md:col-span-8 space-y-1">
                          <p className="text-xs font-semibold text-sunset">
                            {event.bookingLeadTime}
                          </p>
                          <p className="text-slate/75 leading-relaxed">
                            {event.soloSafetyTip}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-7 sm:p-8 bg-slate text-white rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs font-semibold text-lagoon-light tracking-wide">
                    Practical Local Note · {destination.title}
                  </p>
                  <p className="text-base sm:text-lg text-white/90 leading-relaxed">
                    {guide.logistics.localTip}
                  </p>
                </div>
                <Link
                  href={`/dashboard?tab=hub&hub=${destination.id}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  Find Crew for {destination.title}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            /* ── Field Guide & Landmarks View ── */
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              {/* Left 8 Columns: Real Destination Guide */}
              <div className="lg:col-span-8 space-y-14 sm:space-y-20">
                {/* 01. Overview */}
                <div className="space-y-6">
                  <p className="text-sm font-semibold text-ocean">
                    01. About {destination.title}
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate leading-tight [text-wrap:balance]">
                    {guide.overviewHeadline}
                  </h2>
                  <div className="space-y-4 text-base sm:text-lg text-slate/80 leading-relaxed max-w-prose">
                    {guide.overviewParagraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-slate/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                    <p className="text-slate/75">
                      <span className="font-semibold text-slate">Solo fit:</span>{" "}
                      {guide.soloFitSummary}
                    </p>
                  </div>
                </div>

                {/* 02. Must-See Landmarks & Where to Go */}
                {guide.landmarks.length > 0 && (
                  <div id="landmarks" className="space-y-8 scroll-mt-28">
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-ocean">
                        02. Where to Go
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate">
                        Key Landmarks &amp; Must-See Places
                      </h3>
                    </div>

                    <div className="divide-y divide-slate/10 border-t border-b border-slate/10">
                      {guide.landmarks.map((landmark, idx) => (
                        <div
                          key={landmark.name}
                          className="py-6 sm:py-7 grid sm:grid-cols-12 gap-4 sm:gap-6 items-start"
                        >
                          <div className="sm:col-span-1 text-sm font-bold text-sunset tabular-nums pt-0.5">
                            {String(idx + 1).padStart(2, "0")}
                          </div>
                          <div className="sm:col-span-11 space-y-2">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                              <h4 className="text-lg sm:text-xl font-bold text-slate">
                                {landmark.name}
                              </h4>
                              <p className="text-xs font-medium text-slate/60">
                                {landmark.area} · {landmark.category}
                              </p>
                            </div>
                            <p className="text-sm sm:text-base text-slate/75 leading-relaxed">
                              {landmark.summary}
                            </p>
                            <p className="text-xs sm:text-sm text-ocean font-medium pt-1">
                              Tip: {landmark.tip}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 03. What to Do (Solo vs Crew-Friendly) */}
                {guide.activities.length > 0 && (
                  <div id="things-to-do" className="space-y-8 scroll-mt-28">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-ocean">
                          03. Things to Do
                        </p>
                        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate">
                          Experiences Worth Planning
                        </h3>
                      </div>

                      <div className="inline-flex items-center p-1 bg-white border border-slate/10 rounded-lg max-w-full overflow-x-auto scrollbar-hide">
                        {(["all", "Great Solo", "Better with a Crew"] as const).map(
                          (filter) => (
                            <button
                              key={filter}
                              type="button"
                              onClick={() => setActivityFilter(filter)}
                              className={cn(
                                "px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0",
                                activityFilter === filter
                                  ? "bg-slate text-white"
                                  : "text-slate/65 hover:text-slate"
                              )}
                            >
                              {filter === "all" ? "All" : filter}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {filteredActivities.length === 0 ? (
                      <div className="p-8 bg-white border border-slate/10 rounded-2xl text-center space-y-3">
                        <p className="text-sm font-medium text-slate/70">
                          No experiences listed under &ldquo;{activityFilter}&rdquo; for {destination.title} yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActivityFilter("all")}
                          className="text-xs font-bold text-sunset hover:underline"
                        >
                          Show all experiences
                        </button>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-5">
                        {filteredActivities.map((activity) => (
                          <div
                            key={activity.title}
                            className="p-6 bg-white border border-slate/10 rounded-2xl flex flex-col justify-between space-y-3"
                          >
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-slate/60">
                                <span
                                  className={
                                    activity.format === "Better with a Crew"
                                      ? "text-sunset"
                                      : "text-ocean"
                                  }
                                >
                                  {activity.format}
                                </span>{" "}
                                · {activity.duration}
                              </p>
                              <h4 className="text-lg font-bold text-slate leading-snug">
                                {activity.title}
                              </h4>
                              <p className="text-sm text-slate/75 leading-relaxed">
                                {activity.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 04. Where to Stay */}
                {guide.whereToStay.length > 0 && (
                  <div id="where-to-stay" className="space-y-8 scroll-mt-28">
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-ocean">
                        04. Where to Base Yourself
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate">
                        Best Areas &amp; Neighbourhoods
                      </h3>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      {guide.whereToStay.map((area) => (
                        <div
                          key={area.name}
                          className="p-6 bg-white border border-slate/10 rounded-2xl space-y-2.5"
                        >
                          <h4 className="text-lg font-bold text-slate">
                            {area.name}
                          </h4>
                          <p className="text-xs font-medium text-ocean">
                            {area.vibe} · Best for: {area.bestFor}
                          </p>
                          <p className="text-sm text-slate/75 leading-relaxed">
                            {area.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 05. Local Food & Sample Itinerary */}
                {(guide.localFood.length > 0 || guide.sampleFlow.length > 0) && (
                  <div
                    id="sample-flow"
                    className="space-y-12 pt-10 border-t border-slate/10 scroll-mt-28"
                  >
                    {guide.localFood.length > 0 && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <p className="text-sm font-semibold text-ocean flex items-center gap-2">
                            <Utensils className="w-4 h-4" />
                            <span>05. What to Eat</span>
                          </p>
                          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate">
                            Local Dishes to Try
                          </h3>
                        </div>

                        <div className="divide-y divide-slate/10 border-t border-b border-slate/10">
                          {guide.localFood.map((item) => (
                            <div
                              key={item.dish}
                              className="py-4 grid sm:grid-cols-12 gap-2 sm:gap-6"
                            >
                              <h4 className="sm:col-span-4 text-sm sm:text-base font-bold text-slate">
                                {item.dish}
                              </h4>
                              <p className="sm:col-span-8 text-sm text-slate/75 leading-relaxed">
                                {item.note}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {guide.sampleFlow.length > 0 && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <p className="text-sm font-semibold text-ocean">
                            Suggested Pacing
                          </p>
                          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate">
                            Sample {guide.idealStay} Flow
                          </h3>
                        </div>

                        <div className="divide-y divide-slate/10 border-t border-b border-slate/10">
                          {guide.sampleFlow.map((stop) => (
                            <div
                              key={stop.day}
                              className="py-5 grid sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                            >
                              <span className="sm:col-span-3 text-sm font-bold text-sunset tabular-nums">
                                {stop.day}
                              </span>
                              <div className="sm:col-span-9 space-y-1">
                                <h4 className="text-base font-bold text-slate">
                                  {stop.title}
                                </h4>
                                <p className="text-sm text-slate/75 leading-relaxed">
                                  {stop.plan}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 06. Festivals & Seasonal Events */}
                {destinationFestivals.length > 0 && (
                  <div
                    id="festivals"
                    className="space-y-8 pt-10 border-t border-slate/10 scroll-mt-28"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-ocean">
                          06. When to Time Your Trip
                        </p>
                        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate">
                          Festivals &amp; Seasonal Events
                        </h3>
                      </div>
                      <Link
                        href="/guides#festivals"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-sunset hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Full Philippine Calendar</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>

                    <div className="divide-y divide-slate/10 border-t border-b border-slate/10">
                      {destinationFestivals.map((event) => (
                        <div key={event.id} className="py-6 sm:py-7 space-y-3">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <h4 className="text-lg sm:text-xl font-bold text-slate">
                              {event.name}
                            </h4>
                            <p className="text-xs font-semibold text-slate/65">
                              <span>{event.monthLabel}</span>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{event.category}</span>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span
                                className={
                                  event.crowdLevel === "Mega Crowd"
                                    ? "text-sunset"
                                    : "text-ocean"
                                }
                              >
                                {event.crowdLevel}
                              </span>
                            </p>
                          </div>

                          <p className="text-xs font-medium text-slate/60">
                            {event.typicalTiming} · {event.location} ·{" "}
                            <span className="text-slate/85 font-semibold">
                              {event.bookingLeadTime}
                            </span>
                          </p>

                          <p className="text-sm sm:text-base text-slate/80 leading-relaxed">
                            {event.summary}
                          </p>

                          <div className="grid sm:grid-cols-2 gap-4 pt-2">
                            <div className="p-4 rounded-xl bg-white border border-slate/10 space-y-1">
                              <p className="text-xs font-semibold text-sunset">
                                Solo Safety &amp; Crowd Note
                              </p>
                              <p className="text-xs sm:text-sm text-slate/75 leading-relaxed">
                                {event.soloSafetyTip}
                              </p>
                            </div>
                            <div className="p-4 rounded-xl bg-white border border-slate/10 space-y-1">
                              <p className="text-xs font-semibold text-ocean">
                                Crew &amp; Cost-Split Tip
                              </p>
                              <p className="text-xs sm:text-sm text-slate/75 leading-relaxed">
                                {event.crewTip}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Verified Destination Gallery (only when place-specific photos exist) */}
                {hasVerifiedGallery && (
                  <div className="space-y-6 pt-10 border-t border-slate/10">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-ocean">
                        Photo Snapshots
                      </p>
                      <h3 className="text-2xl font-bold text-slate">
                        Scenes from {destination.title}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {destination.gallery.map((photo, idx) => (
                        <button
                          key={`${photo}-${idx}`}
                          type="button"
                          onClick={() => setLightboxImage(photo)}
                          className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate/10 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset"
                          aria-label={`View photo ${idx + 1} of ${destination.title}`}
                        >
                          <Image
                            src={photo}
                            alt={`${destination.title} view ${idx + 1}`}
                            fill
                            sizes="(max-width: 640px) 50vw, 33vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right 4 Columns: Sticky Trip Snapshot Sidebar */}
              <aside className="lg:col-span-4">
                <div className="lg:sticky lg:top-28 space-y-6">
                  <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate/10 shadow-sm space-y-6">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-ocean">
                        Trip Snapshot
                      </p>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-slate">
                          {guide.idealStay}
                        </span>
                        <span className="text-xs font-medium text-slate/60">
                          recommended stay
                        </span>
                      </div>
                      <p className="text-xs text-slate/70 leading-relaxed pt-1">
                        {guide.pace}
                      </p>
                    </div>

                    <div className="divide-y divide-slate/10 border-t border-b border-slate/10 text-sm">
                      <div className="py-3 flex justify-between gap-4">
                        <span className="text-slate/60">Region</span>
                        <span className="font-semibold text-slate text-right">
                          {destination.region}
                        </span>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <span className="text-slate/60">Best Months</span>
                        <span className="font-semibold text-slate text-right">
                          {guide.bestMonths}
                        </span>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <span className="text-slate/60">Entry Hub</span>
                        <span className="font-semibold text-slate text-right">
                          {guide.entryHub}
                        </span>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <span className="text-slate/60">Vibe</span>
                        <span className="font-semibold text-slate text-right">
                          {destination.vibe}
                        </span>
                      </div>
                      {spendTier && (
                        <div className="py-3 flex justify-between gap-4">
                          <span className="text-slate/60">Spend Tier</span>
                          <span className="font-semibold text-ocean text-right">
                            {spendTier}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Link
                        href={`/dashboard?tab=hub&hub=${destination.id}`}
                        className="w-full px-5 py-3.5 bg-sunset hover:bg-sunset-dark text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <span>Explore Crew Hub</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </Link>

                      <Link
                        href="/dashboard?tab=itinerary"
                        className="w-full px-5 py-3 bg-white hover:bg-slate/5 text-slate border border-slate/15 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <Calendar className="w-4 h-4 text-ocean shrink-0" />
                        <span>Open Trip Planner</span>
                      </Link>

                      <button
                        type="button"
                        onClick={handleToggleSave}
                        className="w-full px-5 py-3 bg-slate/5 hover:bg-slate/10 text-slate rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <Bookmark
                          className={cn(
                            "w-4 h-4 shrink-0",
                            isSaved ? "text-sunset fill-sunset" : "text-slate/65"
                          )}
                        />
                        <span>
                          {isSaved ? "Saved to Your List" : "Save Destination"}
                        </span>
                      </button>
                    </div>

                    <p className="text-xs text-slate/60 leading-relaxed">
                      Book your own flights and stays. Travel Kin helps solo travellers
                      coordinate shared routes and split local costs.
                    </p>
                  </div>

                  {/* Honest Local Hosts & Logistics Shortcut Card */}
                  <div className="p-6 rounded-2xl bg-slate/[0.03] border border-slate/10 space-y-3">
                    <p className="text-xs font-semibold text-ocean">
                      Local Hosts &amp; Safety
                    </p>
                    <h4 className="text-base font-bold text-slate">
                      Vetted local guides for {destination.title}
                    </h4>
                    <p className="text-sm text-slate/75 leading-relaxed">
                      We onboard local hosts through a manual verification queue before
                      listing bookable tours. Check practical entry and safety notes
                      before you travel.
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setViewMode("logistics")}
                        className="text-sunset hover:underline inline-flex items-center gap-1"
                      >
                        <span>Read Getting There &amp; Safety</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href="/become-a-guide"
                        className="text-slate/70 hover:text-slate"
                      >
                        Apply as a local host
                      </Link>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>

        {/* ── Smart Similar Destinations ── */}
        <section className="bg-slate py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-lagoon-light tracking-wide">
                  Keep Exploring
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Destinations That Pair Well with {destination.title}
                </h2>
              </div>
              <Link
                href="/destinations"
                className="text-sm font-semibold text-white/80 hover:text-lagoon-light transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>View all destinations</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {similarDestinations.map((dest) => (
                <Link
                  key={dest.id}
                  href={`/destinations/${dest.id}`}
                  className="group block"
                >
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-4 bg-white/5">
                    <Image
                      src={dest.image}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      alt={dest.title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate/85 via-slate/20 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="text-xs font-medium text-lagoon-light mb-1">
                        {dest.region} · {dest.vibe}
                      </p>
                      <h3 className="text-xl font-bold text-white">
                        {dest.title}
                      </h3>
                      <p className="text-white/75 text-sm mt-0.5 line-clamp-1">
                        {dest.tagline}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Photo Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-50 bg-slate/95 backdrop-blur-sm flex items-center justify-center p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Photo preview"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close photo preview"
              className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden"
            >
              <Image
                src={lightboxImage}
                alt={destination.title}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
