import { eq } from "drizzle-orm";
import { getDb, leads, users } from "@/db";
import type { LeadPayload } from "@/lib/leads/types";
import { encryptLeadContact, isPiiEncryptionConfigured } from "@/lib/crypto";
import { postcodeArea, priceBandFromPence } from "./anonymise";
import { sendBuyerLeadConfirmation } from "@/lib/email/notify";

export type CreateLeadInput = LeadPayload & {
  nation?: string;
  purchaseType?: string;
  pricePence?: number;
  dayOnePence?: number;
};

function parseMoneyToPence(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const n = Number(String(raw).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n)) return undefined;
  return Math.round(n * 100);
}

/** Extract rough price / day-one from attached summary when provided. */
export function enrichFromSummary(summary?: string): {
  pricePence?: number;
  dayOnePence?: number;
} {
  if (!summary) return {};
  const priceMatch = summary.match(/Purchase(?:\s+price)?[:\s]+£?([\d,]+)/i);
  const dayOneMatch = summary.match(/Day[- ]one(?:\s+cash)?[:\s]+£?([\d,]+)/i);
  return {
    pricePence: parseMoneyToPence(priceMatch?.[1]),
    dayOnePence: parseMoneyToPence(dayOneMatch?.[1]),
  };
}

/**
 * Persist anonymised marketplace lead. Contact is encrypted at rest and stays
 * private until buyer approval. Replaces the old open email-forward path.
 */
export async function createMarketplaceLead(input: CreateLeadInput) {
  if (!isPiiEncryptionConfigured()) {
    throw new Error(
      "PII_ENCRYPTION_KEY is required to store lead contact details. Generate with: openssl rand -base64 32",
    );
  }

  const db = getDb();
  const email = input.email.trim().toLowerCase();
  const area = postcodeArea(input.postcode);
  const enriched = enrichFromSummary(input.summary);
  const pricePence = input.pricePence ?? enriched.pricePence;
  const dayOnePence = input.dayOnePence ?? enriched.dayOnePence;

  const sealed = encryptLeadContact({
    name: input.name,
    email,
    phone: input.phone || null,
    postcode: input.postcode,
  });

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  let buyerUserId = existing[0]?.id;
  if (!buyerUserId) {
    const [created] = await db
      .insert(users)
      .values({
        email,
        name: input.name,
        role: "buyer",
      })
      .returning();
    buyerUserId = created.id;
  }

  const [lead] = await db
    .insert(leads)
    .values({
      buyerUserId,
      buyerName: sealed.buyerName,
      buyerEmail: sealed.buyerEmail,
      buyerEmailHash: sealed.buyerEmailHash,
      buyerPhone: sealed.buyerPhone,
      postcode: sealed.postcode,
      postcodeArea: area,
      interest: input.interest,
      nation: input.nation ?? null,
      purchaseType: input.purchaseType ?? null,
      priceBand: priceBandFromPence(pricePence),
      pricePence: pricePence ?? null,
      dayOnePence: dayOnePence ?? null,
      summary: input.attachSummary ? input.summary ?? null : null,
      shareUrl: input.shareUrl ?? null,
      status: "open",
    })
    .returning();

  await sendBuyerLeadConfirmation({
    to: email,
    name: input.name,
    leadId: lead.id,
  });

  return { leadId: lead.id, buyerUserId };
}
