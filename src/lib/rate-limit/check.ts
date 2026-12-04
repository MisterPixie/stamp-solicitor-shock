import { RATE_LIMIT_MESSAGE, RATE_LIMITS } from "./limits";
import { clientIpFromRequest, normalizeEmail } from "./identity";
import { consumeDailyBucket, type ConsumeResult } from "./store";

export type RateLimitDenial = {
  ok: false;
  error: string;
  status: 429;
  retryAfterSeconds: number;
};

export type RateLimitAllow = { ok: true };

function denialFrom(result: Extract<ConsumeResult, { ok: false }>): RateLimitDenial {
  return {
    ok: false,
    error: RATE_LIMIT_MESSAGE,
    status: 429,
    retryAfterSeconds: result.retryAfterSeconds,
  };
}

async function enforce(
  checks: Array<Promise<ConsumeResult>>,
): Promise<RateLimitAllow | RateLimitDenial> {
  if (!process.env.DATABASE_URL) {
    // Dev / demo without Neon — skip soft caps.
    return { ok: true };
  }

  const results = await Promise.all(checks);
  const blocked = results.find((r): r is Extract<ConsumeResult, { ok: false }> => !r.ok);
  if (blocked) return denialFrom(blocked);
  return { ok: true };
}

export async function limitPartnerApply(opts: {
  request: Request;
  email: string;
}): Promise<RateLimitAllow | RateLimitDenial> {
  const ip = clientIpFromRequest(opts.request);
  const email = normalizeEmail(opts.email);
  const limits = RATE_LIMITS.partner_apply;
  return enforce([
    consumeDailyBucket({
      action: "partner_apply",
      subjectType: "ip",
      subject: ip,
      limit: limits.perIp,
    }),
    consumeDailyBucket({
      action: "partner_apply",
      subjectType: "email",
      subject: email,
      limit: limits.perEmail,
    }),
  ]);
}

export async function limitLeadList(opts: {
  request: Request;
  email: string;
}): Promise<RateLimitAllow | RateLimitDenial> {
  const ip = clientIpFromRequest(opts.request);
  const email = normalizeEmail(opts.email);
  const limits = RATE_LIMITS.lead_list;
  return enforce([
    consumeDailyBucket({
      action: "lead_list",
      subjectType: "ip",
      subject: ip,
      limit: limits.perIp,
    }),
    consumeDailyBucket({
      action: "lead_list",
      subjectType: "email",
      subject: email,
      limit: limits.perEmail,
    }),
  ]);
}

export async function limitMagicLink(opts: {
  request: Request;
  email: string;
}): Promise<RateLimitAllow | RateLimitDenial> {
  const ip = clientIpFromRequest(opts.request);
  const email = normalizeEmail(opts.email);
  const limits = RATE_LIMITS.magic_link;
  return enforce([
    consumeDailyBucket({
      action: "magic_link",
      subjectType: "ip",
      subject: ip,
      limit: limits.perIp,
    }),
    consumeDailyBucket({
      action: "magic_link",
      subjectType: "email",
      subject: email,
      limit: limits.perEmail,
    }),
  ]);
}

/** Soft daily firm cap — applies even on an “unlimited” contact-request plan. */
export async function limitContactRequest(opts: {
  firmId: string;
}): Promise<RateLimitAllow | RateLimitDenial> {
  const limits = RATE_LIMITS.contact_request;
  return enforce([
    consumeDailyBucket({
      action: "contact_request",
      subjectType: "firm",
      subject: opts.firmId,
      limit: limits.perFirm,
    }),
  ]);
}

export function rateLimitHeaders(denial: RateLimitDenial): HeadersInit {
  return {
    "Retry-After": String(denial.retryAfterSeconds),
  };
}
