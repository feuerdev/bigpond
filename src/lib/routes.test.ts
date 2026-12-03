import { describe, expect, it } from "vitest";
import { languages, pages } from "./i18n.ts";
import { slugPaths } from "./routes.ts";

describe.each(languages)("routes in %s", (lang) => {
  it("give every spot, country and page its own URL", () => {
    const fixed = Object.values(pages).map((page) => page[lang].split("/").at(-1));
    const slugs = [...slugPaths(lang).map((path) => path.params.slug), ...fixed];
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
