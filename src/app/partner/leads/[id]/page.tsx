export const instant = false;

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requirePartnerSession } from "@/lib/auth/guards";
import { getPartnerLeadView } from "@/lib/marketplace";
import { isFirmApproved } from "@/lib/firm-verification";
import { partnerNav } from "@/lib/partner/nav";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { RequestContactButton } from "@/components/partner/RequestContactButton";

export default async function PartnerLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { session, firm } = await requirePartnerSession();

  if (!isFirmApproved(firm.verificationStatus)) {
    redirect("/partner/pending");
  }

  const lead = await getPartnerLeadView({ firmId: firm.id, leadId: id });
  if (!lead) notFound();

  return (
    <PortalShell
      title={firm.name}
      email={session.user.email}
      nav={partnerNav()}
    >
      <p className="portal-back">
        <Link href="/partner">← All leads</Link>
      </p>
      <header className="portal-header">
        <h1>
          Lead · {lead.postcodeArea}
          {lead.nation ? ` · ${lead.nation}` : ""}
        </h1>
        <p>
          {lead.priceBandLabel} · {lead.interest}
          {lead.purchaseType ? ` · ${lead.purchaseType}` : ""}
        </p>
      </header>

      <section className="portal-section">
        <h2>Contact</h2>
        {lead.contact ? (
          <dl className="contact-dl">
            <div>
              <dt>Name</dt>
              <dd>{lead.contact.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${lead.contact.email}`}>{lead.contact.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{lead.contact.phone || "—"}</dd>
            </div>
            <div>
              <dt>Postcode</dt>
              <dd>{lead.contact.postcode}</dd>
            </div>
          </dl>
        ) : (
          <div className="portal-empty inline">
            <p>
              Contact details stay hidden until the buyer approves your firm.
            </p>
            <RequestContactButton
              leadId={lead.id}
              status={lead.requestStatus}
            />
          </div>
        )}
      </section>

      {lead.summary ? (
        <section className="portal-section">
          <h2>Deal summary</h2>
          <pre className="deal-summary">{lead.summary}</pre>
        </section>
      ) : null}
    </PortalShell>
  );
}
