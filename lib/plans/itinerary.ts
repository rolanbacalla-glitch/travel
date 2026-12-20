import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type FieldValue,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";

export interface TripPlanRecord {
  id: string;
  title: string;
  location: string;
  meetingPoint?: string;
  duration?: string;
  description?: string;
  notes?: string;
  hub: string;
  time: string;
  category: "food" | "activity" | "nature" | "photos";
  splitCost?: string;
  createdById: string;
  suggestedBy: string;
  votes: number;
  isDone: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export function subscribeTripPlanItems(
  onData: (rows: TripPlanRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "trip_plans"),
    orderBy("createdAt", "desc"),
    limit(50)
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as TripPlanRecord), id: d.id })));
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function createTripPlanItem(input: {
  title: string;
  location: string;
  meetingPoint?: string;
  duration?: string;
  description?: string;
  notes?: string;
  hub: string;
  time: string;
  category: "food" | "activity" | "nature" | "photos";
  splitCost?: string;
  createdById: string;
  suggestedBy: string;
}): Promise<string> {
  if (!db) throw new Error("Database is not initialized.");
  const ref = doc(collection(db, "trip_plans"));
  const itemId = ref.id;

  const payload: Record<string, unknown> = {
    id: itemId,
    title: input.title.trim().slice(0, 100),
    location: input.location.trim().slice(0, 100),
    hub: input.hub.trim().slice(0, 64) || "Siargao",
    time: input.time.trim().slice(0, 30),
    category: input.category,
    createdById: input.createdById,
    suggestedBy: input.suggestedBy.trim().slice(0, 60) || "Traveller",
    votes: 1,
    isDone: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.meetingPoint?.trim()) payload.meetingPoint = input.meetingPoint.trim().slice(0, 140);
  if (input.duration?.trim()) payload.duration = input.duration.trim().slice(0, 40);
  if (input.description?.trim()) payload.description = input.description.trim().slice(0, 600);
  if (input.notes?.trim()) payload.notes = input.notes.trim().slice(0, 300);
  if (input.splitCost?.trim()) payload.splitCost = input.splitCost.trim().slice(0, 60);

  const batch = writeBatch(db);
  batch.set(ref, payload);
  batch.set(doc(db, "trip_plans", itemId, "votes", input.createdById), {
    userId: input.createdById,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `trip_plans/${itemId}`);
  }
  return itemId;
}

export async function updateTripPlanItem(
  itemId: string,
  updates: Partial<Pick<TripPlanRecord, "title" | "location" | "meetingPoint" | "duration" | "description" | "notes" | "hub" | "time" | "category" | "splitCost" | "isDone">>
): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const payload: Record<string, FieldValue | string | boolean> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.title !== undefined) payload.title = updates.title.trim().slice(0, 100);
  if (updates.location !== undefined) payload.location = updates.location.trim().slice(0, 100);
  if (updates.meetingPoint !== undefined) payload.meetingPoint = updates.meetingPoint.trim().slice(0, 140);
  if (updates.duration !== undefined) payload.duration = updates.duration.trim().slice(0, 40);
  if (updates.description !== undefined) payload.description = updates.description.trim().slice(0, 600);
  if (updates.notes !== undefined) payload.notes = updates.notes.trim().slice(0, 300);
  if (updates.hub !== undefined) payload.hub = updates.hub.trim().slice(0, 64);
  if (updates.time !== undefined) payload.time = updates.time.trim().slice(0, 30);
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.splitCost !== undefined) payload.splitCost = updates.splitCost.trim().slice(0, 60);
  if (updates.isDone !== undefined) payload.isDone = updates.isDone;

  try {
    await updateDoc(doc(db, "trip_plans", itemId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `trip_plans/${itemId}`);
  }
}

export async function toggleTripPlanVote(itemId: string, userId: string): Promise<boolean> {
  if (!db) throw new Error("Database is not initialized.");
  const itemRef = doc(db, "trip_plans", itemId);
  const voteRef = doc(db, "trip_plans", itemId, "votes", userId);

  const [itemSnap, voteSnap] = await Promise.all([getDoc(itemRef), getDoc(voteRef)]);
  if (!itemSnap.exists()) return false;

  const currentVotes = Number(itemSnap.data()?.votes ?? 0);
  const batch = writeBatch(db);
  if (voteSnap.exists()) {
    batch.delete(voteRef);
    batch.update(itemRef, {
      votes: Math.max(0, currentVotes - 1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return false;
  } else {
    batch.set(voteRef, { userId, createdAt: serverTimestamp() });
    batch.update(itemRef, {
      votes: currentVotes + 1,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return true;
  }
}

export async function deleteTripPlanItem(itemId: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  try {
    await deleteDoc(doc(db, "trip_plans", itemId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `trip_plans/${itemId}`);
  }
}
