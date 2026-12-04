export const instant = false;

import { requirePartnerSession } from "@/lib/auth/guards";
import {
  firmHasActiveSubscription,
  monthlyTotalGbp,
  PRICING,
} from "@/lib/billing";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { BillingActions } from "@/components/partner/BillingActions";

export default async function PartnerBillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const params = await searchParams;
  const { session, firm, membershipRole } = await requirePartnerSession();
  const active = firmHasActiveSubscription(firm.stripeSubscriptionStatus);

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
        <h1>Billing & seats</h1>
        <p>
          Monthly firm subscription — unlimited contact requests. Not charged
          per intro.
        </p>
      </header>

      {params.checkout === "success" ? (
        <p className="lead-success-copy" role="status">
          Checkout complete. Subscription status updates within a minute via
          Stripe webhook.
        </p>
      ) : null}

      <section className="portal-section pricing-card">
        <h2>Plan</h2>
        <ul className="pricing-list">
          <li>
            Firm plan: <strong>£{PRICING.firmMonthlyGbp}/mo</strong> (includes{" "}
            {PRICING.includedSeats} seat)
          </li>
          <li>
            Extra seats: <strong>£{PRICING.seatMonthlyGbp}/mo</strong> each
          </li>
          <li>
            Current seats: <strong>{firm.seatLimit}</strong> → about{" "}
            <strong>£{monthlyTotalGbp(firm.seatLimit)}/mo</strong>
          </li>
          <li>
            Status:{" "}
            <strong>
              {active
                ? firm.stripeSubscriptionStatus
                : firm.stripeSubscriptionStatus || "not subscribed"}
            </strong>
          </li>
        </ul>

        {membershipRole === "owner" ? (
          <BillingActions
            hasCustomer={Boolean(firm.stripeCustomerId)}
            defaultSeats={firm.seatLimit}
          />
        ) : (
          <p className="muted">Only the firm owner can change billing.</p>
        )}
      </section>
    </PortalShell>
  );
}
