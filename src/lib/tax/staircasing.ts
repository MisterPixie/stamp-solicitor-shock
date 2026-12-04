/**
 * Staircasing land-tax estimate.
 *
 * England & NI (stages path, GOV.UK):
 * - No further SDLT until ownership goes over 80%.
 * - Over 80%: SDLT on total paid to date × (this premium ÷ total paid).
 * - Market-value election on grant → £0 further SDLT.
 * - FTB relief does not apply to staircasing transactions.
 *
 * Wales (GOV.WALES Schedule 15 social-housing guidance):
 * - Same 80% relief + linked-transaction formula as England when no MV election.
 * - MV election on grant → staircasing relieved.
 *
 * Scotland (Revenue Scotland / LBTT(S)A 2013):
 * - No dedicated shared-ownership schedule or statutory MV election.
 * - Each staircasing step estimated on that step’s premium (residential / ADS bands).
 * - Linked-arrangement edge cases: confirm with a solicitor (LBTT4014).
 *
 * Rent NPV and historic purchase tax are out of scope.
 */

import { NON_RESIDENT_SURCHARGE, SDLT_ADDITIONAL, SDLT_STANDARD } from "./rates";
import { gbpNote, landTaxLabel, sharePrice, taxOnBands } from "./helpers";
import { scotlandBase, walesBase } from "./regimes";
import type {
  BuyerType,
  Nation,
  StairProjectionStep,
  StaircasingInput,
  StaircasingTaxResult,
} from "./types";

/** Rates for staircasing — FTB relief does not apply to staircasing. */
function staircasingBuyerRates(
  consideration: number,
  nation: Nation,
  buyerType: BuyerType,
): number {
  const rateBuyer: BuyerType =
    buyerType === "additional" ? "additional" : "next_home";
  if (nation === "england_ni") {
    return rateBuyer === "additional"
      ? taxOnBands(consideration, SDLT_ADDITIONAL)
      : taxOnBands(consideration, SDLT_STANDARD);
  }
  if (nation === "scotland") {
    return scotlandBase(consideration, rateBuyer).amount;
  }
  return walesBase(consideration, rateBuyer).amount;
}

/** England & Wales: stages path over 80% uses the linked apportionment formula. */
function linkedStepTax(
  totalPaidToDate: number,
  stepPremium: number,
  nation: Nation,
  buyerType: BuyerType,
): number {
  const taxOnTotal = staircasingBuyerRates(totalPaidToDate, nation, buyerType);
  return totalPaidToDate > 0
    ? Math.round(taxOnTotal * (stepPremium / totalPaidToDate))
    : 0;
}

export function estimateStaircasingTax(
  input: StaircasingInput,
): StaircasingTaxResult {
  const {
    marketValue,
    currentSharePct,
    targetSharePct,
    nation,
    buyerType,
    priorMarketValueElection,
    nonUkResident = false,
  } = input;

  const stepPct = Math.max(0, targetSharePct - currentSharePct);
  const stepPremium = sharePrice(marketValue, stepPct);
  const priorPaid =
    input.priorConsiderationPaid != null &&
    Number.isFinite(input.priorConsiderationPaid)
      ? Math.max(0, Math.round(input.priorConsiderationPaid))
      : sharePrice(marketValue, currentSharePct);
  const totalPaidToDate = priorPaid + stepPremium;
  const crossesEighty = currentSharePct <= 80 && targetSharePct > 80;

  const empty = (
    amount: number,
    regime: string,
    note: string,
  ): StaircasingTaxResult => ({
    amount,
    regime,
    note,
    taxableConsideration: stepPremium,
    stepPct,
    stepPremium,
    priorPaid,
    totalPaidToDate,
    crossesEighty,
  });

  if (stepPct <= 0 || stepPremium <= 0) {
    return empty(
      0,
      `${landTaxLabel(nation)} · staircasing`,
      "No additional share selected.",
    );
  }

  // Scotland has no statutory market-value election for shared ownership.
  if (nation === "scotland") {
    let amount = staircasingBuyerRates(stepPremium, nation, buyerType);
    let regime = "LBTT · staircasing (this step’s premium)";
    let note =
      "Scotland has no dedicated shared-ownership staircasing relief in LBTT(S)A 2013. Estimated on this step’s premium with residential / ADS bands. Linked-arrangement treatment may differ — confirm with your solicitor (Revenue Scotland LBTT4014). FTB relief does not apply to staircasing. Historic tax and rent NPV out of scope.";

    if (priorMarketValueElection) {
      note = `${note} A prior “market value election” is an England/Wales concept — ignored for this Scotland estimate.`;
    }
    if (nonUkResident) {
      note = `${note} Non-UK resident surcharge is England & NI only — not applied.`;
    }

    return empty(amount, regime, note);
  }

  // England & Wales: MV election settles further staircasing.
  if (priorMarketValueElection) {
    return empty(
      0,
      `${landTaxLabel(nation)} · staircasing (market value election settled)`,
      nation === "wales"
        ? "You elected market-value treatment on the original grant — further staircasing is relieved once any tax on the grant was paid (GOV.WALES Schedule 15). A return may still be needed."
        : "You already paid (or elected) on full market value at grant — further staircasing usually attracts no more tax. A return may still be needed at 100%.",
    );
  }

  // England & Wales stages path: relieved while total share ≤ 80%.
  if (targetSharePct <= 80) {
    return empty(
      0,
      `${landTaxLabel(nation)} · staircasing (under 80% ownership)`,
      nation === "wales"
        ? "Paying in stages: staircasing is relieved while your total share does not exceed 80% (GOV.WALES shared-ownership guidance). Rent NPV not modelled."
        : "Paying in stages: no further SDLT until your share goes over 80%. Rent NPV not modelled.",
    );
  }

  let amount = linkedStepTax(totalPaidToDate, stepPremium, nation, buyerType);
  let regime = `${landTaxLabel(nation)} · staircasing (over 80% linked formula)`;
  let note = crossesEighty
    ? `This step takes you over 80%. Tax ≈ ${landTaxLabel(nation)} on total paid (${gbpNote(totalPaidToDate)}) × this premium ÷ total. FTB relief does not apply to staircasing.`
    : `Already over 80%. Tax ≈ ${landTaxLabel(nation)} on total paid (${gbpNote(totalPaidToDate)}) × this premium ÷ total. FTB relief does not apply to staircasing.`;

  if (nation === "wales") {
    note = `${note} Linked-transaction rules per GOV.WALES Schedule 15.`;
  }

  if (nonUkResident && nation === "england_ni") {
    const surcharge = Math.round(stepPremium * NON_RESIDENT_SURCHARGE);
    amount += surcharge;
    regime = `${regime} + non-UK resident +2%`;
    note = `${note} Non-resident +2% applied to this step’s premium.`;
  } else if (nonUkResident) {
    note = `${note} Non-UK resident surcharge is England & NI only — not applied.`;
  }

  return empty(amount, regime, note);
}

/**
 * Rough path from afterThisShare% to 100% in equal stepSizePct bites.
 * Fees per future step are assumed constant (editable in UI).
 */
export function projectStaircasingToFull(
  afterThisSharePct: number,
  marketValue: number,
  nation: Nation,
  buyerType: BuyerType,
  priorMarketValueElection: boolean,
  priorPaidAfterThisStep: number,
  stepSizePct: number,
  feesPerStep: number,
  nonUkResident = false,
): { steps: StairProjectionStep[]; totalCash: number } {
  const size = Math.max(1, Math.min(50, stepSizePct));
  const steps: StairProjectionStep[] = [];
  let from = Math.min(100, Math.max(0, afterThisSharePct));
  let paid = Math.max(0, priorPaidAfterThisStep);

  while (from < 100 - 1e-9) {
    const to = Math.min(100, Math.round((from + size) * 10) / 10);
    const tax = estimateStaircasingTax({
      marketValue,
      currentSharePct: from,
      targetSharePct: to,
      nation,
      buyerType,
      priorMarketValueElection,
      priorConsiderationPaid: paid,
      nonUkResident,
    });
    const premium = tax.stepPremium;
    const cash = premium + tax.amount + feesPerStep;
    steps.push({
      fromPct: from,
      toPct: to,
      premium,
      tax: tax.amount,
      fees: feesPerStep,
      cash,
    });
    paid += premium;
    from = to;
  }

  return {
    steps,
    totalCash: steps.reduce((s, x) => s + x.cash, 0),
  };
}
