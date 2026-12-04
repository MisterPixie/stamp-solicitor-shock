import { InfoTip } from "./InfoTip";

export function Field({
  label,
  hint,
  info,
  children,
}: {
  label: string;
  hint?: string;
  /** Plain-English blurb shown in the info popover. */
  info?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <div className="field-head">
        <span className="field-label">{label}</span>
        {info ? <InfoTip label={label} text={info} /> : null}
      </div>
      {children}
      {hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
