import type {
  BuyerType,
  Nation,
  PurchaseType,
  SharedTaxMethod,
} from "@/lib/tax";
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
