import { LegalLinks } from "@/components/legal";
import { COPY } from "@/lib/defaults";
import { RATES_META, allPrimaryTaxSources } from "@/lib/tax";
import { LeadForm } from "./LeadForm";

export function SummaryCta({
  summaryText,
  shareUrl,
  copied,
  onCopy,
}: {
  summaryText: string;
  shareUrl: string;
  copied: boolean;
  onCopy: () => void;
}) {
  const sources = allPrimaryTaxSources();

  return (
    <>
      <div className="cta-block">
        <LeadForm summaryText={summaryText} shareUrl={shareUrl} />
        <div className="cta-actions cta-secondary">
          <button type="button" className="btn ghost" onClick={onCopy}>
            {copied ? "Copied" : "Copy summary"}
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={() => window.print()}
          >
            Print
          </button>
        </div>
      </div>

      <aside className="disclaimer">
        <p>{COPY.footer}</p>
        <p className="rates-meta">
          Rates checked {RATES_META.checked} ({RATES_META.timezone}).{" "}
          {RATES_META.asOf}. Expand any cost line for “why this number” plus
          official sources.
        </p>
        <ul className="rates-sources">
          {sources.map((source) => (
            <li key={source.href}>
              <a href={source.href} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
              <span> · {source.publisher}</span>
            </li>
          ))}
        </ul>
        <LegalLinks className="legal-links legal-links-disclaimer" />
      </aside>
    </>
  );
}
