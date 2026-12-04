import { attributionSourceKey } from "./attribution";
import type { LeadAttribution, LeadInterest, LeadPayload, PartnerRoute } from "./types";

const INTERESTS: LeadInterest[] = ["conveyancer", "broker", "both"];

function asStringList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list = value
    .map((item) => String(item ?? "").trim())
    .filter(Boolean)
    .map((item) => item.slice(0, 120));
  return list.length ? list : undefined;
}

function asInterestList(value: unknown): LeadInterest[] | undefined {
  const list = asStringList(value);
  if (!list) return undefined;
  const interests = list.filter((item): item is LeadInterest =>
    INTERESTS.includes(item as LeadInterest),
  );
  return interests.length ? interests : undefined;
}

function asOptionalUrl(value: unknown): string | undefined {
  const raw = String(value ?? "").trim();
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function asOptionalEmail(value: unknown): string | undefined {
  const raw = String(value ?? "").trim();
  if (!raw || !raw.includes("@") || raw.length > 200) return undefined;
  return raw;
}

function parsePartner(raw: unknown): PartnerRoute | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const id = String(row.id ?? "").trim().slice(0, 80);
  // Partner IDs must come from env — skip blank / placeholder-looking empties.
  if (!id) return null;

  const email = asOptionalEmail(row.email);
  const webhookUrl = asOptionalUrl(row.webhookUrl ?? row.webhook);
  if (!email && !webhookUrl) return null;

  const partner: PartnerRoute = { id };
  if (email) partner.email = email;
  if (webhookUrl) partner.webhookUrl = webhookUrl;

  const interests = asInterestList(row.interests);
  if (interests) partner.interests = interests;

  const sources = asStringList(row.sources ?? row.utmSources);
  if (sources) partner.sources = sources;

  const utmMedium = asStringList(row.utmMedium ?? row.utmMediums);
  if (utmMedium) partner.utmMedium = utmMedium;

  const utmCampaign = asStringList(row.utmCampaign ?? row.utmCampaigns);
  if (utmCampaign) partner.utmCampaign = utmCampaign;

  // Require at least one routing filter so a bare destination cannot siphon every lead.
  if (!partner.sources && !partner.interests && !partner.utmMedium && !partner.utmCampaign) {
    return null;
  }

  return partner;
}

/**
 * Load partner routes from `LEAD_PARTNERS_JSON` only.
 * Returns [] when unset / invalid — callers fall back to Ryan (`LEAD_TO_EMAIL`).
 * Does not invent partner IDs.
 */
export function loadPartnerRoutes(
  envJson: string | undefined = process.env.LEAD_PARTNERS_JSON,
): PartnerRoute[] {
  if (!envJson?.trim()) return [];
  try {
    const parsed = JSON.parse(envJson) as unknown;
    const rows = Array.isArray(parsed)
      ? parsed
      : parsed &&
          typeof parsed === "object" &&
          Array.isArray((parsed as { partners?: unknown }).partners)
        ? (parsed as { partners: unknown[] }).partners
        : null;
    if (!rows) return [];

    const seen = new Set<string>();
    const partners: PartnerRoute[] = [];
    for (const row of rows) {
      const partner = parsePartner(row);
      if (!partner) continue;
      const key = partner.id.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      partners.push(partner);
    }
    return partners;
  } catch {
    console.error("[leads] LEAD_PARTNERS_JSON is not valid JSON — ignoring partners.");
    return [];
  }
}

function includesCI(list: string[] | undefined, value: string | undefined): boolean {
  if (!list || list.length === 0) return true; // filter not configured
  if (!value) return false;
  const needle = value.toLowerCase();
  return list.some((item) => item.toLowerCase() === needle);
}

function interestCompatible(
  leadInterest: LeadInterest,
  allowed: LeadInterest[] | undefined,
): boolean {
  if (!allowed || allowed.length === 0) return true;
  if (allowed.includes(leadInterest)) return true;
  // Lead asked for both → may still introduce a single-specialism partner.
  if (leadInterest === "both") {
    return allowed.includes("conveyancer") || allowed.includes("broker");
  }
  return false;
}

function partnerMatches(
  partner: PartnerRoute,
  lead: LeadPayload,
  attr: LeadAttribution,
): boolean {
  if (!interestCompatible(lead.interest, partner.interests)) return false;
  if (!includesCI(partner.utmMedium, attr.utmMedium)) return false;
  if (!includesCI(partner.utmCampaign, attr.utmCampaign)) return false;

  if (partner.sources && partner.sources.length > 0) {
    const source = attributionSourceKey(attr);
    if (!includesCI(partner.sources, source)) return false;
  }

  return true;
}

/**
 * Prefer source-keyed partners (utm / partner / ref). If none match, use
 * interest-only partners. Empty result → Ryan email fallback.
 */
export function matchPartners(
  lead: LeadPayload,
  partners: PartnerRoute[] = loadPartnerRoutes(),
): PartnerRoute[] {
  if (partners.length === 0) return [];

  const attr = lead.attribution ?? {};
  const matched = partners.filter((partner) => partnerMatches(partner, lead, attr));
  if (matched.length === 0) return [];

  const source = attributionSourceKey(attr);
  if (source) {
    const bySource = matched.filter(
      (partner) =>
        partner.sources?.some((item) => item.toLowerCase() === source.toLowerCase()),
    );
    if (bySource.length > 0) return bySource;
  }

  return matched;
}
