import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Snapshot, SpeciesEntry } from "../../pipeline/snapshot.ts";
import { exclusions, flaggedAnimals, snapshotOf, spots, tierSections } from "./data.ts";

const root = join(import.meta.dirname, "..", "..");
const greatWhite = 105838;
const crownOfThorns = 205212;

function species(overrides: Partial<SpeciesEntry>): SpeciesEntry {
  return {
    aphiaId: greatWhite,
    inatId: 41955,
    name: "Carcharodon carcharias",
    common: { en: "great white shark" },
    observations: 1,
    months: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    observers: 1,
    lastSeen: 2025,
    inObis: false,
    danger: { tier: "red", entry: greatWhite },
    ...overrides,
  };
}

function snapshotWith(...entries: SpeciesEntry[]): Snapshot {
  return {
    spot: "test",
    observations: entries.length,
    marineSpecies: 50,
    passesGate: true,
    families: [
      { aphiaId: 1, name: "Test", common: {}, kind: "shark", observations: 1, species: entries },
    ],
    alsoRecorded: [],
    obisTaxa: 0,
  };
}

describe("flaggedAnimals", () => {
  it("marks a red animal seen by one person and absent from OBIS as rare", () => {
    expect(flaggedAnimals(snapshotWith(species({})))[0]).toMatchObject({
      rare: true,
      lastSeen: 2025,
    });
  });

  it("keeps a red animal seen by two people or recorded in OBIS", () => {
    const [byTwo, inObis] = flaggedAnimals(
      snapshotWith(species({ observers: 2 }), species({ inObis: true })),
    );
    expect([byTwo?.rare, inObis?.rare]).toEqual([false, false]);
  });

  it("never marks yellow animals as rare", () => {
    const yellow = species({ danger: { tier: "yellow", entry: crownOfThorns } });
    expect(flaggedAnimals(snapshotWith(yellow))[0]?.rare).toBe(false);
  });
});

describe("content/excluded.json", () => {
  it.each(exclusions)("removes $name from $spot as reviewed", (exclusion) => {
    const raw = JSON.parse(
      readFileSync(join(root, "data", "snapshots", `${exclusion.spot}.json`), "utf8"),
    ) as Snapshot;
    const ids = (snapshot: Snapshot) =>
      snapshot.families.flatMap((f) => f.species.map((s) => s.aphiaId));
    const species = raw.families
      .flatMap((f) => f.species)
      .find((s) => s.aphiaId === exclusion.aphiaId);
    expect(species?.observations, "new sightings since the review").toBe(exclusion.observations);
    const spot = spots.find((s) => s.id === exclusion.spot)!;
    expect(ids(snapshotOf(spot))).not.toContain(exclusion.aphiaId);
    expect(snapshotOf(spot).observations).toBe(raw.observations - exclusion.observations);
    expect(exclusion.reason.trim()).not.toBe("");
    expect(exclusion.link).toMatch(/^https:\/\//);
  });
});

describe("tierSections", () => {
  it("puts each family in the tier of its most dangerous species and lists those species", () => {
    const shark = species({ observers: 2 });
    const harmless = species({ aphiaId: 1, inatId: 2, name: "Harmless", danger: undefined });
    const snapshot = snapshotWith(shark, harmless);
    snapshot.families.push({
      aphiaId: 2,
      name: "Calm",
      common: {},
      kind: "fish",
      observations: 3,
      species: [{ ...harmless, aphiaId: 3 }],
    });

    const sections = tierSections(snapshot);

    expect(sections.red.map((row) => [row.family?.name, row.risky.map((a) => a.name)])).toEqual([
      ["Test", ["Carcharodon carcharias"]],
    ]);
    expect(sections.yellow).toEqual([]);
    expect(sections.green.map((row) => row.family?.name)).toEqual(["Calm"]);
  });

  it("files a family whose only red animal is a one-off as harmless", () => {
    expect(tierSections(snapshotWith(species({}))).green).toHaveLength(1);
  });

  it("counts animals only known from survey records towards their family's tier", () => {
    const snapshot = snapshotWith(
      species({ aphiaId: 9, inatId: 9, name: "Harmless", danger: undefined, observers: 3 }),
    );
    snapshot.alsoRecorded.push({
      aphiaId: 205212,
      name: "Acanthaster planci",
      common: {},
      records: 2,
      family: { aphiaId: 1, name: "Test" },
      danger: { tier: "yellow", entry: 205212 },
    });

    const [row] = tierSections(snapshot).yellow;

    expect(row?.family?.name).toBe("Test");
    expect(row?.risky.map((a) => a.name)).toEqual(["Acanthaster planci"]);
  });

  it("keeps yellow animals of a red family on its row", () => {
    const yellow = species({
      aphiaId: 9,
      inatId: 9,
      name: "Spiny",
      observers: 3,
      danger: { tier: "yellow", entry: 205212 },
    });
    const [row] = tierSections(snapshotWith(species({ observers: 2 }), yellow)).red;

    expect(row?.alsoYellow.map((a) => a.name)).toEqual(["Spiny"]);
  });
});
