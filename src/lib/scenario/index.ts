export type {
  ScenarioLabel,
  ScenarioState,
  ScenarioTotals,
  SharePayload,
} from "./types";
export { createCompareVariant, createDefaultScenario } from "./defaults";
export {
  buildShareSearch,
  buildShareUrl,
  decodeSharePayload,
  encodeSharePayload,
  parseShareFromSearch,
  QUERY_KEY,
} from "./encode";
export { compareDelta, computeScenarioTotals } from "./compute";
