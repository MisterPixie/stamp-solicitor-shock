export const instant = false;

import { auth } from "@/lib/auth";
import {
  checkPartnerAdminAccess,
  deserializeRegions,
  isPartnerAdminEmail,
  listFirmsForAdmin,
  regionLabels,
} from "@/lib/firm-verification";
import { FirmAdminList, type AdminFirmRow } from "@/components/admin/FirmAdminList";

export const metadata = {
  title: "Admin · Firm verification",
  robots: { index: false, follow: false },
};

export default async function AdminFirmsPage({
  searchParams,
}: {
  searchParams: Promise<{ secret?: string }>;
}) {
  const params = await searchParams;
  const session = await auth();
  const hasSessionAdmin = isPartnerAdminEmail(session?.user?.email);
  const access = checkPartnerAdminAccess({
    email: session?.user?.email,
    secret: params.secret,
  });

  let firms: AdminFirmRow[] = [];
  let gateError: string | null = null;

  if (access.ok) {
    const rows = await listFirmsForAdmin();
    firms = rows.map((firm) => ({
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
    }));
  } else if (access.status === 503) {
    gateError = access.error;
  }

  return (
    <div className="portal-main admin-page">
      <header className="portal-header">
        <h1>Firm verification</h1>
        <p>
          Approve or reject partner applications. Pending firms cannot browse
          leads or invite seats.
        </p>
      </header>

      {gateError ? (
        <div className="portal-empty">
          <p>{gateError}</p>
        </div>
      ) : !access.ok ? (
        <form className="portal-card" method="get">
          <p className="portal-copy">
            Enter the admin secret, or sign in with an allowlisted email (
            <code>PARTNER_ADMIN_EMAILS</code>).
          </p>
          <label className="lead-field">
            <span>Admin secret</span>
            <input
              type="password"
              name="secret"
              required
              placeholder="PARTNER_ADMIN_SECRET"
              autoComplete="off"
            />
          </label>
          <button type="submit" className="btn primary">
            Unlock admin
          </button>
        </form>
      ) : (
        <FirmAdminList
          initialFirms={firms}
          hasSessionAdmin={hasSessionAdmin}
          unlockSecret={params.secret || ""}
        />
      )}
    </div>
  );
}
