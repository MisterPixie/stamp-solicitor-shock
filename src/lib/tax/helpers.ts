import type { Band, Nation } from "./types";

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

export function gbpNote(n: number): string {
  return `£${Math.round(n).toLocaleString("en-GB")}`;
}
