/** Purchase-type pack extras (tenure, notes, buffers) — separate from tax engine. */

export type Tenure = "freehold" | "leasehold";

export type PurchasePackNotes = {
  /** Short chips for the results hero. */
  chips: string[];
  /** Leasehold / auction / HtB / RTB assumption lines for the tax-note area. */
  lines: string[];
};
