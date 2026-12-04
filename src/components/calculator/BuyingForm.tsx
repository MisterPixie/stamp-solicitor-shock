import type { BuyerType, Nation, PurchaseType, SharedTaxMethod } from "@/lib/tax";
import { landTaxLabel } from "@/lib/tax";
import type { Tenure } from "@/lib/purchase-pack";
import { purchaseTypeSideEffects } from "@/lib/purchase-pack";
import { gbp, parseMoney } from "@/lib/format";
import {
  BUYERS,
  NATIONS,
  PURCHASE_TYPES,
  SHARED_METHODS,
  TENURE_OPTIONS,
} from "./constants";
import { ChoiceList } from "./ChoiceList";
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
  tenure: Tenure;
  setTenure: (t: Tenure) => void;
  leaseYearsRemaining: number;
  setLeaseYearsRemaining: (n: number) => void;
  groundRentAnnual: number;
  setGroundRentAnnual: (n: number) => void;
  discountedPrice: number;
  setDiscountedPrice: (n: number) => void;
  helpToBuyOn: boolean;
  setHelpToBuyOn: (v: boolean) => void;
  helpToBuyResidual: number;
  setHelpToBuyResidual: (n: number) => void;
  auctionBuffer: number;
  setAuctionBuffer: (n: number) => void;
  replacingMainResidence: boolean;
  setReplacingMainResidence: (v: boolean) => void;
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
    tenure,
    setTenure,
    leaseYearsRemaining,
    setLeaseYearsRemaining,
    groundRentAnnual,
    setGroundRentAnnual,
    discountedPrice,
    setDiscountedPrice,
    helpToBuyOn,
    setHelpToBuyOn,
    helpToBuyResidual,
    setHelpToBuyResidual,
    auctionBuffer,
    setAuctionBuffer,
    replacingMainResidence,
    setReplacingMainResidence,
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

  const isDiscounted =
    purchaseType === "right_to_buy" || purchaseType === "right_to_acquire";
  const isAuction = purchaseType === "auction";
  const showTenure = !isShared;
  const depositBaseLabel = isShared
    ? "share price"
    : isDiscounted
      ? "discounted price"
      : "purchase price";

  function onPurchaseTypeChange(next: PurchaseType) {
    const side = purchaseTypeSideEffects(next, {
      depositPct,
      solicitor,
      purchaseType,
    });
    setPurchaseType(next);
    if (side.depositPct !== undefined) setDepositPct(side.depositPct);
    if (side.solicitor !== undefined) setSolicitor(side.solicitor);
    if (side.auctionBuffer !== undefined) setAuctionBuffer(side.auctionBuffer);
  }

  return (
    <>
      <h2 className="panel-title">Your purchase</h2>

      <Field
        label={
          isShared || isDiscounted ? "Full market value" : "Current market value"
        }
        info={
          isShared || isDiscounted
            ? FIELD_HELP.fullMarketValue
            : FIELD_HELP.marketValue
        }
        hint={
          isShared
            ? `Share price at ${sharePct}% is ${gbp(equityPrice)}. Live ${landTaxLabel(nation)} updates as you type.`
            : isDiscounted
              ? `Discounted price ${gbp(discountedPrice)}. Tax estimate uses the discounted figure.`
              : `Live ${landTaxLabel(nation)} estimate updates as you type.`
        }
      >
        <MoneyInput
          value={price}
          onChange={setPrice}
          ariaLabel={
            isShared || isDiscounted
              ? "Full market value"
              : "Current market value"
          }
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

      {buyerType === "additional" ? (
        <label className="check-row">
          <input
            type="checkbox"
            checked={replacingMainResidence}
            onChange={(e) => setReplacingMainResidence(e.target.checked)}
          />
          <span className="check-row-text">
            Replacing my main residence (estimate without higher rates)
            <InfoTip
              label="Replacing main residence"
              text={FIELD_HELP.replacingMainResidence}
            />
          </span>
        </label>
      ) : null}

      <Field
        label="Purchase type"
        info={FIELD_HELP.purchaseType}
        hint="Pick the deal shape — deposit base, tax notes, and fee defaults follow."
      >
        <ChoiceList
          options={PURCHASE_TYPES}
          value={purchaseType}
          onChange={onPurchaseTypeChange}
          ariaLabel="Purchase type"
        />
      </Field>

      {showTenure ? (
        <Field
          label="Tenure"
          info={FIELD_HELP.tenure}
          hint={
            tenure === "leasehold"
              ? "Ground rent and remaining term are cost notes — not a full lease valuation."
              : "Freehold: no ground-rent note in this estimate."
          }
        >
          <Segmented
            options={TENURE_OPTIONS}
            value={tenure}
            onChange={setTenure}
            ariaLabel="Tenure"
          />
        </Field>
      ) : null}

      {showTenure && tenure === "leasehold" ? (
        <div className="split-row">
          <Field label="Lease years left" info={FIELD_HELP.leaseYears}>
            <NumericDraftInput
              value={leaseYearsRemaining}
              onChange={(n) =>
                setLeaseYearsRemaining(Math.min(999, Math.max(0, n)))
              }
              ariaLabel="Lease years remaining"
              formatDisplay={formatWhole}
              parse={parseMoney}
            />
          </Field>
          <Field label="Ground rent / yr" info={FIELD_HELP.groundRent}>
            <MoneyInput
              value={groundRentAnnual}
              onChange={setGroundRentAnnual}
              ariaLabel="Annual ground rent"
            />
          </Field>
        </div>
      ) : null}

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
          {nation === "scotland" ? (
            <p className="field-hint" role="note">
              Scotland: LBTT is charged on the share premium only — there is no
              statutory market-value election (unlike England/Wales).
            </p>
          ) : (
            <Field
              label="Stamp / land tax method"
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
          )}
        </>
      ) : null}

      {isDiscounted ? (
        <Field
          label="Discounted purchase price"
          info={FIELD_HELP.discountedPrice}
          hint={`Deposit and ${landTaxLabel(nation)} use ${gbp(discountedPrice)} (not full MV ${gbp(deferredPrice)}).`}
        >
          <MoneyInput
            value={discountedPrice}
            onChange={setDiscountedPrice}
            ariaLabel="Discounted purchase price"
          />
        </Field>
      ) : null}

      {isAuction ? (
        <Field
          label="Auction buffer"
          info={FIELD_HELP.auctionBuffer}
          hint="Added to day-one cash. Auctions usually need ~10% deposit on exchange day."
        >
          <MoneyInput
            value={auctionBuffer}
            onChange={setAuctionBuffer}
            ariaLabel="Auction buffer"
          />
        </Field>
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

      <label className="check-row">
        <input
          type="checkbox"
          checked={helpToBuyOn}
          onChange={(e) => setHelpToBuyOn(e.target.checked)}
        />
        <span className="check-row-text">
          Help to Buy / equity loan residual to note
          <InfoTip label="Help to Buy residual" text={FIELD_HELP.helpToBuy} />
        </span>
      </label>
      {helpToBuyOn ? (
        <Field
          label="Equity loan residual"
          info={FIELD_HELP.helpToBuy}
          hint="Shown as a cash note under the stack — not added to day-one purchase cash."
        >
          <MoneyInput
            value={helpToBuyResidual}
            onChange={setHelpToBuyResidual}
            ariaLabel="Help to Buy equity loan residual"
          />
        </Field>
      ) : null}

      <Field
        label="Deposit"
        info={FIELD_HELP.deposit}
        hint={`Your deposit is ${gbp(deposit)} (${depositPct}% of ${depositBaseLabel}).`}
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
