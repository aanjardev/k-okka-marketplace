import {
  getProvinces,
  getRegencies,
  getDistricts,
  getVillages,
} from "idn-area-data";

async function indexRegions() {
  const [provinces, cities, districts, villages] = await Promise.all([
    getProvinces(),
    getRegencies(),
    getDistricts(),
    getVillages(),
  ]);
  const names = new Map(
    [...provinces, ...cities, ...districts].map((r) => [r.code, r.name]),
  );
  const rows = new Map<string, { name: string; search: string }>();
  for (const { code, name, district_code } of villages) {
    const full = [
      name,
      names.get(district_code),
      names.get(code.slice(0, 5)),
      names.get(code.slice(0, 2)),
    ].join(", ");
    rows.set(code, { name: full, search: full.toLowerCase() });
  }
  return rows;
}
let cache: ReturnType<typeof indexRegions> | undefined;
export function regions() {
  return (cache ??= indexRegions().catch((error) => {
    cache = undefined;
    throw error;
  }));
}
export async function searchRegions(query: string) {
  const terms = query
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (!terms.length) return [];
  const matches = [];
  for (const [code, row] of await regions()) {
    if (terms.every((t) => row.search.includes(t))) {
      matches.push({ code, name: row.name });
      if (matches.length === 20) break;
    }
  }
  return matches;
}
