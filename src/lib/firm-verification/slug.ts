export function slugifyFirmName(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

export async function uniqueFirmSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const root = slugifyFirmName(base) || "firm";
  if (!(await exists(root))) return root;
  for (let i = 2; i < 50; i++) {
    const candidate = `${root}-${i}`.slice(0, 64);
    if (!(await exists(candidate))) return candidate;
  }
  return `${root}-${crypto.randomUUID().slice(0, 8)}`;
}
