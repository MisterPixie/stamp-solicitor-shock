import { DEFAULTS } from "@/lib/defaults";
import { PACK_DEFAULTS } from "@/lib/purchase-pack";
import type { ScenarioState } from "./types";

export function createDefaultScenario(): ScenarioState {
  return {
    flow: "buying",
    price: DEFAULTS.purchasePrice,
    nation: "england_ni",
    buyerType: "first_time",
    purchaseType: "standard",
    sharePct: 40,
    sharedMethod: "stages",
    nonUkResident: false,
    depositPct: DEFAULTS.depositPct,
    solicitor: DEFAULTS.solicitor,
    searches: DEFAULTS.searches,
    surveyType: "level2",
    mortgageFees: DEFAULTS.mortgageFees,
    rollMortgage: false,
    removals: DEFAULTS.removals,
    furnitureOn: false,
    furniture: DEFAULTS.furniture,
    tenure: PACK_DEFAULTS.tenure,
    leaseYearsRemaining: PACK_DEFAULTS.leaseYearsRemaining,
    groundRentAnnual: PACK_DEFAULTS.groundRentAnnual,
    discountedPrice: PACK_DEFAULTS.discountedPrice,
    helpToBuyOn: PACK_DEFAULTS.helpToBuyOn,
    helpToBuyResidual: PACK_DEFAULTS.helpToBuyResidual,
    auctionBuffer: PACK_DEFAULTS.auctionBuffer,
    replacingMainResidence: PACK_DEFAULTS.replacingMainResidence,
    currentShare: DEFAULTS.stairCurrentShare,
    targetShare: DEFAULTS.stairTargetShare,
    priorElection: false,
    priorPaidOverride: false,
    priorPaid: 0,
    landlord: "",
    stairSolicitor: DEFAULTS.stairSolicitor,
    stairValuation: DEFAULTS.stairValuation,
    stairHaAdmin: DEFAULTS.stairHaAdmin,
    stairMortgage: DEFAULTS.stairMortgageFees,
    rollStairMortgage: false,
    showProjection: true,
    stepSize: DEFAULTS.stairStepSize,
  };
}

/**
 * Meaningful B-side variant for compare:
 * - Shared ownership: flip stages ↔ market-value election
 * - Staircasing: compare a larger step (current + 2×stepSize, capped 100)
 * - RtB/RtA: compare discounted vs closer-to-MV price
 * - Auction: compare with/without auction buffer
 * - Standard purchase: next-home vs first-time (or additional if already next)
 */
export function createCompareVariant(a: ScenarioState): ScenarioState {
  const b: ScenarioState = { ...a };

  if (a.flow === "staircasing") {
    const step = Math.max(5, a.stepSize || 10);
    const next = Math.min(100, a.currentShare + step * 2);
    b.targetShare = next === a.targetShare ? Math.min(100, next + step) : next;
    return b;
  }

  if (a.purchaseType === "shared_ownership") {
    // Scotland has no MV election — compare a different initial share instead.
    if (a.nation === "scotland") {
      b.sharePct = a.sharePct >= 50 ? Math.max(25, a.sharePct - 25) : a.sharePct + 25;
      return b;
    }
    b.sharedMethod =
      a.sharedMethod === "stages" ? "market_value_election" : "stages";
    return b;
  }

  if (
    a.purchaseType === "right_to_buy" ||
    a.purchaseType === "right_to_acquire"
  ) {
    const mid = Math.round((a.price + a.discountedPrice) / 2);
    b.discountedPrice =
      a.discountedPrice === mid
        ? Math.min(a.price, a.discountedPrice + 20_000)
        : mid;
    return b;
  }

  if (a.purchaseType === "auction") {
    b.auctionBuffer = a.auctionBuffer > 0 ? 0 : PACK_DEFAULTS.auctionBuffer;
    return b;
  }

  if (a.buyerType === "first_time") {
    b.buyerType = "next_home";
  } else if (a.buyerType === "next_home") {
    b.buyerType = "additional";
  } else {
    b.replacingMainResidence = !a.replacingMainResidence;
  }
  return b;
}
