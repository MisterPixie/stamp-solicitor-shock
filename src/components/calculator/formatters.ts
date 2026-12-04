export function formatWhole(n: number): string {
  if (!Number.isFinite(n) || n === 0) return "";
  return Math.round(n).toLocaleString("en-GB");
}

export function formatPct(n: number): string {
  if (!Number.isFinite(n) || n === 0) return "";
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

export function parsePct(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (cleaned === "" || cleaned === ".") return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}
