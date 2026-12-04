import type { BuyerType, Nation } from "@/lib/tax";
import { sharePrice } from "@/lib/tax";
import { gbp } from "@/lib/format";
import { NATIONS, STAIR_BUYERS } from "./constants";
import { Field } from "./Field";
import { FIELD_HELP } from "./fieldHelp";
import { formatPct } from "./formatters";
import { InfoTip } from "./InfoTip";
import { MoneyInput, PctInput } from "./NumericInputs";
import { OwnershipBar } from "./OwnershipBar";
import { Segmented } from "./Segmented";

export type StaircasingFormProps = {
  price: number;
  setPrice: (n: number) => void;
  nation: Nation;
  setNation: (n: Nation) => void;
  stairBuyer: BuyerType;
  setBuyerType: (b: BuyerType) => void;
  currentShare: number;
  setCurrentShare: (n: number) => void;
  targetShare: number;
  setTargetShare: (n: number) => void;
  stepPremium: number;
  stepPct: number;
  landlord: string;
  setLandlord: (s: string) => void;
  priorElection: boolean;
  setPriorElection: (v: boolean) => void;
  priorPaidOverride: boolean;
  setPriorPaidOverride: (v: boolean) => void;
  priorPaid: number;
  setPriorPaid: (n: number) => void;
  deferredPrice: number;
  nonUkResident: boolean;
  setNonUkResident: (v: boolean) => void;
  stairSolicitor: number;
  setStairSolicitor: (n: number) => void;
  stairValuation: number;
  setStairValuation: (n: number) => void;
  stairHaAdmin: number;
  setStairHaAdmin: (n: number) => void;
  stairMortgage: number;
  setStairMortgage: (n: number) => void;
  rollStairMortgage: boolean;
  setRollStairMortgage: (v: boolean) => void;
  showProjection: boolean;
  setShowProjection: (v: boolean) => void;
  stepSize: number;
  setStepSize: (n: number) => void;
};

export function StaircasingForm(props: StaircasingFormProps) {
  const {
    price,
    setPrice,
    nation,
    setNation,
    stairBuyer,
    setBuyerType,
    currentShare,
    setCurrentShare,
    targetShare,
    setTargetShare,
    stepPremium,
    stepPct,
    landlord,
    setLandlord,
    priorElection,
    setPriorElection,
    priorPaidOverride,
    setPriorPaidOverride,
    priorPaid,
    setPriorPaid,
    deferredPrice,
    nonUkResident,
    setNonUkResident,
    stairSolicitor,
    setStairSolicitor,
    stairValuation,
    setStairValuation,
    stairHaAdmin,
    setStairHaAdmin,
    stairMortgage,
    setStairMortgage,
    rollStairMortgage,
    setRollStairMortgage,
    showProjection,
    setShowProjection,
    stepSize,
    setStepSize,
  } = props;

  return (
    <>
      <h2 className="panel-title">Your staircasing step</h2>

      <Field
        label="Current market value"
        info={FIELD_HELP.stairMarketValue}
        hint={`Premium for +${formatPct(stepPct) || 0}% is ${gbp(stepPremium)}.`}
      >
        <MoneyInput
          value={price}
          onChange={setPrice}
          ariaLabel="Current market value"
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

      <Field
        label="Buyer situation"
        info={FIELD_HELP.stairBuyer}
        hint="First-time buyer relief does not apply to staircasing (HMRC)."
      >
        <Segmented
          options={STAIR_BUYERS}
          value={stairBuyer}
          onChange={setBuyerType}
          ariaLabel="Buyer situation for staircasing"
        />
      </Field>

      <OwnershipBar current={currentShare} target={targetShare} />

      <div className="split-row">
        <Field label="Current share" info={FIELD_HELP.currentShare}>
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
        <Field label="Target share" info={FIELD_HELP.targetShare}>
          <PctInput
            value={targetShare}
            onChange={(pct) =>
              setTargetShare(Math.min(100, Math.max(currentShare + 0.1, pct)))
            }
            ariaLabel="Target share percent"
          />
        </Field>
      </div>

      <Field
        label="Landlord / housing association"
        info={FIELD_HELP.landlord}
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

      {nation === "scotland" ? (
        <p className="field-hint" role="note">
          Scotland: no statutory market-value election — each staircasing step
          is estimated on that step’s premium (confirm linked rules with your
          solicitor).
        </p>
      ) : (
        <label className="check-row">
          <input
            type="checkbox"
            checked={priorElection}
            onChange={(e) => setPriorElection(e.target.checked)}
          />
          <span className="check-row-text">
            I already made a market-value election on the original grant
            (usually £0 further tax)
            <InfoTip
              label="Market-value election"
              text={FIELD_HELP.priorElection}
            />
          </span>
        </label>
      )}

      <label className="check-row">
        <input
          type="checkbox"
          checked={targetShare >= 100}
          onChange={(e) =>
            setTargetShare(
              e.target.checked ? 100 : Math.min(99, currentShare + 10),
            )
          }
        />
        <span className="check-row-text">
          This step reaches 100% (final staircasing / freehold)
          <InfoTip label="Final staircasing" text={FIELD_HELP.finalStair} />
        </span>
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
        <span className="check-row-text">
          Override total already paid for shares
          <InfoTip label="Prior share premiums" text={FIELD_HELP.priorPaid} />
        </span>
      </label>
      {priorPaidOverride ? (
        <Field
          label="Total share premiums paid so far"
          info={FIELD_HELP.priorPaid}
          hint={`Used in the England/Wales over-80% linked formula. Default estimate would be ${gbp(sharePrice(deferredPrice, currentShare))}.`}
        >
          <MoneyInput
            value={priorPaid}
            onChange={setPriorPaid}
            ariaLabel="Total already paid for shares"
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

      <h2 className="panel-title nest">Staircasing fees</h2>

      <div className="split-row">
        <Field label="Solicitor / conveyancing" info={FIELD_HELP.stairSolicitor}>
          <MoneyInput
            value={stairSolicitor}
            onChange={setStairSolicitor}
            ariaLabel="Staircasing solicitor quote"
          />
        </Field>
        <Field label="Valuation" info={FIELD_HELP.stairValuation}>
          <MoneyInput
            value={stairValuation}
            onChange={setStairValuation}
            ariaLabel="Staircasing valuation fee"
          />
        </Field>
      </div>
      <div className="split-row">
        <Field label="HA / landlord admin" info={FIELD_HELP.stairHaAdmin}>
          <MoneyInput
            value={stairHaAdmin}
            onChange={setStairHaAdmin}
            ariaLabel="Housing association admin fee"
          />
        </Field>
        <Field label="Mortgage fees" info={FIELD_HELP.mortgageFees}>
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
          Roll mortgage fees into the loan (exclude from this step’s cash)
        </span>
      </label>
      <label className="check-row">
        <input
          type="checkbox"
          checked={showProjection}
          onChange={(e) => setShowProjection(e.target.checked)}
        />
        <span className="check-row-text">
          Show cost-to-100% projection
          <InfoTip label="Cost-to-100% projection" text={FIELD_HELP.projection} />
        </span>
      </label>
      {showProjection ? (
        <Field
          label="Projection step size"
          info={FIELD_HELP.projection}
          hint="Assumes today’s market value and the same fee stack on every future step."
        >
          <PctInput
            value={stepSize}
            onChange={(pct) => setStepSize(Math.min(50, Math.max(1, pct)))}
            ariaLabel="Projection step size percent"
          />
        </Field>
      ) : null}
    </>
  );
}
