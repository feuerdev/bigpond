import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  derive,
  obisAdditions,
  photographedCoverage,
  speciesName,
  type SpeciesObservation,
} from "./derive.ts";
import { loadDangerList, type DangerEntry } from "./danger.ts";
import { boundingBox, contains, toWkt } from "./geo.ts";
import { createGetJson, type GetJson } from "./http.ts";
import {
  fetchAnimalSpecies,
  fetchObservations,
  fetchTaxa,
  findSpeciesIds,
  type Observation,
  type Taxon,
} from "./inat.ts";
import { fetchChecklist } from "./obis.ts";
import {
  loadSpeciesList,
  saveSpeciesList,
  topUp,
  wormsTaxon,
  type SpeciesList,
} from "./species.ts";
import { loadSpots, type Spot } from "./spots.ts";
import type { WormsTaxon } from "./worms.ts";

const root = join(import.meta.dirname, "..");
const snapshotDir = join(root, "data", "snapshots");
const speciesFile = join(root, "data", "species.json");
const obisStartDate = "2000-01-01";

async function toSpeciesObservations(
  getJson: GetJson,
  observations: Observation[],
): Promise<SpeciesObservation[]> {
  const belowSpecies = observations.filter((o) => o.taxonRank !== "species").map((o) => o.taxonId);
  const parents = await fetchTaxa(getJson, belowSpecies, "en");
  return observations.flatMap((o) => {
    if (o.taxonRank === "species") {
      return [{ inatId: o.taxonId, name: o.taxonName, observedOn: o.observedOn, userId: o.userId }];
    }
    const name = speciesName(o.taxonName, o.taxonRank);
    const parent = parents.get(o.taxonId)?.ancestors?.find((a) => a.rank === "species");
    return name && parent
      ? [{ inatId: parent.id, name, observedOn: o.observedOn, userId: o.userId }]
      : [];
  });
}

async function taxaByName(getJson: GetJson, names: string[]) {
  const ids = await findSpeciesIds(getJson, names);
  const byName = async (locale: "en" | "de") => {
    const taxa = await fetchTaxa(getJson, [...ids.values()], locale);
    return new Map(
      [...ids].flatMap(([name, id]): [string, Taxon][] => {
        const taxon = taxa.get(id);
        return taxon ? [[name, taxon]] : [];
      }),
    );
  };
  return { en: await byName("en"), de: await byName("de") };
}

async function refreshSpot(
  getJson: GetJson,
  spot: Spot,
  dangerList: DangerEntry[],
  list: SpeciesList,
) {
  const log = (message: string) => console.log(`[${spot.id}] ${message}`);

  const box = boundingBox(spot.area);
  const candidates = (await fetchAnimalSpecies(getJson, box)).filter((s) => s.rank === "species");
  const added = await topUp(getJson, list, candidates);
  if (added > 0) log(`${added} new marine species added to the species list`);
  const worms = new Map(
    candidates.flatMap((s): [string, WormsTaxon][] => {
      const taxon = wormsTaxon(list, s.id);
      return taxon ? [[s.name, taxon]] : [];
    }),
  );
  const marine = candidates.filter((s) => worms.has(s.name));
  log(`${marine.length} of ${candidates.length} animal species in the box are marine`);

  const fetched = await fetchObservations(
    getJson,
    box,
    marine.map((s) => s.id),
  );
  const inside = fetched.filter((o) => contains(spot.area, [o.lng, o.lat]));
  const observations = await toSpeciesObservations(getJson, inside);
  log(`${observations.length} species-level observations inside the area`);

  const marineIds = observations.filter((o) => worms.get(o.name)?.isMarine).map((o) => o.inatId);
  const taxa = {
    en: await fetchTaxa(getJson, marineIds, "en"),
    de: await fetchTaxa(getJson, marineIds, "de"),
  };
  const obisTaxa = await fetchChecklist(getJson, toWkt(spot.area), obisStartDate);
  const covered = photographedCoverage(observations, worms, dangerList);
  const obisNames = obisAdditions(obisTaxa, covered, dangerList).map((a) => a.name);
  const obisInat = await taxaByName(getJson, obisNames);

  const snapshot = derive({
    spot: spot.id,
    observations,
    worms,
    taxa,
    obisTaxa,
    obisInat,
    dangerList,
  });
  await writeFile(join(snapshotDir, `${spot.id}.json`), `${JSON.stringify(snapshot, null, 2)}\n`);
  log(
    `${snapshot.marineSpecies} marine species in ${snapshot.families.length} families, gate ${
      snapshot.passesGate ? "passed" : "failed"
    }`,
  );
}

const requested = process.argv.slice(2);
const allSpots = await loadSpots(join(root, "spots"));
const unknown = requested.filter((id) => !allSpots.some((spot) => spot.id === id));
if (unknown.length > 0) {
  console.error(
    `Unknown spot ${unknown.join(", ")}. Spots: ${allSpots.map((s) => s.id).join(", ")}`,
  );
  process.exit(1);
}
const spots = allSpots.filter((spot) => requested.length === 0 || requested.includes(spot.id));
const getJson = createGetJson(join(root, ".cache"));
await mkdir(snapshotDir, { recursive: true });
const dangerList = await loadDangerList(join(root, "content", "danger.json"));
const list = await loadSpeciesList(speciesFile);
for (const spot of spots) {
  await refreshSpot(getJson, spot, dangerList, list);
  await saveSpeciesList(speciesFile, list);
}
