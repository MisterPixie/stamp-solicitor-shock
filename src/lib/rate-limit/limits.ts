/**
 * Daily abuse soft-caps (UTC day). Firm plan contact requests stay “unlimited”
 * commercially; this is an anti-scraping / anti-spam ceiling only.
 */
export const RATE_LIMITS = {
  partner_apply: {
    perIp: 8,
    perEmail: 3,
  },
  lead_list: {
    perIp: 30,
    perEmail: 12,
  },
  magic_link: {
    perIp: 30,
    perEmail: 8,
  },
  /** Soft daily cap even when the firm plan allows unlimited contact requests. */
  contact_request: {
    perFirm: 80,
  },
} as const;

export type RateLimitAction = keyof typeof RATE_LIMITS;

export const RATE_LIMIT_MESSAGE =
  "Too many requests. Please try again tomorrow (daily abuse limit).";
