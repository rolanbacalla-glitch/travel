"use client";

import { collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from "firebase/firestore";
import { db, logGaEvent, registerLegacyAnalyticsSink } from "@/lib/firebase";

export type AnalyticsEventName =
  | "page_view"
  | "hero_cta_click"
  | "hero_chapter_view"
  | "destination_search"
  | "destination_view"
  | "destination_filter"
  | "carousel_nav_click"
  | "carousel_dot_click"
  | "onboarding_step_view"
  | "onboarding_step_skip"
  | "onboarding_complete"
  | "verify_consent_given"
  | "verify_step_view"
  | "verify_complete"
  | "login_start"
  | "login_success"
  | "login_failure"
  | "sign_up_start"
  | "sign_up_success"
  | "sign_up_failure"
  | "google_login_click"
  | "google_login_success"
  | "google_login_failure"
  | "trust_passport_open"
  | "kin_video_check_request"
  | "kin_report_block"
  | "sos_countdown_start"
  | "sos_alert_triggered"
  | "safety_practice_complete"
  | "safety_checkin"
  | "profile_update_success"
  | "profile_reset"
  | "analytics_consent_updated"
  | string;

export interface AnalyticsEventRecord {
  id: string;
  event: string;
  path: string;
  sessionId: string;
  deviceType: "mobile" | "tablet" | "desktop";
  properties: Record<string, string | number | boolean>;
  createdAt: string;
  source?: "firestore" | "local";
}

export const CONSENT_STORAGE_KEY = "travelkin_cookie_consent";
export const LOCAL_EVENTS_KEY = "travelkin_analytics_events";
export const SESSION_STORAGE_KEY = "travelkin_analytics_session";
const MAX_LOCAL_EVENTS = 500;
const FIRESTORE_COLLECTION = "analytics_events";

// Track whether Firestore rejected anonymous/client analytics writes in this session to avoid repeated noisy failures
let firestoreWritesDisabled = false;

export interface StoredConsent {
  necessary: true;
  analytics: boolean;
  preferences: boolean;
  decidedAt: string;
  version: string;
  source: "banner" | "preferences" | "gpc";
}

export function getStoredConsent(): StoredConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredConsent;
    if (typeof parsed.analytics !== "boolean") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isAnalyticsAllowed(): boolean {
  if (typeof window === "undefined") return false;
  // Honor browser Global Privacy Control (GPC) signal when no explicit override was saved
  const consent = getStoredConsent();
  if (consent) return consent.analytics === true;
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  if (gpc) return false;
  return false;
}

export function getSessionId(): string {
  if (typeof window === "undefined") return "server";
  try {
    let sid = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!sid) {
      sid = `tk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(SESSION_STORAGE_KEY, sid);
    }
    return sid;
  } catch {
    return `tk_${Date.now().toString(36)}`;
  }
}

function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

// Strip potential PII keys and enforce strict primitive types & length caps
const BLOCKED_PROP_KEYS = new Set([
  "email",
  "phone",
  "password",
  "token",
  "fullName",
  "address",
  "lat",
  "lng",
  "latitude",
  "longitude",
  "coords",
]);

function sanitizeProperties(
  raw?: Record<string, unknown>
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  if (!raw) return clean;

  let count = 0;
  for (const [key, value] of Object.entries(raw)) {
    if (count >= 12) break;
    const safeKey = key.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 40);
    if (!safeKey || BLOCKED_PROP_KEYS.has(safeKey.toLowerCase())) continue;

    if (typeof value === "string") {
      clean[safeKey] = value.slice(0, 200);
      count++;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      clean[safeKey] = value;
      count++;
    } else if (typeof value === "boolean") {
      clean[safeKey] = value;
      count++;
    }
  }
  return clean;
}

export function getLocalEvents(): AnalyticsEventRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearLocalEvents(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LOCAL_EVENTS_KEY);
  } catch {
    // Ignore storage errors
  }
}

function appendLocalEvent(record: AnalyticsEventRecord): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getLocalEvents();
    const next = [record, ...existing].slice(0, MAX_LOCAL_EVENTS);
    localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;
  // Strictly enforce UK PECR / ICO opt-in consent before recording any analytics event
  if (!isAnalyticsAllowed() && eventName !== "analytics_consent_updated") {
    return;
  }

  const safeEvent = String(eventName)
    .replace(/[^a-zA-Z0-9_]/g, "_")
    .slice(0, 64);
  if (!safeEvent) return;

  const path = (window.location.pathname + window.location.search).slice(0, 200);
  const properties = sanitizeProperties(params);
  const deviceType = getDeviceType();
  const sessionId = getSessionId().slice(0, 64);
  const createdAt = new Date().toISOString();

  // 1. Store locally for instant admin inspection & offline resilience
  const localRecord: AnalyticsEventRecord = {
    id: `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    event: safeEvent,
    path,
    sessionId,
    deviceType,
    properties,
    createdAt,
    source: "local",
  };
  appendLocalEvent(localRecord);

  // 2. Forward to Firebase Analytics / GA4 if measurementId is configured
  logGaEvent(safeEvent, { ...properties, page_path: path, device_type: deviceType });

  // 3. Persist anonymized event to Firestore (write-only append collection)
  if (!firestoreWritesDisabled && db && typeof db === "object") {
    try {
      const colRef = collection(db, FIRESTORE_COLLECTION);
      addDoc(colRef, {
        event: safeEvent,
        path,
        sessionId,
        deviceType,
        properties,
        clientCreatedAt: createdAt,
        createdAt: serverTimestamp(),
      }).catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes("permission") ||
          msg.includes("PERMISSION_DENIED") ||
          msg.includes("insufficient")
        ) {
          firestoreWritesDisabled = true;
        }
      });
    } catch {
      firestoreWritesDisabled = true;
    }
  }
}

export async function fetchAnalyticsEvents(maxItems = 500): Promise<{
  events: AnalyticsEventRecord[];
  source: "firestore" | "local" | "merged";
  firestoreError: string | null;
}> {
  const localEvents = getLocalEvents();

  if (!db || typeof db !== "object") {
    return {
      events: localEvents,
      source: "local",
      firestoreError: "Firestore client is unavailable; showing events recorded in this browser.",
    };
  }

  try {
    const q = query(
      collection(db, FIRESTORE_COLLECTION),
      orderBy("createdAt", "desc"),
      limit(Math.min(Math.max(maxItems, 50), 1000))
    );
    const snapshot = await getDocs(q);
    const remoteEvents: AnalyticsEventRecord[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      let isoDate = typeof data.clientCreatedAt === "string" ? data.clientCreatedAt : new Date().toISOString();
      if (data.createdAt && typeof data.createdAt.toDate === "function") {
        isoDate = data.createdAt.toDate().toISOString();
      }
      remoteEvents.push({
        id: docSnap.id,
        event: String(data.event || "unknown"),
        path: String(data.path || "/"),
        sessionId: String(data.sessionId || "unknown"),
        deviceType:
          data.deviceType === "mobile" || data.deviceType === "tablet" ? data.deviceType : "desktop",
        properties:
          data.properties && typeof data.properties === "object"
            ? sanitizeProperties(data.properties as Record<string, unknown>)
            : {},
        createdAt: isoDate,
        source: "firestore",
      });
    });

    if (remoteEvents.length > 0) {
      return { events: remoteEvents, source: "firestore", firestoreError: null };
    }

    return {
      events: localEvents,
      source: localEvents.length > 0 ? "local" : "firestore",
      firestoreError: null,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unable to load remote analytics events.";
    return {
      events: localEvents,
      source: "local",
      firestoreError: msg.includes("permission") || msg.includes("insufficient")
        ? "Deploy the updated Firestore rules to read shared events across all visitors. Showing events captured in this browser."
        : msg,
    };
  }
}

export function exportEventsToCsv(events: AnalyticsEventRecord[]): void {
  if (typeof window === "undefined" || events.length === 0) return;
  const headers = ["Timestamp", "Event", "Path", "Session ID", "Device", "Source", "Properties"];
  const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;

  const rows = events.map((ev) => [
    escapeCell(ev.createdAt),
    escapeCell(ev.event),
    escapeCell(ev.path),
    escapeCell(ev.sessionId),
    escapeCell(ev.deviceType),
    escapeCell(ev.source || "local"),
    escapeCell(JSON.stringify(ev.properties || {})),
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `travelkin-analytics-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Connect legacy logFirebaseEvent(...) calls automatically without circular imports
if (typeof window !== "undefined") {
  registerLegacyAnalyticsSink((eventName, params) => {
    trackEvent(eventName, params);
  });
}
