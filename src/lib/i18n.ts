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
      "Find out which fish, jellyfish and other sea animals live at popular beaches, and which ones to admire from a distance.",
    homeHeading: "Who lives in the water at your beach?",
    spots: "Places",
    map: "Map",
    languageName: "Deutsch",
    switchLanguage: "Auf Deutsch lesen",
    spotTitle: (inName: string) => `Sea animals ${inName}`,
    spotDescription: (inName: string, species: number) =>
      `${species} species of sea animals have been seen ${inName}. Which are harmless, which to keep your distance from, and which are dangerous.`,
    tier: { green: "Harmless", yellow: "Keep your distance", red: "Dangerous" },
    tierHeading: {
      red: "Dangerous, consult with local experts",
      yellow: "Safe, but keep your distance",
      green: "Harmless and wholesome",
    },
    riskySpecies: (count: number) => `${count} species`,
    spotHeading: (inName: string) => `Who lives in the water ${inName}?`,
    mostlySeen: (months: string) => `Mostly seen ${months}`,
    recordedByScientists: "Recorded by scientists, rarely photographed",
    rareRecords: "Rare records",
    rareRecord: (count: number, year?: number) =>
      count === 1
        ? `seen once${year ? ` in ${year}` : ""}`
        : `seen ${count} times by one person${year ? `, last in ${year}` : ""}`,
    speciesCount: (count: number) => `${count} species`,
    moreFamilies: (count: number) => `Show ${count} more groups`,
    sightingsCount: (count: string) => `${count} sightings`,
    familyHeading: (name: string, inName: string) => `${name} ${inName}`,
    familyDescription: (name: string, inName: string, species: number) =>
      `${name} ${inName}: ${species} species people have photographed, and which ones to leave alone.`,
    familySpecies: "Species in this group",
    backToSpot: (inName: string) => `All sea animals ${inName}`,
    enlarge: "Show photo bigger",
    close: "Close",
    previous: "Previous photo",
    next: "Next photo",
    photoCredits: (count: number) => `Photo credits (${count})`,
    otherSpecies: "Also in this group",
    photoBy: "Photo",
    shortSafety: "Always listen to beach flags and lifeguards.",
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
    searchPlace: "Beach or town",
    myLocation: "My location",
    search: "Search",
    sheetHandle: {
      peek: "Drawer is small. Open it halfway",
      half: "Drawer is half open. Open it fully",
      full: "Drawer is fully open. Make it small",
    },
    searching: (place: string) => `Looking for sea animals near ${place}…`,
    thisSpot: "this spot",
    findingFamilies: "Finding the families…",
    notChecked: "Some animals couldn't be checked.",
    retry: "Try again",
    noPlace: "We couldn't find that place.",
    back: "Back",
    mapHint: "Tap the map or search above.",
    mapError: "That didn't work. Please try again in a moment.",
    mapNothing: "Nobody has photographed sea animals here yet.",
    mapNear: (place: string) => `Near ${place}`,
  },
  de: {
    homeTitle: "Big Pond: Meerestiere am Urlaubsstrand",
    homeDescription:
      "Welche Fische, Quallen und anderen Meerestiere leben an beliebten Stränden, und von welchen hält man besser Abstand?",
    homeHeading: "Wer lebt im Wasser an deinem Strand?",
    spots: "Orte",
    map: "Karte",
    languageName: "English",
    switchLanguage: "Read in English",
    spotTitle: (inName: string) => `Meerestiere ${inName}`,
    spotDescription: (inName: string, species: number) =>
      `${species} Arten von Meerestieren wurden ${inName} gesehen. Welche harmlos sind, von welchen man Abstand halten sollte und welche gefährlich sind.`,
    tier: { green: "Harmlos", yellow: "Abstand halten", red: "Gefährlich" },
    tierHeading: {
      red: "Gefährlich, frag Fachleute vor Ort",
      yellow: "Ungefährlich, aber Abstand halten",
      green: "Harmlos und friedlich",
    },
    riskySpecies: (count: number) => `${count} Arten`,
    spotHeading: (inName: string) => `Wer lebt im Wasser ${inName}?`,
    mostlySeen: (months: string) => `Meist gesehen: ${months}`,
    recordedByScientists: "Von Forschenden nachgewiesen, selten fotografiert",
    rareRecords: "Seltene Funde",
    rareRecord: (count: number, year?: number) =>
      count === 1
        ? `einmal gesehen${year ? `, ${year}` : ""}`
        : `${count}-mal von einer Person gesehen${year ? `, zuletzt ${year}` : ""}`,
    speciesCount: (count: number) => `${count} ${count === 1 ? "Art" : "Arten"}`,
    moreFamilies: (count: number) => `${count} weitere Gruppen anzeigen`,
    sightingsCount: (count: string) => `${count} Sichtungen`,
    familyHeading: (name: string, inName: string) => `${name} ${inName}`,
    familyDescription: (name: string, inName: string, species: number) =>
      `${name} ${inName}: ${species} Arten, die Menschen fotografiert haben, und welche du besser in Ruhe lässt.`,
    familySpecies: "Arten in dieser Gruppe",
    backToSpot: (inName: string) => `Alle Meerestiere ${inName}`,
    enlarge: "Foto groß zeigen",
    close: "Schließen",
    previous: "Vorheriges Foto",
    next: "Nächstes Foto",
    photoCredits: (count: number) => `Fotonachweise (${count})`,
    otherSpecies: "Außerdem in dieser Gruppe",
    photoBy: "Foto",
    shortSafety: "Hör immer auf Strandflaggen und Rettungsschwimmer.",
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
    searchPlace: "Strand oder Ort",
    myLocation: "Mein Standort",
    search: "Suchen",
    sheetHandle: {
      peek: "Bereich ist klein. Halb öffnen",
      half: "Bereich ist halb offen. Ganz öffnen",
      full: "Bereich ist ganz offen. Verkleinern",
    },
    searching: (place: string) => `Suche Meerestiere bei ${place} …`,
    thisSpot: "diesem Punkt",
    findingFamilies: "Suche die Tiergruppen …",
    notChecked: "Einige Tiere konnten nicht geprüft werden.",
    retry: "Nochmal versuchen",
    noPlace: "Diesen Ort haben wir nicht gefunden.",
    back: "Zurück",
    mapHint: "Tippe auf die Karte oder suche oben.",
    mapError: "Das hat nicht geklappt. Bitte versuch es gleich noch einmal.",
    mapNothing: "Hier hat noch niemand Meerestiere fotografiert.",
    mapNear: (place: string) => `Bei ${place}`,
  },
};
