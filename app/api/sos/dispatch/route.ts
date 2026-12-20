import { NextResponse } from "next/server";
import { z } from "zod";
import firebaseConfig from "@/firebase-applet-config.json";

export const dynamic = "force-dynamic";

const RecipientSchema = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z
    .string()
    .trim()
    .min(6)
    .max(32)
    .regex(/^[0-9+()\-\s]+$/, "Invalid phone format"),
});

const DispatchRequestSchema = z.object({
  mode: z.enum(["sos", "quiet_share", "overdue", "test"]),
  displayName: z.string().trim().min(1).max(60).optional().default("Traveller"),
  note: z.string().trim().max(280).optional().default(""),
  destination: z.string().trim().max(120).optional(),
  liveUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .refine(
      (val) => !val || /^https?:\/\//i.test(val),
      "Invalid live link URL scheme"
    ),
  location: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      accuracy: z.number().min(0).max(100000).optional(),
    })
    .nullable()
    .optional(),
  recipients: z.array(RecipientSchema).min(1).max(5),
});

interface RateBucket {
  timestamps: number[];
}

const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, RateBucket>();

function isRateLimited(uid: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(uid) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(uid, { timestamps: recent });
    return true;
  }
  recent.push(now);
  rateBuckets.set(uid, { timestamps: recent });
  return false;
}

function getProviderReadiness() {
  const twilio = Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim() &&
      process.env.TWILIO_FROM_NUMBER?.trim()
  );
  const semaphore = Boolean(process.env.SEMAPHORE_API_KEY?.trim());
  return {
    configured: twilio || semaphore,
    providers: {
      twilio,
      semaphore,
    },
  };
}

function normalizePhone(raw: string): string {
  return raw.replace(/[^0-9+]/g, "");
}

function isPhilippinesNumber(normalized: string): boolean {
  return normalized.startsWith("+63") || /^09\d{9}$/.test(normalized);
}

async function verifyFirebaseIdToken(
  idToken: string
): Promise<{ uid: string; email?: string; emailVerified?: boolean } | null> {
  const apiKey = firebaseConfig.apiKey;
  if (!apiKey || !idToken || idToken.length > 4096) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
        signal: controller.signal,
      }
    );
    clearTimeout(timeout);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = json.users?.[0];
    if (!user?.localId) return null;
    return {
      uid: user.localId,
      email: user.email,
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    clearTimeout(timeout);
    return null;
  }
}

function buildSmsText(data: z.infer<typeof DispatchRequestSchema>): string {
  const lines: string[] = [];
  if (data.mode === "sos") {
    lines.push(`TRAVEL KIN SOS — ${data.displayName} needs urgent help.`);
  } else if (data.mode === "quiet_share") {
    lines.push(`TRAVEL KIN CHECK — ${data.displayName} feels uncomfortable and asked you to stay reachable.`);
  } else if (data.mode === "overdue") {
    lines.push(
      `TRAVEL KIN OVERDUE — ${data.displayName}'s arrival timer${
        data.destination ? ` for "${data.destination}"` : ""
      } expired.`
    );
  } else {
    lines.push(`TRAVEL KIN TEST — Automated SMS alert check for ${data.displayName}. No emergency.`);
  }

  if (data.note) {
    lines.push(data.note);
  }
  if (data.liveUrl) {
    lines.push(`Live status: ${data.liveUrl}`);
  }
  if (data.location) {
    const mapUrl = `https://maps.google.com/?q=${data.location.lat},${data.location.lng}`;
    lines.push(`Map: ${mapUrl}`);
    lines.push(
      `GPS: ${data.location.lat}, ${data.location.lng}${
        typeof data.location.accuracy === "number" ? ` (±${Math.round(data.location.accuracy)}m)` : ""
      }`
    );
  }
  return lines.join("\n").slice(0, 640);
}

async function sendViaTwilio(to: string, body: string): Promise<{ ok: boolean; error?: string }> {
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim() || "";
  const token = process.env.TWILIO_AUTH_TOKEN?.trim() || "";
  const from = process.env.TWILIO_FROM_NUMBER?.trim() || "";
  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const authHeader = Buffer.from(`${sid}:${token}`).toString("base64");
    const params = new URLSearchParams({ To: to, From: from, Body: body });
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { ok: false, error: `Carrier gateway returned HTTP ${res.status}` };
    }
    return { ok: true };
  } catch {
    clearTimeout(timeout);
    return { ok: false, error: "Network timeout reaching SMS provider." };
  }
}

async function sendViaSemaphore(to: string, body: string): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.SEMAPHORE_API_KEY?.trim() || "";
  const senderName = process.env.SEMAPHORE_SENDER_NAME?.trim() || "";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const params = new URLSearchParams({
      apikey: apiKey,
      number: to,
      message: body,
      ...(senderName ? { sendername: senderName } : {}),
    });
    const res = await fetch("https://api.semaphore.co/api/v4/messages", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return { ok: false, error: `Regional SMS gateway returned HTTP ${res.status}` };
    }
    return { ok: true };
  } catch {
    clearTimeout(timeout);
    return { ok: false, error: "Network timeout reaching regional SMS provider." };
  }
}

export async function GET() {
  const readiness = getProviderReadiness();
  return NextResponse.json(
    {
      ...readiness,
      maxRecipients: 5,
      rateLimitPer5Min: RATE_MAX_REQUESTS,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match?.[1]) {
    return NextResponse.json(
      { error: "Sign in required to send cloud SMS alerts." },
      { status: 401 }
    );
  }

  const verifiedUser = await verifyFirebaseIdToken(match[1].trim());
  if (!verifiedUser) {
    return NextResponse.json(
      { error: "Invalid or expired session. Please sign in again." },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = DispatchRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check recipient phone numbers and alert details." },
      { status: 400 }
    );
  }

  const readiness = getProviderReadiness();
  if (!readiness.configured) {
    return NextResponse.json(
      {
        status: "not_configured",
        configured: false,
        providers: readiness.providers,
        message:
          "Automated carrier SMS is not configured on this server yet. Use the direct SMS draft button to send from your phone.",
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (isRateLimited(verifiedUser.uid)) {
    return NextResponse.json(
      { error: "Too many SMS alerts sent recently. Wait a few minutes or call/text directly." },
      { status: 429 }
    );
  }

  const body = buildSmsText(parsed.data);
  const results = await Promise.all(
    parsed.data.recipients.map(async (recipient) => {
      const normalized = normalizePhone(recipient.phone);
      const useSemaphore =
        readiness.providers.semaphore &&
        (isPhilippinesNumber(normalized) || !readiness.providers.twilio);

      const outcome = useSemaphore
        ? await sendViaSemaphore(normalized, body)
        : await sendViaTwilio(normalized, body);

      return {
        name: recipient.name,
        provider: useSemaphore ? "semaphore" : "twilio",
        ok: outcome.ok,
        ...(outcome.error ? { error: outcome.error } : {}),
      };
    })
  );

  const sentCount = results.filter((r) => r.ok).length;
  return NextResponse.json(
    {
      status: sentCount === results.length ? "sent" : sentCount > 0 ? "partial" : "failed",
      configured: true,
      sentCount,
      totalCount: results.length,
      results,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
