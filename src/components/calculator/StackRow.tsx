import { gbp } from "@/lib/format";

export function StackRow({
  title,
  amount,
  helper,
  muted,
}: {
  title: string;
  amount: number;
  helper: string;
  muted?: boolean;
}) {
  return (
    <div className={`stack-row ${muted ? "is-muted" : ""}`}>
      <div>
        <p className="stack-title">{title}</p>
        <p className="stack-helper">{helper}</p>
      </div>
      <p className="stack-amount">{gbp(amount)}</p>
    </div>
  );
}
