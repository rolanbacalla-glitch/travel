"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Search,
  MapPin,
  Compass,
  Navigation,
  ShieldCheck,
  Heart,
  Calendar,
  ArrowRight,
  Lock,
  Camera,
  X,
  CheckCircle2,
  AlertTriangle,
  Phone,
  Video,
  Flag,
  Shield,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Kin } from "@/lib/data/kins";
import { destinations } from "@/lib/data";
import { VibeConsensus } from "@/components/dashboard/VibeConsensus";
import { UserTier, getTierPermissions } from "@/lib/access";
import {
  useMemoriesStore,
  getEventLabel,
  getHubLabel,
} from "@/lib/stores/useMemories";
import { trackEvent } from "@/lib/analytics";
import { ReportBlockModal } from "@/components/safety/ReportBlockModal";
import { PeerVouchForm } from "@/components/safety/PeerVouchForm";
import {
  getPeerVouchId,
  VOUCH_CONTEXT_LABELS,
  type MemberReputation,
  type PeerVouchRecord,
} from "@/lib/profiles/reputation";
import {
  subscribeBlockedTargets,
  unblockTarget,
  type BlockedTargetRecord,
} from "@/lib/safety/moderation";

const HUBS = [
  { id: "all", label: "All Islands" },
  { id: "siargao", label: "Siargao" },
  { id: "el-nido", label: "El Nido" },
  { id: "cebu", label: "Cebu & Moalboal" },
  { id: "coron", label: "Coron" },
] as const;

const MORE_HUBS_DIRECTORY = [
  { id: "siargao", name: "Siargao Island", country: "Philippines", highlight: "Surf & lagoons" },
  { id: "el-nido", name: "El Nido, Palawan", country: "Philippines", highlight: "Island boat trips" },
  { id: "cebu", name: "Moalboal, Cebu", country: "Philippines", highlight: "Reef diving & waterfalls" },
  { id: "coron", name: "Coron, Palawan", country: "Philippines", highlight: "Clear lakes & coral" },
];

type AvailabilityFilter = "all" | "online" | "away_offline";

export function TravelCrewHub({
  kins,
  onChat,
  tier = "verified",
  userId = null,
  displayName = "Traveller",
  selectedHub: controlledHub,
  onHubChange,
  searchQuery = "",
  onClearSearch,
  onSwitchToLive,
  reputationMap = {},
  peerVouches = [],
}: {
  kins: Kin[];
  onChat: (id: string) => void;
  tier?: UserTier;
  userId?: string | null;
  displayName?: string;
  selectedHub?: string;
  onHubChange?: (hub: string) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
  onSwitchToLive?: () => void;
  reputationMap?: Record<string, MemberReputation>;
  peerVouches?: PeerVouchRecord[];
}) {
  const perms = getTierPermissions(tier);
  const { memories, untagKinFromMemory } = useMemoriesStore();

  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(true);
  const [internalHub, setInternalHub] = useState<string>("all");
  const isHubControlled = controlledHub !== undefined && Boolean(onHubChange);
  const selectedHub = controlledHub ?? internalHub;
  const setSelectedHub = (hub: string) => {
    if (onHubChange) {
      onHubChange(hub);
    } else {
      setInternalHub(hub);
    }
  };
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [showHubDirectory, setShowHubDirectory] = useState<boolean>(false);
  const [activePhotosKin, setActivePhotosKin] = useState<Kin | null>(null);
  const [activeTrustKin, setActiveTrustKin] = useState<Kin | null>(null);
  const [localBlockedKinIds, setLocalBlockedKinIds] = useState<string[]>([]);
  const [persistedBlocks, setPersistedBlocks] = useState<BlockedTargetRecord[]>([]);
  const [reportTargetKin, setReportTargetKin] = useState<Kin | null>(null);
  const [showBlockedPanel, setShowBlockedPanel] = useState(false);
  const [guestPrompt, setGuestPrompt] = useState<{
    message: string;
    ctaLabel?: string;
    ctaHref?: string;
  } | null>(null);

  useEffect(() => {
    if (isHubControlled) return;
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const hubParam = params.get("hub");
      if (hubParam) {
        const matched = HUBS.some((h) => h.id === hubParam);
        setInternalHub(matched ? hubParam : "all");
        setHasScanned(true);
      }
    }
  }, [isHubControlled]);

  useEffect(() => {
    if (!userId) {
      setPersistedBlocks([]);
      return;
    }
    const unsub = subscribeBlockedTargets(
      userId,
      setPersistedBlocks,
      () => setPersistedBlocks([])
    );
    return () => unsub();
  }, [userId]);

  const blockedUserRecords = persistedBlocks.filter((b) => b.targetType === "user");
  const blockedKinIds = Array.from(
    new Set([
      ...localBlockedKinIds,
      ...blockedUserRecords.map((b) => b.targetId),
    ])
  );

  const startScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setHasScanned(true);
    }, 900);
  };

  const activeHubLabel =
    HUBS.find((h) => h.id === selectedHub)?.label ||
    destinations.find((d) => d.id === selectedHub)?.title ||
    "All Islands";

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const visibleKins = kins.filter((k) => !blockedKinIds.includes(k.id));

  const hasActiveFilter =
    selectedHub !== "all" ||
    availabilityFilter !== "all" ||
    verifiedOnly ||
    Boolean(trimmedQuery);

  const filteredKins = visibleKins.filter((k) => {
    const matchesHub = selectedHub === "all" || k.hubId === selectedHub;
    const matchesVerified = !verifiedOnly || k.verified;
    const matchesAvailability =
      availabilityFilter === "all"
        ? true
        : availabilityFilter === "online"
        ? k.status === "online"
        : k.status !== "online";
    const matchesSearch =
      !trimmedQuery ||
      k.name.toLowerCase().includes(trimmedQuery) ||
      k.location.toLowerCase().includes(trimmedQuery) ||
      k.vibe.toLowerCase().includes(trimmedQuery) ||
      k.hubId.toLowerCase().includes(trimmedQuery) ||
      k.vibeStats.tags.some((tag) => tag.toLowerCase().includes(trimmedQuery)) ||
      k.vibeStats.lastDiscovery.toLowerCase().includes(trimmedQuery);
    return matchesHub && matchesVerified && matchesAvailability && matchesSearch;
  });

  const handleResetFilters = () => {
    setSelectedHub("all");
    setAvailabilityFilter("all");
    setVerifiedOnly(false);
    onClearSearch?.();
  };

  const showPrompt = (message: string, ctaLabel?: string, ctaHref?: string) => {
    setGuestPrompt({ message, ctaLabel, ctaHref });
    setTimeout(() => setGuestPrompt(null), 4000);
  };

  const handleLike = (id: string) => {
    if (!perms.canBookmark) {
      showPrompt(
        "Create a free account to save favourite travellers.",
        "Join Free",
        "/onboarding"
      );
      return;
    }
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenChat = (kin: Kin) => {
    if (!perms.canMessage) {
      if (tier === "guest") {
        showPrompt(
          `Sign up and verify your ID to message ${kin.name} safely.`,
          "Join Free",
          "/onboarding"
        );
      } else {
        showPrompt(
          `Verified-Only safety rule: complete ID & live selfie verification to message ${kin.name}.`,
          "Verify ID",
          "/verify?reason=direct_message"
        );
      }
      return;
    }
    setActiveTrustKin(null);
    onChat(kin.id);
  };

  const handleBlockOrReport = (kin: Kin) => {
    trackEvent("kin_report_block", { verified: kin.verified, hub_id: kin.hubId });
    setActiveTrustKin(null);
    setReportTargetKin(kin);
  };

  const handleUnblock = async (targetId: string, name: string) => {
    setLocalBlockedKinIds((prev) => prev.filter((id) => id !== targetId));
    if (userId) {
      try {
        await unblockTarget(userId, targetId);
        showPrompt(`${name} is visible again in your feeds.`);
      } catch {
        showPrompt("Could not unblock right now. Please try again.");
      }
    } else {
      showPrompt(`${name} is visible again in this browser session.`);
    }
  };

  return (
    <div className="space-y-10 relative">
      {/* Inline Tier / Safety Notice */}
      <AnimatePresence>
        {guestPrompt && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[140] px-5 py-3 bg-slate text-white rounded-xl shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-3 border border-white/10 max-w-xl"
          >
            {guestPrompt.ctaHref ? (
              <Lock className="w-4 h-4 text-sunset shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-green-400 shrink-0" />
            )}
            <span>{guestPrompt.message}</span>
            {guestPrompt.ctaHref && guestPrompt.ctaLabel && (
              <Link
                href={guestPrompt.ctaHref}
                className="px-3 py-1 rounded-lg bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-colors shrink-0"
              >
                {guestPrompt.ctaLabel}
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!hasScanned && !isScanning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-24 bg-white border border-slate/10 rounded-2xl shadow-sm space-y-6"
          >
            <div className="w-20 h-20 rounded-2xl bg-slate/5 flex items-center justify-center text-slate">
              <Compass className="w-9 h-9" strokeWidth={1.75} />
            </div>
            <div className="text-center space-y-2 max-w-sm">
              <h2 className="text-2xl text-slate font-bold">Find Travellers Near You</h2>
              <p className="text-slate/65 text-sm font-medium">
                See solo travellers nearby who are visiting the same islands on your dates.
              </p>
            </div>
            <button
              type="button"
              onClick={startScan}
              className="px-8 py-4 bg-sunset text-white rounded-full font-bold text-sm shadow-md shadow-sunset/20 hover:bg-sunset-dark transition-all flex items-center gap-2.5"
            >
              <Navigation className="w-4 h-4" />
              Find Travellers Nearby
            </button>
          </motion.div>
        )}

        {isScanning && (
          <motion.div
            key="scanning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-24 space-y-6 bg-white border border-slate/10 rounded-2xl"
          >
            <div className="w-16 h-16 rounded-full border-4 border-slate/10 border-t-sunset animate-spin" />
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-slate">Looking for travellers nearby...</h3>
              <p className="text-xs font-medium text-slate/60">Checking active island groups</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {hasScanned && !isScanning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Destination Hub Demand Preview Strip for Standard Members */}
          {userId && !perms.canMessage && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-ocean/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-ocean tabular-nums">
                  {(() => {
                    const verifiedInHub = filteredKins.filter((k) => k.verified).length;
                    return verifiedInHub > 0
                      ? `${verifiedInHub} ID-verified ${verifiedInHub === 1 ? "traveller" : "travellers"} active in ${activeHubLabel}`
                      : `Browsing ${activeHubLabel} as Standard Member`;
                  })()}
                </p>
                <p className="text-xs text-slate/70 leading-relaxed">
                  Inspect any traveller&apos;s Trust Passport and peer vouches freely. Complete one ~2-min ID check to unlock 1:1 Direct Messages and crew trips.
                </p>
              </div>
              <Link
                href="/verify?reason=direct_message"
                className="px-4 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 text-center"
              >
                Verify ID to Message
              </Link>
            </div>
          )}

          {/* Single Compact Toolbar Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate/10">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Online Availability Segmented Toggle (no static counts or decorative dots) */}
              <div className="inline-flex items-center p-1 bg-white border border-slate/15 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => setAvailabilityFilter("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    availabilityFilter === "all"
                      ? "bg-slate text-white"
                      : "text-slate/70 hover:text-slate"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setAvailabilityFilter("online")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    availabilityFilter === "online"
                      ? "bg-slate text-white"
                      : "text-slate/70 hover:text-slate"
                  }`}
                >
                  Available
                </button>
                <button
                  type="button"
                  onClick={() => setAvailabilityFilter("away_offline")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    availabilityFilter === "away_offline"
                      ? "bg-slate text-white"
                      : "text-slate/70 hover:text-slate"
                  }`}
                >
                  Not Online
                </button>
              </div>

              {/* Standalone hub selector only when header is not controlling it */}
              {!isHubControlled && (
                <select
                  aria-label="Filter by destination"
                  value={selectedHub}
                  onChange={(e) => setSelectedHub(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate/15 text-xs font-bold text-slate outline-none focus:border-ocean"
                >
                  {HUBS.map((hub) => (
                    <option key={hub.id} value={hub.id}>
                      {hub.label}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setVerifiedOnly((v) => !v)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs border transition-all whitespace-nowrap ${
                  verifiedOnly
                    ? "bg-slate text-white border-slate"
                    : "bg-white text-slate border-slate/15 hover:bg-slate/5"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>ID Verified Only</span>
              </button>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-white text-slate/75 border border-slate/15 rounded-xl font-bold text-xs hover:text-slate hover:bg-slate/5 transition-all whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  Reset Filters
                </button>
              )}

              {blockedKinIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowBlockedPanel((v) => !v)}
                  className="px-2.5 py-2 text-xs font-bold text-slate/65 hover:text-slate underline-offset-4 hover:underline whitespace-nowrap"
                >
                  Hidden
                </button>
              )}
            </div>
          </div>

          {showBlockedPanel && blockedKinIds.length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-slate/10 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-slate/65 mr-1">Blocked / hidden:</span>
              {blockedKinIds.map((id) => {
                const record = blockedUserRecords.find((b) => b.targetId === id);
                const kin = kins.find((k) => k.id === id);
                const name = record?.targetName || kin?.name || id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleUnblock(id, name)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F9F8F6] border border-slate/10 text-xs font-bold text-slate hover:border-ocean/40"
                  >
                    <span>{name}</span>
                    <span className="text-ocean">Restore</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Empty state when hub or filters yield zero sample profiles */}
          {filteredKins.length === 0 ? (
            <div className="bg-white border border-slate/10 rounded-2xl p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate/5 text-slate/50 flex items-center justify-center mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-lg font-bold text-slate">
                  {trimmedQuery
                    ? `No travellers match "${searchQuery.trim()}"`
                    : `No sample travellers in ${activeHubLabel} yet`}
                </h3>
                <p className="text-xs sm:text-sm text-slate/65">
                  Check Live Now for real-time hangouts in this area, explore the destination guide, or reset your filters.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {onSwitchToLive && (
                  <button
                    type="button"
                    onClick={onSwitchToLive}
                    className="px-5 py-2.5 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors"
                  >
                    Check Live Now
                  </button>
                )}
                {selectedHub !== "all" && (
                  <Link
                    href={`/destinations/${selectedHub}`}
                    className="px-5 py-2.5 rounded-full bg-slate text-white text-xs font-bold hover:bg-slate/90 transition-colors"
                  >
                    Open {activeHubLabel} Guide
                  </Link>
                )}
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-5 py-2.5 rounded-full bg-white border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5 transition-colors"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredKins.map((kin) => {
              const statusLabel =
                kin.status === "online"
                  ? "Available"
                  : kin.status === "away"
                  ? "Away"
                  : "Offline";

              return (
                <div key={kin.id} className="flex flex-col gap-3">
                  <div className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate/5 shadow-md hover:shadow-xl transition-all duration-300">
                    <Image
                      src={kin.image}
                      alt={kin.name}
                      fill
                      priority
                      quality={95}
                      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                    {/* Top Row: Travel Interest + Availability Status Pill */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 bg-black/45 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-white/15 truncate">
                        {kin.vibe}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-black/55 backdrop-blur-md rounded-full text-xs font-bold text-white border border-white/15 shrink-0">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            kin.status === "online"
                              ? "bg-green-400"
                              : kin.status === "away"
                              ? "bg-amber-400"
                              : "bg-white/40"
                          }`}
                        />
                        {statusLabel}
                      </span>
                    </div>

                    {/* Bottom Content */}
                    <div className="absolute inset-x-0 bottom-0 p-5 space-y-3.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-xl font-bold text-white leading-none">
                            {kin.name}
                          </h3>
                          {kin.verified ? (
                            <button
                              type="button"
                              onClick={() => {
                                trackEvent("trust_passport_open", { verified: true, hub_id: kin.hubId });
                                setActiveTrustKin(kin);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 hover:bg-white text-slate text-xs font-bold transition-colors"
                              title="Inspect Trust Passport"
                            >
                              <ShieldCheck className="w-3 h-3 text-green-600" />
                              ID Verified
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                trackEvent("trust_passport_open", { verified: false, hub_id: kin.hubId });
                                setActiveTrustKin(kin);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/90 hover:bg-amber-500 text-white text-xs font-bold transition-colors"
                              title="Inspect verification status"
                            >
                              <AlertTriangle className="w-3 h-3" />
                              ID Pending
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-white/80 text-xs font-medium">
                          <MapPin className="w-3.5 h-3.5 text-white/70 flex-shrink-0" />
                          {kin.location}
                        </div>
                        {kin.tripDates && (
                          <div className="inline-flex items-center gap-1.5 text-white/90 text-xs font-medium bg-white/15 px-2.5 py-0.5 rounded-md backdrop-blur-sm">
                            <Calendar className="w-3 h-3" />
                            <span>{kin.tripDates.label}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenChat(kin)}
                          className="flex-1 py-2.5 bg-white text-slate text-xs font-bold rounded-xl hover:bg-sunset hover:text-white transition-colors inline-flex items-center justify-center gap-1.5"
                        >
                          {!perms.canMessage && <Lock className="w-3.5 h-3.5" />}
                          Message
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            trackEvent("trust_passport_open", { verified: kin.verified, hub_id: kin.hubId });
                            setActiveTrustKin(kin);
                          }}
                          aria-label={`Check ${kin.name}'s verification details`}
                          title="View Trust Check"
                          className="px-3 py-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/20 backdrop-blur-md rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-all"
                        >
                          <Shield className="w-3.5 h-3.5" />
                          Check
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLike(kin.id)}
                          aria-label={`Save ${kin.name}`}
                          className={`p-2.5 backdrop-blur-md rounded-xl border transition-all ${
                            likedIds[kin.id]
                              ? "bg-sunset text-white border-sunset"
                              : "bg-white/15 text-white border-white/20 hover:bg-white/25"
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${likedIds[kin.id] ? "fill-current" : ""}`} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Peer Reviews & Tags */}
                  {kin.vibeStats && <VibeConsensus stats={kin.vibeStats} />}

                  {/* Tagged Photos Routed to This Travel Kin */}
                  {(() => {
                    const kinPhotos = memories.filter((m) =>
                      m.taggedKinIds.includes(kin.id)
                    );
                    return (
                      <button
                        type="button"
                        onClick={() => setActivePhotosKin(kin)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate/10 hover:border-slate/25 transition-all flex items-center justify-between gap-2 text-left"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Camera className="w-3.5 h-3.5 text-slate/60 shrink-0" />
                          <span className="text-xs font-bold text-slate truncate">
                            Tagged Photos ({kinPhotos.length})
                          </span>
                        </div>
                        {kinPhotos.length > 0 ? (
                          <div className="flex -space-x-1.5 shrink-0">
                            {kinPhotos.slice(0, 3).map((photo) => (
                              <span
                                key={photo.id}
                                className="relative w-6 h-6 rounded-md overflow-hidden border border-white shadow-sm block"
                              >
                                <Image
                                  src={photo.url}
                                  alt={photo.caption}
                                  fill
                                  referrerPolicy="no-referrer"
                                  className="object-cover"
                                />
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate/45">None yet</span>
                        )}
                      </button>
                    );
                  })()}
                </div>
              );
            })}

            {/* Working "Looking for more?" Card */}
            <div className="aspect-[3/4] border border-dashed border-slate/20 bg-white rounded-2xl flex flex-col items-center justify-center gap-4 p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-slate/5 flex items-center justify-center text-slate/70">
                <Users className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-bold text-slate">Looking for more travellers?</h4>
                <p className="text-xs font-medium text-slate/65 leading-relaxed">
                  Browse other islands or share your travel dates so nearby groups can find you.
                </p>
              </div>
              <div className="flex flex-col w-full gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowHubDirectory((v) => !v)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate text-white text-xs font-bold hover:bg-slate/90 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  {showHubDirectory ? "Hide Island Directory" : "Browse Island Hubs"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <Link
                  href="/destinations"
                  className="w-full py-2.5 px-4 rounded-xl border border-slate/15 text-slate text-xs font-bold hover:bg-slate/5 transition-colors text-center"
                >
                  See All Destinations
                </Link>
              </div>
            </div>
          </div>
          )}

          {/* Expandable "More Island Hubs" Section with Real Working Links */}
          <AnimatePresence>
            {showHubDirectory && (
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="p-7 bg-white border border-slate/10 rounded-2xl shadow-sm space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate/10 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate">Active Destinations This Week</h3>
                    <p className="text-xs text-slate/65 font-medium">
                      Open a destination guide or switch your view to see who is there.
                    </p>
                  </div>
                  <Link
                    href="/destinations"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sunset hover:underline"
                  >
                    Explore All Destinations
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {MORE_HUBS_DIRECTORY.map((hub) => {
                    const hubPhotos = memories.filter(
                      (m) => m.hubId === hub.id && m.visibility === "hub_public"
                    );
                    return (
                      <div
                        key={hub.id}
                        className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10 flex flex-col justify-between gap-3.5"
                      >
                        <div className="space-y-2.5">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-sm font-bold text-slate">{hub.name}</span>
                            </div>
                            <p className="text-xs text-slate/65 font-medium">{hub.highlight}</p>
                          </div>

                          {/* Public Hub-Tagged Photos Automatically Routed Here */}
                          {hubPhotos.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-bold text-slate/55 inline-flex items-center gap-1">
                                <Camera className="w-3 h-3" />
                                {hubPhotos.length} Hub {hubPhotos.length === 1 ? "Photo" : "Photos"}
                              </p>
                              <div className="grid grid-cols-3 gap-1.5">
                                {hubPhotos.slice(0, 3).map((photo) => (
                                  <div
                                    key={photo.id}
                                    className="relative aspect-square rounded-lg overflow-hidden bg-slate/10 border border-slate/10"
                                  >
                                    <Image
                                      src={photo.url}
                                      alt={photo.caption}
                                      fill
                                      referrerPolicy="no-referrer"
                                      className="object-cover"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedHub(hub.id);
                              setAvailabilityFilter("all");
                            }}
                            className="flex-1 py-2 rounded-lg bg-white border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5 transition-colors"
                          >
                            Filter Here
                          </button>
                          <Link
                            href={`/destinations/${hub.id}`}
                            className="flex-1 py-2 rounded-lg bg-slate text-white text-xs font-bold hover:bg-slate/90 transition-colors text-center"
                          >
                            Open Guide
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Tagged Photos Modal for a Specific Travel Kin */}
      <AnimatePresence>
        {activePhotosKin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
          >
            <div
              className="absolute inset-0 bg-slate/45 backdrop-blur-sm"
              onClick={() => setActivePhotosKin(null)}
            />
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate/10 overflow-hidden max-h-[85vh] flex flex-col"
            >
              <div className="px-6 py-4 border-b border-slate/10 bg-[#F9F8F6] flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate">
                    Tagged Photos with {activePhotosKin.name}
                  </h3>
                  <p className="text-xs font-medium text-slate/60">
                    Photos tagged with {activePhotosKin.name} appear here automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePhotosKin(null)}
                  aria-label="Close tagged photos"
                  className="p-2 hover:bg-slate/10 rounded-full transition-colors text-slate/70"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto">
                {(() => {
                  const kinPhotos = memories.filter((m) =>
                    m.taggedKinIds.includes(activePhotosKin.id)
                  );
                  if (kinPhotos.length === 0) {
                    return (
                      <div className="py-10 text-center space-y-2">
                        <Camera className="w-8 h-8 text-slate/35 mx-auto" />
                        <p className="text-sm font-bold text-slate">
                          No photos tagged with {activePhotosKin.name} yet
                        </p>
                        <p className="text-xs font-medium text-slate/60">
                          Upload a photo in Trip Photos and tag {activePhotosKin.name} to see it here.
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {kinPhotos.map((photo) => {
                        const evLabel = getEventLabel(photo.eventId);
                        return (
                          <div
                            key={photo.id}
                            className="rounded-xl overflow-hidden border border-slate/10 bg-[#F9F8F6] flex flex-col"
                          >
                            <div className="relative aspect-[4/3] bg-slate/10">
                              <Image
                                src={photo.url}
                                alt={photo.caption}
                                fill
                                referrerPolicy="no-referrer"
                                className="object-cover"
                              />
                              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white text-[11px] font-semibold">
                                {getHubLabel(photo.hubId)}
                              </span>
                            </div>
                            <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                              <div className="space-y-1">
                                {evLabel && (
                                  <p className="text-[11px] font-bold text-slate/60 inline-flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {evLabel}
                                  </p>
                                )}
                                <p className="text-xs font-semibold text-slate leading-relaxed">
                                  &ldquo;{photo.caption}&rdquo;
                                </p>
                              </div>
                              <div className="flex items-center justify-between pt-2 border-t border-slate/10">
                                <span className="text-[11px] font-medium text-slate/55">
                                  {photo.date}
                                </span>
                                {perms.canUploadMemories && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      untagKinFromMemory(photo.id, activePhotosKin.id)
                                    }
                                    className="text-[11px] font-bold text-slate/60 hover:text-red-600 transition-colors"
                                  >
                                    Remove Tag
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pre-Contact Trust Passport Modal (Check Before You Message or Join) */}
      <AnimatePresence>
        {activeTrustKin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6"
          >
            <div
              className="absolute inset-0 bg-slate/50 backdrop-blur-sm"
              onClick={() => setActiveTrustKin(null)}
            />
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate/10 overflow-hidden max-h-[88vh] flex flex-col"
            >
              {/* Top Bar */}
              <div className="px-6 py-4 border-b border-slate/10 bg-[#F9F8F6] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden border border-slate/15 shrink-0">
                    <Image
                      src={activeTrustKin.image}
                      alt={activeTrustKin.name}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover object-top"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate">
                        {activeTrustKin.name}&apos;s Trust Passport
                      </h3>
                      {activeTrustKin.verified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200 text-[11px] font-bold">
                          <ShieldCheck className="w-3 h-3" />
                          ID Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                          <AlertTriangle className="w-3 h-3" />
                          ID Pending
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate/60">
                      {activeTrustKin.location} · Safety check before messaging or joining
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTrustKin(null)}
                  aria-label="Close Trust Passport"
                  className="p-2 hover:bg-slate/10 rounded-full transition-colors text-slate/70"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-5">
                {!activeTrustKin.verified && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs">
                      <p className="font-bold">Government ID &amp; live selfie check not completed yet</p>
                      <p className="text-amber-800/90 leading-relaxed font-medium">
                        For your safety, keep conversations inside Travel Kin and avoid sharing private meeting locations or joining boat splits until {activeTrustKin.name} completes verification.
                      </p>
                    </div>
                  </div>
                )}

                {/* Verification Checklist */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate/60">
                    Identity &amp; Safety Checks
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        label: "Gov ID + 3D Liveness",
                        sub: activeTrustKin.trustCheck.idAndLivenessVerified
                          ? `Checked ${activeTrustKin.trustCheck.verifiedDate}`
                          : "Not completed yet",
                        passed: activeTrustKin.trustCheck.idAndLivenessVerified,
                      },
                      {
                        label: "Profile Photo Face Match",
                        sub: activeTrustKin.trustCheck.profileFaceMatched
                          ? "Matches live selfie"
                          : "Pending face match",
                        passed: activeTrustKin.trustCheck.profileFaceMatched,
                      },
                      {
                        label: "Mobile Phone OTP",
                        sub: activeTrustKin.trustCheck.phoneVerified
                          ? "Verified phone number"
                          : "Not verified",
                        passed: activeTrustKin.trustCheck.phoneVerified,
                      },
                      {
                        label: "Emergency Contact Set",
                        sub: activeTrustKin.trustCheck.emergencyContactOnFile
                          ? "Active safety circle"
                          : "Not added yet",
                        passed: activeTrustKin.trustCheck.emergencyContactOnFile,
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/10 flex items-start gap-2.5"
                      >
                        {row.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate">{row.label}</p>
                          <p className="text-[11px] font-medium text-slate/60">{row.sub}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Behavioural Proof (ID ≠ Behaviour) */}
                {(() => {
                  const liveRep = reputationMap[activeTrustKin.id];
                  const hostedCount = liveRep?.hostedTotal ?? activeTrustKin.trustCheck.completedTrips;
                  const vouchCount = liveRep?.vouchCount ?? activeTrustKin.vibeStats.reviews;
                  const showUpCount = liveRep?.showUpCount ?? 0;
                  const liveVouches = liveRep?.vouches ?? [];
                  const myExistingVouch = userId
                    ? peerVouches.find((v) => v.id === getPeerVouchId(userId, activeTrustKin.id)) ?? null
                    : null;

                  return (
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xl bg-white border border-slate/10 text-center">
                          <p className="text-lg font-extrabold text-slate tabular-nums">
                            {hostedCount}
                          </p>
                          <p className="text-[11px] font-semibold text-slate/60">
                            {liveRep ? "Hosted Meetups" : "Completed Trips"}
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-white border border-slate/10 text-center">
                          <p className="text-lg font-extrabold text-slate tabular-nums">
                            {vouchCount}
                          </p>
                          <p className="text-[11px] font-semibold text-slate/60">Peer Vouches</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-white border border-slate/10 text-center">
                          <p className="text-lg font-extrabold text-slate tabular-nums">
                            {liveRep
                              ? showUpCount
                              : activeTrustKin.trustCheck.safetyRating > 0
                              ? `${activeTrustKin.trustCheck.safetyRating.toFixed(1)} / 5`
                              : "—"}
                          </p>
                          <p className="text-[11px] font-semibold text-slate/60">
                            {liveRep ? "Show-Up Checks" : "Peer Safety"}
                          </p>
                        </div>
                      </div>

                      {liveVouches.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-slate/70">Recent Verified Vouches</p>
                          <div className="space-y-2">
                            {liveVouches.slice(0, 3).map((v) => (
                              <div
                                key={v.id}
                                className="p-3 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2 text-slate/70 font-semibold">
                                  <span className="text-slate font-bold">{v.fromName}</span>
                                  <span>
                                    {VOUCH_CONTEXT_LABELS[v.contextType]}
                                    {v.showedUp ? " · Showed up" : ""}
                                  </span>
                                </div>
                                {v.note && (
                                  <p className="text-slate/75 leading-relaxed">&ldquo;{v.note}&rdquo;</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {userId && (
                        <PeerVouchForm
                          currentUserId={userId}
                          currentUserName={displayName}
                          canVouchVerified={perms.canMessage}
                          targetUserId={activeTrustKin.id}
                          targetName={activeTrustKin.name}
                          defaultContext="crew_trip"
                          existingVouch={myExistingVouch}
                        />
                      )}
                    </div>
                  );
                })()}

                {activeTrustKin.trustCheck.mutualKins.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/10 flex items-center gap-2.5 text-xs font-medium text-slate/75">
                    <Users className="w-4 h-4 text-slate/60 shrink-0" />
                    <span>
                      Travelled before with ID-verified members:{" "}
                      <strong className="text-slate">
                        {activeTrustKin.trustCheck.mutualKins.join(", ")}
                      </strong>
                    </span>
                  </div>
                )}

                {/* UK Compliance Note */}
                <p className="text-[11px] font-medium text-slate/55 leading-relaxed">
                  We do not keep your ID documents. They are deleted right after your check finishes — only your verification status is shown here (UK GDPR &amp; Data Protection Act 2018).
                </p>

                {/* Actions */}
                <div className="pt-3 border-t border-slate/10 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenChat(activeTrustKin)}
                      className="flex-1 py-3 px-4 rounded-xl bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-all inline-flex items-center justify-center gap-1.5"
                    >
                      {!perms.canMessage && <Lock className="w-3.5 h-3.5" />}
                      {perms.canMessage
                        ? `Message ${activeTrustKin.name}`
                        : "Verify Your ID to Message"}
                    </button>
                    {activeTrustKin.trustCheck.videoIntroAvailable && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!perms.canMessage) {
                            handleOpenChat(activeTrustKin);
                            return;
                          }
                          trackEvent("kin_video_check_request", { hub_id: activeTrustKin.hubId, verified: activeTrustKin.verified });
                          setActiveTrustKin(null);
                          showPrompt(
                            `Preview only: 2-minute safety video check with ${activeTrustKin.name} is not connected to live calling yet.`
                          );
                        }}
                        className="px-4 py-3 rounded-xl bg-white border border-slate/15 text-slate text-xs font-bold hover:bg-slate/5 transition-colors inline-flex items-center gap-1.5"
                      >
                        <Video className="w-3.5 h-3.5 text-slate/70" />
                        2-Min Video Check (Preview)
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate/55 inline-flex items-center gap-1 font-medium">
                      <Phone className="w-3 h-3" />
                      UK Online Safety Act reporting protected
                    </span>
                    <button
                      type="button"
                      onClick={() => handleBlockOrReport(activeTrustKin)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      Block &amp; Report
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ReportBlockModal
        isOpen={Boolean(reportTargetKin)}
        onClose={() => setReportTargetKin(null)}
        reporterId={userId}
        reporterName={displayName}
        targetType="user"
        targetId={reportTargetKin?.id ?? "unknown"}
        targetName={reportTargetKin?.name ?? "Member"}
        contextLabel={
          reportTargetKin
            ? `Crew Hub · ${reportTargetKin.location}`
            : undefined
        }
        onSubmitted={({ alsoBlocked, persisted }) => {
          const target = reportTargetKin;
          if (!target) return;
          if (alsoBlocked && !persisted) {
            setLocalBlockedKinIds((prev) =>
              prev.includes(target.id) ? prev : [...prev, target.id]
            );
            showPrompt(`${target.name} has been hidden in this browser session.`);
          } else if (alsoBlocked && persisted) {
            showPrompt(
              `Report submitted privately to moderators. ${target.name} is now blocked from your feeds.`
            );
          } else if (persisted) {
            showPrompt(
              `Report submitted privately to Travel Kin moderators.`
            );
          }
        }}
      />
    </div>
  );
}
