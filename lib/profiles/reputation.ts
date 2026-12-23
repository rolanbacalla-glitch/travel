import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";

export type VouchContextType = "live_spot" | "crew_trip" | "hangout";

export interface PeerVouchRecord {
  id: string;
  fromUserId: string;
  fromName: string;
  toUserId: string;
  contextType: VouchContextType;
  note?: string;
  showedUp: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface MemberReputation {
  userId: string;
  hostedSpots: number;
  hostedTrips: number;
  hostedTotal: number;
  vouchCount: number;
  showUpCount: number;
  vouches: PeerVouchRecord[];
}

export const VOUCH_CONTEXT_LABELS: Record<VouchContextType, string> = {
  live_spot: "Live Spot",
  crew_trip: "Crew Trip",
  hangout: "Hangout",
};

export function getPeerVouchId(fromUserId: string, toUserId: string): string {
  return `${fromUserId}__${toUserId}`;
}

export function subscribePeerVouches(
  onData: (rows: PeerVouchRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }

  // Matches firestore.rules allow list constraint (`resource.data.showedUp is bool`)
  const q = query(
    collection(db, "peer_vouches"),
    where("showedUp", "in", [true, false]),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      const rows: PeerVouchRecord[] = snap.docs.map((d) => ({
        ...(d.data() as PeerVouchRecord),
        id: d.id,
      }));
      onData(rows);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function submitPeerVouch(input: {
  fromUserId: string;
  fromName: string;
  toUserId: string;
  contextType: VouchContextType;
  note?: string;
  showedUp: boolean;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  if (!input.fromUserId || !input.toUserId || input.fromUserId === input.toUserId) {
    throw new Error("You cannot vouch for your own profile.");
  }

  const vouchId = getPeerVouchId(input.fromUserId, input.toUserId);
  const ref = doc(db, "peer_vouches", vouchId);
  const safeName = (input.fromName || "Traveller").trim().slice(0, 60) || "Traveller";
  const trimmedNote = (input.note || "").trim().slice(0, 180);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        fromName: safeName,
        contextType: input.contextType,
        showedUp: Boolean(input.showedUp),
        note: trimmedNote,
        updatedAt: serverTimestamp(),
      });
    } else {
      const payload: Record<string, unknown> = {
        id: vouchId,
        fromUserId: input.fromUserId,
        fromName: safeName,
        toUserId: input.toUserId,
        contextType: input.contextType,
        showedUp: Boolean(input.showedUp),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (trimmedNote) {
        payload.note = trimmedNote;
      }
      await setDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `peer_vouches/${vouchId}`);
  }
}

export async function removePeerVouch(fromUserId: string, toUserId: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const vouchId = getPeerVouchId(fromUserId, toUserId);
  try {
    await deleteDoc(doc(db, "peer_vouches", vouchId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `peer_vouches/${vouchId}`);
  }
}

export function buildReputationMap(input: {
  vouches?: PeerVouchRecord[];
  spotHostIds?: string[];
  tripHostIds?: string[];
}): Record<string, MemberReputation> {
  const map: Record<string, MemberReputation> = {};

  const ensure = (userId: string): MemberReputation => {
    if (!map[userId]) {
      map[userId] = {
        userId,
        hostedSpots: 0,
        hostedTrips: 0,
        hostedTotal: 0,
        vouchCount: 0,
        showUpCount: 0,
        vouches: [],
      };
    }
    return map[userId];
  };

  for (const hostId of input.spotHostIds ?? []) {
    if (!hostId) continue;
    const entry = ensure(hostId);
    entry.hostedSpots += 1;
    entry.hostedTotal += 1;
  }

  for (const hostId of input.tripHostIds ?? []) {
    if (!hostId) continue;
    const entry = ensure(hostId);
    entry.hostedTrips += 1;
    entry.hostedTotal += 1;
  }

  for (const vouch of input.vouches ?? []) {
    if (!vouch.toUserId) continue;
    const entry = ensure(vouch.toUserId);
    entry.vouchCount += 1;
    if (vouch.showedUp) {
      entry.showUpCount += 1;
    }
    entry.vouches.push(vouch);
  }

  return map;
}

export function getEmptyReputation(userId: string): MemberReputation {
  return {
    userId,
    hostedSpots: 0,
    hostedTrips: 0,
    hostedTotal: 0,
    vouchCount: 0,
    showUpCount: 0,
    vouches: [],
  };
}
