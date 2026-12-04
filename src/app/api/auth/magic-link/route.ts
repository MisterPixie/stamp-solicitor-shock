import { NextResponse } from "next/server";
import { signIn } from "@/lib/auth";
import {
  limitMagicLink,
  rateLimitHeaders,
} from "@/lib/rate-limit";

export async function POST(request: Request) {
  let body: { email?: string; callbackUrl?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email required." }, { status: 400 });
  }

  const limited = await limitMagicLink({ request, email });
  if (!limited.ok) {
    return NextResponse.json(
      { error: limited.error },
      { status: limited.status, headers: rateLimitHeaders(limited) },
    );
  }

  const callbackUrl =
    typeof body.callbackUrl === "string" && body.callbackUrl.startsWith("/")
      ? body.callbackUrl
      : "/inbox";

  try {
    const result = await signIn("resend", {
      email,
      callbackUrl,
      redirect: false,
    });

    if (result && typeof result === "object" && "error" in result && result.error) {
      return NextResponse.json(
        { error: "Couldn’t send the magic link. Check the email and try again." },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth:magic-link]", err);
    return NextResponse.json(
      { error: "Couldn’t send the magic link. Try again shortly." },
      { status: 500 },
    );
  }
}
