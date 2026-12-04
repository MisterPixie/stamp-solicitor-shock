/**
 * Initial purchase / shared-ownership grant tax estimate.
 *
 * Assumptions (MVP):
 * - England & Wales shared ownership “pay in stages”: tax on initial share premium only; rent NPV not modelled.
 * - England & Wales “market value election”: tax on full market value; staircasing assumed settled.
 * - Scotland shared ownership: LBTT on the share premium only — no statutory MV election
 *   (LBTT(S)A 2013 has no shared-ownership schedule). Shared equity (e.g. LIFT) is different and not modelled.
 * - Wales shared ownership: stages vs MV election per GOV.WALES Schedule 15 social-housing guidance.
 * - Non-UK resident: England/NI +2% surcharge on the taxable consideration (not Scotland/Wales).
 * - Right to Buy / Right to Acquire: tax on discounted consideration (price paid); eligibility
 *   and discount caps not validated.
 * - Auction: same tax bands as a standard purchase (deposit/pace handled outside the tax engine).
 * - Replacing main residence: when toggled on an “additional” buyer, estimate uses next-home /
 *   main rates with a reclaim/time-limit caveat.
 * - Company / trust / 6+ dwellings / linked purchases not modelled.
 */

import { NON_RESIDENT_SURCHARGE } from "./rates";
import { gbpNote, landTaxLabel, sharePrice } from "./helpers";
import { englandBase, scotlandBase, walesBase } from "./regimes";
import type { BuyerType, Nation, PurchaseType, TaxInput, TaxResult } from "./types";

function isDiscountedScheme(purchaseType: PurchaseType): boolean {
  return (
    purchaseType === "right_to_buy" || purchaseType === "right_to_acquire"
  );
}

function effectiveBuyerType(
  buyerType: BuyerType,
  replacingMainResidence: boolean,
): BuyerType {
  if (buyerType === "additional" && replacingMainResidence) {
    return "next_home";
  }
  return buyerType;
}

export function estimateLandTax(
  marketValueOrInput: number | TaxInput,
  nationArg?: Nation,
  buyerTypeArg?: BuyerType,
): TaxResult {
  // Back-compat for older call shape used in tests
  const input: TaxInput =
    typeof marketValueOrInput === "number"
      ? {
          marketValue: marketValueOrInput,
          nation: nationArg!,
          buyerType: buyerTypeArg!,
        }
      : marketValueOrInput;

  const {
    marketValue,
    nation,
    buyerType,
    purchaseType = "standard",
    sharePct = 40,
    sharedMethod = "stages",
    nonUkResident = false,
    discountedPrice,
    replacingMainResidence = false,
  } = input;

  const isShared = purchaseType === "shared_ownership";
  const discounted = isDiscountedScheme(purchaseType);
  const premium = sharePrice(marketValue, sharePct);
  // Scotland: no statutory MV election — always tax the share premium.
  const effectiveSharedMethod =
    isShared && nation === "scotland" ? "stages" : sharedMethod;

  let taxableConsideration: number;
  if (isShared && effectiveSharedMethod === "stages") {
    taxableConsideration = premium;
  } else if (discounted) {
    taxableConsideration = Math.max(
      0,
      Math.round(discountedPrice ?? marketValue),
    );
  } else {
    taxableConsideration = marketValue;
  }

  const taxBuyer = effectiveBuyerType(buyerType, replacingMainResidence);

  const base =
    nation === "england_ni"
      ? englandBase(taxableConsideration, taxBuyer, marketValue, isShared)
      : nation === "scotland"
        ? scotlandBase(taxableConsideration, taxBuyer)
        : walesBase(taxableConsideration, taxBuyer);

  let amount = base.amount;
  let regime = base.regime;
  let note = base.note;

  if (isShared) {
    if (nation === "scotland") {
      regime = `${regime} · shared ownership (share premium)`;
      note = `${note} Scotland: LBTT on the ${sharePct}% share (${gbpNote(premium)}), not full MV. No statutory market-value election. Shared equity (e.g. LIFT) is different — not modelled. Rent NPV and later staircasing not included.`;
      if (sharedMethod === "market_value_election") {
        note = `${note} MV election ignored for Scotland.`;
      }
    } else if (effectiveSharedMethod === "stages") {
      regime = `${regime} · shared ownership (stages)`;
      note =
        nation === "wales"
          ? `${note} Taxed on initial ${sharePct}% share (${gbpNote(premium)}). Staircasing ≤80% usually relieved; over 80% uses linked rules (GOV.WALES). Rent NPV not included.`
          : `${note} Taxed on initial ${sharePct}% share (${gbpNote(premium)}). Rent NPV and later staircasing not included.`;
    } else {
      regime = `${regime} · shared ownership (market value election)`;
      note =
        nation === "wales"
          ? `${note} One-off tax on full market value; further staircasing relieved once grant tax is paid (GOV.WALES Schedule 15).`
          : `${note} One-off tax on full market value; further staircasing usually attracts no more ${landTaxLabel(nation)}.`;
    }
  } else if (purchaseType === "right_to_buy") {
    regime = `${regime} · Right to Buy`;
    note = `${note} Taxed on discounted consideration (${gbpNote(taxableConsideration)}); full MV ${gbpNote(marketValue)}. Discount eligibility not checked.`;
  } else if (purchaseType === "right_to_acquire") {
    regime = `${regime} · Right to Acquire`;
    note = `${note} Taxed on discounted consideration (${gbpNote(taxableConsideration)}); full MV ${gbpNote(marketValue)}. Discount eligibility not checked.`;
  } else if (purchaseType === "auction") {
    regime = `${regime} · auction`;
    note = `${note} Auction purchase uses the same residential bands; deposit timing is separate.`;
  }

  if (buyerType === "additional" && replacingMainResidence) {
    regime = `${regime} · replacing main residence`;
    note = `${note} Higher-rates relief applied for this estimate — reclaim/time limits apply.`;
  }

  if (nonUkResident && nation === "england_ni") {
    const surcharge = Math.round(taxableConsideration * NON_RESIDENT_SURCHARGE);
    amount += surcharge;
    regime = `${regime} + non-UK resident +2%`;
    note = `${note} Non-resident surcharge (+2% of taxable consideration) included.`;
  } else if (nonUkResident && nation !== "england_ni") {
    note = `${note} Non-UK resident surcharge is an England & NI SDLT rule — not applied here.`;
  }

  return { amount, regime, note, taxableConsideration };
}
