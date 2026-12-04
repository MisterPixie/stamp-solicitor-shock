import type { BuyerType, Nation, PurchaseType, SharedTaxMethod } from "@/lib/tax";
import { landTaxLabel } from "@/lib/tax";
import { gbp, parseMoney } from "@/lib/format";
import { BUYERS, NATIONS, PURCHASE_TYPES, SHARED_METHODS } from "./constants";
import { Field } from "./Field";
import { FIELD_HELP } from "./fieldHelp";
import { formatWhole } from "./formatters";
import { InfoTip } from "./InfoTip";
import { MoneyInput, NumericDraftInput, PctInput } from "./NumericInputs";
import { Segmented } from "./Segmented";
import type { SurveyType } from "./types";

export type BuyingFormProps = {
  price: number;
  setPrice: (n: number) => void;
  nation: Nation;
  setNation: (n: Nation) => void;
  buyerType: BuyerType;
  setBuyerType: (b: BuyerType) => void;
  purchaseType: PurchaseType;
  setPurchaseType: (p: PurchaseType) => void;
  sharePct: number;
  setSharePct: (n: number) => void;
  sharedMethod: SharedTaxMethod;
  setSharedMethod: (m: SharedTaxMethod) => void;
  nonUkResident: boolean;
  setNonUkResident: (v: boolean) => void;
  deposit: number;
  depositPct: number;
  setDepositPct: (n: number) => void;
  equityPrice: number;
  deferredPrice: number;
  isShared: boolean;
  solicitor: number;
  setSolicitor: (n: number) => void;
  searches: number;
  setSearches: (n: number) => void;
  surveyType: SurveyType;
  setSurveyType: (s: SurveyType) => void;
  mortgageFees: number;
  setMortgageFees: (n: number) => void;
  rollMortgage: boolean;
  setRollMortgage: (v: boolean) => void;
  removals: number;
  setRemovals: (n: number) => void;
  furnitureOn: boolean;
  setFurnitureOn: (v: boolean) => void;
  furniture: number;
  setFurniture: (n: number) => void;
};

export function BuyingForm(props: BuyingFormProps) {
  const {
    price,
    setPrice,
    nation,
    setNation,
    buyerType,
    setBuyerType,
    purchaseType,
    setPurchaseType,
    sharePct,
    setSharePct,
    sharedMethod,
    setSharedMethod,
    nonUkResident,
    setNonUkResident,
    deposit,
    depositPct,
    setDepositPct,
    equityPrice,
    deferredPrice,
    isShared,
    solicitor,
    setSolicitor,
    searches,
    setSearches,
    surveyType,
    setSurveyType,
    mortgageFees,
    setMortgageFees,
    rollMortgage,
    setRollMortgage,
    removals,
    setRemovals,
    furnitureOn,
    setFurnitureOn,
    furniture,
    setFurniture,
  } = props;

  return (
    <>
      <h2 className="panel-title">Your purchase</h2>

      <Field
        label={isShared ? "Full market value" : "Current market value"}
        info={isShared ? FIELD_HELP.fullMarketValue : FIELD_HELP.marketValue}
        hint={
          isShared
            ? `Share price at ${sharePct}% is ${gbp(equityPrice)}. Live ${landTaxLabel(nation)} updates as you type.`
            : `Live ${landTaxLabel(nation)} estimate updates as you type.`
        }
      >
        <MoneyInput
          value={price}
          onChange={setPrice}
          ariaLabel={isShared ? "Full market value" : "Current market value"}
        />
      </Field>

      <Field label="Location" info={FIELD_HELP.location}>
        <Segmented
          options={NATIONS.map((n) => ({ id: n.id, label: n.label }))}
          value={nation}
          onChange={setNation}
          ariaLabel="Nation"
        />
      </Field>

      <Field label="Buyer type" info={FIELD_HELP.buyerType}>
        <Segmented
          options={BUYERS}
          value={buyerType}
          onChange={setBuyerType}
          ariaLabel="Buyer type"
        />
      </Field>

      <Field
        label="Purchase type"
        info={FIELD_HELP.purchaseType}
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
            info={FIELD_HELP.initialShare}
            hint={`You are buying ${sharePct}% — ${gbp(equityPrice)} of ${gbp(deferredPrice)}.`}
          >
            <PctInput
              value={sharePct}
              onChange={(pct) => setSharePct(Math.min(100, Math.max(1, pct)))}
              ariaLabel="Initial share percent"
            />
          </Field>
          <Field
            label="Stamp duty method"
            info={FIELD_HELP.sharedMethod}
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
          <span className="check-row-text">
            Non-UK resident for SDLT (+2% surcharge on the taxable amount)
            <InfoTip label="Non-UK resident" text={FIELD_HELP.nonUkResident} />
          </span>
        </label>
      ) : null}

      <Field
        label="Deposit"
        info={FIELD_HELP.deposit}
        hint={`Your deposit is ${gbp(deposit)} (${depositPct}% of ${isShared ? "share price" : "purchase price"}).`}
      >
        <div className="split-row">
          <NumericDraftInput
            value={deposit}
            onChange={(amt) => {
              if (equityPrice > 0) {
                setDepositPct(
                  Math.min(100, Math.round((amt / equityPrice) * 1000) / 10),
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
            onChange={(pct) => setDepositPct(Math.min(100, Math.max(0, pct)))}
            ariaLabel="Deposit percent"
          />
        </div>
      </Field>

      <h2 className="panel-title nest">Optional overrides</h2>

      <div className="split-row">
        <Field label="Solicitor / conveyancing" info={FIELD_HELP.solicitor}>
          <MoneyInput
            value={solicitor}
            onChange={setSolicitor}
            ariaLabel="Solicitor quote"
          />
        </Field>
        <Field label="Searches" info={FIELD_HELP.searches}>
          <MoneyInput
            value={searches}
            onChange={setSearches}
            ariaLabel="Local authority searches"
          />
        </Field>
      </div>

      <Field label="Survey" info={FIELD_HELP.survey}>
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

      <Field label="Mortgage fees" info={FIELD_HELP.mortgageFees}>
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

      <Field label="Removals buffer" info={FIELD_HELP.removals}>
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
        <span className="check-row-text">
          Include furniture / white goods gap
          <InfoTip label="Furniture buffer" text={FIELD_HELP.furniture} />
        </span>
      </label>
      {furnitureOn ? (
        <Field label="Furniture buffer" info={FIELD_HELP.furniture}>
          <MoneyInput
            value={furniture}
            onChange={setFurniture}
            ariaLabel="Furniture buffer"
          />
        </Field>
      ) : null}
    </>
  );
}
