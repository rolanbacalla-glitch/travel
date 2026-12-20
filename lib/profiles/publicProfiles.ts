import {
  collection,
  doc,
  getDoc,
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

export interface PublicProfileRecord {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  hubId?: string;
  locationLabel?: string;
  vibe?: string;
  isVerified: boolean;
  isLocalGuide: boolean;
  updatedAt?: Timestamp | null;
}

export async function upsertOwnPublicProfile(input: {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  hubId?: string;
  locationLabel?: string;
  vibe?: string;
  isAdmin?: boolean;
}): Promise<void> {
  if (!db) return;
  const ref = doc(db, "public_profiles", input.userId);
  const existing = await getDoc(ref);

  const safeName = (input.displayName || "Traveller").trim().slice(0, 60) || "Traveller";
  const payload: Record<string, unknown> = {
    userId: input.userId,
    displayName: safeName,
    updatedAt: serverTimestamp(),
  };

  if (input.avatarUrl && input.avatarUrl.length <= 500) {
    payload.avatarUrl = input.avatarUrl;
  }
  if (input.hubId && input.hubId.length <= 64) {
    payload.hubId = input.hubId;
  }
  if (input.locationLabel && input.locationLabel.length <= 80) {
    payload.locationLabel = input.locationLabel;
  }
  if (input.vibe && input.vibe.length <= 80) {
    payload.vibe = input.vibe;
  }

  try {
    if (!existing.exists()) {
      payload.isVerified = Boolean(input.isAdmin);
      payload.isLocalGuide = Boolean(input.isAdmin);
      await setDoc(ref, payload);
    } else {
      const current = existing.data();
      payload.isVerified = input.isAdmin ? true : Boolean(current?.isVerified);
      payload.isLocalGuide = input.isAdmin ? true : Boolean(current?.isLocalGuide);
      await setDoc(ref, payload, { merge: true });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `public_profiles/${input.userId}`);
  }
}

export function subscribePublicProfiles(
  onData: (profiles: PublicProfileRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, "public_profiles"), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const rows: PublicProfileRecord[] = snap.docs.map((d) => ({
        ...(d.data() as PublicProfileRecord),
        userId: d.id,
      }));
      onData(rows);
    },
    (err) => {
      onError?.(err);
    }
  );
}
