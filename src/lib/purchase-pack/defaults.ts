import { DEFAULTS } from "@/lib/defaults";
import type { PurchaseType } from "@/lib/tax";

/** Auction day-of deposit % (common UK auction condition). */
export const AUCTION_DEPOSIT_PCT = 10;

/** Slightly higher solicitor default for auction pace. */
export const AUCTION_SOLICITOR = 2_200;

/** Extra cash buffer for auction surprises (survey gaps, insurance, packing). */
export const AUCTION_BUFFER_DEFAULT = 1_500;

export const PACK_DEFAULTS = {
  tenure: "freehold" as const,
  leaseYearsRemaining: 85,
  groundRentAnnual: 250,
  /** Discounted consideration for RtB / RtA (taxed price). */
  discountedPrice: 280_000,
  helpToBuyOn: false,
  helpToBuyResidual: 40_000,
  auctionBuffer: AUCTION_BUFFER_DEFAULT,
  replacingMainResidence: false,
} as const;

/**
 * When switching purchase type, nudge deposit / solicitor if still on
 * previous defaults so auction vs standard feel distinct without locking edits.
 */
export function purchaseTypeSideEffects(
  next: PurchaseType,
  current: {
    depositPct: number;
    solicitor: number;
    purchaseType: PurchaseType;
  },
): { depositPct?: number; solicitor?: number; auctionBuffer?: number } {
  const out: {
    depositPct?: number;
    solicitor?: number;
    auctionBuffer?: number;
  } = {};

  if (next === "auction") {
    if (
      current.depositPct === DEFAULTS.depositPct ||
      current.purchaseType !== "auction"
    ) {
      out.depositPct = AUCTION_DEPOSIT_PCT;
    }
    if (
      current.solicitor === DEFAULTS.solicitor ||
      current.solicitor === AUCTION_SOLICITOR
    ) {
      out.solicitor = AUCTION_SOLICITOR;
    }
    out.auctionBuffer = AUCTION_BUFFER_DEFAULT;
  } else if (current.purchaseType === "auction") {
    if (current.solicitor === AUCTION_SOLICITOR) {
      out.solicitor = DEFAULTS.solicitor;
    }
  }

  return out;
}
