import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { resolveContactRequest } from "@/lib/marketplace";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await resolveContactRequest({
    userId: session.user.id,
    buyerEmail: session.user.email,
    requestId: id,
    decision: "approved",
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status ?? 400 },
    );
  }

  return NextResponse.json({ ok: true, status: result.status });
}
