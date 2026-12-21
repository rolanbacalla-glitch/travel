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
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";

export type VerificationDocType = "passport" | "uk_driving_licence" | "national_id";
export type VerificationStatus = "pending" | "needs_changes" | "approved" | "rejected";
export type VerificationProvider = "manual" | "stripe_identity";
export type ProviderSessionStatus =
  | "created"
  | "processing"
  | "requires_input"
  | "verified"
  | "canceled";

export interface VerificationRequestRecord {
  userId: string;
  displayName: string;
  phoneE164: string;
  docType: VerificationDocType;
  issuingCountry: string;
  note?: string;
  consentAccepted: boolean;
  provider?: VerificationProvider;
  providerSessionId?: string;
  providerStatus?: ProviderSessionStatus;
  status: VerificationStatus;
  reviewerNotes?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export async function submitVerificationRequest(input: {
  userId: string;
  displayName: string;
  phoneE164: string;
  docType: VerificationDocType;
  issuingCountry: string;
  note?: string;
  consentAccepted: boolean;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const ref = doc(db, "verification_requests", input.userId);
  const existing = await getDoc(ref);

  const cleanNote = input.note?.trim().slice(0, 400);
  const basePayload: Record<string, unknown> = {
    userId: input.userId,
    displayName: input.displayName.trim().slice(0, 80) || "Traveller",
    phoneE164: input.phoneE164.trim().slice(0, 32),
    docType: input.docType,
    issuingCountry: input.issuingCountry.trim().slice(0, 80),
    consentAccepted: input.consentAccepted,
    provider: "manual",
    status: "pending",
    updatedAt: serverTimestamp(),
  };
  if (cleanNote) {
    basePayload.note = cleanNote;
  }

  try {
    if (
      existing.exists() &&
      (existing.data()?.status === "needs_changes" || existing.data()?.status === "pending")
    ) {
      await setDoc(ref, basePayload, { merge: true });
    } else {
      await setDoc(ref, {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `verification_requests/${input.userId}`);
  }
}

export async function recordStripeVerificationSession(input: {
  userId: string;
  displayName: string;
  phoneE164?: string;
  docType?: VerificationDocType;
  issuingCountry?: string;
  sessionId: string;
  providerStatus: ProviderSessionStatus;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const ref = doc(db, "verification_requests", input.userId);
  const existing = await getDoc(ref);
  const existingData = existing.exists()
    ? (existing.data() as Partial<VerificationRequestRecord>)
    : null;

  const basePayload: Record<string, unknown> = {
    userId: input.userId,
    displayName: input.displayName.trim().slice(0, 80) || existingData?.displayName || "Traveller",
    phoneE164: (input.phoneE164 || existingData?.phoneE164 || "+4400000000").trim().slice(0, 32),
    docType: input.docType || existingData?.docType || "passport",
    issuingCountry: (input.issuingCountry || existingData?.issuingCountry || "International")
      .trim()
      .slice(0, 80),
    consentAccepted: true,
    provider: "stripe_identity",
    providerSessionId: input.sessionId.trim().slice(0, 128),
    providerStatus: input.providerStatus,
    status: "pending",
    updatedAt: serverTimestamp(),
  };

  try {
    if (existing.exists()) {
      await setDoc(ref, basePayload, { merge: true });
    } else {
      await setDoc(ref, {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `verification_requests/${input.userId}`);
  }
}

export function subscribeOwnVerificationRequest(
  userId: string,
  onData: (req: VerificationRequestRecord | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db || !userId) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, "verification_requests", userId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as VerificationRequestRecord);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeAllVerificationRequests(
  onData: (rows: VerificationRequestRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "verification_requests"),
    orderBy("updatedAt", "desc"),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as VerificationRequestRecord));
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function reviewVerificationRequest(input: {
  userId: string;
  displayName: string;
  status: VerificationStatus;
  reviewerNotes?: string;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");

  const batch = writeBatch(db);
  const reqRef = doc(db, "verification_requests", input.userId);
  const reqUpdate: Record<string, unknown> = {
    status: input.status,
    updatedAt: serverTimestamp(),
  };
  const notes = input.reviewerNotes?.trim().slice(0, 600);
  if (notes) {
    reqUpdate.reviewerNotes = notes;
  }
  batch.set(reqRef, reqUpdate, { merge: true });

  const isApproved = input.status === "approved";
  if (isApproved || input.status === "rejected") {
    const userRef = doc(db, "users", input.userId);
    batch.set(
      userRef,
      {
        isVerified: isApproved,
      },
      { merge: true }
    );

    const publicRef = doc(db, "public_profiles", input.userId);
    const existingPublic = await getDoc(publicRef);
    if (existingPublic.exists()) {
      batch.set(
        publicRef,
        {
          isVerified: isApproved,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      batch.set(publicRef, {
        userId: input.userId,
        displayName: input.displayName.trim().slice(0, 60) || "Traveller",
        isVerified: isApproved,
        isLocalGuide: false,
        updatedAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `verification_requests/${input.userId}`);
  }
}
