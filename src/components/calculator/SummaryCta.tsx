import { COPY } from "@/lib/defaults";
import { RATES_META, allPrimaryTaxSources } from "@/lib/tax";

export function SummaryCta({
  mailto,
  leadName,
  setLeadName,
  leadEmail,
  setLeadEmail,
  copied,
  onCopy,
}: {
  mailto: string;
  leadName: string;
  setLeadName: (s: string) => void;
  leadEmail: string;
  setLeadEmail: (s: string) => void;
  copied: boolean;
  onCopy: () => void;
}) {
  const sources = allPrimaryTaxSources();

  return (
    <>
      <div className="cta-block">
        <p className="cta-copy">{COPY.cta}</p>
        <div className="lead-fields">
          <input
            type="text"
            placeholder="Your name (optional)"
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
            aria-label="Your name"
          />
          <input
            type="email"
            placeholder="Email (optional)"
            value={leadEmail}
            onChange={(e) => setLeadEmail(e.target.value)}
            aria-label="Email"
          />
        </div>
        <div className="cta-actions">
          <a className="btn primary" href={mailto}>
            Email this summary
          </a>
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
      </aside>
    </>
  );
}
