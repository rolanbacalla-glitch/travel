"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Sparkles,
  Loader2,
  BadgeCheck,
  MapPin,
  Clock,
  Utensils,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Send,
  Lock,
  ArrowRight,
  Star,
  Radio,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { SPEND_TIER_OPTIONS, type SpendTier } from "@/lib/data/destinationGuides";
import {
  draftDestinationPreview,
  fetchMatchingLiveSpots,
  submitDestinationRequest,
  type DestinationCategoryTag,
  type DestinationDraft,
} from "@/lib/destinations/requests";
import { findNearestCuratedHubs } from "@/lib/destinations/nearestHubs";
import {
  findDestinationTypoSuggestions,
  isSpellingCorrection,
} from "@/lib/destinations/fuzzyMatch";
import { destinations as curatedDestinations } from "@/lib/data";
import type { LiveSpotRecord } from "@/lib/live/liveSpots";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { useProfileStore } from "@/lib/stores/useProfile";

interface DraftDestinationModalProps {
  isOpen: boolean;
  initialQuery: string;
  onClose: () => void;
}

export function DraftDestinationModal({
  isOpen,
  initialQuery,
  onClose,
}: DraftDestinationModalProps) {
  const { user, isAdmin } = useAuthContext();
  const profile = useProfileStore();
  const isLocalGuide = Boolean(profile.isLocalGuide || isAdmin);

  const [placeQuery, setPlaceQuery] = useState(initialQuery);
  const [draft, setDraft] = useState<DestinationDraft | null>(null);
  const [drafting, setDrafting] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);

  const [localInsight, setLocalInsight] = useState("");
  const [fallbackRegion, setFallbackRegion] = useState("Philippines");
  const [fallbackTag, setFallbackTag] = useState<DestinationCategoryTag>("islands");
  const [fallbackSpendTier, setFallbackSpendTier] = useState<SpendTier | "">("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [matchingSpots, setMatchingSpots] = useState<LiveSpotRecord[]>([]);

  const curatedTypoMatches = useMemo(() => {
    const q = placeQuery.trim();
    if (q.length < 3) return [];
    const pool = curatedDestinations.filter((d) => d.id !== "philippines");
    return findDestinationTypoSuggestions(q, pool, 2).filter((m) => m.distance <= 2.5);
  }, [placeQuery]);

  const draftSpellingFix = useMemo(() => {
    if (!draft?.title) return false;
    return isSpellingCorrection(placeQuery, draft.title);
  }, [placeQuery, draft?.title]);

  const nearestHubs = useMemo(() => {
    const q = (draft?.title || placeQuery).trim();
    if (q.length < 2) return [];
    return findNearestCuratedHubs({
      query: q,
      region: draft?.region,
      entryHub: draft?.entryHub,
      tag: draft?.tag,
      draftNearestIds: draft?.nearestHubIds,
      limitCount: 2,
    });
  }, [draft, placeQuery]);

  useEffect(() => {
    if (isOpen) {
      setPlaceQuery(initialQuery);
      setDraft(null);
      setDraftError(null);
      setSubmitError(null);
      setSubmittedId(null);
      setMatchingSpots([]);
    }
  }, [isOpen, initialQuery]);

  useEffect(() => {
    if (!isOpen || !user) {
      setMatchingSpots([]);
      return;
    }
    const q = (draft?.title || placeQuery).trim();
    if (q.length < 2) {
      setMatchingSpots([]);
      return;
    }
    let cancelled = false;
    const terms = [
      q,
      ...(draft?.region ? [draft.region] : []),
      ...nearestHubs.map((h) => h.id),
    ];
    void fetchMatchingLiveSpots(terms).then((spots) => {
      if (!cancelled) setMatchingSpots(spots);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, user, draft?.title, draft?.region, placeQuery, nearestHubs]);

  const handleGenerateDraft = async () => {
    const trimmed = placeQuery.trim();
    if (trimmed.length < 2) {
      setDraftError("Please enter a place name (at least 2 characters).");
      return;
    }
    setDrafting(true);
    setDraftError(null);
    const result = await draftDestinationPreview(trimmed, localInsight);
    setDrafting(false);
    if (result.draft) {
      setDraft(result.draft);
    } else {
      setDraftError(result.error || "Could not draft a guide right now.");
    }
  };

  const handleSubmitQueue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const id = await submitDestinationRequest({
        query: placeQuery.trim(),
        draft,
        localInsight,
        submittedById: user.uid,
        submittedByName:
          profile.name ||
          user.displayName ||
          user.email?.split("@")[0] ||
          "Traveller",
        submittedByIsLocalGuide: isLocalGuide,
        fallbackRegion,
        fallbackTag,
        fallbackSpendTier,
      });
      setSubmittedId(id);
    } catch {
      setSubmitError("Could not submit to the Admin Queue right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="relative w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate/10 max-h-[92vh] overflow-y-auto"
          >
            <div className="p-6 sm:p-7 space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-ocean inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Draft &amp; Suggest a Destination
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate">
                    {draft ? draft.title : placeQuery || "New Destination"}
                  </h2>
                  <p className="text-xs text-slate/65">
                    Generate an instant draft preview and send it to the Admin Queue for review.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="p-2 rounded-full hover:bg-slate/5 text-slate/70 shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {submittedId ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5 max-w-md mx-auto">
                    <h3 className="text-xl font-bold text-slate">Sent to the Admin Queue</h3>
                    <p className="text-sm text-slate/70">
                      Thanks for helping grow Travel Kin. An admin will review{" "}
                      <strong>{draft?.title || placeQuery}</strong> and add verified photos before publishing it publicly.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-3 rounded-full bg-slate text-white text-xs font-bold hover:bg-slate/90 transition-colors"
                  >
                    Back to Destinations
                  </button>
                </div>
              ) : (
                <>
                  {/* Search / Generate controls */}
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      value={placeQuery}
                      onChange={(e) => setPlaceQuery(e.target.value)}
                      maxLength={80}
                      placeholder="e.g. Dumaguete, Legazpi, Puerto Princesa"
                      className="flex-1 px-4 py-3 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm font-medium text-slate outline-none focus:bg-white focus:border-ocean"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateDraft}
                      disabled={drafting || placeQuery.trim().length < 2}
                      className="px-5 py-3 rounded-xl bg-ocean hover:bg-ocean/90 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      {drafting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      {draft ? "Regenerate Draft" : "Draft Guide Preview"}
                    </button>
                  </div>

                  {/* Typo Guard: Already in Curated Catalog */}
                  {curatedTypoMatches.length > 0 && !draft && (
                    <div className="p-3.5 rounded-xl bg-ocean/5 border border-ocean/20 space-y-2">
                      <p className="text-xs font-bold text-slate">
                        Did you mean an existing curated destination?
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {curatedTypoMatches.map((match) => (
                          <Link
                            key={match.destination.id}
                            href={`/destinations/${match.destination.id}`}
                            onClick={onClose}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-ocean/25 hover:border-ocean text-xs font-bold text-ocean transition-colors"
                          >
                            {match.destination.title}
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {draftError && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                      <span>{draftError}</span>
                    </div>
                  )}

                  {/* Generated Draft Preview */}
                  {draft && (
                    <div className="rounded-2xl border border-ocean/20 bg-[#F9F8F6] p-5 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate/10">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-ocean">
                          Draft preview · not yet curated by Travel Kin
                        </span>
                        <span className="text-xs font-bold text-slate/75">
                          {draft.spendTier}
                        </span>
                      </div>

                      {draftSpellingFix && (
                        <p className="text-xs text-ocean bg-ocean/5 border border-ocean/15 rounded-lg px-3 py-2">
                          Corrected spelling to <strong>{draft.title}</strong> (you searched &ldquo;{placeQuery.trim()}&rdquo;).
                        </p>
                      )}

                      <div className="space-y-1.5">
                        <h3 className="text-lg font-bold text-slate">{draft.title}</h3>
                        <p className="text-xs font-semibold text-slate/65">
                          {draft.region} · {draft.vibe} · {draft.idealStay} · {draft.bestMonths}
                        </p>
                        <p className="text-sm text-slate/85 leading-relaxed pt-1">
                          {draft.description}
                        </p>
                      </div>

                      {draft.landmarks?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate/65 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-ocean" />
                            Key Landmarks
                          </h4>
                          <div className="space-y-1.5">
                            {draft.landmarks.map((l) => (
                              <div key={l.name} className="text-xs text-slate/80">
                                <strong className="text-slate">{l.name}</strong> ({l.area}) — {l.tip}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {draft.activities?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate/65 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-ocean" />
                            What to Do
                          </h4>
                          <div className="grid sm:grid-cols-2 gap-2">
                            {draft.activities.map((act) => (
                              <div
                                key={act.title}
                                className="p-3 rounded-xl bg-white border border-slate/10 text-xs space-y-0.5"
                              >
                                <p className="font-bold text-slate">{act.title}</p>
                                <p className="text-[11px] font-semibold text-ocean">
                                  {act.format}
                                </p>
                                <p className="text-slate/70">{act.summary}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {draft.localFood?.length > 0 && (
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate/65 flex items-center gap-1.5">
                            <Utensils className="w-3.5 h-3.5 text-ocean" />
                            Local Food
                          </h4>
                          <p className="text-xs text-slate/75">
                            {draft.localFood.map((f) => `${f.dish} (${f.note})`).join(" · ")}
                          </p>
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate/10 space-y-1 text-xs text-slate/75">
                        <p className="flex items-center gap-1.5 font-bold text-slate">
                          <ShieldCheck className="w-3.5 h-3.5 text-ocean" />
                          Getting There &amp; Safety
                        </p>
                        <p>{draft.logistics.gettingThere}</p>
                        <p>{draft.logistics.safetyNote}</p>
                      </div>
                    </div>
                  )}

                  {/* Nearest Curated Hubs (Zero Dead Ends) */}
                  {nearestHubs.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate/65">
                          Closest curated Travel Kin hubs
                        </h3>
                        <span className="text-[11px] font-medium text-slate/55">
                          Verified safety, stays &amp; guides
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {nearestHubs.map((hub) => (
                          <Link
                            key={hub.id}
                            href={`/destinations/${hub.id}`}
                            onClick={onClose}
                            className="group flex items-center gap-3 p-2.5 rounded-xl bg-[#F9F8F6] hover:bg-white border border-slate/10 hover:border-ocean/30 transition-all"
                          >
                            <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-slate/10">
                              <Image
                                src={hub.image}
                                alt={hub.title}
                                fill
                                sizes="56px"
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="text-sm font-bold text-slate truncate group-hover:text-ocean transition-colors">
                                {hub.title}
                              </p>
                              <p className="text-[11px] text-slate/65 truncate">
                                {hub.reason} · {hub.spendTier}
                              </p>
                              <p className="text-[11px] font-semibold text-slate/70 inline-flex items-center gap-1 tabular-nums">
                                <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                                {hub.rating.toFixed(1)}
                                {hub.idealStay ? ` · ${hub.idealStay}` : ""}
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate/35 group-hover:text-ocean shrink-0 transition-colors" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Live Community Signals Nearby (Signed-in only) */}
                  {matchingSpots.length > 0 && (
                    <div className="space-y-2 rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-4">
                      <p className="text-xs font-bold text-emerald-900 inline-flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-emerald-600" />
                        Live Now nearby
                      </p>
                      <div className="space-y-2">
                        {matchingSpots.map((spot) => (
                          <Link
                            key={spot.id}
                            href={`/spot/${spot.id}`}
                            onClick={onClose}
                            className="flex items-center justify-between gap-3 bg-white px-3 py-2.5 rounded-lg border border-emerald-200/60 hover:border-emerald-400 transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate truncate">
                                {spot.title}
                              </p>
                              <p className="text-[11px] text-slate/65 truncate">
                                {spot.area ? `${spot.area}, ${spot.destinationName}` : spot.destinationName}
                                {spot.hostIsLocalGuide ? " · ID-Verified" : ""}
                                {" · Venue after RSVP"}
                              </p>
                            </div>
                            <span className="text-[11px] font-bold text-emerald-700 whitespace-nowrap shrink-0 tabular-nums">
                              {spot.rsvpCount}/{spot.maxSeats} in
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Submit to Admin Queue */}
                  <form onSubmit={handleSubmitQueue} className="space-y-4 pt-3 border-t border-slate/10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate">
                        Send to Admin Queue
                      </h3>
                      {isLocalGuide && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-ocean">
                          <BadgeCheck className="w-4 h-4" />
                          Verified traveller contribution
                        </span>
                      )}
                    </div>

                    {!draft && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          value={fallbackRegion}
                          onChange={(e) => setFallbackRegion(e.target.value)}
                          maxLength={80}
                          placeholder="Region (e.g. Visayas)"
                          className="px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-medium text-slate outline-none"
                        />
                        <select
                          value={fallbackTag}
                          onChange={(e) => setFallbackTag(e.target.value as DestinationCategoryTag)}
                          className="px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-bold text-slate outline-none"
                        >
                          <option value="islands">Islands</option>
                          <option value="mountains">Mountains</option>
                          <option value="jungles">Jungles</option>
                          <option value="cities">Urban / Cities</option>
                        </select>
                        <select
                          value={fallbackSpendTier}
                          onChange={(e) => setFallbackSpendTier(e.target.value as SpendTier | "")}
                          className="px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-bold text-slate outline-none"
                        >
                          <option value="">Spend tier (optional)</option>
                          {SPEND_TIER_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label htmlFor="local-insight" className="text-xs font-bold text-slate/70">
                        {isLocalGuide
                          ? "Add ID-verified insight (tips, best areas, transport & safety notes)"
                          : "Why should we add this place? (optional local tip)"}
                      </label>
                      <textarea
                        id="local-insight"
                        rows={3}
                        maxLength={800}
                        value={localInsight}
                        onChange={(e) => setLocalInsight(e.target.value)}
                        placeholder="Share landmarks, safe neighbourhoods, or transport reality from your visit..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm font-medium text-slate outline-none focus:bg-white focus:border-ocean resize-none"
                      />
                    </div>

                    {submitError && (
                      <p className="text-xs font-semibold text-red-600">{submitError}</p>
                    )}

                    {user ? (
                      <button
                        type="submit"
                        disabled={submitting || placeQuery.trim().length < 2}
                        className="w-full py-3.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Submit to Admin Queue
                      </button>
                    ) : (
                      <Link
                        href="/login?next=/destinations"
                        className="w-full py-3.5 rounded-xl bg-slate text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate/90 transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5 text-lagoon-light" />
                        Sign in to submit this place to the Admin Queue
                      </Link>
                    )}
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
