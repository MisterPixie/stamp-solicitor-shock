import { gbp } from "@/lib/format";
import { InfoTip } from "./InfoTip";

export function StackRow({
  title,
  amount,
  helper,
  info,
  muted,
}: {
  title: string;
  amount: number;
  helper?: string;
  /** Static “what is this line” tip — shown via the i icon. */
  info?: string;
  muted?: boolean;
}) {
  return (
    <div className={`stack-row ${muted ? "is-muted" : ""}`}>
      <div>
        <p className="stack-title">
          <span>{title}</span>
          {info ? <InfoTip label={title} text={info} /> : null}
        </p>
        {helper ? <p className="stack-helper">{helper}</p> : null}
      </div>
      <p className="stack-amount">{gbp(amount)}</p>
    </div>
  );
}
