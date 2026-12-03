import type { GetJson } from "./http.ts";

const api = "https://www.marinespecies.org/rest";

export type AphiaRecord = {
  AphiaID: number;
  scientificname: string;
  status: string;
  rank: string;
  valid_AphiaID: number | null;
  kingdom: string | null;
  isMarine: number | null;
  match_type?: string;
};

export type Lineage = { id: number; rank: string; name: string }[];

export type WormsTaxon = { aphiaId: number; name: string; isMarine: boolean; lineage: Lineage };

type ClassificationNode = {
  AphiaID: number;
  rank: string;
  scientificname: string;
  child: ClassificationNode | null;
};

export async function matchNames(
  getJson: GetJson,
  names: string[],
): Promise<Map<string, AphiaRecord>> {
  const matches = new Map<string, AphiaRecord>();
  const sorted = [...new Set(names)].sort();
  for (let i = 0; i < sorted.length; i += 50) {
    const batch = sorted.slice(i, i + 50);
    const params = new URLSearchParams(batch.map((name) => ["scientificnames[]", name]));
    params.set("marine_only", "false");
    const body = (await getJson(`${api}/AphiaRecordsByMatchNames?${params}`, {
      cache: true,
    })) as AphiaRecord[][] | null;
    batch.forEach((name, index) => {
      const record = body?.[index]?.find(
        (candidate) => candidate.kingdom === "Animalia" && candidate.match_type === "exact",
      );
      if (record) matches.set(name, record);
    });
  }
  return matches;
}

export async function fetchRecord(getJson: GetJson, aphiaId: number): Promise<AphiaRecord> {
  return (await getJson(`${api}/AphiaRecordByAphiaID/${aphiaId}`, { cache: true })) as AphiaRecord;
}

export async function fetchLineage(getJson: GetJson, aphiaId: number): Promise<Lineage> {
  const lineage: Lineage = [];
  let node = (await getJson(`${api}/AphiaClassificationByAphiaID/${aphiaId}`, {
    cache: true,
  })) as ClassificationNode | null;
  while (node) {
    lineage.push({ id: node.AphiaID, rank: node.rank, name: node.scientificname });
    node = node.child;
  }
  return lineage;
}

export async function resolveTaxon(getJson: GetJson, record: AphiaRecord): Promise<WormsTaxon> {
  const valid =
    record.valid_AphiaID && record.valid_AphiaID !== record.AphiaID
      ? await fetchRecord(getJson, record.valid_AphiaID)
      : record;
  return {
    aphiaId: valid.AphiaID,
    name: valid.scientificname,
    isMarine: valid.isMarine === 1,
    lineage: await fetchLineage(getJson, valid.AphiaID),
  };
}
