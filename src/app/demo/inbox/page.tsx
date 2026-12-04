import { DemoPortalShell } from "@/components/marketplace/DemoPortalShell";
import { RequestActions } from "@/components/inbox/RequestActions";
import { priceBandLabel } from "@/lib/marketplace/anonymise";
import {
  DEMO_BUYER_EMAIL,
  demoInboxItems,
} from "@/lib/demo/sample-data";

export const metadata = {
  title: "Demo · Buyer inbox",
  robots: { index: false, follow: false },
};

/** Visual preview of buyer contact-request inbox — no Neon/Auth required. */
export default function DemoInboxPage() {
  return (
    <DemoPortalShell
      title="Buyer inbox"
      email={DEMO_BUYER_EMAIL}
      nav={[
        { href: "/demo/inbox", label: "Contact requests" },
        { href: "/", label: "Calculator" },
      ]}
    >
      <header className="portal-header">
        <h1>Contact requests</h1>
        <p>
          Solicitors and conveyancers who asked to reach you. Approve reveals
          your email / phone to that firm only.
        </p>
      </header>

      <div className="inbox-list">
        {demoInboxItems.map(({ lead, requests }) => (
          <section key={lead.id} className="inbox-lead">
            <div className="inbox-lead-meta">
              <h2>{lead.postcode}</h2>
              <p>
                {priceBandLabel(lead.priceBand)} · {lead.interest} ·{" "}
                {lead.createdAt.toLocaleDateString("en-GB")}
              </p>
            </div>
            <ul className="request-list">
              {requests.map((r) => (
                <li key={r.id} className="request-row">
                  <div>
                    <strong>{r.firmName}</strong>
                    <span className="muted"> · {r.firmKind}</span>
                    {r.message ? (
                      <p className="request-msg">{r.message}</p>
                    ) : null}
                  </div>
                  <RequestActions requestId={r.id} status={r.status} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </DemoPortalShell>
  );
}
