"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  ExternalLink,
  MapPin,
  Phone,
  Radio,
  ShieldCheck,
  Eye,
  Timer,
  WifiOff,
  Battery,
} from "lucide-react";
import { db } from "@/lib/firebase";
import {
  isValidBeaconTokenClient,
  type SosBeaconRecord,
} from "@/lib/safety/cloudSafety";
import {
  deriveBeaconDisplayState,
  type DerivedBeaconPhase,
} from "@/lib/safety/offlineQueue";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  DerivedBeaconPhase,
  {
    label: string;
    bg: string;
    cardBorder: string;
    icon: typeof AlertTriangle;
    summary: string;
  }
> = {
  active: {
    label: "Emergency SOS Active",
    bg: "bg-red-600 text-white",
    cardBorder: "border-red-300 bg-red-50/70",
    icon: AlertTriangle,
    summary:
      "This traveller marked an active emergency. Try calling them directly or contact local emergency services.",
  },
  overdue: {
    label: "Check-In Overdue",
    bg: "bg-red-600 text-white",
    cardBorder: "border-red-300 bg-red-50/70",
    icon: Timer,
    summary:
      "Their planned return time and grace buffer have passed with no check-in received. Please try reaching them.",
  },
  grace_window: {
    label: "Grace Window (Exiting Venue)",
    bg: "bg-amber-500 text-white",
    cardBorder: "border-amber-300 bg-amber-50/75",
    icon: Clock,
    summary:
      "Their planned exit time just passed. They may still be walking back into signal from an underground or low-signal venue.",
  },
  in_venue: {
    label: "In Low-Signal Venue",
    bg: "bg-ocean text-white",
    cardBorder: "border-ocean/25 bg-sky-50/75",
    icon: WifiOff,
    summary:
      "Low or zero mobile signal is expected here. No updates does not mean something is wrong while inside this window.",
  },
  quiet_share: {
    label: "Quiet Safety Share",
    bg: "bg-amber-500 text-white",
    cardBorder: "border-amber-300 bg-amber-50/70",
    icon: Eye,
    summary: "They feel uncomfortable and asked you to keep an eye on their location.",
  },
  en_route: {
    label: "En Route (Timer Active)",
    bg: "bg-amber-500 text-white",
    cardBorder: "border-amber-300 bg-amber-50/60",
    icon: Clock,
    summary:
      "They are travelling to a planned destination and sharing this live status link until arrival.",
  },
  resolved: {
    label: "Marked Safe",
    bg: "bg-green-700 text-white",
    cardBorder: "border-green-300 bg-green-50/70",
    icon: CheckCircle2,
    summary: "This traveller ended their alert and marked themselves safe.",
  },
};

export default function LiveSosBeaconPage() {
  const params = useParams<{ token?: string }>();
  const token = typeof params?.token === "string" ? params.token.trim().toLowerCase() : "";

  const [beacon, setBeacon] = useState<SosBeaconRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isValidBeaconTokenClient(token)) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    if (!db) {
      setErrorMsg("Live status service is unavailable right now.");
      setLoading(false);
      return;
    }

    const ref = doc(db, "sos_beacons", token);
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          setBeacon(null);
          setNotFound(true);
        } else {
          setBeacon({ token: snap.id, ...(snap.data() as Omit<SosBeaconRecord, "token">) });
          setNotFound(false);
          setErrorMsg(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error("Failed to read live SOS beacon:", err);
        setErrorMsg("Could not load this safety status link right now. Please try refreshing.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [token]);

  const handleCopyCoords = async () => {
    if (!beacon || typeof beacon.lat !== "number" || typeof beacon.lng !== "number") return;
    try {
      await navigator.clipboard.writeText(`${beacon.lat}, ${beacon.lng}`);
      setCopiedCoords(true);
      setTimeout(() => setCopiedCoords(false), 2400);
    } catch {
      // Ignore clipboard errors
    }
  };

  const formatTimestamp = (ts: SosBeaconRecord["updatedAt"]) => {
    if (!ts || typeof ts.toDate !== "function") return "Just now";
    const date = ts.toDate();
    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const hasCoords = Boolean(
    beacon && typeof beacon.lat === "number" && typeof beacon.lng === "number"
  );
  const mapUrl = hasCoords && beacon
    ? `https://maps.google.com/?q=${beacon.lat},${beacon.lng}`
    : null;
  const derived = beacon ? deriveBeaconDisplayState(beacon, nowMs) : null;
  const meta = derived ? STATUS_META[derived.phase] : null;
  const StatusIcon = meta?.icon || ShieldCheck;

  return (
    <main className="min-h-screen bg-[#F8F9FA] py-8 px-4 sm:px-6 flex flex-col">
      <div className="max-w-xl mx-auto w-full space-y-6 flex-1">
        {/* Minimal Brand Header */}
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="text-xl font-bold text-slate tracking-tight inline-flex items-baseline leading-none"
          >
            <span>Travel</span>
            <span className="font-kin font-medium tracking-normal text-sunset text-[1.35em] leading-[0.85] pr-0.5">
              Kin
            </span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate/60 bg-white border border-slate/10 px-3 py-1 rounded-full">
            <Radio className="w-3 h-3 text-sunset" />
            Live Safety Link
          </span>
        </header>

        {loading && (
          <div className="bg-white border border-slate/10 rounded-3xl p-8 text-center space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-full border-4 border-slate/15 border-t-sunset animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate/70">Loading live safety status...</p>
          </div>
        )}

        {!loading && errorMsg && (
          <div className="bg-white border border-amber-200 rounded-3xl p-8 text-center space-y-3 shadow-sm">
            <AlertTriangle className="w-10 h-10 text-amber-600 mx-auto" />
            <h1 className="text-lg font-bold text-slate">Connection Issue</h1>
            <p className="text-sm text-slate/70">{errorMsg}</p>
          </div>
        )}

        {!loading && !errorMsg && notFound && (
          <div className="bg-white border border-slate/10 rounded-3xl p-8 text-center space-y-4 shadow-sm">
            <ShieldCheck className="w-12 h-12 text-slate/35 mx-auto" />
            <h1 className="text-xl font-bold text-slate">Link Not Active</h1>
            <p className="text-sm text-slate/65 leading-relaxed">
              This safety link has expired, been deleted by the traveller, or is invalid. If you are worried about someone, try calling them directly.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate text-white text-xs font-bold hover:bg-slate-mid transition-colors"
            >
              Back to Travel Kin
            </Link>
          </div>
        )}

        {!loading && !errorMsg && beacon && meta && (
          <div className="space-y-5">
            {/* Status Banner Card */}
            <section className={cn("rounded-3xl border p-6 sm:p-7 shadow-sm space-y-5", meta.cardBorder)}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className={cn("inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider", meta.bg)}>
                  <StatusIcon className="w-4 h-4 shrink-0" />
                  <span>{meta.label}</span>
                </span>
                <span className="text-[11px] font-semibold text-slate/60">
                  Live updates on
                </span>
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate">
                  {beacon.displayName}
                </h1>
                <p className="text-sm font-medium text-slate/80 leading-relaxed">
                  {meta.summary}
                </p>
              </div>

              {beacon.note && (
                <div className="p-4 rounded-2xl bg-white/90 border border-slate/10 text-sm text-slate font-medium leading-relaxed">
                  {beacon.note}
                </div>
              )}

              {(beacon.destination || beacon.stayHint || beacon.expectedAt) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {beacon.destination && (
                    <div className="p-3.5 rounded-xl bg-white/90 border border-slate/10">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate/50 block">Destination</span>
                      <span className="font-bold text-slate">{beacon.destination}</span>
                    </div>
                  )}
                  {beacon.stayHint && (
                    <div className="p-3.5 rounded-xl bg-white/90 border border-slate/10">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate/50 block">Stay Name</span>
                      <span className="font-bold text-slate">{beacon.stayHint}</span>
                    </div>
                  )}
                  {beacon.expectedAt && (
                    <div className="p-3.5 rounded-xl bg-white/90 border border-slate/10 sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate/50 block">
                          {derived?.meta.isDeadZone ? "Expected Exit" : "Expected Arrival"}
                        </span>
                        <span className="font-bold text-slate">
                          {new Date(beacon.expectedAt).toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {derived?.meta.isDeadZone && derived.graceEndsMs
                            ? ` (+${derived.meta.graceMinutes}m buffer until ${new Date(
                                derived.graceEndsMs
                              ).toLocaleTimeString("en-GB", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })})`
                            : ""}
                        </span>
                      </div>
                      {derived?.meta.batteryPct !== null &&
                        derived?.meta.batteryPct !== undefined && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate/70 bg-slate/5 px-2.5 py-1 rounded-full tabular-nums">
                            <Battery className="w-3.5 h-3.5" />
                            {derived.meta.batteryPct}% before entering
                          </span>
                        )}
                    </div>
                  )}
                </div>
              )}

              {/* Location Panel */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate/10 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <MapPin className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate/55">
                        Last Reported GPS
                      </p>
                      <p className="text-sm sm:text-base font-extrabold text-slate tabular-nums break-all">
                        {hasCoords ? `${beacon.lat}, ${beacon.lng}` : "Waiting for GPS fix"}
                      </p>
                      {hasCoords && typeof beacon.accuracy === "number" && (
                        <p className="text-xs text-slate/60 font-medium">
                          Accuracy: ±{beacon.accuracy}m · Updated {formatTimestamp(beacon.updatedAt)}
                        </p>
                      )}
                      {!hasCoords && (
                        <p className="text-xs text-slate/60 font-medium">
                          Last updated {formatTimestamp(beacon.updatedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {mapUrl && (
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl bg-slate hover:bg-slate-mid text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span>Open in Google Maps</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyCoords()}
                      className="px-4 py-2.5 rounded-xl bg-slate/5 hover:bg-slate/10 text-slate text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      {copiedCoords ? <Check className="w-4 h-4 text-green-700" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedCoords ? "Copied" : "Copy GPS"}</span>
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Helpful Official Emergency Numbers */}
            <section className="bg-white border border-slate/10 rounded-2xl p-5 shadow-sm space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate/60">
                Philippines Emergency Numbers
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <a
                  href="tel:911"
                  className="p-3 rounded-xl bg-[#F8F9FA] hover:bg-red-50 border border-slate/10 text-center transition-colors"
                >
                  <span className="text-[11px] font-semibold text-slate/60 block">Emergency</span>
                  <span className="text-base font-extrabold text-red-600 tabular-nums inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> 911
                  </span>
                </a>
                <a
                  href="tel:+63285278481"
                  className="p-3 rounded-xl bg-[#F8F9FA] hover:bg-slate/5 border border-slate/10 text-center transition-colors"
                >
                  <span className="text-[11px] font-semibold text-slate/60 block">Coast Guard</span>
                  <span className="text-xs font-extrabold text-slate tabular-nums">+63 2 8527 8481</span>
                </a>
                <a
                  href="tel:1518687"
                  className="p-3 rounded-xl bg-[#F8F9FA] hover:bg-slate/5 border border-slate/10 text-center transition-colors"
                >
                  <span className="text-[11px] font-semibold text-slate/60 block">DOT Tourist</span>
                  <span className="text-xs font-extrabold text-slate tabular-nums">151-8687</span>
                </a>
              </div>
            </section>

            <p className="text-[11px] text-center text-slate/55 leading-relaxed px-2">
              This page only displays the status and GPS updates shared via this unlisted link. No private contact numbers, emails, or document details are stored here.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
