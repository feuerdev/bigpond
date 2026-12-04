import type { Danger } from "./danger.ts";
import type { Kind } from "./kinds.ts";
import type { Photo } from "./inat.ts";

export type Localized = { en?: string; de?: string };

export type SpeciesEntry = {
  aphiaId: number;
  inatId: number;
  name: string;
  common: Localized;
  observations: number;
  months: number[];
  observers: number;
  lastSeen?: number;
  inObis: boolean;
  photo?: Photo;
  danger?: Danger;
};

export type RecordedEntry = {
  aphiaId: number;
  inatId?: number;
  name: string;
  common: Localized;
  records: number;
  family: { aphiaId: number; name: string };
  danger: Danger;
  photo?: Photo;
};

export type FamilyEntry = {
  aphiaId: number;
  name: string;
  common: Localized;
  kind: Kind;
  observations: number;
  species: SpeciesEntry[];
};

export type Snapshot = {
  spot: string;
  observations: number;
  marineSpecies: number;
  passesGate: boolean;
  families: FamilyEntry[];
  alsoRecorded: RecordedEntry[];
  obisTaxa: number;
};

export const minimumMarineSpecies = 50;
