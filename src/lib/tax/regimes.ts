import {
  LBTT_ADS_RATE,
  LBTT_FTB,
  LBTT_STANDARD,
  LTT_HIGHER,
  LTT_MAIN,
  SDLT_ADDITIONAL,
  SDLT_STANDARD,
} from "./rates";
import { taxOnBands } from "./helpers";
import type { BuyerType, RegimeSlice } from "./types";

/** England & NI first-time buyer relief (consideration ≤ £500k): 0% to £300k, 5% to £500k. */
export function sdltFirstTime(consideration: number): number {
  if (consideration > 500_000) return taxOnBands(consideration, SDLT_STANDARD);
  if (consideration <= 300_000) return 0;
  return Math.round((consideration - 300_000) * 0.05);
}

/**
 * FTB relief for shared ownership: eligibility is tested on full market value
 * (≤ £500k), but stages tax is charged on the share premium.
 */
export function sdltFirstTimeShared(
  marketValue: number,
  consideration: number,
): number {
  if (marketValue > 500_000) return taxOnBands(consideration, SDLT_STANDARD);
  if (consideration <= 300_000) return 0;
  if (consideration <= 500_000) return Math.round((consideration - 300_000) * 0.05);
  return taxOnBands(consideration, SDLT_STANDARD);
}

export function englandBase(
  consideration: number,
  buyerType: BuyerType,
  marketValueForFtbGate: number,
  shared: boolean,
): RegimeSlice {
  if (buyerType === "additional") {
    return {
      amount: taxOnBands(consideration, SDLT_ADDITIONAL),
      regime: "SDLT higher rates (additional dwelling)",
      note: "Usually +5pp on standard bands when you will own more than one home.",
    };
  }
  if (buyerType === "first_time") {
    const amount = shared
      ? sdltFirstTimeShared(marketValueForFtbGate, consideration)
      : sdltFirstTime(consideration);
    const ineligible = marketValueForFtbGate > 500_000;
    return {
      amount,
      regime: "SDLT first-time buyer relief",
      note: ineligible
        ? "Market value over £500k — FTB relief unavailable; standard rates on the taxable amount."
        : shared
          ? "FTB eligibility uses full market value (≤ £500k); tax charged on the taxable consideration."
          : "0% to £300k, then 5% up to £500k (from 1 Apr 2025).",
    };
  }
  return {
    amount: taxOnBands(consideration, SDLT_STANDARD),
    regime: "SDLT standard residential",
    note: "Replacing a main residence usually avoids higher rates.",
  };
}

export function scotlandBase(
  consideration: number,
  buyerType: BuyerType,
): RegimeSlice {
  if (buyerType === "additional") {
    const base = taxOnBands(consideration, LBTT_STANDARD);
    const ads = Math.round(consideration * LBTT_ADS_RATE);
    return {
      amount: base + ads,
      regime: "LBTT + Additional Dwelling Supplement (8%)",
      note: "ADS is 8% of the taxable consideration (from 5 Dec 2024), added to LBTT.",
    };
  }
  if (buyerType === "first_time") {
    return {
      amount: taxOnBands(consideration, LBTT_FTB),
      regime: "LBTT first-time buyer relief",
      note: "Nil-rate band raised to £175,000 for eligible first-time buyers.",
    };
  }
  return {
    amount: taxOnBands(consideration, LBTT_STANDARD),
    regime: "LBTT residential",
    note: "Standard Scotland residential bands.",
  };
}

export function walesBase(
  consideration: number,
  buyerType: BuyerType,
): RegimeSlice {
  if (buyerType === "additional") {
    return {
      amount: taxOnBands(consideration, LTT_HIGHER),
      regime: "LTT higher residential rates",
      note: "Higher rates from 11 Dec 2024 for additional dwellings.",
    };
  }
  return {
    amount: taxOnBands(consideration, LTT_MAIN),
    regime: "LTT main residential rates",
    note:
      buyerType === "first_time"
        ? "Wales has no separate first-time relief — main residential rates apply."
        : "Main residential rates (from 10 Oct 2022).",
  };
}
