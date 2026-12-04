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
    homeHeading: "Who lives in the water at your beach?",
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
    tier: { green: "Harmless", yellow: "Don't touch", red: "Dangerous" },
    spotHeading: (inName: string) => `Who lives in the water ${inName}?`,
    redHeadingCount: (count: number) => `${count} to keep clear of`,
    noRed: "No dangerous animals in these sightings",
    sightingsIncomplete: "Sightings are never complete, so stay alert.",
    yellowLabel: (count: number) =>
      `${count} ${count === 1 ? "kind stings" : "kinds sting"} or ${count === 1 ? "bites" : "bite"} if you touch ${count === 1 ? "it" : "them"}`,
    mostlySeen: (months: string) => `Mostly seen ${months}`,
    recordedByScientists: "Recorded by scientists, rarely photographed",
    rareRecords: "Rare records",
    rareRecord: (count: number, year?: number) =>
      count === 1
        ? `seen once${year ? ` in ${year}` : ""}`
        : `seen ${count} times by one person${year ? `, last in ${year}` : ""}`,
    familiesHeading: "Who you might meet",
    speciesCount: (count: number) => `${count} species`,
    moreFamilies: (count: number) => `Show ${count} more groups`,
    abundance: { common: "Common", sometimes: "Sometimes", rare: "Rare" },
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
    mapTitle: "Sea animals near any spot",
    mapDescription: "Pick a spot on the coast and see what lives within 25 km.",
    searchPlace: "Search a beach or town",
    myLocation: "My location",
    search: "Search",
    searching: (place: string) => `Looking for sea animals near ${place}…`,
    thisSpot: "this spot",
    noPlace: "We couldn't find that place.",
    openSpot: (name: string) => `Open the ${name} page`,
    back: "Back",
    showMore: "Show more",
    showLess: "Show less",
    mapHint: "Tap the sea near a beach, search for a place or use your location.",
    mapLoading: "Looking up sightings…",
    mapError: "That didn't work. Please try again in a moment.",
    mapInsideSpot: "We have a full page for this area:",
    mapNothing: "Nobody has photographed sea animals here yet.",
    mapNoRed: "No dangerous animals in these sightings",
    mapPicked: "The point you picked",
    mapCredit: "Map: OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors",
    includesTier: { yellow: "Some: don't touch", red: "Some: dangerous" },
    mapNear: (place: string) => `Near ${place}`,
    mapSummary: (species: number, km: number) =>
      `${species} species photographed within ${km} km, from iNaturalist.`,
  },
  de: {
    homeTitle: "Big Pond: Meerestiere am Urlaubsstrand",
    homeDescription:
      "Welche Fische, Quallen und anderen Meerestiere leben an beliebten Stränden, und welche schaut man besser nur an?",
    homeHeading: "Wer lebt im Wasser an deinem Strand?",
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
    tier: { green: "Harmlos", yellow: "Nicht anfassen", red: "Gefährlich" },
    spotHeading: (inName: string) => `Wer lebt im Wasser ${inName}?`,
    redHeadingCount: (count: number) =>
      `${count} ${count === 1 ? "Tier" : "Tiere"}, von denen du Abstand hältst`,
    noRed: "Keine gefährlichen Tiere in diesen Sichtungen",
    sightingsIncomplete: "Sichtungen sind nie vollständig, bleib also aufmerksam.",
    yellowLabel: (count: number) =>
      count === 1
        ? "1 Art sticht oder beißt, wenn man sie anfasst"
        : `${count} Arten stechen oder beißen, wenn man sie anfasst`,
    mostlySeen: (months: string) => `Meist gesehen: ${months}`,
    recordedByScientists: "Von Forschenden nachgewiesen, selten fotografiert",
    rareRecords: "Seltene Funde",
    rareRecord: (count: number, year?: number) =>
      count === 1
        ? `einmal gesehen${year ? `, ${year}` : ""}`
        : `${count}-mal von einer Person gesehen${year ? `, zuletzt ${year}` : ""}`,
    familiesHeading: "Wen du treffen kannst",
    speciesCount: (count: number) => `${count} ${count === 1 ? "Art" : "Arten"}`,
    moreFamilies: (count: number) => `${count} weitere Gruppen anzeigen`,
    abundance: { common: "Häufig", sometimes: "Manchmal", rare: "Selten" },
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
    mapTitle: "Meerestiere an jedem Ort",
    mapDescription: "Wähle einen Ort an der Küste und sieh, was im Umkreis von 25 km lebt.",
    searchPlace: "Strand oder Ort suchen",
    myLocation: "Mein Standort",
    search: "Suchen",
    searching: (place: string) => `Suche Meerestiere bei ${place} …`,
    thisSpot: "diesem Punkt",
    noPlace: "Diesen Ort haben wir nicht gefunden.",
    openSpot: (name: string) => `Seite zu ${name} öffnen`,
    back: "Zurück",
    showMore: "Mehr zeigen",
    showLess: "Weniger zeigen",
    mapHint: "Tippe ins Meer vor einem Strand, suche einen Ort oder nutze deinen Standort.",
    mapLoading: "Sichtungen werden gesucht …",
    mapError: "Das hat nicht geklappt. Bitte versuch es gleich noch einmal.",
    mapInsideSpot: "Für diese Gegend gibt es eine ausführliche Seite:",
    mapNothing: "Hier hat noch niemand Meerestiere fotografiert.",
    mapNoRed: "Keine gefährlichen Tiere in diesen Sichtungen",
    mapPicked: "Der gewählte Punkt",
    mapCredit: "Karte: OpenFreeMap, © OpenMapTiles, © OpenStreetMap-Mitwirkende",
    includesTier: { yellow: "Teils nicht anfassen", red: "Teils gefährlich" },
    mapNear: (place: string) => `Bei ${place}`,
    mapSummary: (species: number, km: number) =>
      `${species} Arten im Umkreis von ${km} km fotografiert, von iNaturalist.`,
  },
};
