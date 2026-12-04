import type { Kind } from "../../pipeline/kinds.ts";

export type IndexFamily = { name: string; kind: Kind; en?: string; de?: string; species: number[] };
export type SpeciesIndex = { families: IndexFamily[] };

export type Classified = Omit<IndexFamily, "species">;

export function classifier(index: SpeciesIndex): Map<number, Classified> {
  const byInatId = new Map<number, Classified>();
  for (const { species, ...family } of index.families) {
    for (const id of species) byInatId.set(id, family);
  }
  return byInatId;
}
