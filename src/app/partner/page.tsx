export const instant = false;

import Link from "next/link";
import { requirePartnerSession } from "@/lib/auth/guards";
import { listAnonymisedLeads } from "@/lib/marketplace";
import { firmHasActiveSubscription } from "@/lib/billing";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { RequestContactButton } from "@/components/partner/RequestContactButton";

export default async function PartnerHomePage() {
  const { session, firm } = await requirePartnerSession();
  const active = firmHasActiveSubscription(firm.stripeSubscriptionStatus);
  const leads = active ? await listAnonymisedLeads(firm.id) : [];

  return (
    <PortalShell
      title={firm.name}
      email={session.user.email}
      nav={[
        { href: "/partner", label: "Browse leads" },
        { href: "/partner/billing", label: "Billing & seats" },
      ]}
    >
      <header className="portal-header">
        <h1>Anonymised leads</h1>
        <p>
          Browse calculator deals without contact details. Request contact —
          unlimited while subscribed. Buyer must approve before you see email /
          phone.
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
        <div className="lead-table-wrap">
          <table className="lead-table">
            <thead>
              <tr>
                <th>Area</th>
                <th>Price band</th>
                <th>Interest</th>
                <th>Type</th>
                <th>Listed</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <Link href={`/partner/leads/${lead.id}`}>
                      {lead.postcodeArea}
                    </Link>
                    {lead.nation ? (
                      <span className="muted"> · {lead.nation}</span>
                    ) : null}
                  </td>
                  <td>{lead.priceBandLabel}</td>
                  <td>{lead.interest}</td>
                  <td>{lead.purchaseType || "—"}</td>
                  <td>{lead.createdAt.toLocaleDateString("en-GB")}</td>
                  <td>
                    <RequestContactButton
                      leadId={lead.id}
                      status={lead.requestStatus}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PortalShell>
  );
}
