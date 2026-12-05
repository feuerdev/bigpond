import { readFile } from "node:fs/promises";
import { join } from "node:path";
import familyJson from "../../content/families.json" with { type: "json" };
import type { SpeciesList } from "../../pipeline/species.ts";
import { speciesIndex } from "../lib/speciesIndexBuild.ts";

export async function GET() {
  const file = join(process.cwd(), "data", "species.json");
  const list = JSON.parse(await readFile(file, "utf8")) as SpeciesList;
  return new Response(JSON.stringify(speciesIndex(list, familyJson)), {
    headers: { "Content-Type": "application/json" },
  });
}
