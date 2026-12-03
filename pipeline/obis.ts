import type { GetJson } from "./http.ts";

export type ObisTaxon = {
  taxonID: number;
  scientificName: string;
  taxonRank: string;
  records: number;
  [rankId: string]: unknown;
};

const pageSize = 5000;

export async function fetchChecklist(
  getJson: GetJson,
  wkt: string,
  startDate: string,
): Promise<ObisTaxon[]> {
  const taxa: ObisTaxon[] = [];
  for (let skip = 0; ; skip += pageSize) {
    const params = new URLSearchParams({
      geometry: wkt,
      startdate: startDate,
      size: String(pageSize),
      skip: String(skip),
    });
    const page = (await getJson(`https://api.obis.org/v3/checklist?${params}`)) as {
      total: number;
      results: ObisTaxon[];
    };
    taxa.push(...page.results);
    if (page.results.length < pageSize || taxa.length >= page.total) return taxa;
  }
}

export function lineageIds(taxon: ObisTaxon): number[] {
  return Object.entries(taxon)
    .filter(([key, value]) => key.endsWith("id") && key !== "ncbi_id" && typeof value === "number")
    .map(([, value]) => value as number)
    .concat(taxon.taxonID);
}
