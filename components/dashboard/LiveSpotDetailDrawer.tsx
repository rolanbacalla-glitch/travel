"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  MapPin,
  Clock,
  Users,
  Share2,
  Check,
  ExternalLink,
  ShieldCheck,
  Send,
  Lock,
  BadgeCheck,
  Trash2,
  CircleOff,
  Flag,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BILL_STYLE_LABELS,
  buildGoogleMapsUrl,
  canViewExactSpotVenue,
  closeLiveSpot,
  deleteLiveSpot,
  formatSpotRelativeTime,
  formatTimeLeft,
  getCategoryMeta,
  getPublicAreaLabel,
  getSpotShareUrl,
  isSpotExpired,
  joinLiveSpot,
  leaveLiveSpot,
  postSpotUpdate,
  subscribeSpotRsvps,
  subscribeSpotUpdates,
  updateRsvpStatus,
  type LiveSpotRecord,
  type LiveSpotRsvpRecord,
  type LiveSpotUpdateRecord,
} from "@/lib/live/liveSpots";
import { saveTimerPrefill } from "@/lib/safety/offlineQueue";
import { ReportBlockModal } from "@/components/safety/ReportBlockModal";
import { ReputationLine } from "@/components/safety/ReputationLine";
import { PeerVouchForm } from "@/components/safety/PeerVouchForm";
import type { MemberReputation, PeerVouchRecord } from "@/lib/profiles/reputation";
import { cn } from "@/lib/utils";

interface LiveSpotDetailDrawerProps {
  spot: LiveSpotRecord | null;
  onClose: () => void;
  currentUserId: string | null;
  currentUserName: string;
  canInteractVerified: boolean;
  isAdmin: boolean;
  nowMs: number;
  hostReputation?: MemberReputation | null;
  existingHostVouch?: PeerVouchRecord | null;
}

export function LiveSpotDetailDrawer({
  spot,
  onClose,
  currentUserId,
  currentUserName,
  canInteractVerified,
  isAdmin,
  nowMs,
  hostReputation = null,
  existingHostVouch = null,
}: LiveSpotDetailDrawerProps) {
  const [rsvps, setRsvps] = useState<LiveSpotRsvpRecord[]>([]);
  const [updates, setUpdates] = useState<LiveSpotUpdateRecord[]>([]);
  const [updateText, setUpdateText] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const spotId = spot?.id ?? null;

  useEffect(() => {
    if (!spotId) {
      setRsvps([]);
      setUpdates([]);
      return;
    }
    const unsubRsvps = currentUserId
      ? subscribeSpotRsvps(spotId, setRsvps, () => setRsvps([]))
      : () => {};
    const unsubUpdates = subscribeSpotUpdates(spotId, setUpdates, () => setUpdates([]));
    return () => {
      unsubRsvps();
      unsubUpdates();
    };
  }, [spotId, currentUserId]);

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
  };

  if (!spot) return null;

  const isHost = Boolean(currentUserId && spot.hostId === currentUserId);
  const myRsvp = currentUserId ? rsvps.find((r) => r.userId === currentUserId) : undefined;
  const expired = isSpotExpired(spot, nowMs);
  const catMeta = getCategoryMeta(spot.category);
  const isFull = spot.rsvpCount >= spot.maxSeats;
  const canPostUpdate = Boolean(!expired && currentUserId && (isHost || myRsvp));
  const showExactVenue = canViewExactSpotVenue(
    spot,
    currentUserId,
    Boolean(myRsvp),
    isAdmin
  );
  const areaLabel = getPublicAreaLabel(spot);

  const handleShare = async () => {
    const url = getSpotShareUrl(spot.id);
    const shareTitle = showExactVenue ? spot.venue : spot.title;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${shareTitle} — Travel Kin Live Spot`,
          text: `${spot.hostName} is hosting a live hangout in ${spot.destinationName}. RSVP to unlock the exact venue.`,
          url,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      }
    } catch {
      // User cancelled share sheet
    }
  };

  const handleJoin = async () => {
    if (!currentUserId) return;
    setBusy(true);
    try {
      await joinLiveSpot(spot, currentUserId, currentUserName, "going");
      showTempFeedback("You're on the list! Say hi in live updates.");
    } catch (err) {
      showTempFeedback(
        err instanceof Error && !err.message.startsWith("{")
          ? err.message
          : "Seat count changed — please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleHere = async () => {
    if (!currentUserId || !myRsvp) return;
    setBusy(true);
    try {
      await updateRsvpStatus(
        spot.id,
        currentUserId,
        currentUserName,
        myRsvp.status === "here" ? "going" : "here"
      );
    } catch {
      showTempFeedback("Could not update your arrival status.");
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    if (!currentUserId) return;
    setBusy(true);
    try {
      await leaveLiveSpot(spot, currentUserId);
      showTempFeedback("Removed your RSVP.");
    } catch {
      showTempFeedback("Could not leave right now. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleSendUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !updateText.trim()) return;
    setBusy(true);
    try {
      await postSpotUpdate(spot.id, currentUserId, currentUserName, isHost, updateText);
      setUpdateText("");
    } catch {
      showTempFeedback("Could not send update right now.");
    } finally {
      setBusy(false);
    }
  };

  const handleCloseSpot = async () => {
    setBusy(true);
    try {
      await closeLiveSpot(spot.id);
      showTempFeedback("Spot closed — invite link now shows it has ended.");
    } catch {
      showTempFeedback("Could not close this spot.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSpot = async () => {
    setBusy(true);
    try {
      await deleteLiveSpot(spot.id);
      onClose();
    } catch {
      showTempFeedback("Could not delete this spot.");
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate/45 backdrop-blur-sm"
        />
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="relative w-full max-w-md bg-white h-full shadow-2xl border-l border-slate/10 flex flex-col"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-slate/10 flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="text-ocean">{catMeta.label}</span>
                <span className="text-slate/30" aria-hidden="true">·</span>
                <span className={expired ? "text-slate/50" : "text-emerald-700"}>
                  {expired ? "Ended" : spot.timing === "now" ? "Live Now" : "Starting Soon"}
                </span>
                {spot.spendTier && (
                  <>
                    <span className="text-slate/30" aria-hidden="true">·</span>
                    <span className="text-slate/65">{spot.spendTier}</span>
                  </>
                )}
              </div>
              <h3 className="text-xl font-bold text-slate leading-snug">
                {showExactVenue ? spot.venue : spot.title}
              </h3>
              <p className="text-sm text-slate/70">
                {showExactVenue
                  ? spot.title
                  : "Exact venue name & map pin unlock after you RSVP"}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live spot details"
              className="p-2 rounded-full hover:bg-slate/5 text-slate/70 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {feedback && (
              <div className="px-3.5 py-2.5 rounded-xl bg-slate text-white text-xs font-semibold">
                {feedback}
              </div>
            )}

            {/* Meta info */}
            <div className="space-y-2.5 text-sm text-slate/80">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-ocean shrink-0" />
                <span>{areaLabel}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-ocean shrink-0" />
                <span>
                  {expired
                    ? "This live invite has wrapped up."
                    : `${formatTimeLeft(spot.expiresAtMs, nowMs)} · ${BILL_STYLE_LABELS[spot.billStyle]}`}
                </span>
              </p>
              <div className="space-y-1">
                <p className="flex items-center gap-2 flex-wrap">
                  <Users className="w-4 h-4 text-ocean shrink-0" />
                  <span className="tabular-nums font-semibold text-slate">
                    {spot.rsvpCount}/{spot.maxSeats} people
                  </span>
                  <span className="text-slate/60">· Hosted by {spot.hostName}</span>
                  {spot.hostIsLocalGuide && (
                    <BadgeCheck className="w-4 h-4 text-ocean shrink-0" aria-label="ID Verified Host" />
                  )}
                </p>
                <div className="pl-6">
                  <ReputationLine isVerified reputation={hostReputation} context="host" />
                </div>
              </div>
            </div>

            {spot.note && (
              <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm text-slate/80 leading-relaxed">
                {spot.note}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2.5">
              {!expired && !isHost && currentUserId && canInteractVerified && (
                myRsvp ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleToggleHere}
                      className={cn(
                        "py-2.5 rounded-xl text-xs font-bold border transition-colors",
                        myRsvp.status === "here"
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "bg-white border-ocean text-ocean hover:bg-ocean/5"
                      )}
                    >
                      {myRsvp.status === "here" ? "Checked in: Here" : "Mark I'm Here"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleLeave}
                      className="py-2.5 rounded-xl text-xs font-bold border border-slate/15 text-slate/75 hover:bg-slate/5 transition-colors"
                    >
                      Can&apos;t make it
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busy || isFull}
                    onClick={handleJoin}
                    className="w-full py-3 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold transition-colors disabled:opacity-50"
                  >
                    {isFull ? "Spot is Full" : "Count me in · On my way"}
                  </button>
                )
              )}

              {!expired && !canInteractVerified && (
                <div className="space-y-2.5">
                  <div className="p-3.5 rounded-xl bg-ocean/5 border border-ocean/15 text-xs text-slate/80 space-y-1">
                    <p className="font-bold text-slate tabular-nums">
                      {spot.rsvpCount} verified {spot.rsvpCount === 1 ? "traveller" : "travellers"} in · {Math.max(0, spot.maxSeats - spot.rsvpCount)} {spot.maxSeats - spot.rsvpCount === 1 ? "seat" : "seats"} open
                    </p>
                    <p className="text-slate/65 leading-relaxed">
                      General area: {areaLabel}
                      {spot.spendTier ? ` · ${spot.spendTier}` : ""} · {BILL_STYLE_LABELS[spot.billStyle]}. Exact venue name and map pin stay hidden until you verify and RSVP.
                    </p>
                  </div>
                  <Link
                    href={currentUserId ? "/verify?reason=live_spot" : "/onboarding"}
                    className="w-full py-3 rounded-xl bg-slate text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate/90 transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5 text-lagoon-light" />
                    <span>
                      {currentUserId
                        ? "Verify ID (~2 mins) to join & unlock map pin"
                        : "Sign up to join live spots"}
                    </span>
                  </Link>
                </div>
              )}

              {!isHost && currentUserId && myRsvp && (
                <PeerVouchForm
                  currentUserId={currentUserId}
                  currentUserName={currentUserName}
                  canVouchVerified={canInteractVerified}
                  targetUserId={spot.hostId}
                  targetName={spot.hostName}
                  defaultContext="live_spot"
                  existingVouch={existingHostVouch}
                />
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleShare}
                  className="py-2.5 px-3 rounded-xl bg-[#F9F8F6] hover:bg-slate/10 border border-slate/10 text-xs font-bold text-slate flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copied ? "Link copied" : "Share Invite"}</span>
                </button>

                {showExactVenue ? (
                  <a
                    href={buildGoogleMapsUrl(spot)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-[#F9F8F6] hover:bg-slate/10 border border-slate/10 text-xs font-bold text-slate flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-ocean" />
                    <span>Open Map</span>
                  </a>
                ) : (
                  <Link
                    href={`/spot/${spot.id}`}
                    className="py-2.5 px-3 rounded-xl bg-[#F9F8F6] hover:bg-slate/10 border border-slate/10 text-xs font-bold text-slate flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5 text-ocean" />
                    <span>Map after RSVP</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Safety Tie-In */}
            <div className="p-3.5 rounded-xl bg-ocean/5 border border-ocean/15 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-ocean shrink-0 mt-0.5" />
                <p className="text-xs text-slate/80 leading-snug">
                  {catMeta.isNightlife
                    ? "Heading underground or out late? Start a low-signal check-in before entering."
                    : "Heading out solo? Pre-set a check-in timer with this venue."}
                </p>
              </div>
              <Link
                href="/dashboard?tab=safety"
                onClick={() => {
                  saveTimerPrefill({
                    destination: (showExactVenue
                      ? `${spot.venue}${spot.area ? `, ${spot.area}` : ""}`
                      : areaLabel
                    ).slice(0, 80),
                    mode: catMeta.isNightlife ? "dead_zone" : "en_route",
                    minutes: catMeta.isNightlife ? 120 : 60,
                    graceMinutes: 20,
                  });
                  onClose();
                }}
                className="text-xs font-bold text-ocean hover:underline whitespace-nowrap shrink-0"
              >
                Set Check-In
              </Link>
            </div>

            {/* Who's Going */}
            {currentUserId && rsvps.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate/65 uppercase tracking-wider">
                  Who&apos;s Joining ({rsvps.length})
                </h4>
                <div className="space-y-2">
                  {rsvps.map((r) => (
                    <div
                      key={r.userId}
                      className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#F9F8F6] border border-slate/5 text-xs"
                    >
                      <span className="font-bold text-slate">
                        {r.displayName}
                        {r.userId === spot.hostId ? " (Host)" : ""}
                      </span>
                      <span
                        className={cn(
                          "font-semibold",
                          r.status === "here" ? "text-emerald-700" : "text-ocean"
                        )}
                      >
                        {r.status === "here" ? "Here now" : "On my way"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Table Updates */}
            <div className="space-y-3 pt-2 border-t border-slate/10">
              <h4 className="text-xs font-bold text-slate/65 uppercase tracking-wider">
                Live Table Updates
              </h4>

              {updates.length === 0 ? (
                <p className="text-xs text-slate/55">
                  No updates yet. {canPostUpdate ? "Post where you're seated or if plans shift." : "Join the spot to post updates."}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {updates.map((upd) => (
                    <div
                      key={upd.id}
                      className="p-3 rounded-xl bg-[#F9F8F6] border border-slate/5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-slate">
                          {upd.authorName}
                          {upd.isHost ? " · Host" : ""}
                        </span>
                        <span className="text-slate/55">
                          {formatSpotRelativeTime(upd.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate/80 leading-relaxed">{upd.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {canPostUpdate && (
                <form onSubmit={handleSendUpdate} className="flex items-center gap-2 pt-1">
                  <input
                    value={updateText}
                    onChange={(e) => setUpdateText(e.target.value)}
                    maxLength={240}
                    placeholder="e.g. We moved to the rooftop table"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-medium text-slate outline-none focus:bg-white focus:border-ocean"
                  />
                  <button
                    type="submit"
                    disabled={busy || !updateText.trim()}
                    aria-label="Send live update"
                    className="p-2.5 rounded-xl bg-slate text-white hover:bg-slate/90 transition-colors disabled:opacity-40"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>

            {/* Host / Admin controls */}
            {(isHost || isAdmin) && (
              <div className="pt-4 border-t border-slate/10 flex items-center gap-2.5">
                {!expired && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleCloseSpot}
                    className="flex-1 py-2.5 rounded-xl border border-slate/20 text-xs font-bold text-slate hover:bg-slate/5 flex items-center justify-center gap-1.5"
                  >
                    <CircleOff className="w-3.5 h-3.5" />
                    Wrap up Spot
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDeleteSpot}
                  className="px-4 py-2.5 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            )}
            {/* Report / Block for non-host viewers */}
            {!isHost && (
              <div className="pt-3 border-t border-slate/10 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate/55">
                  Spot feel misleading or unsafe?
                </span>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline shrink-0"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report / Hide
                </button>
              </div>
            )}
          </div>
        </motion.aside>
      </div>

      <ReportBlockModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        reporterId={currentUserId}
        reporterName={currentUserName}
        targetType="live_spot"
        targetId={spot.id}
        targetName={showExactVenue ? spot.venue : spot.title}
        contextLabel={`${areaLabel} · Host: ${spot.hostName}`}
        onSubmitted={({ alsoBlocked, persisted }) => {
          if (alsoBlocked && persisted) {
            showTempFeedback("Report sent to moderators and spot hidden from your feed.");
            setTimeout(() => onClose(), 800);
          } else if (persisted) {
            showTempFeedback("Report sent privately to Travel Kin moderators.");
          }
        }}
      />
    </AnimatePresence>
  );
}
