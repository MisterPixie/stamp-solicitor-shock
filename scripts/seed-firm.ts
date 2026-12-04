/**
 * Seed a partner firm + owner seat for local / preview testing.
 * Usage: SEED_FIRM_EMAIL=you@firm.co.uk npm run db:seed
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

import { eq } from "drizzle-orm";
import { getDb, firms, firmMembers, users } from "../src/db";

async function main() {
  const email = (process.env.SEED_FIRM_EMAIL || "").trim().toLowerCase();
  const name = process.env.SEED_FIRM_NAME || "Demo Conveyancing Ltd";
  const slug =
    process.env.SEED_FIRM_SLUG ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  if (!email) {
    throw new Error("Set SEED_FIRM_EMAIL to the partner owner email.");
  }

  const db = getDb();

  let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    [user] = await db
      .insert(users)
      .values({ email, name: "Firm Owner", role: "partner" })
      .returning();
  } else if (user.role !== "partner") {
    await db.update(users).set({ role: "partner" }).where(eq(users.id, user.id));
  }

  let [firm] = await db.select().from(firms).where(eq(firms.slug, slug)).limit(1);
  if (!firm) {
    [firm] = await db
      .insert(firms)
      .values({
        name,
        slug,
        kind: "conveyancer",
        seatLimit: 1,
        workEmail: email,
        workEmailDomain: email.includes("@") ? email.split("@")[1] : null,
        workEmailIsFreeMailer: false,
        // Seeded firms are pre-verified for local/preview testing.
        verificationStatus: "approved",
        verifiedAt: new Date(),
        verifiedBy: "seed",
        appliedAt: new Date(),
        // Active without Stripe for local demos — clear in production seeds
        stripeSubscriptionStatus: process.env.SEED_FORCE_ACTIVE === "1" ? "active" : null,
      })
      .returning();
  } else if (firm.verificationStatus !== "approved") {
    [firm] = await db
      .update(firms)
      .set({
        verificationStatus: "approved",
        verifiedAt: new Date(),
        verifiedBy: "seed",
        updatedAt: new Date(),
      })
      .where(eq(firms.id, firm.id))
      .returning();
  }

  const [existing] = await db
    .select()
    .from(firmMembers)
    .where(eq(firmMembers.userId, user.id))
    .limit(1);

  if (!existing) {
    await db.insert(firmMembers).values({
      firmId: firm.id,
      userId: user.id,
      role: "owner",
    });
  }

  console.log("Seeded firm", {
    firmId: firm.id,
    slug: firm.slug,
    ownerEmail: email,
    status: firm.stripeSubscriptionStatus,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
