"use client";

import { useEffect, useState } from "react";
import { parseMoney } from "@/lib/format";
import { formatPct, formatWhole, parsePct } from "./formatters";

/** Draft-string numeric input: typing over 0 replaces instead of appending. */
export function NumericDraftInput({
  value,
  onChange,
  ariaLabel,
  formatDisplay,
  parse,
  inputMode = "numeric",
  prefix,
  suffix,
  className,
}: {
  value: number;
  onChange: (n: number) => void;
  ariaLabel: string;
  formatDisplay: (n: number) => string;
  parse: (raw: string) => number;
  inputMode?: "numeric" | "decimal";
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(() => formatDisplay(value));

  useEffect(() => {
    if (!focused) setDraft(formatDisplay(value));
  }, [value, focused, formatDisplay]);

  function commitDraft(raw: string) {
    setDraft(raw);
    onChange(parse(raw));
  }

  return (
    <div className={`money-input ${className ?? ""}`.trim()}>
      {prefix ? <span aria-hidden>{prefix}</span> : null}
      <input
        type="text"
        inputMode={inputMode}
        aria-label={ariaLabel}
        value={focused ? draft : formatDisplay(value)}
        onFocus={(e) => {
          setFocused(true);
          const next = value === 0 ? "" : formatDisplay(value);
          setDraft(next);
          requestAnimationFrame(() => e.target.select());
        }}
        onBlur={() => {
          setFocused(false);
          setDraft(formatDisplay(value));
        }}
        onChange={(e) => {
          const raw = e.target.value;
          const digits = raw.replace(/[^0-9.]/g, "");
          if (
            (draft === "" || draft === "0" || value === 0) &&
            /^0+[1-9]/.test(digits)
          ) {
            commitDraft(digits.replace(/^0+/, ""));
            return;
          }
          commitDraft(raw);
        }}
      />
      {suffix ? <span aria-hidden>{suffix}</span> : null}
    </div>
  );
}

export function MoneyInput({
  value,
  onChange,
  ariaLabel,
}: {
  value: number;
  onChange: (n: number) => void;
  ariaLabel: string;
}) {
  return (
    <NumericDraftInput
      value={value}
      onChange={onChange}
      ariaLabel={ariaLabel}
      formatDisplay={formatWhole}
      parse={parseMoney}
      prefix="£"
    />
  );
}

export function PctInput({
  value,
  onChange,
  ariaLabel,
  className,
}: {
  value: number;
  onChange: (n: number) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <NumericDraftInput
      value={value}
      onChange={onChange}
      ariaLabel={ariaLabel}
      formatDisplay={formatPct}
      parse={parsePct}
      inputMode="decimal"
      suffix="%"
      className={className ?? "pct"}
    />
  );
}
