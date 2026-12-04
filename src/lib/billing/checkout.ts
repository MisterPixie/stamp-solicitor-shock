import { eq } from "drizzle-orm";
import { getDb, firms } from "@/db";
import { appBaseUrl, getStripe } from "./stripe";
import { stripePriceIds } from "./pricing";

export async function createFirmCheckoutSession(opts: {
  firmId: string;
  customerEmail: string;
  seatCount: number;
}) {
  const stripe = getStripe();
  const prices = stripePriceIds();
  if (!prices.firm) {
    throw new Error("STRIPE_PRICE_FIRM_ID is not set.");
  }

  const seats = Math.max(1, Math.floor(opts.seatCount));
  const db = getDb();
  const [firm] = await db
    .select()
    .from(firms)
    .where(eq(firms.id, opts.firmId))
    .limit(1);
  if (!firm) throw new Error("Firm not found.");

  let customerId = firm.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: opts.customerEmail,
      name: firm.name,
      metadata: { firmId: firm.id },
    });
    customerId = customer.id;
    await db
      .update(firms)
      .set({ stripeCustomerId: customerId, updatedAt: new Date() })
      .where(eq(firms.id, firm.id));
  }

  const lineItems: { price: string; quantity: number }[] = [
    { price: prices.firm, quantity: 1 },
  ];
  const extra = seats - 1;
  if (extra > 0) {
    if (!prices.seat) {
      throw new Error("STRIPE_PRICE_SEAT_ID required for extra seats.");
    }
    lineItems.push({ price: prices.seat, quantity: extra });
  }

  const base = appBaseUrl();
  return stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: lineItems,
    success_url: `${base}/partner/billing?checkout=success`,
    cancel_url: `${base}/partner/billing?checkout=cancel`,
    metadata: { firmId: firm.id, seatCount: String(seats) },
    subscription_data: {
      metadata: { firmId: firm.id, seatCount: String(seats) },
    },
  });
}

export async function createBillingPortalSession(firmId: string) {
  const stripe = getStripe();
  const db = getDb();
  const [firm] = await db
    .select()
    .from(firms)
    .where(eq(firms.id, firmId))
    .limit(1);
  if (!firm?.stripeCustomerId) {
    throw new Error("Firm has no Stripe customer yet.");
  }
  return stripe.billingPortal.sessions.create({
    customer: firm.stripeCustomerId,
    return_url: `${appBaseUrl()}/partner/billing`,
  });
}
