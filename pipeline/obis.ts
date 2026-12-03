import type { GetJson } from "./http.ts";

export type ObisTaxon = {
  taxonID: number;
  acceptedNameUsageID?: number;
  acceptedNameUsage?: string;
  scientificName: string;
  family?: string;
  familyid?: number;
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
    if (skip + pageSize >= page.total) return taxa;
  }
}

const ranksFromRoot = [
  "kingdom",
  "phylum",
  "subphylum",
  "infraphylum",
  "superclass",
  "class",
  "subclass",
  "infraclass",
  "superorder",
  "order",
  "suborder",
  "infraorder",
  "superfamily",
  "family",
  "subfamily",
  "tribe",
  "genus",
  "subgenus",
  "species",
];

export function lineageIds(taxon: ObisTaxon): number[] {
  return ranksFromRoot
    .map((rank) => taxon[`${rank}id`])
    .filter((id): id is number => typeof id === "number")
    .concat(taxon.taxonID);
}
