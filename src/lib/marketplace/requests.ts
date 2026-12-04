import { and, desc, eq, or } from "drizzle-orm";
import { getDb, contactRequests, firms, leads } from "@/db";
import { requireActiveFirm } from "@/lib/billing/subscription";
import {
  blindIndexEmail,
  decryptLeadContact,
  isPiiEncryptionConfigured,
} from "@/lib/crypto";
import { buyerOwnsLead } from "@/lib/gdpr/ownership";
import {
  sendBuyerContactRequestNotice,
  sendPartnerApprovalNotice,
  sendPartnerDeclineNotice,
} from "@/lib/email/notify";
import { limitContactRequest } from "@/lib/rate-limit";

export async function requestContact(opts: {
  userId: string;
  leadId: string;
  message?: string;
}) {
  const firmGate = await requireActiveFirm(opts.userId);
  if (!firmGate.ok) {
    return firmGate;
  }

  const db = getDb();
  const [lead] = await db
    .select()
    .from(leads)
    .where(eq(leads.id, opts.leadId))
    .limit(1);

  if (!lead || lead.status !== "open" || lead.deletionStatus !== "none") {
    return { ok: false as const, error: "Lead not available.", status: 404 };
  }

  const existing = await db
    .select()
    .from(contactRequests)
    .where(
      and(
        eq(contactRequests.leadId, opts.leadId),
        eq(contactRequests.firmId, firmGate.firm.id),
      ),
    )
    .limit(1);

  if (existing[0]) {
    return {
      ok: true as const,
      requestId: existing[0].id,
      status: existing[0].status,
      already: true,
    };
  }

  const limited = await limitContactRequest({ firmId: firmGate.firm.id });
  if (!limited.ok) {
    return {
      ok: false as const,
      error: limited.error,
      status: limited.status,
      retryAfterSeconds: limited.retryAfterSeconds,
    };
  }

  const [row] = await db
    .insert(contactRequests)
    .values({
      leadId: opts.leadId,
      firmId: firmGate.firm.id,
      requestedByUserId: opts.userId,
      message: opts.message?.trim() || null,
      status: "pending",
    })
    .returning();

  const contact = decryptLeadContact(lead);
  await sendBuyerContactRequestNotice({
    to: contact.email,
    buyerName: contact.name,
    firmName: firmGate.firm.name,
    leadId: lead.id,
  });

  return {
    ok: true as const,
    requestId: row.id,
    status: row.status,
  };
}

export async function listBuyerInbox(opts: {
  userId?: string | null;
  email: string;
}) {
  const db = getDb();
  const email = opts.email.trim().toLowerCase();

  const ownershipFilters = [];
  if (opts.userId) {
    ownershipFilters.push(eq(leads.buyerUserId, opts.userId));
  }
  if (isPiiEncryptionConfigured()) {
    ownershipFilters.push(eq(leads.buyerEmailHash, blindIndexEmail(email)));
  }

  const buyerLeads =
    ownershipFilters.length > 0
      ? await db
          .select()
          .from(leads)
          .where(or(...ownershipFilters))
          .orderBy(desc(leads.createdAt))
      : // Legacy plaintext rows before encryption key was set
        await db
          .select()
          .from(leads)
          .where(eq(leads.buyerEmail, email))
          .orderBy(desc(leads.createdAt));

  const items = [];
  for (const lead of buyerLeads) {
    const contact = decryptLeadContact(lead);
    const reqs = await db
      .select({
        request: contactRequests,
        firmName: firms.name,
        firmKind: firms.kind,
        firmWebsite: firms.website,
      })
      .from(contactRequests)
      .innerJoin(firms, eq(contactRequests.firmId, firms.id))
      .where(eq(contactRequests.leadId, lead.id))
      .orderBy(desc(contactRequests.createdAt));

    items.push({
      lead: {
        id: lead.id,
        postcode: contact.postcode,
        interest: lead.interest,
        createdAt: lead.createdAt,
        priceBand: lead.priceBand,
      },
      requests: reqs.map((r) => ({
        id: r.request.id,
        status: r.request.status,
        message: r.request.message,
        createdAt: r.request.createdAt,
        firmName: r.firmName,
        firmKind: r.firmKind,
        firmWebsite: r.firmWebsite,
      })),
    });
  }
  return items;
}

export async function resolveContactRequest(opts: {
  userId?: string | null;
  buyerEmail: string;
  requestId: string;
  decision: "approved" | "declined";
}) {
  const db = getDb();
  const email = opts.buyerEmail.trim().toLowerCase();

  const rows = await db
    .select({
      request: contactRequests,
      lead: leads,
      firm: firms,
    })
    .from(contactRequests)
    .innerJoin(leads, eq(contactRequests.leadId, leads.id))
    .innerJoin(firms, eq(contactRequests.firmId, firms.id))
    .where(eq(contactRequests.id, opts.requestId))
    .limit(1);

  const row = rows[0];
  if (!row || !buyerOwnsLead(row.lead, { userId: opts.userId, email })) {
    return { ok: false as const, error: "Request not found.", status: 404 };
  }
  if (row.request.status !== "pending") {
    return {
      ok: false as const,
      error: "Already resolved.",
      status: 409,
    };
  }

  await db
    .update(contactRequests)
    .set({
      status: opts.decision,
      resolvedAt: new Date(),
    })
    .where(eq(contactRequests.id, opts.requestId));

  const contact = decryptLeadContact(row.lead);
  if (opts.decision === "approved") {
    await sendPartnerApprovalNotice({
      firmId: row.firm.id,
      firmName: row.firm.name,
      leadId: row.lead.id,
      buyerName: contact.name,
      buyerEmail: contact.email,
      buyerPhone: contact.phone,
      postcode: contact.postcode,
    });
  } else {
    await sendPartnerDeclineNotice({
      firmId: row.firm.id,
      firmName: row.firm.name,
      leadId: row.lead.id,
      postcode: contact.postcode,
    });
  }

  return { ok: true as const, status: opts.decision };
}
