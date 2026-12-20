"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Users,
  Clock,
  AlertTriangle,
  UserCheck,
  Settings,
  X,
  FileText,
  Download,
  Phone,
  ChevronsRight,
  Eye,
  Radio,
  MessageSquare,
  Copy,
  Check,
  WifiOff,
  RefreshCw,
  ExternalLink,
  Smartphone,
  Link2,
  Trash2,
  History,
  Send,
} from "lucide-react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { useMessagesStore, type SOSLocationFix } from "@/lib/stores/useMessages";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { UserTier, getTierPermissions } from "@/lib/access";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { ArrivalTimerCard } from "@/components/safety/ArrivalTimerCard";
import { OfflineVaultCard } from "@/components/safety/OfflineVaultCard";
import { LocalCheatSheet } from "@/components/safety/LocalCheatSheet";
import { EmergencyContactsCard } from "@/components/safety/EmergencyContactsCard";
import {
  enqueueSafetySync,
  flushSafetySyncQueue,
  formatDeadZoneBeaconNote,
  getPendingSafetySyncCount,
} from "@/lib/safety/offlineQueue";
import {
  EmergencyContact,
  loadEmergencyContacts,
  saveEmergencyContacts,
  loadLastLocation,
  saveLastLocation,
  captureDeviceLocation,
  buildSmsHref,
  buildEmergencySmsBody,
  formatRelativeAge,
  triggerHaptic,
  playCountdownTone,
} from "@/lib/safety/deviceSafety";
import {
  loadCloudContacts,
  saveCloudContact,
  deleteCloudContact,
  logSafetyCheckin,
  updateSafetyCheckin,
  loadRecentSafetyCheckins,
  createSosBeacon,
  updateSosBeacon,
  deleteSosBeacon,
  getBeaconShareUrl,
  loadActiveBeaconCache,
  saveActiveBeaconCache,
  type ActiveBeaconCache,
  type SafetyCheckinRecord,
} from "@/lib/safety/cloudSafety";
import {
  fetchDispatchStatus,
  sendCloudSmsAlert,
  type DispatchGatewayStatus,
} from "@/lib/safety/dispatchClient";

const CHECKIN_STORAGE_KEY = "travelkin-last-checkin-v1";
const GPS_PUSH_INTERVAL_MS = 20_000;

const InteractiveMap = dynamic(() => import("@/components/map/InteractiveMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] sm:h-[460px] bg-slate/5 animate-pulse rounded-2xl flex items-center justify-center text-slate/60 text-sm font-semibold">
      Loading local safety map...
    </div>
  ),
});

export function SafetyDashboard({ tier = "verified" }: { tier?: UserTier }) {
  const store = useMessagesStore();
  const { user, loading: authLoading } = useAuthContext();
  const perms = getTierPermissions(tier);

  // Device-stored & cloud-synced emergency contacts and GPS state
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [contactsSyncLabel, setContactsSyncLabel] = useState<"cloud" | "local" | "syncing">("local");
  const [lastLocation, setLastLocation] = useState<SOSLocationFix | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [copiedMode, setCopiedMode] = useState<string | null>(null);

  // Cloud live beacon & safety activity history
  const [activeBeacon, setActiveBeacon] = useState<ActiveBeaconCache | null>(null);
  const [beaconStatusMsg, setBeaconStatusMsg] = useState<string | null>(null);
  const [recentHistory, setRecentHistory] = useState<SafetyCheckinRecord[]>([]);
  const [gatewayStatus, setGatewayStatus] = useState<DispatchGatewayStatus | null>(null);
  const [isDispatchingSms, setIsDispatchingSms] = useState(false);
  const [dispatchFeedback, setDispatchFeedback] = useState<{
    tone: "ok" | "info" | "error";
    text: string;
  } | null>(null);
  const timerCheckinIdRef = useRef<string | null>(null);
  const lastGpsPushRef = useRef<number>(0);

  // Slide-to-SOS state
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [sliderPercent, setSliderPercent] = useState<number>(0);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);

  // 3-Second Auto-Send Countdown modal state
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(null);
  const [isPracticeMode, setIsPracticeMode] = useState<boolean>(false);
  const [practiceCompleted, setPracticeCompleted] = useState<boolean>(false);

  // Level 1: "I Feel Unsafe" Quiet Share state
  const [quietWatchActive, setQuietWatchActive] = useState<boolean>(false);
  const [quietWatchStartedAt, setQuietWatchStartedAt] = useState<string | null>(null);

  // Settings & Check-in state
  const [showSettings, setShowSettings] = useState(false);
  const [checkedInAt, setCheckedInAt] = useState<string | null>(null);
  const [pulseFrequency, setPulseFrequency] = useState<"12h" | "24h" | "48h">("12h");

  // Top-level store SOS flag — works even with zero active chat sessions
  const isSOSActive = store.isSOSActive;
  const activeBeaconUrl = activeBeacon ? getBeaconShareUrl(activeBeacon.token) : null;
  const displayName = user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "Traveller";

  const handleCloudSmsDispatch = async (mode: "sos" | "quiet_share" | "overdue" | "test") => {
    if (!user) {
      setDispatchFeedback({
        tone: "info",
        text: "Sign in to use Cloud SMS. Your phone's direct SMS button works anytime without signing in.",
      });
      return;
    }
    if (contacts.length === 0) {
      setDispatchFeedback({
        tone: "error",
        text: "Add at least one emergency contact below first.",
      });
      return;
    }
    setIsDispatchingSms(true);
    setDispatchFeedback(null);
    const res = await sendCloudSmsAlert({
      user,
      mode,
      displayName,
      note:
        mode === "sos"
          ? "Emergency SOS triggered from Travel Kin."
          : mode === "quiet_share"
          ? "Please check in with me when you see this."
          : "",
      liveUrl: activeBeaconUrl,
      location: lastLocation,
      recipients: contacts,
    });
    setIsDispatchingSms(false);

    if (res.status === "sent") {
      setDispatchFeedback({
        tone: "ok",
        text: `Cloud SMS sent to ${res.sentCount}/${res.totalCount} contact${res.totalCount === 1 ? "" : "s"}.`,
      });
    } else if (res.status === "partial") {
      setDispatchFeedback({
        tone: "info",
        text: `Sent to ${res.sentCount}/${res.totalCount} contacts. Use the direct SMS button for any missed contact.`,
      });
    } else if (res.status === "not_configured") {
      setDispatchFeedback({
        tone: "info",
        text: res.message || "Carrier SMS gateway is not configured yet. Use your phone's direct SMS button.",
      });
    } else {
      setDispatchFeedback({
        tone: "error",
        text: res.error || "Cloud SMS failed. Use your phone's direct SMS button instead.",
      });
    }
  };

  // Hydrate local device state & register lightweight SW
  useEffect(() => {
    setContacts(loadEmergencyContacts());
    const cached = store.sosLastLocation ?? loadLastLocation();
    if (cached) setLastLocation(cached);
    const cachedBeacon = loadActiveBeaconCache();
    if (cachedBeacon) {
      setActiveBeacon(cachedBeacon);
      if (cachedBeacon.status === "quiet_share") {
        setQuietWatchActive(true);
        setQuietWatchStartedAt(cachedBeacon.startedAt);
      }
    }

    try {
      const savedCheckIn = localStorage.getItem(CHECKIN_STORAGE_KEY);
      if (savedCheckIn) setCheckedInAt(savedCheckIn);
    } catch {
      // Ignore storage errors
    }

    const updateOnline = () => setIsOffline(!navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration errors in restricted preview iframes
      });
    }

    void fetchDispatchStatus().then(setGatewayStatus);

    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  const flushPendingSafetyActions = useCallback(async () => {
    if (!user || !navigator.onLine) return;
    const result = await flushSafetySyncQueue({
      applyBeacon: async (action) => {
        await updateSosBeacon(action.token, {
          status: action.status,
          ...(action.note ? { note: action.note } : {}),
          ...(action.expectedAt ? { expectedAt: action.expectedAt } : {}),
        });
        if (action.status === "resolved") {
          const resolved: ActiveBeaconCache = {
            token: action.token,
            status: "resolved",
            startedAt: new Date().toISOString(),
          };
          setActiveBeacon((prev) =>
            prev && prev.token === action.token ? { ...prev, status: "resolved" } : prev
          );
          saveActiveBeaconCache(resolved);
        }
      },
      applyCheckin: async (action) => {
        await updateSafetyCheckin(action.uid, action.checkinId, {
          status: action.status,
          ...(action.note ? { note: action.note } : {}),
          ...(action.expectedAt ? { expectedAt: action.expectedAt } : {}),
        });
      },
    });
    setPendingSyncCount(result.remaining);
  }, [user]);

  useEffect(() => {
    setPendingSyncCount(getPendingSafetySyncCount());
    if (!user) return;
    void flushPendingSafetyActions();
    const handleBackOnline = () => {
      void flushPendingSafetyActions();
    };
    window.addEventListener("online", handleBackOnline);
    return () => window.removeEventListener("online", handleBackOnline);
  }, [user, flushPendingSafetyActions]);

  // Hydrate cloud contacts & recent activity history when signed in
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setContactsSyncLabel("local");
      setRecentHistory([]);
      return;
    }

    let cancelled = false;
    setContactsSyncLabel("syncing");

    const syncDown = async () => {
      try {
        const cloudContacts = await loadCloudContacts(user.uid);
        if (cancelled) return;
        if (cloudContacts.length > 0) {
          setContacts(cloudContacts);
          saveEmergencyContacts(cloudContacts);
        } else {
          const local = loadEmergencyContacts();
          if (local.length > 0) {
            // Migrate existing device contacts up to the signed-in user's account
            await Promise.allSettled(local.map((c) => saveCloudContact(user.uid, c)));
          }
        }
        setContactsSyncLabel("cloud");
      } catch (err) {
        console.warn("Cloud emergency contacts sync unavailable, using device cache:", err);
        if (!cancelled) setContactsSyncLabel("local");
      }

      try {
        const history = await loadRecentSafetyCheckins(user.uid);
        if (!cancelled) setRecentHistory(history);
      } catch (err) {
        console.warn("Safety history load skipped:", err);
      }
    };

    void syncDown();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  // Throttled live GPS watcher when SOS or Quiet Share is active & signed in
  useEffect(() => {
    if ((!isSOSActive && !quietWatchActive) || !activeBeacon || !user) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const nowMs = Date.now();
        if (nowMs - lastGpsPushRef.current < GPS_PUSH_INTERVAL_MS) return;
        lastGpsPushRef.current = nowMs;

        const fix: SOSLocationFix = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy || 0),
          timestamp: pos.timestamp || nowMs,
        };
        setLastLocation(fix);
        saveLastLocation(fix);
        store.updateSOSLocation(fix);

        void updateSosBeacon(activeBeacon.token, { location: fix }).catch((err) => {
          console.warn("Live beacon GPS update skipped:", err);
        });
      },
      () => {
        // Silent — manual Refresh GPS reports detailed permission/signal errors
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 12000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSOSActive, quietWatchActive, activeBeacon?.token, user?.uid]);

  const reloadHistory = useCallback(async () => {
    if (!user) return;
    try {
      const history = await loadRecentSafetyCheckins(user.uid);
      setRecentHistory(history);
    } catch {
      // Ignore transient offline errors
    }
  }, [user]);

  const handleContactsChange = async (next: EmergencyContact[]) => {
    const prevById = new Map(contacts.map((c) => [c.id, c]));
    const nextIds = new Set(next.map((c) => c.id));
    const addedOrUpdated = next.filter((c) => {
      const prev = prevById.get(c.id);
      if (!prev) return true;
      return (
        prev.name !== c.name ||
        prev.phone !== c.phone ||
        prev.relationship !== c.relationship ||
        Boolean(prev.isPrimary) !== Boolean(c.isPrimary)
      );
    });
    const removed = contacts.filter((c) => !nextIds.has(c.id));

    setContacts(next);
    saveEmergencyContacts(next);

    if (user) {
      setContactsSyncLabel("syncing");
      try {
        await Promise.all([
          ...addedOrUpdated.map((c) => saveCloudContact(user.uid, c)),
          ...removed.map((c) => deleteCloudContact(user.uid, c.id)),
        ]);
        setContactsSyncLabel("cloud");
      } catch (err) {
        console.warn("Could not sync contacts change to cloud:", err);
        setContactsSyncLabel("local");
      }
    }
  };

  const refreshLocation = useCallback(async () => {
    setIsLocating(true);
    setLocationError(null);
    try {
      const fix = await captureDeviceLocation(10000);
      setLastLocation(fix);
      store.updateSOSLocation(fix);
      if (activeBeacon && user) {
        lastGpsPushRef.current = Date.now();
        void updateSosBeacon(activeBeacon.token, { location: fix }).catch(() => {});
      }
      return fix;
    } catch (err) {
      setLocationError(
        err instanceof Error ? err.message : "Could not read device GPS location."
      );
      return null;
    } finally {
      setIsLocating(false);
    }
  }, [store, activeBeacon, user]);

  const ensureLiveBeacon = useCallback(
    async (
      status: "active" | "quiet_share" | "arrival_timer",
      note: string,
      opts?: { destination?: string; expectedAt?: string; location?: SOSLocationFix | null }
    ) => {
      if (!user) return null;
      const loc = opts?.location ?? lastLocation;
      try {
        if (activeBeacon && activeBeacon.status !== "resolved") {
          await updateSosBeacon(activeBeacon.token, {
            status,
            note,
            destination: opts?.destination,
            expectedAt: opts?.expectedAt,
            location: loc,
          });
          const updated: ActiveBeaconCache = { ...activeBeacon, status };
          setActiveBeacon(updated);
          saveActiveBeaconCache(updated);
          return updated.token;
        }

        const token = await createSosBeacon({
          uid: user.uid,
          displayName,
          status,
          note,
          destination: opts?.destination,
          expectedAt: opts?.expectedAt,
          location: loc,
        });
        const checkinId = await logSafetyCheckin(user.uid, {
          type: status === "active" ? "sos" : status,
          status: "active",
          note,
          location: loc,
          expectedAt: opts?.expectedAt,
        });
        const cache: ActiveBeaconCache = {
          token,
          status,
          checkinId,
          startedAt: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
        };
        setActiveBeacon(cache);
        saveActiveBeaconCache(cache);
        void reloadHistory();
        return token;
      } catch (err) {
        console.warn("Could not start live status beacon (continuing offline):", err);
        setBeaconStatusMsg("Live link couldn't sync (check signal). Direct calls & SMS still work.");
        setTimeout(() => setBeaconStatusMsg(null), 5000);
        return null;
      }
    },
    [user, activeBeacon, displayName, lastLocation, reloadHistory]
  );

  const activateSOS = useCallback(async () => {
    trackEvent("sos_alert_triggered", { trigger: "phase2_sos" });
    playCountdownTone(true);
    triggerHaptic([200, 100, 200]);
    store.triggerSOS(true, lastLocation);
    setQuietWatchActive(false);
    setCountdownSeconds(null);
    setSliderPercent(0);

    const fresh = await refreshLocation();
    const loc = fresh ?? lastLocation;
    if (fresh) {
      store.updateSOSLocation(fresh);
    }
    await ensureLiveBeacon(
      "active",
      "Emergency SOS activated. Please try calling me or contact local emergency services.",
      { location: loc }
    );
  }, [store, lastLocation, refreshLocation, ensureLiveBeacon]);

  const handleEndSOS = async () => {
    store.triggerSOS(false);
    if (activeBeacon && user) {
      try {
        await updateSosBeacon(activeBeacon.token, {
          status: "resolved",
          note: "Traveller ended SOS and marked themselves safe.",
          location: lastLocation,
        });
        if (activeBeacon.checkinId) {
          await updateSafetyCheckin(user.uid, activeBeacon.checkinId, {
            status: "resolved",
            note: "SOS ended — marked safe",
            location: lastLocation,
          });
        }
        const resolvedCache: ActiveBeaconCache = { ...activeBeacon, status: "resolved" };
        setActiveBeacon(resolvedCache);
        saveActiveBeaconCache(resolvedCache);
        void reloadHistory();
      } catch (err) {
        console.warn("Could not update resolved status in cloud:", err);
      }
    }
  };

  const handleDeleteBeacon = async () => {
    if (!activeBeacon) return;
    const token = activeBeacon.token;
    setActiveBeacon(null);
    saveActiveBeaconCache(null);
    if (user) {
      try {
        await deleteSosBeacon(token);
        setBeaconStatusMsg("Live safety link permanently deleted.");
        setTimeout(() => setBeaconStatusMsg(null), 3500);
      } catch (err) {
        console.warn("Failed to delete live link:", err);
      }
    }
  };

  // 3-Second Countdown Timer with haptic & optional audio feedback
  useEffect(() => {
    if (countdownSeconds === null) return;
    if (countdownSeconds <= 0) {
      if (isPracticeMode) {
        trackEvent("safety_practice_complete", { trigger: "countdown" });
        setPracticeCompleted(true);
        setCountdownSeconds(null);
        setSliderPercent(0);
        setTimeout(() => setPracticeCompleted(false), 5000);
      } else {
        void activateSOS();
      }
      return;
    }

    triggerHaptic([90, 40, 90]);
    playCountdownTone(false);

    const timer = setTimeout(() => {
      setCountdownSeconds((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdownSeconds, isPracticeMode, activateSOS]);

  const triggerCountdownFlow = (practice = false) => {
    trackEvent("sos_countdown_start", { practice });
    setIsPracticeMode(practice);
    setPracticeCompleted(false);
    setCountdownSeconds(3);
    if (!practice) {
      void refreshLocation();
    }
  };

  const handleSendImmediately = () => {
    if (isPracticeMode) {
      trackEvent("safety_practice_complete", { trigger: "immediate" });
      setPracticeCompleted(true);
      setCountdownSeconds(null);
      setSliderPercent(0);
      setTimeout(() => setPracticeCompleted(false), 5000);
    } else {
      void activateSOS();
    }
  };

  const handleCancelCountdown = () => {
    setCountdownSeconds(null);
    setSliderPercent(0);
  };

  // Pointer drag handlers for Slide-to-SOS
  const updateSliderFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const thumbSize = 52;
    const maxTravel = Math.max(1, rect.width - thumbSize - 8);
    const raw = clientX - rect.left - thumbSize / 2 - 4;
    const clamped = Math.max(0, Math.min(maxTravel, raw));
    const pct = Math.round((clamped / maxTravel) * 100);
    setSliderPercent(pct);

    if (pct >= 84) {
      setIsDraggingSlider(false);
      setSliderPercent(100);
      triggerCountdownFlow(isPracticeMode);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isSOSActive || countdownSeconds !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingSlider(true);
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSlider) return;
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    if (!isDraggingSlider) return;
    setIsDraggingSlider(false);
    if (sliderPercent < 84) {
      setSliderPercent(0);
    }
  };

  const handleToggleQuietWatch = async () => {
    if (quietWatchActive) {
      setQuietWatchActive(false);
      setQuietWatchStartedAt(null);
      if (activeBeacon?.status === "quiet_share" && user) {
        try {
          await updateSosBeacon(activeBeacon.token, {
            status: "resolved",
            note: "Traveller ended Quiet Share and marked themselves safe.",
          });
          if (activeBeacon.checkinId) {
            await updateSafetyCheckin(user.uid, activeBeacon.checkinId, {
              status: "resolved",
              note: "Quiet Share ended — safe",
              location: lastLocation,
            });
          }
          const resolved: ActiveBeaconCache = { ...activeBeacon, status: "resolved" };
          setActiveBeacon(resolved);
          saveActiveBeaconCache(resolved);
          void reloadHistory();
        } catch {
          // Ignore offline errors
        }
      }
    } else {
      const started = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      setQuietWatchActive(true);
      setQuietWatchStartedAt(started);
      const fresh = await refreshLocation();
      await ensureLiveBeacon(
        "quiet_share",
        "I feel uncomfortable right now. Please stay reachable and check in with me.",
        { location: fresh ?? lastLocation }
      );
    }
  };

  const handleCheckIn = async () => {
    const stamp = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setCheckedInAt(stamp);
    try {
      localStorage.setItem(CHECKIN_STORAGE_KEY, stamp);
    } catch {
      // Ignore storage errors
    }
    trackEvent("safety_checkin", { frequency: pulseFrequency });
    if (user) {
      try {
        await logSafetyCheckin(user.uid, {
          type: "safe_checkin",
          status: "resolved",
          note: `Safe check-in logged at ${stamp}`,
          location: lastLocation,
        });
        void reloadHistory();
      } catch {
        // Ignore offline errors
      }
    }
  };

  const handleCopyText = async (mode: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 2600);
    } catch {
      // Ignore clipboard API restrictions
    }
  };

  const contactPhones = contacts.map((c) => c.phone);
  const sosMessageBody = buildEmergencySmsBody({
    mode: "sos",
    location: lastLocation,
    liveUrl: activeBeaconUrl,
  });
  const quietMessageBody = buildEmergencySmsBody({
    mode: "quiet",
    location: lastLocation,
    liveUrl: activeBeaconUrl,
  });
  const sosSmsHref = buildSmsHref(contactPhones, sosMessageBody);
  const quietSmsHref = buildSmsHref(contactPhones, quietMessageBody);
  const checkInSmsHref = buildSmsHref(
    contactPhones,
    buildEmergencySmsBody({ mode: "checkin", location: lastLocation })
  );
  const mapCoordsUrl = lastLocation
    ? `https://maps.google.com/?q=${lastLocation.lat},${lastLocation.lng}`
    : null;

  return (
    <>
      <AnimatePresence>
        {/* 3-Second Countdown Modal */}
        {countdownSeconds !== null && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate/85 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="sos-countdown-title"
              className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl border border-slate/10 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-bold uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5" />
                {isPracticeMode ? "Practice Test · No Real Alert" : "Preparing Emergency SOS"}
              </div>

              <div className="mx-auto w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl shadow-red-600/30">
                <span className="text-5xl sm:text-6xl font-extrabold tabular-nums">{countdownSeconds}</span>
              </div>

              <div className="space-y-2">
                <h3 id="sos-countdown-title" className="text-xl sm:text-2xl font-bold text-slate">
                  {isPracticeMode
                    ? `Practice alert in ${countdownSeconds}s`
                    : `Opening SOS tools in ${countdownSeconds}s`}
                </h3>
                <p className="text-sm text-slate/65 font-medium leading-relaxed">
                  {isPracticeMode
                    ? "This shows how the countdown captures your GPS before displaying your emergency call & SMS options."
                    : user
                    ? "Reading GPS, starting your unlisted live status link, and preparing direct emergency calls plus a pre-filled SMS."
                    : "Reading your device GPS and preparing direct emergency call links plus a pre-filled SMS to your saved contacts."}
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={handleCancelCountdown}
                  className="w-full py-3.5 rounded-xl bg-slate text-white font-bold text-sm sm:text-base hover:bg-slate/90 transition-colors"
                >
                  Cancel (Pressed by Mistake)
                </button>
                <button
                  type="button"
                  onClick={handleSendImmediately}
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors"
                >
                  {isPracticeMode ? "Finish Practice Now" : "Open SOS Tools Now"}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Settings Drawer */}
        {showSettings && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="fixed inset-0 bg-slate/25 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl border-l border-slate/10 overflow-y-auto"
            >
              <div className="p-6 sm:p-7 space-y-7 pb-20">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate">Safety Settings</h2>
                    <p className="text-xs font-medium text-slate/65">Local preferences &amp; OS backup advice</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    aria-label="Close safety settings"
                    className="p-2.5 bg-slate/5 rounded-full hover:bg-slate/10 transition-colors"
                  >
                    <X className="w-5 h-5 text-slate" />
                  </button>
                </div>

                <div className="space-y-6">
                  <section className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate/65">
                      <Clock className="w-4 h-4" />
                      <h3>Check-in Reminder</h3>
                    </div>
                    <div className="p-5 border border-slate/10 rounded-2xl space-y-3">
                      <p className="text-xs font-medium text-slate/65">
                        Target interval for sending your manual &ldquo;I&apos;m safe&rdquo; SMS check-in
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {(["12h", "24h", "48h"] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setPulseFrequency(t)}
                            className={`py-2 rounded-xl text-xs font-bold transition-colors ${
                              pulseFrequency === t
                                ? "bg-slate text-white"
                                : "bg-slate/5 text-slate hover:bg-slate/10"
                            }`}
                          >
                            Every {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate/65">
                      <Smartphone className="w-4 h-4" />
                      <h3>Device &amp; Native OS Backup</h3>
                    </div>
                    <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2.5 text-xs text-slate/80 leading-relaxed">
                      <p className="font-bold text-amber-950">
                        Why you should also enable built-in phone SOS
                      </p>
                      <p>
                        Mobile web apps cannot track GPS in the background after the screen locks, cannot bypass Do Not Disturb, and cannot send SMS silently without opening your Messages app.
                      </p>
                      <ul className="space-y-1.5 list-disc pl-4 font-medium">
                        <li>
                          <strong>iPhone:</strong> Set up <em>Emergency SOS</em>, <em>Check In</em> in Messages, and <em>Emergency SOS via Satellite</em> before heading to remote islands.
                        </li>
                        <li>
                          <strong>Android:</strong> Configure <em>Personal Safety</em> / <em>Safety Check</em> and emergency contacts in phone Settings so the power button works offline.
                        </li>
                      </ul>
                    </div>
                  </section>

                  <section className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate/65">
                      <Download className="w-4 h-4" />
                      <h3>Available Without Signal</h3>
                    </div>
                    <div className="p-4 bg-[#F9F8F6] border border-slate/10 rounded-xl space-y-2.5">
                      <div className="flex items-start gap-3">
                        <FileText className="w-4 h-4 text-slate/70 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-slate">Stay Address, Contacts &amp; Local Numbers</p>
                          <p className="text-xs text-slate/65 leading-relaxed">
                            Your saved contacts, stay card, insurance hotline, embassy note, and last captured GPS pin remain saved on this device offline.
                          </p>
                        </div>
                      </div>
                      <p className="text-[11px] font-medium text-slate/60 pt-2 border-t border-slate/10">
                        Signed-in travellers also get cloud-synced contacts, safety history, and an unlisted live status link.
                      </p>
                    </div>
                  </section>

                  <section className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate/65">
                      <Send className="w-4 h-4" />
                      <h3>Carrier SMS Gateway</h3>
                    </div>
                    <div className="p-4 bg-[#F9F8F6] border border-slate/10 rounded-xl space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate">Automated Cloud SMS</span>
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[11px] font-bold",
                            gatewayStatus?.configured
                              ? "bg-green-100 text-green-800"
                              : "bg-amber-100 text-amber-900"
                          )}
                        >
                          {gatewayStatus?.configured ? "Ready" : "Not configured"}
                        </span>
                      </div>
                      <p className="text-slate/65 leading-relaxed">
                        {gatewayStatus?.configured
                          ? "Server SMS credentials are active (Twilio / Semaphore). You can trigger automated carrier alerts directly from SOS and Quiet Share."
                          : "Direct calling, pre-filled phone SMS drafts, and live status links work right now. Automated carrier SMS activates once Twilio or Semaphore credentials are added in server environment settings."}
                      </p>
                    </div>
                  </section>
                </div>
              </div>
            </motion.div>
          </>
        )}

        {/* Active SOS Floating Banner */}
        {isSOSActive && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] w-full max-w-lg px-4 sm:px-6"
          >
            <div className="bg-red-600 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-3 border-2 border-white/25">
              <div className="flex items-center gap-3 min-w-0">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider truncate">SOS Panel Active</h4>
                  <p className="text-[11px] sm:text-xs text-white/90 truncate">
                    {activeBeaconUrl ? "Live link active — call or send SMS below" : "Tap Call or SMS below — press Send in Messages"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleEndSOS()}
                className="px-3.5 py-2 bg-white text-red-600 rounded-xl text-xs font-bold shrink-0"
              >
                End SOS
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* Offline Banner */}
        {isOffline && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex items-start gap-3">
            <WifiOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs font-medium leading-relaxed">
              <p className="font-bold">You appear to be offline</p>
              <p>
                Direct phone calls (<code>tel:</code>), SMS drafts (<code>sms:</code>), your saved contacts, and Offline Stay Card still open without internet when cellular voice/SMS signal is available.
              </p>
            </div>
          </div>
        )}

        {beaconStatusMsg && (
          <div className="p-3.5 rounded-xl bg-slate text-white text-xs font-semibold flex items-center justify-between gap-3">
            <span>{beaconStatusMsg}</span>
            <button type="button" onClick={() => setBeaconStatusMsg(null)} className="underline text-white/80 shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-slate font-bold tracking-wider text-xs uppercase bg-white rounded-full px-3.5 py-1 border border-slate/10">
              <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
              Safety Centre
            </div>
            <h2 className="text-2xl sm:text-3xl text-slate font-bold">Safety Tools</h2>
            <p className="text-slate/65 text-sm font-medium max-w-2xl">
              Personal emergency tools work for everyone: direct local numbers, device &amp; cloud contacts, live GPS capture, pre-filled SMS drafts, and unlisted live status links when signed in.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Open safety settings"
            className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2.5 bg-white border border-slate/10 rounded-xl hover:bg-slate/5 transition-colors text-xs font-bold text-slate/80 cursor-pointer shrink-0"
          >
            <Settings className="w-4 h-4 text-slate/75" strokeWidth={1.75} />
            <span>Settings &amp; OS Tips</span>
          </button>
        </div>

        {/* Status Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 bg-white border border-slate/10 rounded-2xl shadow-sm flex items-center gap-3.5">
            <div className="p-2.5 bg-slate/5 rounded-xl text-slate/75 shrink-0">
              <UserCheck className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate/60">Cloud Sync</p>
              <p className="text-sm font-bold text-slate truncate">
                {user ? (
                  <span className="text-green-700">Live Link &amp; Sync Ready</span>
                ) : (
                  <span>Device Mode Only</span>
                )}
              </p>
              {!perms.canTriggerSOS && (
                <p className="text-[11px] font-medium text-slate/55">
                  {user ? "Personal tools always open" : "Sign in for live status link"}
                </p>
              )}
            </div>
          </div>

          <div className="p-5 bg-white border border-slate/10 rounded-2xl shadow-sm flex items-center gap-3.5">
            <div className="p-2.5 bg-slate/5 rounded-xl text-slate/75 shrink-0">
              <Users className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate/60">Emergency Contacts</p>
              <p className="text-sm font-bold text-slate">
                {contacts.length} Saved {contacts.length === 0 ? "· Add below" : contactsSyncLabel === "cloud" ? "· Synced" : "on device"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refreshLocation()}
            className="p-5 bg-white hover:bg-slate/[0.02] border border-slate/10 rounded-2xl shadow-sm flex items-center gap-3.5 text-left transition-colors"
          >
            <div className="p-2.5 bg-slate/5 rounded-xl text-slate/75 shrink-0">
              <MapPin className={cn("w-5 h-5", isLocating && "animate-pulse text-sunset")} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate/60">Device GPS</p>
              <p className="text-sm font-bold text-slate truncate">
                {isLocating
                  ? "Locating..."
                  : lastLocation
                  ? `Ready · ±${lastLocation.accuracy}m (${formatRelativeAge(lastLocation.timestamp)})`
                  : "Tap to capture GPS"}
              </p>
            </div>
          </button>
        </div>

        {locationError && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-medium">
            {locationError}
          </div>
        )}

        {/* Active or Recently Resolved Live Status Link Bar */}
        {activeBeaconUrl && activeBeacon && (
          <div
            className={cn(
              "p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3",
              activeBeacon.status === "resolved"
                ? "bg-green-50 border-green-200 text-green-950"
                : "bg-slate text-white border-slate"
            )}
          >
            <div className="flex items-start gap-3 min-w-0">
              <Link2 className={cn("w-5 h-5 shrink-0 mt-0.5", activeBeacon.status === "resolved" ? "text-green-700" : "text-lagoon-light")} />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold">
                  {activeBeacon.status === "resolved"
                    ? "Live safety link marked Safe"
                    : "Unlisted live safety link is active"}
                </p>
                <p className={cn("text-[11px] truncate font-medium mt-0.5", activeBeacon.status === "resolved" ? "text-green-900/75" : "text-white/75")}>
                  {activeBeaconUrl}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleCopyText("beacon", activeBeaconUrl)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors",
                  activeBeacon.status === "resolved"
                    ? "bg-white border border-green-300 text-green-900 hover:bg-green-100"
                    : "bg-white/15 hover:bg-white/25 text-white"
                )}
              >
                {copiedMode === "beacon" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedMode === "beacon" ? "Link Copied" : "Copy Link"}</span>
              </button>
              <a
                href={activeBeaconUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors",
                  activeBeacon.status === "resolved"
                    ? "bg-green-700 hover:bg-green-800 text-white"
                    : "bg-sunset hover:bg-sunset-dark text-white"
                )}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open</span>
              </a>
              <button
                type="button"
                onClick={() => void handleDeleteBeacon()}
                aria-label="Delete live safety link"
                title="Permanently delete link"
                className={cn(
                  "p-2 rounded-xl transition-colors",
                  activeBeacon.status === "resolved"
                    ? "bg-white border border-green-200 text-red-600 hover:bg-red-50"
                    : "bg-white/10 hover:bg-red-500/30 text-white/80 hover:text-white"
                )}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Practice Mode Confirmation Banner */}
        <AnimatePresence>
          {practiceCompleted && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center justify-between gap-3 text-green-900"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                <span>Practice test complete! No real alert or live link was created.</span>
              </div>
              <button
                type="button"
                onClick={() => setPracticeCompleted(false)}
                className="text-xs font-bold underline shrink-0"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiet Share Active Banner (Level 1 Amber) */}
        <AnimatePresence>
          {quietWatchActive && !isSOSActive && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-5 bg-amber-50 border border-amber-300 rounded-2xl space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-500 text-white shrink-0">
                    <Radio className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-amber-950">
                      Quiet Share Active (since {quietWatchStartedAt})
                    </p>
                    <p className="text-xs text-amber-900/80 font-medium mt-0.5 leading-relaxed">
                      Send a discreet pre-filled SMS with your GPS pin{activeBeaconUrl ? " and live status link" : ""} to your saved contacts. No siren sounds and no call is placed automatically.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleToggleQuietWatch()}
                    className="px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-950 text-xs font-bold hover:bg-amber-100 transition-colors"
                  >
                    I&apos;m Safe Now
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerCountdownFlow(false)}
                    className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors"
                  >
                    Upgrade to SOS
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-amber-200/80">
                <a
                  href={quietSmsHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>Open Pre-Filled Check-In SMS</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyText("quiet", quietMessageBody)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-amber-300 text-amber-950 text-xs font-bold hover:bg-amber-100 transition-colors"
                >
                  {copiedMode === "quiet" ? <Check className="w-4 h-4 text-green-700" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedMode === "quiet" ? "Copied!" : "Copy Message"}</span>
                </button>
                {user && contacts.length > 0 && (
                  <button
                    type="button"
                    disabled={isDispatchingSms}
                    onClick={() => void handleCloudSmsDispatch("quiet_share")}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate hover:bg-slate-mid text-white text-xs font-bold transition-colors disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isDispatchingSms ? "Sending..." : "Send via Cloud SMS"}</span>
                  </button>
                )}
              </div>
              {dispatchFeedback && (
                <p
                  className={cn(
                    "text-xs font-semibold pt-1",
                    dispatchFeedback.tone === "ok"
                      ? "text-green-800"
                      : dispatchFeedback.tone === "error"
                      ? "text-red-700"
                      : "text-amber-950"
                  )}
                >
                  {dispatchFeedback.text}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary Emergency Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 relative p-5 sm:p-7 md:p-9 bg-slate text-white rounded-2xl shadow-lg overflow-hidden border border-red-500/25 flex flex-col justify-between space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/25 border border-red-500/40 text-red-200 text-xs font-bold uppercase tracking-wider">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {isPracticeMode ? "Practice Mode On" : "Emergency Actions"}
                </div>
                <h3 className="text-2xl md:text-3xl font-bold leading-tight">Emergency SOS</h3>
                <p className="text-white/80 text-sm font-medium max-w-lg leading-relaxed">
                  Slide to capture your GPS{user ? ", start an unlisted live status link," : ""} and open one-tap local emergency calls plus a pre-filled SMS draft.
                </p>
                <p className="text-[11px] font-semibold text-amber-300/95 tracking-wide leading-relaxed">
                  Live status link &amp; pre-filled SMS ready. Press Send in your Messages app — automated carrier SMS dispatch is not connected yet.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPracticeMode((v) => !v)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0",
                  isPracticeMode
                    ? "bg-white text-slate border-white"
                    : "bg-white/10 text-white/85 border-white/15 hover:bg-white/15"
                )}
              >
                {isPracticeMode ? "Exit Practice Mode" : "Try Practice Mode"}
              </button>
            </div>

            <div className="space-y-3.5">
              {isSOSActive ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-red-950/70 border border-red-400/50 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Radio className="w-5 h-5 text-red-400 animate-pulse shrink-0" />
                      <span className="text-sm font-bold text-white">SOS Active — Call or Send SMS Below</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleEndSOS()}
                      className="px-3.5 py-1.5 rounded-lg bg-white text-red-700 text-xs font-bold shrink-0"
                    >
                      End SOS
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/25 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-bold text-white/95">
                        {lastLocation
                          ? `GPS: ${lastLocation.lat}, ${lastLocation.lng} (±${lastLocation.accuracy}m)`
                          : "GPS not captured yet — tap Refresh GPS"}
                      </p>
                      {lastLocation && (
                        <p className="text-white/65">
                          Updated {formatRelativeAge(lastLocation.timestamp)}
                          {activeBeaconUrl ? " · pushing live while tab stays open" : ""}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void refreshLocation()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold transition-colors"
                      >
                        <RefreshCw className={cn("w-3.5 h-3.5", isLocating && "animate-spin")} />
                        <span>Refresh GPS</span>
                      </button>
                      {mapCoordsUrl && (
                        <a
                          href={mapCoordsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Map</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <a
                      href={sosSmsHref}
                      className="px-4 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span>
                        {contacts.length > 0
                          ? `SMS ${contacts.length} Contact${contacts.length > 1 ? "s" : ""}`
                          : "Pre-Filled SMS"}
                      </span>
                    </a>
                    <button
                      type="button"
                      disabled={isDispatchingSms}
                      onClick={() => void handleCloudSmsDispatch("sos")}
                      className="px-4 py-3 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span>{isDispatchingSms ? "Sending..." : "Cloud SMS"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyText("sos", sosMessageBody)}
                      className="px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      {copiedMode === "sos" ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedMode === "sos" ? "Copied" : "Copy Message"}</span>
                    </button>
                  </div>
                  {dispatchFeedback && (
                    <div
                      className={cn(
                        "p-3 rounded-xl text-xs font-medium leading-relaxed border",
                        dispatchFeedback.tone === "ok"
                          ? "bg-emerald-950/60 border-emerald-400/40 text-emerald-100"
                          : dispatchFeedback.tone === "error"
                          ? "bg-black/40 border-red-300/40 text-red-100"
                          : "bg-black/30 border-amber-300/40 text-amber-100"
                      )}
                    >
                      {dispatchFeedback.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <a
                      href="tel:911"
                      className="px-3.5 py-2.5 rounded-xl bg-white text-red-700 hover:bg-red-50 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>Call 911</span>
                    </a>
                    <a
                      href="tel:+63285278481"
                      className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>PCG +63 2 8527 8481</span>
                    </a>
                    <a
                      href="sms:+639178475757"
                      className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors tabular-nums"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>PNP +63 917 847 5757</span>
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    ref={trackRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    role="slider"
                    aria-label="Slide right to open Emergency SOS"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={sliderPercent}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        triggerCountdownFlow(isPracticeMode);
                      }
                    }}
                    className="relative h-16 w-full rounded-2xl bg-white/10 border border-red-500/40 overflow-hidden select-none touch-none cursor-grab active:cursor-grabbing"
                  >
                    <div
                      className="absolute inset-y-0 left-0 bg-red-600/80 transition-[width] duration-75"
                      style={{ width: `calc(${sliderPercent}% + ${sliderPercent > 0 ? "28px" : "0px"})` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-14 sm:px-16 text-center">
                      <span className="text-xs sm:text-sm font-bold tracking-wide text-white/95 uppercase">
                        {isPracticeMode ? "Slide to Test SOS →" : "Slide to Open SOS →"}
                      </span>
                    </div>
                    <div
                      className="absolute top-1.5 bottom-1.5 w-[52px] rounded-xl bg-red-600 shadow-lg flex items-center justify-center text-white transition-[left] duration-75"
                      style={{
                        left: `calc(6px + (100% - 64px) * ${sliderPercent / 100})`,
                      }}
                    >
                      <ChevronsRight className="w-6 h-6" strokeWidth={2.5} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => triggerCountdownFlow(isPracticeMode)}
                      className="inline-flex items-center gap-2 text-xs font-bold text-red-200 hover:text-white underline underline-offset-4 transition-colors text-left"
                    >
                      <span>Shaky or wet hands? Tap here for 3-second countdown</span>
                    </button>
                    <span className="text-[11px] text-white/60 font-medium">
                      Captures GPS &amp; opens calls/SMS
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-500/20 text-amber-300 shrink-0 mt-0.5">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Not a full emergency, but feel unsafe?</p>
                  <p className="text-xs text-white/70 font-medium">
                    Capture your GPS{user ? ", open a live status link," : ""} and prepare a quiet check-in SMS without calling local emergency services.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleToggleQuietWatch()}
                className={cn(
                  "px-5 py-3 rounded-xl text-xs font-bold transition-colors shrink-0 inline-flex items-center justify-center gap-2 whitespace-nowrap",
                  quietWatchActive
                    ? "bg-amber-400 text-slate"
                    : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/35"
                )}
              >
                <span>{quietWatchActive ? "Quiet Share Open" : "I Feel Unsafe (Quiet Share)"}</span>
              </button>
            </div>
          </div>

          {/* Safe Check-In Card */}
          <div className="p-6 sm:p-7 bg-white border border-slate/10 rounded-2xl shadow-sm flex flex-col justify-between gap-5">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="p-2.5 bg-green-50 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  className="text-xs font-bold text-slate/70 bg-slate/5 hover:bg-slate/10 px-3 py-1.5 rounded-full transition-colors whitespace-nowrap"
                >
                  {checkedInAt ? `Logged · ${checkedInAt}` : `Every ${pulseFrequency}`}
                </button>
              </div>
              <h3 className="text-xl font-bold text-slate">Safe Check-In</h3>
              <p className="text-slate/65 text-sm leading-relaxed font-medium">
                Log a quick personal check-in{user ? " to your account" : " on this device"} and send an &ldquo;I&apos;m safe&rdquo; SMS with your last GPS pin.
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => void handleCheckIn()}
                className={cn(
                  "w-full py-3.5 border rounded-xl font-bold text-xs transition-all inline-flex items-center justify-center gap-2",
                  checkedInAt
                    ? "bg-green-600 text-white border-green-600 hover:bg-green-700"
                    : "bg-[#F9F8F6] text-slate border-slate/15 hover:bg-slate hover:text-white hover:border-slate"
                )}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{checkedInAt ? "Log New Safe Check-In" : "Check In as Safe"}</span>
              </button>
              <a
                href={checkInSmsHref}
                className="w-full py-3 rounded-xl bg-white hover:bg-slate/5 border border-slate/15 text-slate font-bold text-xs transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Send &ldquo;I&apos;m Safe&rdquo; SMS</span>
              </a>
            </div>
          </div>
        </div>

        {/* Arrival Timer */}
        <ArrivalTimerCard
          contacts={contacts}
          lastLocation={lastLocation}
          liveBeaconUrl={activeBeaconUrl}
          isOffline={isOffline}
          pendingSyncCount={pendingSyncCount}
          onTimerStart={(destination, expectedAt, meta) => {
            if (!user) return;
            const noteText =
              meta.mode === "dead_zone"
                ? formatDeadZoneBeaconNote({
                    baseNote: "Low/no signal expected underground",
                    graceMinutes: meta.graceMinutes,
                    batteryPct: meta.batteryPct,
                  })
                : `En route to "${destination}"`;
            void (async () => {
              const id = await logSafetyCheckin(user.uid, {
                type: "arrival_timer",
                status: "active",
                note: noteText,
                location: lastLocation,
                expectedAt,
              });
              timerCheckinIdRef.current = id;
              await ensureLiveBeacon("arrival_timer", noteText, {
                destination,
                expectedAt,
              });
              void reloadHistory();
            })().catch(() => {});
          }}
          onTimerExtend={(destination, expectedAt, meta) => {
            if (!user) return;
            const noteText =
              meta.mode === "dead_zone"
                ? formatDeadZoneBeaconNote({
                    baseNote: `Extended venue check-in for "${destination}"`,
                    graceMinutes: meta.graceMinutes,
                    batteryPct: meta.batteryPct,
                  })
                : `Extended arrival timer for "${destination}"`;
            if (activeBeacon && activeBeacon.status !== "resolved") {
              void updateSosBeacon(activeBeacon.token, {
                status: "arrival_timer",
                expectedAt,
                note: noteText,
              }).catch(() => {
                setPendingSyncCount(
                  enqueueSafetySync({
                    kind: "update_beacon",
                    token: activeBeacon.token,
                    status: "arrival_timer",
                    expectedAt,
                    note: noteText,
                  })
                );
              });
            }
            if (timerCheckinIdRef.current) {
              const cid = timerCheckinIdRef.current;
              void updateSafetyCheckin(user.uid, cid, {
                status: "active",
                expectedAt,
                note: noteText,
              }).catch(() => {
                setPendingSyncCount(
                  enqueueSafetySync({
                    kind: "update_checkin",
                    uid: user.uid,
                    checkinId: cid,
                    status: "active",
                    expectedAt,
                    note: noteText,
                  })
                );
              });
            }
          }}
          onTimerOverdue={(destination, meta) => {
            if (!user) return;
            const noteText =
              meta.mode === "dead_zone"
                ? formatDeadZoneBeaconNote({
                    baseNote: `Overdue exiting low-signal venue "${destination}"`,
                    graceMinutes: meta.graceMinutes,
                    batteryPct: meta.batteryPct,
                  })
                : `Arrival timer overdue for "${destination}". Please try reaching them.`;
            if (activeBeacon && activeBeacon.status !== "resolved") {
              void updateSosBeacon(activeBeacon.token, {
                status: "overdue",
                note: noteText,
              }).catch(() => {
                setPendingSyncCount(
                  enqueueSafetySync({
                    kind: "update_beacon",
                    token: activeBeacon.token,
                    status: "overdue",
                    note: noteText,
                  })
                );
              });
            }
            if (timerCheckinIdRef.current) {
              const cid = timerCheckinIdRef.current;
              void updateSafetyCheckin(user.uid, cid, {
                status: "overdue",
                note: noteText,
              })
                .then(() => {
                  void reloadHistory();
                })
                .catch(() => {
                  setPendingSyncCount(
                    enqueueSafetySync({
                      kind: "update_checkin",
                      uid: user.uid,
                      checkinId: cid,
                      status: "overdue",
                      note: noteText,
                    })
                  );
                });
            }
          }}
          onTimerResolve={(destination, status) => {
            if (!user) return;
            const resolvedNote =
              status === "resolved" ? `Arrived safely at "${destination}"` : `Arrival timer cancelled`;
            if (activeBeacon && (activeBeacon.status === "arrival_timer" || activeBeacon.status === "overdue")) {
              const token = activeBeacon.token;
              void updateSosBeacon(token, {
                status: "resolved",
                note: resolvedNote,
              })
                .then(() => {
                  const resolved: ActiveBeaconCache = { ...activeBeacon, status: "resolved" };
                  setActiveBeacon(resolved);
                  saveActiveBeaconCache(resolved);
                })
                .catch(() => {
                  const resolved: ActiveBeaconCache = { ...activeBeacon, status: "resolved" };
                  setActiveBeacon(resolved);
                  saveActiveBeaconCache(resolved);
                  setPendingSyncCount(
                    enqueueSafetySync({
                      kind: "update_beacon",
                      token,
                      status: "resolved",
                      note: resolvedNote,
                    })
                  );
                });
            }
            if (timerCheckinIdRef.current) {
              const cid = timerCheckinIdRef.current;
              timerCheckinIdRef.current = null;
              void updateSafetyCheckin(user.uid, cid, {
                status,
                note: resolvedNote,
                location: lastLocation,
              })
                .then(() => {
                  void reloadHistory();
                })
                .catch(() => {
                  setPendingSyncCount(
                    enqueueSafetySync({
                      kind: "update_checkin",
                      uid: user.uid,
                      checkinId: cid,
                      status,
                      note: resolvedNote,
                    })
                  );
                });
            }
          }}
        />

        {/* Cloud Safety Activity History (signed-in users) */}
        {user && recentHistory.length > 0 && (
          <section className="bg-white border border-slate/10 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate/10 pb-3">
              <History className="w-4 h-4 text-slate/70" />
              <h3 className="text-sm font-bold text-slate">Recent Safety Activity</h3>
              <span className="text-[11px] font-medium text-slate/50 ml-auto">Synced privately to your account</span>
            </div>
            <ul className="divide-y divide-slate/10">
              {recentHistory.slice(0, 6).map((item) => (
                <li key={item.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-slate truncate">{item.note}</p>
                    <p className="text-[11px] text-slate/55 capitalize">
                      {item.type.replace("_", " ")} · {item.status}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-slate/55 tabular-nums shrink-0">
                    {item.createdAt && typeof item.createdAt.toDate === "function"
                      ? item.createdAt.toDate().toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Just now"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Offline Stay Card & Key Document Notes */}
        <OfflineVaultCard />

        {/* Destination-Aware Scams, Etiquette & Verified Emergency Numbers */}
        <LocalCheatSheet />

        {/* Live Map & Device/Cloud Contacts */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="lg:col-span-3 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate/65">Local Safety Map</h3>
              <span className="text-xs font-semibold text-slate/70">General Luna, Siargao</span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate/10 shadow-sm relative z-0">
              <InteractiveMap
                userLocation={lastLocation}
                onLocationCaptured={(fix) => {
                  setLastLocation(fix);
                  setLocationError(null);
                  store.updateSOSLocation(fix);
                  if (activeBeacon && user) {
                    lastGpsPushRef.current = Date.now();
                    void updateSosBeacon(activeBeacon.token, { location: fix }).catch(() => {});
                  }
                }}
              />
            </div>
          </div>

          <div className="space-y-6">
            <EmergencyContactsCard
              contacts={contacts}
              onChange={(next) => void handleContactsChange(next)}
              lastLocation={lastLocation}
              syncLabel={contactsSyncLabel}
            />

            <div className="p-5 bg-white border border-slate/10 rounded-2xl shadow-sm space-y-3.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-red-50 rounded-lg">
                  <Phone className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate">Local Emergency</h4>
                  <p className="text-[11px] font-medium text-slate/60">Philippines verified numbers</p>
                </div>
              </div>
              <div className="space-y-2">
                <a
                  href="tel:911"
                  className="p-3.5 bg-[#F9F8F6] hover:bg-red-50 border border-slate/10 hover:border-red-200 rounded-xl flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <span className="text-xs font-bold text-slate block">National Emergency</span>
                    <span className="text-[11px] text-slate/60">Police, fire, ambulance</span>
                  </div>
                  <span className="text-lg font-extrabold tabular-nums text-red-600 shrink-0">911</span>
                </a>
                <a
                  href="tel:+63285278481"
                  className="p-3.5 bg-[#F9F8F6] hover:bg-slate/5 border border-slate/10 rounded-xl flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate block">Coast Guard (PCG)</span>
                    <span className="text-[11px] text-slate/60 block truncate">SMS +63 917 724 3682</span>
                  </div>
                  <span className="text-xs font-extrabold tabular-nums text-slate shrink-0">+63 2 8527 8481</span>
                </a>
                <a
                  href="tel:1518687"
                  className="p-3.5 bg-[#F9F8F6] hover:bg-slate/5 border border-slate/10 rounded-xl flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <span className="text-xs font-bold text-slate block">DOT Tourist Help</span>
                    <span className="text-[11px] text-slate/60">24/7 assistance</span>
                  </div>
                  <span className="text-xs font-extrabold tabular-nums text-slate shrink-0">151-8687</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
