import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { getDb, firms } from "@/db";

function seatCountFromSubscription(sub: Stripe.Subscription): number {
  const meta = Number(sub.metadata?.seatCount ?? 0);
  if (meta > 0) return meta;
  // firm price qty 1 + seat price qty = seats - 1
  let total = 0;
  for (const item of sub.items.data) {
    total += item.quantity ?? 0;
  }
  return Math.max(1, total);
}

export async function syncFirmFromSubscription(sub: Stripe.Subscription) {
  const firmId = sub.metadata?.firmId;
  if (!firmId) return;

  const db = getDb();
  const seats = seatCountFromSubscription(sub);
  await db
    .update(firms)
    .set({
      stripeSubscriptionId: sub.id,
      stripeSubscriptionStatus: sub.status,
      seatLimit: seats,
      updatedAt: new Date(),
    })
    .where(eq(firms.id, firmId));
}

export async function handleStripeEvent(event: Stripe.Event) {
  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      await syncFirmFromSubscription(event.data.object as Stripe.Subscription);
      break;
    }
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode === "subscription" && session.subscription) {
        const firmId = session.metadata?.firmId;
        const seats = Number(session.metadata?.seatCount ?? 1);
        if (firmId) {
          const db = getDb();
          await db
            .update(firms)
            .set({
              stripeSubscriptionId: String(session.subscription),
              stripeSubscriptionStatus: "active",
              seatLimit: Math.max(1, seats),
              updatedAt: new Date(),
            })
            .where(eq(firms.id, firmId));
        }
      }
      break;
    }
    default:
      break;
  }
}
