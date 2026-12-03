import { dangerFor, type DangerEntry } from "./danger.ts";
import { openPhoto, type Taxon } from "./inat.ts";
import { lineageIds, type ObisTaxon } from "./obis.ts";
import {
  minimumMarineSpecies,
  type FamilyEntry,
  type RecordedEntry,
  type Snapshot,
  type SpeciesEntry,
} from "./snapshot.ts";
import type { WormsTaxon } from "./worms.ts";

export type SpeciesObservation = { inatId: number; name: string; observedOn: string | null };

export type DeriveInput = {
  spot: string;
  observations: SpeciesObservation[];
  worms: Map<string, WormsTaxon>;
  taxa: { en: Map<number, Taxon>; de: Map<number, Taxon> };
  obisTaxa: ObisTaxon[];
  obisInat: { en: Map<string, Taxon>; de: Map<string, Taxon> };
  dangerList: DangerEntry[];
};

const byObservationsThenName = <T extends { observations: number; name: string }>(a: T, b: T) =>
  b.observations - a.observations || a.name.localeCompare(b.name);

function familyCommonName(taxon: Taxon | undefined, familyName: string): string | undefined {
  return taxon?.ancestors?.find((a) => a.rank === "family" && a.name === familyName)
    ?.preferred_common_name;
}

export function dangerousObisOnly(
  obisTaxa: ObisTaxon[],
  seenAphiaIds: Set<number>,
  dangerList: DangerEntry[],
): ObisTaxon[] {
  return obisTaxa.filter(
    (taxon) =>
      taxon.taxonRank === "Species" &&
      taxon.familyid !== undefined &&
      !seenAphiaIds.has(taxon.acceptedNameUsageID ?? taxon.taxonID) &&
      dangerFor(lineageIds(taxon), dangerList) !== undefined,
  );
}

const tierOrder = { red: 0, yellow: 1 };

export function derive({
  spot,
  observations,
  worms,
  taxa,
  obisTaxa,
  obisInat,
  dangerList,
}: DeriveInput): Snapshot {
  const species = new Map<number, SpeciesEntry & { family: { id: number; name: string } }>();

  for (const observation of observations) {
    const taxon = worms.get(observation.name);
    const family = taxon?.lineage.find((node) => node.rank === "Family");
    if (!taxon?.isMarine || !family) continue;
    let entry = species.get(taxon.aphiaId);
    if (!entry) {
      const en = taxa.en.get(observation.inatId);
      entry = {
        aphiaId: taxon.aphiaId,
        inatId: observation.inatId,
        name: taxon.name,
        common: {
          en: en?.preferred_common_name,
          de: taxa.de.get(observation.inatId)?.preferred_common_name,
        },
        observations: 0,
        months: Array<number>(12).fill(0),
        photo: openPhoto(en?.taxon_photos),
        danger: dangerFor(
          taxon.lineage.map((node) => node.id),
          dangerList,
        ),
        family: { id: family.id, name: family.name },
      };
      species.set(taxon.aphiaId, entry);
    }
    entry.observations++;
    const month = Number(observation.observedOn?.slice(5, 7));
    if (month >= 1 && month <= 12) entry.months[month - 1]!++;
  }

  const families = new Map<number, FamilyEntry>();
  for (const { family, ...entry } of species.values()) {
    let group = families.get(family.id);
    if (!group) {
      group = {
        aphiaId: family.id,
        name: family.name,
        common: {
          en: familyCommonName(taxa.en.get(entry.inatId), family.name),
          de: familyCommonName(taxa.de.get(entry.inatId), family.name),
        },
        observations: 0,
        species: [],
      };
      families.set(family.id, group);
    }
    group.observations += entry.observations;
    group.species.push(entry);
  }

  const sortedFamilies = [...families.values()].sort(byObservationsThenName);
  for (const family of sortedFamilies) family.species.sort(byObservationsThenName);

  const alsoRecorded = dangerousObisOnly(obisTaxa, new Set(species.keys()), dangerList)
    .map((taxon): RecordedEntry => {
      const en = obisInat.en.get(taxon.scientificName);
      return {
        aphiaId: taxon.taxonID,
        inatId: en?.id,
        name: taxon.scientificName,
        common: {
          en: en?.preferred_common_name,
          de: obisInat.de.get(taxon.scientificName)?.preferred_common_name,
        },
        records: taxon.records,
        family: { aphiaId: taxon.familyid!, name: taxon.family ?? "" },
        danger: dangerFor(lineageIds(taxon), dangerList)!,
        photo: openPhoto(en?.taxon_photos),
      };
    })
    .sort(
      (a, b) =>
        tierOrder[a.danger.tier] - tierOrder[b.danger.tier] ||
        b.records - a.records ||
        a.name.localeCompare(b.name),
    );

  return {
    spot,
    observations: sortedFamilies.reduce((sum, family) => sum + family.observations, 0),
    marineSpecies: species.size,
    passesGate: species.size >= minimumMarineSpecies,
    families: sortedFamilies,
    alsoRecorded,
    obisTaxa: obisTaxa.length,
  };
}

export function speciesName(name: string, rank: string): string | undefined {
  if (rank === "species") return name;
  if (["subspecies", "variety", "form"].includes(rank))
    return name.split(" ").slice(0, 2).join(" ");
  return undefined;
}
