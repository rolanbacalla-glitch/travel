"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Filter,
  MapPin,
  Clock,
  Users,
  Radio,
  Share2,
  BadgeCheck,
  Lock,
  Utensils,
  Coffee,
  Wine,
  Music,
  Laptop,
  Compass,
  ShieldCheck,
  Check,
  ChevronRight,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { destinations } from "@/lib/data";
import { SPEND_TIER_OPTIONS, type SpendTier } from "@/lib/data/destinationGuides";
import { getTierPermissions, type UserTier } from "@/lib/access";
import {
  BILL_STYLE_LABELS,
  SPOT_CATEGORIES,
  canViewExactSpotVenue,
  formatTimeLeft,
  getCategoryMeta,
  getPublicAreaLabel,
  getSpotShareUrl,
  isSpotExpired,
  subscribeOpenLiveSpots,
  type LiveSpotCategory,
  type LiveSpotRecord,
  type LiveSpotTiming,
} from "@/lib/live/liveSpots";
import { subscribeBlockedTargets, type BlockedTargetRecord } from "@/lib/safety/moderation";
import { CreateLiveSpotModal } from "@/components/dashboard/CreateLiveSpotModal";
import { LiveSpotDetailDrawer } from "@/components/dashboard/LiveSpotDetailDrawer";
import { VerifyPromptModal } from "@/components/safety/VerifyPromptModal";
import { cn } from "@/lib/utils";

import { ReputationLine } from "@/components/safety/ReputationLine";
import {
  buildReputationMap,
  getPeerVouchId,
  type MemberReputation,
  type PeerVouchRecord,
} from "@/lib/profiles/reputation";

const CATEGORY_ICONS: Record<LiveSpotCategory, React.ElementType> = {
  eat: Utensils,
  cafe: Coffee,
  bar: Wine,
  club: Music,
  cowork: Laptop,
  activity: Compass,
};

interface LiveSpotsViewProps {
  tier: UserTier;
  userId: string | null;
  displayName: string;
  isLocalGuide: boolean;
  isAdmin: boolean;
  hubFilter?: string;
  onHubChange?: (hub: string) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
  reputationMap?: Record<string, MemberReputation>;
  peerVouches?: PeerVouchRecord[];
}

export function LiveSpotsView({
  tier,
  userId,
  displayName,
  isLocalGuide,
  isAdmin,
  hubFilter: controlledHubFilter,
  onHubChange,
  searchQuery = "",
  onClearSearch,
  reputationMap,
  peerVouches = [],
}: LiveSpotsViewProps) {
  const perms = getTierPermissions(tier);
  const hubOptions = useMemo(
    () => destinations.filter((d) => d.id !== "philippines"),
    []
  );

  const [spots, setSpots] = useState<LiveSpotRecord[]>([]);
  const [blockedTargets, setBlockedTargets] = useState<BlockedTargetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Priority filters
  const [internalHubFilter, setInternalHubFilter] = useState<string>("all");
  const isHubControlled = controlledHubFilter !== undefined && Boolean(onHubChange);
  const hubFilter = controlledHubFilter ?? internalHubFilter;
  const setHubFilter = (hub: string) => {
    if (onHubChange) {
      onHubChange(hub);
    } else {
      setInternalHubFilter(hub);
    }
  };
  const [categoryFilter, setCategoryFilter] = useState<LiveSpotCategory | "all">("all");
  const [timingFilter, setTimingFilter] = useState<LiveSpotTiming | "all">("all");

  // Secondary filters inside popover
  const [filterOpen, setFilterOpen] = useState(false);
  const [spendTierFilter, setSpendTierFilter] = useState<SpendTier | "all">("all");
  const [openSeatsOnly, setOpenSeatsOnly] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  // Modals / Drawers
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [showVerifyPrompt, setShowVerifyPrompt] = useState(false);
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Keep countdown timers fresh every 60s
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  // Close filter popover on outside click
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  // Optional pre-select spot via ?spot=<token> URL param
  useEffect(() => {
    if (typeof window === "undefined") return;
    const paramSpot = new URLSearchParams(window.location.search).get("spot");
    if (paramSpot && /^[a-f0-9]{32,64}$/.test(paramSpot)) {
      setSelectedSpotId(paramSpot);
    }
  }, []);

  // Real-time Firestore listener (authenticated users only; no fake spots for guests)
  useEffect(() => {
    if (!userId) {
      setSpots([]);
      setLoading(false);
      setErrorMsg(null);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const unsub = subscribeOpenLiveSpots(
      (list) => {
        setSpots(list);
        setLoading(false);
      },
      () => {
        setErrorMsg("Could not load live spots right now. Please try again shortly.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setBlockedTargets([]);
      return;
    }
    const unsub = subscribeBlockedTargets(
      userId,
      setBlockedTargets,
      () => setBlockedTargets([])
    );
    return () => unsub();
  }, [userId]);

  const blockedIdSet = useMemo(
    () => new Set(blockedTargets.map((b) => b.targetId)),
    [blockedTargets]
  );

  const activeSpots = useMemo(
    () =>
      spots.filter(
        (s) =>
          !isSpotExpired(s, nowMs) &&
          !blockedIdSet.has(s.id) &&
          !blockedIdSet.has(s.hostId)
      ),
    [spots, nowMs, blockedIdSet]
  );

  const selectedSpot = useMemo(
    () => (selectedSpotId ? spots.find((s) => s.id === selectedSpotId) ?? null : null),
    [selectedSpotId, spots]
  );

  // Merge active spot host counts with parent reputationMap so host history is always fresh
  const effectiveReputationMap = useMemo(() => {
    const spotCounts: Record<string, number> = {};
    for (const s of spots) {
      spotCounts[s.hostId] = (spotCounts[s.hostId] || 0) + 1;
    }
    const base = reputationMap
      ? { ...reputationMap }
      : buildReputationMap({ vouches: peerVouches, spotHostIds: spots.map((s) => s.hostId) });

    for (const [hostId, count] of Object.entries(spotCounts)) {
      const prev = base[hostId];
      if (!prev) {
        base[hostId] = {
          userId: hostId,
          hostedSpots: count,
          hostedTrips: 0,
          hostedTotal: count,
          vouchCount: 0,
          showUpCount: 0,
          vouches: [],
        };
      } else if (count > prev.hostedSpots) {
        const diff = count - prev.hostedSpots;
        base[hostId] = {
          ...prev,
          hostedSpots: count,
          hostedTotal: prev.hostedTotal + diff,
        };
      }
    }
    return base;
  }, [spots, reputationMap, peerVouches]);

  const secondaryFilterCount =
    (spendTierFilter !== "all" ? 1 : 0) +
    (openSeatsOnly ? 1 : 0);

  const trimmedSearch = searchQuery.trim().toLowerCase();

  const hasAnyFilter =
    hubFilter !== "all" ||
    categoryFilter !== "all" ||
    timingFilter !== "all" ||
    secondaryFilterCount > 0 ||
    Boolean(trimmedSearch);

  const filteredSpots = useMemo(() => {
    return activeSpots.filter((spot) => {
      if (hubFilter !== "all" && spot.destinationId !== hubFilter) return false;
      if (categoryFilter !== "all" && spot.category !== categoryFilter) return false;
      if (timingFilter !== "all" && spot.timing !== timingFilter) return false;
      if (spendTierFilter !== "all" && spot.spendTier !== spendTierFilter) return false;
      if (openSeatsOnly && spot.rsvpCount >= spot.maxSeats) return false;
      if (trimmedSearch) {
        // Never match hidden spot.venue unless the viewer is already authorized to see it
        const showExact = canViewExactSpotVenue(spot, userId, false, isAdmin);
        const categoryLabel = getCategoryMeta(spot.category).label;
        const haystack = [
          spot.title,
          getPublicAreaLabel(spot),
          spot.destinationName,
          spot.hostName,
          spot.note || "",
          categoryLabel,
          spot.spendTier || "",
          showExact ? spot.venue : "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(trimmedSearch)) return false;
      }
      return true;
    });
  }, [
    activeSpots,
    hubFilter,
    categoryFilter,
    timingFilter,
    spendTierFilter,
    openSeatsOnly,
    trimmedSearch,
    userId,
    isAdmin,
  ]);

  const demandSummary = useMemo(() => {
    const openSeats = filteredSpots.reduce(
      (sum, s) => sum + Math.max(0, s.maxSeats - s.rsvpCount),
      0
    );
    const areaSet = new Set(
      filteredSpots.map((s) => s.destinationName || s.area).filter(Boolean)
    );
    return {
      spotCount: filteredSpots.length,
      openSeats,
      areaCount: areaSet.size,
    };
  }, [filteredSpots]);

  const clearAllFilters = () => {
    setHubFilter("all");
    setCategoryFilter("all");
    setTimingFilter("all");
    setSpendTierFilter("all");
    setOpenSeatsOnly(false);
    onClearSearch?.();
  };

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  const handleOpenCreate = () => {
    if (!userId) {
      showTempNotice("Sign in for free to share a live spot.");
      return;
    }
    if (!perms.canShareExactLocation) {
      setShowVerifyPrompt(true);
      return;
    }
    setIsCreateOpen(true);
  };

  const handleQuickShare = async (e: React.MouseEvent, spot: LiveSpotRecord) => {
    e.stopPropagation();
    const url = getSpotShareUrl(spot.id);
    try {
      if (navigator.share) {
        const showExact = canViewExactSpotVenue(spot, userId, false, isAdmin);
        const label = showExact ? spot.venue : spot.title;
        await navigator.share({
          title: `${label} — Travel Kin Live Spot`,
          text: `${spot.hostName} is hosting a live hangout in ${spot.destinationName}. RSVP to unlock the exact venue.`,
          url,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopiedId(spot.id);
        setTimeout(() => setCopiedId(null), 2200);
      }
    } catch {
      // Cancelled
    }
  };

  const buildEmptyDiagnosis = () => {
    if (trimmedSearch) {
      return `No live spots match "${searchQuery.trim()}".`;
    }
    const parts: string[] = [];
    if (spendTierFilter !== "all") parts.push(spendTierFilter);
    if (categoryFilter !== "all") parts.push(getCategoryMeta(categoryFilter).label.toLowerCase());
    const what = parts.length > 0 ? parts.join(" ") : "live";
    const where =
      hubFilter !== "all"
        ? hubOptions.find((h) => h.id === hubFilter)?.title || "this hub"
        : "any hub";
    return `No ${what} spots active in ${where} right now.`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-7 pb-24 relative">
      {/* Inline Notice Toast */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 bg-slate text-white rounded-xl shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-3 border border-white/10"
          >
            <Lock className="w-4 h-4 text-sunset shrink-0" />
            <span>{notice}</span>
            <Link
              href={userId ? "/verify" : "/onboarding"}
              className="px-3 py-1 rounded-lg bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-colors shrink-0"
            >
              {userId ? "Verify ID" : "Join Free"}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider">
            <Radio className="w-3.5 h-3.5" />
            <span>Real-time venue invites</span>
          </div>
          <h2 className="text-3xl text-slate font-bold tracking-tight">Live Now</h2>
          <p className="text-slate/65 text-sm font-medium max-w-xl">
            At a great café, restaurant, bar, or club? Drop an expiring invite link so verified travellers nearby can come check it out live.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-sunset hover:bg-sunset-dark text-white rounded-full font-bold text-xs shadow-sm transition-colors shrink-0 w-fit"
        >
          {userId && perms.canShareExactLocation ? (
            <Plus className="w-4 h-4" />
          ) : (
            <Lock className="w-3.5 h-3.5" />
          )}
          Share a Live Spot
        </button>
      </div>

      {/* Signed-out Guest State (honest: no fake live users) */}
      {!userId ? (
        <div className="bg-white border border-slate/10 rounded-2xl p-8 sm:p-10 text-center space-y-5 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-ocean/10 text-ocean flex items-center justify-center mx-auto">
            <Radio className="w-6 h-6" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="text-xl font-bold text-slate">
              Sign in to see live spots near you
            </h3>
            <p className="text-sm text-slate/70 leading-relaxed">
              Live Spots sync in real time between signed-in travellers. Create a free account to browse active cafés, dinners, bars, and clubs — and verify your ID to join or host.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/onboarding"
              className="px-6 py-3 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors"
            >
              Join Free
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 rounded-full bg-white border border-slate/15 text-slate hover:bg-slate/5 text-xs font-bold transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Live Demand Preview Strip for Standard Members (before ID check) */}
          {!perms.canShareExactLocation && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-ocean/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-ocean tabular-nums">
                  {demandSummary.spotCount > 0
                    ? `${demandSummary.spotCount} active ${demandSummary.spotCount === 1 ? "spot" : "spots"} · ${demandSummary.openSeats} open ${demandSummary.openSeats === 1 ? "seat" : "seats"}${demandSummary.areaCount > 0 ? ` across ${demandSummary.areaCount} ${demandSummary.areaCount === 1 ? "hub" : "hubs"}` : ""}`
                    : "Previewing Live Spots as Standard Member"}
                </p>
                <p className="text-xs text-slate/70 leading-relaxed">
                  Browse neighbourhoods, spend tiers, and open seats freely. Complete one quick ID check (~2 mins) to unlock exact venue names, map pins, and RSVPs.
                </p>
              </div>
              <Link
                href="/verify?reason=live_spot"
                className="px-4 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 text-center"
              >
                Verify ID to Join
              </Link>
            </div>
          )}

          {/* Priority Filter Bar */}
          <div className="space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Hub (standalone only) + Timing */}
              <div className="flex flex-wrap items-center gap-2.5">
                {!isHubControlled && (
                  <select
                    aria-label="Filter by destination hub"
                    value={hubFilter}
                    onChange={(e) => setHubFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-slate/10 text-xs font-bold text-slate outline-none focus:border-ocean shadow-sm"
                  >
                    <option value="all">All Hubs</option>
                    {hubOptions.map((hub) => (
                      <option key={hub.id} value={hub.id}>
                        {hub.title}
                      </option>
                    ))}
                  </select>
                )}

                <div className="inline-flex items-center p-1 bg-white border border-slate/10 rounded-xl shadow-sm">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "now", label: "Live Now" },
                      { id: "soon", label: "Soon" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTimingFilter(opt.id)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap",
                        timingFilter === opt.id
                          ? "bg-slate text-white"
                          : "text-slate/65 hover:text-slate"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Secondary Filters Popover (Spend Tier + Open Seats) */}
              <div className="relative" ref={filterRef}>
                <button
                  type="button"
                  onClick={() => setFilterOpen((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border text-xs font-bold shadow-sm transition-colors",
                    secondaryFilterCount > 0
                      ? "border-ocean text-ocean"
                      : "border-slate/10 text-slate/75 hover:border-slate/25"
                  )}
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filters</span>
                  {secondaryFilterCount > 0 && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-ocean text-white text-[11px] flex items-center justify-center tabular-nums">
                      {secondaryFilterCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {filterOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl border border-slate/10 p-5 z-40 space-y-5"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate/65">
                            Spend Tier
                          </span>
                          {spendTierFilter !== "all" && (
                            <button
                              type="button"
                              onClick={() => setSpendTierFilter("all")}
                              className="text-xs font-bold text-sunset hover:underline"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {SPEND_TIER_OPTIONS.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() =>
                                setSpendTierFilter((prev) => (prev === t ? "all" : t))
                              }
                              className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-bold transition-colors",
                                spendTierFilter === t
                                  ? "bg-slate text-white"
                                  : "bg-slate/5 text-slate/70 hover:bg-slate/10"
                              )}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate/10">
                        <label className="flex items-center justify-between gap-3 cursor-pointer">
                          <span className="text-xs font-bold text-slate">
                            Open Seats Only
                          </span>
                          <input
                            type="checkbox"
                            checked={openSeatsOnly}
                            onChange={(e) => setOpenSeatsOnly(e.target.checked)}
                            className="w-4 h-4 accent-ocean rounded"
                          />
                        </label>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Category quick pills */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-bold border whitespace-nowrap shrink-0 transition-colors",
                  categoryFilter === "all"
                    ? "bg-slate border-slate text-white"
                    : "bg-white border-slate/10 text-slate/70 hover:border-slate/25"
                )}
              >
                All Spots
              </button>
              {SPOT_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id];
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={cn(
                      "px-4 py-2 rounded-full text-xs font-bold border whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors",
                      active
                        ? "bg-slate border-slate text-white"
                        : "bg-white border-slate/10 text-slate/70 hover:border-slate/25"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {cat.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Spots Feed */}
          {loading ? (
            <div className="py-16 text-center text-sm font-medium text-slate/60">
              Checking live spots…
            </div>
          ) : filteredSpots.length === 0 ? (
            <div className="bg-white border border-slate/10 rounded-2xl p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate/5 text-slate/50 flex items-center justify-center mx-auto">
                <Radio className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-lg font-bold text-slate">
                  {hasAnyFilter ? buildEmptyDiagnosis() : "No live spots open right now"}
                </h3>
                <p className="text-xs sm:text-sm text-slate/65">
                  {hasAnyFilter
                    ? "Try clearing your filters to see every active hangout, or start your own."
                    : "Heading out for food, coffee, or drinks? Share your venue so verified travellers nearby can drop by."}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-5 py-2.5 rounded-full bg-white border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5 transition-colors"
                  >
                    Show all spots &amp; tiers
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="px-5 py-2.5 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors"
                >
                  Share a Live Spot
                </button>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {filteredSpots.map((spot) => {
                const meta = getCategoryMeta(spot.category);
                const Icon = CATEGORY_ICONS[spot.category];
                const isFull = spot.rsvpCount >= spot.maxSeats;
                return (
                  <div
                    key={spot.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedSpotId(spot.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedSpotId(spot.id);
                      }
                    }}
                    className="group text-left bg-white border border-slate/10 hover:border-ocean/35 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                          <span className="inline-flex items-center gap-1 text-ocean">
                            <Icon className="w-3.5 h-3.5" />
                            {meta.shortLabel}
                          </span>
                          <span className="text-slate/30" aria-hidden="true">·</span>
                          <span
                            className={
                              spot.timing === "now"
                                ? "text-emerald-700"
                                : "text-slate/65"
                            }
                          >
                            {spot.timing === "now" ? "Live Now" : "Soon"}
                          </span>
                          {spot.spendTier && (
                            <>
                              <span className="text-slate/30" aria-hidden="true">·</span>
                              <span className="text-slate/60">{spot.spendTier}</span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleQuickShare(e, spot)}
                          aria-label="Share live spot invite link"
                          className="p-1.5 rounded-lg text-slate/55 hover:text-slate hover:bg-slate/5 transition-colors shrink-0"
                        >
                          {copiedId === spot.id ? (
                            <Check className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Share2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <div>
                        {(() => {
                          const showExact = canViewExactSpotVenue(spot, userId, false, isAdmin);
                          return (
                            <>
                              <h3 className="text-lg font-bold text-slate leading-snug group-hover:text-ocean transition-colors">
                                {showExact ? spot.venue : spot.title}
                              </h3>
                              <p className="text-sm text-slate/75 line-clamp-1 mt-0.5">
                                {showExact ? spot.title : "Exact venue unlocks after RSVP"}
                              </p>
                            </>
                          );
                        })()}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate/65 font-medium">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          {getPublicAreaLabel(spot)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          {formatTimeLeft(spot.expiresAtMs, nowMs)}
                        </span>
                      </div>

                      {spot.note && (
                        <p className="text-xs text-slate/70 line-clamp-2 leading-relaxed">
                          {spot.note}
                        </p>
                      )}
                    </div>

                    <div className="pt-3.5 border-t border-slate/10 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs min-w-0">
                          <span className="font-bold text-slate inline-flex items-center gap-1 truncate">
                            {spot.hostName}
                            {spot.hostIsLocalGuide && (
                              <BadgeCheck className="w-3.5 h-3.5 text-ocean shrink-0" aria-label="ID Verified Host" />
                            )}
                          </span>
                          <span className="text-slate/30" aria-hidden="true">·</span>
                          <span className={cn("inline-flex items-center gap-1 font-semibold tabular-nums shrink-0", isFull ? "text-amber-700" : "text-slate/70")}>
                            <Users className="w-3.5 h-3.5" />
                            {spot.rsvpCount}/{spot.maxSeats}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-ocean inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
                          {BILL_STYLE_LABELS[spot.billStyle]}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <ReputationLine
                        isVerified
                        reputation={effectiveReputationMap[spot.hostId]}
                        context="host"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Privacy & Auto-Expiry Footnote */}
          <div className="flex items-center gap-2 text-xs text-slate/60 pt-2">
            <ShieldCheck className="w-4 h-4 text-ocean shrink-0" />
            <span>
              Exact venue names and map pins unlock after you RSVP. Every spot auto-closes when its timer expires.
            </span>
          </div>
        </>
      )}

      {/* Create Spot Modal */}
      {userId && (
        <CreateLiveSpotModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          hostId={userId}
          hostName={displayName}
          hostIsLocalGuide={isLocalGuide || isAdmin}
          defaultDestinationId={hubFilter !== "all" ? hubFilter : "siargao"}
          onCreated={(spotId) => setSelectedSpotId(spotId)}
        />
      )}

      {/* Detail Slide-Over Drawer */}
      <LiveSpotDetailDrawer
        spot={selectedSpot}
        onClose={() => setSelectedSpotId(null)}
        currentUserId={userId}
        currentUserName={displayName}
        canInteractVerified={perms.canShareExactLocation}
        isAdmin={isAdmin}
        nowMs={nowMs}
        hostReputation={
          selectedSpot ? effectiveReputationMap[selectedSpot.hostId] ?? null : null
        }
        existingHostVouch={
          selectedSpot && userId
            ? peerVouches.find((v) => v.id === getPeerVouchId(userId, selectedSpot.hostId)) ?? null
            : null
        }
      />

      <VerifyPromptModal
        isOpen={showVerifyPrompt}
        onClose={() => setShowVerifyPrompt(false)}
        reason="live_spot"
        isSignedIn={Boolean(userId)}
        previewContext={
          demandSummary.spotCount > 0
            ? `${demandSummary.spotCount} live ${demandSummary.spotCount === 1 ? "spot" : "spots"} active right now · ${demandSummary.openSeats} open ${demandSummary.openSeats === 1 ? "seat" : "seats"} waiting for verified travellers.`
            : undefined
        }
      />
    </div>
  );
}
