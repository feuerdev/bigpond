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
  de: [
    "Jan.",
    "Feb.",
    "März",
    "Apr.",
    "Mai",
    "Juni",
    "Juli",
    "Aug.",
    "Sep.",
    "Okt.",
    "Nov.",
    "Dez.",
  ],
};

const numberFormat = { en: new Intl.NumberFormat("en-GB"), de: new Intl.NumberFormat("de-DE") };
export const formatNumber = (lang: Lang, value: number) => numberFormat[lang].format(value);

export const ui = {
  en: {
    homeTitle: "Big Pond: sea animals at your holiday beach",
    homeDescription:
      "Find out which fish, jellyfish and other sea animals live at popular beaches, and which ones to look at but not touch.",
    homeHeading: "Sea animals by destination",
    homeIntro:
      "See what people have photographed at popular beaches, and the few animals to keep your distance from.",
    spots: "Places",
    openMap: "Find a beach on the map",
    map: "Map",
    languageName: "Deutsch",
    switchLanguage: "Auf Deutsch lesen",
    spotTitle: (inName: string) => `Sea animals ${inName}`,
    spotDescription: (inName: string, species: number) =>
      `${species} species of sea animals have been seen ${inName}. Which are harmless, which to look at but not touch, and which are dangerous.`,
    spotStats: (species: number, photos: string) =>
      `${species} species, from ${photos} photos people shared on iNaturalist.`,
    tier: { green: "Harmless", yellow: "Don't touch", red: "Dangerous" },
    redHeadingCount: (count: number) =>
      `${count} dangerous ${count === 1 ? "animal" : "animals"} recorded here`,
    redIntro:
      "These animals are rare, but they can seriously hurt swimmers. Follow local warnings and lifeguards.",
    noRed: "No dangerous animals recorded here",
    yellowLabel: (count: number) => `Don't touch · ${count} species`,
    yellowIntro:
      "These animals can sting, cut or bite when touched or stepped on. None of them go after people. Just leave them alone and watch your step.",
    mostlySeen: (months: string) => `Mostly seen ${months}`,
    recordedByScientists: "Recorded by scientists, rarely photographed",
    familiesHeading: "What you might see",
    speciesCount: (count: number) => `${count} species`,
    moreFamilies: (count: number) => `Show ${count} more groups`,
    otherSpecies: "Also in this group",
    photoBy: "Photo",
    shortSafety: "Sightings are incomplete. Always follow beach flags and lifeguards.",
    guideNote: "This page is a guide, not a safety service.",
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
    noRedShort: "No dangerous animals recorded",
    yellowCount: (count: number) => `${count} don't touch`,
    mapTitle: "Sea animals near any spot",
    mapDescription:
      "Pick any spot on the coast to see which sea animals people have photographed within 25 km, and which to watch out for.",
    searchPlace: "Search a beach or town",
    myLocation: "My location",
    mapHint: "Tap the sea near a beach, search for a place or use your location.",
    mapLoading: "Looking up sightings…",
    mapError: "That didn't work. Please try again in a moment.",
    mapInsideSpot: "We have a full page for this area:",
    mapNothing: "Nobody has photographed sea animals here yet.",
    mapNoRed: (km: number) => `No dangerous animals recorded within ${km} km`,
    mapNear: (place: string) => `Near ${place}`,
    mapSummary: (species: number, km: number) =>
      `${species} species photographed within ${km} km, from iNaturalist.`,
  },
  de: {
    homeTitle: "Big Pond: Meerestiere am Urlaubsstrand",
    homeDescription:
      "Welche Fische, Quallen und anderen Meerestiere leben an beliebten Stränden, und welche schaut man besser nur an?",
    homeHeading: "Meerestiere nach Reiseziel",
    homeIntro:
      "Sieh, was an beliebten Stränden fotografiert wurde, und von welchen wenigen Tieren du Abstand halten solltest.",
    spots: "Orte",
    openMap: "Strand auf der Karte finden",
    map: "Karte",
    languageName: "English",
    switchLanguage: "Read in English",
    spotTitle: (inName: string) => `Meerestiere ${inName}`,
    spotDescription: (inName: string, species: number) =>
      `${species} Arten von Meerestieren wurden ${inName} gesehen. Welche harmlos sind, welche man nicht anfassen sollte und welche gefährlich sind.`,
    spotStats: (species: number, photos: string) =>
      `${species} Arten, aus ${photos} Fotos, die Menschen auf iNaturalist geteilt haben.`,
    tier: { green: "Harmlos", yellow: "Nicht anfassen", red: "Gefährlich" },
    redHeadingCount: (count: number) =>
      `${count} ${count === 1 ? "gefährliches Tier" : "gefährliche Tiere"} hier nachgewiesen`,
    redIntro:
      "Diese Tiere sind selten, können Schwimmende aber ernsthaft verletzen. Halte dich an Warnungen vor Ort und an die Rettungsschwimmer.",
    noRed: "Keine gefährlichen Tiere nachgewiesen",
    yellowLabel: (count: number) => `Nicht anfassen · ${count} ${count === 1 ? "Art" : "Arten"}`,
    yellowIntro:
      "Diese Tiere können stechen, schneiden oder beißen, wenn man sie berührt oder auf sie tritt. Keines greift Menschen an. Lass sie einfach in Ruhe und achte darauf, wohin du trittst.",
    mostlySeen: (months: string) => `Meist gesehen: ${months}`,
    recordedByScientists: "Von Forschenden nachgewiesen, selten fotografiert",
    familiesHeading: "Was du sehen kannst",
    speciesCount: (count: number) => `${count} ${count === 1 ? "Art" : "Arten"}`,
    moreFamilies: (count: number) => `${count} weitere Gruppen anzeigen`,
    otherSpecies: "Außerdem in dieser Gruppe",
    photoBy: "Foto",
    shortSafety:
      "Die Sichtungen sind unvollständig. Halte dich immer an Strandflaggen und Rettungsschwimmer.",
    guideNote: "Diese Seite ist eine Orientierungshilfe, kein Sicherheitsdienst.",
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
    noRedShort: "Keine gefährlichen Tiere nachgewiesen",
    yellowCount: (count: number) => `${count} nicht anfassen`,
    mapTitle: "Meerestiere an jedem Ort",
    mapDescription:
      "Wähle einen Ort an der Küste und sieh, welche Meerestiere im Umkreis von 25 km fotografiert wurden und worauf man achten sollte.",
    searchPlace: "Strand oder Ort suchen",
    myLocation: "Mein Standort",
    mapHint: "Tippe ins Meer vor einem Strand, suche einen Ort oder nutze deinen Standort.",
    mapLoading: "Sichtungen werden gesucht …",
    mapError: "Das hat nicht geklappt. Bitte versuch es gleich noch einmal.",
    mapInsideSpot: "Für diese Gegend gibt es eine ausführliche Seite:",
    mapNothing: "Hier hat noch niemand Meerestiere fotografiert.",
    mapNoRed: (km: number) => `Keine gefährlichen Tiere im Umkreis von ${km} km nachgewiesen`,
    mapNear: (place: string) => `Bei ${place}`,
    mapSummary: (species: number, km: number) =>
      `${species} Arten im Umkreis von ${km} km fotografiert, von iNaturalist.`,
  },
};
