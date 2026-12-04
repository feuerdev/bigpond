import type { BoundingBox } from "./geo.ts";
import type { GetJson } from "./http.ts";

const api = "https://api.inaturalist.org";

const animals = 1;
export const landGroups = { birds: 3, insects: 47158, arachnids: 47119, amphibians: 20978 };
const taxonIdsPerRequest = 100;
const speciesPerPage = 500;

export type SpeciesCount = { id: number; name: string; rank: string };

export async function fetchAnimalSpecies(
  getJson: GetJson,
  box: BoundingBox,
): Promise<SpeciesCount[]> {
  const species = new Map<number, SpeciesCount>();
  for (let page = 1; ; page++) {
    const params = new URLSearchParams({
      ...boxParams(box),
      quality_grade: "research",
      taxon_id: String(animals),
      without_taxon_id: Object.values(landGroups).join(","),
      per_page: String(speciesPerPage),
      page: String(page),
    });
    const body = (await getJson(`${api}/v1/observations/species_counts?${params}`)) as {
      total_results: number;
      results: { taxon: SpeciesCount }[];
    };
    for (const { taxon } of body.results) {
      species.set(taxon.id, { id: taxon.id, name: taxon.name, rank: taxon.rank });
    }
    if (page * speciesPerPage >= body.total_results) return [...species.values()];
  }
}

function boxParams(box: BoundingBox) {
  return {
    swlat: String(box.swLat),
    swlng: String(box.swLng),
    nelat: String(box.neLat),
    nelng: String(box.neLng),
  };
}

export type Observation = {
  id: number;
  observedOn: string | null;
  lat: number;
  lng: number;
  taxonId: number;
  taxonName: string;
  taxonRank: string;
  userId: number | null;
};

type ObservationPage = {
  total_results: number;
  results: {
    id: number;
    observed_on: string | null;
    location: string | null;
    taxon: { id: number; name: string; rank: string } | null;
    user?: { id: number } | null;
  }[];
};

export async function fetchObservations(
  getJson: GetJson,
  box: BoundingBox,
  taxonIds: number[],
): Promise<Observation[]> {
  const observations: Observation[] = [];
  const uniqueIds = [...new Set(taxonIds)];
  for (let i = 0; i < uniqueIds.length; i += taxonIdsPerRequest) {
    const batch = uniqueIds.slice(i, i + taxonIdsPerRequest);
    observations.push(...(await fetchObservationBatch(getJson, box, batch)));
  }
  return observations;
}

async function fetchObservationBatch(
  getJson: GetJson,
  box: BoundingBox,
  taxonIds: number[],
): Promise<Observation[]> {
  const observations: Observation[] = [];
  let idAbove = 0;
  for (;;) {
    const params = new URLSearchParams({
      ...boxParams(box),
      quality_grade: "research",
      taxon_id: taxonIds.join(","),
      per_page: "200",
      order_by: "id",
      order: "asc",
      id_above: String(idAbove),
      fields: "id,observed_on,location,taxon.id,taxon.name,taxon.rank,user.id",
    });
    const page = (await getJson(`${api}/v2/observations?${params}`)) as ObservationPage;
    for (const result of page.results) {
      if (!result.taxon || !result.location) continue;
      const [lat, lng] = result.location.split(",").map(Number);
      observations.push({
        id: result.id,
        observedOn: result.observed_on,
        lat: lat!,
        lng: lng!,
        taxonId: result.taxon.id,
        taxonName: result.taxon.name,
        taxonRank: result.taxon.rank,
        userId: result.user?.id ?? null,
      });
    }
    const last = page.results.at(-1);
    if (!last || page.results.length >= page.total_results) return observations;
    idAbove = last.id;
  }
}

export type License = "cc0" | "cc-by" | "cc-by-sa" | "pd";
const openLicenses = new Set<string>(["cc0", "cc-by", "cc-by-sa", "pd"]);

export type Photo = { url: string; attribution: string; license: License; source: string };

export type TaxonPhoto = {
  photo: { id: number; url: string; attribution: string; license_code: string | null };
};

export type Taxon = {
  id: number;
  name: string;
  rank: string;
  preferred_common_name?: string;
  ancestors?: { id: number; name: string; rank: string; preferred_common_name?: string }[];
  taxon_photos?: TaxonPhoto[];
};

export function openPhoto(taxonPhotos: TaxonPhoto[] = []): Photo | undefined {
  const pick = taxonPhotos.find(({ photo }) => openLicenses.has(photo.license_code ?? ""));
  if (!pick) return undefined;
  return {
    url: pick.photo.url.replace("/square.", "/medium."),
    attribution: pick.photo.attribution,
    license: pick.photo.license_code as License,
    source: `https://www.inaturalist.org/photos/${pick.photo.id}`,
  };
}

export async function fetchTaxa(
  getJson: GetJson,
  ids: number[],
  locale: "en" | "de",
): Promise<Map<number, Taxon>> {
  const taxa = new Map<number, Taxon>();
  const sorted = [...new Set(ids)].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i += 30) {
    const batch = sorted.slice(i, i + 30);
    const body = (await getJson(`${api}/v1/taxa/${batch.join(",")}?locale=${locale}`, {
      cache: true,
    })) as { results: Taxon[] };
    for (const taxon of body.results) taxa.set(taxon.id, taxon);
  }
  return taxa;
}

export async function findSpeciesIds(
  getJson: GetJson,
  names: string[],
): Promise<Map<string, number>> {
  const ids = new Map<string, number>();
  for (const name of [...new Set(names)].sort()) {
    const params = new URLSearchParams({ q: name, rank: "species", per_page: "5" });
    const body = (await getJson(`${api}/v1/taxa?${params}`, { cache: true })) as {
      results: { id: number; name: string }[];
    };
    const match = body.results.find((taxon) => taxon.name === name);
    if (match) ids.set(name, match.id);
  }
  return ids;
}
