import { gbp } from "@/lib/format";
import { InfoTip } from "./InfoTip";
import { WhyNumber } from "./WhyNumber";
import type { WhyDetail } from "./whyNumberContent";

export function StackRow({
  title,
  amount,
  helper,
  info,
  why,
  muted,
}: {
  title: string;
  amount: number;
  helper?: string;
  /** Static “what is this line” tip — shown via the i icon. */
  info?: string;
  /** “Why this number” expander — derivation + official sources. */
  why?: WhyDetail;
  muted?: boolean;
}) {
  return (
    <div className={`stack-row ${muted ? "is-muted" : ""}`}>
      <div className="stack-row-main">
        <p className="stack-title">
          <span>{title}</span>
          {info ? <InfoTip label={title} text={info} /> : null}
        </p>
        {helper ? <p className="stack-helper">{helper}</p> : null}
        {why ? <WhyNumber title={title} detail={why} /> : null}
      </div>
      <p className="stack-amount">{gbp(amount)}</p>
    </div>
  );
}
