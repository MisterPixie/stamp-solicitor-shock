import type { Nation, StairProjectionStep, TaxResult } from "@/lib/tax";
import { landTaxLabel } from "@/lib/tax";
import { COPY } from "@/lib/defaults";
import { gbp } from "@/lib/format";
import { FIELD_HELP } from "./fieldHelp";
import { formatPct } from "./formatters";
import { InfoTip } from "./InfoTip";
import { StackRow } from "./StackRow";
import type { SurveyType } from "./types";
import {
  whyAuctionBuffer,
  whyDeposit,
  whyFurniture,
  whyHaAdmin,
  whyHelpToBuy,
  whyMortgageFees,
  whyPremium,
  whyRemovals,
  whySearches,
  whySolicitor,
  whyStamp,
  whySurvey,
  whyValuation,
} from "./whyNumberContent";

type Common = {
  nation: Nation;
  tax: TaxResult;
  dayOne: number;
  chips: string[];
  nonUkResident: boolean;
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
  isDiscounted: boolean;
  isAuction: boolean;
  equityPrice: number;
  auctionBuffer: number;
  helpToBuyOn: boolean;
  helpToBuyResidual: number;
  packLines: string[];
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
          <span>{isStair ? "Cash for this step" : "Cash needed day-one"}</span>
          <InfoTip
            label={isStair ? "Cash for this step" : "Cash needed day-one"}
            text={isStair ? FIELD_HELP.stairCash : FIELD_HELP.dayOne}
          />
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
    isDiscounted,
    isAuction,
    equityPrice,
    auctionBuffer,
    helpToBuyOn,
    helpToBuyResidual,
    packLines,
    dayOne,
    nonUkResident,
  } = props;

  const depositHelper = isShared
    ? `share price (${gbp(equityPrice)})`
    : isDiscounted
      ? `discounted price (${gbp(equityPrice)})`
      : "purchase price";

  const stampWhy = whyStamp({
    nation,
    shared: isShared,
    nonResident: nonUkResident && nation === "england_ni",
  });

  return (
    <>
      <StackRow
        title={`Stamp / land tax (${landTaxLabel(nation)})`}
        amount={tax.amount}
        helper={tax.regime}
        info={FIELD_HELP.stamp}
        why={stampWhy}
      />
      <StackRow
        title="Conveyancing / solicitor"
        amount={solicitor}
        info={FIELD_HELP.solicitor}
        why={whySolicitor(false)}
      />
      <StackRow
        title="Local authority + other searches"
        amount={searches}
        info={FIELD_HELP.searches}
        why={whySearches()}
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
        info={FIELD_HELP.survey}
        why={whySurvey()}
        muted={surveyType === "none"}
      />
      <StackRow
        title={
          rollMortgage ? "Mortgage fees (rolled into loan)" : "Mortgage fees"
        }
        amount={mortgageDue}
        info={FIELD_HELP.mortgageFees}
        why={whyMortgageFees()}
        muted={rollMortgage}
      />
      <StackRow
        title="Removals buffer"
        amount={removals}
        info={FIELD_HELP.removals}
        why={whyRemovals()}
      />
      {furnitureOn ? (
        <StackRow
          title="Furniture / white goods gap"
          amount={furnitureCost}
          info={FIELD_HELP.furniture}
          why={whyFurniture()}
        />
      ) : null}
      {isAuction && auctionBuffer > 0 ? (
        <StackRow
          title="Auction buffer"
          amount={auctionBuffer}
          info={FIELD_HELP.auctionBuffer}
          why={whyAuctionBuffer()}
        />
      ) : null}

      <div className="stack-divider" />

      <StackRow
        title="Deposit"
        amount={deposit}
        helper={`${depositPct}% of ${depositHelper}`}
        info={FIELD_HELP.deposit}
        why={whyDeposit(depositHelper)}
      />
      <div className="stack-total">
        <span>Day-one cash total</span>
        <strong>{gbp(dayOne)}</strong>
      </div>
      <p className="tax-note">{tax.note}</p>

      {helpToBuyOn && helpToBuyResidual > 0 ? (
        <StackRow
          title="Help to Buy equity loan residual (note)"
          amount={helpToBuyResidual}
          helper={COPY.helpToBuy}
          info={FIELD_HELP.helpToBuy}
          why={whyHelpToBuy()}
          muted
        />
      ) : null}

      {packLines.length > 0 ? (
        <div className="pack-notes">
          <p className="pack-notes-title">Purchase-type notes</p>
          <ul>
            {packLines.map((line) => (
              <li key={line.slice(0, 48)}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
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
    nonUkResident,
  } = props;

  const stampWhy = whyStamp({
    nation,
    shared: true,
    staircasing: true,
    nonResident: nonUkResident && nation === "england_ni",
  });

  return (
    <>
      <StackRow
        title="Premium for extra share"
        amount={stepPremium}
        helper={`${formatPct(stepPct) || 0}% of current market value (${gbp(deferredPrice)}).`}
        info={FIELD_HELP.premium}
        why={whyPremium()}
      />
      <StackRow
        title={`Stamp / land tax (${landTaxLabel(nation)})`}
        amount={tax.amount}
        helper={tax.regime}
        info={FIELD_HELP.stamp}
        why={stampWhy}
      />
      <StackRow
        title="Conveyancing / solicitor"
        amount={stairSolicitor}
        info={FIELD_HELP.stairSolicitor}
        why={whySolicitor(true)}
      />
      <StackRow
        title="Valuation"
        amount={stairValuation}
        info={FIELD_HELP.stairValuation}
        why={whyValuation()}
      />
      <StackRow
        title="HA / landlord admin"
        amount={stairHaAdmin}
        info={FIELD_HELP.stairHaAdmin}
        why={whyHaAdmin()}
      />
      <StackRow
        title={
          rollStairMortgage
            ? "Mortgage fees (rolled into loan)"
            : "Mortgage fees"
        }
        amount={stairMortgageDue}
        info={FIELD_HELP.mortgageFees}
        why={whyMortgageFees()}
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
