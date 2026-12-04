import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requestContact } from "@/lib/marketplace";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  let body: { leadId?: string; message?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (!body.leadId) {
    return NextResponse.json({ error: "leadId required." }, { status: 400 });
  }

  const result = await requestContact({
    userId: session.user.id,
    leadId: body.leadId,
    message: body.message,
  });

  if (!result.ok) {
    const retryAfter =
      "retryAfterSeconds" in result && typeof result.retryAfterSeconds === "number"
        ? result.retryAfterSeconds
        : undefined;
    return NextResponse.json(
      { error: result.error },
      {
        status: result.status ?? 400,
        headers: retryAfter
          ? { "Retry-After": String(retryAfter) }
          : undefined,
      },
    );
  }

  return NextResponse.json({
    ok: true,
    requestId: result.requestId,
    status: result.status,
    already: "already" in result ? result.already : false,
  });
}
