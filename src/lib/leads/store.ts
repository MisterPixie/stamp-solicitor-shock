import { Resend } from "resend";
import { formatAttributionLines } from "./attribution";
import { loadPartnerRoutes, matchPartners } from "./partners";
import type {
  LeadDeliveryVia,
  LeadPayload,
  LeadStoreResult,
  PartnerRoute,
} from "./types";

function interestLabel(interest: LeadPayload["interest"]): string {
  switch (interest) {
    case "conveyancer":
      return "Conveyancer quote";
    case "broker":
      return "Broker quote";
    default:
      return "Conveyancer + broker quotes";
  }
}

function formatLeadEmail(
  lead: LeadPayload,
  opts?: { partnerId?: string; fallback?: boolean },
): { subject: string; text: string } {
  const routeBit = opts?.partnerId
    ? ` → partner ${opts.partnerId}`
    : opts?.fallback
      ? " → Ryan fallback"
      : "";
  const subject = `Quote lead: ${lead.postcode} — ${interestLabel(lead.interest)}${routeBit}`;
  const attrLines = formatAttributionLines(lead.attribution ?? {});
  const lines = [
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone || "(not provided)"}`,
    `Postcode: ${lead.postcode}`,
    `Interest: ${interestLabel(lead.interest)}`,
    opts?.partnerId ? `Partner id: ${opts.partnerId}` : null,
    opts?.fallback ? "Route: Ryan fallback (no matching partner)" : null,
    lead.shareUrl ? `Share URL: ${lead.shareUrl}` : null,
    "",
    attrLines.length ? "—— Attribution ——\n" + attrLines.join("\n") : "—— Attribution ——\n(none)",
    "",
    lead.attachSummary && lead.summary
      ? "—— Deal summary ——\n" + lead.summary
      : "(Deal summary not attached)",
  ].filter((line): line is string => line !== null);

  return { subject, text: lines.join("\n") };
}

async function sendResendEmail(
  lead: LeadPayload,
  to: string,
  opts?: { partnerId?: string; fallback?: boolean },
): Promise<LeadStoreResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "Resend not configured.", status: 503 };
  }

  const from =
    process.env.LEAD_FROM_EMAIL ||
    "Stamp + Solicitor Shock <onboarding@resend.dev>";
  const { subject, text } = formatLeadEmail(lead, opts);
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send(
    {
      from,
      to: [to],
      replyTo: lead.email,
      subject,
      text,
    },
    {
      idempotencyKey: `lead/${opts?.partnerId ?? "ryan"}/${lead.email}/${lead.postcode}/${Date.now()}`,
    },
  );

  if (error) {
    return { ok: false, error: error.message, status: 502 };
  }
  return {
    ok: true,
    via: opts?.partnerId ? "partner-email" : "resend",
    partnerIds: opts?.partnerId ? [opts.partnerId] : undefined,
    fallback: opts?.fallback,
  };
}

async function storeViaFormspree(lead: LeadPayload): Promise<LeadStoreResult> {
  const endpoint = process.env.FORMSPREE_ENDPOINT;
  if (!endpoint) {
    return { ok: false, error: "Formspree not configured." };
  }

  const { subject, text } = formatLeadEmail(lead, { fallback: true });
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: lead.name,
      email: lead.email,
      phone: lead.phone ?? "",
      postcode: lead.postcode,
      interest: lead.interest,
      attribution: lead.attribution,
      _subject: subject,
      message: text,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return {
      ok: false,
      error: detail || `Formspree returned ${res.status}`,
      status: 502,
    };
  }
  return { ok: true, via: "formspree", fallback: true };
}

async function deliverPartnerWebhook(
  lead: LeadPayload,
  partner: PartnerRoute,
): Promise<LeadStoreResult> {
  if (!partner.webhookUrl) {
    return { ok: false, error: "Partner webhook missing." };
  }

  const res = await fetch(partner.webhookUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      event: "lead.created",
      partnerId: partner.id,
      lead: {
        name: lead.name,
        email: lead.email,
        phone: lead.phone ?? null,
        postcode: lead.postcode,
        interest: lead.interest,
        summary: lead.summary ?? null,
        shareUrl: lead.shareUrl ?? null,
      },
      attribution: lead.attribution ?? {},
      routedAt: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return {
      ok: false,
      error: detail || `Partner webhook ${partner.id} returned ${res.status}`,
      status: 502,
    };
  }

  return { ok: true, via: "partner-webhook", partnerIds: [partner.id] };
}

async function deliverToPartner(
  lead: LeadPayload,
  partner: PartnerRoute,
): Promise<LeadStoreResult> {
  const vias: LeadDeliveryVia[] = [];
  const errors: string[] = [];

  if (partner.webhookUrl) {
    const webhook = await deliverPartnerWebhook(lead, partner);
    if (webhook.ok) vias.push("partner-webhook");
    else errors.push(webhook.error);
  }

  if (partner.email) {
    if (!process.env.RESEND_API_KEY) {
      errors.push(`Partner ${partner.id} email needs RESEND_API_KEY.`);
    } else {
      const emailed = await sendResendEmail(lead, partner.email, {
        partnerId: partner.id,
      });
      if (emailed.ok) vias.push("partner-email");
      else errors.push(emailed.error);
    }
  }

  if (vias.length === 0) {
    return {
      ok: false,
      error: errors.join(" ") || `Partner ${partner.id} delivery failed.`,
      status: 502,
    };
  }

  return {
    ok: true,
    via: vias.length === 1 ? vias[0] : vias,
    partnerIds: [partner.id],
  };
}

/** Ryan fallback: Resend → Formspree → dev-log. */
async function deliverRyanFallback(lead: LeadPayload): Promise<LeadStoreResult> {
  const ryanEmail = process.env.LEAD_TO_EMAIL;

  if (process.env.RESEND_API_KEY && ryanEmail) {
    return sendResendEmail(lead, ryanEmail, { fallback: true });
  }
  if (process.env.FORMSPREE_ENDPOINT) {
    return storeViaFormspree(lead);
  }

  if (process.env.NODE_ENV !== "production") {
    console.info("[lead:dev:fallback]", {
      name: lead.name,
      email: lead.email,
      postcode: lead.postcode,
      interest: lead.interest,
      attribution: lead.attribution,
      attached: Boolean(lead.summary),
    });
    return { ok: true, via: "dev-log", fallback: true };
  }

  return {
    ok: false,
    error:
      "Lead storage isn’t configured yet. Set RESEND_API_KEY + LEAD_TO_EMAIL (Ryan fallback), optional LEAD_PARTNERS_JSON for partners, or FORMSPREE_ENDPOINT.",
    status: 503,
  };
}

/**
 * Route to env-configured partners (webhook and/or email) when UTM/source/interest
 * matches. Otherwise fall back to Ryan (`LEAD_TO_EMAIL` / Formspree).
 * Partner IDs are never invented — only read from `LEAD_PARTNERS_JSON`.
 */
export async function storeLead(lead: LeadPayload): Promise<LeadStoreResult> {
  const partners = matchPartners(lead, loadPartnerRoutes());

  if (partners.length > 0) {
    const vias: LeadDeliveryVia[] = [];
    const partnerIds: string[] = [];
    const errors: string[] = [];

    for (const partner of partners) {
      const result = await deliverToPartner(lead, partner);
      if (result.ok) {
        const viaList = Array.isArray(result.via) ? result.via : [result.via];
        vias.push(...viaList);
        partnerIds.push(...(result.partnerIds ?? [partner.id]));
      } else {
        errors.push(result.error);
      }
    }

    if (vias.length > 0) {
      return {
        ok: true,
        via: vias.length === 1 ? vias[0] : vias,
        partnerIds,
      };
    }

    // Partner match existed but every delivery failed → Ryan fallback.
    console.error("[leads] partner delivery failed, falling back to Ryan:", errors.join(" | "));
    const fallback = await deliverRyanFallback(lead);
    if (fallback.ok) {
      return { ...fallback, fallback: true };
    }
    return {
      ok: false,
      error:
        `Partner delivery failed (${errors.join("; ")}). Fallback also failed: ${fallback.error}`,
      status: 502,
    };
  }

  return deliverRyanFallback(lead);
}
