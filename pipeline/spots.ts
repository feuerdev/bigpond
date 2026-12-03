import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Area } from "./geo.ts";

export type Spot = {
  id: string;
  name: { en: string; de: string };
  inName: { en: string; de: string };
  slug: { en: string; de: string };
  country: string;
  osm?: string;
  area: Area;
};

export async function loadSpots(dir: string): Promise<Spot[]> {
  const files = (await readdir(dir)).filter((file) => file.endsWith(".json")).sort();
  return Promise.all(
    files.map(async (file) => JSON.parse(await readFile(join(dir, file), "utf8")) as Spot),
  );
}
