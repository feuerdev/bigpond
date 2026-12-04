import { dangerFor, type Danger, type DangerEntry } from "./danger.ts";
import { openPhoto, type Taxon } from "./inat.ts";
import { kindOf, type Kind } from "./kinds.ts";
import { lineageIds, type ObisTaxon } from "./obis.ts";
import {
  minimumMarineSpecies,
  type FamilyEntry,
  type RecordedEntry,
  type Snapshot,
  type SpeciesEntry,
} from "./snapshot.ts";
import type { WormsTaxon } from "./worms.ts";

export type SpeciesObservation = {
  inatId: number;
  name: string;
  observedOn: string | null;
  userId: number | null;
};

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

export type ObisAddition = { taxon: ObisTaxon; aphiaId: number; name: string; danger: Danger };

function acceptedLineage(taxon: ObisTaxon): number[] {
  return [...lineageIds(taxon), taxon.acceptedNameUsageID ?? taxon.taxonID];
}

export function photographedCoverage(
  observations: SpeciesObservation[],
  worms: Map<string, WormsTaxon>,
  dangerList: DangerEntry[],
) {
  const taxa = observations.flatMap((o) => {
    const taxon = worms.get(o.name);
    return taxon?.isMarine ? [taxon] : [];
  });
  return {
    aphiaIds: new Set(taxa.map((t) => t.aphiaId)),
    entries: new Set(
      taxa.flatMap(
        (t) =>
          dangerFor(
            t.lineage.map((node) => node.id),
            dangerList,
          )?.entry ?? [],
      ),
    ),
  };
}

export function obisAdditions(
  obisTaxa: ObisTaxon[],
  covered: { aphiaIds: Set<number>; entries: Set<number> },
  dangerList: DangerEntry[],
): ObisAddition[] {
  const additions = new Map<number, ObisAddition>();
  for (const taxon of obisTaxa) {
    if (taxon.taxonRank !== "Species" || taxon.familyid === undefined) continue;
    const aphiaId = taxon.acceptedNameUsageID ?? taxon.taxonID;
    const danger = dangerFor(acceptedLineage(taxon), dangerList);
    if (!danger || covered.aphiaIds.has(aphiaId) || covered.entries.has(danger.entry)) continue;
    const name = taxon.acceptedNameUsage ?? taxon.scientificName;
    const existing = additions.get(aphiaId);
    if (existing)
      existing.taxon = { ...existing.taxon, records: existing.taxon.records + taxon.records };
    else additions.set(aphiaId, { taxon, aphiaId, name, danger });
  }
  return [...additions.values()];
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
  const species = new Map<
    number,
    SpeciesEntry & { family: { id: number; name: string; kind: Kind } }
  >();
  const observers = new Map<number, Set<number>>();
  const inObis = new Set(obisTaxa.map((t) => t.acceptedNameUsageID ?? t.taxonID));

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
        observers: 0,
        inObis: inObis.has(taxon.aphiaId),
        photo: openPhoto(en?.taxon_photos),
        danger: dangerFor(
          taxon.lineage.map((node) => node.id),
          dangerList,
        ),
        family: { id: family.id, name: family.name, kind: kindOf(taxon.lineage) },
      };
      species.set(taxon.aphiaId, entry);
    }
    entry.observations++;
    const month = Number(observation.observedOn?.slice(5, 7));
    if (month >= 1 && month <= 12) entry.months[month - 1]!++;
    const year = Number(observation.observedOn?.slice(0, 4));
    if (year > (entry.lastSeen ?? 0)) entry.lastSeen = year;
    if (observation.userId !== null) {
      const seenBy = observers.get(taxon.aphiaId) ?? new Set<number>();
      seenBy.add(observation.userId);
      observers.set(taxon.aphiaId, seenBy);
      entry.observers = seenBy.size;
    }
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
        kind: family.kind,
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

  const covered = photographedCoverage(observations, worms, dangerList);
  const alsoRecorded = obisAdditions(obisTaxa, covered, dangerList)
    .map(({ taxon, aphiaId, name, danger }): RecordedEntry => {
      const en = obisInat.en.get(name);
      return {
        aphiaId,
        inatId: en?.id,
        name,
        common: {
          en: en?.preferred_common_name,
          de: obisInat.de.get(name)?.preferred_common_name,
        },
        records: taxon.records,
        family: { aphiaId: taxon.familyid!, name: taxon.family ?? "" },
        danger,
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
