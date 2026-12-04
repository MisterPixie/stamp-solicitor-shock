/**
 * UK residential land-tax estimates — public barrel.
 * Implementation is split by responsibility under this folder.
 */

export type {
  Band,
  BuyerType,
  Nation,
  PurchaseType,
  RegimeSlice,
  SharedTaxMethod,
  StairProjectionStep,
  StaircasingInput,
  StaircasingTaxResult,
  TaxInput,
  TaxResult,
} from "./types";

export { RATES_AS_OF, RATES_CHECKED } from "./rates";
export {
  RATES_META,
  OFFICIAL_SOURCES,
  allPrimaryTaxSources,
  taxSourcesForNation,
} from "./sources";
export type { OfficialPublisher, OfficialSource } from "./sources";
export { landTaxLabel, sharePrice, taxOnBands } from "./helpers";
export { sdltFirstTime, sdltFirstTimeShared } from "./regimes";
export { estimateLandTax } from "./purchase";
export { estimateStaircasingTax, projectStaircasingToFull } from "./staircasing";
