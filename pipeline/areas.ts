import buffer from "@turf/buffer";
import simplify from "@turf/simplify";
import truncate from "@turf/truncate";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Area } from "./geo.ts";
import { createGetJson } from "./http.ts";

const root = join(import.meta.dirname, "..");
const seaMarginKm = 10;

type SpotFile = { id: string; osm?: string; area: Area };

async function areaFromOsm(relation: string): Promise<Area> {
  const getJson = createGetJson(join(root, ".cache"));
  const params = new URLSearchParams({
    osm_ids: relation,
    format: "geojson",
    polygon_geojson: "1",
    polygon_threshold: "0.005",
  });
  const body = (await getJson(`https://nominatim.openstreetmap.org/lookup?${params}`, {
    cache: true,
  })) as { features: { geometry: Area }[] };
  const boundary = body.features[0]?.geometry;
  if (!boundary) throw new Error(`No boundary for ${relation}`);
  const buffered = buffer({ type: "Feature", properties: {}, geometry: boundary }, seaMarginKm, {
    units: "kilometers",
  });
  if (!buffered) throw new Error(`Could not buffer ${relation}`);
  return truncate(simplify(buffered, { tolerance: 0.01, highQuality: true }), { precision: 3 })
    .geometry as Area;
}

const requested = process.argv.slice(2);
for (const id of requested) {
  const file = join(root, "spots", `${id}.json`);
  const spot = JSON.parse(await readFile(file, "utf8")) as SpotFile;
  if (!spot.osm) {
    console.log(`[${id}] has no OSM relation, keeping its hand-drawn area`);
    continue;
  }
  spot.area = await areaFromOsm(spot.osm);
  await writeFile(file, `${JSON.stringify(spot, null, 2)}\n`);
  console.log(`[${id}] area generated from ${spot.osm}`);
}
