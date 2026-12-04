/**
 * UK residential land-tax estimates.
 * Rates sourced 3 Dec 2026 (Europe/London) — see README + UI footer.
 *
 * England & NI SDLT: https://www.gov.uk/stamp-duty-land-tax/residential-property-rates
 *   Higher rates: https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property
 * Scotland LBTT: https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property
 *   ADS: https://revenue.scot/taxes/land-buildings-transaction-tax/additional-dwelling-supplement-ads
 * Wales LTT: https://www.gov.wales/land-transaction-tax-rates-and-bands
 */

export type Nation = "england_ni" | "scotland" | "wales";
export type BuyerType = "first_time" | "next_home" | "additional";

export type Band = { upTo: number | null; rate: number };

export const RATES_AS_OF = "1 April 2025 (England & NI SDLT); Scotland LBTT bands from 1 Apr 2021 / ADS 8% from 5 Dec 2024; Wales LTT main from 10 Oct 2022 / higher from 11 Dec 2024";
export const RATES_CHECKED = "3 December 2026";

const SDLT_STANDARD: Band[] = [
  { upTo: 125_000, rate: 0 },
  { upTo: 250_000, rate: 0.02 },
  { upTo: 925_000, rate: 0.05 },
  { upTo: 1_500_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
];

const SDLT_ADDITIONAL: Band[] = [
  { upTo: 125_000, rate: 0.05 },
  { upTo: 250_000, rate: 0.07 },
  { upTo: 925_000, rate: 0.1 },
  { upTo: 1_500_000, rate: 0.15 },
  { upTo: null, rate: 0.17 },
];

const LBTT_STANDARD: Band[] = [
  { upTo: 145_000, rate: 0 },
  { upTo: 250_000, rate: 0.02 },
  { upTo: 325_000, rate: 0.05 },
  { upTo: 750_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
];

const LBTT_FTB: Band[] = [
  { upTo: 175_000, rate: 0 },
  { upTo: 250_000, rate: 0.02 },
  { upTo: 325_000, rate: 0.05 },
  { upTo: 750_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
];

const LBTT_ADS_RATE = 0.08;

const LTT_MAIN: Band[] = [
  { upTo: 225_000, rate: 0 },
  { upTo: 400_000, rate: 0.06 },
  { upTo: 750_000, rate: 0.075 },
  { upTo: 1_500_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
];

const LTT_HIGHER: Band[] = [
  { upTo: 180_000, rate: 0.05 },
  { upTo: 250_000, rate: 0.085 },
  { upTo: 400_000, rate: 0.1 },
  { upTo: 750_000, rate: 0.125 },
  { upTo: 1_500_000, rate: 0.15 },
  { upTo: null, rate: 0.17 },
];

export function taxOnBands(price: number, bands: Band[]): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  let tax = 0;
  let prev = 0;
  for (const band of bands) {
    const ceiling = band.upTo ?? Infinity;
    const slice = Math.min(price, ceiling) - prev;
    if (slice > 0) tax += slice * band.rate;
    if (price <= ceiling) break;
    prev = ceiling;
  }
  return Math.round(tax);
}

/** England & NI first-time buyer relief (price ≤ £500k): 0% to £300k, 5% to £500k. */
export function sdltFirstTime(price: number): number {
  if (price > 500_000) return taxOnBands(price, SDLT_STANDARD);
  if (price <= 300_000) return 0;
  return Math.round((price - 300_000) * 0.05);
}

export function landTaxLabel(nation: Nation): string {
  switch (nation) {
    case "scotland":
      return "LBTT";
    case "wales":
      return "LTT";
    default:
      return "SDLT";
  }
}

export function estimateLandTax(
  price: number,
  nation: Nation,
  buyerType: BuyerType,
): { amount: number; regime: string; note: string } {
  if (nation === "england_ni") {
    if (buyerType === "additional") {
      return {
        amount: taxOnBands(price, SDLT_ADDITIONAL),
        regime: "SDLT higher rates (additional dwelling)",
        note: "Usually +5pp on standard bands when you will own more than one home.",
      };
    }
    if (buyerType === "first_time") {
      return {
        amount: sdltFirstTime(price),
        regime: "SDLT first-time buyer relief",
        note:
          price > 500_000
            ? "Over £500k — relief unavailable; standard rates used."
            : "0% to £300k, then 5% up to £500k (from 1 Apr 2025).",
      };
    }
    return {
      amount: taxOnBands(price, SDLT_STANDARD),
      regime: "SDLT standard residential",
      note: "Replacing a main residence usually avoids higher rates.",
    };
  }

  if (nation === "scotland") {
    if (buyerType === "additional") {
      const base = taxOnBands(price, LBTT_STANDARD);
      const ads = Math.round(price * LBTT_ADS_RATE);
      return {
        amount: base + ads,
        regime: "LBTT + Additional Dwelling Supplement (8%)",
        note: "ADS is 8% of the full price (from 5 Dec 2024), added to LBTT.",
      };
    }
    if (buyerType === "first_time") {
      return {
        amount: taxOnBands(price, LBTT_FTB),
        regime: "LBTT first-time buyer relief",
        note: "Nil-rate band raised to £175,000 for eligible first-time buyers.",
      };
    }
    return {
      amount: taxOnBands(price, LBTT_STANDARD),
      regime: "LBTT residential",
      note: "Standard Scotland residential bands.",
    };
  }

  // Wales — no separate FTB relief; main vs higher rates
  if (buyerType === "additional") {
    return {
      amount: taxOnBands(price, LTT_HIGHER),
      regime: "LTT higher residential rates",
      note: "Higher rates from 11 Dec 2024 for additional dwellings.",
    };
  }
  return {
    amount: taxOnBands(price, LTT_MAIN),
    regime: "LTT main residential rates",
    note:
      buyerType === "first_time"
        ? "Wales has no separate first-time relief — main residential rates apply."
        : "Main residential rates (from 10 Oct 2022).",
  };
}
