import type { Spot } from "../../pipeline/spots.ts";
import { countries } from "./countries.ts";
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
