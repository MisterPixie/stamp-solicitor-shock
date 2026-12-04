import { and, eq, isNotNull, lte } from "drizzle-orm";
import {
  getDb,
  contactRequests,
  dataSubjectRequests,
  leads,
  users,
} from "@/db";
import { ERASURE_SCHEDULE_DAYS } from "./retention";

/** Plaintext tombstones — not ciphertext; decrypt helpers treat as legacy plain. */
export const PURGED_PII_PLACEHOLDER = "[erased]";

export type PurgeRunResult = {
  leadsPurged: number;
  contactRequestsDeclined: number;
  erasureRequestsCompleted: number;
  cutoff: string;
};

function purgeCutoff(now: Date, scheduleDays = ERASURE_SCHEDULE_DAYS): Date {
  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - scheduleDays);
  return cutoff;
}

async function scrubLeadContact(leadId: string, now: Date) {
  const db = getDb();
  await db
    .update(leads)
    .set({
      buyerName: PURGED_PII_PLACEHOLDER,
      buyerEmail: PURGED_PII_PLACEHOLDER,
      buyerEmailHash: null,
      buyerPhone: null,
      postcode: PURGED_PII_PLACEHOLDER,
      deletionStatus: "purged",
      status: "closed",
    })
    .where(eq(leads.id, leadId));

  const pending = await db
    .select({ id: contactRequests.id })
    .from(contactRequests)
    .where(
      and(
        eq(contactRequests.leadId, leadId),
        eq(contactRequests.status, "pending"),
      ),
    );

  for (const row of pending) {
    await db
      .update(contactRequests)
      .set({
        status: "declined",
        resolvedAt: now,
      })
      .where(eq(contactRequests.id, row.id));
  }

  return pending.length;
}

/**
 * Hard-scrub encrypted lead contact fields whose erasure window has elapsed.
 * Completes pending buyer erasure DSARs when no scheduled leads remain.
 */
export async function purgeScheduledLeadPii(
  now: Date = new Date(),
): Promise<PurgeRunResult> {
  const db = getDb();
  const cutoff = purgeCutoff(now);

  const due = await db
    .select({
      id: leads.id,
      buyerUserId: leads.buyerUserId,
    })
    .from(leads)
    .where(
      and(
        eq(leads.deletionStatus, "scheduled"),
        isNotNull(leads.deletionRequestedAt),
        lte(leads.deletionRequestedAt, cutoff),
      ),
    );

  let contactRequestsDeclined = 0;
  const touchedUserIds = new Set<string>();

  for (const lead of due) {
    contactRequestsDeclined += await scrubLeadContact(lead.id, now);
    if (lead.buyerUserId) touchedUserIds.add(lead.buyerUserId);
  }

  // Also complete DSARs whose schedule window passed even if leads were already purged.
  const pendingErasures = await db
    .select()
    .from(dataSubjectRequests)
    .where(
      and(
        eq(dataSubjectRequests.type, "erasure"),
        eq(dataSubjectRequests.status, "pending"),
      ),
    );

  let erasureRequestsCompleted = 0;
  for (const dsr of pendingErasures) {
    if (dsr.userId) touchedUserIds.add(dsr.userId);
  }

  for (const userId of touchedUserIds) {
    const stillScheduled = await db
      .select({ id: leads.id })
      .from(leads)
      .where(
        and(eq(leads.buyerUserId, userId), eq(leads.deletionStatus, "scheduled")),
      )
      .limit(1);

    if (stillScheduled.length > 0) continue;

    const [user] = await db
      .select({ deletionRequestedAt: users.deletionRequestedAt })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    // Wait until the account-level schedule window has also elapsed.
    if (
      user?.deletionRequestedAt &&
      user.deletionRequestedAt.getTime() > cutoff.getTime()
    ) {
      continue;
    }

    const open = await db
      .select()
      .from(dataSubjectRequests)
      .where(
        and(
          eq(dataSubjectRequests.userId, userId),
          eq(dataSubjectRequests.type, "erasure"),
          eq(dataSubjectRequests.status, "pending"),
        ),
      );

    for (const row of open) {
      await db
        .update(dataSubjectRequests)
        .set({
          status: "completed",
          processedAt: now,
          notes: [
            row.notes,
            `PII purge completed ${now.toISOString()} (lead contact fields scrubbed).`,
          ]
            .filter(Boolean)
            .join(" "),
        })
        .where(eq(dataSubjectRequests.id, row.id));
      erasureRequestsCompleted += 1;
    }
  }

  // Orphan DSARs without userId — complete when createdAt past cutoff.
  for (const dsr of pendingErasures) {
    if (dsr.userId) continue;
    if (dsr.createdAt.getTime() > cutoff.getTime()) continue;
    await db
      .update(dataSubjectRequests)
      .set({
        status: "completed",
        processedAt: now,
        notes: [
          dsr.notes,
          `PII purge completed ${now.toISOString()} (no linked user; schedule elapsed).`,
        ]
          .filter(Boolean)
          .join(" "),
      })
      .where(eq(dataSubjectRequests.id, dsr.id));
    erasureRequestsCompleted += 1;
  }

  return {
    leadsPurged: due.length,
    contactRequestsDeclined,
    erasureRequestsCompleted,
    cutoff: cutoff.toISOString(),
  };
}

export function isPurgedLeadContact(value: string): boolean {
  return value === PURGED_PII_PLACEHOLDER;
}

export { purgeCutoff };
