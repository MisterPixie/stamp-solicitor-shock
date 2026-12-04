"use client";

import { useId, useState } from "react";
import { RATES_META, type OfficialSource } from "@/lib/tax/sources";
import type { WhyDetail } from "./whyNumberContent";

/**
 * Inline “Why this number” disclosure (Dialpad Details / Deel accordion pattern).
 * Shows derivation copy, rates-as-of dating, and official source links.
 */
export function WhyNumber({
  title,
  detail,
}: {
  title: string;
  detail: WhyDetail;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={`why-number ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="why-number-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        Why this number
        <span className="why-number-chevron" aria-hidden>
          {open ? "▴" : "▾"}
        </span>
      </button>
      {open ? (
        <div
          id={panelId}
          className="why-number-panel"
          role="region"
          aria-label={`Why ${title}`}
        >
          <p className="why-number-body">{detail.body}</p>
          <p className="why-number-meta">
            Rates as of {RATES_META.asOf}. Checked {RATES_META.checked} (
            {RATES_META.timezone}).
          </p>
          {detail.sources.length > 0 ? (
            <ul className="why-number-sources">
              {detail.sources.map((source) => (
                <SourceLink key={source.href} source={source} />
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function SourceLink({ source }: { source: OfficialSource }) {
  return (
    <li>
      <a href={source.href} target="_blank" rel="noopener noreferrer">
        {source.label}
      </a>
      <span className="why-number-publisher"> · {source.publisher}</span>
    </li>
  );
}
