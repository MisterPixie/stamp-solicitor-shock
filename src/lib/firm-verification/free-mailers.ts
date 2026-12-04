/**
 * Common free / consumer mail domains. Firm applications using these
 * still submit, but we flag workEmailIsFreeMailer for Ryan's review.
 */
const FREE_MAILER_DOMAINS = new Set(
  [
    "gmail.com",
    "googlemail.com",
    "hotmail.com",
    "hotmail.co.uk",
    "outlook.com",
    "outlook.co.uk",
    "live.com",
    "live.co.uk",
    "msn.com",
    "yahoo.com",
    "yahoo.co.uk",
    "ymail.com",
    "icloud.com",
    "me.com",
    "mac.com",
    "aol.com",
    "protonmail.com",
    "proton.me",
    "pm.me",
    "mail.com",
    "gmx.com",
    "gmx.co.uk",
    "btinternet.com",
    "sky.com",
    "virginmedia.com",
    "ntlworld.com",
    "talktalk.net",
    "zoho.com",
    "yandex.com",
    "hey.com",
  ].map((d) => d.toLowerCase()),
);

export function emailDomain(email: string): string | null {
  const at = email.lastIndexOf("@");
  if (at < 0) return null;
  const domain = email.slice(at + 1).trim().toLowerCase();
  return domain.includes(".") ? domain : null;
}

export function isFreeMailerDomain(domain: string | null | undefined): boolean {
  if (!domain) return false;
  return FREE_MAILER_DOMAINS.has(domain.trim().toLowerCase());
}

export function isFreeMailerEmail(email: string): boolean {
  return isFreeMailerDomain(emailDomain(email));
}
