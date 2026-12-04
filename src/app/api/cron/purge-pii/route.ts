import { NextResponse } from "next/server";
import { assertCronAuthorized } from "@/lib/cron/auth";
import { purgeScheduledLeadPii } from "@/lib/gdpr/purge";
import { pruneStaleRateLimitCounters } from "@/lib/rate-limit";

/**
 * Vercel Cron: scrub encrypted lead PII after the GDPR erasure schedule window.
 * Configure in vercel.json; authorize with CRON_SECRET.
 */
export async function GET(request: Request) {
  if (!assertCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured." },
      { status: 503 },
    );
  }

  try {
    const result = await purgeScheduledLeadPii();
    await pruneStaleRateLimitCounters();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[cron:purge-pii]", err);
    return NextResponse.json(
      { error: "Purge job failed." },
      { status: 500 },
    );
  }
}

/** Allow manual POST with the same auth (ops / local). */
export async function POST(request: Request) {
  return GET(request);
}
