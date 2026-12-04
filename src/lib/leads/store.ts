import { Resend } from "resend";
import type { LeadPayload, LeadStoreResult } from "./types";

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

function formatLeadEmail(lead: LeadPayload): { subject: string; text: string } {
  const subject = `Quote lead: ${lead.postcode} — ${interestLabel(lead.interest)}`;
  const lines = [
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone || "(not provided)"}`,
    `Postcode: ${lead.postcode}`,
    `Interest: ${interestLabel(lead.interest)}`,
    lead.shareUrl ? `Share URL: ${lead.shareUrl}` : null,
    "",
    lead.attachSummary && lead.summary
      ? "—— Deal summary ——\n" + lead.summary
      : "(Deal summary not attached)",
  ].filter((line): line is string => line !== null);

  return { subject, text: lines.join("\n") };
}

async function storeViaResend(lead: LeadPayload): Promise<LeadStoreResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_TO_EMAIL;
  if (!apiKey || !to) {
    return { ok: false, error: "Resend not configured." };
  }

  const from =
    process.env.LEAD_FROM_EMAIL ||
    "Stamp + Solicitor Shock <onboarding@resend.dev>";
  const { subject, text } = formatLeadEmail(lead);
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send(
    {
      from,
      to: [to],
      replyTo: lead.email,
      subject,
      text,
    },
    { idempotencyKey: `lead/${lead.email}/${lead.postcode}/${Date.now()}` },
  );

  if (error) {
    return { ok: false, error: error.message, status: 502 };
  }
  return { ok: true, via: "resend" };
}

async function storeViaFormspree(lead: LeadPayload): Promise<LeadStoreResult> {
  const endpoint = process.env.FORMSPREE_ENDPOINT;
  if (!endpoint) {
    return { ok: false, error: "Formspree not configured." };
  }

  const { subject, text } = formatLeadEmail(lead);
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
  return { ok: true, via: "formspree" };
}

/**
 * Prefer Resend email → Formspree → local/dev log.
 * Production without either provider returns a clear configuration error.
 */
export async function storeLead(lead: LeadPayload): Promise<LeadStoreResult> {
  if (process.env.RESEND_API_KEY && process.env.LEAD_TO_EMAIL) {
    return storeViaResend(lead);
  }
  if (process.env.FORMSPREE_ENDPOINT) {
    return storeViaFormspree(lead);
  }

  if (process.env.NODE_ENV !== "production") {
    console.info("[lead:dev]", {
      name: lead.name,
      email: lead.email,
      postcode: lead.postcode,
      interest: lead.interest,
      attached: Boolean(lead.summary),
    });
    return { ok: true, via: "dev-log" };
  }

  return {
    ok: false,
    error:
      "Lead storage isn’t configured yet. Set RESEND_API_KEY + LEAD_TO_EMAIL, or FORMSPREE_ENDPOINT.",
    status: 503,
  };
}
