import type { Lang } from "./i18n.ts";
import { landGroups } from "../../pipeline/inat.ts";
import { kindOf, type Kind } from "../../pipeline/kinds.ts";
import { openDefaultPhoto, type LiveSpecies } from "./live.ts";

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

type AphiaRecord = {
  scientificname: string;
  isMarine: number | null;
  phylum: string | null;
  class: string | null;
  order: string | null;
  family: string | null;
  kingdom: string | null;
  match_type: string;
};

export async function fetchNearby(lat: number, lng: number, lang: Lang): Promise<LiveSpecies[]> {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    radius: String(radiusKm),
    quality_grade: "research",
    taxon_id: "1",
    without_taxon_id: Object.values(landGroups).join(","),
    rank: "species",
    per_page: "500",
    locale: lang,
  });
  const response = await fetch(
    `https://api.inaturalist.org/v1/observations/species_counts?${params}`,
  );
  if (!response.ok) throw new Error(`iNaturalist ${response.status}`);
  const body = (await response.json()) as SpeciesCountsResponse;
  const species = body.results.map(({ count, taxon }) => ({
    inatId: taxon.id,
    name: taxon.name,
    common: taxon.preferred_common_name,
    count,
    ancestorIds: taxon.ancestor_ids,
    photo: openDefaultPhoto(taxon.default_photo),
  }));
  const marine = await marineFamilies(species.map((s) => s.name));
  return species.flatMap((s) => {
    const match = marine.get(s.name);
    return match ? [{ ...s, ...match }] : [];
  });
}

async function marineFamilies(
  names: string[],
): Promise<Map<string, { family: string; kind: Kind }>> {
  const batches = Array.from({ length: Math.ceil(names.length / 50) }, (_, i) =>
    names.slice(i * 50, i * 50 + 50),
  );
  const results = await Promise.all(
    batches.map(async (batch) => {
      const params = new URLSearchParams(batch.map((name) => ["scientificnames[]", name]));
      params.set("marine_only", "true");
      const response = await fetch(
        `https://www.marinespecies.org/rest/AphiaRecordsByMatchNames?${params}`,
      );
      if (response.status === 204) return batch.map(() => [] as AphiaRecord[]);
      if (!response.ok) throw new Error(`WoRMS ${response.status}`);
      return (await response.json()) as AphiaRecord[][];
    }),
  );
  const families = new Map<string, { family: string; kind: Kind }>();
  results.flat().forEach((matches, index) => {
    const record = matches.find(
      (m) => m.kingdom === "Animalia" && m.match_type === "exact" && m.isMarine === 1 && m.family,
    );
    if (!record) return;
    const lineage = [record.phylum, record.class, record.order].map((name) => ({
      id: 0,
      rank: "",
      name: name ?? "",
    }));
    families.set(names[index]!, { family: record.family!, kind: kindOf(lineage) });
  });
  return families;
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
