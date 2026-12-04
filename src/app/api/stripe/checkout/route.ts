import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createFirmCheckoutSession,
  getFirmForUser,
  isStripeConfigured,
} from "@/lib/billing";
import { isFirmApproved } from "@/lib/firm-verification";

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured yet." },
      { status: 503 },
    );
  }

  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const membership = await getFirmForUser(session.user.id);
  if (!membership || membership.membershipRole !== "owner") {
    return NextResponse.json(
      { error: "Only firm owners can manage billing." },
      { status: 403 },
    );
  }

  if (!isFirmApproved(membership.firm.verificationStatus)) {
    return NextResponse.json(
      { error: "Firm must be verified before starting billing." },
      { status: 403 },
    );
  }

  let seats = membership.firm.seatLimit;
  try {
    const body = (await request.json()) as { seats?: number };
    if (body.seats) seats = body.seats;
  } catch {
    /* optional body */
  }

  try {
    const checkout = await createFirmCheckoutSession({
      firmId: membership.firm.id,
      customerEmail: session.user.email,
      seatCount: seats,
    });
    return NextResponse.json({ url: checkout.url });
  } catch (err) {
    console.error("[stripe:checkout]", err);
    return NextResponse.json(
      { error: "Could not start checkout." },
      { status: 500 },
    );
  }
}
