import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { applyForFirm, type FirmApplicationInput } from "@/lib/firm-verification";
import { limitPartnerApply, rateLimitHeaders } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const session = await auth();

  let body: FirmApplicationInput;
  try {
    body = (await request.json()) as FirmApplicationInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  // Prefer session email when signed in so the seat matches the magic-link user.
  if (session?.user?.email && !body.workEmail) {
    body = { ...body, workEmail: session.user.email };
  }

  const workEmail =
    typeof body.workEmail === "string" ? body.workEmail : session?.user?.email;
  if (workEmail) {
    const limited = await limitPartnerApply({ request, email: workEmail });
    if (!limited.ok) {
      return NextResponse.json(
        { error: limited.error },
        { status: limited.status, headers: rateLimitHeaders(limited) },
      );
    }
  }

  const result = await applyForFirm({
    input: body,
    userId: session?.user?.id,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    firmId: result.firmId,
    slug: result.slug,
    verificationStatus: result.verificationStatus,
    workEmailIsFreeMailer: result.workEmailIsFreeMailer,
    companiesHouseHint: result.companiesHouseHint,
  });
}
