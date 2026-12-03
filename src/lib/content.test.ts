import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { languages } from "./i18n.ts";

const root = join(import.meta.dirname, "..", "..");
const spotIds = readdirSync(join(root, "spots")).map((file) => file.replace(/\.json$/, ""));
const intros = new Set(readdirSync(join(root, "content", "intros")));

describe("content", () => {
  it.each(spotIds)("%s has an intro in every language", (id) => {
    for (const lang of languages) expect(intros).toContain(`${id}.${lang}.md`);
  });
});
