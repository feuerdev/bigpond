import { describe, expect, it } from "vitest";
import type { GetJson } from "./http.ts";
import { emptySpeciesList, nameMissingFamilies, topUp, wormsTaxon } from "./species.ts";

const record = (id: number, name: string, isMarine: number, parent: number, valid = id) => ({
  AphiaID: id,
  scientificname: name,
  status: valid === id ? "accepted" : "unaccepted",
  rank: "Species",
  valid_AphiaID: valid,
  parentNameUsageID: parent,
  kingdom: "Animalia",
  isMarine,
  match_type: "exact",
});

const classification = {
  AphiaID: 2,
  rank: "Kingdom",
  scientificname: "Animalia",
  child: {
    AphiaID: 125541,
    rank: "Family",
    scientificname: "Labridae",
    child: { AphiaID: 126023, rank: "Genus", scientificname: "Coris", child: null },
  },
};

const getJson: GetJson = async (url) => {
  if (url.includes("AphiaRecordsByMatchNames")) {
    return [
      [record(126024, "Coris julis", 1, 126023)],
      [record(5, "Labrus old", 1, 126023, 126025)],
      [record(1, "Lepus europaeus", 0, 9)],
    ];
  }
  if (url.includes("AphiaRecordByAphiaID/126025")) return record(126025, "Labrus new", 1, 126023);
  if (url.includes("AphiaClassificationByAphiaID/126023")) return classification;
  if (url.includes("api.inaturalist.org/v1/taxa/")) {
    const de = url.includes("locale=de");
    return {
      results: [
        {
          id: 47959,
          name: "Coris julis",
          rank: "species",
          ancestors: [
            {
              id: 47958,
              name: "Labridae",
              rank: "family",
              preferred_common_name: de ? "Lippfische" : "Wrasses",
            },
          ],
        },
      ],
    };
  }
  throw new Error(`unexpected ${url}`);
};

describe("topUp", () => {
  it("stores marine species with their WoRMS lineage and family names", async () => {
    const list = emptySpeciesList();
    const added = await topUp(getJson, list, [
      { id: 47959, name: "Coris julis", rank: "species" },
      { id: 43128, name: "Lepus europaeus", rank: "species" },
      { id: 900, name: "Labrus old", rank: "species" },
    ]);

    expect(added).toBe(2);
    expect(wormsTaxon(list, 47959)).toEqual({
      aphiaId: 126024,
      name: "Coris julis",
      isMarine: true,
      lineage: [
        { id: 2, rank: "Kingdom", name: "Animalia" },
        { id: 125541, rank: "Family", name: "Labridae" },
        { id: 126023, rank: "Genus", name: "Coris" },
        { id: 126024, rank: "Species", name: "Coris julis" },
      ],
    });
    expect(wormsTaxon(list, 900)?.name).toBe("Labrus new");
    expect(list.checked).toEqual([43128]);
    expect(list.familyNames[125541]).toEqual({ en: "Wrasses", de: "Lippfische" });
  });

  it("skips species it already checked", async () => {
    const list = emptySpeciesList();
    list.checked.push(43128);
    list.marine[47959] = 126024;
    const failing: GetJson = async (url) => {
      throw new Error(`unexpected ${url}`);
    };

    await topUp(failing, list, [
      { id: 47959, name: "Coris julis", rank: "species" },
      { id: 43128, name: "Lepus europaeus", rank: "species" },
    ]);

    expect(list.checked).toEqual([43128]);
  });
  it("names a family later when its first species had no matching family name", async () => {
    const list = emptySpeciesList();
    list.taxa = { 125541: ["Family", "Labridae", null] };
    list.familyNames = { 125541: {} };

    await topUp(getJson, list, [{ id: 47959, name: "Coris julis", rank: "species" }]);

    expect(list.familyNames[125541]).toEqual({ en: "Wrasses", de: "Lippfische" });
  });

  it("names families that are still unnamed from their stored species", async () => {
    const list = emptySpeciesList();
    list.taxa = {
      125541: ["Family", "Labridae", null],
      126024: ["Species", "Coris julis", 125541],
    };
    list.marine = { 47959: 126024 };
    list.familyNames = { 125541: {} };

    expect(await nameMissingFamilies(getJson, list)).toBe(1);
    expect(list.familyNames[125541]).toEqual({ en: "Wrasses", de: "Lippfische" });
  });
});
