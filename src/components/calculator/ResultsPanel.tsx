import type { Nation, StairProjectionStep, TaxResult } from "@/lib/tax";
import { landTaxLabel } from "@/lib/tax";
import { COPY } from "@/lib/defaults";
import { gbp } from "@/lib/format";
import { formatPct } from "./formatters";
import { StackRow } from "./StackRow";
import type { SurveyType } from "./types";

type Common = {
  nation: Nation;
  tax: TaxResult;
  dayOne: number;
  chips: string[];
};

type BuyingResults = Common & {
  mode: "buying";
  solicitor: number;
  searches: number;
  surveyType: SurveyType;
  surveyCost: number;
  mortgageDue: number;
  rollMortgage: boolean;
  removals: number;
  furnitureOn: boolean;
  furnitureCost: number;
  deposit: number;
  depositPct: number;
  isShared: boolean;
  equityPrice: number;
};

type StairResults = Common & {
  mode: "staircasing";
  stepPremium: number;
  stepPct: number;
  deferredPrice: number;
  stairSolicitor: number;
  stairValuation: number;
  stairHaAdmin: number;
  stairMortgageDue: number;
  rollStairMortgage: boolean;
  showProjection: boolean;
  stepSize: number;
  projection: { steps: StairProjectionStep[]; totalCash: number };
  stairCash: number;
};

export type ResultsPanelProps = BuyingResults | StairResults;

export function ResultsPanel(props: ResultsPanelProps) {
  const isStair = props.mode === "staircasing";

  return (
    <>
      <div className="result-hero">
        <p className="result-kicker">
          {isStair ? "Cash for this step" : "Cash needed day-one"}
        </p>
        <p className="result-total">{gbp(props.dayOne)}</p>
        <p className="result-sub">
          {isStair ? COPY.stairCash : COPY.dayOne}
        </p>
        <div className="chips">
          {props.chips.map((c) => (
            <span key={c} className="chip">
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className="stack">
        {isStair ? <StairStack {...props} /> : <BuyStack {...props} />}
      </div>
    </>
  );
}

function BuyStack(props: BuyingResults) {
  const {
    nation,
    tax,
    solicitor,
    searches,
    surveyType,
    surveyCost,
    mortgageDue,
    rollMortgage,
    removals,
    furnitureOn,
    furnitureCost,
    deposit,
    depositPct,
    isShared,
    equityPrice,
    dayOne,
  } = props;

  return (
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
          rollMortgage ? "Mortgage fees (rolled into loan)" : "Mortgage fees"
        }
        amount={mortgageDue}
        helper={COPY.mortgage}
        muted={rollMortgage}
      />
      <StackRow title="Removals buffer" amount={removals} helper={COPY.removals} />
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
    </>
  );
}

function StairStack(props: StairResults) {
  const {
    nation,
    tax,
    stepPremium,
    stepPct,
    deferredPrice,
    stairSolicitor,
    stairValuation,
    stairHaAdmin,
    stairMortgageDue,
    rollStairMortgage,
    showProjection,
    stepSize,
    projection,
    stairCash,
  } = props;

  return (
    <>
      <StackRow
        title="Premium for extra share"
        amount={stepPremium}
        helper={`${formatPct(stepPct) || 0}% of current market value (${gbp(deferredPrice)}).`}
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
            Further cash estimate {gbp(projection.totalCash)} · all-in from here{" "}
            {gbp(stairCash + projection.totalCash)}
          </p>
          <ul className="projection-list">
            {projection.steps.map((s) => (
              <li key={`${s.fromPct}-${s.toPct}`}>
                <span>
                  {formatPct(s.fromPct) || 0}% → {formatPct(s.toPct) || 0}%
                </span>
                <span>{gbp(s.cash)}</span>
              </li>
            ))}
          </ul>
          <p className="field-hint">
            Projection holds today’s MV flat and reuses this fee stack each
            step. Not a quote.
          </p>
        </div>
      ) : null}
    </>
  );
}
