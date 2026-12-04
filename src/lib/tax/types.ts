/** Shared tax-domain types for UK residential land-tax estimates. */

export type Nation = "england_ni" | "scotland" | "wales";
export type BuyerType = "first_time" | "next_home" | "additional";
export type PurchaseType =
  | "standard"
  | "shared_ownership"
  | "right_to_buy"
  | "right_to_acquire"
  | "auction";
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
  /**
   * Right to Buy / Right to Acquire: price actually paid after discount.
   * Tax is estimated on this consideration when set.
   */
  discountedPrice?: number;
  /**
   * When buyerType is additional: treat as replacing main residence
   * (estimate at next-home / main rates instead of higher rates).
   */
  replacingMainResidence?: boolean;
};

export type TaxResult = {
  amount: number;
  regime: string;
  note: string;
  /** Consideration used for the tax calculation (share premium or full MV). */
  taxableConsideration: number;
};

export type RegimeSlice = { amount: number; regime: string; note: string };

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

export type StairProjectionStep = {
  fromPct: number;
  toPct: number;
  premium: number;
  tax: number;
  fees: number;
  cash: number;
};
