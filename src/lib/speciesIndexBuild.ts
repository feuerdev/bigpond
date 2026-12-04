import { kindOf } from "../../pipeline/kinds.ts";
import { lineageOf, type SpeciesList } from "../../pipeline/species.ts";
import type { IndexFamily, SpeciesIndex } from "./speciesIndex.ts";

export function speciesIndex(
  list: SpeciesList,
  overrides: Record<string, { en?: string; de?: string }>,
): SpeciesIndex {
  const families = new Map<number, IndexFamily>();
  for (const [inatId, aphiaId] of Object.entries(list.marine)) {
    const lineage = lineageOf(list, aphiaId);
    const family = lineage.find((node) => node.rank === "Family");
    if (!family) continue;
    let entry = families.get(family.id);
    if (!entry) {
      const names = { ...list.familyNames[family.id], ...overrides[family.name] };
      entry = { name: family.name, kind: kindOf(lineage), ...names, species: [] };
      families.set(family.id, entry);
    }
    entry.species.push(Number(inatId));
  }
  return { families: [...families.values()] };
}
