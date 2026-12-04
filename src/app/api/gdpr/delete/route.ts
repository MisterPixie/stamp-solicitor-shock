import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requestBuyerErasure } from "@/lib/gdpr";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  let body: { confirm?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const result = await requestBuyerErasure({
    userId: session.user.id,
    email: session.user.email,
    confirm: Boolean(body.confirm),
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json({
    ok: true,
    requestId: result.requestId,
    leadsMarked: result.leadsMarked,
    alreadyPending: result.alreadyPending,
    purgeAfterDays: result.purgeAfterDays,
  });
}
