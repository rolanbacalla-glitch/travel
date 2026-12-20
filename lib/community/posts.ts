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
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";

export interface CommunityPostRecord {
  id: string;
  type: "ping" | "drop" | "intel";
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorVibe?: string;
  content: string;
  location: string;
  hubId?: string;
  tags?: string[];
  splitCost?: string;
  seatsFilled?: number;
  seatsTotal?: number;
  likeCount: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export function subscribeCommunityPosts(
  onData: (rows: CommunityPostRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "community_posts"),
    orderBy("createdAt", "desc"),
    limit(40)
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as CommunityPostRecord), id: d.id })));
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function createCommunityPost(input: {
  type: "ping" | "drop" | "intel";
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorVibe?: string;
  content: string;
  location: string;
  hubId?: string;
  tags?: string[];
  splitCost?: string;
  seatsTotal?: number;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const postRef = doc(collection(db, "community_posts"));
  const postId = postRef.id;

  const payload: Record<string, unknown> = {
    id: postId,
    type: input.type,
    authorId: input.authorId,
    authorName: input.authorName.trim().slice(0, 60) || "Traveller",
    content: input.content.trim().slice(0, 600),
    location: input.location.trim().slice(0, 100) || "General Luna, Siargao",
    likeCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.authorAvatar && input.authorAvatar.length <= 500) {
    payload.authorAvatar = input.authorAvatar;
  }
  if (input.authorVibe && input.authorVibe.length <= 60) {
    payload.authorVibe = input.authorVibe;
  }
  if (input.hubId && input.hubId.length <= 64) {
    payload.hubId = input.hubId;
  }
  if (input.tags && input.tags.length > 0) {
    payload.tags = input.tags.slice(0, 6);
  }

  const batch = writeBatch(db);
  if (input.type === "drop") {
    const seatsTotal = Math.min(12, Math.max(2, Math.round(input.seatsTotal || 4)));
    payload.splitCost = (input.splitCost || "Cost split").trim().slice(0, 60);
    payload.seatsTotal = seatsTotal;
    payload.seatsFilled = 1;
    batch.set(doc(db, "community_posts", postId, "joins", input.authorId), {
      userId: input.authorId,
      displayName: input.authorName.trim().slice(0, 60) || "Traveller",
      createdAt: serverTimestamp(),
    });
  }

  batch.set(postRef, payload);

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `community_posts/${postId}`);
  }
}

export async function togglePostLike(postId: string, userId: string): Promise<boolean> {
  if (!db) throw new Error("Database is not initialized.");
  const postRef = doc(db, "community_posts", postId);
  const likeRef = doc(db, "community_posts", postId, "likes", userId);

  const [postSnap, likeSnap] = await Promise.all([getDoc(postRef), getDoc(likeRef)]);
  if (!postSnap.exists()) return false;

  const currentCount = Number(postSnap.data()?.likeCount ?? 0);
  const batch = writeBatch(db);

  if (likeSnap.exists()) {
    batch.delete(likeRef);
    batch.update(postRef, {
      likeCount: Math.max(0, currentCount - 1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return false;
  } else {
    batch.set(likeRef, { userId, createdAt: serverTimestamp() });
    batch.update(postRef, {
      likeCount: currentCount + 1,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return true;
  }
}

export async function toggleTripSeatJoin(
  postId: string,
  userId: string,
  displayName: string
): Promise<boolean> {
  if (!db) throw new Error("Database is not initialized.");
  const postRef = doc(db, "community_posts", postId);
  const joinRef = doc(db, "community_posts", postId, "joins", userId);

  const [postSnap, joinSnap] = await Promise.all([getDoc(postRef), getDoc(joinRef)]);
  if (!postSnap.exists()) return false;

  const data = postSnap.data();
  const filled = Number(data?.seatsFilled ?? 1);
  const total = Number(data?.seatsTotal ?? 6);
  const isAuthor = data?.authorId === userId;

  const batch = writeBatch(db);
  if (joinSnap.exists()) {
    if (isAuthor) return true;
    batch.delete(joinRef);
    batch.update(postRef, {
      seatsFilled: Math.max(1, filled - 1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return false;
  }

  if (filled >= total) {
    throw new Error("All seats on this shared trip are already filled.");
  }

  batch.set(joinRef, {
    userId,
    displayName: displayName.trim().slice(0, 60) || "Traveller",
    createdAt: serverTimestamp(),
  });
  batch.update(postRef, {
    seatsFilled: filled + 1,
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
  return true;
}

export async function deleteCommunityPost(postId: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  try {
    await deleteDoc(doc(db, "community_posts", postId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `community_posts/${postId}`);
  }
}
