import { NextResponse } from "next/server";
import { verifyStripeWebhookSignature } from "@/lib/server/stripeIdentity";

export const dynamic = "force-dynamic";

interface StripeWebhookEvent {
  id: string;
  type: string;
  data?: {
    object?: {
      id?: string;
      status?: string;
      metadata?: Record<string, string>;
    };
  };
}

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured on the server." },
      { status: 503 }
    );
  }

  const signatureHeader = req.headers.get("stripe-signature");
  const rawBody = await req.text();

  const isAuthentic = verifyStripeWebhookSignature(
    rawBody,
    signatureHeader,
    webhookSecret
  );
  if (!isAuthentic) {
    return NextResponse.json(
      { error: "Invalid Stripe webhook signature." },
      { status: 400 }
    );
  }

  let event: StripeWebhookEvent;
  try {
    event = JSON.parse(rawBody) as StripeWebhookEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const sessionObj = event.data?.object;
  const sessionId = typeof sessionObj?.id === "string" ? sessionObj.id : null;
  const status = typeof sessionObj?.status === "string" ? sessionObj.status : null;
  const userId =
    sessionObj?.metadata && typeof sessionObj.metadata.userId === "string"
      ? sessionObj.metadata.userId
      : null;

  const supportedEvents = new Set([
    "identity.verification_session.verified",
    "identity.verification_session.requires_input",
    "identity.verification_session.processing",
    "identity.verification_session.canceled",
  ]);

  if (!supportedEvents.has(event.type)) {
    return NextResponse.json({ received: true, ignored: true, eventType: event.type });
  }

  return NextResponse.json({
    received: true,
    eventId: event.id,
    eventType: event.type,
    sessionId,
    status,
    hasUserMetadata: Boolean(userId),
  });
}
