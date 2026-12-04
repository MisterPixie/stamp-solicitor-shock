/** UK postcode outward code for partner browse (never full unit). */
export function postcodeArea(postcode: string): string {
  const compact = postcode.replace(/\s+/g, "").toUpperCase();
  if (compact.length < 5) return compact.slice(0, Math.max(2, compact.length - 2));
  // Outward = all but last 3 (inward)
  return compact.slice(0, compact.length - 3);
}

export function priceBandFromPence(pence: number | null | undefined): string {
  if (pence == null || Number.isNaN(pence)) return "undisclosed";
  const gbp = pence / 100;
  if (gbp < 200_000) return "under-200k";
  if (gbp < 350_000) return "200-350k";
  if (gbp < 500_000) return "350-500k";
  if (gbp < 750_000) return "500-750k";
  if (gbp < 1_000_000) return "750k-1m";
  return "1m-plus";
}

export function priceBandLabel(band: string | null | undefined): string {
  switch (band) {
    case "under-200k":
      return "Under £200k";
    case "200-350k":
      return "£200–350k";
    case "350-500k":
      return "£350–500k";
    case "500-750k":
      return "£500–750k";
    case "750k-1m":
      return "£750k–£1m";
    case "1m-plus":
      return "£1m+";
    default:
      return "Price undisclosed";
  }
}

/** Partner-facing view — no email/phone/name. */
export type AnonymisedLead = {
  id: string;
  postcodeArea: string;
  interest: string;
  nation: string | null;
  purchaseType: string | null;
  priceBand: string | null;
  priceBandLabel: string;
  dayOneBand: string | null;
  createdAt: Date;
  requestStatus: "none" | "pending" | "approved" | "declined";
};
