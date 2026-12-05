import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Photo } from "../../pipeline/inat.ts";
import { creditParts } from "./credit.ts";
import danger from "../../content/danger.json" with { type: "json" };
import photos from "../../content/photos.json" with { type: "json" };
import { languages } from "./i18n.ts";

const root = join(import.meta.dirname, "..", "..");
const spotIds = readdirSync(join(root, "spots")).map((file) => file.replace(/\.json$/, ""));
const intros = new Set(readdirSync(join(root, "content", "intros")));

describe("content", () => {
  it.each(spotIds)("%s has an intro in every language", (id) => {
    for (const lang of languages) expect(intros).toContain(`${id}.${lang}.md`);
  });
});

describe("content/photos.json", () => {
  it.each(Object.entries(photos))("%s allows commercial use and names its source", (_, photo) => {
    expect(["cc0", "cc-by", "cc-by-sa", "pd"]).toContain(photo.license);
    expect(photo.attribution.trim()).not.toBe("");
    expect(photo.source).toMatch(/^https:\/\/www\.inaturalist\.org\/photos\/\d+$/);
  });
});

describe("content/danger.json", () => {
  it.each(danger.map((entry) => [entry.name, entry] as const))(
    "%s has a short line that fits on a card",
    (_, entry) => {
      for (const lang of languages) {
        expect(entry.short[lang].trim()).not.toBe("");
        expect(entry.short[lang].length).toBeLessThanOrEqual(36);
      }
    },
  );
});

describe("data/observation-photos.json", () => {
  const file = join(root, "data", "observation-photos.json");
  const found = JSON.parse(readFileSync(file, "utf8")) as Record<string, Photo | null>;
  it.each(Object.entries(found).filter(([, photo]) => photo))(
    "%s allows commercial use and names its source",
    (_, photo) => {
      expect(["cc0", "cc-by", "cc-by-sa"]).toContain(photo!.license);
      expect(photo!.attribution.trim()).not.toBe("");
      expect(creditParts(photo!).name).not.toMatch(/no rights reserved/i);
      expect(photo!.source).toMatch(/^https:\/\/www\.inaturalist\.org\/photos\/\d+$/);
      expect(photo!.url).toMatch(/^https:\/\/inaturalist-open-data\.s3\.amazonaws\.com\//);
    },
  );
});
