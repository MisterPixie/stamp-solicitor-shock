import type { BuyerType, Nation, SharedTaxMethod } from "@/lib/tax";
import { PURCHASE_TYPE_META, TENURE_OPTIONS } from "@/lib/purchase-pack";
import type { FlowMode } from "./types";

export const NATIONS: { id: Nation; label: string; short: string }[] = [
  { id: "england_ni", label: "England & NI", short: "E&NI" },
  { id: "scotland", label: "Scotland", short: "Scot" },
  { id: "wales", label: "Wales", short: "Wales" },
];

export const BUYERS: { id: BuyerType; label: string }[] = [
  { id: "first_time", label: "First-time" },
  { id: "next_home", label: "Next home" },
  { id: "additional", label: "Additional" },
];

export const STAIR_BUYERS: { id: BuyerType; label: string }[] = [
  { id: "next_home", label: "Main home" },
  { id: "additional", label: "Additional" },
];

export const PURCHASE_TYPES = PURCHASE_TYPE_META.map((p) => ({
  id: p.id,
  label: p.label,
  blurb: p.blurb,
}));

export { TENURE_OPTIONS };

export const SHARED_METHODS: { id: SharedTaxMethod; label: string }[] = [
  { id: "stages", label: "Pay in stages" },
  { id: "market_value_election", label: "Market value election" },
];

export const FLOWS: { id: FlowMode; label: string }[] = [
  { id: "buying", label: "Buying" },
  { id: "staircasing", label: "Staircasing" },
];
