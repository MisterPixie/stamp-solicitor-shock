import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";

export const firms = pgTable("firm", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  /** conveyancer | solicitor | broker | both */
  kind: text("kind")
    .$type<"conveyancer" | "solicitor" | "broker" | "both">()
    .notNull()
    .default("conveyancer"),
  website: text("website"),
  /** Seats included + purchased (Stripe quantity synced) */
  seatLimit: integer("seatLimit").notNull().default(1),
  stripeCustomerId: text("stripeCustomerId"),
  stripeSubscriptionId: text("stripeSubscriptionId"),
  stripeSubscriptionStatus: text("stripeSubscriptionStatus"),
  createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).notNull().defaultNow(),
});

export const firmMembers = pgTable("firm_member", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  firmId: text("firmId")
    .notNull()
    .references(() => firms.id, { onDelete: "cascade" }),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: text("role").$type<"owner" | "member">().notNull().default("member"),
  createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
});
