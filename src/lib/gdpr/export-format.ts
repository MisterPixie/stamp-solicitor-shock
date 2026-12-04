/** Human-facing value formatters for DSAR spreadsheets (UK buyer audience). */

export function formatMoneyFromPence(pence: number | null | undefined): string {
  if (pence == null || Number.isNaN(pence)) return "";
  const gbp = pence / 100;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(gbp);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/London",
  });
}

export function formatDateOnly(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    dateStyle: "medium",
    timeZone: "Europe/London",
  });
}

export function titleCaseToken(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function zipStampFromIso(iso: string): string {
  return iso.slice(0, 10);
}

export function exportZipFilename(exportedAtIso: string): string {
  return `my-data-${zipStampFromIso(exportedAtIso)}.zip`;
}
