import Link from "next/link";
import { RequestContactButton } from "@/components/partner/RequestContactButton";

export type LeadBrowseItem = {
  id: string;
  postcodeArea: string;
  nation?: string | null;
  priceBandLabel: string;
  interest: string;
  purchaseType?: string | null;
  createdAt: Date;
  requestStatus: string;
  /** When set, area links to detail; omit for demo rows. */
  href?: string;
};

function metaLine(lead: LeadBrowseItem) {
  const bits = [
    lead.priceBandLabel,
    lead.interest,
    lead.purchaseType || null,
    lead.createdAt.toLocaleDateString("en-GB"),
  ].filter(Boolean);
  return bits.join(" · ");
}

export function LeadBrowseList({ leads }: { leads: LeadBrowseItem[] }) {
  return (
    <ul className="lead-browse-list">
      {leads.map((lead) => (
        <li key={lead.id} className="lead-browse-row">
          <div className="lead-browse-main">
            {lead.href ? (
              <Link href={lead.href} className="lead-browse-area">
                {lead.postcodeArea}
                {lead.nation ? (
                  <span className="muted"> · {lead.nation}</span>
                ) : null}
              </Link>
            ) : (
              <p className="lead-browse-area">
                {lead.postcodeArea}
                {lead.nation ? (
                  <span className="muted"> · {lead.nation}</span>
                ) : null}
              </p>
            )}
            <p className="lead-browse-meta">{metaLine(lead)}</p>
          </div>
          <RequestContactButton leadId={lead.id} status={lead.requestStatus} />
        </li>
      ))}
    </ul>
  );
}
