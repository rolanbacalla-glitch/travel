import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Retired endpoint: AI/scripted replies impersonating human travellers
 * have been removed in favour of real user-to-user Firestore messaging.
 */
export async function POST() {
  return NextResponse.json(
    {
      error:
        "Simulated traveller chat has been retired. Use real-time member messaging inside the dashboard.",
    },
    { status: 410 }
  );
}
