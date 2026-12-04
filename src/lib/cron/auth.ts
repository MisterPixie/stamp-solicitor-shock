/**
 * Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` when CRON_SECRET is set.
 * Manual ops triggers should use the same header.
 */
export function assertCronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    console.error("[cron] CRON_SECRET is not configured");
    return false;
  }

  const header = request.headers.get("authorization");
  if (header === `Bearer ${secret}`) return true;

  // Optional query fallback for local curl (never log the secret).
  const url = new URL(request.url);
  const querySecret = url.searchParams.get("secret");
  return Boolean(querySecret && querySecret === secret);
}
