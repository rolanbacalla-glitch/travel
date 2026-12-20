import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  setDoc,
  deleteDoc,
  updateDoc,
  writeBatch,
  serverTimestamp,
  type FieldValue,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";

export type ModerationTargetType = "user" | "live_spot";

export type ReportCategory =
  | "harassment"
  | "unsafe_behavior"
  | "spam_scam"
  | "impersonation"
  | "venue_safety"
  | "other";

export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

export type ReportActionTaken =
  | "none"
  | "warned"
  | "spot_closed"
  | "account_suspended";

export interface BlockedTargetRecord {
  ownerId: string;
  targetId: string;
  targetType: ModerationTargetType;
  targetName: string;
  reason?: string;
  createdAt?: Timestamp | null;
}

export interface SafetyReportRecord {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: ModerationTargetType;
  targetId: string;
  targetName: string;
  contextLabel?: string;
  category: ReportCategory;
  details: string;
  alsoBlocked: boolean;
  status: ReportStatus;
  reviewerNotes?: string;
  actionTaken?: ReportActionTaken;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export const REPORT_CATEGORIES: {
  id: ReportCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "unsafe_behavior",
    label: "Unsafe behavior",
    description: "Made you or others feel physically unsafe",
  },
  {
    id: "harassment",
    label: "Harassment or unwelcome contact",
    description: "Bullying, threats, or repeated unwanted messages",
  },
  {
    id: "spam_scam",
    label: "Scam, spam, or solicitation",
    description: "Suspicious links, payment requests, or promotion",
  },
  {
    id: "impersonation",
    label: "Fake profile or impersonation",
    description: "Misleading identity, photos, or local guide claim",
  },
  {
    id: "venue_safety",
    label: "Venue / meetup safety concern",
    description: "Misleading venue details or unsafe meetup conditions",
  },
  {
    id: "other",
    label: "Other concern",
    description: "Something else our safety team should review",
  },
];

export const REPORT_CATEGORY_LABELS: Record<ReportCategory, string> = {
  harassment: "Harassment",
  unsafe_behavior: "Unsafe behavior",
  spam_scam: "Scam / spam",
  impersonation: "Impersonation",
  venue_safety: "Venue safety",
  other: "Other",
};

export const REPORT_ACTION_LABELS: Record<ReportActionTaken, string> = {
  none: "No enforcement needed",
  warned: "Warning noted",
  spot_closed: "Live Spot closed",
  account_suspended: "Account suspended",
};

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
}

function clamp(raw: string | undefined, max: number): string {
  return (raw ?? "").trim().slice(0, max);
}

function generateReportId(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
    return `rpt_${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
  }
  return `rpt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function isValidModerationId(id: string): boolean {
  return SAFE_ID_RE.test(id);
}

export function subscribeBlockedTargets(
  ownerId: string,
  onChange: (items: BlockedTargetRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db || !isValidModerationId(ownerId)) {
    onChange([]);
    return () => {};
  }
  const path = `users/${ownerId}/blocked_users`;
  const q = query(collection(db, "users", ownerId, "blocked_users"), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: BlockedTargetRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as BlockedTargetRecord;
        list.push({ ...data, targetId: docSnap.id });
      });
      list.sort((a, b) => {
        const am = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : 0;
        const bm = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : 0;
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

export async function blockTarget(input: {
  ownerId: string;
  targetId: string;
  targetType: ModerationTargetType;
  targetName: string;
  reason?: string;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const ownerId = sanitizeId(input.ownerId);
  const targetId = sanitizeId(input.targetId);
  if (!ownerId || !targetId) throw new Error("Invalid block target.");
  if (ownerId === targetId) throw new Error("You cannot block yourself.");

  const payload: Record<string, unknown> = {
    ownerId,
    targetId,
    targetType: input.targetType,
    targetName: clamp(input.targetName, 100) || "Unknown",
    createdAt: serverTimestamp(),
  };
  const reason = clamp(input.reason, 300);
  if (reason) payload.reason = reason;

  const path = `users/${ownerId}/blocked_users/${targetId}`;
  try {
    await setDoc(doc(db, "users", ownerId, "blocked_users", targetId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function unblockTarget(ownerId: string, targetId: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const safeOwner = sanitizeId(ownerId);
  const safeTarget = sanitizeId(targetId);
  if (!safeOwner || !safeTarget) return;

  const path = `users/${safeOwner}/blocked_users/${safeTarget}`;
  try {
    await deleteDoc(doc(db, "users", safeOwner, "blocked_users", safeTarget));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitSafetyReportAndOptionalBlock(input: {
  reporterId: string;
  reporterName: string;
  targetType: ModerationTargetType;
  targetId: string;
  targetName: string;
  contextLabel?: string;
  category: ReportCategory;
  details: string;
  alsoBlock: boolean;
}): Promise<string> {
  if (!db) throw new Error("Database is not initialized.");
  const reporterId = sanitizeId(input.reporterId);
  const targetId = sanitizeId(input.targetId);
  if (!reporterId || !targetId) throw new Error("Invalid report target.");
  if (reporterId === targetId) throw new Error("You cannot report yourself.");

  const reportId = generateReportId();
  const targetName = clamp(input.targetName, 100) || "Unknown";
  const reporterName = clamp(input.reporterName, 60) || "Traveller";
  const details = clamp(input.details, 1000);
  const contextLabel = clamp(input.contextLabel, 120);

  const reportPayload: Record<string, unknown> = {
    id: reportId,
    reporterId,
    reporterName,
    targetType: input.targetType,
    targetId,
    targetName,
    category: input.category,
    details,
    alsoBlocked: Boolean(input.alsoBlock),
    status: "open",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (contextLabel) reportPayload.contextLabel = contextLabel;

  const path = `safety_reports/${reportId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "safety_reports", reportId), reportPayload);
    if (input.alsoBlock) {
      const blockPayload: Record<string, unknown> = {
        ownerId: reporterId,
        targetId,
        targetType: input.targetType,
        targetName,
        reason: REPORT_CATEGORY_LABELS[input.category],
        createdAt: serverTimestamp(),
      };
      batch.set(doc(db, "users", reporterId, "blocked_users", targetId), blockPayload);
    }
    await batch.commit();
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeSafetyReportsAdmin(
  onChange: (reports: SafetyReportRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onChange([]);
    return () => {};
  }
  const path = "safety_reports";
  const q = query(collection(db, path), limit(120));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: SafetyReportRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as SafetyReportRecord;
        list.push({ ...data, id: docSnap.id });
      });
      list.sort((a, b) => {
        const rank: Record<ReportStatus, number> = {
          open: 0,
          reviewing: 1,
          resolved: 2,
          dismissed: 3,
        };
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        const am = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : 0;
        const bm = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : 0;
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

export async function updateSafetyReportDecision(input: {
  reportId: string;
  status: ReportStatus;
  reviewerNotes?: string;
  actionTaken?: ReportActionTaken;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const path = `safety_reports/${input.reportId}`;
  const updates: Record<string, FieldValue | string> = {
    status: input.status,
    updatedAt: serverTimestamp(),
  };
  const notes = clamp(input.reviewerNotes, 600);
  if (notes) updates.reviewerNotes = notes;
  if (input.actionTaken) updates.actionTaken = input.actionTaken;

  try {
    await updateDoc(doc(db, "safety_reports", input.reportId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function closeReportedLiveSpot(input: {
  reportId: string;
  spotId: string;
  reviewerNotes?: string;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const path = `safety_reports/${input.reportId}`;
  const notes = clamp(input.reviewerNotes, 600) || "Live spot closed following safety review.";
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, "live_spots", input.spotId), {
      status: "closed",
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, "safety_reports", input.reportId), {
      status: "resolved",
      actionTaken: "spot_closed",
      reviewerNotes: notes,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function suspendReportedUser(input: {
  reportId: string;
  userId: string;
  adminUserId: string;
  reviewerNotes?: string;
}): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  if (input.userId === input.adminUserId) {
    throw new Error("You cannot suspend your own administrator account.");
  }
  const path = `users/${input.userId}`;
  const notes = clamp(input.reviewerNotes, 600) || "Account suspended following safety review.";
  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, "users", input.userId),
      { status: "banned" },
      { merge: true }
    );
    batch.update(doc(db, "safety_reports", input.reportId), {
      status: "resolved",
      actionTaken: "account_suspended",
      reviewerNotes: notes,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function isSamplePreviewKinId(id: string): boolean {
  return id.startsWith("kin-") || id.startsWith("sample-");
}
