import { gbp } from "@/lib/format";
import type { PurchaseType } from "@/lib/tax";
import { purchaseTypeLabel } from "./labels";
import type { PurchasePackNotes, Tenure } from "./types";

export type PackNoteInput = {
  purchaseType: PurchaseType;
  tenure: Tenure;
  leaseYearsRemaining: number;
  groundRentAnnual: number;
  helpToBuyOn: boolean;
  helpToBuyResidual: number;
  replacingMainResidence: boolean;
  buyerIsAdditional: boolean;
  marketValue: number;
  discountedPrice: number;
};

/** Build chips + assumption lines for results / summary. */
export function buildPackNotes(input: PackNoteInput): PurchasePackNotes {
  const chips: string[] = [];
  const lines: string[] = [];

  chips.push(purchaseTypeLabel(input.purchaseType));

  if (input.purchaseType !== "shared_ownership") {
    chips.push(input.tenure === "leasehold" ? "Leasehold" : "Freehold");
  }

  if (input.tenure === "leasehold" && input.purchaseType !== "shared_ownership") {
    const years = Math.max(0, Math.round(input.leaseYearsRemaining));
    const rent = Math.max(0, Math.round(input.groundRentAnnual));
    lines.push(
      `Leasehold note: ~${years} years remaining · ground rent ~${gbp(rent)}/yr. Short leases and escalating ground rent can affect mortgageability — confirm with your solicitor (not modelled in the tax engine).`,
    );
  }

  if (
    input.purchaseType === "right_to_buy" ||
    input.purchaseType === "right_to_acquire"
  ) {
    const discount = Math.max(0, input.marketValue - input.discountedPrice);
    lines.push(
      `${purchaseTypeLabel(input.purchaseType)} assumption: ${landTaxWord()} estimated on the discounted price (${gbp(input.discountedPrice)}), not full MV (${gbp(input.marketValue)}${discount > 0 ? ` · ~${gbp(discount)} discount` : ""}). Eligibility, discount caps, and cost-floor rules are not checked here.`,
    );
  }

  if (input.purchaseType === "auction") {
    lines.push(
      "Auction: contracts usually exchange on the day with ~10% deposit due immediately. Build in a buffer for survey gaps and paced conveyancing — confirm auction special conditions.",
    );
  }

  if (input.helpToBuyOn && input.helpToBuyResidual > 0) {
    lines.push(
      `Help to Buy / equity loan residual: ~${gbp(Math.round(input.helpToBuyResidual))} still owed to Homes England (or equivalent). Shown as a cash note only — not a full redemption or interest calc.`,
    );
  }

  if (input.buyerIsAdditional && input.replacingMainResidence) {
    lines.push(
      "Replacing main residence relief applied in this estimate (standard / main rates instead of higher rates). Time limits and reclaim rules apply — confirm with your solicitor.",
    );
  }

  return { chips, lines };
}

function landTaxWord(): string {
  return "Stamp / land tax";
}

/** Equity price for deposit: discounted for RtB/RtA, share for SO, else MV. */
export function resolveEquityPrice(args: {
  purchaseType: PurchaseType;
  marketValue: number;
  sharePct: number;
  discountedPrice: number;
  sharePriceFn: (mv: number, pct: number) => number;
}): number {
  if (args.purchaseType === "shared_ownership") {
    return args.sharePriceFn(args.marketValue, args.sharePct);
  }
  if (
    args.purchaseType === "right_to_buy" ||
    args.purchaseType === "right_to_acquire"
  ) {
    return Math.max(0, Math.round(args.discountedPrice));
  }
  return args.marketValue;
}
