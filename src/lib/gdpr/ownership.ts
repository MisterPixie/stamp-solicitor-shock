import { desc, eq, or } from "drizzle-orm";
import { getDb, leads } from "@/db";
import {
  blindIndexEmail,
  emailMatchesBlindIndex,
  isPiiEncryptionConfigured,
} from "@/lib/crypto";

export type BuyerIdentity = {
  userId?: string | null;
  email: string;
};

export function buyerOwnsLead(
  lead: {
    buyerUserId: string | null;
    buyerEmail: string;
    buyerEmailHash: string | null;
  },
  opts: BuyerIdentity,
): boolean {
  if (opts.userId && lead.buyerUserId && lead.buyerUserId === opts.userId) {
    return true;
  }
  if (
    isPiiEncryptionConfigured() &&
    emailMatchesBlindIndex(opts.email, lead.buyerEmailHash)
  ) {
    return true;
  }
  return lead.buyerEmail.trim().toLowerCase() === opts.email.trim().toLowerCase();
}

/** All leads owned by this buyer (userId and/or email blind index / legacy plaintext). */
export async function listBuyerLeads(opts: BuyerIdentity) {
  const db = getDb();
  const email = opts.email.trim().toLowerCase();

  const ownershipFilters = [];
  if (opts.userId) {
    ownershipFilters.push(eq(leads.buyerUserId, opts.userId));
  }
  if (isPiiEncryptionConfigured()) {
    ownershipFilters.push(eq(leads.buyerEmailHash, blindIndexEmail(email)));
  }

  if (ownershipFilters.length > 0) {
    return db
      .select()
      .from(leads)
      .where(or(...ownershipFilters))
      .orderBy(desc(leads.createdAt));
  }

  return db
    .select()
    .from(leads)
    .where(eq(leads.buyerEmail, email))
    .orderBy(desc(leads.createdAt));
}

export async function countOpenBuyerLeads(opts: BuyerIdentity) {
  const rows = await listBuyerLeads(opts);
  return rows.filter(
    (r) => r.status === "open" && r.deletionStatus === "none",
  ).length;
}
