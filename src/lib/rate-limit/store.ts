import { lt, sql } from "drizzle-orm";
import { getDb, rateLimitCounters } from "@/db";
import { utcDayKey, utcDayStart } from "./identity";

export type ConsumeResult =
  | { ok: true; count: number; limit: number; remaining: number }
  | {
      ok: false;
      count: number;
      limit: number;
      remaining: 0;
      retryAfterSeconds: number;
    };

/**
 * Atomically increment a daily bucket. Returns whether the caller is still
 * within `limit` after this consume (count <= limit passes).
 */
export async function consumeDailyBucket(opts: {
  action: string;
  subjectType: string;
  subject: string;
  limit: number;
  now?: Date;
}): Promise<ConsumeResult> {
  const now = opts.now ?? new Date();
  const day = utcDayKey(now);
  const windowStart = utcDayStart(now);
  const bucketKey = `${opts.action}:${opts.subjectType}:${opts.subject}:${day}`;
  const db = getDb();

  const [row] = await db
    .insert(rateLimitCounters)
    .values({
      bucketKey,
      count: 1,
      windowStart,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: rateLimitCounters.bucketKey,
      set: {
        count: sql`${rateLimitCounters.count} + 1`,
        updatedAt: now,
      },
    })
    .returning();

  const count = row?.count ?? 1;
  if (count > opts.limit) {
    const nextDay = new Date(windowStart);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((nextDay.getTime() - now.getTime()) / 1000),
    );
    return {
      ok: false,
      count,
      limit: opts.limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  return {
    ok: true,
    count,
    limit: opts.limit,
    remaining: Math.max(0, opts.limit - count),
  };
}

/** Drop counters older than `retainDays` (called from purge cron). */
export async function pruneStaleRateLimitCounters(
  retainDays = 14,
  now: Date = new Date(),
) {
  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - retainDays);
  const db = getDb();
  await db
    .delete(rateLimitCounters)
    .where(lt(rateLimitCounters.windowStart, cutoff));
}
