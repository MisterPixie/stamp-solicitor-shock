import type { LeadAttribution } from "./types";

const STORAGE_KEY = "sss_lead_attribution";

const ATTR_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "partner",
  "ref",
] as const;

function clean(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, 200);
  return trimmed || undefined;
}

/** Map raw query / body fields into a typed attribution object. */
export function normalizeAttribution(
  raw: Record<string, unknown> | null | undefined,
): LeadAttribution {
  if (!raw) return {};

  const utmSource = clean(raw.utmSource ?? raw.utm_source);
  const utmMedium = clean(raw.utmMedium ?? raw.utm_medium);
  const utmCampaign = clean(raw.utmCampaign ?? raw.utm_campaign);
  const utmContent = clean(raw.utmContent ?? raw.utm_content);
  const utmTerm = clean(raw.utmTerm ?? raw.utm_term);
  const partnerKey = clean(raw.partnerKey ?? raw.partner ?? raw.ref);
  const landingPath = clean(raw.landingPath ?? raw.landing_path);

  const out: LeadAttribution = {};
  if (utmSource) out.utmSource = utmSource;
  if (utmMedium) out.utmMedium = utmMedium;
  if (utmCampaign) out.utmCampaign = utmCampaign;
  if (utmContent) out.utmContent = utmContent;
  if (utmTerm) out.utmTerm = utmTerm;
  if (partnerKey) out.partnerKey = partnerKey;
  if (landingPath) out.landingPath = landingPath;
  return out;
}

function readStored(): LeadAttribution {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return normalizeAttribution(JSON.parse(raw) as Record<string, unknown>);
  } catch {
    return {};
  }
}

function writeStored(attr: LeadAttribution) {
  if (typeof window === "undefined") return;
  try {
    if (Object.keys(attr).length === 0) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(attr));
  } catch {
    // Ignore quota / private mode.
  }
}

/**
 * Capture UTM / partner / ref from the current URL into sessionStorage,
 * merging with any earlier visit in this tab. Call on lead-form mount.
 */
export function captureAttributionFromUrl(): LeadAttribution {
  if (typeof window === "undefined") return {};

  const params = new URLSearchParams(window.location.search);
  const fromUrl: Record<string, unknown> = {};
  for (const key of ATTR_KEYS) {
    const value = params.get(key);
    if (value) fromUrl[key] = value;
  }
  if (window.location.pathname) {
    fromUrl.landing_path = window.location.pathname + window.location.search;
  }

  const next = {
    ...readStored(),
    ...normalizeAttribution(fromUrl),
  };
  writeStored(next);
  return next;
}

/** Best-effort source key used for partner matching. */
export function attributionSourceKey(attr: LeadAttribution): string | undefined {
  return attr.partnerKey || attr.utmSource;
}

export function formatAttributionLines(attr: LeadAttribution): string[] {
  const lines: string[] = [];
  if (attr.utmSource) lines.push(`utm_source: ${attr.utmSource}`);
  if (attr.utmMedium) lines.push(`utm_medium: ${attr.utmMedium}`);
  if (attr.utmCampaign) lines.push(`utm_campaign: ${attr.utmCampaign}`);
  if (attr.utmContent) lines.push(`utm_content: ${attr.utmContent}`);
  if (attr.utmTerm) lines.push(`utm_term: ${attr.utmTerm}`);
  if (attr.partnerKey) lines.push(`partner/ref: ${attr.partnerKey}`);
  if (attr.landingPath) lines.push(`landing: ${attr.landingPath}`);
  return lines;
}
