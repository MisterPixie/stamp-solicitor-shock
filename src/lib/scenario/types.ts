import type {
  BuyerType,
  Nation,
  PurchaseType,
  SharedTaxMethod,
} from "@/lib/tax";
import type { Tenure } from "@/lib/purchase-pack";
import type { FlowMode, SurveyType } from "@/components/calculator/types";

/** Serializable calculator inputs for share links + compare. */
export type ScenarioState = {
  flow: FlowMode;
  price: number;
  nation: Nation;
  buyerType: BuyerType;
  purchaseType: PurchaseType;
  sharePct: number;
  sharedMethod: SharedTaxMethod;
  nonUkResident: boolean;
  depositPct: number;
  solicitor: number;
  searches: number;
  surveyType: SurveyType;
  mortgageFees: number;
  rollMortgage: boolean;
  removals: number;
  furnitureOn: boolean;
  furniture: number;
  /** Freehold vs leasehold (notes only for non-SO). */
  tenure: Tenure;
  leaseYearsRemaining: number;
  groundRentAnnual: number;
  /** RtB / RtA discounted consideration. */
  discountedPrice: number;
  helpToBuyOn: boolean;
  helpToBuyResidual: number;
  /** Auction cash buffer (in day-one when purchase type is auction). */
  auctionBuffer: number;
  /** Additional buyer claiming replacing-main-residence relief. */
  replacingMainResidence: boolean;
  currentShare: number;
  targetShare: number;
  priorElection: boolean;
  priorPaidOverride: boolean;
  priorPaid: number;
  landlord: string;
  stairSolicitor: number;
  stairValuation: number;
  stairHaAdmin: number;
  stairMortgage: number;
  rollStairMortgage: boolean;
  showProjection: boolean;
  stepSize: number;
};

export type ScenarioLabel = "A" | "B";

export type ScenarioTotals = {
  label: string;
  dayOne: number;
  tax: number;
  deposit: number;
  fees: number;
  premium: number;
  note: string;
  chips: string[];
};

export type SharePayload = {
  v: 1;
  a: ScenarioState;
  /** Present when compare mode is on. */
  b?: ScenarioState;
};
