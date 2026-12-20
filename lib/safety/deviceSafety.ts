import type { SOSLocationFix } from "@/lib/stores/useMessages";

export const CONTACTS_STORAGE_KEY = "travelkin-emergency-contacts-v1";
export const LAST_LOCATION_STORAGE_KEY = "travelkin-last-location-v1";
export const OFFLINE_VAULT_STORAGE_KEY = "travelkin-offline-vault-v1";

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary?: boolean;
}

interface OfflineVaultSnapshot {
  stayName?: string;
  stayAddressEnglish?: string;
  stayAddressLocal?: string;
  stayPhone?: string;
  medicalNote?: string;
}

export function loadEmergencyContacts(): EmergencyContact[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEmergencyContacts(contacts: EmergencyContact[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLastLocation(): SOSLocationFix | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SOSLocationFix;
    if (
      typeof parsed?.lat === "number" &&
      typeof parsed?.lng === "number" &&
      typeof parsed?.timestamp === "number"
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLastLocation(fix: SOSLocationFix): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LAST_LOCATION_STORAGE_KEY, JSON.stringify(fix));
  } catch {
    // Ignore storage errors
  }
}

export function loadVaultSnapshot(): OfflineVaultSnapshot {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(OFFLINE_VAULT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OfflineVaultSnapshot) : {};
  } catch {
    return {};
  }
}

export function sanitizePhone(phone: string): string {
  return phone.replace(/[^0-9+]/g, "");
}

export function formatRelativeAge(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}

function mapGeolocationError(err: GeolocationPositionError): Error {
  const detail = (err.message || "").toLowerCase();
  if (detail.includes("permissions policy") || detail.includes("disabled in this document")) {
    return new Error(
      "Location access is blocked by this embedded preview frame. Open the app directly in a new browser tab over HTTPS to use real GPS."
    );
  }
  if (err.code === err.PERMISSION_DENIED) {
    return new Error(
      "Location permission blocked. Allow location access in your browser/site settings (and device Settings) to capture real GPS coordinates."
    );
  }
  if (err.code === err.POSITION_UNAVAILABLE) {
    return new Error(
      "GPS signal unavailable right now. Turn on Location Services, move near a window or open sky, or send your stay address below."
    );
  }
  return new Error(
    "Timed out waiting for a GPS fix. Try again with Location Services enabled or send your stay address below."
  );
}

function readPosition(options: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

export async function captureDeviceLocation(timeoutMs = 10000): Promise<SOSLocationFix> {
  if (typeof window === "undefined" || typeof navigator === "undefined" || !navigator.geolocation) {
    throw new Error("GPS location is not supported by this browser.");
  }
  if (window.isSecureContext === false) {
    throw new Error("Real GPS requires a secure HTTPS connection.");
  }

  let pos: GeolocationPosition;
  try {
    // Stage 1: try hardware / high-accuracy GPS first
    pos = await readPosition({
      enableHighAccuracy: true,
      timeout: timeoutMs,
      maximumAge: 15000,
    });
  } catch (err) {
    const geoErr = err as GeolocationPositionError;
    // Never retry if the user or browser explicitly denied permission
    if (!geoErr || geoErr.code === geoErr.PERMISSION_DENIED) {
      throw mapGeolocationError(geoErr);
    }
    // Stage 2: fall back to Wi-Fi / cell / network accuracy for laptops & indoors
    try {
      pos = await readPosition({
        enableHighAccuracy: false,
        timeout: Math.max(timeoutMs, 12000),
        maximumAge: 60000,
      });
    } catch (fallbackErr) {
      throw mapGeolocationError(fallbackErr as GeolocationPositionError);
    }
  }

  const fix: SOSLocationFix = {
    lat: Number(pos.coords.latitude.toFixed(6)),
    lng: Number(pos.coords.longitude.toFixed(6)),
    accuracy: Math.max(1, Math.round(pos.coords.accuracy || 0)),
    timestamp: pos.timestamp || Date.now(),
  };
  saveLastLocation(fix);
  return fix;
}

export function buildSmsHref(phones: string[], body: string): string {
  const cleaned = phones.map(sanitizePhone).filter(Boolean);
  const target = cleaned.join(",");
  const encoded = encodeURIComponent(body);
  // iOS Safari expects "&body=" (or "?&body=" when target is non-empty); Android/standard uses "?body="
  const isIOS =
    typeof navigator !== "undefined" &&
    /iphone|ipad|ipod/i.test(navigator.userAgent);
  const sep = isIOS ? "&" : "?";
  return `sms:${target}${sep}body=${encoded}`;
}

export function buildEmergencySmsBody(params: {
  mode: "sos" | "quiet" | "checkin" | "overdue" | "test";
  location?: SOSLocationFix | null;
  destination?: string;
  liveUrl?: string | null;
}): string {
  const vault = loadVaultSnapshot();
  const lines: string[] = [];

  if (params.mode === "sos") {
    lines.push("EMERGENCY SOS — I need urgent help. Please call me or contact local emergency services right away.");
  } else if (params.mode === "quiet") {
    lines.push("SAFETY CHECK — I feel uncomfortable right now. Please stay reachable and check in with me.");
  } else if (params.mode === "overdue") {
    lines.push(
      `OVERDUE CHECK-IN — My arrival timer${params.destination ? ` for "${params.destination}"` : ""} expired. Please try reaching me.`
    );
  } else if (params.mode === "test") {
    lines.push("Travel Kin TEST MESSAGE — Just verifying my emergency SMS shortcut works. No emergency.");
  } else {
    lines.push("SAFE CHECK-IN — Reaching out to let you know I am safe right now.");
  }

  if (params.liveUrl && /^https?:\/\//i.test(params.liveUrl)) {
    lines.push(`Live status link: ${params.liveUrl}`);
  }

  if (params.location) {
    const mapUrl = `https://maps.google.com/?q=${params.location.lat},${params.location.lng}`;
    const timeLabel = new Date(params.location.timestamp).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    lines.push(`Location: ${mapUrl}`);
    lines.push(`GPS: ${params.location.lat}, ${params.location.lng} (±${params.location.accuracy}m at ${timeLabel})`);
  } else {
    lines.push("GPS: Unavailable — please check last known stay below.");
  }

  if (vault.stayName || vault.stayAddressEnglish) {
    const stay = [vault.stayName, vault.stayAddressEnglish].filter(Boolean).join(", ");
    lines.push(`Stay: ${stay}`);
  }

  if (params.mode === "sos" && vault.medicalNote) {
    lines.push(`Medical note: ${vault.medicalNote}`);
  }

  return lines.join("\n");
}

export function triggerHaptic(pattern: number | number[] = 120): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if blocked by OS/browser
    }
  }
}

export function playCountdownTone(isFinal = false): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isFinal ? "triangle" : "sine";
    osc.frequency.value = isFinal ? 880 : 520;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (isFinal ? 0.25 : 0.09));
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // Ignore autoplay restrictions
  }
}
