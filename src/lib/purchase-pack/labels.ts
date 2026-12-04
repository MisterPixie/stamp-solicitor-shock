import type { PurchaseType } from "@/lib/tax";
import type { Tenure } from "./types";

export const PURCHASE_TYPE_META: {
  id: PurchaseType;
  label: string;
  short: string;
  blurb: string;
}[] = [
  {
    id: "standard",
    label: "Standard",
    short: "Standard",
    blurb: "Buying the whole home — freehold or leasehold.",
  },
  {
    id: "shared_ownership",
    label: "Shared ownership",
    short: "Shared",
    blurb: "Buy a % now, rent the rest from a housing association.",
  },
  {
    id: "right_to_buy",
    label: "Right to Buy",
    short: "RtB",
    blurb: "Council tenant discount. Tax usually on the discounted price.",
  },
  {
    id: "right_to_acquire",
    label: "Right to Acquire",
    short: "RtA",
    blurb: "Housing association discount. Tax usually on the discounted price.",
  },
  {
    id: "auction",
    label: "Auction",
    short: "Auction",
    blurb: "Exchange on the day — typically 10% deposit and faster conveyancing.",
  },
];

export function purchaseTypeLabel(id: PurchaseType): string {
  return PURCHASE_TYPE_META.find((p) => p.id === id)?.label ?? id;
}

export function purchaseTypeShort(id: PurchaseType): string {
  return PURCHASE_TYPE_META.find((p) => p.id === id)?.short ?? id;
}

export const TENURE_OPTIONS: { id: Tenure; label: string }[] = [
  { id: "freehold", label: "Freehold" },
  { id: "leasehold", label: "Leasehold" },
];
