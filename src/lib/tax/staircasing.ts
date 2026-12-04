/**
 * Staircasing land-tax estimate.
 *
 * England & NI (stages path, GOV.UK):
 * - No further SDLT until ownership goes over 80%.
 * - Over 80%: SDLT on total paid to date × (this premium ÷ total paid).
 * - Market-value election on grant → £0 further SDLT.
 * - FTB relief does not apply to staircasing transactions.
 *
 * Scotland / Wales: MVP estimates tax on this step’s premium only (confirm with solicitor).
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

/** Rates for staircasing — FTB relief does not apply to staircasing (HMRC). */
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

  if (priorMarketValueElection) {
    return empty(
      0,
      `${landTaxLabel(nation)} · staircasing (market value election settled)`,
      "You already paid (or elected) on full market value at grant — further staircasing usually attracts no more tax. A return may still be needed at 100%.",
    );
  }

  if (nation === "england_ni") {
    if (targetSharePct <= 80) {
      return empty(
        0,
        "SDLT · staircasing (under 80% ownership)",
        "Paying in stages: no further SDLT until your share goes over 80%. Rent NPV not modelled.",
      );
    }

    const taxOnTotal = staircasingBuyerRates(
      totalPaidToDate,
      nation,
      buyerType,
    );
    let amount =
      totalPaidToDate > 0
        ? Math.round(taxOnTotal * (stepPremium / totalPaidToDate))
        : 0;
    let regime = "SDLT · staircasing (over 80% linked formula)";
    let note = crossesEighty
      ? `This step takes you over 80%. Tax ≈ SDLT on total paid (${gbpNote(totalPaidToDate)}) × this premium ÷ total. FTB relief does not apply to staircasing.`
      : `Already over 80%. Tax ≈ SDLT on total paid (${gbpNote(totalPaidToDate)}) × this premium ÷ total. FTB relief does not apply to staircasing.`;

    if (nonUkResident) {
      const surcharge = Math.round(stepPremium * NON_RESIDENT_SURCHARGE);
      amount += surcharge;
      regime = `${regime} + non-UK resident +2%`;
      note = `${note} Non-resident +2% applied to this step’s premium.`;
    }

    return empty(amount, regime, note);
  }

  const amount = staircasingBuyerRates(stepPremium, nation, buyerType);
  const regime = `${landTaxLabel(nation)} · staircasing (premium estimate)`;
  const note = nonUkResident
    ? "Scotland/Wales staircasing estimated on this step’s premium only — confirm linked-transaction rules with your solicitor. Historic tax and rent NPV out of scope. Non-UK resident surcharge is England & NI only — not applied."
    : "Scotland/Wales staircasing estimated on this step’s premium only — confirm linked-transaction rules with your solicitor. Historic tax and rent NPV out of scope.";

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
