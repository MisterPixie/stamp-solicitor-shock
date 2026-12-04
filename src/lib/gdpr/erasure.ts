import { desc, eq } from "drizzle-orm";
import { getDb, dataSubjectRequests, leads, users } from "@/db";
import { sendBuyerErasureConfirmation } from "@/lib/email/notify";
import { listBuyerLeads, type BuyerIdentity } from "./ownership";
import {
  ERASURE_SCHEDULE_DAYS,
  erasureNotesSummary,
} from "./retention";

export type ErasureResult =
  | {
      ok: true;
      requestId: string;
      leadsMarked: number;
      alreadyPending: boolean;
      purgeAfterDays: number;
    }
  | { ok: false; error: string; status: number };

/** Mark buyer account + leads for deletion; email confirmation. Does not hard-delete billing. */
export async function requestBuyerErasure(
  opts: BuyerIdentity & { userId: string; confirm: boolean },
): Promise<ErasureResult> {
  if (!opts.confirm) {
    return {
      ok: false,
      error: "Confirmation required.",
      status: 400,
    };
  }

  const db = getDb();
  const email = opts.email.trim().toLowerCase();
  const now = new Date();

  const recentRequests = await db
    .select()
    .from(dataSubjectRequests)
    .where(eq(dataSubjectRequests.userId, opts.userId))
    .orderBy(desc(dataSubjectRequests.createdAt))
    .limit(10);
  const openErasure = recentRequests.find(
    (r) => r.type === "erasure" && r.status === "pending",
  );

  if (openErasure) {
    return {
      ok: true,
      requestId: openErasure.id,
      leadsMarked: 0,
      alreadyPending: true,
      purgeAfterDays: ERASURE_SCHEDULE_DAYS,
    };
  }

  const buyerLeads = await listBuyerLeads(opts);
  let leadsMarked = 0;

  for (const lead of buyerLeads) {
    if (lead.deletionStatus === "purged") continue;
    await db
      .update(leads)
      .set({
        status: "closed",
        deletionRequestedAt: now,
        deletionStatus: "scheduled",
      })
      .where(eq(leads.id, lead.id));
    leadsMarked += 1;
  }

  await db
    .update(users)
    .set({ deletionRequestedAt: now })
    .where(eq(users.id, opts.userId));

  const notes = erasureNotesSummary();
  const [row] = await db
    .insert(dataSubjectRequests)
    .values({
      userId: opts.userId,
      email,
      type: "erasure",
      status: "pending",
      notes,
    })
    .returning();

  await sendBuyerErasureConfirmation({
    to: email,
    leadsMarked,
    purgeAfterDays: ERASURE_SCHEDULE_DAYS,
  });

  return {
    ok: true,
    requestId: row.id,
    leadsMarked,
    alreadyPending: false,
    purgeAfterDays: ERASURE_SCHEDULE_DAYS,
  };
}

export async function getBuyerErasureState(
  opts: BuyerIdentity & { userId: string },
) {
  const db = getDb();
  const [user] = await db
    .select({
      deletionRequestedAt: users.deletionRequestedAt,
    })
    .from(users)
    .where(eq(users.id, opts.userId))
    .limit(1);

  const requests = await db
    .select()
    .from(dataSubjectRequests)
    .where(eq(dataSubjectRequests.userId, opts.userId))
    .orderBy(desc(dataSubjectRequests.createdAt));

  const pendingErasure = requests.find((r) => r.type === "erasure") ?? null;

  const buyerLeads = await listBuyerLeads(opts);
  const scheduledLeads = buyerLeads.filter(
    (l) => l.deletionStatus === "scheduled",
  ).length;

  return {
    deletionRequestedAt: user?.deletionRequestedAt ?? null,
    pendingErasure: pendingErasure
      ? {
          id: pendingErasure.id,
          status: pendingErasure.status,
          createdAt: pendingErasure.createdAt,
          notes: pendingErasure.notes,
        }
      : null,
    scheduledLeads,
    totalLeads: buyerLeads.length,
  };
}
