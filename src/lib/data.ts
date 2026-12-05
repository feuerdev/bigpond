import type { DangerEntry, Tier } from "../../pipeline/danger.ts";
import type { Photo } from "../../pipeline/inat.ts";
import type {
  FamilyEntry,
  Localized as SnapshotLocalized,
  RecordedEntry,
  Snapshot,
  SpeciesEntry,
} from "../../pipeline/snapshot.ts";
import type { Spot } from "../../pipeline/spots.ts";
import dangerJson from "../../content/danger.json" with { type: "json" };
import familyJson from "../../content/families.json" with { type: "json" };
import photoJson from "../../content/photos.json" with { type: "json" };
import excludedJson from "../../content/excluded.json" with { type: "json" };
import { countries, type Country } from "./countries.ts";
import type { Lang } from "./i18n.ts";
import { monthlyEffort } from "./seasons.ts";
import { slugify } from "./slug.ts";

const spotFiles = import.meta.glob<Spot>("../../spots/*.json", { eager: true, import: "default" });
const observationPhotos: Record<string, Photo | null> =
  Object.values(
    import.meta.glob<Record<string, Photo | null>>("../../data/observation-photos.json", {
      eager: true,
      import: "default",
    }),
  )[0] ?? {};
const snapshotFiles = import.meta.glob<Snapshot>("../../data/snapshots/*.json", {
  eager: true,
  import: "default",
});

const dangerList = dangerJson as DangerEntry[];
const familyNames = familyJson as Record<string, SnapshotLocalized>;
const chosenPhotos = photoJson as Record<string, Photo>;
const introFiles = import.meta.glob<string>("../../content/intros/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});
export type Exclusion = {
  spot: string;
  aphiaId: number;
  name: string;
  observations: number;
  reason: string;
  link: string;
};
export const exclusions = excludedJson as Exclusion[];

const snapshots = new Map(
  Object.values(snapshotFiles).map((s) => [s.spot, withoutExclusions(s)] as const),
);

function withoutExclusions(snapshot: Snapshot): Snapshot {
  const excluded = new Set(
    exclusions.filter((e) => e.spot === snapshot.spot).map((e) => e.aphiaId),
  );
  const families = snapshot.families.flatMap((family) => {
    const species = family.species.filter((s) => !excluded.has(s.aphiaId));
    if (species.length === family.species.length) return [family];
    if (species.length === 0) return [];
    const observations = species.reduce((sum, s) => sum + s.observations, 0);
    return [{ ...family, species, observations }];
  });
  const alsoRecorded = snapshot.alsoRecorded.filter((r) => !excluded.has(r.aphiaId));
  const species = families.flatMap((family) => family.species);
  return {
    ...snapshot,
    families,
    alsoRecorded,
    marineSpecies:
      snapshot.marineSpecies -
      (snapshot.families.flatMap((f) => f.species).length - species.length),
    observations: families.reduce((sum, family) => sum + family.observations, 0),
  };
}

export const spots: Spot[] = Object.values(spotFiles)
  .filter((spot) => snapshots.get(spot.id)?.passesGate)
  .sort((a, b) => a.name.en.localeCompare(b.name.en));

export function snapshotOf(spot: Spot): Snapshot {
  return snapshots.get(spot.id)!;
}

export function countryOf(spot: Spot): Country {
  const country = countries[spot.country];
  if (!country) throw new Error(`Unknown country ${spot.country} for spot ${spot.id}`);
  return country;
}

export const countryCodes = [...new Set(spots.map((spot) => spot.country))];
export const hubCodes = countryCodes.filter(
  (code) => spots.filter((spot) => spot.country === code).length >= 2,
);

export function dangerEntry(aphiaId: number): DangerEntry {
  const entry = dangerList.find((candidate) => candidate.aphiaId === aphiaId);
  if (!entry) throw new Error(`No danger entry ${aphiaId}`);
  return entry;
}

export function introOf(spot: Spot, lang: Lang): string | undefined {
  return introFiles[`../../content/intros/${spot.id}.${lang}.md`]?.trim();
}

export function familyName(family: FamilyEntry, lang: Lang): string {
  return commonName({ ...family.common, ...familyNames[family.name] }, lang, family.name);
}

export function commonName(names: SnapshotLocalized, lang: Lang, fallback: string): string {
  const name = lang === "en" ? names.en : names[lang];
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : fallback;
}

export type FlaggedAnimal = {
  aphiaId: number;
  familyId: number;
  name: string;
  common: SnapshotLocalized;
  tier: Tier;
  entry: DangerEntry;
  months?: number[];
  observations?: number;
  records?: number;
  photo?: SpeciesEntry["photo"];
  recordedOnly: boolean;
  rare: boolean;
  lastSeen?: number;
};

export function flaggedAnimals(snapshot: Snapshot): FlaggedAnimal[] {
  const seen: FlaggedAnimal[] = snapshot.families.flatMap((family) =>
    family.species.flatMap((species) =>
      species.danger
        ? [
            {
              aphiaId: species.aphiaId,
              familyId: family.aphiaId,
              name: species.name,
              common: species.common,
              tier: species.danger.tier,
              entry: dangerEntry(species.danger.entry),
              months: species.months,
              observations: species.observations,
              photo: speciesPhoto(species),
              recordedOnly: false,
              rare: species.danger.tier === "red" && isOneOff(species),
              lastSeen: species.lastSeen,
            },
          ]
        : [],
    ),
  );
  const recorded = snapshot.alsoRecorded.map((r: RecordedEntry): FlaggedAnimal => ({
    aphiaId: r.aphiaId,
    familyId: r.family.aphiaId,
    name: r.name,
    common: r.common,
    tier: r.danger.tier,
    entry: dangerEntry(r.danger.entry),
    records: r.records,
    photo: chosenPhotos[r.aphiaId] ?? r.photo,
    recordedOnly: true,
    rare: false,
  }));
  return [...seen, ...recorded];
}

function isOneOff(species: SpeciesEntry): boolean {
  return species.observers < 2 && !species.inObis;
}

const slugCache = new Map<string, Map<number, string>>();

export function familySlugs(snapshot: Snapshot, lang: Lang): Map<number, string> {
  const key = `${snapshot.spot}:${lang}`;
  const cached = slugCache.get(key);
  if (cached) return cached;
  const slugs = new Map<number, string>();
  const used = new Set<string>();
  for (const family of snapshot.families) {
    const base = slugify(familyName(family, lang)) || slugify(family.name);
    const slug = used.has(base) ? `${base}-${slugify(family.name)}` : base;
    used.add(slug);
    slugs.set(family.aphiaId, slug);
  }
  slugCache.set(key, slugs);
  return slugs;
}

export function speciesPhoto(species: SpeciesEntry): Photo | undefined {
  return (
    chosenPhotos[species.aphiaId] ?? species.photo ?? observationPhotos[species.inatId] ?? undefined
  );
}

export function familyPhoto(family: FamilyEntry): Photo | undefined {
  for (const species of family.species) {
    const photo = speciesPhoto(species);
    if (photo) return photo;
  }
  return undefined;
}

const effortCache = new Map<string, number[]>();

export function spotEffort(snapshot: Snapshot): number[] {
  const cached = effortCache.get(snapshot.spot);
  if (cached) return cached;
  const effort = monthlyEffort(snapshot.families.flatMap((f) => f.species.map((s) => s.months)));
  effortCache.set(snapshot.spot, effort);
  return effort;
}

export type TierRow = { family?: FamilyEntry; risky: FlaggedAnimal[]; alsoYellow: FlaggedAnimal[] };
export type TierSections = Record<Tier | "green", TierRow[]>;

export function tierSections(snapshot: Snapshot): TierSections {
  const flagged = flaggedAnimals(snapshot).filter((a) => !a.rare);
  const sections: TierSections = { red: [], yellow: [], green: [] };
  for (const family of snapshot.families) {
    const animals = flagged.filter((a) => a.familyId === family.aphiaId);
    const red = animals.filter((a) => a.tier === "red");
    const yellow = animals.filter((a) => a.tier === "yellow");
    if (red.length > 0) sections.red.push({ family, risky: red, alsoYellow: yellow });
    else if (yellow.length > 0) sections.yellow.push({ family, risky: yellow, alsoYellow: [] });
    else sections.green.push({ family, risky: [], alsoYellow: [] });
  }
  const families = new Set(snapshot.families.map((f) => f.aphiaId));
  for (const animal of flagged.filter((a) => a.recordedOnly && !families.has(a.familyId))) {
    sections[animal.tier].push({ risky: [animal], alsoYellow: [] });
  }
  return sections;
}
