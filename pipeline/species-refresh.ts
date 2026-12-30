import { join } from "node:path";
import { createGetJson, type GetJson } from "./http.ts";
import type { SpeciesCount } from "./inat.ts";
import { loadSpeciesList, nameMissingFamilies, saveSpeciesList, topUp } from "./species.ts";

const root = join(import.meta.dirname, "..");
const listFile = join(root, "data", "species.json");
const api = "https://api.inaturalist.org/v1";
const pageLimit = 10000;
const perPage = 500;
const chunk = 1000;

const seaGroups = {
  rayFinnedFishes: 47178,
  sharksAndRays: 47273,
  chimaeras: 60450,
  hagfishes: 49099,
  cnidarians: 47534,
  combJellies: 51508,
  echinoderms: 47549,
  molluscs: 47115,
  crustaceans: 85493,
  segmentedWorms: 47491,
  sponges: 48824,
  tunicates: 130868,
  bryozoans: 68104,
  flatworms: 52319,
  ribbonWorms: 51280,
  peanutWorms: 48665,
  lampShells: 122158,
  arrowWorms: 151827,
  seaSpiders: 47825,
  acornWorms: 68235,
  lancelets: 129726,
  horseshoeWorms: 48051,
  horseshoeCrabs: 326110,
  whalesAndDolphins: 152871,
  seals: 41687,
  sealions: 41736,
  walruses: 41764,
  seaCows: 46306,
  otters: 41770,
  turtles: 39532,
  seaSnakes: 492346,
  seaKraits: 35236,
  marineIguanas: 35346,
  crocodiles: 26039,
};

async function speciesIn(getJson: GetJson, taxonId: number): Promise<SpeciesCount[]> {
  const query = (page: number) =>
    new URLSearchParams({
      taxon_id: String(taxonId),
      quality_grade: "research",
      rank: "species",
      per_page: String(perPage),
      page: String(page),
    });
  const first = (await getJson(`${api}/observations/species_counts?${query(1)}`)) as {
    total_results: number;
    results: { taxon: SpeciesCount }[];
  };
  if (first.total_results > pageLimit) {
    const species: SpeciesCount[] = [];
    for (const child of await childrenOf(getJson, taxonId))
      species.push(...(await speciesIn(getJson, child)));
    return species;
  }
  const species = first.results.map(({ taxon }) => taxon);
  for (let page = 2; (page - 1) * perPage < first.total_results; page++) {
    const body = (await getJson(`${api}/observations/species_counts?${query(page)}`)) as {
      results: { taxon: SpeciesCount }[];
    };
    species.push(...body.results.map(({ taxon }) => taxon));
  }
  return species.map(({ id, name, rank }) => ({ id, name, rank }));
}

async function childrenOf(getJson: GetJson, taxonId: number): Promise<number[]> {
  const ids: number[] = [];
  for (let page = 1; ; page++) {
    const params = new URLSearchParams({
      parent_id: String(taxonId),
      is_active: "true",
      per_page: "200",
      page: String(page),
    });
    const body = (await getJson(`${api}/taxa?${params}`)) as {
      total_results: number;
      results: { id: number }[];
    };
    ids.push(...body.results.map((t) => t.id));
    if (page * 200 >= body.total_results) return ids;
  }
}

const getJson = createGetJson(join(root, ".cache"));
const list = await loadSpeciesList(listFile);
const candidates = new Map<number, SpeciesCount>();
for (const [group, id] of Object.entries(seaGroups)) {
  for (const species of await speciesIn(getJson, id)) candidates.set(species.id, species);
  console.log(`${group}: ${candidates.size} candidate species so far`);
}
const all = [...candidates.values()];
for (let i = 0; i < all.length; i += chunk) {
  const added = await topUp(getJson, list, all.slice(i, i + chunk));
  await saveSpeciesList(listFile, list);
  console.log(
    `checked ${Math.min(i + chunk, all.length)} of ${all.length}, ${added} new marine species`,
  );
}
console.log(`${await nameMissingFamilies(getJson, list)} more families named`);
await saveSpeciesList(listFile, list);
console.log(`${Object.keys(list.marine).length} marine species in the list`);
