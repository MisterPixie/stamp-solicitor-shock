import { NextResponse } from "next/server";
import { parseLeadBody, storeLead } from "@/lib/leads";
import { limitLeadList, rateLimitHeaders } from "@/lib/rate-limit";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = parseLeadBody(raw);
  if (!parsed.ok) {
    if (parsed.error === "spam") {
      // Silent success for bots that fill the honeypot.
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const limited = await limitLeadList({
    request,
    email: parsed.lead.email,
  });
  if (!limited.ok) {
    return NextResponse.json(
      { error: limited.error },
      { status: limited.status, headers: rateLimitHeaders(limited) },
    );
  }

  const result = await storeLead(parsed.lead);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status ?? 500 },
    );
  }

  return NextResponse.json({ ok: true, via: result.via });
}
