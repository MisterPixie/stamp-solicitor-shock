export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePartnerSession } from "@/lib/auth/guards";
import { listAnonymisedLeads } from "@/lib/marketplace";
import { firmHasActiveSubscription } from "@/lib/billing";
import { isFirmApproved } from "@/lib/firm-verification";
import { partnerNav } from "@/lib/partner/nav";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { LeadBrowseList } from "@/components/partner/LeadBrowseList";

export default async function PartnerHomePage() {
  const { session, firm } = await requirePartnerSession();

  if (!isFirmApproved(firm.verificationStatus)) {
    redirect("/partner/pending");
  }

  const active = firmHasActiveSubscription(firm.stripeSubscriptionStatus);
  const leads = active ? await listAnonymisedLeads(firm.id) : [];

  return (
    <PortalShell
      title={firm.name}
      email={session.user.email}
      nav={partnerNav()}
    >
      <header className="portal-header">
        <h1>Anonymised leads</h1>
        <p>
          Browse deals without contact details. Request contact while subscribed —
          buyers approve before you see email or phone.
        </p>
      </header>

      {!active ? (
        <div className="portal-empty">
          <p>Subscribe to browse leads and send contact requests.</p>
          <Link href="/partner/billing" className="btn primary">
            Set up billing
          </Link>
        </div>
      ) : leads.length === 0 ? (
        <div className="portal-empty">
          <p>No open leads right now. Check back soon.</p>
        </div>
      ) : (
        <LeadBrowseList
          leads={leads.map((lead) => ({
            ...lead,
            href: `/partner/leads/${lead.id}`,
          }))}
        />
      )}
    </PortalShell>
  );
}
