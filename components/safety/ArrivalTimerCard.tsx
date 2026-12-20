"use client";

import React, { useState, useEffect } from "react";
import {
  Timer,
  CheckCircle2,
  AlertTriangle,
  Plus,
  MapPin,
  MessageSquare,
  WifiOff,
  Wifi,
  Battery,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  EmergencyContact,
  buildSmsHref,
  buildEmergencySmsBody,
} from "@/lib/safety/deviceSafety";
import {
  consumeTimerPrefill,
  readDeviceBatteryPct,
  type CheckinVenueMode,
} from "@/lib/safety/offlineQueue";
import type { SOSLocationFix } from "@/lib/stores/useMessages";

const STORAGE_KEY = "travelkin-arrival-timer-v1";

interface ActiveTimer {
  destination: string;
  contactName: string;
  endsAt: number; // epoch ms (expected return / exit time)
  startedAt: number;
  mode?: CheckinVenueMode;
  graceMinutes?: number;
  batteryPct?: number | null;
}

export interface TimerStartMeta {
  mode: CheckinVenueMode;
  graceMinutes: number;
  batteryPct: number | null;
}

const EN_ROUTE_DURATIONS = [
  { label: "15m", minutes: 15 },
  { label: "30m", minutes: 30 },
  { label: "45m", minutes: 45 },
  { label: "1h", minutes: 60 },
  { label: "2h", minutes: 120 },
];

const DEAD_ZONE_DURATIONS = [
  { label: "45m", minutes: 45 },
  { label: "1h", minutes: 60 },
  { label: "2h", minutes: 120 },
  { label: "3h", minutes: 180 },
  { label: "4h", minutes: 240 },
];

const GRACE_OPTIONS = [15, 20, 30];

export function ArrivalTimerCard({
  contacts = [],
  lastLocation = null,
  liveBeaconUrl = null,
  isOffline = false,
  pendingSyncCount = 0,
  onTimerStart,
  onTimerExtend,
  onTimerOverdue,
  onTimerResolve,
}: {
  contacts?: EmergencyContact[];
  lastLocation?: SOSLocationFix | null;
  liveBeaconUrl?: string | null;
  isOffline?: boolean;
  pendingSyncCount?: number;
  onTimerStart?: (destination: string, expectedAtIso: string, meta: TimerStartMeta) => void;
  onTimerExtend?: (destination: string, expectedAtIso: string, meta: TimerStartMeta) => void;
  onTimerOverdue?: (destination: string, meta: TimerStartMeta) => void;
  onTimerResolve?: (destination: string, status: "resolved" | "cancelled") => void;
}) {
  const [mode, setMode] = useState<CheckinVenueMode>("en_route");
  const [destination, setDestination] = useState("Back to hostel");
  const [contactName, setContactName] = useState("Emergency Contacts");
  const [selectedMinutes, setSelectedMinutes] = useState(45);
  const [graceMinutes, setGraceMinutes] = useState(20);
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());
  const [arrivedMessage, setArrivedMessage] = useState<string | null>(null);
  const [prefillBanner, setPrefillBanner] = useState<string | null>(null);
  const overdueReportedRef = React.useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ActiveTimer;
        if (parsed && typeof parsed.endsAt === "number") {
          setActiveTimer(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }

    const prefill = consumeTimerPrefill();
    if (prefill) {
      setMode(prefill.mode);
      setDestination(prefill.destination);
      setSelectedMinutes(prefill.minutes);
      setGraceMinutes(prefill.graceMinutes);
      setPrefillBanner(`Pre-filled from Live Spot: "${prefill.destination}"`);
    }
  }, []);

  useEffect(() => {
    if (!activeTimer) return;
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTimer]);

  const activeMode: CheckinVenueMode = activeTimer?.mode ?? "en_route";
  const activeGraceMin = activeMode === "dead_zone" ? activeTimer?.graceMinutes ?? 20 : 0;
  const graceEndMs = activeTimer ? activeTimer.endsAt + activeGraceMin * 60 * 1000 : 0;

  useEffect(() => {
    if (!activeTimer) return;
    if (now >= graceEndMs && overdueReportedRef.current !== graceEndMs) {
      overdueReportedRef.current = graceEndMs;
      onTimerOverdue?.(activeTimer.destination, {
        mode: activeMode,
        graceMinutes: activeGraceMin,
        batteryPct: activeTimer.batteryPct ?? null,
      });
    }
  }, [activeTimer, activeMode, activeGraceMin, graceEndMs, now, onTimerOverdue]);

  const persistTimer = (next: ActiveTimer | null) => {
    setActiveTimer(next);
    try {
      if (next) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleModeChange = (nextMode: CheckinVenueMode) => {
    setMode(nextMode);
    if (nextMode === "dead_zone" && selectedMinutes < 45) {
      setSelectedMinutes(120);
    }
    if (nextMode === "dead_zone" && destination === "Back to hostel") {
      setDestination("Underground venue / bar");
    }
    if (nextMode === "en_route" && destination === "Underground venue / bar") {
      setDestination("Back to hostel");
    }
  };

  const handleStart = async () => {
    const cleanDest =
      destination.trim() ||
      (mode === "dead_zone" ? "Low-signal venue" : "Destination");
    const startedAt = Date.now();
    const endsAt = startedAt + selectedMinutes * 60 * 1000;
    const batteryPct = await readDeviceBatteryPct();
    const defaultLabel =
      contacts.length > 0
        ? contacts.map((c) => c.name).slice(0, 2).join(", ")
        : "Emergency Contacts";
    const meta: TimerStartMeta = {
      mode,
      graceMinutes: mode === "dead_zone" ? graceMinutes : 0,
      batteryPct,
    };
    const next: ActiveTimer = {
      destination: cleanDest,
      contactName: contactName.trim() || defaultLabel,
      startedAt,
      endsAt,
      mode: meta.mode,
      graceMinutes: meta.graceMinutes,
      batteryPct: meta.batteryPct,
    };
    overdueReportedRef.current = null;
    setPrefillBanner(null);
    setNow(startedAt);
    setArrivedMessage(null);
    persistTimer(next);
    onTimerStart?.(cleanDest, new Date(endsAt).toISOString(), meta);
  };

  const handleExtend = (minutes: number) => {
    if (!activeTimer) return;
    const base = Math.max(activeTimer.endsAt, Date.now());
    const nextEndsAt = base + minutes * 60 * 1000;
    const updated: ActiveTimer = {
      ...activeTimer,
      endsAt: nextEndsAt,
    };
    persistTimer(updated);
    overdueReportedRef.current = null;
    onTimerExtend?.(activeTimer.destination, new Date(nextEndsAt).toISOString(), {
      mode: activeMode,
      graceMinutes: activeGraceMin,
      batteryPct: activeTimer.batteryPct ?? null,
    });
  };

  const handleArrived = () => {
    if (!activeTimer) return;
    const label = activeTimer.destination;
    persistTimer(null);
    setArrivedMessage(
      isOffline
        ? `Checked in safely at ${label}. Saved on this device — cloud link will clear automatically once you reconnect.`
        : `Checked in safely at ${label}. Timer stopped.`
    );
    onTimerResolve?.(label, "resolved");
    setTimeout(() => setArrivedMessage(null), 6000);
  };

  const handleCancel = () => {
    if (!activeTimer) return;
    const label = activeTimer.destination;
    persistTimer(null);
    onTimerResolve?.(label, "cancelled");
  };

  const inGraceWindow = Boolean(
    activeTimer &&
      activeMode === "dead_zone" &&
      now >= activeTimer.endsAt &&
      now < graceEndMs
  );
  const isOverdue = Boolean(activeTimer && now >= graceEndMs);
  const targetClockMs = inGraceWindow ? graceEndMs : activeTimer?.endsAt ?? now;
  const remainingMs = activeTimer ? (isOverdue ? now - graceEndMs : targetClockMs - now) : 0;
  const absSeconds = Math.floor(Math.abs(remainingMs) / 1000);
  const hours = Math.floor(absSeconds / 3600);
  const mins = Math.floor((absSeconds % 3600) / 60);
  const secs = absSeconds % 60;
  const formattedTime =
    hours > 0
      ? `${hours}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      : `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const contactPhones = contacts.map((c) => c.phone);
  const smsBodyBase = activeTimer
    ? buildEmergencySmsBody({
        mode: isOverdue ? "overdue" : "checkin",
        location: lastLocation,
        destination:
          activeMode === "dead_zone"
            ? `${activeTimer.destination} (low/no signal expected · +${activeGraceMin}m buffer${
                typeof activeTimer.batteryPct === "number"
                  ? ` · battery ${activeTimer.batteryPct}%`
                  : ""
              })`
            : activeTimer.destination,
        liveUrl: liveBeaconUrl,
      })
    : "";
  const overdueSmsHref = activeTimer ? buildSmsHref(contactPhones, smsBodyBase) : "#";
  const durationList = mode === "dead_zone" ? DEAD_ZONE_DURATIONS : EN_ROUTE_DURATIONS;

  return (
    <section
      className={cn(
        "p-5 sm:p-6 md:p-7 rounded-2xl border shadow-sm space-y-5 transition-colors",
        isOverdue
          ? "bg-red-50 border-red-300"
          : inGraceWindow
          ? "bg-amber-50 border-amber-300"
          : activeTimer && activeMode === "dead_zone"
          ? "bg-sky-50/70 border-ocean/25"
          : activeTimer
          ? "bg-amber-50 border-amber-300"
          : "bg-white border-slate/10"
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Timer
              className={cn(
                "w-5 h-5",
                isOverdue
                  ? "text-red-600"
                  : activeTimer && activeMode === "dead_zone" && !inGraceWindow
                  ? "text-ocean"
                  : activeTimer
                  ? "text-amber-700"
                  : "text-slate/75"
              )}
              strokeWidth={1.75}
            />
            <h3 className="text-lg font-bold text-slate">
              {activeTimer && activeMode === "dead_zone"
                ? "Low-Signal Venue Check-In"
                : "Arrival Timer"}
            </h3>
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full",
                isOffline
                  ? "bg-amber-100 text-amber-900"
                  : pendingSyncCount > 0
                  ? "bg-sky-100 text-ocean"
                  : "bg-emerald-50 text-emerald-700"
              )}
            >
              {isOffline ? (
                <>
                  <WifiOff className="w-3 h-3" /> Offline · queuing changes
                </>
              ) : pendingSyncCount > 0 ? (
                <>
                  <Clock className="w-3 h-3" /> Syncing {pendingSyncCount} update
                  {pendingSyncCount === 1 ? "" : "s"}
                </>
              ) : (
                <>
                  <Wifi className="w-3 h-3" /> Synced above ground
                </>
              )}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate/65 font-medium max-w-xl">
            Heading underground, into a basement venue, or an island dead zone? Snapshot your venue and exit time above ground—your live link automatically tracks the buffer and overdue clock even if your phone loses signal.
          </p>
        </div>

        {activeTimer && (
          <div className="flex flex-col items-end gap-1 shrink-0 self-start">
            <div
              className={cn(
                "px-4 py-2 rounded-xl font-extrabold text-2xl tabular-nums",
                isOverdue
                  ? "bg-red-600 text-white"
                  : inGraceWindow
                  ? "bg-amber-500 text-white"
                  : activeMode === "dead_zone"
                  ? "bg-white border border-ocean/25 text-ocean"
                  : "bg-white border border-amber-300 text-slate"
              )}
            >
              {isOverdue ? `+${formattedTime}` : formattedTime}
            </div>
            <span className="text-[11px] font-semibold text-slate/60">
              {isOverdue
                ? "Past grace window"
                : inGraceWindow
                ? "Grace buffer left"
                : activeMode === "dead_zone"
                ? "Until planned exit"
                : "Until arrival"}
            </span>
          </div>
        )}
      </div>

      {prefillBanner && !activeTimer && (
        <div className="p-3 rounded-xl bg-ocean/5 border border-ocean/20 text-ocean text-xs font-semibold flex items-center justify-between gap-2">
          <span>{prefillBanner}</span>
          <button
            type="button"
            onClick={() => setPrefillBanner(null)}
            className="text-ocean/70 hover:text-ocean font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {arrivedMessage && (
        <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <span>{arrivedMessage}</span>
        </div>
      )}

      {!activeTimer ? (
        <div className="space-y-4">
          {/* Mode Toggle */}
          <div className="inline-flex p-1 bg-[#F8F9FA] border border-slate/10 rounded-xl">
            <button
              type="button"
              onClick={() => handleModeChange("en_route")}
              className={cn(
                "px-3.5 py-2 rounded-lg text-xs font-bold transition-colors",
                mode === "en_route"
                  ? "bg-white text-slate shadow-sm"
                  : "text-slate/65 hover:text-slate"
              )}
            >
              En Route (Normal Signal)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("dead_zone")}
              className={cn(
                "px-3.5 py-2 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5",
                mode === "dead_zone"
                  ? "bg-ocean text-white shadow-sm"
                  : "text-slate/65 hover:text-slate"
              )}
            >
              <WifiOff className="w-3.5 h-3.5" />
              Underground / Low Signal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="arrival-destination"
                className="text-xs font-bold text-slate/70"
              >
                {mode === "dead_zone"
                  ? "Venue, cave, or dead-zone area"
                  : "Where are you going?"}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="arrival-destination"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  maxLength={80}
                  placeholder={
                    mode === "dead_zone"
                      ? "e.g. Basement bar, Poblacion or Sumaguing Cave"
                      : "e.g. Back to hostel in General Luna"
                  }
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="arrival-contact"
                className="text-xs font-bold text-slate/70"
              >
                Who should you check in with?
              </label>
              <input
                id="arrival-contact"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                maxLength={60}
                placeholder="e.g. Mum & Sarah"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
              />
            </div>
          </div>

          {mode === "dead_zone" && (
            <div className="p-3.5 rounded-xl bg-ocean/5 border border-ocean/15 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate">
                  Grace buffer before overdue alert (time to resurface to signal)
                </span>
                <div className="flex items-center gap-1.5">
                  {GRACE_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setGraceMinutes(m)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-bold border tabular-nums transition-colors",
                        graceMinutes === m
                          ? "bg-ocean text-white border-ocean"
                          : "bg-white text-slate/70 border-slate/15 hover:bg-slate/5"
                      )}
                    >
                      +{m}m
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate/70 leading-relaxed">
                Start this <strong>before</strong> going underground so your last GPS pin and battery level sync above ground. Web apps cannot send SMS automatically with zero signal—if you have 1 bar, carrier SMS often still sends when data does not.
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Expected duration"
            >
              {durationList.map((opt) => (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => setSelectedMinutes(opt.minutes)}
                  className={cn(
                    "px-3.5 py-2 rounded-lg text-xs font-bold transition-colors border tabular-nums",
                    selectedMinutes === opt.minutes
                      ? "bg-slate text-white border-slate"
                      : "bg-[#F8F9FA] text-slate/75 border-slate/10 hover:bg-slate/5"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void handleStart()}
              className={cn(
                "px-5 py-2.5 rounded-xl text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap",
                mode === "dead_zone"
                  ? "bg-ocean hover:bg-ocean/90"
                  : "bg-sunset hover:bg-sunset-dark"
              )}
            >
              <span>
                {mode === "dead_zone"
                  ? "Start Low-Signal Check-In"
                  : "Start Arrival Timer"}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            {isOverdue ? (
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            ) : activeMode === "dead_zone" && !inGraceWindow ? (
              <WifiOff className="w-5 h-5 text-ocean shrink-0 mt-0.5" />
            ) : (
              <MapPin className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            )}
            <div className="text-sm font-medium text-slate space-y-1">
              <p className="font-bold">
                {isOverdue
                  ? `Overdue: "${activeTimer.destination}"`
                  : inGraceWindow
                  ? `Grace window: exiting "${activeTimer.destination}"`
                  : activeMode === "dead_zone"
                  ? `Inside low-signal venue: "${activeTimer.destination}"`
                  : `Heading to "${activeTimer.destination}"`}
              </p>
              <p className="text-xs text-slate/70">
                {isOverdue
                  ? `Tap below to send a pre-filled overdue SMS to ${activeTimer.contactName}. Press Send in your Messages app.`
                  : inGraceWindow
                  ? `Buffer ends at ${new Date(graceEndMs).toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}. Mark yourself safe as soon as you reach signal.`
                  : `Expected exit ${new Date(activeTimer.endsAt).toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}${activeGraceMin > 0 ? ` (+${activeGraceMin}m grace buffer)` : ""} · Contact: ${
                      activeTimer.contactName
                    }`}
              </p>
              {typeof activeTimer.batteryPct === "number" && (
                <p className="text-[11px] font-semibold text-slate/60 inline-flex items-center gap-1">
                  <Battery className="w-3.5 h-3.5" />
                  Battery captured before entering: {activeTimer.batteryPct}%
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={overdueSmsHref}
              className={cn(
                "px-4 py-2.5 rounded-xl text-white text-xs font-bold transition-colors inline-flex items-center gap-2",
                isOverdue
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-slate hover:bg-slate-mid"
              )}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>
                {isOverdue
                  ? "Send Overdue Check-In SMS"
                  : activeMode === "dead_zone"
                  ? "Send Heads-Up SMS"
                  : "Send Check-In SMS"}
              </span>
            </a>
            <button
              type="button"
              onClick={handleArrived}
              className="px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold transition-colors inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>I&apos;m Safe</span>
            </button>
            <button
              type="button"
              onClick={() => handleExtend(15)}
              className="px-4 py-2.5 rounded-xl bg-white border border-slate/15 hover:bg-slate/5 text-slate text-xs font-bold transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add 15 min</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2.5 text-xs font-semibold text-slate/70 hover:text-slate underline underline-offset-4"
            >
              Cancel Timer
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
