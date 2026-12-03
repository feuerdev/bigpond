import type { Localized } from "./i18n.ts";

export type Country = { name: Localized; inName: Localized; slug: Localized };

export const countries: Record<string, Country> = {
  es: {
    name: { en: "Spain", de: "Spanien" },
    inName: { en: "in Spain", de: "in Spanien" },
    slug: { en: "spain", de: "spanien" },
  },
  gr: {
    name: { en: "Greece", de: "Griechenland" },
    inName: { en: "in Greece", de: "in Griechenland" },
    slug: { en: "greece", de: "griechenland" },
  },
  eg: {
    name: { en: "Egypt", de: "Ägypten" },
    inName: { en: "in Egypt", de: "in Ägypten" },
    slug: { en: "egypt", de: "aegypten" },
  },
};
