import type { FamilyEntry } from "../../pipeline/snapshot.ts";

export type Abundance = "common" | "sometimes" | "rare";

const commonShare = 0.8;
const sometimesShare = 0.95;

export function abundances(families: FamilyEntry[]): Map<number, Abundance> {
  const total = families.reduce((sum, family) => sum + family.observations, 0);
  const sorted = families.toSorted((a, b) => b.observations - a.observations);
  const result = new Map<number, Abundance>();
  let before = 0;
  for (const family of sorted) {
    const share = before / total;
    result.set(
      family.aphiaId,
      share < commonShare ? "common" : share < sometimesShare ? "sometimes" : "rare",
    );
    before += family.observations;
  }
  return result;
}
