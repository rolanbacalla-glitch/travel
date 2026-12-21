import { NextResponse } from "next/server";
import { verifyFirebaseBearerRequest } from "@/lib/server/firebaseAuthVerify";
import {
  createStripeVerificationSession,
  isStripeIdentityConfigured,
} from "@/lib/server/stripeIdentity";

export const dynamic = "force-dynamic";

function resolveSafeReturnUrl(req: Request): string {
  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configuredAppUrl) {
    try {
      const parsed = new URL(configuredAppUrl);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return `${parsed.origin}/verify?stripe_return=1`;
      }
    } catch {
      // Fall back to request headers below
    }
  }

  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("host")?.trim() || "localhost:3000";
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwardedProto === "http" || host.startsWith("localhost") ? "http" : "https";

  if (!/^[a-zA-Z0-9.-]+(:\d+)?$/.test(host)) {
    return "https://travel-kin.app/verify?stripe_return=1";
  }

  return `${proto}://${host}/verify?stripe_return=1`;
}

export async function POST(req: Request) {
  if (!isStripeIdentityConfigured()) {
    return NextResponse.json(
      {
        error:
          "Automated Stripe Identity verification is not configured yet. Add STRIPE_SECRET_KEY in environment secrets or use Manual Admin Verification.",
        code: "STRIPE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  let authUser;
  try {
    authUser = await verifyFirebaseBearerRequest(req);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const returnUrl = resolveSafeReturnUrl(req);
    const session = await createStripeVerificationSession({
      userId: authUser.uid,
      userEmail: authUser.email,
      returnUrl,
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
      status: session.status,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not start Stripe Identity verification session.",
      },
      { status: 502 }
    );
  }
}
