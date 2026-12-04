import type {
  BuyerType,
  Nation,
  PurchaseType,
  SharedTaxMethod,
  StairProjectionStep,
  TaxResult,
} from "@/lib/tax";
import { landTaxLabel, RATES_AS_OF, RATES_CHECKED } from "@/lib/tax";
import type { Tenure } from "@/lib/purchase-pack";
import { purchaseTypeLabel } from "@/lib/purchase-pack";
import { COPY } from "@/lib/defaults";
import { gbp } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";
import { BUYERS, NATIONS } from "./constants";
import { formatPct } from "./formatters";

export function buildBuyingSummary(args: {
  deferredPrice: number;
  nation: Nation;
  buyerType: BuyerType;
  purchaseType: PurchaseType;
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
  tenure: Tenure;
  discountedPrice: number;
  isDiscounted: boolean;
  isAuction: boolean;
  auctionBuffer: number;
  helpToBuyOn: boolean;
  helpToBuyResidual: number;
  replacingMainResidence: boolean;
  packLines: string[];
}): string {
  const {
    deferredPrice,
    nation,
    buyerType,
    purchaseType,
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
    tenure,
    discountedPrice,
    isDiscounted,
    isAuction,
    auctionBuffer,
    helpToBuyOn,
    helpToBuyResidual,
    replacingMainResidence,
    packLines,
  } = args;

  const purchaseLine = isShared
    ? `Shared ownership: ${sharePct}% share (${gbp(equityPrice)}) · ${sharedMethod === "stages" ? "pay in stages" : "market value election"}`
    : isDiscounted
      ? `${purchaseTypeLabel(purchaseType)}: MV ${gbp(deferredPrice)} · discounted ${gbp(discountedPrice)} · ${tenure}`
      : `Purchase type: ${purchaseTypeLabel(purchaseType)} · ${tenure}`;

  return [
    `${SITE_NAME} — day-one cash estimate`,
    `Purchase: ${gbp(deferredPrice)} market value · ${NATIONS.find((n) => n.id === nation)?.label} · ${BUYERS.find((b) => b.id === buyerType)?.label}`,
    purchaseLine,
    replacingMainResidence && buyerType === "additional"
      ? "Replacing main residence relief: on"
      : null,
    nonUkResident ? "Non-UK resident SDLT surcharge: on" : null,
    `Deposit (${depositPct}% of ${isShared ? "share" : isDiscounted ? "discounted price" : "price"}): ${gbp(deposit)}`,
    `${landTaxLabel(nation)} (${tax.regime}): ${gbp(tax.amount)}`,
    `Solicitor: ${gbp(solicitor)}`,
    `Searches: ${gbp(searches)}`,
    `Survey: ${gbp(surveyCost)}`,
    `Mortgage fees: ${gbp(mortgageFees)}${rollMortgage ? " (rolled into loan)" : ""}`,
    `Removals buffer: ${gbp(removals)}`,
    furnitureOn ? `Furniture gap: ${gbp(furniture)}` : null,
    isAuction && auctionBuffer > 0
      ? `Auction buffer: ${gbp(auctionBuffer)}`
      : null,
    helpToBuyOn
      ? `Help to Buy residual (note): ${gbp(helpToBuyResidual)}`
      : null,
    `Cash needed day-one: ${gbp(buyDayOne)}`,
    ...packLines.map((l) => `Note: ${l}`),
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
    `${SITE_NAME} — staircasing estimate`,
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
