import { readFile, writeFile } from "node:fs/promises";
import type { GetJson } from "./http.ts";
import { fetchTaxa, type SpeciesCount, type Taxon } from "./inat.ts";
import {
  fetchLineage,
  fetchRecord,
  matchNames,
  type AphiaRecord,
  type Lineage,
  type WormsTaxon,
} from "./worms.ts";

export type SpeciesList = {
  taxa: Record<string, [rank: string, name: string, parent: number | null]>;
  marine: Record<string, number>;
  checked: number[];
  familyNames: Record<string, { en?: string; de?: string }>;
};

export const emptySpeciesList = (): SpeciesList => ({
  taxa: {},
  marine: {},
  checked: [],
  familyNames: {},
});

export async function loadSpeciesList(file: string): Promise<SpeciesList> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as SpeciesList;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptySpeciesList();
    throw error;
  }
}

export async function saveSpeciesList(file: string, list: SpeciesList): Promise<void> {
  const sorted = <T>(record: Record<string, T>) =>
    Object.fromEntries(Object.entries(record).sort(([a], [b]) => Number(a) - Number(b)));
  const json = {
    taxa: sorted(list.taxa),
    marine: sorted(list.marine),
    checked: [...new Set(list.checked)].sort((a, b) => a - b),
    familyNames: sorted(list.familyNames),
  };
  await writeFile(file, `${JSON.stringify(json)}\n`);
}

export function lineageOf(list: SpeciesList, aphiaId: number): Lineage {
  const lineage: Lineage = [];
  for (let id: number | null = aphiaId; id !== null;) {
    const node: SpeciesList["taxa"][string] | undefined = list.taxa[id];
    if (!node) break;
    lineage.unshift({ id, rank: node[0], name: node[1] });
    id = node[2];
  }
  return lineage;
}

export function wormsTaxon(list: SpeciesList, inatId: number): WormsTaxon | undefined {
  const aphiaId = list.marine[inatId];
  if (aphiaId === undefined) return undefined;
  return {
    aphiaId,
    name: list.taxa[aphiaId]![1],
    isMarine: true,
    lineage: lineageOf(list, aphiaId),
  };
}

export function isKnown(list: SpeciesList, inatId: number, checked: Set<number>): boolean {
  return list.marine[inatId] !== undefined || checked.has(inatId);
}

async function marineRecord(
  getJson: GetJson,
  record: AphiaRecord,
): Promise<AphiaRecord | undefined> {
  if (record.isMarine === 0 && record.valid_AphiaID === record.AphiaID) return undefined;
  const valid =
    record.valid_AphiaID && record.valid_AphiaID !== record.AphiaID
      ? await fetchRecord(getJson, record.valid_AphiaID)
      : record;
  return valid.isMarine === 1 ? valid : undefined;
}

function addLineage(list: SpeciesList, lineage: Lineage) {
  lineage.forEach((node, i) => {
    list.taxa[node.id] = [node.rank, node.name, i === 0 ? null : lineage[i - 1]!.id];
  });
}

export async function topUp(
  getJson: GetJson,
  list: SpeciesList,
  species: SpeciesCount[],
): Promise<number> {
  const checked = new Set(list.checked);
  const unknown = species.filter((s) => s.rank === "species" && !isKnown(list, s.id, checked));
  const records = await matchNames(
    getJson,
    unknown.map((s) => s.name),
  );
  const newFamilies = new Map<number, number>();
  let added = 0;
  for (const s of unknown) {
    const record = records.get(s.name);
    const valid = record && (await marineRecord(getJson, record));
    if (!valid) {
      list.checked.push(s.id);
      continue;
    }
    const parent = valid.parentNameUsageID
      ? await fetchLineage(getJson, valid.parentNameUsageID)
      : [];
    addLineage(list, [
      ...parent,
      { id: valid.AphiaID, rank: valid.rank, name: valid.scientificname },
    ]);
    list.marine[s.id] = valid.AphiaID;
    added++;
    const family = parent.find((node) => node.rank === "Family");
    if (family && !list.familyNames[family.id]?.en && !newFamilies.has(family.id)) {
      newFamilies.set(family.id, s.id);
    }
  }
  await nameFamilies(getJson, list, newFamilies);
  return added;
}

async function nameFamilies(getJson: GetJson, list: SpeciesList, families: Map<number, number>) {
  const ids = [...families.values()];
  const en = await fetchTaxa(getJson, ids, "en");
  const de = await fetchTaxa(getJson, ids, "de");
  for (const [familyId, inatId] of families) {
    const name = list.taxa[familyId]![1];
    const common = (taxon?: Taxon) =>
      taxon?.ancestors?.find((a) => a.rank === "family" && a.name === name)?.preferred_common_name;
    list.familyNames[familyId] = { en: common(en.get(inatId)), de: common(de.get(inatId)) };
  }
}

export async function nameMissingFamilies(getJson: GetJson, list: SpeciesList): Promise<number> {
  const speciesByFamily = new Map<number, number[]>();
  for (const [inatId, aphiaId] of Object.entries(list.marine)) {
    const family = lineageOf(list, aphiaId).find((node) => node.rank === "Family");
    if (!family || list.familyNames[family.id]?.en) continue;
    const species = speciesByFamily.get(family.id) ?? [];
    if (species.length < 3) species.push(Number(inatId));
    speciesByFamily.set(family.id, species);
  }
  const ids = [...speciesByFamily.values()].flat();
  const en = await fetchTaxa(getJson, ids, "en");
  const de = await fetchTaxa(getJson, ids, "de");
  let named = 0;
  for (const [familyId, species] of speciesByFamily) {
    const name = list.taxa[familyId]![1];
    const common = (taxa: Map<number, Taxon>) =>
      species
        .map(
          (id) =>
            taxa.get(id)?.ancestors?.find((a) => a.rank === "family" && a.name === name)
              ?.preferred_common_name,
        )
        .find(Boolean);
    list.familyNames[familyId] = {
      en: common(en),
      de: common(de) ?? list.familyNames[familyId]?.de,
    };
    if (list.familyNames[familyId].en) named++;
  }
  return named;
}
