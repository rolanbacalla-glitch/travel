import crypto from "crypto";

const STRIPE_API_BASE = "https://api.stripe.com/v1";
const SESSION_ID_REGEX = /^vs_[a-zA-Z0-9_]+$/;
const WEBHOOK_TOLERANCE_SECONDS = 300;

export type StripeIdentityStatus =
  | "requires_input"
  | "processing"
  | "verified"
  | "canceled";

export interface StripeVerificationSessionSummary {
  id: string;
  status: StripeIdentityStatus;
  url: string | null;
  userId: string | null;
  lastErrorReason: string | null;
  documentType: string | null;
  issuingCountry: string | null;
  created: number;
}

interface RawStripeVerificationSession {
  id: string;
  status: StripeIdentityStatus;
  url?: string | null;
  metadata?: Record<string, string>;
  last_error?: { code?: string; reason?: string } | null;
  verified_outputs?: {
    id_number_type?: string | null;
    address?: { country?: string | null } | null;
  } | null;
  last_verification_report?: string | {
    document?: {
      type?: string | null;
      issuing_country?: string | null;
    } | null;
  } | null;
  created: number;
}

export function isStripeIdentityConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return Boolean(key && (key.startsWith("sk_test_") || key.startsWith("sk_live_") || key.startsWith("rk_")));
}

export function isValidStripeSessionId(sessionId: string): boolean {
  return SESSION_ID_REGEX.test(sessionId) && sessionId.length <= 128;
}

function getStripeSecretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured on the server.");
  }
  return key;
}

function normalizeSession(raw: RawStripeVerificationSession): StripeVerificationSessionSummary {
  const report =
    raw.last_verification_report && typeof raw.last_verification_report === "object"
      ? raw.last_verification_report
      : null;

  return {
    id: raw.id,
    status: raw.status,
    url: raw.url ?? null,
    userId: raw.metadata?.userId ?? null,
    lastErrorReason: raw.last_error?.reason ?? raw.last_error?.code ?? null,
    documentType: report?.document?.type ?? null,
    issuingCountry: report?.document?.issuing_country ?? null,
    created: raw.created,
  };
}

export async function createStripeVerificationSession(input: {
  userId: string;
  userEmail?: string | null;
  returnUrl: string;
}): Promise<StripeVerificationSessionSummary> {
  const secretKey = getStripeSecretKey();
  const body = new URLSearchParams();
  body.set("type", "document");
  body.set("return_url", input.returnUrl);
  body.set("metadata[userId]", input.userId);
  if (input.userEmail) {
    body.set("metadata[userEmail]", input.userEmail.slice(0, 180));
  }
  body.set("options[document][require_live_capture]", "true");
  body.set("options[document][require_matching_selfie]", "true");
  body.set("options[document][allowed_types][0]", "passport");
  body.set("options[document][allowed_types][1]", "driving_license");
  body.set("options[document][allowed_types][2]", "id_card");

  const res = await fetch(`${STRIPE_API_BASE}/identity/verification_sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
    cache: "no-store",
  });

  const payload = (await res.json()) as RawStripeVerificationSession & {
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(payload.error?.message || "Stripe Identity failed to create a verification session.");
  }

  return normalizeSession(payload);
}

export async function getStripeVerificationSession(
  sessionId: string
): Promise<StripeVerificationSessionSummary> {
  if (!isValidStripeSessionId(sessionId)) {
    throw new Error("Invalid Stripe verification session ID.");
  }

  const secretKey = getStripeSecretKey();
  const url = `${STRIPE_API_BASE}/identity/verification_sessions/${encodeURIComponent(
    sessionId
  )}?expand[]=last_verification_report`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
    cache: "no-store",
  });

  const payload = (await res.json()) as RawStripeVerificationSession & {
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(payload.error?.message || "Could not retrieve Stripe verification session.");
  }

  return normalizeSession(payload);
}

export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;

  const segments = signatureHeader.split(",").map((s) => s.trim());
  let timestamp: number | null = null;
  const v1Signatures: string[] = [];

  for (const seg of segments) {
    const eqIndex = seg.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = seg.slice(0, eqIndex);
    const value = seg.slice(eqIndex + 1);
    if (key === "t") {
      const parsed = Number.parseInt(value, 10);
      if (Number.isFinite(parsed)) timestamp = parsed;
    } else if (key === "v1" && /^[a-f0-9]{64}$/i.test(value)) {
      v1Signatures.push(value.toLowerCase());
    }
  }

  if (timestamp === null || v1Signatures.length === 0) {
    return false;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > WEBHOOK_TOLERANCE_SECONDS) {
    return false;
  }

  const expectedHex = crypto
    .createHmac("sha256", webhookSecret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");

  return v1Signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "hex");
    return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);
  });
}
