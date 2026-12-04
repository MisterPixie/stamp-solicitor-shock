/**
 * Admin gate for Ryan: approve/reject pending firms.
 *
 * Auth options (either is enough):
 * 1. `PARTNER_ADMIN_SECRET` — shared secret via `x-admin-secret` header or form field
 * 2. `PARTNER_ADMIN_EMAILS` — comma-separated allowlist matched to signed-in email
 */

function parseAllowlist(raw: string | undefined): Set<string> {
  if (!raw?.trim()) return new Set();
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isPartnerAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return parseAllowlist(process.env.PARTNER_ADMIN_EMAILS).has(
    email.trim().toLowerCase(),
  );
}

export function partnerAdminSecretConfigured(): boolean {
  return Boolean(process.env.PARTNER_ADMIN_SECRET?.trim());
}

export function checkPartnerAdminAccess(opts: {
  email?: string | null;
  secret?: string | null;
}): { ok: true } | { ok: false; error: string; status: number } {
  const expected = process.env.PARTNER_ADMIN_SECRET?.trim();
  const provided = opts.secret?.trim() ?? "";

  if (expected && provided && provided === expected) {
    return { ok: true };
  }

  if (isPartnerAdminEmail(opts.email)) {
    return { ok: true };
  }

  if (!expected && parseAllowlist(process.env.PARTNER_ADMIN_EMAILS).size === 0) {
    return {
      ok: false,
      error:
        "Partner admin is not configured. Set PARTNER_ADMIN_SECRET and/or PARTNER_ADMIN_EMAILS.",
      status: 503,
    };
  }

  return {
    ok: false,
    error: "Admin access required.",
    status: 401,
  };
}
