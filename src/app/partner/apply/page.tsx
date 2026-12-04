export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getFirmForUser } from "@/lib/billing";
import { isFirmApproved } from "@/lib/firm-verification";
import { LegalLinks } from "@/components/legal";
import { FirmApplyForm } from "@/components/partner/FirmApplyForm";

export const metadata = {
  title: "Apply as a partner firm",
  robots: { index: false, follow: false },
};

export default async function PartnerApplyPage() {
  const session = await auth();
  if (session?.user?.id) {
    const membership = await getFirmForUser(session.user.id);
    if (membership) {
      redirect(
        isFirmApproved(membership.firm.verificationStatus)
          ? "/partner"
          : "/partner/pending",
      );
    }
  }

  return (
    <div className="portal-page apply-page">
      <FirmApplyForm defaultEmail={session?.user?.email ?? ""} />
      <p className="portal-fine">
        Already verified? <Link href="/partner/login">Partner login</Link>
      </p>
      <LegalLinks className="legal-links legal-links-portal" />
    </div>
  );
}
