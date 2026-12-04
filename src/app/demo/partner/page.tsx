import Link from "next/link";
import { DemoPortalShell } from "@/components/marketplace/DemoPortalShell";
import { RequestContactButton } from "@/components/partner/RequestContactButton";
import { BillingActions } from "@/components/partner/BillingActions";
import {
  DEMO_FIRM_NAME,
  DEMO_PARTNER_EMAIL,
  demoAnonymisedLeads,
  demoBilling,
} from "@/lib/demo/sample-data";

export const metadata = {
  title: "Demo · Partner leads",
  robots: { index: false, follow: false },
};

/**
 * Visual preview of partner browse + seats billing — no Neon/Auth/Stripe required.
 */
export default function DemoPartnerPage() {
  return (
    <DemoPortalShell
      title={DEMO_FIRM_NAME}
      email={DEMO_PARTNER_EMAIL}
      nav={[
        { href: "/demo/partner", label: "Browse leads" },
        { href: "/demo/partner#billing", label: "Billing & seats" },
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

      <section className="portal-section pricing-card" style={{ marginBottom: "1.25rem" }}>
        <p style={{ margin: 0 }}>
          Subscription <strong>{demoBilling.status}</strong> ·{" "}
          <strong>{demoBilling.seatLimit} seats</strong> · about{" "}
          <strong>£{demoBilling.monthlyTotalGbp}/mo</strong>
          {" · "}
          <Link href="#billing">Manage billing</Link>
        </p>
      </section>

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
            {demoAnonymisedLeads.map((lead) => (
              <tr key={lead.id}>
                <td>
                  <span>{lead.postcodeArea}</span>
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

      <section id="billing" className="portal-section pricing-card" style={{ marginTop: "1.5rem" }}>
        <h2>Billing & seats</h2>
        <ul className="pricing-list">
          <li>
            Firm plan: <strong>£{demoBilling.firmMonthlyGbp}/mo</strong> (includes 1
            seat)
          </li>
          <li>
            Extra seats: <strong>£{demoBilling.seatMonthlyGbp}/mo</strong> each
          </li>
          <li>
            Current seats: <strong>{demoBilling.seatLimit}</strong> → about{" "}
            <strong>£{demoBilling.monthlyTotalGbp}/mo</strong>
          </li>
          <li>
            Status: <strong>{demoBilling.status}</strong>
          </li>
        </ul>
        <BillingActions hasCustomer defaultSeats={demoBilling.seatLimit} />
      </section>
    </DemoPortalShell>
  );
}
