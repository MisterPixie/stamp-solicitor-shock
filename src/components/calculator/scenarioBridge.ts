import type { ScenarioState } from "@/lib/scenario";
import type { FlowMode, SurveyType } from "./types";
import type {
  BuyerType,
  Nation,
  PurchaseType,
  SharedTaxMethod,
} from "@/lib/tax";

/** Flat bag of Calculator field values — kept explicit for apply/collect. */
export type CalculatorFields = {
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

export function collectScenario(fields: CalculatorFields): ScenarioState {
  return { ...fields };
}

export type ScenarioSetters = {
  setFlow: (v: FlowMode) => void;
  setPrice: (v: number) => void;
  setNation: (v: Nation) => void;
  setBuyerType: (v: BuyerType) => void;
  setPurchaseType: (v: PurchaseType) => void;
  setSharePct: (v: number) => void;
  setSharedMethod: (v: SharedTaxMethod) => void;
  setNonUkResident: (v: boolean) => void;
  setDepositPct: (v: number) => void;
  setSolicitor: (v: number) => void;
  setSearches: (v: number) => void;
  setSurveyType: (v: SurveyType) => void;
  setMortgageFees: (v: number) => void;
  setRollMortgage: (v: boolean) => void;
  setRemovals: (v: number) => void;
  setFurnitureOn: (v: boolean) => void;
  setFurniture: (v: number) => void;
  setCurrentShare: (v: number) => void;
  setTargetShare: (v: number) => void;
  setPriorElection: (v: boolean) => void;
  setPriorPaidOverride: (v: boolean) => void;
  setPriorPaid: (v: number) => void;
  setLandlord: (v: string) => void;
  setStairSolicitor: (v: number) => void;
  setStairValuation: (v: number) => void;
  setStairHaAdmin: (v: number) => void;
  setStairMortgage: (v: number) => void;
  setRollStairMortgage: (v: boolean) => void;
  setShowProjection: (v: boolean) => void;
  setStepSize: (v: number) => void;
};

export function applyScenario(
  state: ScenarioState,
  setters: ScenarioSetters,
): void {
  setters.setFlow(state.flow);
  setters.setPrice(state.price);
  setters.setNation(state.nation);
  setters.setBuyerType(state.buyerType);
  setters.setPurchaseType(state.purchaseType);
  setters.setSharePct(state.sharePct);
  setters.setSharedMethod(state.sharedMethod);
  setters.setNonUkResident(state.nonUkResident);
  setters.setDepositPct(state.depositPct);
  setters.setSolicitor(state.solicitor);
  setters.setSearches(state.searches);
  setters.setSurveyType(state.surveyType);
  setters.setMortgageFees(state.mortgageFees);
  setters.setRollMortgage(state.rollMortgage);
  setters.setRemovals(state.removals);
  setters.setFurnitureOn(state.furnitureOn);
  setters.setFurniture(state.furniture);
  setters.setCurrentShare(state.currentShare);
  setters.setTargetShare(state.targetShare);
  setters.setPriorElection(state.priorElection);
  setters.setPriorPaidOverride(state.priorPaidOverride);
  setters.setPriorPaid(state.priorPaid);
  setters.setLandlord(state.landlord);
  setters.setStairSolicitor(state.stairSolicitor);
  setters.setStairValuation(state.stairValuation);
  setters.setStairHaAdmin(state.stairHaAdmin);
  setters.setStairMortgage(state.stairMortgage);
  setters.setRollStairMortgage(state.rollStairMortgage);
  setters.setShowProjection(state.showProjection);
  setters.setStepSize(state.stepSize);
}
