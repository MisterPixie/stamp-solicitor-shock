export const instant = false;

import Link from "next/link";
import { requireBuyerSession } from "@/lib/auth/guards";
import { listBuyerInbox } from "@/lib/marketplace";
import { PortalShell } from "@/components/marketplace/PortalShell";
import { RequestActions } from "@/components/inbox/RequestActions";
import { priceBandLabel } from "@/lib/marketplace/anonymise";

export default async function InboxPage() {
  const session = await requireBuyerSession();
  const items = await listBuyerInbox(session.user.email!);

  return (
    <PortalShell
      title="Buyer inbox"
      email={session.user.email}
      nav={[
        { href: "/inbox", label: "Contact requests" },
        { href: "/", label: "Calculator" },
      ]}
    >
      <header className="portal-header">
        <h1>Contact requests</h1>
        <p>
          Solicitors and conveyancers who asked to reach you. Approve reveals
          your email{session.user.email ? "" : ""} / phone to that firm only.
        </p>
      </header>

      {items.length === 0 ? (
        <div className="portal-empty">
          <p>No quote leads yet.</p>
          <Link href="/" className="btn primary">
            Run the calculator
          </Link>
        </div>
      ) : (
        <div className="inbox-list">
          {items.map(({ lead, requests }) => (
            <section key={lead.id} className="inbox-lead">
              <div className="inbox-lead-meta">
                <h2>{lead.postcode}</h2>
                <p>
                  {priceBandLabel(lead.priceBand)} · {lead.interest} ·{" "}
                  {lead.createdAt.toLocaleDateString("en-GB")}
                </p>
              </div>
              {requests.length === 0 ? (
                <p className="muted">No firm requests yet — hang tight.</p>
              ) : (
                <ul className="request-list">
                  {requests.map((r) => (
                    <li key={r.id} className="request-row">
                      <div>
                        <strong>{r.firmName}</strong>
                        <span className="muted"> · {r.firmKind}</span>
                        {r.message ? <p className="request-msg">{r.message}</p> : null}
                      </div>
                      <RequestActions requestId={r.id} status={r.status} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </PortalShell>
  );
}
