/**
 * Initial purchase / shared-ownership grant tax estimate.
 *
 * Assumptions (MVP):
 * - Shared ownership “pay in stages”: tax on initial share premium only; rent NPV not modelled.
 * - Shared ownership “market value election”: tax on full market value; staircasing assumed settled.
 * - Scotland/Wales shared ownership: same stages vs full-MV pattern as England (estimate).
 * - Non-UK resident: England/NI +2% surcharge on the taxable consideration (not Scotland/Wales).
 * - Company / trust / 6+ dwellings / linked purchases not modelled.
 */

import { NON_RESIDENT_SURCHARGE } from "./rates";
import { gbpNote, landTaxLabel, sharePrice } from "./helpers";
import { englandBase, scotlandBase, walesBase } from "./regimes";
import type { BuyerType, Nation, TaxInput, TaxResult } from "./types";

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
  } = input;

  const isShared = purchaseType === "shared_ownership";
  const premium = sharePrice(marketValue, sharePct);
  const taxableConsideration =
    isShared && sharedMethod === "stages" ? premium : marketValue;

  const base =
    nation === "england_ni"
      ? englandBase(taxableConsideration, buyerType, marketValue, isShared)
      : nation === "scotland"
        ? scotlandBase(taxableConsideration, buyerType)
        : walesBase(taxableConsideration, buyerType);

  let amount = base.amount;
  let regime = base.regime;
  let note = base.note;

  if (isShared) {
    if (sharedMethod === "stages") {
      regime = `${regime} · shared ownership (stages)`;
      note = `${note} Taxed on initial ${sharePct}% share (${gbpNote(premium)}). Rent NPV and later staircasing not included.`;
    } else {
      regime = `${regime} · shared ownership (market value election)`;
      note = `${note} One-off tax on full market value; further staircasing usually attracts no more ${landTaxLabel(nation)}.`;
    }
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
