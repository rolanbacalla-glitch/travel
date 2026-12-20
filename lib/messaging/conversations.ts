import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";

export interface ConversationRecord {
  id: string;
  participantIds: string[];
  participantNames: Record<string, string>;
  participantAvatars?: Record<string, string>;
  lastMessageText?: string;
  lastMessageSenderId?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ChatMessageRecord {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt?: Timestamp | null;
}

export function buildConversationId(uidA: string, uidB: string): string {
  const pair = [uidA, uidB].sort();
  return `${pair[0]}_${pair[1]}`.slice(0, 128);
}

export async function getOrCreateConversation(input: {
  myUid: string;
  myName: string;
  myAvatar?: string;
  otherUid: string;
  otherName: string;
  otherAvatar?: string;
}): Promise<string> {
  if (!db) throw new Error("Database is not initialized.");
  if (input.myUid === input.otherUid) {
    throw new Error("Cannot start a conversation with yourself.");
  }

  const convId = buildConversationId(input.myUid, input.otherUid);
  const convRef = doc(db, "conversations", convId);
  const existing = await getDoc(convRef);

  if (!existing.exists()) {
    const names: Record<string, string> = {
      [input.myUid]: input.myName.trim().slice(0, 60) || "Traveller",
      [input.otherUid]: input.otherName.trim().slice(0, 60) || "Traveller",
    };
    const avatars: Record<string, string> = {};
    if (input.myAvatar && input.myAvatar.length <= 500) {
      avatars[input.myUid] = input.myAvatar;
    }
    if (input.otherAvatar && input.otherAvatar.length <= 500) {
      avatars[input.otherUid] = input.otherAvatar;
    }

    try {
      await setDoc(convRef, {
        id: convId,
        participantIds: [input.myUid, input.otherUid].sort(),
        participantNames: names,
        participantAvatars: avatars,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `conversations/${convId}`);
    }
  }

  return convId;
}

export function subscribeUserConversations(
  userId: string,
  onData: (rows: ConversationRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db || !userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "conversations"),
    where("participantIds", "array-contains", userId),
    limit(40)
  );

  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs
        .map((d) => ({ ...(d.data() as ConversationRecord), id: d.id }))
        .sort((a, b) => {
          const tA = a.updatedAt?.toMillis?.() ?? 0;
          const tB = b.updatedAt?.toMillis?.() ?? 0;
          return tB - tA;
        });
      onData(rows);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeConversationMessages(
  convId: string,
  onData: (rows: ChatMessageRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db || !convId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "conversations", convId, "messages"),
    orderBy("createdAt", "asc"),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatMessageRecord, "id">),
        }))
      );
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function sendConversationMessage(input: {
  convId: string;
  senderId: string;
  senderName: string;
  text: string;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const cleanText = input.text.trim().slice(0, 1000);
  if (!cleanText) return;

  const msgRef = doc(collection(db, "conversations", input.convId, "messages"));
  const convRef = doc(db, "conversations", input.convId);

  const batch = writeBatch(db);
  batch.set(msgRef, {
    senderId: input.senderId,
    senderName: input.senderName.trim().slice(0, 60) || "Traveller",
    text: cleanText,
    createdAt: serverTimestamp(),
  });
  batch.set(
    convRef,
    {
      lastMessageText: cleanText.slice(0, 240),
      lastMessageSenderId: input.senderId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `conversations/${input.convId}/messages`);
  }
}
