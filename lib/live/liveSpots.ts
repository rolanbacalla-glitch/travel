import {
  collection,
  doc,
  getDoc,
  query,
  where,
  limit,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";
import type { SpendTier } from "@/lib/data/destinationGuides";

export type LiveSpotCategory =
  | "eat"
  | "cafe"
  | "bar"
  | "club"
  | "cowork"
  | "activity";

export type LiveSpotBillStyle =
  | "order_your_own"
  | "split_table"
  | "free_meetup";

export type LiveSpotTiming = "now" | "soon";
export type LiveSpotStatus = "open" | "closed";
export type LiveSpotRsvpStatus = "going" | "here";

export interface LiveSpotRecord {
  id: string;
  hostId: string;
  hostName: string;
  hostIsLocalGuide: boolean;
  title: string;
  venue: string;
  destinationId: string;
  destinationName: string;
  area: string;
  category: LiveSpotCategory;
  spendTier?: SpendTier;
  billStyle: LiveSpotBillStyle;
  note: string;
  mapUrl?: string;
  lat?: number;
  lng?: number;
  maxSeats: number;
  rsvpCount: number;
  status: LiveSpotStatus;
  timing: LiveSpotTiming;
  expiresAtMs: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LiveSpotRsvpRecord {
  spotId: string;
  userId: string;
  displayName: string;
  status: LiveSpotRsvpStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LiveSpotUpdateRecord {
  id: string;
  spotId: string;
  authorId: string;
  authorName: string;
  isHost: boolean;
  message: string;
  createdAt?: Timestamp | null;
}

export interface CreateLiveSpotInput {
  hostId: string;
  hostName: string;
  hostIsLocalGuide: boolean;
  title: string;
  venue: string;
  destinationId: string;
  destinationName: string;
  area: string;
  category: LiveSpotCategory;
  spendTier?: SpendTier | "";
  billStyle: LiveSpotBillStyle;
  note: string;
  mapUrl?: string;
  lat?: number;
  lng?: number;
  maxSeats: number;
  timing: LiveSpotTiming;
  durationHours: 1 | 2 | 4;
}

export const SPOT_CATEGORIES: {
  id: LiveSpotCategory;
  label: string;
  shortLabel: string;
  isNightlife?: boolean;
}[] = [
  { id: "eat", label: "Eat Out", shortLabel: "Eat Out" },
  { id: "cafe", label: "Café", shortLabel: "Café" },
  { id: "bar", label: "Bar / Drinks", shortLabel: "Bar", isNightlife: true },
  { id: "club", label: "Club / Music", shortLabel: "Club", isNightlife: true },
  { id: "cowork", label: "Co-work", shortLabel: "Co-work" },
  { id: "activity", label: "Activity", shortLabel: "Activity" },
];

export const BILL_STYLE_LABELS: Record<LiveSpotBillStyle, string> = {
  order_your_own: "Order your own",
  split_table: "Split table / bill",
  free_meetup: "Free hangout",
};

export const DURATION_OPTIONS: { hours: 1 | 2 | 4; label: string }[] = [
  { hours: 1, label: "1 hour" },
  { hours: 2, label: "2 hours" },
  { hours: 4, label: "4 hours" },
];

export function generateSpotToken(): string {
  const bytes = new Uint8Array(20); // 160-bit unguessable token (40 hex chars)
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    crypto.getRandomValues(bytes);
  } else {
    throw new Error("Secure random generator is unavailable in this browser.");
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function isValidSpotToken(token: string): boolean {
  return /^[a-f0-9]{32,64}$/.test(token);
}

export function getSpotShareUrl(spotId: string): string {
  if (typeof window === "undefined") return `/spot/${spotId}`;
  return `${window.location.origin}/spot/${spotId}`;
}

export function getCategoryMeta(category: LiveSpotCategory) {
  return (
    SPOT_CATEGORIES.find((c) => c.id === category) ?? SPOT_CATEGORIES[0]
  );
}

export function isSpotExpired(spot: Pick<LiveSpotRecord, "status" | "expiresAtMs">, nowMs = Date.now()): boolean {
  return spot.status !== "open" || spot.expiresAtMs <= nowMs;
}

export function formatTimeLeft(expiresAtMs: number, nowMs = Date.now()): string {
  const diffMs = expiresAtMs - nowMs;
  if (diffMs <= 0) return "Ended";
  const mins = Math.ceil(diffMs / 60000);
  if (mins < 60) return `${mins}m left`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs}h left` : `${hrs}h ${rem}m left`;
}

export function formatSpotRelativeTime(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toMillis !== "function") return "Just now";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts.toMillis()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ago`;
}

function clamp(value: string | undefined, max: number): string {
  return (value ?? "").trim().slice(0, max);
}

function sanitizeHttpsUrl(raw?: string): string | undefined {
  const trimmed = (raw ?? "").trim().slice(0, 300);
  if (!trimmed) return undefined;
  if (!/^https:\/\/\S+$/i.test(trimmed)) return undefined;
  return trimmed;
}

function sanitizeUpdateId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return `upd_${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

export function buildGoogleMapsUrl(spot: Pick<LiveSpotRecord, "mapUrl" | "lat" | "lng" | "venue" | "area" | "destinationName">): string {
  if (spot.mapUrl && /^https:\/\//i.test(spot.mapUrl)) return spot.mapUrl;
  if (typeof spot.lat === "number" && typeof spot.lng === "number") {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spot.lat},${spot.lng}`)}`;
  }
  const q = [spot.venue, spot.area, spot.destinationName].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function canViewExactSpotVenue(
  spot: Pick<LiveSpotRecord, "hostId">,
  currentUserId: string | null | undefined,
  hasRsvp: boolean,
  isAdmin = false
): boolean {
  if (isAdmin) return true;
  if (!currentUserId) return false;
  return spot.hostId === currentUserId || hasRsvp;
}

export function getPublicAreaLabel(
  spot: Pick<LiveSpotRecord, "area" | "destinationName">
): string {
  const area = spot.area?.trim();
  if (area) return `${area}, ${spot.destinationName}`;
  return spot.destinationName;
}

export async function checkUserSpotRsvp(
  spotId: string,
  userId: string
): Promise<boolean> {
  if (!db || !isValidSpotToken(spotId) || !userId) return false;
  const path = `live_spots/${spotId}/rsvps/${userId}`;
  try {
    const snap = await getDoc(doc(db, "live_spots", spotId, "rsvps", userId));
    return snap.exists();
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, path);
    } catch {
      return false;
    }
  }
}

export function subscribeOpenLiveSpots(
  onChange: (spots: LiveSpotRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onChange([]);
    return () => {};
  }
  const path = "live_spots";
  const q = query(
    collection(db, path),
    where("status", "==", "open"),
    limit(40)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: LiveSpotRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as LiveSpotRecord;
        list.push({ ...data, id: docSnap.id });
      });
      list.sort((a, b) => {
        if (a.timing !== b.timing) return a.timing === "now" ? -1 : 1;
        return a.expiresAtMs - b.expiresAtMs;
      });
      onChange(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(error)));
      }
    }
  );
}

export function subscribeLiveSpotByToken(
  token: string,
  onChange: (spot: LiveSpotRecord | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db || !isValidSpotToken(token)) {
    onChange(null);
    return () => {};
  }
  const path = `live_spots/${token}`;
  return onSnapshot(
    doc(db, "live_spots", token),
    (snap) => {
      if (!snap.exists()) {
        onChange(null);
        return;
      }
      onChange({ ...(snap.data() as LiveSpotRecord), id: snap.id });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(error)));
      }
    }
  );
}

export function subscribeSpotRsvps(
  spotId: string,
  onChange: (rsvps: LiveSpotRsvpRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db || !isValidSpotToken(spotId)) {
    onChange([]);
    return () => {};
  }
  const path = `live_spots/${spotId}/rsvps`;
  const q = query(collection(db, "live_spots", spotId, "rsvps"), limit(16));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: LiveSpotRsvpRecord[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as LiveSpotRsvpRecord);
      });
      list.sort((a, b) => {
        if (a.status !== b.status) return a.status === "here" ? -1 : 1;
        return a.displayName.localeCompare(b.displayName);
      });
      onChange(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(error)));
      }
    }
  );
}

export function subscribeSpotUpdates(
  spotId: string,
  onChange: (updates: LiveSpotUpdateRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db || !isValidSpotToken(spotId)) {
    onChange([]);
    return () => {};
  }
  const path = `live_spots/${spotId}/updates`;
  const q = query(collection(db, "live_spots", spotId, "updates"), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: LiveSpotUpdateRecord[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ ...(docSnap.data() as Omit<LiveSpotUpdateRecord, "id">), id: docSnap.id });
      });
      list.sort((a, b) => {
        const am = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : Date.now();
        const bm = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : Date.now();
        return bm - am;
      });
      onChange(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(error)));
      }
    }
  );
}

export async function createLiveSpot(input: CreateLiveSpotInput): Promise<string> {
  if (!db) throw new Error("Database is not initialized.");
  const spotId = generateSpotToken();
  const title = clamp(input.title, 90);
  const venue = clamp(input.venue, 100);
  const destinationId = input.destinationId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "philippines";
  const destinationName = clamp(input.destinationName, 80);
  const area = clamp(input.area, 100);
  const hostName = clamp(input.hostName, 60) || "Traveller";
  const note = clamp(input.note, 280);
  const maxSeats = Math.min(12, Math.max(2, Math.round(input.maxSeats)));
  const expiresAtMs = Date.now() + input.durationHours * 60 * 60 * 1000;
  const safeMapUrl = sanitizeHttpsUrl(input.mapUrl);

  if (title.length < 3) throw new Error("Please enter a short title (at least 3 characters).");
  if (venue.length < 2) throw new Error("Please enter a venue or place name.");

  const spotPayload: Record<string, unknown> = {
    id: spotId,
    hostId: input.hostId,
    hostName,
    hostIsLocalGuide: Boolean(input.hostIsLocalGuide),
    title,
    venue,
    destinationId,
    destinationName,
    area,
    category: input.category,
    billStyle: input.billStyle,
    note,
    maxSeats,
    rsvpCount: 1,
    status: "open",
    timing: input.timing,
    expiresAtMs,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.spendTier === "Budget-friendly" || input.spendTier === "Moderate" || input.spendTier === "Higher-end") {
    spotPayload.spendTier = input.spendTier;
  }
  if (safeMapUrl) {
    spotPayload.mapUrl = safeMapUrl;
  }
  if (
    typeof input.lat === "number" &&
    typeof input.lng === "number" &&
    input.lat >= -90 &&
    input.lat <= 90 &&
    input.lng >= -180 &&
    input.lng <= 180
  ) {
    spotPayload.lat = Number(input.lat.toFixed(6));
    spotPayload.lng = Number(input.lng.toFixed(6));
  }

  const hostRsvpPayload = {
    spotId,
    userId: input.hostId,
    displayName: hostName,
    status: input.timing === "now" ? "here" : "going",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const path = `live_spots/${spotId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "live_spots", spotId), spotPayload);
    batch.set(doc(db, "live_spots", spotId, "rsvps", input.hostId), hostRsvpPayload);
    await batch.commit();
    return spotId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinLiveSpot(
  spot: LiveSpotRecord,
  userId: string,
  displayName: string,
  status: LiveSpotRsvpStatus = "going"
): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  if (spot.rsvpCount >= spot.maxSeats) {
    throw new Error("This spot is currently full.");
  }
  const safeName = clamp(displayName, 60) || "Traveller";
  const path = `live_spots/${spot.id}/rsvps/${userId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "live_spots", spot.id, "rsvps", userId), {
      spotId: spot.id,
      userId,
      displayName: safeName,
      status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, "live_spots", spot.id), {
      rsvpCount: spot.rsvpCount + 1,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateRsvpStatus(
  spotId: string,
  userId: string,
  displayName: string,
  status: LiveSpotRsvpStatus
): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const path = `live_spots/${spotId}/rsvps/${userId}`;
  try {
    await updateDoc(doc(db, "live_spots", spotId, "rsvps", userId), {
      displayName: clamp(displayName, 60) || "Traveller",
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function leaveLiveSpot(spot: LiveSpotRecord, userId: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  if (spot.hostId === userId) {
    throw new Error("As the host, close the spot when you wrap up.");
  }
  const path = `live_spots/${spot.id}/rsvps/${userId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, "live_spots", spot.id, "rsvps", userId));
    batch.update(doc(db, "live_spots", spot.id), {
      rsvpCount: Math.max(1, spot.rsvpCount - 1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function postSpotUpdate(
  spotId: string,
  authorId: string,
  authorName: string,
  isHost: boolean,
  message: string
): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const trimmed = clamp(message, 240);
  if (!trimmed) return;
  const updateId = sanitizeUpdateId();
  const path = `live_spots/${spotId}/updates/${updateId}`;
  try {
    await setDoc(doc(db, "live_spots", spotId, "updates", updateId), {
      spotId,
      authorId,
      authorName: clamp(authorName, 60) || "Traveller",
      isHost: Boolean(isHost),
      message: trimmed,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function closeLiveSpot(spotId: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const path = `live_spots/${spotId}`;
  try {
    await updateDoc(doc(db, "live_spots", spotId), {
      status: "closed",
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLiveSpot(spotId: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const path = `live_spots/${spotId}`;
  try {
    await deleteDoc(doc(db, "live_spots", spotId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
