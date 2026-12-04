import { DemoPortalShell } from "@/components/marketplace/DemoPortalShell";
import { BillingActions } from "@/components/partner/BillingActions";
import { InviteMemberForm } from "@/components/partner/InviteMemberForm";
import { MemberList } from "@/components/partner/MemberList";
import { partnerNav } from "@/lib/partner/nav";
import {
  DEMO_FIRM_NAME,
  DEMO_PARTNER_EMAIL,
  demoBilling,
  demoMembers,
} from "@/lib/demo/sample-data";

export const metadata = {
  title: "Demo · Billing & seats",
  robots: { index: false, follow: false },
};

/**
 * Visual preview of billing + seat invite — sample members, no Stripe/DB.
 * Invite form is interactive against the real API (will 401 without session).
 */
export default function DemoPartnerBillingPage() {
  const seatsUsed = demoMembers.length;

  return (
    <DemoPortalShell
      title={DEMO_FIRM_NAME}
      email={DEMO_PARTNER_EMAIL}
      nav={partnerNav("/demo/partner")}
    >
      <header className="portal-header">
        <h1>Billing & seats</h1>
        <p>
          Firm plan via Stripe — commercially unlimited contact requests (a
          daily abuse soft-cap still applies). Seats are billed separately;
          members consume a seat.
        </p>
      </header>

      <section className="portal-section plan-summary">
        <div className="plan-summary-grid">
          <div className="plan-stat">
            <span className="plan-stat-label">Plan</span>
            <strong className="plan-stat-value">
              £{demoBilling.firmMonthlyGbp}/mo
            </strong>
            <span className="plan-stat-hint">Includes 1 seat</span>
          </div>
          <div className="plan-stat">
            <span className="plan-stat-label">Seats</span>
            <strong className="plan-stat-value">
              {seatsUsed}/{demoBilling.seatLimit}
            </strong>
            <span className="plan-stat-hint">
              Extra £{demoBilling.seatMonthlyGbp}/mo each
            </span>
          </div>
          <div className="plan-stat">
            <span className="plan-stat-label">Est. total</span>
            <strong className="plan-stat-value">
              £{demoBilling.monthlyTotalGbp}/mo
            </strong>
            <span className="plan-stat-hint">Status: {demoBilling.status}</span>
          </div>
        </div>

        <BillingActions hasCustomer defaultSeats={demoBilling.seatLimit} />
      </section>

      <section className="portal-section members-card">
        <div className="members-card-head">
          <h2>Team members</h2>
          <p className="muted">
            Invite by email to assign a seat. Buy extra seats in Stripe first if
            you&apos;re full.
          </p>
        </div>
        <MemberList members={demoMembers} />
        <InviteMemberForm
          seatsUsed={seatsUsed}
          seatLimit={demoBilling.seatLimit}
        />
      </section>
    </DemoPortalShell>
  );
}
