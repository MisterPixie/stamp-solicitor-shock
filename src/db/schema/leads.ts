import { integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { firms } from "./firms";

export const leads = pgTable("lead", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  /** Buyer user (matched by email on submit / first magic-link) */
  buyerUserId: text("buyerUserId").references(() => users.id, {
    onDelete: "set null",
  }),
  /** Private — never expose to partners until approved */
  buyerName: text("buyerName").notNull(),
  buyerEmail: text("buyerEmail").notNull(),
  buyerPhone: text("buyerPhone"),
  postcode: text("postcode").notNull(),
  /** Outward code only for partner browse (e.g. SW1) */
  postcodeArea: text("postcodeArea").notNull(),
  interest: text("interest")
    .$type<"conveyancer" | "broker" | "both">()
    .notNull()
    .default("both"),
  nation: text("nation"),
  purchaseType: text("purchaseType"),
  priceBand: text("priceBand"),
  pricePence: integer("pricePence"),
  dayOnePence: integer("dayOnePence"),
  summary: text("summary"),
  shareUrl: text("shareUrl"),
  status: text("status")
    .$type<"open" | "closed">()
    .notNull()
    .default("open"),
  createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
});

export const contactRequests = pgTable(
  "contact_request",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    leadId: text("leadId")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    firmId: text("firmId")
      .notNull()
      .references(() => firms.id, { onDelete: "cascade" }),
    requestedByUserId: text("requestedByUserId").references(() => users.id, {
      onDelete: "set null",
    }),
    status: text("status")
      .$type<"pending" | "approved" | "declined">()
      .notNull()
      .default("pending"),
    message: text("message"),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    resolvedAt: timestamp("resolvedAt", { mode: "date" }),
  },
  (t) => [uniqueIndex("contact_request_lead_firm").on(t.leadId, t.firmId)],
);
