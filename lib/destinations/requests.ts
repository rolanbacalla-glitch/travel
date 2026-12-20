import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
  limit,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";
import type { SpendTier } from "@/lib/data/destinationGuides";
import type { LiveSpotRecord } from "@/lib/live/liveSpots";

export type DestinationCategoryTag = "islands" | "mountains" | "jungles" | "cities";
export type DestinationRequestStatus = "pending" | "approved" | "dismissed";

export interface DestinationDraft {
  title: string;
  region: string;
  tag: DestinationCategoryTag;
  vibe: string;
  tagline: string;
  description: string;
  idealStay: string;
  bestMonths: string;
  entryHub: string;
  pace: string;
  spendTier: SpendTier;
  landmarks: { name: string; area: string; tip: string }[];
  activities: {
    title: string;
    format: "Great Solo" | "Better with a Crew";
    summary: string;
  }[];
  whereToStay: { name: string; vibe: string; summary: string }[];
  localFood: { dish: string; note: string }[];
  nearestHubIds?: string[];
  logistics: {
    gettingThere: string;
    gettingAround: string;
    connectivity: string;
    cashAndAtms: string;
    safetyNote: string;
  };
}

export interface DestinationRequestRecord {
  id: string;
  query: string;
  title: string;
  slug: string;
  region: string;
  tag: DestinationCategoryTag;
  spendTier?: SpendTier;
  tagline: string;
  description: string;
  idealStay?: string;
  bestMonths?: string;
  entryHub?: string;
  pace?: string;
  highlightsSummary?: string;
  logisticsSummary?: string;
  localInsight: string;
  hasDraft: boolean;
  submittedById: string;
  submittedByName: string;
  submittedByIsLocalGuide: boolean;
  status: DestinationRequestStatus;
  reviewerNotes?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export function slugifyDestination(input: string): string {
  const base = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base.length >= 2 ? base : "new-destination";
}

function clamp(val: string | undefined, max: number): string {
  return (val ?? "").trim().slice(0, max);
}

function makeRequestId(slug: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${slug.slice(0, 40)}-${ts}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, "-");
}

export async function draftDestinationPreview(
  placeQuery: string,
  localInsight?: string
): Promise<{
  draft?: DestinationDraft;
  cached?: boolean;
  error?: string;
  notConfigured?: boolean;
}> {
  try {
    const res = await fetch("/api/destinations/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: placeQuery.trim().slice(0, 80),
        ...(localInsight?.trim() ? { localInsight: localInsight.trim().slice(0, 500) } : {}),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return {
        error: data?.message || "Could not draft a destination guide right now.",
        notConfigured: data?.error === "not_configured",
      };
    }
    return {
      draft: data.draft as DestinationDraft,
      cached: Boolean(data.cached),
    };
  } catch {
    return {
      error: "Network error while drafting. You can still submit this place to the Admin Queue.",
    };
  }
}

export async function submitDestinationRequest(params: {
  query: string;
  draft: DestinationDraft | null;
  localInsight: string;
  submittedById: string;
  submittedByName: string;
  submittedByIsLocalGuide: boolean;
  fallbackRegion?: string;
  fallbackTag?: DestinationCategoryTag;
  fallbackSpendTier?: SpendTier | "";
}): Promise<string> {
  if (!db) throw new Error("Database is not initialized.");

  const title = clamp(params.draft?.title || params.query, 100);
  const slug = slugifyDestination(title);
  const id = makeRequestId(slug);

  const highlightsParts: string[] = [];
  if (params.draft?.landmarks?.length) {
    highlightsParts.push(
      `Landmarks: ${params.draft.landmarks.map((l) => `${l.name} (${l.area})`).join("; ")}`
    );
  }
  if (params.draft?.activities?.length) {
    highlightsParts.push(
      `Activities: ${params.draft.activities.map((a) => `${a.title} [${a.format}]`).join("; ")}`
    );
  }
  if (params.draft?.localFood?.length) {
    highlightsParts.push(
      `Food: ${params.draft.localFood.map((f) => f.dish).join(", ")}`
    );
  }

  const logisticsSummary = params.draft?.logistics
    ? [
        `Getting there: ${params.draft.logistics.gettingThere}`,
        `Getting around: ${params.draft.logistics.gettingAround}`,
        `Connectivity: ${params.draft.logistics.connectivity}`,
        `Cash & ATMs: ${params.draft.logistics.cashAndAtms}`,
        `Safety: ${params.draft.logistics.safetyNote}`,
      ].join(" | ")
    : "";

  const spendTier =
    params.draft?.spendTier ||
    (params.fallbackSpendTier === "Budget-friendly" ||
    params.fallbackSpendTier === "Moderate" ||
    params.fallbackSpendTier === "Higher-end"
      ? params.fallbackSpendTier
      : undefined);

  const payload: Record<string, unknown> = {
    id,
    query: clamp(params.query, 80),
    title,
    slug,
    region: clamp(params.draft?.region || params.fallbackRegion || "Philippines", 80),
    tag: params.draft?.tag || params.fallbackTag || "islands",
    tagline: clamp(params.draft?.tagline || "", 180),
    description: clamp(params.draft?.description || "", 1200),
    localInsight: clamp(params.localInsight, 800),
    hasDraft: Boolean(params.draft),
    submittedById: params.submittedById,
    submittedByName: clamp(params.submittedByName, 60) || "Traveller",
    submittedByIsLocalGuide: Boolean(params.submittedByIsLocalGuide),
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (spendTier) payload.spendTier = spendTier;
  if (params.draft?.idealStay) payload.idealStay = clamp(params.draft.idealStay, 60);
  if (params.draft?.bestMonths) payload.bestMonths = clamp(params.draft.bestMonths, 60);
  if (params.draft?.entryHub) payload.entryHub = clamp(params.draft.entryHub, 100);
  if (params.draft?.pace) payload.pace = clamp(params.draft.pace, 80);
  if (highlightsParts.length > 0) {
    payload.highlightsSummary = clamp(highlightsParts.join(" — "), 1200);
  }
  if (logisticsSummary) {
    payload.logisticsSummary = clamp(logisticsSummary, 1000);
  }

  const path = `destination_requests/${id}`;
  try {
    await setDoc(doc(db, "destination_requests", id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchDestinationQueue(): Promise<DestinationRequestRecord[]> {
  if (!db) return [];
  const path = "destination_requests";
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const list: DestinationRequestRecord[] = [];
    snap.forEach((docSnap) => {
      list.push({ ...(docSnap.data() as DestinationRequestRecord), id: docSnap.id });
    });
    list.sort((a, b) => {
      const am = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : 0;
      const bm = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : 0;
      return bm - am;
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateDestinationRequestStatus(
  id: string,
  status: DestinationRequestStatus,
  reviewerNotes?: string
): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const path = `destination_requests/${id}`;
  try {
    await updateDoc(doc(db, "destination_requests", id), {
      status,
      reviewerNotes: clamp(reviewerNotes, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function promoteRequestToDestination(
  req: DestinationRequestRecord,
  options?: { reviewerNotes?: string; imageUrl?: string }
): Promise<string> {
  if (!db) throw new Error("Database is not initialized.");
  const destId = slugifyDestination(req.slug || req.title);
  const destPath = `destinations/${destId}`;
  const cleanImg = (options?.imageUrl ?? "").trim();
  const safeImage =
    cleanImg && (/^https:\/\/\S+$/i.test(cleanImg) || cleanImg.startsWith("/images/"))
      ? cleanImg
      : "/images/guides-hero.png";
  try {
    await setDoc(doc(db, "destinations", destId), {
      title: req.title,
      subtitle: req.region || "Philippines",
      region: req.region || "Philippines",
      tag: req.tag || "islands",
      vibe: req.pace || "Balanced",
      tagline: req.tagline || `Explore ${req.title} with verified solo travellers.`,
      description:
        req.description ||
        req.localInsight ||
        `Curated draft for ${req.title}. Add verified local photos and field notes before featuring publicly.`,
      price: "",
      rating: 4.8,
      reviews: 0,
      image: safeImage,
      gallery: [],
      survivalGuide: {
        bestTime: req.bestMonths || "Dec – May",
        transport: req.entryHub || "",
        connectivity: "",
        cash: "",
      },
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, "destination_requests", req.id), {
      status: "approved",
      reviewerNotes: clamp(
        options?.reviewerNotes ||
          `Published to /destinations/${destId}${cleanImg ? "" : " — replace cover image with a verified local photo in Admin > Destinations."}`,
        500
      ),
      updatedAt: serverTimestamp(),
    });
    return destId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, destPath);
  }
}

export async function deleteDestinationRequest(id: string): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  const path = `destination_requests/${id}`;
  try {
    await deleteDoc(doc(db, "destination_requests", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface DestinationRequestGroupInsight {
  requestId: string;
  authorName: string;
  isLocalGuide: boolean;
  text: string;
}

export interface DestinationRequestGroup {
  slug: string;
  title: string;
  region: string;
  tag: DestinationCategoryTag;
  spendTier?: SpendTier;
  primary: DestinationRequestRecord;
  requests: DestinationRequestRecord[];
  requestCount: number;
  pendingCount: number;
  approvedCount: number;
  dismissedCount: number;
  localGuideCount: number;
  uniqueContributors: number;
  hasDraft: boolean;
  localInsights: DestinationRequestGroupInsight[];
  latestMs: number;
  priorityScore: number;
}

function getMs(ts?: Timestamp | null): number {
  return ts && typeof ts.toMillis === "function" ? ts.toMillis() : 0;
}

export function groupDestinationRequests(
  items: DestinationRequestRecord[]
): DestinationRequestGroup[] {
  const buckets = new Map<string, DestinationRequestRecord[]>();
  items.forEach((item) => {
    const key = slugifyDestination(item.slug || item.title);
    const list = buckets.get(key) ?? [];
    list.push(item);
    buckets.set(key, list);
  });

  const groups: DestinationRequestGroup[] = [];

  buckets.forEach((reqs, slug) => {
    const sorted = [...reqs].sort((a, b) => getMs(b.createdAt) - getMs(a.createdAt));

    // Pick best representative record: prefer Local Guide + Draft, then Draft, then Local Guide, then newest
    const primary = [...sorted].sort((a, b) => {
      const aScore =
        (a.hasDraft ? 4 : 0) +
        (a.submittedByIsLocalGuide ? 2 : 0) +
        (a.status === "pending" ? 1 : 0);
      const bScore =
        (b.hasDraft ? 4 : 0) +
        (b.submittedByIsLocalGuide ? 2 : 0) +
        (b.status === "pending" ? 1 : 0);
      if (bScore !== aScore) return bScore - aScore;
      return getMs(b.createdAt) - getMs(a.createdAt);
    })[0];

    const pendingCount = sorted.filter((r) => r.status === "pending").length;
    const approvedCount = sorted.filter((r) => r.status === "approved").length;
    const dismissedCount = sorted.filter((r) => r.status === "dismissed").length;
    const localGuideCount = sorted.filter((r) => r.submittedByIsLocalGuide).length;
    const uniqueContributors = new Set(sorted.map((r) => r.submittedById)).size;
    const hasDraft = sorted.some((r) => r.hasDraft);
    const latestMs = sorted.reduce((max, r) => Math.max(max, getMs(r.createdAt)), 0);

    const localInsights: DestinationRequestGroupInsight[] = sorted
      .filter((r) => r.localInsight?.trim())
      .map((r) => ({
        requestId: r.id,
        authorName: r.submittedByName,
        isLocalGuide: r.submittedByIsLocalGuide,
        text: r.localInsight.trim(),
      }))
      .sort((a, b) => Number(b.isLocalGuide) - Number(a.isLocalGuide));

    const priorityScore =
      localGuideCount * 100 +
      uniqueContributors * 15 +
      pendingCount * 10 +
      (hasDraft ? 5 : 0);

    groups.push({
      slug,
      title: primary.title,
      region: primary.region,
      tag: primary.tag,
      spendTier: primary.spendTier ?? sorted.find((r) => r.spendTier)?.spendTier,
      primary,
      requests: sorted,
      requestCount: sorted.length,
      pendingCount,
      approvedCount,
      dismissedCount,
      localGuideCount,
      uniqueContributors,
      hasDraft,
      localInsights,
      latestMs,
      priorityScore,
    });
  });

  groups.sort((a, b) => {
    const aHasPending = a.pendingCount > 0 ? 1 : 0;
    const bHasPending = b.pendingCount > 0 ? 1 : 0;
    if (bHasPending !== aHasPending) return bHasPending - aHasPending;
    if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
    return b.latestMs - a.latestMs;
  });

  return groups;
}

export async function updateRequestGroupStatus(
  requests: DestinationRequestRecord[],
  status: DestinationRequestStatus,
  reviewerNotes?: string
): Promise<void> {
  if (!db) throw new Error("Database is not initialized.");
  if (requests.length === 0) return;
  const note = clamp(reviewerNotes, 500);
  try {
    const batch = writeBatch(db);
    requests.forEach((req) => {
      batch.update(doc(db, "destination_requests", req.id), {
        status,
        reviewerNotes: note || req.reviewerNotes || "",
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, "destination_requests");
  }
}

export async function promoteRequestGroupToDestination(
  group: DestinationRequestGroup,
  options?: { reviewerNotes?: string; imageUrl?: string }
): Promise<string> {
  if (!db) throw new Error("Database is not initialized.");
  const req = group.primary;
  const destId = slugifyDestination(group.slug || req.title);
  const destPath = `destinations/${destId}`;
  const cleanImg = (options?.imageUrl ?? "").trim();
  const safeImage =
    cleanImg && (/^https:\/\/\S+$/i.test(cleanImg) || cleanImg.startsWith("/images/"))
      ? cleanImg
      : "/images/guides-hero.png";

  const note = clamp(
    options?.reviewerNotes ||
      `Published to /destinations/${destId}${cleanImg ? "" : " — replace cover image with a verified local photo in Admin > Destinations."}`,
    500
  );

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "destinations", destId), {
      title: req.title,
      subtitle: req.region || "Philippines",
      region: req.region || "Philippines",
      tag: req.tag || "islands",
      vibe: req.pace || "Balanced",
      tagline: req.tagline || `Explore ${req.title} with verified solo travellers.`,
      description:
        req.description ||
        req.localInsight ||
        `Curated draft for ${req.title}. Add verified local photos and field notes before featuring publicly.`,
      price: "",
      rating: 4.8,
      reviews: 0,
      image: safeImage,
      gallery: [],
      survivalGuide: {
        bestTime: req.bestMonths || "Dec – May",
        transport: req.entryHub || "",
        connectivity: "",
        cash: "",
      },
      updatedAt: serverTimestamp(),
    });

    const targets = group.requests.filter((r) => r.status === "pending");
    const docsToApprove = targets.length > 0 ? targets : [req];
    docsToApprove.forEach((r) => {
      batch.update(doc(db, "destination_requests", r.id), {
        status: "approved",
        reviewerNotes: note,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return destId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, destPath);
  }
}

export async function fetchMatchingLiveSpots(
  searchTerms: string[]
): Promise<LiveSpotRecord[]> {
  if (!db) return [];
  const normalizedTerms = Array.from(
    new Set(
      searchTerms
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length >= 2)
    )
  );
  if (normalizedTerms.length === 0) return [];

  try {
    const q = query(
      collection(db, "live_spots"),
      where("status", "==", "open"),
      limit(40)
    );
    const snap = await getDocs(q);
    const now = Date.now();
    const matches: LiveSpotRecord[] = [];
    snap.forEach((docSnap) => {
      const spot = { ...(docSnap.data() as LiveSpotRecord), id: docSnap.id };
      if (spot.expiresAtMs && spot.expiresAtMs <= now) return;
      const haystack = [
        spot.destinationId,
        spot.destinationName,
        spot.area,
        spot.venue,
        spot.title,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (normalizedTerms.some((term) => haystack.includes(term))) {
        matches.push(spot);
      }
    });
    return matches
      .sort((a, b) => Number(b.hostIsLocalGuide) - Number(a.hostIsLocalGuide))
      .slice(0, 3);
  } catch {
    return [];
  }
}
