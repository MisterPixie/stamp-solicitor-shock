/**
 * Vertical radio choices with title + blurb (Mobbin: Monzo account types /
 * eBay buying format / Zopa residential status).
 */
export function ChoiceList<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { id: T; label: string; blurb?: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="choice-list" role="radiogroup" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            className={`choice-item ${active ? "is-active" : ""}`}
            onClick={() => onChange(opt.id)}
          >
            <span className="choice-radio" aria-hidden="true" />
            <span className="choice-copy">
              <span className="choice-label">{opt.label}</span>
              {opt.blurb ? (
                <span className="choice-blurb">{opt.blurb}</span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
