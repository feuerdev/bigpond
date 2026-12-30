import { describe, expect, it } from "vitest";
import type { DangerEntry } from "./danger.ts";
import { derive, speciesName, type DeriveInput } from "./derive.ts";
import { openPhoto, type Taxon } from "./inat.ts";
import type { WormsTaxon } from "./worms.ts";

const wrasses = { id: 125541, rank: "Family", name: "Labridae" };
const breams = { id: 125564, rank: "Family", name: "Sparidae" };

const worms = new Map<string, WormsTaxon>([
  ["Coris julis", { aphiaId: 126963, name: "Coris julis", isMarine: true, lineage: [wrasses] }],
  [
    "Thalassoma pavo",
    {
      aphiaId: 126965,
      name: "Thalassoma pavo",
      isMarine: true,
      lineage: [wrasses, { id: 126086, rank: "Genus", name: "Thalassoma" }],
    },
  ],
  [
    "Diplodus sargus",
    { aphiaId: 127053, name: "Diplodus sargus", isMarine: true, lineage: [breams] },
  ],
  [
    "Cornu aspersum",
    {
      aphiaId: 1,
      name: "Cornu aspersum",
      isMarine: false,
      lineage: [{ id: 2, rank: "Family", name: "Helicidae" }],
    },
  ],
]);

const enTaxa = new Map<number, Taxon>([
  [
    10,
    {
      id: 10,
      name: "Coris julis",
      rank: "species",
      preferred_common_name: "Mediterranean Rainbow Wrasse",
      ancestors: [{ id: 99, name: "Labridae", rank: "family", preferred_common_name: "Wrasses" }],
    },
  ],
]);

const observe = (
  inatId: number,
  name: string,
  observedOn: string | null = "2024-07-14",
  userId: number | null = 1,
) => ({ inatId, name, observedOn, userId });

const dangerList: DangerEntry[] = [
  {
    name: "Labridae",
    rank: "Family",
    aphiaId: wrasses.id,
    inatId: 47318,
    tier: "yellow",
    short: { en: "Test", de: "Test" },
    reason: { en: "Test", de: "Test" },
    sources: [],
  },
  {
    name: "Thalassoma",
    rank: "Genus",
    aphiaId: 126086,
    inatId: 49273,
    tier: "red",
    short: { en: "Test", de: "Test" },
    reason: { en: "Test", de: "Test" },
    sources: [],
  },
];

worms.get("Thalassoma pavo")!.lineage = [
  wrasses,
  { id: 126086, rank: "Genus", name: "Thalassoma" },
];

const input = (
  observations: DeriveInput["observations"],
  obisTaxa: DeriveInput["obisTaxa"] = [],
): DeriveInput => ({
  spot: "test",
  observations,
  worms,
  taxa: { en: enTaxa, de: new Map() },
  obisTaxa,
  obisInat: { en: new Map(), de: new Map() },
  dangerList,
});

const obisSpecies = (taxonID: number, scientificName: string, familyid: number) => ({
  taxonID,
  scientificName,
  taxonRank: "Species",
  records: 3,
  family: "Some family",
  familyid,
  speciesid: taxonID,
});

describe("derive", () => {
  it("groups marine species by family, most observed first", () => {
    const snapshot = derive(
      input([
        observe(10, "Coris julis"),
        observe(10, "Coris julis", "2024-08-01"),
        observe(11, "Thalassoma pavo"),
        observe(12, "Diplodus sargus"),
        observe(12, "Diplodus sargus"),
      ]),
    );

    expect(snapshot.families.map((f) => [f.name, f.observations])).toEqual([
      ["Labridae", 3],
      ["Sparidae", 2],
    ]);
    expect(snapshot.families[0]!.species.map((s) => s.name)).toEqual([
      "Coris julis",
      "Thalassoma pavo",
    ]);
    expect(snapshot.families[0]!.common.en).toBe("Wrasses");
    expect(snapshot.families[0]!.species[0]!.months).toEqual([0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0]);
  });

  it("leaves out land animals and names WoRMS does not know", () => {
    const snapshot = derive(
      input([
        observe(13, "Cornu aspersum"),
        observe(14, "Unknown thing"),
        observe(10, "Coris julis"),
      ]),
    );

    expect(snapshot.marineSpecies).toBe(1);
    expect(snapshot.observations).toBe(1);
  });

  it("passes the gate only with at least 50 marine species", () => {
    expect(derive(input([observe(10, "Coris julis")])).passesGate).toBe(false);
  });
});

describe("evidence", () => {
  it("counts distinct observers, the last year seen and OBIS records", () => {
    const [wrasseFamily] = derive(
      input(
        [
          observe(10, "Coris julis", "2019-05-01", 7),
          observe(10, "Coris julis", "2024-06-01", 7),
          observe(10, "Coris julis", "2021-06-01", 8),
          observe(11, "Thalassoma pavo", "2023-01-01", 9),
        ],
        [obisSpecies(126963, "Coris julis", wrasses.id)],
      ),
    ).families;

    expect(wrasseFamily!.species.map((s) => [s.name, s.observers, s.lastSeen, s.inObis])).toEqual([
      ["Coris julis", 2, 2024, true],
      ["Thalassoma pavo", 1, 2023, false],
    ]);
  });
});

describe("danger tiers", () => {
  it("uses the most specific entry in a species' lineage", () => {
    const [wrasseFamily] = derive(
      input([observe(10, "Coris julis"), observe(11, "Thalassoma pavo")]),
    ).families;

    expect(wrasseFamily!.species.map((s) => [s.name, s.danger?.tier])).toEqual([
      ["Coris julis", "yellow"],
      ["Thalassoma pavo", "red"],
    ]);
  });

  it("leaves harmless species without a tier", () => {
    const [breams] = derive(input([observe(12, "Diplodus sargus")])).families;

    expect(breams!.species[0]!.danger).toBeUndefined();
  });

  it("adds dangerous OBIS species whose warning is not on the page yet", () => {
    const snapshot = derive(
      input(
        [observe(12, "Diplodus sargus")],
        [
          obisSpecies(500, "Labrus unseen", wrasses.id),
          obisSpecies(501, "Diplodus unseen", breams.id),
        ],
      ),
    );

    expect(snapshot.alsoRecorded.map((r) => [r.name, r.danger.tier])).toEqual([
      ["Labrus unseen", "yellow"],
    ]);
  });

  it("skips OBIS species whose warning a photographed species already shows", () => {
    const snapshot = derive(
      input(
        [observe(10, "Coris julis")],
        [
          obisSpecies(126963, "Coris julis", wrasses.id),
          obisSpecies(500, "Labrus unseen", wrasses.id),
        ],
      ),
    );

    expect(snapshot.alsoRecorded).toEqual([]);
  });

  it("rates an OBIS synonym by its accepted species", () => {
    const snapshot = derive({
      ...input(
        [observe(10, "Coris julis")],
        [
          {
            ...obisSpecies(778, "Coris oldname", wrasses.id),
            acceptedNameUsageID: 777,
            acceptedNameUsage: "Coris dangerosa",
          },
        ],
      ),
      dangerList: [
        ...dangerList,
        {
          name: "Coris dangerosa",
          rank: "Species",
          aphiaId: 777,
          inatId: 777,
          tier: "red",
          short: { en: "Test", de: "Test" },
          reason: { en: "Test", de: "Test" },
          sources: [],
        },
      ],
    });

    expect(snapshot.alsoRecorded.map((r) => [r.name, r.aphiaId, r.danger.tier])).toEqual([
      ["Coris dangerosa", 777, "red"],
    ]);
  });
});

describe("speciesName", () => {
  it("rolls subspecies up to the binomial and drops higher ranks", () => {
    expect(speciesName("Chelonia mydas agassizii", "subspecies")).toBe("Chelonia mydas");
    expect(speciesName("Coris julis", "species")).toBe("Coris julis");
    expect(speciesName("Coris", "genus")).toBeUndefined();
  });
});

describe("openPhoto", () => {
  const photo = (id: number, license: string | null) => ({
    photo: {
      id,
      url: `https://inaturalist-open-data.s3.amazonaws.com/photos/${id}/square.jpg`,
      attribution: `(c) person ${id}`,
      license_code: license,
    },
  });

  it("takes the first photo with a licence that allows commercial use", () => {
    expect(openPhoto([photo(1, "cc-by-nc"), photo(2, null), photo(3, "cc-by-sa")])).toEqual({
      url: "https://inaturalist-open-data.s3.amazonaws.com/photos/3/medium.jpg",
      attribution: "(c) person 3",
      license: "cc-by-sa",
      source: "https://www.inaturalist.org/photos/3",
    });
  });

  it("returns nothing when every photo is restricted", () => {
    expect(openPhoto([photo(1, "cc-by-nc-nd")])).toBeUndefined();
  });
});
