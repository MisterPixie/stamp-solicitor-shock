export const instant = false;

import { redirect } from "next/navigation";
import { requirePartnerSession } from "@/lib/auth/guards";
import { isFirmApproved } from "@/lib/firm-verification";
import { partnerNav } from "@/lib/partner/nav";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { PendingVerificationPanel } from "@/components/partner/PendingVerificationPanel";

export const metadata = {
  title: "Verification pending",
  robots: { index: false, follow: false },
};

export default async function PartnerPendingPage() {
  const { session, firm } = await requirePartnerSession();
  if (isFirmApproved(firm.verificationStatus)) {
    redirect("/partner");
  }

  return (
    <PortalShell
      title={firm.name}
      email={session.user.email}
      nav={partnerNav()}
    >
      <PendingVerificationPanel firm={firm} />
    </PortalShell>
  );
}
