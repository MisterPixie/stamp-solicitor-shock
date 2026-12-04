import Link from "next/link";
import {
  deserializeRegions,
  regionLabels,
} from "@/lib/firm-verification/regions";

type FirmLike = {
  name: string;
  verificationStatus: string;
  workEmail?: string | null;
  workEmailIsFreeMailer?: boolean | null;
  companiesHouseNumber?: string | null;
  regulatorType?: string | null;
  regulatorNumber?: string | null;
  regionsServed?: string | null;
  appliedAt?: Date | null;
};

export function PendingVerificationPanel({
  firm,
  billingHref = "/partner/billing",
}: {
  firm: FirmLike;
  billingHref?: string;
}) {
  const rejected = firm.verificationStatus === "rejected";
  const regions = regionLabels(deserializeRegions(firm.regionsServed));

  return (
    <section className="pending-panel" aria-live="polite">
      <p className="apply-kicker">
        {rejected ? "Application declined" : "Verification pending"}
      </p>
      <h1>{rejected ? "This firm wasn’t approved" : "We’re reviewing your firm"}</h1>
      <p>
        {rejected
          ? "Lead browsing and contact requests stay locked. Contact Ryan if you think this is a mistake."
          : `${firm.name} can’t browse anonymised leads or request contact until verification is complete. Billing and seats unlock after approval.`}
      </p>

      <dl className="pending-meta">
        <div>
          <dt>Status</dt>
          <dd>
            <span className={`status-pill status-${firm.verificationStatus}`}>
              {firm.verificationStatus}
            </span>
          </dd>
        </div>
        {firm.workEmail ? (
          <div>
            <dt>Work email</dt>
            <dd>
              {firm.workEmail}
              {firm.workEmailIsFreeMailer ? " · free mailer" : ""}
            </dd>
          </div>
        ) : null}
        {firm.companiesHouseNumber ? (
          <div>
            <dt>Companies House</dt>
            <dd>{firm.companiesHouseNumber}</dd>
          </div>
        ) : null}
        {firm.regulatorNumber ? (
          <div>
            <dt>Regulator</dt>
            <dd>
              {(firm.regulatorType || "").toUpperCase()} {firm.regulatorNumber}
            </dd>
          </div>
        ) : null}
        {regions ? (
          <div>
            <dt>Regions</dt>
            <dd>{regions}</dd>
          </div>
        ) : null}
        {firm.appliedAt ? (
          <div>
            <dt>Applied</dt>
            <dd>{firm.appliedAt.toLocaleDateString("en-GB")}</dd>
          </div>
        ) : null}
      </dl>

      {!rejected ? (
        <p className="muted">
          You’ll get an email when approved. Billing stays unavailable for now —{" "}
          <Link href={billingHref}>check seats later</Link>.
        </p>
      ) : null}
    </section>
  );
}
