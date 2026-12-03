import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadDangerList } from "./danger.ts";

const list = await loadDangerList(join(import.meta.dirname, "..", "content", "danger.json"));

describe("content/danger.json", () => {
  it("has one entry per WoRMS taxon", () => {
    const ids = list.map((entry) => entry.aphiaId);
    expect(new Set(ids).size).toBe(ids.length);
  });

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
