import { NextResponse } from "next/server";
import { isStripeIdentityConfigured } from "@/lib/server/stripeIdentity";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    stripeIdentityEnabled: isStripeIdentityConfigured(),
    webhookConfigured: Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim()),
    provider: "stripe_identity",
  });
}
