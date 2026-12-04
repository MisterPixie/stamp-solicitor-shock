import { pgTable, text, timestamp, index } from "drizzle-orm/pg-core";
import { users } from "./auth";

/**
 * DSAR / erasure audit log — buyers self-serve; partners email LEGAL_CONTACT_EMAIL for firm scope.
 * Erasure marks data for purge; billing/legal retention may delay hard delete.
 */
export const dataSubjectRequests = pgTable(
  "data_subject_request",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("userId").references(() => users.id, {
      onDelete: "set null",
    }),
    /** Denormalised for audit if the user row is later removed */
    email: text("email").notNull(),
    type: text("type").$type<"export" | "erasure">().notNull(),
    status: text("status")
      .$type<"pending" | "completed" | "cancelled">()
      .notNull()
      .default("pending"),
    /** Human-readable note (e.g. retention exceptions applied) */
    notes: text("notes"),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    processedAt: timestamp("processedAt", { mode: "date" }),
  },
  (t) => [
    index("dsr_user_idx").on(t.userId),
    index("dsr_email_idx").on(t.email),
  ],
);
