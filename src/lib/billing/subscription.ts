import { eq } from "drizzle-orm";
import { getDb, firms, firmMembers } from "@/db";
import { isFirmApproved } from "@/lib/firm-verification/status";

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

/**
 * Partner actions that touch leads/billing require an approved + subscribed firm.
 */
export async function requireActiveFirm(userId: string) {
  const row = await getFirmForUser(userId);
  if (!row) {
    return { ok: false as const, error: "No firm membership.", status: 403 };
  }
  if (!isFirmApproved(row.firm.verificationStatus)) {
    return {
      ok: false as const,
      error:
        row.firm.verificationStatus === "rejected"
          ? "This firm application was not approved."
          : "Firm verification is still pending. You cannot browse leads until approved.",
      status: 403,
      firm: row.firm,
    };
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
