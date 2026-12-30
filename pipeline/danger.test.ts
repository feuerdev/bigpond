import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadDangerList } from "./danger.ts";
import { lineageOf, loadSpeciesList } from "./species.ts";

const root = join(import.meta.dirname, "..");
const list = await loadDangerList(join(root, "content", "danger.json"));
const species = await loadSpeciesList(join(root, "data", "species.json"));
const listedTaxa = new Set(
  Object.values(species.marine).flatMap((id) => lineageOf(species, id).map((node) => node.id)),
);

describe("content/danger.json", () => {
  it("has one entry per WoRMS taxon", () => {
    const ids = list.map((entry) => entry.aphiaId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(list.map((entry) => [entry.name, entry.aphiaId] as const))(
    "%s has a species in data/species.json",
    (_, aphiaId) => {
      expect(listedTaxa).toContain(aphiaId);
    },
  );

  it.each(list.map((entry) => [entry.name, entry] as const))(
    "%s has a tier, reasons in both languages and a source",
    (_, entry) => {
      expect(["yellow", "red"]).toContain(entry.tier);
      expect(entry.reason.en.trim()).not.toBe("");
      expect(entry.reason.de.trim()).not.toBe("");
      expect(entry.sources.length).toBeGreaterThan(0);
      for (const source of entry.sources) expect(source.url).toMatch(/^https:\/\//);
    },
  );
});
