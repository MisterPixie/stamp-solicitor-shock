export type LeadInterest = "conveyancer" | "broker" | "both";

/** Traffic / affiliate attribution captured from the URL (and session). */
export type LeadAttribution = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  /** Optional partner / affiliate key from `?partner=` or `?ref=` — never invented server-side. */
  partnerKey?: string;
  landingPath?: string;
};

export type LeadPayload = {
  name: string;
  email: string;
  phone?: string;
  postcode: string;
  interest: LeadInterest;
  attachSummary: boolean;
  summary?: string;
  shareUrl?: string;
  consent: boolean;
  attribution: LeadAttribution;
  /** Honeypot — must stay empty */
  company?: string;
};

/**
 * Partner / affiliate route — IDs and destinations come only from env.
 * Never hardcode partner IDs in source.
 * Marketplace browse is the primary partner path; these routes remain for ops tooling.
 */
export type PartnerRoute = {
  id: string;
  email?: string;
  webhookUrl?: string;
  /** If set, lead interest must be compatible with one of these. */
  interests?: LeadInterest[];
  /**
   * Match against utm_source / partner / ref (case-insensitive).
   * If set, at least one attribution source must match.
   */
  sources?: string[];
  utmMedium?: string[];
  utmCampaign?: string[];
};

export type LeadDeliveryVia =
  | "marketplace"
  | "resend"
  | "formspree"
  | "partner-webhook"
  | "partner-email"
  | "dev-log";

export type LeadStoreResult =
  | {
      ok: true;
      via: LeadDeliveryVia | LeadDeliveryVia[];
      partnerIds?: string[];
      fallback?: boolean;
      leadId?: string;
    }
  | { ok: false; error: string; status?: number };
