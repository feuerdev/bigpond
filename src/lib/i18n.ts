export const languages = ["en", "de"] as const;
export type Lang = (typeof languages)[number];
export type Localized<T = string> = Record<Lang, T>;

export const pages = {
  home: { en: "/en", de: "/de" },
  map: { en: "/en/map", de: "/de/karte" },
  about: { en: "/en/about", de: "/de/ueber" },
  disclaimer: { en: "/en/disclaimer", de: "/de/haftungsausschluss" },
  privacy: { en: "/en/privacy", de: "/de/datenschutz" },
} satisfies Record<string, Localized>;

export const imprintUrl = "https://feuer.dev/impressum.html";
export const reportAddress = "bigpond@feuer.dev";

export const monthNames: Localized<string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  de: ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."],
};

const numberFormat = { en: new Intl.NumberFormat("en-GB"), de: new Intl.NumberFormat("de-DE") };
export const formatNumber = (lang: Lang, value: number) => numberFormat[lang].format(value);

export const ui = {
  en: {
    tagline: "What lives in the water, and what to watch out for",
    homeTitle: "Big Pond: sea animals at your holiday beach",
    homeDescription:
      "Find out which fish, jellyfish and other sea animals live at popular beaches, and which ones to look at but not touch.",
    homeIntro:
      "Pick a place to see the sea animals people have photographed there, and the few you should keep your distance from.",
    spots: "Places",
    openMap: "Pick any spot on the map",
    map: "Map",
    languageName: "Deutsch",
    switchLanguage: "Auf Deutsch lesen",
    spotTitle: (inName: string) => `Sea animals ${inName}`,
    spotDescription: (inName: string, species: number) =>
      `${species} kinds of sea animals have been seen ${inName}. Which are harmless, which to look at but not touch, and which are dangerous.`,
    spotStats: (species: number, photos: string) =>
      `${species} kinds of sea animals, from ${photos} photos people shared on iNaturalist.`,
    tier: { green: "Harmless", yellow: "Don't touch", red: "Dangerous" },
    redHeading: "Dangerous animals recorded here",
    redIntro:
      "These animals are rare, but they can seriously hurt swimmers. Follow local warnings and lifeguards.",
    noRed: "No dangerous animals have been recorded here.",
    yellowSummary: (count: number) =>
      `Look, don't touch: ${count} kinds of animals here can sting, cut or bite when touched or stepped on.`,
    yellowIntro: "None of them go after people. Just leave them alone and watch your step.",
    mostlySeen: (months: string) => `Mostly seen ${months}`,
    recordedByScientists: "Recorded by scientists, rarely photographed",
    familiesHeading: "What you might see",
    familyCount: (count: number) => `${count} kinds`,
    seenTimes: (count: string) => `Photographed ${count} times`,
    moreFamilies: (count: number) => `Show ${count} more groups`,
    otherSpecies: "Also in this group",
    photoBy: "Photo",
    safetyNote:
      "This page is a guide, not a safety service. Sightings come from the public and are incomplete. Always follow local warnings, beach flags and lifeguards.",
    readDisclaimer: "Read the disclaimer",
    reportError: "Spotted a mistake?",
    reportErrorLink: "Tell us",
    dataCredit: "Sightings from iNaturalist, survey records from OBIS, names from WoRMS.",
    about: "About",
    disclaimer: "Disclaimer",
    privacy: "Privacy",
    imprint: "Imprint",
    home: "Home",
    country: "Country",
    hubTitle: (inCountry: string) => `Sea animals ${inCountry}`,
    hubDescription: (inCountry: string) =>
      `Places ${inCountry} with the sea animals people have seen there, and which ones to watch out for.`,
    redCount: (count: number) => `${count} dangerous`,
    yellowCount: (count: number) => `${count} don't touch`,
  },
  de: {
    tagline: "Was im Wasser lebt und worauf man achten sollte",
    homeTitle: "Big Pond: Meerestiere am Urlaubsstrand",
    homeDescription:
      "Welche Fische, Quallen und anderen Meerestiere leben an beliebten Stränden, und welche schaut man besser nur an?",
    homeIntro:
      "Wähle einen Ort und sieh, welche Meerestiere dort fotografiert wurden und von welchen wenigen du Abstand halten solltest.",
    spots: "Orte",
    openMap: "Beliebigen Ort auf der Karte wählen",
    map: "Karte",
    languageName: "English",
    switchLanguage: "Read in English",
    spotTitle: (inName: string) => `Meerestiere ${inName}`,
    spotDescription: (inName: string, species: number) =>
      `${species} Arten von Meerestieren wurden ${inName} gesehen. Welche harmlos sind, welche man nicht anfassen sollte und welche gefährlich sind.`,
    spotStats: (species: number, photos: string) =>
      `${species} Arten von Meerestieren, aus ${photos} Fotos, die Menschen auf iNaturalist geteilt haben.`,
    tier: { green: "Harmlos", yellow: "Nicht anfassen", red: "Gefährlich" },
    redHeading: "Gefährliche Tiere, die hier nachgewiesen wurden",
    redIntro:
      "Diese Tiere sind selten, können Schwimmende aber ernsthaft verletzen. Halte dich an Warnungen vor Ort und an die Rettungsschwimmer.",
    noRed: "Hier wurden keine gefährlichen Tiere nachgewiesen.",
    yellowSummary: (count: number) =>
      `Anschauen, nicht anfassen: ${count} Arten können hier stechen, schneiden oder beißen, wenn man sie berührt oder auf sie tritt.`,
    yellowIntro: "Keines dieser Tiere greift Menschen an. Lass sie einfach in Ruhe und achte darauf, wohin du trittst.",
    mostlySeen: (months: string) => `Meist gesehen: ${months}`,
    recordedByScientists: "Von Forschenden nachgewiesen, selten fotografiert",
    familiesHeading: "Was du sehen kannst",
    familyCount: (count: number) => `${count} Arten`,
    seenTimes: (count: string) => `${count}-mal fotografiert`,
    moreFamilies: (count: number) => `${count} weitere Gruppen anzeigen`,
    otherSpecies: "Außerdem in dieser Gruppe",
    photoBy: "Foto",
    safetyNote:
      "Diese Seite ist eine Orientierungshilfe, kein Sicherheitsdienst. Die Sichtungen stammen von Freiwilligen und sind unvollständig. Halte dich immer an Warnungen vor Ort, Strandflaggen und Rettungsschwimmer.",
    readDisclaimer: "Zum Haftungsausschluss",
    reportError: "Fehler entdeckt?",
    reportErrorLink: "Sag uns Bescheid",
    dataCredit: "Sichtungen von iNaturalist, Erfassungen von OBIS, Namen aus WoRMS.",
    about: "Über Big Pond",
    disclaimer: "Haftungsausschluss",
    privacy: "Datenschutz",
    imprint: "Impressum",
    home: "Start",
    country: "Land",
    hubTitle: (inCountry: string) => `Meerestiere ${inCountry}`,
    hubDescription: (inCountry: string) =>
      `Orte ${inCountry} mit den Meerestieren, die dort gesehen wurden, und worauf man achten sollte.`,
    redCount: (count: number) => `${count} gefährlich`,
    yellowCount: (count: number) => `${count} nicht anfassen`,
  },
};
