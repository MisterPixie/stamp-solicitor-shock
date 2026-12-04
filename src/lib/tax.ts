/**
 * UK residential land-tax estimates.
 * Rates sourced 3 Dec 2026 (Europe/London) — see README + UI footer.
 *
 * England & NI SDLT: https://www.gov.uk/stamp-duty-land-tax/residential-property-rates
 *   Higher rates: https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property
 *   Shared ownership: https://www.gov.uk/stamp-duty-land-tax/shared-ownership-property
 * Scotland LBTT: https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property
 *   ADS: https://revenue.scot/taxes/land-buildings-transaction-tax/additional-dwelling-supplement-ads
 * Wales LTT: https://www.gov.wales/land-transaction-tax-rates-and-bands
 *
 * Assumptions (MVP):
 * - Shared ownership “pay in stages”: tax on initial share premium only; rent NPV not modelled.
 * - Shared ownership “market value election”: tax on full market value; staircasing assumed settled.
 * - Scotland/Wales shared ownership: same stages vs full-MV pattern as England (estimate).
 * - Non-UK resident: England/NI +2% surcharge on the taxable consideration (not Scotland/Wales).
 * - Company / trust / 6+ dwellings / linked purchases not modelled.
 * - Staircasing: see estimateStaircasingTax assumptions below.
 */

export type Nation = "england_ni" | "scotland" | "wales";
export type BuyerType = "first_time" | "next_home" | "additional";
export type PurchaseType = "standard" | "shared_ownership";
export type SharedTaxMethod = "stages" | "market_value_election";

export type Band = { upTo: number | null; rate: number };

export type TaxInput = {
  marketValue: number;
  nation: Nation;
  buyerType: BuyerType;
  purchaseType?: PurchaseType;
  /** Initial share % for shared ownership (e.g. 40). */
  sharePct?: number;
  sharedMethod?: SharedTaxMethod;
  /** England & NI only: +2% non-resident surcharge. */
  nonUkResident?: boolean;
};

export type TaxResult = {
  amount: number;
  regime: string;
  note: string;
  /** Consideration used for the tax calculation (share premium or full MV). */
  taxableConsideration: number;
};

export const RATES_AS_OF =
  "1 April 2025 (England & NI SDLT); Scotland LBTT bands from 1 Apr 2021 / ADS 8% from 5 Dec 2024; Wales LTT main from 10 Oct 2022 / higher from 11 Dec 2024";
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
const NON_RESIDENT_SURCHARGE = 0.02;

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
  // Apply FTB schedule to the chargeable consideration (premium or elected MV)
  if (consideration <= 300_000) return 0;
  if (consideration <= 500_000) return Math.round((consideration - 300_000) * 0.05);
  return taxOnBands(consideration, SDLT_STANDARD);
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

export function sharePrice(marketValue: number, sharePct: number): number {
  if (!Number.isFinite(marketValue) || !Number.isFinite(sharePct)) return 0;
  return Math.round((marketValue * Math.min(100, Math.max(0, sharePct))) / 100);
}

function englandBase(
  consideration: number,
  buyerType: BuyerType,
  marketValueForFtbGate: number,
  shared: boolean,
): { amount: number; regime: string; note: string } {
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

function scotlandBase(
  consideration: number,
  buyerType: BuyerType,
): { amount: number; regime: string; note: string } {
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

function walesBase(
  consideration: number,
  buyerType: BuyerType,
): { amount: number; regime: string; note: string } {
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

  let base =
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

function gbpNote(n: number): string {
  return `£${Math.round(n).toLocaleString("en-GB")}`;
}

/** Rates for staircasing — FTB relief does not apply to staircasing (HMRC). */
function staircasingBuyerRates(
  consideration: number,
  nation: Nation,
  buyerType: BuyerType,
): number {
  const rateBuyer: BuyerType =
    buyerType === "additional" ? "additional" : "next_home";
  if (nation === "england_ni") {
    return rateBuyer === "additional"
      ? taxOnBands(consideration, SDLT_ADDITIONAL)
      : taxOnBands(consideration, SDLT_STANDARD);
  }
  if (nation === "scotland") {
    return scotlandBase(consideration, rateBuyer).amount;
  }
  return walesBase(consideration, rateBuyer).amount;
}

export type StaircasingInput = {
  marketValue: number;
  currentSharePct: number;
  targetSharePct: number;
  nation: Nation;
  /** Additional vs main residence — FTB does not apply to staircasing. */
  buyerType: BuyerType;
  /** True if a market-value election was made on the original grant. */
  priorMarketValueElection: boolean;
  /**
   * Total already paid in share premiums. If omitted, estimated as
   * marketValue × currentSharePct / 100 (assumes MV unchanged since purchase).
   */
  priorConsiderationPaid?: number;
  nonUkResident?: boolean;
};

export type StaircasingTaxResult = TaxResult & {
  stepPct: number;
  stepPremium: number;
  priorPaid: number;
  totalPaidToDate: number;
  crossesEighty: boolean;
};

/**
 * Staircasing land-tax estimate.
 *
 * England & NI (stages path, GOV.UK):
 * - No further SDLT until ownership goes over 80%.
 * - Over 80%: SDLT on total paid to date × (this premium ÷ total paid).
 * - Market-value election on grant → £0 further SDLT.
 * - FTB relief does not apply to staircasing transactions.
 *
 * Scotland / Wales: MVP estimates tax on this step’s premium only (confirm with solicitor).
 * Rent NPV and historic purchase tax are out of scope.
 */
export function estimateStaircasingTax(
  input: StaircasingInput,
): StaircasingTaxResult {
  const {
    marketValue,
    currentSharePct,
    targetSharePct,
    nation,
    buyerType,
    priorMarketValueElection,
    nonUkResident = false,
  } = input;

  const stepPct = Math.max(0, targetSharePct - currentSharePct);
  const stepPremium = sharePrice(marketValue, stepPct);
  const priorPaid =
    input.priorConsiderationPaid != null &&
    Number.isFinite(input.priorConsiderationPaid)
      ? Math.max(0, Math.round(input.priorConsiderationPaid))
      : sharePrice(marketValue, currentSharePct);
  const totalPaidToDate = priorPaid + stepPremium;
  const crossesEighty = currentSharePct <= 80 && targetSharePct > 80;

  const empty = (
    amount: number,
    regime: string,
    note: string,
  ): StaircasingTaxResult => ({
    amount,
    regime,
    note,
    taxableConsideration: stepPremium,
    stepPct,
    stepPremium,
    priorPaid,
    totalPaidToDate,
    crossesEighty,
  });

  if (stepPct <= 0 || stepPremium <= 0) {
    return empty(0, `${landTaxLabel(nation)} · staircasing`, "No additional share selected.");
  }

  if (priorMarketValueElection) {
    return empty(
      0,
      `${landTaxLabel(nation)} · staircasing (market value election settled)`,
      "You already paid (or elected) on full market value at grant — further staircasing usually attracts no more tax. A return may still be needed at 100%.",
    );
  }

  if (nation === "england_ni") {
    if (targetSharePct <= 80) {
      return empty(
        0,
        "SDLT · staircasing (under 80% ownership)",
        "Paying in stages: no further SDLT until your share goes over 80%. Rent NPV not modelled.",
      );
    }

    const taxOnTotal = staircasingBuyerRates(
      totalPaidToDate,
      nation,
      buyerType,
    );
    let amount =
      totalPaidToDate > 0
        ? Math.round(taxOnTotal * (stepPremium / totalPaidToDate))
        : 0;
    let regime = "SDLT · staircasing (over 80% linked formula)";
    let note = crossesEighty
      ? `This step takes you over 80%. Tax ≈ SDLT on total paid (${gbpNote(totalPaidToDate)}) × this premium ÷ total. FTB relief does not apply to staircasing.`
      : `Already over 80%. Tax ≈ SDLT on total paid (${gbpNote(totalPaidToDate)}) × this premium ÷ total. FTB relief does not apply to staircasing.`;

    if (nonUkResident) {
      const surcharge = Math.round(stepPremium * NON_RESIDENT_SURCHARGE);
      amount += surcharge;
      regime = `${regime} + non-UK resident +2%`;
      note = `${note} Non-resident +2% applied to this step’s premium.`;
    }

    return empty(amount, regime, note);
  }

  // Scotland / Wales estimate: tax the step premium only
  let amount = staircasingBuyerRates(stepPremium, nation, buyerType);
  let regime = `${landTaxLabel(nation)} · staircasing (premium estimate)`;
  let note =
    "Scotland/Wales staircasing estimated on this step’s premium only — confirm linked-transaction rules with your solicitor. Historic tax and rent NPV out of scope.";

  if (nonUkResident) {
    note = `${note} Non-UK resident surcharge is England & NI only — not applied.`;
  }

  return empty(amount, regime, note);
}

export type StairProjectionStep = {
  fromPct: number;
  toPct: number;
  premium: number;
  tax: number;
  fees: number;
  cash: number;
};

/**
 * Rough path from afterThisShare% to 100% in equal stepSizePct bites.
 * Fees per future step are assumed constant (editable in UI).
 */
export function projectStaircasingToFull(
  afterThisSharePct: number,
  marketValue: number,
  nation: Nation,
  buyerType: BuyerType,
  priorMarketValueElection: boolean,
  priorPaidAfterThisStep: number,
  stepSizePct: number,
  feesPerStep: number,
  nonUkResident = false,
): { steps: StairProjectionStep[]; totalCash: number } {
  const size = Math.max(1, Math.min(50, stepSizePct));
  const steps: StairProjectionStep[] = [];
  let from = Math.min(100, Math.max(0, afterThisSharePct));
  let paid = Math.max(0, priorPaidAfterThisStep);

  while (from < 100 - 1e-9) {
    const to = Math.min(100, Math.round((from + size) * 10) / 10);
    const tax = estimateStaircasingTax({
      marketValue,
      currentSharePct: from,
      targetSharePct: to,
      nation,
      buyerType,
      priorMarketValueElection,
      priorConsiderationPaid: paid,
      nonUkResident,
    });
    const premium = tax.stepPremium;
    const cash = premium + tax.amount + feesPerStep;
    steps.push({
      fromPct: from,
      toPct: to,
      premium,
      tax: tax.amount,
      fees: feesPerStep,
      cash,
    });
    paid += premium;
    from = to;
  }

  return {
    steps,
    totalCash: steps.reduce((s, x) => s + x.cash, 0),
  };
}
