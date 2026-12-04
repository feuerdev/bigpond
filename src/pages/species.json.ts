import { join } from "node:path";
import familyJson from "../../content/families.json" with { type: "json" };
import { loadSpeciesList } from "../../pipeline/species.ts";
import { speciesIndex } from "../lib/speciesIndexBuild.ts";

export async function GET() {
  const list = await loadSpeciesList(join(process.cwd(), "data", "species.json"));
  return new Response(JSON.stringify(speciesIndex(list, familyJson)), {
    headers: { "Content-Type": "application/json" },
  });
}
