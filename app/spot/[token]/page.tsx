"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  MapPin,
  Clock,
  Users,
  Share2,
  Check,
  Radio,
  ShieldCheck,
  BadgeCheck,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import {
  BILL_STYLE_LABELS,
  buildGoogleMapsUrl,
  canViewExactSpotVenue,
  checkUserSpotRsvp,
  formatSpotRelativeTime,
  formatTimeLeft,
  getCategoryMeta,
  getPublicAreaLabel,
  isSpotExpired,
  isValidSpotToken,
  subscribeLiveSpotByToken,
  subscribeSpotUpdates,
  type LiveSpotRecord,
  type LiveSpotUpdateRecord,
} from "@/lib/live/liveSpots";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { isBootstrappedAdminEmail } from "@/lib/firebase";

export default function LiveSpotInvitePage() {
  const { token } = useParams();
  const spotToken = typeof token === "string" ? token : Array.isArray(token) ? token[0] : "";
  const { user } = useAuthContext();

  const [spot, setSpot] = useState<LiveSpotRecord | null>(null);
  const [updates, setUpdates] = useState<LiveSpotUpdateRecord[]>([]);
  const [hasRsvp, setHasRsvp] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!spotToken || !isValidSpotToken(spotToken)) {
      setSpot(null);
      setLoading(false);
      return;
    }
    const unsubSpot = subscribeLiveSpotByToken(
      spotToken,
      (data) => {
        setSpot(data);
        setLoading(false);
      },
      () => {
        setSpot(null);
        setLoading(false);
      }
    );
    const unsubUpdates = subscribeSpotUpdates(spotToken, setUpdates, () => setUpdates([]));
    return () => {
      unsubSpot();
      unsubUpdates();
    };
  }, [spotToken]);

  useEffect(() => {
    if (!spotToken || !isValidSpotToken(spotToken) || !user?.uid) {
      setHasRsvp(false);
      return;
    }
    let cancelled = false;
    void checkUserSpotRsvp(spotToken, user.uid).then((exists) => {
      if (!cancelled) setHasRsvp(exists);
    });
    return () => {
      cancelled = true;
    };
  }, [spotToken, user?.uid]);

  const handleCopy = async () => {
    if (typeof window === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard unavailable
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6 text-sm font-medium text-slate/65">
        Loading live invite…
      </div>
    );
  }

  if (!spot) {
    return (
      <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate/10 rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <Radio className="w-8 h-8 text-slate/40 mx-auto" />
          <h1 className="text-xl font-bold text-slate">Invite not found</h1>
          <p className="text-sm text-slate/65">
            This live spot link may have expired or been removed by the host.
          </p>
          <Link
            href="/dashboard?tab=live"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-colors"
          >
            Browse Live Spots <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }

  const expired = isSpotExpired(spot, nowMs);
  const catMeta = getCategoryMeta(spot.category);
  const isAdmin = isBootstrappedAdminEmail(user?.email);
  const showExactVenue = canViewExactSpotVenue(spot, user?.uid ?? null, hasRsvp, isAdmin);
  const areaLabel = getPublicAreaLabel(spot);

  return (
    <main className="min-h-screen bg-[#F8F9FA] px-4 py-10 sm:py-16">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-lg font-bold text-slate tracking-tight inline-flex items-baseline leading-none"
          >
            <span>Travel</span>
            <span className="font-kin font-medium tracking-normal text-sunset text-[1.35em] leading-[0.85] pr-0.5">
              Kin
            </span>
          </Link>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
              expired ? "text-slate/55" : "text-emerald-700"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {expired ? "Ended" : spot.timing === "now" ? "Live Now" : "Starting Soon"}
          </span>
        </div>

        <section className="bg-white border border-slate/10 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-ocean">
              <span>{catMeta.label}</span>
              {spot.spendTier && (
                <>
                  <span className="text-slate/30" aria-hidden="true">·</span>
                  <span className="text-slate/65">{spot.spendTier}</span>
                </>
              )}
              <span className="text-slate/30" aria-hidden="true">·</span>
              <span className="text-slate/65">{BILL_STYLE_LABELS[spot.billStyle]}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate tracking-tight">
              {showExactVenue ? spot.venue : spot.title}
            </h1>
            <p className="text-sm sm:text-base text-slate/75">
              {showExactVenue
                ? spot.title
                : "Exact venue name & map pin unlock once you RSVP."}
            </p>
          </div>

          <div className="space-y-2.5 text-sm text-slate/80 pt-4 border-t border-slate/10">
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-ocean shrink-0" />
              <span>{areaLabel}</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-ocean shrink-0" />
              <span>
                {expired ? "This invite has wrapped up." : formatTimeLeft(spot.expiresAtMs, nowMs)}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Users className="w-4 h-4 text-ocean shrink-0" />
              <span className="tabular-nums font-semibold text-slate">
                {spot.rsvpCount}/{spot.maxSeats} joining
              </span>
              <span className="text-slate/60">· Hosted by {spot.hostName}</span>
              {spot.hostIsLocalGuide && (
                <BadgeCheck className="w-4 h-4 text-ocean shrink-0" aria-label="ID Verified Host" />
              )}
            </p>
          </div>

          {spot.note && (
            <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm text-slate/80 leading-relaxed">
              {spot.note}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href={`/dashboard?tab=live&spot=${spot.id}`}
              className="flex-1 py-3.5 px-5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>{expired ? "See More Live Spots" : "Open & Join in Travel Kin"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleCopy}
              className="py-3.5 px-4 rounded-xl bg-white border border-slate/15 text-slate hover:bg-slate/5 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? "Copied" : "Copy Link"}</span>
            </button>
          </div>

          {showExactVenue && !expired && (
            <a
              href={buildGoogleMapsUrl(spot)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-ocean hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open venue on Google Maps
            </a>
          )}

          {/* Live updates */}
          <div className="pt-5 border-t border-slate/10 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate/65">
              Live Table Updates
            </h2>
            {updates.length === 0 ? (
              <p className="text-xs text-slate/55">No updates posted yet.</p>
            ) : (
              <div className="space-y-2.5">
                {updates.map((upd) => (
                  <div
                    key={upd.id}
                    className="p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/5 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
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
          </div>
        </section>

        <div className="flex items-center justify-center gap-2 text-xs text-slate/60">
          <ShieldCheck className="w-4 h-4 text-ocean shrink-0" />
          <span>Unlisted invite link · Auto-closes when the host wraps up or the timer ends.</span>
        </div>
      </div>
    </main>
  );
}
