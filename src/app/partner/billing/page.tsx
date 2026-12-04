export const instant = false;

import { requirePartnerSession } from "@/lib/auth/guards";
import {
  firmHasActiveSubscription,
  listFirmMembers,
  monthlyTotalGbp,
  PRICING,
} from "@/lib/billing";
import { isFirmApproved } from "@/lib/firm-verification";
import { partnerNav } from "@/lib/partner/nav";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { BillingActions } from "@/components/partner/BillingActions";
import { InviteMemberForm } from "@/components/partner/InviteMemberForm";
import { MemberList } from "@/components/partner/MemberList";
import { PendingVerificationPanel } from "@/components/partner/PendingVerificationPanel";

export default async function PartnerBillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const params = await searchParams;
  const { session, firm, membershipRole } = await requirePartnerSession();

  if (!isFirmApproved(firm.verificationStatus)) {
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

  const active = firmHasActiveSubscription(firm.stripeSubscriptionStatus);
  const members = await listFirmMembers(firm.id);
  const seatsUsed = members.length;
  const monthly = monthlyTotalGbp(firm.seatLimit);

  return (
    <PortalShell
      title={firm.name}
      email={session.user.email}
      nav={partnerNav()}
    >
      <header className="portal-header">
        <h1>Billing & seats</h1>
        <p>
          Firm plan via Stripe — commercially unlimited contact requests (a
          daily abuse soft-cap still applies). Seats are billed separately;
          members consume a seat.
        </p>
      </header>

      {params.checkout === "success" ? (
        <p className="lead-success-copy" role="status">
          Checkout complete. Subscription status updates within a minute via
          Stripe webhook.
        </p>
      ) : null}

      <section className="portal-section plan-summary">
        <div className="plan-summary-grid">
          <div className="plan-stat">
            <span className="plan-stat-label">Plan</span>
            <strong className="plan-stat-value">
              £{PRICING.firmMonthlyGbp}/mo
            </strong>
            <span className="plan-stat-hint">
              Includes {PRICING.includedSeats} seat
            </span>
          </div>
          <div className="plan-stat">
            <span className="plan-stat-label">Seats</span>
            <strong className="plan-stat-value">
              {seatsUsed}/{firm.seatLimit}
            </strong>
            <span className="plan-stat-hint">
              Extra £{PRICING.seatMonthlyGbp}/mo each
            </span>
          </div>
          <div className="plan-stat">
            <span className="plan-stat-label">Est. total</span>
            <strong className="plan-stat-value">£{monthly}/mo</strong>
            <span className="plan-stat-hint">
              Status:{" "}
              {active
                ? firm.stripeSubscriptionStatus
                : firm.stripeSubscriptionStatus || "not subscribed"}
            </span>
          </div>
        </div>

        {membershipRole === "owner" ? (
          <BillingActions
            hasCustomer={Boolean(firm.stripeCustomerId)}
            defaultSeats={firm.seatLimit}
          />
        ) : (
          <p className="muted">Only the firm owner can change billing.</p>
        )}
      </section>

      <section className="portal-section members-card">
        <div className="members-card-head">
          <h2>Team members</h2>
          <p className="muted">
            Invite by email to assign a seat. Buy extra seats in Stripe first if
            you&apos;re full. Invites only work for verified firms.
          </p>
        </div>
        <MemberList members={members} />
        <InviteMemberForm
          seatsUsed={seatsUsed}
          seatLimit={firm.seatLimit}
          disabled={membershipRole !== "owner"}
        />
      </section>
    </PortalShell>
  );
}
