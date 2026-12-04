import { DemoPortalShell } from "@/components/marketplace/DemoPortalShell";
import { LeadBrowseList } from "@/components/partner/LeadBrowseList";
import { partnerNav } from "@/lib/partner/nav";
import {
  DEMO_FIRM_NAME,
  DEMO_PARTNER_EMAIL,
  demoAnonymisedLeads,
} from "@/lib/demo/sample-data";

export const metadata = {
  title: "Demo · Partner leads",
  robots: { index: false, follow: false },
};

/** Visual preview of partner anonymised leads — no Neon/Auth/Stripe required. */
export default function DemoPartnerPage() {
  return (
    <DemoPortalShell
      title={DEMO_FIRM_NAME}
      email={DEMO_PARTNER_EMAIL}
      nav={partnerNav("/demo/partner")}
    >
      <header className="portal-header">
        <h1>Anonymised leads</h1>
        <p>
          Browse deals without contact details. Request contact while subscribed —
          buyers approve before you see email or phone.
        </p>
      </header>

      <LeadBrowseList leads={demoAnonymisedLeads} />
    </DemoPortalShell>
  );
}
