import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";

export interface SafetyPinRecord {
  id: string;
  type: "safezone" | "report";
  lat: number;
  lng: number;
  name: string;
  desc: string;
  hubId?: string;
  safetyScore?: number;
  radius: number;
  updatedBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export function subscribeSafetyPins(
  onData: (rows: SafetyPinRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, "safety_pins"), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as SafetyPinRecord), id: d.id })));
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function createSafetyPin(input: {
  type: "safezone" | "report";
  lat: number;
  lng: number;
  name: string;
  desc: string;
  hubId?: string;
  safetyScore?: number;
  radius: number;
  updatedBy?: string;
}): Promise<string> {
  if (!db) throw new Error("Database is not initialized.");
  const ref = doc(collection(db, "safety_pins"));
  const pinId = ref.id;

  const payload: Record<string, unknown> = {
    id: pinId,
    type: input.type,
    lat: Number(input.lat),
    lng: Number(input.lng),
    name: input.name.trim().slice(0, 100),
    desc: input.desc.trim().slice(0, 400),
    radius: Math.min(5000, Math.max(50, Math.round(input.radius))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.hubId?.trim()) payload.hubId = input.hubId.trim().slice(0, 64);
  if (input.type === "safezone" && typeof input.safetyScore === "number") {
    payload.safetyScore = Math.min(10, Math.max(0, input.safetyScore));
  }
  if (input.updatedBy?.trim()) payload.updatedBy = input.updatedBy.trim().slice(0, 60);

  try {
    await setDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `safety_pins/${pinId}`);
  }
  return pinId;
}

export async function deleteSafetyPin(pinId: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  try {
    await deleteDoc(doc(db, "safety_pins", pinId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `safety_pins/${pinId}`);
  }
}
