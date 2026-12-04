import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Fixed daily buckets for abuse soft-caps (serverless-safe).
 * Key shape: `${action}:${subjectType}:${subject}:${YYYY-MM-DD}` (UTC day).
 */
export const rateLimitCounters = pgTable(
  "rate_limit_counter",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    bucketKey: text("bucketKey").notNull().unique(),
    count: integer("count").notNull().default(0),
    windowStart: timestamp("windowStart", { mode: "date" }).notNull(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("rate_limit_window_idx").on(t.windowStart)],
);
