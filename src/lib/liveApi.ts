import type { Lang } from "./i18n.ts";
import { landGroups } from "../../pipeline/inat.ts";
import { openDefaultPhoto, type LiveSpecies } from "./live.ts";
import { classifier, type Classified, type SpeciesIndex } from "./speciesIndex.ts";

export const radiusKm = 25;

type SpeciesCountsResponse = {
  results: {
    count: number;
    taxon: {
      id: number;
      name: string;
      rank: string;
      preferred_common_name?: string;
      ancestor_ids: number[];
      default_photo?: Parameters<typeof openDefaultPhoto>[0];
    };
  }[];
};

const mostSeenSeaAnimals = {
  taxon_id: "1",
  without_taxon_id: Object.values(landGroups).join(","),
};

export async function fetchNearby(
  lat: number,
  lng: number,
  lang: Lang,
  dangerIds: number[],
  signal: AbortSignal,
): Promise<LiveSpecies[]> {
  const near = { lat: String(lat), lng: String(lng), radius: String(radiusKm), locale: lang };
  const [mostSeen, dangerous] = await Promise.all([
    fetchSpecies({ ...near, ...mostSeenSeaAnimals }, signal),
    fetchSpecies({ ...near, taxon_id: dangerIds.join(",") }, signal),
  ]);
  const byId = new Map([...mostSeen, ...dangerous].map((s) => [s.inatId, s]));
  return [...byId.values()].sort((a, b) => b.count - a.count);
}

async function fetchSpecies(
  filter: Record<string, string>,
  signal: AbortSignal,
): Promise<LiveSpecies[]> {
  const params = new URLSearchParams({
    ...filter,
    quality_grade: "research",
    rank: "species",
    per_page: "500",
  });
  const response = await fetch(
    `https://api.inaturalist.org/v1/observations/species_counts?${params}`,
    { signal },
  );
  if (!response.ok) throw new Error(`iNaturalist ${response.status}`);
  const body = (await response.json()) as SpeciesCountsResponse;
  return body.results.map(({ count, taxon }) => ({
    inatId: taxon.id,
    name: taxon.name,
    common: taxon.preferred_common_name,
    count,
    ancestorIds: taxon.ancestor_ids,
    photo: openDefaultPhoto(taxon.default_photo),
  }));
}

let speciesIndex: Promise<Map<number, Classified>> | undefined;

export function loadSpeciesIndex(timeoutMs: number): Promise<Map<number, Classified>> {
  speciesIndex ??= fetch("/species.json", { signal: AbortSignal.timeout(timeoutMs) })
    .then((response) => {
      if (!response.ok) throw new Error(`species.json ${response.status}`);
      return response.json() as Promise<SpeciesIndex>;
    })
    .then(classifier)
    .catch((error: unknown) => {
      speciesIndex = undefined;
      throw error;
    });
  return speciesIndex;
}

export type Place = { name: string; detail: string; lat: number; lng: number };

export async function searchPlaces(query: string, lang: Lang): Promise<Place[]> {
  const params = new URLSearchParams({ q: query, limit: "5", lang });
  const response = await fetch(`https://photon.komoot.io/api/?${params}`);
  if (!response.ok) return [];
  const body = (await response.json()) as {
    features: {
      geometry: { coordinates: [number, number] };
      properties: { name?: string; city?: string; state?: string; country?: string };
    }[];
  };
  return body.features.map(({ geometry, properties }) => ({
    name: properties.name ?? properties.city ?? "",
    detail: [properties.city, properties.state, properties.country]
      .filter((part) => part && part !== properties.name)
      .join(", "),
    lng: geometry.coordinates[0],
    lat: geometry.coordinates[1],
  }));
}
