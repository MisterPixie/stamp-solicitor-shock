"use client";

import {
  useMemo,
  useState,
  useDeferredValue,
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
  estimateStaircasingTax,
  landTaxLabel,
  projectStaircasingToFull,
  sharePrice,
} from "@/lib/tax";
import { COPY, DEFAULTS } from "@/lib/defaults";
import { gbp, parseMoney } from "@/lib/format";

type SurveyType = "level2" | "level3" | "none";
type FlowMode = "buying" | "staircasing";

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

const STAIR_BUYERS: { id: BuyerType; label: string }[] = [
  { id: "next_home", label: "Main home" },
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

const FLOWS: { id: FlowMode; label: string }[] = [
  { id: "buying", label: "Buying" },
  { id: "staircasing", label: "Staircasing" },
];

function formatWhole(n: number): string {
  if (!Number.isFinite(n) || n === 0) return "";
  return Math.round(n).toLocaleString("en-GB");
}

function formatPct(n: number): string {
  if (!Number.isFinite(n) || n === 0) return "";
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

function parsePct(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (cleaned === "" || cleaned === ".") return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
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

function PctInput({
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
          onClick={() => onChange(opt.id)}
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

function OwnershipBar({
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

export default function Calculator() {
  const [flow, setFlow] = useState<FlowMode>("buying");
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

  // Staircasing
  const [currentShare, setCurrentShare] = useState<number>(
    DEFAULTS.stairCurrentShare,
  );
  const [targetShare, setTargetShare] = useState<number>(
    DEFAULTS.stairTargetShare,
  );
  const [priorElection, setPriorElection] = useState(false);
  const [priorPaidOverride, setPriorPaidOverride] = useState(false);
  const [priorPaid, setPriorPaid] = useState<number>(0);
  const [landlord, setLandlord] = useState("");
  const [stairSolicitor, setStairSolicitor] = useState<number>(
    DEFAULTS.stairSolicitor,
  );
  const [stairValuation, setStairValuation] = useState<number>(
    DEFAULTS.stairValuation,
  );
  const [stairHaAdmin, setStairHaAdmin] = useState<number>(
    DEFAULTS.stairHaAdmin,
  );
  const [stairMortgage, setStairMortgage] = useState<number>(
    DEFAULTS.stairMortgageFees,
  );
  const [rollStairMortgage, setRollStairMortgage] = useState(false);
  const [showProjection, setShowProjection] = useState(true);
  const [stepSize, setStepSize] = useState<number>(DEFAULTS.stairStepSize);

  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [copied, setCopied] = useState(false);

  const deferredPrice = useDeferredValue(price);
  const isStair = flow === "staircasing";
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

  const buyTax = useMemo(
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

  const stairBuyer: BuyerType =
    buyerType === "additional" ? "additional" : "next_home";

  const stairTax = useMemo(
    () =>
      estimateStaircasingTax({
        marketValue: deferredPrice,
        currentSharePct: currentShare,
        targetSharePct: targetShare,
        nation,
        buyerType: stairBuyer,
        priorMarketValueElection: priorElection,
        priorConsiderationPaid: priorPaidOverride ? priorPaid : undefined,
        nonUkResident,
      }),
    [
      deferredPrice,
      currentShare,
      targetShare,
      nation,
      stairBuyer,
      priorElection,
      priorPaidOverride,
      priorPaid,
      nonUkResident,
    ],
  );

  const deposit = Math.round((equityPrice * depositPct) / 100);
  const furnitureCost = furnitureOn ? furniture : 0;
  const mortgageDue = rollMortgage ? 0 : mortgageFees;
  const stairMortgageDue = rollStairMortgage ? 0 : stairMortgage;

  const buyStack =
    buyTax.amount +
    solicitor +
    searches +
    surveyCost +
    mortgageDue +
    removals +
    furnitureCost;
  const buyDayOne = deposit + buyStack;

  const stairFees =
    stairSolicitor + stairValuation + stairHaAdmin + stairMortgageDue;
  const stairCash = stairTax.stepPremium + stairTax.amount + stairFees;

  const projection = useMemo(() => {
    if (!isStair || !showProjection) {
      return { steps: [], totalCash: 0 };
    }
    return projectStaircasingToFull(
      targetShare,
      deferredPrice,
      nation,
      stairBuyer,
      priorElection,
      stairTax.totalPaidToDate,
      stepSize,
      stairSolicitor + stairValuation + stairHaAdmin + stairMortgageDue,
      nonUkResident,
    );
  }, [
    isStair,
    showProjection,
    targetShare,
    deferredPrice,
    nation,
    stairBuyer,
    priorElection,
    stairTax.totalPaidToDate,
    stepSize,
    stairSolicitor,
    stairValuation,
    stairHaAdmin,
    stairMortgageDue,
    nonUkResident,
  ]);

  const dayOne = isStair ? stairCash : buyDayOne;
  const tax = isStair ? stairTax : buyTax;

  const summaryText = useMemo(() => {
    if (isStair) {
      const lines = [
        "Stamp + Solicitor Shock — staircasing estimate",
        `Market value: ${gbp(deferredPrice)} · ${NATIONS.find((n) => n.id === nation)?.label}`,
        `Share: ${formatPct(currentShare) || 0}% → ${formatPct(targetShare) || 0}% (+${formatPct(stairTax.stepPct) || 0}%)`,
        landlord ? `Landlord / HA: ${landlord}` : null,
        priorElection
          ? "Prior market value election: yes"
          : "Prior market value election: no (stages path)",
        `Premium this step: ${gbp(stairTax.stepPremium)}`,
        `${landTaxLabel(nation)} (${tax.regime}): ${gbp(tax.amount)}`,
        `Solicitor: ${gbp(stairSolicitor)}`,
        `Valuation: ${gbp(stairValuation)}`,
        `HA admin: ${gbp(stairHaAdmin)}`,
        `Mortgage fees: ${gbp(stairMortgage)}${rollStairMortgage ? " (rolled into loan)" : ""}`,
        `Cash for this step: ${gbp(stairCash)}`,
        showProjection && projection.steps.length
          ? `Projected further to 100% in ${formatPct(stepSize) || 0}% steps: ${gbp(projection.totalCash)} (fees assumed constant; MV held flat)`
          : null,
        "",
        "Out of scope: rent NPV, historic purchase tax, multi-step history.",
        COPY.footer,
        `Rates checked ${RATES_CHECKED}. ${RATES_AS_OF}`,
      ].filter(Boolean);
      return lines.join("\n");
    }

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
      `Cash needed day-one: ${gbp(buyDayOne)}`,
      "",
      COPY.footer,
      `Rates checked ${RATES_CHECKED}. ${RATES_AS_OF}`,
    ].filter(Boolean);
    return lines.join("\n");
  }, [
    isStair,
    deferredPrice,
    nation,
    currentShare,
    targetShare,
    stairTax,
    landlord,
    priorElection,
    tax,
    stairSolicitor,
    stairValuation,
    stairHaAdmin,
    stairMortgage,
    rollStairMortgage,
    stairCash,
    showProjection,
    projection,
    stepSize,
    buyerType,
    isShared,
    sharePct,
    equityPrice,
    sharedMethod,
    nonUkResident,
    depositPct,
    deposit,
    solicitor,
    searches,
    surveyCost,
    mortgageFees,
    rollMortgage,
    removals,
    furnitureOn,
    furniture,
    buyDayOne,
  ]);

  const mailto = `mailto:?subject=${encodeURIComponent(
    isStair
      ? "Stamp + Solicitor Shock staircasing estimate"
      : "Stamp + Solicitor Shock estimate",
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

  const chips = (
    isStair
      ? [
          NATIONS.find((n) => n.id === nation)?.label,
          "Staircasing",
          `${formatPct(currentShare) || 0}% → ${formatPct(targetShare) || 0}%`,
          landTaxLabel(nation),
          priorElection ? "MV election" : "Stages path",
          nonUkResident && nation === "england_ni" ? "Non-UK +2%" : null,
        ]
      : [
          NATIONS.find((n) => n.id === nation)?.label,
          BUYERS.find((b) => b.id === buyerType)?.label,
          isShared ? `Shared ${sharePct}%` : "Standard",
          `${depositPct}% deposit`,
          landTaxLabel(nation),
          nonUkResident && nation === "england_ni" ? "Non-UK +2%" : null,
        ]
  ).filter(Boolean) as string[];

  return (
    <div className="calc-shell">
      <header className="hero">
        <p className="brand">Stamp + Solicitor Shock</p>
        <h1 className="hero-line">
          {isStair
            ? "What buying the next share really costs — tax, valuation, and the HA fees."
            : "The cash you need on top of the mortgage — before you celebrate the offer."}
        </h1>
        <p className="hero-sub">
          {isStair
            ? "For shared owners staircasing up. Live UK estimate for the premium, stamp / land tax, and the staircasing fee stack."
            : "Live UK estimate for stamp / land tax, conveyancing, survey, and the buffers people forget. Mobile-first. No login."}
        </p>
      </header>

      <div className="calc-grid">
        <section className="panel inputs" aria-label="Purchase inputs">
          <Field label="Mode">
            <Segmented
              options={FLOWS}
              value={flow}
              onChange={setFlow}
              ariaLabel="Calculator mode"
            />
          </Field>

          <h2 className="panel-title">
            {isStair ? "Your staircasing step" : "Your purchase"}
          </h2>

          <Field
            label="Current market value"
            hint={
              isStair
                ? `Premium for +${formatPct(stairTax.stepPct) || 0}% is ${gbp(stairTax.stepPremium)}.`
                : isShared
                  ? `Share price at ${sharePct}% is ${gbp(equityPrice)}. Live ${landTaxLabel(nation)} updates as you type.`
                  : `Live ${landTaxLabel(nation)} estimate updates as you type.`
            }
          >
            <MoneyInput
              value={price}
              onChange={setPrice}
              ariaLabel="Current market value"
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

          {isStair ? (
            <>
              <Field
                label="Buyer situation"
                hint="First-time buyer relief does not apply to staircasing (HMRC)."
              >
                <Segmented
                  options={STAIR_BUYERS}
                  value={stairBuyer}
                  onChange={(v) => setBuyerType(v)}
                  ariaLabel="Buyer situation for staircasing"
                />
              </Field>

              <OwnershipBar current={currentShare} target={targetShare} />

              <div className="split-row">
                <Field label="Current share">
                  <PctInput
                    value={currentShare}
                    onChange={(pct) => {
                      const next = Math.min(99, Math.max(0, pct));
                      setCurrentShare(next);
                      if (targetShare <= next) {
                        setTargetShare(Math.min(100, next + 10));
                      }
                    }}
                    ariaLabel="Current share percent"
                  />
                </Field>
                <Field label="Target share">
                  <PctInput
                    value={targetShare}
                    onChange={(pct) =>
                      setTargetShare(
                        Math.min(100, Math.max(currentShare + 0.1, pct)),
                      )
                    }
                    ariaLabel="Target share percent"
                  />
                </Field>
              </div>

              <Field
                label="Landlord / housing association"
                hint="Optional — useful on the summary you send to a conveyancer."
              >
                <input
                  className="text-input"
                  type="text"
                  value={landlord}
                  onChange={(e) => setLandlord(e.target.value)}
                  placeholder="e.g. Peabody, L&Q, Clarion"
                  aria-label="Landlord or housing association"
                />
              </Field>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={priorElection}
                  onChange={(e) => setPriorElection(e.target.checked)}
                />
                <span>
                  I already made a market-value election on the original grant
                  (usually £0 further stamp)
                </span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={targetShare >= 100}
                  onChange={(e) =>
                    setTargetShare(e.target.checked ? 100 : Math.min(99, currentShare + 10))
                  }
                />
                <span>This step reaches 100% (final staircasing / freehold)</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={priorPaidOverride}
                  onChange={(e) => {
                    setPriorPaidOverride(e.target.checked);
                    if (e.target.checked && priorPaid === 0) {
                      setPriorPaid(sharePrice(deferredPrice, currentShare));
                    }
                  }}
                />
                <span>Override total already paid for shares</span>
              </label>
              {priorPaidOverride ? (
                <Field
                  label="Total share premiums paid so far"
                  hint={`Used in the over-80% linked SDLT formula. Default estimate would be ${gbp(sharePrice(deferredPrice, currentShare))}.`}
                >
                  <MoneyInput
                    value={priorPaid}
                    onChange={setPriorPaid}
                    ariaLabel="Total already paid for shares"
                  />
                </Field>
              ) : null}
            </>
          ) : (
            <>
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
                    <PctInput
                      value={sharePct}
                      onChange={(pct) =>
                        setSharePct(Math.min(100, Math.max(1, pct)))
                      }
                      ariaLabel="Initial share percent"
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
            </>
          )}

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

          {!isStair ? (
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
                <PctInput
                  value={depositPct}
                  onChange={(pct) =>
                    setDepositPct(Math.min(100, Math.max(0, pct)))
                  }
                  ariaLabel="Deposit percent"
                />
              </div>
            </Field>
          ) : null}

          <h2 className="panel-title nest">
            {isStair ? "Staircasing fees" : "Optional overrides"}
          </h2>

          {isStair ? (
            <>
              <div className="split-row">
                <Field label="Solicitor / conveyancing">
                  <MoneyInput
                    value={stairSolicitor}
                    onChange={setStairSolicitor}
                    ariaLabel="Staircasing solicitor quote"
                  />
                </Field>
                <Field label="Valuation">
                  <MoneyInput
                    value={stairValuation}
                    onChange={setStairValuation}
                    ariaLabel="Staircasing valuation fee"
                  />
                </Field>
              </div>
              <div className="split-row">
                <Field label="HA / landlord admin">
                  <MoneyInput
                    value={stairHaAdmin}
                    onChange={setStairHaAdmin}
                    ariaLabel="Housing association admin fee"
                  />
                </Field>
                <Field label="Mortgage fees">
                  <MoneyInput
                    value={stairMortgage}
                    onChange={setStairMortgage}
                    ariaLabel="Staircasing mortgage fees"
                  />
                </Field>
              </div>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={rollStairMortgage}
                  onChange={(e) => setRollStairMortgage(e.target.checked)}
                />
                <span>
                  Roll mortgage fees into the loan (exclude from this step’s
                  cash)
                </span>
              </label>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={showProjection}
                  onChange={(e) => setShowProjection(e.target.checked)}
                />
                <span>Show cost-to-100% projection</span>
              </label>
              {showProjection ? (
                <Field
                  label="Projection step size"
                  hint="Assumes today’s market value and the same fee stack on every future step."
                >
                  <PctInput
                    value={stepSize}
                    onChange={(pct) =>
                      setStepSize(Math.min(50, Math.max(1, pct)))
                    }
                    ariaLabel="Projection step size percent"
                  />
                </Field>
              ) : null}
            </>
          ) : (
            <>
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
                <span>
                  Roll mortgage fees into the loan (exclude from day-one cash)
                </span>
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
            </>
          )}
        </section>

        <section
          className="panel results"
          aria-label={isStair ? "Staircasing cash results" : "Day-one cash results"}
        >
          <div className="result-hero">
            <p className="result-kicker">
              {isStair ? "Cash for this step" : "Cash needed day-one"}
            </p>
            <p className="result-total">{gbp(dayOne)}</p>
            <p className="result-sub">
              {isStair ? COPY.stairCash : COPY.dayOne}
            </p>
            <div className="chips">
              {chips.map((c) => (
                <span key={c} className="chip">
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="stack">
            {isStair ? (
              <>
                <StackRow
                  title="Premium for extra share"
                  amount={stairTax.stepPremium}
                  helper={`${formatPct(stairTax.stepPct) || 0}% of current market value (${gbp(deferredPrice)}).`}
                />
                <StackRow
                  title={`Stamp / land tax (${landTaxLabel(nation)})`}
                  amount={tax.amount}
                  helper={`${tax.regime}. ${COPY.stamp}`}
                />
                <StackRow
                  title="Conveyancing / solicitor"
                  amount={stairSolicitor}
                  helper={COPY.stairSolicitor}
                />
                <StackRow
                  title="Valuation"
                  amount={stairValuation}
                  helper={COPY.stairValuation}
                />
                <StackRow
                  title="HA / landlord admin"
                  amount={stairHaAdmin}
                  helper={COPY.stairHaAdmin}
                />
                <StackRow
                  title={
                    rollStairMortgage
                      ? "Mortgage fees (rolled into loan)"
                      : "Mortgage fees"
                  }
                  amount={stairMortgageDue}
                  helper={COPY.mortgage}
                  muted={rollStairMortgage}
                />
                <div className="stack-divider" />
                <div className="stack-total">
                  <span>This step total</span>
                  <strong>{gbp(stairCash)}</strong>
                </div>
                <p className="tax-note">{tax.note}</p>

                {showProjection && projection.steps.length > 0 ? (
                  <div className="projection">
                    <p className="projection-title">
                      After this step → 100% ({formatPct(stepSize) || 0}% bites)
                    </p>
                    <p className="projection-sum">
                      Further cash estimate {gbp(projection.totalCash)} · all-in
                      from here {gbp(stairCash + projection.totalCash)}
                    </p>
                    <ul className="projection-list">
                      {projection.steps.map((s) => (
                        <li key={`${s.fromPct}-${s.toPct}`}>
                          <span>
                            {formatPct(s.fromPct) || 0}% →{" "}
                            {formatPct(s.toPct) || 0}%
                          </span>
                          <span>{gbp(s.cash)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="field-hint">
                      Projection holds today’s MV flat and reuses this fee
                      stack each step. Not a quote.
                    </p>
                  </div>
                ) : null}
              </>
            ) : (
              <>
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
                  <strong>{gbp(buyDayOne)}</strong>
                </div>
                <p className="tax-note">{tax.note}</p>
              </>
            )}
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
              Sources: GOV.UK SDLT (incl. shared ownership / staircasing),
              Revenue Scotland LBTT/ADS, GOV.WALES LTT.
            </p>
          </aside>
        </section>
      </div>
    </div>
  );
}
