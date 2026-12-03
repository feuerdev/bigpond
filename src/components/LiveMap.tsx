import { Map as MapLibre, NavigationControl, setWorkerUrl, type GeoJSONSource } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DangerEntry, Tier } from "../../pipeline/danger.ts";
import type { Photo } from "../../pipeline/inat.ts";
import { shortCredit } from "../lib/credit.ts";
import { contains, type Area } from "../../pipeline/geo.ts";
import { pages, ui, type Lang } from "../lib/i18n.ts";
import { circle, dangerByAncestors, groupByFamily, type LiveSpecies } from "../lib/live.ts";
import { fetchNearby, radiusKm, searchPlaces, type Place } from "../lib/liveApi.ts";

export type MapSpot = { name: string; path: string; area: Area };
type Danger = Pick<DangerEntry, "aphiaId" | "inatId" | "tier" | "reason">;

type Props = {
  lang: Lang;
  spots: MapSpot[];
  dangerList: Danger[];
  familyNames: Record<string, { en?: string; de?: string }>;
  familyPhotos: Record<string, Photo>;
};

type Result =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "error" }
  | { state: "spot"; spot: MapSpot }
  | { state: "done"; species: LiveSpecies[]; place?: string };

const styleUrl = "https://tiles.openfreemap.org/styles/positron";
const featuredFamilies = 6;
setWorkerUrl(workerUrl);

export default function LiveMap({ lang, spots, dangerList, familyNames, familyPhotos }: Props) {
  const t = ui[lang];
  const container = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const [result, setResult] = useState<Result>({ state: "idle" });
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [chosen, setChosen] = useState("");
  const pick = useRef<(lng: number, lat: number, place?: string) => void>(() => {});
  const latestPick = useRef(0);

  pick.current = async (lng: number, lat: number, place?: string) => {
    const source = map.current?.getSource("pick") as GeoJSONSource | undefined;
    source?.setData({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: {},
          geometry: { type: "Polygon", coordinates: [circle(lng, lat, radiusKm)] },
        },
        { type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [lng, lat] } },
      ],
    });
    const id = ++latestPick.current;
    const spot = spots.find((s) => contains(s.area, [lng, lat]));
    if (spot) return setResult({ state: "spot", spot });
    setResult({ state: "loading" });
    try {
      const species = await fetchNearby(lat, lng, lang);
      if (id === latestPick.current) setResult({ state: "done", species, place });
    } catch {
      if (id === latestPick.current) setResult({ state: "error" });
    }
  };

  useEffect(() => {
    if (result.state !== "done" && result.state !== "spot") return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    results.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    results.current
      ?.querySelector<HTMLElement>("[data-result-heading]")
      ?.focus({ preventScroll: true });
  }, [result]);

  useEffect(() => {
    if (!container.current) return;
    const instance = new MapLibre({
      container: container.current,
      style: styleUrl,
      center: [15, 38],
      zoom: 3,
      attributionControl: false,
    });
    instance.addControl(new NavigationControl({ showCompass: false }), "top-right");
    instance.on("load", () => {
      instance.addSource("pick", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      instance.addLayer({
        id: "pick-fill",
        type: "fill",
        source: "pick",
        filter: ["==", "$type", "Polygon"],
        paint: { "fill-color": "#0e7c88", "fill-opacity": 0.15 },
      });
      instance.addLayer({
        id: "pick-line",
        type: "line",
        source: "pick",
        filter: ["==", "$type", "Polygon"],
        paint: { "line-color": "#0b6f7a", "line-width": 2 },
      });
      instance.addLayer({
        id: "pick-centre",
        type: "circle",
        source: "pick",
        filter: ["==", "$type", "Point"],
        paint: {
          "circle-radius": 6,
          "circle-color": "#c63d2c",
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 2,
        },
      });
    });
    instance.on("click", (event) => pick.current(event.lngLat.lng, event.lngLat.lat));
    map.current = instance;
    return () => instance.remove();
  }, []);

  useEffect(() => {
    if (query.trim().length < 3 || query === chosen) return setPlaces([]);
    let cancelled = false;
    const timer = setTimeout(async () => {
      const found = await searchPlaces(query, lang);
      if (!cancelled) setPlaces(found);
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, chosen, lang]);

  function goTo(lng: number, lat: number, place?: string) {
    const ring = circle(lng, lat, radiusKm);
    const lngs = ring.map(([x]) => x!);
    const lats = ring.map(([, y]) => y!);
    map.current?.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: 24 },
    );
    pick.current(lng, lat, place);
  }

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => goTo(coords.longitude, coords.latitude),
      () => setResult({ state: "error" }),
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <div className="flex gap-2">
          <label className="sr-only" htmlFor="place-search">
            {t.searchPlace}
          </label>
          <input
            id="place-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.searchPlace}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-full border-2 border-sea bg-white px-5 py-2.5"
          />
          <button
            type="button"
            onClick={useMyLocation}
            className="shrink-0 rounded-full border-2 border-sea bg-white px-4 py-2.5 font-bold text-sea-deep"
          >
            {t.myLocation}
          </button>
        </div>
        {places.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-navy/10">
            {places.map((place) => (
              <li key={`${place.lat},${place.lng}`}>
                <button
                  type="button"
                  className="block w-full px-4 py-2 text-left hover:bg-cream focus-visible:outline-offset-[-3px]"
                  onClick={() => {
                    setChosen(place.name);
                    setQuery(place.name);
                    goTo(place.lng, place.lat, place.name);
                  }}
                >
                  <span className="font-medium">{place.name}</span>
                  <span className="block text-xs text-muted">{place.detail}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div
        ref={container}
        className="h-[40vh] min-h-64 overflow-hidden rounded-[1.75rem] ring-1 ring-navy/10 sm:h-[45vh] sm:min-h-72"
      />
      <p className="-mt-3 text-xs text-muted">
        <a href="https://www.openstreetmap.org/copyright" className="text-inherit">
          {t.mapCredit}
        </a>
      </p>
      <div ref={results} className="scroll-mt-4">
        <Results
          result={result}
          lang={lang}
          dangerList={dangerList}
          familyNames={familyNames}
          familyPhotos={familyPhotos}
        />
      </div>
    </div>
  );
}

const icons = {
  red: "M10 3L2 17h16L10 3zM10 8v4M10 14.5v.5",
  yellow: "M10 3v8M10 14.5v.5",
  green: "M5 10.5l3 3 7-7",
};

function Icon({ tier, className = "size-5" }: { tier: keyof typeof icons; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`${className} shrink-0`} aria-hidden="true">
      <path
        d={icons[tier]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Chevron() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="ml-auto size-5 shrink-0 transition group-open:rotate-180"
      aria-hidden="true"
    >
      <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function TierBadge({
  tier,
  lang,
  label,
  solid = false,
}: {
  tier: Tier;
  lang: Lang;
  label?: string;
  solid?: boolean;
}) {
  const style =
    tier === "yellow"
      ? "bg-sun text-navy"
      : solid
        ? "bg-coral text-white"
        : "bg-coral-soft text-coral-ink";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.8125rem] font-bold ${style}`}
    >
      <Icon tier={tier} className="size-3.5" />
      {label ?? ui[lang].tier[tier]}
    </span>
  );
}

function Results({
  result,
  lang,
  dangerList,
  familyNames,
  familyPhotos,
}: { result: Result } & Omit<Props, "spots">) {
  const t = ui[lang];
  const flagged = useMemo(() => {
    if (result.state !== "done") return [];
    return result.species.flatMap((species) => {
      const danger = dangerByAncestors(species.ancestorIds, dangerList);
      const entry = danger && dangerList.find((d) => d.aphiaId === danger.entry);
      return danger && entry ? [{ species, tier: danger.tier, reason: entry.reason[lang] }] : [];
    });
  }, [result, dangerList, lang]);

  if (result.state === "idle") return <p className="text-muted">{t.mapHint}</p>;
  if (result.state === "loading") return <p className="text-muted">{t.mapLoading}</p>;
  if (result.state === "error") return <p className="text-coral-ink">{t.mapError}</p>;
  if (result.state === "spot") {
    return (
      <div className="rounded-3xl bg-white p-4">
        <h2 data-result-heading tabIndex={-1} className="text-2xl font-extrabold">
          {result.spot.name}
        </h2>
        <p>
          {t.mapInsideSpot} <a href={result.spot.path}>{result.spot.name}</a>
        </p>
      </div>
    );
  }
  if (result.species.length === 0) return <p className="text-muted">{t.mapNothing}</p>;

  const families = groupByFamily(result.species);
  const red = flagged.filter((f) => f.tier === "red");
  const yellow = flagged.filter((f) => f.tier === "yellow");
  const tierOf = (species: LiveSpecies) => flagged.find((f) => f.species === species)?.tier;
  const familyTier = (familySpecies: LiveSpecies[]): Tier | undefined => {
    const tiers = familySpecies.map(tierOf);
    return tiers.includes("red") ? "red" : tiers.includes("yellow") ? "yellow" : undefined;
  };
  const name = (s: LiveSpecies) => s.common ?? s.name;
  const familyName = (family: string) =>
    (lang === "en" ? familyNames[family]?.en : familyNames[family]?.[lang]) ?? family;
  const row = (family: ReturnType<typeof groupByFamily>[number]) => {
    const tier = familyTier(family.species);
    const photo = family.species.find((s) => s.photo)?.photo ?? familyPhotos[family.name];
    return (
      <li
        key={family.name}
        className="flex items-center gap-3 rounded-3xl bg-white p-2.5 shadow-[0_2px_0_rgba(29,43,79,0.08)]"
      >
        {photo && (
          <img
            src={photo.url}
            alt=""
            loading="lazy"
            className="size-16 shrink-0 rounded-full bg-sea-light/40 object-cover"
          />
        )}
        <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">
          <span className="block font-display text-lg leading-tight font-bold">
            {familyName(family.name)}
          </span>
          <span className="block text-sm text-muted">
            {family.species.slice(0, 2).map(name).join(" · ")}
          </span>
          {tier && <TierBadge tier={tier} lang={lang} label={t.includesTier[tier]} />}
          {photo && (
            <a
              href={photo.source}
              rel="nofollow"
              className="block py-0.5 text-xs font-normal text-muted decoration-1"
            >
              {shortCredit(photo)}
            </a>
          )}
        </span>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <h2 data-result-heading tabIndex={-1} className="text-3xl font-extrabold">
        {result.place ? t.mapNear(result.place) : t.mapPicked}
      </h2>
      {red.length > 0 ? (
        <section className="rounded-3xl bg-coral-soft p-4">
          <TierBadge tier="red" lang={lang} solid />
          <h3 className="mt-2 text-xl font-extrabold">{t.redHeadingCount(red.length)}</h3>
          <ul className="mt-2 flex flex-col gap-2 text-sm">
            {red.map(({ species, reason }) => (
              <li key={species.inatId}>
                <strong>{name(species)}</strong>: {reason}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="flex items-start gap-2 rounded-3xl bg-leaf-soft p-4 font-bold text-leaf-ink">
          <Icon tier="green" />
          {t.mapNoRed}
        </p>
      )}
      {yellow.length > 0 && (
        <details className="group rounded-3xl bg-sun-soft">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 p-4 font-bold text-navy">
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-sun px-3 py-1 text-sm font-extrabold">
              <Icon tier="yellow" className="size-4" />
              {t.tier.yellow}
            </span>
            <Chevron />
            <span className="basis-full">{t.yellowLabel(yellow.length)}</span>
          </summary>
          <ul className="flex flex-col gap-2 px-4 pb-4 text-sm">
            {yellow.map(({ species, reason }) => (
              <li key={species.inatId}>
                <strong>{name(species)}</strong>: {reason}
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="text-sm text-muted">
        {t.shortSafety} <a href={pages.disclaimer[lang]}>{t.readDisclaimer}</a>
      </p>
      <section className="mt-4">
        <h2 className="text-2xl font-extrabold">{t.familiesHeading}</h2>
        <p className="text-sm text-muted">{t.mapSummary(result.species.length, radiusKm)}</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {families.slice(0, featuredFamilies).map(row)}
        </ul>
        {families.length > featuredFamilies && (
          <details className="group mt-2">
            <summary className="flex mx-auto w-fit max-w-full cursor-pointer text-center list-none items-center gap-2 rounded-full bg-navy px-5 py-3 font-bold text-white">
              {t.moreFamilies(families.length - featuredFamilies)}
              <Chevron />
            </summary>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {families.slice(featuredFamilies).map(row)}
            </ul>
          </details>
        )}
      </section>
    </div>
  );
}
