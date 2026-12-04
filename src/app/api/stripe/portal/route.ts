import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createBillingPortalSession,
  getFirmForUser,
  isStripeConfigured,
} from "@/lib/billing";

export async function POST() {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured yet." },
      { status: 503 },
    );
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const membership = await getFirmForUser(session.user.id);
  if (!membership || membership.membershipRole !== "owner") {
    return NextResponse.json(
      { error: "Only firm owners can manage billing." },
      { status: 403 },
    );
  }

  try {
    const portal = await createBillingPortalSession(membership.firm.id);
    return NextResponse.json({ url: portal.url });
  } catch (err) {
    console.error("[stripe:portal]", err);
    return NextResponse.json(
      { error: "Could not open billing portal. Subscribe first." },
      { status: 400 },
    );
  }
}
