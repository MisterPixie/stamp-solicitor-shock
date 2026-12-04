import { formatPct } from "./formatters";

export function OwnershipBar({
  current,
  target,
}: {
  current: number;
  target: number;
}) {
  const cur = Math.min(100, Math.max(0, current));
  const tgt = Math.min(100, Math.max(0, target));
  const low = Math.min(cur, tgt);
  const high = Math.max(cur, tgt);
  return (
    <div className="ownership" aria-hidden>
      <div className="ownership-meta">
        <span>Own {formatPct(cur) || "0"}%</span>
        <span>→ {formatPct(tgt) || "0"}%</span>
        <span>100%</span>
      </div>
      <div className="ownership-track">
        <div className="ownership-owned" style={{ width: `${low}%` }} />
        <div
          className="ownership-step"
          style={{ left: `${low}%`, width: `${Math.max(0, high - low)}%` }}
        />
        <div className="ownership-mark" style={{ left: `${tgt}%` }} />
      </div>
    </div>
  );
}
