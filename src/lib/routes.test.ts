import { describe, expect, it } from "vitest";
import { familyName, snapshotOf, spots } from "./data.ts";
import { languages, pages } from "./i18n.ts";
import { familyRoutes, slugPaths } from "./routes.ts";

describe.each(languages)("routes in %s", (lang) => {
  it("give every spot, country and page its own URL", () => {
    const fixed = Object.values(pages).map((page) => page[lang].split("/").at(-1));
    const slugs = [...slugPaths(lang).map((path) => path.params.slug), ...fixed];
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe.each(languages)("family routes in %s", (lang) => {
  it("give every family of a place its own URL", () => {
    const urls = familyRoutes(lang).map((route) => `${route.params.slug}/${route.params.family}`);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.every((url) => /^[a-z0-9-]+\/[a-z0-9-]+$/.test(url))).toBe(true);
  });
});

describe.each(languages)("family names in %s", (lang) => {
  it.each(spots.map((spot) => [spot.id, spot] as const))("are unique within %s", (_, spot) => {
    const names = snapshotOf(spot).families.map((f) => familyName(f, lang).toLowerCase());
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });
});
