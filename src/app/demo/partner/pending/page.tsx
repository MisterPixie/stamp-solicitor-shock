import { DemoPortalShell } from "@/components/marketplace/DemoPortalShell";
import { PendingVerificationPanel } from "@/components/partner/PendingVerificationPanel";
import { partnerNav } from "@/lib/partner/nav";
import {
  DEMO_FIRM_NAME,
  DEMO_PARTNER_EMAIL,
} from "@/lib/demo/sample-data";

export const metadata = {
  title: "Demo · Partner verification pending",
  robots: { index: false, follow: false },
};

/** Visual preview of the pending verification gate. */
export default function DemoPartnerPendingPage() {
  return (
    <DemoPortalShell
      title={DEMO_FIRM_NAME}
      email={DEMO_PARTNER_EMAIL}
      nav={partnerNav("/demo/partner")}
    >
      <PendingVerificationPanel
        firm={{
          name: DEMO_FIRM_NAME,
          verificationStatus: "pending",
          workEmail: DEMO_PARTNER_EMAIL,
          workEmailIsFreeMailer: false,
          companiesHouseNumber: "12345678",
          regulatorType: "sra",
          regulatorNumber: "SRA54321",
          regionsServed: JSON.stringify(["england", "wales"]),
          appliedAt: new Date("2026-03-01T10:00:00Z"),
        }}
        billingHref="/demo/partner/billing"
      />
    </DemoPortalShell>
  );
}
