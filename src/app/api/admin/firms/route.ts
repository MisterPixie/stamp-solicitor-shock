import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  checkPartnerAdminAccess,
  listFirmsForAdmin,
  type FirmVerificationStatus,
} from "@/lib/firm-verification";
import { deserializeRegions, regionLabels } from "@/lib/firm-verification";

export async function GET(request: Request) {
  const session = await auth();
  const secret =
    request.headers.get("x-admin-secret") ||
    new URL(request.url).searchParams.get("secret");

  const access = checkPartnerAdminAccess({
    email: session?.user?.email,
    secret,
  });
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const statusParam = new URL(request.url).searchParams.get("status") as
    | FirmVerificationStatus
    | null;
  const firms = await listFirmsForAdmin(statusParam || undefined);

  return NextResponse.json({
    firms: firms.map((firm) => ({
      id: firm.id,
      name: firm.name,
      slug: firm.slug,
      kind: firm.kind,
      website: firm.website,
      phone: firm.phone,
      regionsServed: regionLabels(deserializeRegions(firm.regionsServed)),
      companiesHouseNumber: firm.companiesHouseNumber,
      regulatorType: firm.regulatorType,
      regulatorNumber: firm.regulatorNumber,
      workEmail: firm.workEmail,
      workEmailDomain: firm.workEmailDomain,
      workEmailIsFreeMailer: firm.workEmailIsFreeMailer,
      verificationStatus: firm.verificationStatus,
      verificationNotes: firm.verificationNotes,
      appliedAt: firm.appliedAt?.toISOString() ?? null,
      verifiedAt: firm.verifiedAt?.toISOString() ?? null,
      verifiedBy: firm.verifiedBy,
      stripeSubscriptionStatus: firm.stripeSubscriptionStatus,
      createdAt: firm.createdAt.toISOString(),
    })),
  });
}
