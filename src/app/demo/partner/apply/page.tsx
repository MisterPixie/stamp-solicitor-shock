import { FirmApplyForm } from "@/components/partner/FirmApplyForm";
import { LegalLinks } from "@/components/legal";

export const metadata = {
  title: "Demo · Partner firm apply",
  robots: { index: false, follow: false },
};

/** Visual preview of verification-gated firm onboarding — no DB writes. */
export default function DemoPartnerApplyPage() {
  return (
    <div className="portal-page apply-page">
      <FirmApplyForm demo />
      <p className="portal-fine">Demo only — nothing is submitted.</p>
      <LegalLinks className="legal-links legal-links-portal" />
    </div>
  );
}
