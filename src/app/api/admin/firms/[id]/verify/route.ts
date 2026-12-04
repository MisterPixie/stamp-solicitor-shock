import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  checkPartnerAdminAccess,
  setFirmVerification,
} from "@/lib/firm-verification";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const session = await auth();

  let body: { status?: "approved" | "rejected"; notes?: string; secret?: string } =
    {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  const secret = request.headers.get("x-admin-secret") || body.secret || null;
  const access = checkPartnerAdminAccess({
    email: session?.user?.email,
    secret,
  });
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  if (body.status !== "approved" && body.status !== "rejected") {
    return NextResponse.json(
      { error: "status must be approved or rejected." },
      { status: 400 },
    );
  }

  const verifiedBy =
    session?.user?.email ||
    (secret ? "admin-secret" : "admin");

  const result = await setFirmVerification({
    firmId: id,
    status: body.status,
    verifiedBy,
    notes: body.notes,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true, firmId: result.firmId, status: result.status });
}
