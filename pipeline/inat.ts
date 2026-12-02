import type { BoundingBox } from "./geo.ts";
import type { GetJson } from "./http.ts";

const api = "https://api.inaturalist.org";

const marineGroups = {
  Actinopterygii: 47178,
  Elasmobranchii: 47273,
  Cnidaria: 47534,
  Mollusca: 47115,
  Echinodermata: 47549,
  Crustacea: 85493,
  Reptilia: 26036,
  Mammalia: 40151,
  Porifera: 48824,
  Annelida: 47491,
  Ctenophora: 51508,
  Tunicata: 130868,
};

export type Observation = {
  id: number;
  observedOn: string | null;
  lat: number;
  lng: number;
  taxonId: number;
  taxonName: string;
  taxonRank: string;
};

type ObservationPage = {
  total_results: number;
  results: {
    id: number;
    observed_on: string | null;
    location: string | null;
    taxon: { id: number; name: string; rank: string } | null;
  }[];
};

export async function fetchObservations(
  getJson: GetJson,
  box: BoundingBox,
  onProgress: (fetched: number, remaining: number) => void = () => {},
): Promise<Observation[]> {
  const observations: Observation[] = [];
  let idAbove = 0;
  for (;;) {
    const params = new URLSearchParams({
      swlat: String(box.swLat),
      swlng: String(box.swLng),
      nelat: String(box.neLat),
      nelng: String(box.neLng),
      quality_grade: "research",
      taxon_id: Object.values(marineGroups).join(","),
      per_page: "200",
      order_by: "id",
      order: "asc",
      id_above: String(idAbove),
      fields: "id,observed_on,location,taxon.id,taxon.name,taxon.rank",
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
      });
    }
    const last = page.results.at(-1);
    onProgress(observations.length, page.total_results - page.results.length);
    if (!last || page.results.length < 200) return observations;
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
