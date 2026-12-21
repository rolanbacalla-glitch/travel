import { NextResponse } from "next/server";
import { verifyFirebaseBearerRequest } from "@/lib/server/firebaseAuthVerify";
import {
  getStripeVerificationSession,
  isStripeIdentityConfigured,
  isValidStripeSessionId,
} from "@/lib/server/stripeIdentity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isStripeIdentityConfigured()) {
    return NextResponse.json(
      {
        error: "Stripe Identity is not configured on the server.",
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

  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id")?.trim() || "";
  if (!isValidStripeSessionId(sessionId)) {
    return NextResponse.json(
      { error: "A valid Stripe verification session_id (vs_...) is required." },
      { status: 400 }
    );
  }

  try {
    const session = await getStripeVerificationSession(sessionId);

    // Enforce strict ownership unless caller is the creator/admin
    if (!authUser.isAdmin && session.userId !== authUser.uid) {
      return NextResponse.json(
        { error: "You do not have permission to view this verification session." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      sessionId: session.id,
      status: session.status,
      lastErrorReason: session.lastErrorReason,
      documentType: session.documentType,
      issuingCountry: session.issuingCountry,
      verified: session.status === "verified",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not check Stripe verification status.",
      },
      { status: 502 }
    );
  }
}
