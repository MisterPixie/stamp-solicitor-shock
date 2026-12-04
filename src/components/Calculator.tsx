"use client";

import {
  useMemo,
  useState,
  useDeferredValue,
  startTransition,
  useEffect,
} from "react";
import {
  BuyerType,
  Nation,
  PurchaseType,
  SharedTaxMethod,
  RATES_AS_OF,
  RATES_CHECKED,
  estimateLandTax,
  landTaxLabel,
  sharePrice,
} from "@/lib/tax";
import { COPY, DEFAULTS } from "@/lib/defaults";
import { gbp, parseMoney } from "@/lib/format";

type SurveyType = "level2" | "level3" | "none";

const NATIONS: { id: Nation; label: string; short: string }[] = [
  { id: "england_ni", label: "England & NI", short: "E&NI" },
  { id: "scotland", label: "Scotland", short: "Scot" },
  { id: "wales", label: "Wales", short: "Wales" },
];

const BUYERS: { id: BuyerType; label: string }[] = [
  { id: "first_time", label: "First-time" },
  { id: "next_home", label: "Next home" },
  { id: "additional", label: "Additional" },
];

const PURCHASE_TYPES: { id: PurchaseType; label: string }[] = [
  { id: "standard", label: "Standard" },
  { id: "shared_ownership", label: "Shared ownership" },
];

const SHARED_METHODS: { id: SharedTaxMethod; label: string }[] = [
  { id: "stages", label: "Pay in stages" },
  { id: "market_value_election", label: "Market value election" },
];

function formatWhole(n: number): string {
  if (!Number.isFinite(n) || n === 0) return "";
  return Math.round(n).toLocaleString("en-GB");
}

function formatPct(n: number): string {
  if (!Number.isFinite(n) || n === 0) return "";
  // Keep one decimal when needed (e.g. 10.5)
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}

/** Draft-string numeric input: typing over 0 replaces instead of appending. */
function NumericDraftInput({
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
          // Show blank for zero so the first digit replaces, not appends
          const next = value === 0 ? "" : formatDisplay(value);
          setDraft(next);
          // Select-all so typing replaces an existing amount
          requestAnimationFrame(() => e.target.select());
        }}
        onBlur={() => {
          setFocused(false);
          setDraft(formatDisplay(value));
        }}
        onChange={(e) => {
          const raw = e.target.value;
          const digits = raw.replace(/[^0-9.]/g, "");
          // Strip leading zeros when typing over a zero (e.g. "05" → "5")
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

function MoneyInput({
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

function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="radio"
          aria-checked={value === opt.id}
          className={value === opt.id ? "is-active" : undefined}
          onClick={() => startTransition(() => onChange(opt.id))}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function StackRow({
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

export default function Calculator() {
  const [price, setPrice] = useState<number>(DEFAULTS.purchasePrice);
  const [nation, setNation] = useState<Nation>("england_ni");
  const [buyerType, setBuyerType] = useState<BuyerType>("first_time");
  const [purchaseType, setPurchaseType] = useState<PurchaseType>("standard");
  const [sharePct, setSharePct] = useState<number>(40);
  const [sharedMethod, setSharedMethod] =
    useState<SharedTaxMethod>("stages");
  const [nonUkResident, setNonUkResident] = useState(false);
  const [depositPct, setDepositPct] = useState<number>(DEFAULTS.depositPct);
  const [solicitor, setSolicitor] = useState<number>(DEFAULTS.solicitor);
  const [searches, setSearches] = useState<number>(DEFAULTS.searches);
  const [surveyType, setSurveyType] = useState<SurveyType>("level2");
  const [mortgageFees, setMortgageFees] = useState<number>(DEFAULTS.mortgageFees);
  const [rollMortgage, setRollMortgage] = useState(false);
  const [removals, setRemovals] = useState<number>(DEFAULTS.removals);
  const [furnitureOn, setFurnitureOn] = useState(false);
  const [furniture, setFurniture] = useState<number>(DEFAULTS.furniture);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [copied, setCopied] = useState(false);

  const deferredPrice = useDeferredValue(price);
  const isShared = purchaseType === "shared_ownership";
  const equityPrice = isShared
    ? sharePrice(deferredPrice, sharePct)
    : deferredPrice;

  const surveyCost =
    surveyType === "level2"
      ? DEFAULTS.surveyLevel2
      : surveyType === "level3"
        ? DEFAULTS.surveyLevel3
        : 0;

  const tax = useMemo(
    () =>
      estimateLandTax({
        marketValue: deferredPrice,
        nation,
        buyerType,
        purchaseType,
        sharePct,
        sharedMethod,
        nonUkResident,
      }),
    [
      deferredPrice,
      nation,
      buyerType,
      purchaseType,
      sharePct,
      sharedMethod,
      nonUkResident,
    ],
  );

  // Deposit is on the share/premium for shared ownership, full price otherwise
  const deposit = Math.round((equityPrice * depositPct) / 100);
  const furnitureCost = furnitureOn ? furniture : 0;
  const mortgageDue = rollMortgage ? 0 : mortgageFees;

  const stackTotal =
    tax.amount +
    solicitor +
    searches +
    surveyCost +
    mortgageDue +
    removals +
    furnitureCost;

  const dayOne = deposit + stackTotal;

  const summaryText = useMemo(() => {
    const lines = [
      "Stamp + Solicitor Shock — day-one cash estimate",
      `Purchase: ${gbp(deferredPrice)} market value · ${NATIONS.find((n) => n.id === nation)?.label} · ${BUYERS.find((b) => b.id === buyerType)?.label}`,
      isShared
        ? `Shared ownership: ${sharePct}% share (${gbp(equityPrice)}) · ${sharedMethod === "stages" ? "pay in stages" : "market value election"}`
        : "Purchase type: standard freehold/leasehold",
      nonUkResident ? "Non-UK resident SDLT surcharge: on" : null,
      `Deposit (${depositPct}% of ${isShared ? "share" : "price"}): ${gbp(deposit)}`,
      `${landTaxLabel(nation)} (${tax.regime}): ${gbp(tax.amount)}`,
      `Solicitor: ${gbp(solicitor)}`,
      `Searches: ${gbp(searches)}`,
      `Survey: ${gbp(surveyCost)}`,
      `Mortgage fees: ${gbp(mortgageFees)}${rollMortgage ? " (rolled into loan)" : ""}`,
      `Removals buffer: ${gbp(removals)}`,
      furnitureOn ? `Furniture gap: ${gbp(furniture)}` : null,
      `Cash needed day-one: ${gbp(dayOne)}`,
      "",
      COPY.footer,
      `Rates checked ${RATES_CHECKED}. ${RATES_AS_OF}`,
    ].filter(Boolean);
    return lines.join("\n");
  }, [
    deferredPrice,
    nation,
    buyerType,
    isShared,
    sharePct,
    equityPrice,
    sharedMethod,
    nonUkResident,
    depositPct,
    deposit,
    tax,
    solicitor,
    searches,
    surveyCost,
    mortgageFees,
    rollMortgage,
    removals,
    furnitureOn,
    furniture,
    dayOne,
  ]);

  const mailto = `mailto:?subject=${encodeURIComponent(
    "Stamp + Solicitor Shock estimate",
  )}&body=${encodeURIComponent(
    `${leadName ? `From: ${leadName}\n` : ""}${leadEmail ? `Email: ${leadEmail}\n\n` : ""}${summaryText}\n\n${COPY.cta}`,
  )}`;

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy summary:", summaryText);
    }
  }

  const chips = [
    NATIONS.find((n) => n.id === nation)?.label,
    BUYERS.find((b) => b.id === buyerType)?.label,
    isShared ? `Shared ${sharePct}%` : "Standard",
    `${depositPct}% deposit`,
    landTaxLabel(nation),
    nonUkResident && nation === "england_ni" ? "Non-UK +2%" : null,
  ].filter(Boolean) as string[];

  return (
    <div className="calc-shell">
      <header className="hero">
        <p className="brand">Stamp + Solicitor Shock</p>
        <h1 className="hero-line">
          The cash you need on top of the mortgage — before you celebrate the
          offer.
        </h1>
        <p className="hero-sub">
          Live UK estimate for stamp / land tax, conveyancing, survey, and the
          buffers people forget. Mobile-first. No login.
        </p>
      </header>

      <div className="calc-grid">
        <section className="panel inputs" aria-label="Purchase inputs">
          <h2 className="panel-title">Your purchase</h2>

          <Field
            label={isShared ? "Full market value" : "Purchase price"}
            hint={
              isShared
                ? `Share price at ${sharePct}% is ${gbp(equityPrice)}. Live ${landTaxLabel(nation)} updates as you type.`
                : `Live ${landTaxLabel(nation)} estimate updates as you type.`
            }
          >
            <MoneyInput
              value={price}
              onChange={setPrice}
              ariaLabel={isShared ? "Full market value" : "Purchase price"}
            />
          </Field>

          <Field label="Location">
            <Segmented
              options={NATIONS.map((n) => ({ id: n.id, label: n.label }))}
              value={nation}
              onChange={setNation}
              ariaLabel="Nation"
            />
          </Field>

          <Field label="Buyer type">
            <Segmented
              options={BUYERS}
              value={buyerType}
              onChange={setBuyerType}
              ariaLabel="Buyer type"
            />
          </Field>

          <Field
            label="Purchase type"
            hint="Shared ownership uses the initial share for deposit and (if paying in stages) for stamp."
          >
            <Segmented
              options={PURCHASE_TYPES}
              value={purchaseType}
              onChange={setPurchaseType}
              ariaLabel="Purchase type"
            />
          </Field>

          {isShared ? (
            <>
              <Field
                label="Initial share"
                hint={`You are buying ${sharePct}% — ${gbp(equityPrice)} of ${gbp(deferredPrice)}.`}
              >
                <NumericDraftInput
                  value={sharePct}
                  onChange={(pct) =>
                    setSharePct(Math.min(100, Math.max(1, pct)))
                  }
                  ariaLabel="Initial share percent"
                  formatDisplay={formatPct}
                  parse={(raw) => {
                    const cleaned = raw.replace(/[^0-9.]/g, "");
                    if (cleaned === "" || cleaned === ".") return 0;
                    const n = Number(cleaned);
                    return Number.isFinite(n) ? n : 0;
                  }}
                  inputMode="decimal"
                  suffix="%"
                  className="pct"
                />
              </Field>
              <Field
                label="Stamp duty method"
                hint="Stages = tax on the share premium now (staircasing later may add more). Election = tax on full market value once."
              >
                <Segmented
                  options={SHARED_METHODS}
                  value={sharedMethod}
                  onChange={setSharedMethod}
                  ariaLabel="Shared ownership tax method"
                />
              </Field>
            </>
          ) : null}

          {nation === "england_ni" ? (
            <label className="check-row">
              <input
                type="checkbox"
                checked={nonUkResident}
                onChange={(e) => setNonUkResident(e.target.checked)}
              />
              <span>
                Non-UK resident for SDLT (+2% surcharge on the taxable amount)
              </span>
            </label>
          ) : null}

          <Field
            label="Deposit"
            hint={`Your deposit is ${gbp(deposit)} (${depositPct}% of ${isShared ? "share price" : "purchase price"}).`}
          >
            <div className="split-row">
              <NumericDraftInput
                value={deposit}
                onChange={(amt) => {
                  if (equityPrice > 0) {
                    setDepositPct(
                      Math.min(
                        100,
                        Math.round((amt / equityPrice) * 1000) / 10,
                      ),
                    );
                  }
                }}
                ariaLabel="Deposit amount"
                formatDisplay={formatWhole}
                parse={parseMoney}
                prefix="£"
              />
              <NumericDraftInput
                value={depositPct}
                onChange={(pct) =>
                  setDepositPct(Math.min(100, Math.max(0, pct)))
                }
                ariaLabel="Deposit percent"
                formatDisplay={formatPct}
                parse={(raw) => {
                  const cleaned = raw.replace(/[^0-9.]/g, "");
                  if (cleaned === "" || cleaned === ".") return 0;
                  const n = Number(cleaned);
                  return Number.isFinite(n) ? n : 0;
                }}
                inputMode="decimal"
                suffix="%"
                className="pct"
              />
            </div>
          </Field>

          <h2 className="panel-title nest">Optional overrides</h2>

          <div className="split-row">
            <Field label="Solicitor / conveyancing">
              <MoneyInput
                value={solicitor}
                onChange={setSolicitor}
                ariaLabel="Solicitor quote"
              />
            </Field>
            <Field label="Searches">
              <MoneyInput
                value={searches}
                onChange={setSearches}
                ariaLabel="Local authority searches"
              />
            </Field>
          </div>

          <Field label="Survey">
            <Segmented
              options={[
                { id: "level2" as const, label: "Level 2 · £500" },
                { id: "level3" as const, label: "Level 3 · £1,000" },
                { id: "none" as const, label: "Skip" },
              ]}
              value={surveyType}
              onChange={setSurveyType}
              ariaLabel="Survey type"
            />
          </Field>

          <Field label="Mortgage fees">
            <MoneyInput
              value={mortgageFees}
              onChange={setMortgageFees}
              ariaLabel="Mortgage fees"
            />
          </Field>
          <label className="check-row">
            <input
              type="checkbox"
              checked={rollMortgage}
              onChange={(e) => setRollMortgage(e.target.checked)}
            />
            <span>Roll mortgage fees into the loan (exclude from day-one cash)</span>
          </label>

          <Field label="Removals buffer">
            <MoneyInput
              value={removals}
              onChange={setRemovals}
              ariaLabel="Removals buffer"
            />
          </Field>

          <label className="check-row">
            <input
              type="checkbox"
              checked={furnitureOn}
              onChange={(e) => setFurnitureOn(e.target.checked)}
            />
            <span>Include furniture / white goods gap</span>
          </label>
          {furnitureOn ? (
            <Field label="Furniture buffer">
              <MoneyInput
                value={furniture}
                onChange={setFurniture}
                ariaLabel="Furniture buffer"
              />
            </Field>
          ) : null}
        </section>

        <section className="panel results" aria-label="Day-one cash results">
          <div className="result-hero">
            <p className="result-kicker">Cash needed day-one</p>
            <p className="result-total">{gbp(dayOne)}</p>
            <p className="result-sub">{COPY.dayOne}</p>
            <div className="chips">
              {chips.map((c) => (
                <span key={c} className="chip">
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="stack">
            <StackRow
              title={`Stamp / land tax (${landTaxLabel(nation)})`}
              amount={tax.amount}
              helper={`${tax.regime}. ${COPY.stamp}`}
            />
            <StackRow
              title="Conveyancing / solicitor"
              amount={solicitor}
              helper={COPY.solicitor}
            />
            <StackRow
              title="Local authority + other searches"
              amount={searches}
              helper={COPY.searches}
            />
            <StackRow
              title={
                surveyType === "none"
                  ? "Survey (skipped)"
                  : surveyType === "level2"
                    ? "Survey — Level 2"
                    : "Survey — Level 3"
              }
              amount={surveyCost}
              helper={COPY.survey}
              muted={surveyType === "none"}
            />
            <StackRow
              title={
                rollMortgage
                  ? "Mortgage fees (rolled into loan)"
                  : "Mortgage fees"
              }
              amount={mortgageDue}
              helper={COPY.mortgage}
              muted={rollMortgage}
            />
            <StackRow
              title="Removals buffer"
              amount={removals}
              helper={COPY.removals}
            />
            {furnitureOn ? (
              <StackRow
                title="Furniture / white goods gap"
                amount={furnitureCost}
                helper={COPY.furniture}
              />
            ) : null}

            <div className="stack-divider" />

            <StackRow
              title="Deposit"
              amount={deposit}
              helper={`${depositPct}% of ${isShared ? `share price (${gbp(equityPrice)})` : "purchase price"}`}
            />
            <div className="stack-total">
              <span>Day-one cash total</span>
              <strong>{gbp(dayOne)}</strong>
            </div>
            <p className="tax-note">{tax.note}</p>
          </div>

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
              <button type="button" className="btn ghost" onClick={copySummary}>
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
              Rates checked {RATES_CHECKED} (Europe/London). {RATES_AS_OF}.{" "}
              Sources: GOV.UK SDLT, Revenue Scotland LBTT/ADS, GOV.WALES LTT.
            </p>
          </aside>
        </section>
      </div>
    </div>
  );
}
