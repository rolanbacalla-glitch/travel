import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  type DocumentData,
  type Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";
import type { SOSLocationFix } from "@/lib/stores/useMessages";
import { EmergencyContact, loadVaultSnapshot } from "@/lib/safety/deviceSafety";

export const ACTIVE_BEACON_KEY = "travelkin-active-beacon-v1";

export type SafetyCheckinType = "sos" | "quiet_share" | "safe_checkin" | "arrival_timer";
export type SafetyCheckinStatus = "active" | "resolved" | "cancelled" | "overdue";
export type SosBeaconStatus = "active" | "quiet_share" | "arrival_timer" | "overdue" | "resolved";

export interface SafetyCheckinRecord {
  id: string;
  ownerId: string;
  type: SafetyCheckinType;
  status: SafetyCheckinStatus;
  note: string;
  lat?: number;
  lng?: number;
  accuracy?: number;
  expectedAt?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SosBeaconRecord {
  token: string;
  ownerId: string;
  displayName: string;
  status: SosBeaconStatus;
  note: string;
  destination?: string;
  stayHint?: string;
  lat?: number;
  lng?: number;
  accuracy?: number;
  expectedAt?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ActiveBeaconCache {
  token: string;
  status: SosBeaconStatus;
  checkinId?: string;
  startedAt: string;
}

export function generateBeaconToken(): string {
  const bytes = new Uint8Array(20); // 160-bit unguessable token (40 hex chars)
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    throw new Error("Secure random generator is unavailable in this browser.");
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function isValidBeaconTokenClient(token: string): boolean {
  return /^[a-f0-9]{32,64}$/.test(token);
}

export function getBeaconShareUrl(token: string): string {
  if (typeof window === "undefined") return `/sos/${token}`;
  return `${window.location.origin}/sos/${token}`;
}

export function loadActiveBeaconCache(): ActiveBeaconCache | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ACTIVE_BEACON_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveBeaconCache;
    if (parsed && isValidBeaconTokenClient(parsed.token)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveActiveBeaconCache(cache: ActiveBeaconCache | null): void {
  if (typeof window === "undefined") return;
  try {
    if (cache) {
      localStorage.setItem(ACTIVE_BEACON_KEY, JSON.stringify(cache));
    } else {
      localStorage.removeItem(ACTIVE_BEACON_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function clampString(value: string | undefined, max: number): string {
  return (value ?? "").trim().slice(0, max);
}

function sanitizePhoneForCloud(phone: string): string {
  return phone.replace(/[^0-9+()\-\s]/g, "").trim().slice(0, 32);
}

function buildCoordFields(location?: SOSLocationFix | null): {
  lat?: number;
  lng?: number;
  accuracy?: number;
} {
  if (!location) return {};
  if (
    typeof location.lat !== "number" ||
    typeof location.lng !== "number" ||
    Number.isNaN(location.lat) ||
    Number.isNaN(location.lng)
  ) {
    return {};
  }
  const lat = Math.max(-90, Math.min(90, location.lat));
  const lng = Math.max(-180, Math.min(180, location.lng));
  const accuracy = Math.max(0, Math.min(100000, Math.round(location.accuracy || 0)));
  return { lat, lng, accuracy };
}

export async function loadCloudContacts(uid: string): Promise<EmergencyContact[]> {
  if (!db || !uid) return [];
  const path = `users/${uid}/emergency_contacts`;
  try {
    const q = query(collection(db, path), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ""),
        phone: String(data.phone || ""),
        relationship: String(data.relationship || "Contact"),
        isPrimary: Boolean(data.isPrimary),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCloudContact(uid: string, contact: EmergencyContact): Promise<void> {
  if (!db || !uid) return;
  const contactId = contact.id.replace(/[^a-zA-Z0-9_\-]/g, "").slice(0, 128) || `ec-${Date.now()}`;
  const path = `users/${uid}/emergency_contacts/${contactId}`;
  const payload = {
    ownerId: uid,
    name: clampString(contact.name, 80) || "Contact",
    phone: sanitizePhoneForCloud(contact.phone),
    relationship: clampString(contact.relationship, 40) || "Contact",
    isPrimary: Boolean(contact.isPrimary),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "users", uid, "emergency_contacts", contactId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCloudContact(uid: string, contactId: string): Promise<void> {
  if (!db || !uid || !contactId) return;
  const path = `users/${uid}/emergency_contacts/${contactId}`;
  try {
    await deleteDoc(doc(db, "users", uid, "emergency_contacts", contactId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function logSafetyCheckin(
  uid: string,
  params: {
    type: SafetyCheckinType;
    status: SafetyCheckinStatus;
    note: string;
    location?: SOSLocationFix | null;
    expectedAt?: string;
  }
): Promise<string> {
  const checkinId = `chk-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  if (!db || !uid) return checkinId;
  const path = `users/${uid}/safety_checkins/${checkinId}`;
  const coords = buildCoordFields(params.location);
  const payload: Record<string, unknown> = {
    ownerId: uid,
    type: params.type,
    status: params.status,
    note: clampString(params.note, 200),
    ...coords,
    ...(params.expectedAt ? { expectedAt: clampString(params.expectedAt, 40) } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "users", uid, "safety_checkins", checkinId), payload);
    return checkinId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateSafetyCheckin(
  uid: string,
  checkinId: string,
  patch: {
    status?: SafetyCheckinStatus;
    note?: string;
    location?: SOSLocationFix | null;
    expectedAt?: string;
  }
): Promise<void> {
  if (!db || !uid || !checkinId) return;
  const path = `users/${uid}/safety_checkins/${checkinId}`;
  const coords = buildCoordFields(patch.location);
  const payload: DocumentData = {
    ...(patch.status ? { status: patch.status } : {}),
    ...(patch.note !== undefined ? { note: clampString(patch.note, 200) } : {}),
    ...coords,
    ...(patch.expectedAt ? { expectedAt: clampString(patch.expectedAt, 40) } : {}),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, "users", uid, "safety_checkins", checkinId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function loadRecentSafetyCheckins(uid: string): Promise<SafetyCheckinRecord[]> {
  if (!db || !uid) return [];
  const path = `users/${uid}/safety_checkins`;
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SafetyCheckinRecord, "id">),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createSosBeacon(params: {
  uid: string;
  displayName: string;
  status: "active" | "quiet_share" | "arrival_timer";
  note: string;
  destination?: string;
  location?: SOSLocationFix | null;
  expectedAt?: string;
}): Promise<string> {
  const token = generateBeaconToken();
  const path = `sos_beacons/${token}`;
  const vault = loadVaultSnapshot();
  // Only share high-level stay name (never phone, passport, insurance, or medical secrets)
  const stayHint = clampString(vault.stayName || "", 160);
  const coords = buildCoordFields(params.location);
  const safeName = clampString(params.displayName.split(" ")[0] || "Traveller", 60) || "Traveller";

  const payload: Record<string, unknown> = {
    token,
    ownerId: params.uid,
    displayName: safeName,
    status: params.status,
    note: clampString(params.note, 280),
    ...(params.destination ? { destination: clampString(params.destination, 120) } : {}),
    ...(stayHint ? { stayHint } : {}),
    ...coords,
    ...(params.expectedAt ? { expectedAt: clampString(params.expectedAt, 40) } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, "sos_beacons", token), payload);
    return token;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateSosBeacon(
  token: string,
  patch: {
    status?: SosBeaconStatus;
    note?: string;
    destination?: string;
    location?: SOSLocationFix | null;
    expectedAt?: string;
  }
): Promise<void> {
  if (!db || !isValidBeaconTokenClient(token)) return;
  const path = `sos_beacons/${token}`;
  const coords = buildCoordFields(patch.location);
  const payload: DocumentData = {
    ...(patch.status ? { status: patch.status } : {}),
    ...(patch.note !== undefined ? { note: clampString(patch.note, 280) } : {}),
    ...(patch.destination ? { destination: clampString(patch.destination, 120) } : {}),
    ...coords,
    ...(patch.expectedAt ? { expectedAt: clampString(patch.expectedAt, 40) } : {}),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, "sos_beacons", token), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteSosBeacon(token: string): Promise<void> {
  if (!db || !isValidBeaconTokenClient(token)) return;
  const path = `sos_beacons/${token}`;
  try {
    await deleteDoc(doc(db, "sos_beacons", token));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
