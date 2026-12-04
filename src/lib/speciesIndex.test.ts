import { describe, expect, it } from "vitest";
import { emptySpeciesList } from "../../pipeline/species.ts";
import { classifier } from "./speciesIndex.ts";
import { speciesIndex } from "./speciesIndexBuild.ts";

describe("speciesIndex", () => {
  it("groups marine species by family with kind and names, preferring overrides", () => {
    const list = emptySpeciesList();
    list.taxa = {
      1: ["Class", "Actinopterygii", null],
      2: ["Family", "Labridae", 1],
      3: ["Species", "Coris julis", 2],
      4: ["Species", "Thalassoma pavo", 2],
      5: ["Species", "No family", 1],
    };
    list.marine = { 47959: 3, 50972: 4, 1: 5 };
    list.familyNames = { 2: { en: "Wrasses", de: "Lippfische" } };

    const index = speciesIndex(list, { Labridae: { en: "Wrasses and parrotfishes" } });

    expect(index.families).toEqual([
      {
        name: "Labridae",
        kind: "fish",
        en: "Wrasses and parrotfishes",
        de: "Lippfische",
        species: [47959, 50972],
      },
    ]);
    expect(classifier(index).get(50972)?.name).toBe("Labridae");
    expect(classifier(index).has(1)).toBe(false);
  });
});
