import type { FamilyEntry } from "../../pipeline/snapshot.ts";
import type { Spot } from "../../pipeline/spots.ts";
import { countries } from "./countries.ts";
import { familySlugs, snapshotOf } from "./data.ts";
import type { Lang, Localized } from "./i18n.ts";

export const spotPath = (spot: Spot, lang: Lang) => `/${lang}/${spot.slug[lang]}`;
export const spotPaths = (spot: Spot): Localized => ({
  en: spotPath(spot, "en"),
  de: spotPath(spot, "de"),
});

export const countryPath = (code: string, lang: Lang) => `/${lang}/${countries[code]!.slug[lang]}`;
export const countryPaths = (code: string): Localized => ({
  en: countryPath(code, "en"),
  de: countryPath(code, "de"),
});

export const familyPath = (spot: Spot, family: FamilyEntry, lang: Lang) =>
  `${spotPath(spot, lang)}/${familySlugs(snapshotOf(spot), lang).get(family.aphiaId)}`;
export const familyPaths = (spot: Spot, family: FamilyEntry): Localized => ({
  en: familyPath(spot, family, "en"),
  de: familyPath(spot, family, "de"),
});
