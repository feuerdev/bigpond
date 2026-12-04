import { describe, expect, it } from "vitest";
import type { FamilyEntry } from "../../pipeline/snapshot.ts";
import { abundances } from "./abundance.ts";

const family = (aphiaId: number, observations: number): FamilyEntry => ({
  aphiaId,
  name: `Family ${aphiaId}`,
  common: {},
  kind: "fish",
  observations,
  species: [],
});

describe("abundances", () => {
  it("labels families by their cumulative share of photos", () => {
    const families = [family(4, 3), family(1, 70), family(3, 12), family(2, 15)];
    const result = abundances(families, (f) => f.observations);
    expect(Object.fromEntries([...result].map(([f, label]) => [f.aphiaId, label]))).toEqual({
      1: "common",
      2: "common",
      3: "sometimes",
      4: "rare",
    });
  });
});
