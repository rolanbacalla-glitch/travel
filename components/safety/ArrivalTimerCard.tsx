"use client";

import React, { useState, useEffect } from "react";
import { Timer, CheckCircle2, AlertTriangle, Plus, MapPin, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "travelkin-arrival-timer-v1";

interface ActiveTimer {
  destination: string;
  contactName: string;
  endsAt: number; // epoch ms
  startedAt: number;
}

const DURATION_OPTIONS = [
  { label: "15m", minutes: 15 },
  { label: "30m", minutes: 30 },
  { label: "45m", minutes: 45 },
  { label: "1h", minutes: 60 },
  { label: "2h", minutes: 120 },
];

export function ArrivalTimerCard({
  canUseLiveAlerts = true,
  onLockedAction,
}: {
  canUseLiveAlerts?: boolean;
  onLockedAction?: () => void;
}) {
  const [destination, setDestination] = useState("Back to hostel");
  const [contactName, setContactName] = useState("Emergency Contacts");
  const [selectedMinutes, setSelectedMinutes] = useState(45);
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());
  const [arrivedMessage, setArrivedMessage] = useState<string | null>(null);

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
  }, []);

  useEffect(() => {
    if (!activeTimer) return;
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTimer]);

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

  const handleStart = () => {
    if (!canUseLiveAlerts) {
      onLockedAction?.();
      return;
    }
    const cleanDest = destination.trim() || "Destination";
    const startedAt = Date.now();
    const next: ActiveTimer = {
      destination: cleanDest,
      contactName: contactName.trim() || "Emergency Contacts",
      startedAt,
      endsAt: startedAt + selectedMinutes * 60 * 1000,
    };
    setNow(startedAt);
    setArrivedMessage(null);
    persistTimer(next);
  };

  const handleExtend = (minutes: number) => {
    if (!activeTimer) return;
    const base = Math.max(activeTimer.endsAt, Date.now());
    persistTimer({
      ...activeTimer,
      endsAt: base + minutes * 60 * 1000,
    });
  };

  const handleArrived = () => {
    if (!activeTimer) return;
    const label = activeTimer.destination;
    persistTimer(null);
    setArrivedMessage(`Checked in safely at ${label}. Timer stopped.`);
    setTimeout(() => setArrivedMessage(null), 5000);
  };

  const remainingMs = activeTimer ? activeTimer.endsAt - now : 0;
  const isOverdue = Boolean(activeTimer && remainingMs <= 0);
  const absSeconds = Math.floor(Math.abs(remainingMs) / 1000);
  const hours = Math.floor(absSeconds / 3600);
  const mins = Math.floor((absSeconds % 3600) / 60);
  const secs = absSeconds % 60;
  const formattedTime =
    hours > 0
      ? `${hours}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      : `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  return (
    <section
      className={cn(
        "p-6 md:p-7 rounded-2xl border shadow-sm space-y-5 transition-colors",
        isOverdue
          ? "bg-red-50 border-red-300"
          : activeTimer
          ? "bg-amber-50 border-amber-300"
          : "bg-white border-slate/10"
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Timer
              className={cn(
                "w-5 h-5",
                isOverdue ? "text-red-600" : activeTimer ? "text-amber-700" : "text-slate/75"
              )}
              strokeWidth={1.75}
            />
            <h3 className="text-lg font-bold text-slate">Arrival Timer</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate/65 font-medium max-w-xl">
            Heading out alone at night or taking a taxi? Set a countdown — if you do not mark yourself arrived in time, we flag your contacts.
          </p>
        </div>

        {activeTimer && (
          <div
            className={cn(
              "px-4 py-2 rounded-xl font-extrabold text-2xl tabular-nums shrink-0 self-start",
              isOverdue
                ? "bg-red-600 text-white"
                : "bg-white border border-amber-300 text-slate"
            )}
          >
            {isOverdue ? `+${formattedTime}` : formattedTime}
          </div>
        )}
      </div>

      {arrivedMessage && (
        <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <span>{arrivedMessage}</span>
        </div>
      )}

      {!activeTimer ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="arrival-destination"
                className="text-xs font-bold text-slate/70"
              >
                Where are you going?
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="arrival-destination"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  maxLength={80}
                  placeholder="e.g. Back to hostel in General Luna"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="arrival-contact"
                className="text-xs font-bold text-slate/70"
              >
                Who should be notified if late?
              </label>
              <input
                id="arrival-contact"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                maxLength={60}
                placeholder="e.g. Dad & Sarah"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Expected travel time">
              {DURATION_OPTIONS.map((opt) => (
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
              onClick={handleStart}
              className="px-5 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
            >
              {!canUseLiveAlerts && <Lock className="w-3.5 h-3.5" />}
              <span>Start Arrival Timer</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            {isOverdue ? (
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            ) : (
              <MapPin className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            )}
            <div className="text-sm font-medium text-slate space-y-0.5">
              <p className="font-bold">
                {isOverdue
                  ? `Timer overdue for "${activeTimer.destination}"`
                  : `Heading to "${activeTimer.destination}"`}
              </p>
              <p className="text-xs text-slate/70">
                {isOverdue
                  ? `Check in now. In live mode, ${activeTimer.contactName} receive an alert with your last known location.`
                  : `Expected by ${new Date(activeTimer.endsAt).toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })} · Alert target: ${activeTimer.contactName}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleArrived}
              className="px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold transition-colors inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>I&apos;ve Arrived Safely</span>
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
              onClick={() => persistTimer(null)}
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
