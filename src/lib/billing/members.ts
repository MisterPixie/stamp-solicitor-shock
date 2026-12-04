import { and, asc, count, eq } from "drizzle-orm";
import { getDb, firmMembers, firms, users } from "@/db";
import { sendPartnerSeatInvite } from "@/lib/email/notify";
import { isFirmApproved } from "@/lib/firm-verification/status";

export type FirmMemberRow = {
  membershipId: string;
  role: "owner" | "member";
  createdAt: Date;
  userId: string;
  email: string | null;
  name: string | null;
};

export async function listFirmMembers(firmId: string): Promise<FirmMemberRow[]> {
  const db = getDb();
  const rows = await db
    .select({
      membershipId: firmMembers.id,
      role: firmMembers.role,
      createdAt: firmMembers.createdAt,
      userId: users.id,
      email: users.email,
      name: users.name,
    })
    .from(firmMembers)
    .innerJoin(users, eq(firmMembers.userId, users.id))
    .where(eq(firmMembers.firmId, firmId))
    .orderBy(asc(firmMembers.createdAt));

  return rows.map((r) => ({
    ...r,
    role: r.role as "owner" | "member",
  }));
}

export async function countFirmMembers(firmId: string): Promise<number> {
  const db = getDb();
  const [row] = await db
    .select({ value: count() })
    .from(firmMembers)
    .where(eq(firmMembers.firmId, firmId));
  return Number(row?.value ?? 0);
}

/**
 * Assign a seat to an email. Extra seats must already be purchased via Stripe;
 * this only consumes an available seat (member count < seatLimit).
 */
export async function inviteFirmMember(opts: {
  firmId: string;
  firmName: string;
  seatLimit: number;
  email: string;
  invitedByEmail?: string | null;
}): Promise<
  | { ok: true; member: FirmMemberRow; createdUser: boolean }
  | { ok: false; error: string; status: number }
> {
  const email = opts.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address.", status: 400 };
  }

  const db = getDb();

  const [firmRow] = await db
    .select({ verificationStatus: firms.verificationStatus })
    .from(firms)
    .where(eq(firms.id, opts.firmId))
    .limit(1);
  if (!firmRow || !isFirmApproved(firmRow.verificationStatus)) {
    return {
      ok: false,
      error: "Firm must be verified before inviting members.",
      status: 403,
    };
  }

  const used = await countFirmMembers(opts.firmId);
  if (used >= opts.seatLimit) {
    return {
      ok: false,
      error: `All ${opts.seatLimit} seats are taken. Add seats in Stripe, then invite again.`,
      status: 402,
    };
  }

  let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  let createdUser = false;
  if (!user) {
    [user] = await db
      .insert(users)
      .values({ email, name: null, role: "partner" })
      .returning();
    createdUser = true;
  } else if (user.role !== "partner") {
    await db.update(users).set({ role: "partner" }).where(eq(users.id, user.id));
  }

  const [existing] = await db
    .select()
    .from(firmMembers)
    .where(and(eq(firmMembers.firmId, opts.firmId), eq(firmMembers.userId, user.id)))
    .limit(1);

  if (existing) {
    return { ok: false, error: "That email already has a seat in this firm.", status: 409 };
  }

  // Re-check seats under race (best-effort; Stripe remains source of seatLimit)
  const usedAgain = await countFirmMembers(opts.firmId);
  if (usedAgain >= opts.seatLimit) {
    return {
      ok: false,
      error: `All ${opts.seatLimit} seats are taken. Add seats in Stripe, then invite again.`,
      status: 402,
    };
  }

  const [membership] = await db
    .insert(firmMembers)
    .values({
      firmId: opts.firmId,
      userId: user.id,
      role: "member",
    })
    .returning();

  await sendPartnerSeatInvite({
    to: email,
    firmName: opts.firmName,
    invitedByEmail: opts.invitedByEmail ?? null,
  });

  return {
    ok: true,
    createdUser,
    member: {
      membershipId: membership.id,
      role: "member",
      createdAt: membership.createdAt,
      userId: user.id,
      email: user.email,
      name: user.name,
    },
  };
}
