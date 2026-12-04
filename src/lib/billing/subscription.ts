import { eq } from "drizzle-orm";
import { getDb, firms, firmMembers } from "@/db";

const ACTIVE = new Set(["active", "trialing"]);

export function firmHasActiveSubscription(status: string | null | undefined) {
  return Boolean(status && ACTIVE.has(status));
}

export async function getFirmForUser(userId: string) {
  const db = getDb();
  const rows = await db
    .select({
      membershipId: firmMembers.id,
      membershipRole: firmMembers.role,
      firm: firms,
    })
    .from(firmMembers)
    .innerJoin(firms, eq(firmMembers.firmId, firms.id))
    .where(eq(firmMembers.userId, userId))
    .limit(1);

  return rows[0] ?? null;
}

export async function requireActiveFirm(userId: string) {
  const row = await getFirmForUser(userId);
  if (!row) {
    return { ok: false as const, error: "No firm membership.", status: 403 };
  }
  if (!firmHasActiveSubscription(row.firm.stripeSubscriptionStatus)) {
    return {
      ok: false as const,
      error: "Active firm subscription required.",
      status: 402,
      firm: row.firm,
    };
  }
  return { ok: true as const, ...row };
}
