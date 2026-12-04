export const UK_REGIONS = [
  { id: "england", label: "England" },
  { id: "wales", label: "Wales" },
  { id: "scotland", label: "Scotland" },
  { id: "northern-ireland", label: "Northern Ireland" },
] as const;

export type UkRegionId = (typeof UK_REGIONS)[number]["id"];

const ALLOWED = new Set<string>(UK_REGIONS.map((r) => r.id));

export function parseRegionsServed(raw: unknown): UkRegionId[] {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === "string"
      ? raw.split(/[,|]/).map((s) => s.trim())
      : [];

  const out: UkRegionId[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    const id = String(item ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");
    if (!ALLOWED.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id as UkRegionId);
  }
  return out;
}

export function serializeRegions(regions: UkRegionId[]): string {
  return JSON.stringify(regions);
}

export function deserializeRegions(raw: string | null | undefined): UkRegionId[] {
  if (!raw?.trim()) return [];
  try {
    return parseRegionsServed(JSON.parse(raw));
  } catch {
    return parseRegionsServed(raw);
  }
}

export function regionLabels(regions: UkRegionId[]): string {
  const map = new Map(UK_REGIONS.map((r) => [r.id, r.label]));
  return regions.map((id) => map.get(id) ?? id).join(", ");
}
