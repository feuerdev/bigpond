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
  pt: {
    name: { en: "Portugal", de: "Portugal" },
    inName: { en: "in Portugal", de: "in Portugal" },
    slug: { en: "portugal", de: "portugal" },
  },
  tr: {
    name: { en: "Turkey", de: "Türkei" },
    inName: { en: "in Turkey", de: "in der Türkei" },
    slug: { en: "turkey", de: "tuerkei" },
  },
  it: {
    name: { en: "Italy", de: "Italien" },
    inName: { en: "in Italy", de: "in Italien" },
    slug: { en: "italy", de: "italien" },
  },
  hr: {
    name: { en: "Croatia", de: "Kroatien" },
    inName: { en: "in Croatia", de: "in Kroatien" },
    slug: { en: "croatia", de: "kroatien" },
  },
  fr: {
    name: { en: "France", de: "Frankreich" },
    inName: { en: "in France", de: "in Frankreich" },
    slug: { en: "france", de: "frankreich" },
  },
  cy: {
    name: { en: "Cyprus", de: "Zypern" },
    inName: { en: "in Cyprus", de: "auf Zypern" },
    slug: { en: "cyprus", de: "zypern" },
  },
  mt: {
    name: { en: "Malta", de: "Malta" },
    inName: { en: "in Malta", de: "auf Malta" },
    slug: { en: "malta", de: "malta" },
  },
  mx: {
    name: { en: "Mexico", de: "Mexiko" },
    inName: { en: "in Mexico", de: "in Mexiko" },
    slug: { en: "mexico", de: "mexiko" },
  },
  do: {
    name: { en: "Dominican Republic", de: "Dominikanische Republik" },
    inName: { en: "in the Dominican Republic", de: "in der Dominikanischen Republik" },
    slug: { en: "dominican-republic", de: "dominikanische-republik" },
  },
  id: {
    name: { en: "Indonesia", de: "Indonesien" },
    inName: { en: "in Indonesia", de: "in Indonesien" },
    slug: { en: "indonesia", de: "indonesien" },
  },
  th: {
    name: { en: "Thailand", de: "Thailand" },
    inName: { en: "in Thailand", de: "in Thailand" },
    slug: { en: "thailand", de: "thailand" },
  },
  mv: {
    name: { en: "Maldives", de: "Malediven" },
    inName: { en: "in the Maldives", de: "auf den Malediven" },
    slug: { en: "maldives", de: "malediven" },
  },
};
