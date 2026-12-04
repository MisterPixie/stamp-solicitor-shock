/**
 * Rate tables and metadata.
 * Sourced 3 Dec 2026 (Europe/London) — see README + UI footer.
 *
 * England & NI SDLT: https://www.gov.uk/stamp-duty-land-tax/residential-property-rates
 *   Higher rates: https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property
 *   Shared ownership: https://www.gov.uk/stamp-duty-land-tax/shared-ownership-property
 * Scotland LBTT: https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property
 *   ADS: https://revenue.scot/taxes/land-buildings-transaction-tax/additional-dwelling-supplement-ads
 *   Linked: https://revenue.scot/taxes/land-buildings-transaction-tax/lbtt-legislation-guidance/lbtt4001-paying-submitting-lbtt-return/lbtt4013-linked-transactions/lbtt4014-calculating-amount-tax-chargeable-linked
 * Wales LTT: https://www.gov.wales/land-transaction-tax-rates-and-bands
 *   Shared ownership: https://www.gov.wales/land-transaction-tax-relief-certain-transactions-relating-social-housing-technical-guidance
 */

import type { Band } from "./types";

export const RATES_AS_OF =
  "1 April 2025 (England & NI SDLT); Scotland LBTT bands from 1 Apr 2021 / ADS 8% from 5 Dec 2024; Wales LTT main from 10 Oct 2022 / higher from 11 Dec 2024";
export const RATES_CHECKED = "3 December 2026";

export const SDLT_STANDARD: Band[] = [
  { upTo: 125_000, rate: 0 },
  { upTo: 250_000, rate: 0.02 },
  { upTo: 925_000, rate: 0.05 },
  { upTo: 1_500_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
];

export const SDLT_ADDITIONAL: Band[] = [
  { upTo: 125_000, rate: 0.05 },
  { upTo: 250_000, rate: 0.07 },
  { upTo: 925_000, rate: 0.1 },
  { upTo: 1_500_000, rate: 0.15 },
  { upTo: null, rate: 0.17 },
];

export const LBTT_STANDARD: Band[] = [
  { upTo: 145_000, rate: 0 },
  { upTo: 250_000, rate: 0.02 },
  { upTo: 325_000, rate: 0.05 },
  { upTo: 750_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
];

export const LBTT_FTB: Band[] = [
  { upTo: 175_000, rate: 0 },
  { upTo: 250_000, rate: 0.02 },
  { upTo: 325_000, rate: 0.05 },
  { upTo: 750_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
];

export const LBTT_ADS_RATE = 0.08;
export const NON_RESIDENT_SURCHARGE = 0.02;

export const LTT_MAIN: Band[] = [
  { upTo: 225_000, rate: 0 },
  { upTo: 400_000, rate: 0.06 },
  { upTo: 750_000, rate: 0.075 },
  { upTo: 1_500_000, rate: 0.1 },
  { upTo: null, rate: 0.12 },
];

export const LTT_HIGHER: Band[] = [
  { upTo: 180_000, rate: 0.05 },
  { upTo: 250_000, rate: 0.085 },
  { upTo: 400_000, rate: 0.1 },
  { upTo: 750_000, rate: 0.125 },
  { upTo: 1_500_000, rate: 0.15 },
  { upTo: null, rate: 0.17 },
];
