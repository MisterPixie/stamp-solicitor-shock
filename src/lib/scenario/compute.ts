import {
  estimateLandTax,
  estimateStaircasingTax,
  landTaxLabel,
  sharePrice,
} from "@/lib/tax";
import type { BuyerType } from "@/lib/tax";
import { DEFAULTS } from "@/lib/defaults";
import { BUYERS, NATIONS } from "@/components/calculator/constants";
import type { ScenarioState, ScenarioTotals } from "./types";

function surveyCostOf(surveyType: ScenarioState["surveyType"]): number {
  if (surveyType === "level2") return DEFAULTS.surveyLevel2;
  if (surveyType === "level3") return DEFAULTS.surveyLevel3;
  return 0;
}

function scenarioLabel(state: ScenarioState): string {
  if (state.flow === "staircasing") {
    return `Staircasing ${state.currentShare}% → ${state.targetShare}%`;
  }
  if (state.purchaseType === "shared_ownership") {
    const method =
      state.sharedMethod === "market_value_election"
        ? "MV election"
        : "stages";
    return `Shared ${state.sharePct}% · ${method}`;
  }
  const buyer = BUYERS.find((b) => b.id === state.buyerType)?.label ?? "Buyer";
  return `Standard · ${buyer}`;
}

export function computeScenarioTotals(state: ScenarioState): ScenarioTotals {
  const isStair = state.flow === "staircasing";
  const isShared = state.purchaseType === "shared_ownership";
  const equityPrice = isShared
    ? sharePrice(state.price, state.sharePct)
    : state.price;

  if (isStair) {
    const stairBuyer: BuyerType =
      state.buyerType === "additional" ? "additional" : "next_home";
    const tax = estimateStaircasingTax({
      marketValue: state.price,
      currentSharePct: state.currentShare,
      targetSharePct: state.targetShare,
      nation: state.nation,
      buyerType: stairBuyer,
      priorMarketValueElection: state.priorElection,
      priorConsiderationPaid: state.priorPaidOverride
        ? state.priorPaid
        : undefined,
      nonUkResident: state.nonUkResident,
    });
    const mortgageDue = state.rollStairMortgage ? 0 : state.stairMortgage;
    const fees =
      state.stairSolicitor +
      state.stairValuation +
      state.stairHaAdmin +
      mortgageDue;
    const dayOne = tax.stepPremium + tax.amount + fees;
    const nationLabel = NATIONS.find((n) => n.id === state.nation)?.label;
    return {
      label: scenarioLabel(state),
      dayOne,
      tax: tax.amount,
      deposit: 0,
      fees,
      premium: tax.stepPremium,
      note: tax.note,
      chips: [
        nationLabel,
        "Staircasing",
        `${state.currentShare}% → ${state.targetShare}%`,
        landTaxLabel(state.nation),
        state.priorElection ? "MV election" : "Stages path",
      ].filter(Boolean) as string[],
    };
  }

  const tax = estimateLandTax({
    marketValue: state.price,
    nation: state.nation,
    buyerType: state.buyerType,
    purchaseType: state.purchaseType,
    sharePct: state.sharePct,
    sharedMethod: state.sharedMethod,
    nonUkResident: state.nonUkResident,
  });
  const deposit = Math.round((equityPrice * state.depositPct) / 100);
  const surveyCost = surveyCostOf(state.surveyType);
  const mortgageDue = state.rollMortgage ? 0 : state.mortgageFees;
  const furnitureCost = state.furnitureOn ? state.furniture : 0;
  const fees =
    tax.amount +
    state.solicitor +
    state.searches +
    surveyCost +
    mortgageDue +
    state.removals +
    furnitureCost;
  const dayOne = deposit + fees;
  const nationLabel = NATIONS.find((n) => n.id === state.nation)?.label;
  const buyerLabel = BUYERS.find((b) => b.id === state.buyerType)?.label;

  return {
    label: scenarioLabel(state),
    dayOne,
    tax: tax.amount,
    deposit,
    fees: fees - tax.amount,
    premium: 0,
    note: tax.note,
    chips: [
      nationLabel,
      buyerLabel,
      isShared ? `Shared ${state.sharePct}%` : "Standard",
      `${state.depositPct}% deposit`,
      landTaxLabel(state.nation),
    ].filter(Boolean) as string[],
  };
}

export function compareDelta(a: ScenarioTotals, b: ScenarioTotals): number {
  return b.dayOne - a.dayOne;
}
