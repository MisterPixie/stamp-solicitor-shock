import { formatAttributionLines } from "./attribution";
import type { LeadPayload, LeadStoreResult } from "./types";
import { createMarketplaceLead } from "@/lib/marketplace/create-lead";
import { SITE_NAME } from "@/lib/site";

/**
 * Primary path: persist anonymised lead in Neon marketplace.
 * Contact is never emailed to partners here — they browse masked leads and
 * request contact; the buyer approves in /inbox.
 *
 * Optional LEAD_NOTIFY_EMAIL / LEAD_TO_EMAIL still gets an ops ping (attribution
 * included; no partner PII forward of the old open path).
 */
export async function storeLead(lead: LeadPayload): Promise<LeadStoreResult> {
  if (!process.env.DATABASE_URL) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[lead:dev-no-db]", {
        name: lead.name,
        email: lead.email,
        postcode: lead.postcode,
        interest: lead.interest,
        attribution: lead.attribution,
      });
      return { ok: true, via: "dev-log" };
    }
    return {
      ok: false,
      error:
        "Lead marketplace isn’t configured yet. Set DATABASE_URL (Neon Postgres).",
      status: 503,
    };
  }

  try {
    const { leadId } = await createMarketplaceLead(lead);
    await notifyOps(lead, leadId);
    return { ok: true, via: "marketplace", leadId };
  } catch (err) {
    console.error("[lead:marketplace]", err);
    const message = err instanceof Error ? err.message : "";
    if (message.includes("PII_ENCRYPTION_KEY")) {
      return {
        ok: false,
        error:
          "Lead storage isn’t fully configured yet. Set PII_ENCRYPTION_KEY (see .env.example).",
        status: 503,
      };
    }
    return {
      ok: false,
      error: "Couldn’t save your request. Please try again.",
      status: 500,
    };
  }
}

async function notifyOps(lead: LeadPayload, leadId: string) {
  const to = process.env.LEAD_NOTIFY_EMAIL || process.env.LEAD_TO_EMAIL;
  const apiKey = process.env.AUTH_RESEND_KEY || process.env.RESEND_API_KEY;
  if (!to || !apiKey) return;

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const attrLines = formatAttributionLines(lead.attribution ?? {});
    await resend.emails.send({
      from:
        process.env.EMAIL_FROM ||
        process.env.LEAD_FROM_EMAIL ||
        `${SITE_NAME} <onboarding@resend.dev>`,
      to: [to],
      subject: `Marketplace lead ${leadId}: ${lead.postcode}`,
      text: [
        `New anonymised marketplace lead.`,
        `Lead ID: ${leadId}`,
        `Postcode area stored; contact held until buyer approval.`,
        `Interest: ${lead.interest}`,
        lead.shareUrl ? `Share URL: ${lead.shareUrl}` : null,
        attrLines.length ? "" : null,
        ...attrLines,
      ]
        .filter((line): line is string => line !== null)
        .join("\n"),
    });
  } catch (err) {
    console.warn("[lead:ops-notify]", err);
  }
}
