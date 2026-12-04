/** Best-effort client IP behind Vercel / proxies. */
export function clientIpFromRequest(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** UTC calendar day key for fixed daily windows. */
export function utcDayKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function utcDayStart(now: Date = new Date()): Date {
  const iso = `${utcDayKey(now)}T00:00:00.000Z`;
  return new Date(iso);
}
