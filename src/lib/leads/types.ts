export type LeadInterest = "conveyancer" | "broker" | "both";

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
  /** Honeypot — must stay empty */
  company?: string;
};

export type LeadStoreResult =
  | { ok: true; via: "resend" | "formspree" | "dev-log" }
  | { ok: false; error: string; status?: number };
