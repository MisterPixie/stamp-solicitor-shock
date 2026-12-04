import type {
  BuyerType,
  Nation,
  PurchaseType,
  SharedTaxMethod,
  StairProjectionStep,
  TaxResult,
} from "@/lib/tax";
import { landTaxLabel, RATES_AS_OF, RATES_CHECKED } from "@/lib/tax";
import { COPY } from "@/lib/defaults";
import { gbp } from "@/lib/format";
import { BUYERS, NATIONS } from "./constants";
import { formatPct } from "./formatters";

export function buildBuyingSummary(args: {
  deferredPrice: number;
  nation: Nation;
  buyerType: BuyerType;
  isShared: boolean;
  sharePct: number;
  equityPrice: number;
  sharedMethod: SharedTaxMethod;
  nonUkResident: boolean;
  depositPct: number;
  deposit: number;
  tax: TaxResult;
  solicitor: number;
  searches: number;
  surveyCost: number;
  mortgageFees: number;
  rollMortgage: boolean;
  removals: number;
  furnitureOn: boolean;
  furniture: number;
  buyDayOne: number;
}): string {
  const {
    deferredPrice,
    nation,
    buyerType,
    isShared,
    sharePct,
    equityPrice,
    sharedMethod,
    nonUkResident,
    depositPct,
    deposit,
    tax,
    solicitor,
    searches,
    surveyCost,
    mortgageFees,
    rollMortgage,
    removals,
    furnitureOn,
    furniture,
    buyDayOne,
  } = args;

  return [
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
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildStairSummary(args: {
  deferredPrice: number;
  nation: Nation;
  currentShare: number;
  targetShare: number;
  stepPct: number;
  stepPremium: number;
  landlord: string;
  priorElection: boolean;
  tax: TaxResult;
  stairSolicitor: number;
  stairValuation: number;
  stairHaAdmin: number;
  stairMortgage: number;
  rollStairMortgage: boolean;
  stairCash: number;
  showProjection: boolean;
  stepSize: number;
  projection: { steps: StairProjectionStep[]; totalCash: number };
}): string {
  const {
    deferredPrice,
    nation,
    currentShare,
    targetShare,
    stepPct,
    stepPremium,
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
    stepSize,
    projection,
  } = args;

  return [
    "Stamp + Solicitor Shock — staircasing estimate",
    `Market value: ${gbp(deferredPrice)} · ${NATIONS.find((n) => n.id === nation)?.label}`,
    `Share: ${formatPct(currentShare) || 0}% → ${formatPct(targetShare) || 0}% (+${formatPct(stepPct) || 0}%)`,
    landlord ? `Landlord / HA: ${landlord}` : null,
    priorElection
      ? "Prior market value election: yes"
      : "Prior market value election: no (stages path)",
    `Premium this step: ${gbp(stepPremium)}`,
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
  ]
    .filter(Boolean)
    .join("\n");
}

export type { PurchaseType, SharedTaxMethod };
