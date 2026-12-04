import { RequestActions } from "@/components/inbox/RequestActions";
import { priceBandLabel } from "@/lib/marketplace/anonymise";

export type BuyerInboxRequest = {
  id: string;
  firmName: string;
  firmKind: string;
  message: string | null;
  status: string;
};

export type BuyerInboxLeadGroup = {
  lead: {
    id: string;
    postcode: string;
    priceBand: string | null;
    interest: string;
    createdAt: Date;
  };
  requests: BuyerInboxRequest[];
};

/** Shared contact-request list for /inbox and /demo/inbox. */
export function BuyerInboxList({ items }: { items: BuyerInboxLeadGroup[] }) {
  return (
    <div className="inbox-list">
      {items.map(({ lead, requests }) => (
        <section key={lead.id} className="inbox-lead">
          <div className="inbox-lead-meta">
            <h2>{lead.postcode}</h2>
            <p className="inbox-lead-meta-line">
              <span>{priceBandLabel(lead.priceBand)}</span>
              <span aria-hidden="true">·</span>
              <span>{lead.interest}</span>
              <span aria-hidden="true">·</span>
              <span>{lead.createdAt.toLocaleDateString("en-GB")}</span>
            </p>
          </div>

          {requests.length === 0 ? (
            <p className="muted inbox-lead-empty">
              No firm requests yet — hang tight.
            </p>
          ) : (
            <ul className="request-list">
              {requests.map((r) => (
                <li key={r.id} className="request-row">
                  <div className="request-main">
                    <div className="request-identity">
                      <p className="request-firm">{r.firmName}</p>
                      <span className="request-kind">{r.firmKind}</span>
                    </div>
                    {r.message ? (
                      <p className="request-msg">{r.message}</p>
                    ) : null}
                  </div>
                  <div className="request-aside">
                    <RequestActions requestId={r.id} status={r.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
