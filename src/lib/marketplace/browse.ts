import { and, desc, eq } from "drizzle-orm";
import { getDb, contactRequests, leads } from "@/db";
import { decryptLeadContact } from "@/lib/crypto";
import {
  priceBandLabel,
  type AnonymisedLead,
} from "./anonymise";

function dayOneCashLabel(pence: number | null): string | null {
  if (pence == null) return null;
  const gbp = pence / 100;
  if (gbp < 10_000) return "Day-one under £10k";
  if (gbp < 25_000) return "Day-one £10–25k";
  if (gbp < 50_000) return "Day-one £25–50k";
  return "Day-one £50k+";
}

export async function listAnonymisedLeads(firmId: string): Promise<AnonymisedLead[]> {
  const db = getDb();
  const openLeads = await db
    .select()
    .from(leads)
    .where(eq(leads.status, "open"))
    .orderBy(desc(leads.createdAt))
    .limit(100);

  const result: AnonymisedLead[] = [];
  for (const lead of openLeads) {
    const [req] = await db
      .select()
      .from(contactRequests)
      .where(
        and(
          eq(contactRequests.leadId, lead.id),
          eq(contactRequests.firmId, firmId),
        ),
      )
      .limit(1);

    result.push({
      id: lead.id,
      postcodeArea: lead.postcodeArea,
      interest: lead.interest,
      nation: lead.nation,
      purchaseType: lead.purchaseType,
      priceBand: lead.priceBand,
      priceBandLabel: priceBandLabel(lead.priceBand),
      dayOneBand: dayOneCashLabel(lead.dayOnePence),
      createdAt: lead.createdAt,
      requestStatus: (req?.status as AnonymisedLead["requestStatus"]) ?? "none",
    });
  }
  return result;
}

/**
 * Partner detail for a lead. Contact only when this firm is approved.
 */
export async function getPartnerLeadView(opts: {
  firmId: string;
  leadId: string;
}) {
  const db = getDb();
  const [lead] = await db
    .select()
    .from(leads)
    .where(eq(leads.id, opts.leadId))
    .limit(1);
  if (!lead) return null;

  const [req] = await db
    .select()
    .from(contactRequests)
    .where(
      and(
        eq(contactRequests.leadId, opts.leadId),
        eq(contactRequests.firmId, opts.firmId),
      ),
    )
    .limit(1);

  const approved = req?.status === "approved";
  const contact = approved ? decryptLeadContact(lead) : null;

  return {
    id: lead.id,
    postcodeArea: lead.postcodeArea,
    interest: lead.interest,
    nation: lead.nation,
    purchaseType: lead.purchaseType,
    priceBand: lead.priceBand,
    priceBandLabel: priceBandLabel(lead.priceBand),
    summary: lead.summary,
    createdAt: lead.createdAt,
    requestStatus: (req?.status as AnonymisedLead["requestStatus"]) ?? "none",
    contact: contact
      ? {
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          postcode: contact.postcode,
        }
      : null,
  };
}
