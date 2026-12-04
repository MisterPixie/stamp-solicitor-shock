import { normalizeAttribution } from "./attribution";
import type { LeadInterest, LeadPayload } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** UK postcodes — loose (allows spaces / case) */
const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const INTERESTS: LeadInterest[] = ["conveyancer", "broker", "both"];

export function parseLeadBody(raw: unknown):
  | { ok: true; lead: LeadPayload }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request body." };
  }

  const body = raw as Record<string, unknown>;
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const postcode = String(body.postcode ?? "").trim().toUpperCase();
  const interest = String(body.interest ?? "both") as LeadInterest;
  const attachSummary = Boolean(body.attachSummary);
  const summary = String(body.summary ?? "").trim();
  const shareUrl = String(body.shareUrl ?? "").trim();
  const consent = Boolean(body.consent);
  const company = String(body.company ?? "").trim();
  const attribution = normalizeAttribution(
    (body.attribution && typeof body.attribution === "object"
      ? (body.attribution as Record<string, unknown>)
      : body) as Record<string, unknown>,
  );

  if (company) {
    // Honeypot filled — pretend success upstream by returning a soft reject
    // that the route can treat as spam without tipping bots off.
    return { ok: false, error: "spam" };
  }

  if (!name || name.length < 2) {
    return { ok: false, error: "Please enter your name." };
  }
  if (!email || !EMAIL_RE.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!postcode || !POSTCODE_RE.test(postcode)) {
    return { ok: false, error: "Please enter a valid UK postcode." };
  }
  if (!INTERESTS.includes(interest)) {
    return { ok: false, error: "Please choose who you’d like a quote from." };
  }
  if (!consent) {
    return {
      ok: false,
      error: "Please confirm you’re happy to be contacted about a quote.",
    };
  }
  if (attachSummary && !summary) {
    return { ok: false, error: "Deal summary is missing — try again." };
  }
  if (phone && phone.length > 40) {
    return { ok: false, error: "Phone number looks too long." };
  }

  return {
    ok: true,
    lead: {
      name,
      email,
      phone: phone || undefined,
      postcode,
      interest,
      attachSummary,
      summary: attachSummary ? summary : undefined,
      shareUrl: shareUrl || undefined,
      consent,
      attribution,
    },
  };
}
