import { Map as MapLibre, NavigationControl, setWorkerUrl, type GeoJSONSource } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DangerEntry } from "../../pipeline/danger.ts";
import { contains, type Area } from "../../pipeline/geo.ts";
import { ui, type Lang } from "../lib/i18n.ts";
import { circle, dangerByAncestors, groupByFamily, type LiveSpecies } from "../lib/live.ts";
import { fetchNearby, radiusKm, searchPlaces, type Place } from "../lib/liveApi.ts";

export type MapSpot = { name: string; path: string; area: Area };
type Danger = Pick<DangerEntry, "aphiaId" | "inatId" | "tier" | "reason">;

type Props = {
  lang: Lang;
  spots: MapSpot[];
  dangerList: Danger[];
  familyNames: Record<string, { en?: string; de?: string }>;
};

type Result =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "error" }
  | { state: "spot"; spot: MapSpot }
  | { state: "done"; species: LiveSpecies[] };

const styleUrl = "https://tiles.openfreemap.org/styles/positron";
setWorkerUrl(workerUrl);

export default function LiveMap({ lang, spots, dangerList, familyNames }: Props) {
  const t = ui[lang];
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const [result, setResult] = useState<Result>({ state: "idle" });
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [chosen, setChosen] = useState("");
  const pick = useRef<(lng: number, lat: number) => void>(() => {});

  pick.current = async (lng: number, lat: number) => {
    const source = map.current?.getSource("pick") as GeoJSONSource | undefined;
    source?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "Polygon", coordinates: [circle(lng, lat, radiusKm)] },
    });
    const spot = spots.find((s) => contains(s.area, [lng, lat]));
    if (spot) return setResult({ state: "spot", spot });
    setResult({ state: "loading" });
    try {
      setResult({ state: "done", species: await fetchNearby(lat, lng, lang) });
    } catch {
      setResult({ state: "error" });
    }
  };

  useEffect(() => {
    if (!container.current) return;
    const instance = new MapLibre({
      container: container.current,
      style: styleUrl,
      center: [15, 38],
      zoom: 3,
      attributionControl: { compact: true },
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
        paint: { "fill-color": "#3498db", "fill-opacity": 0.15 },
      });
      instance.addLayer({
        id: "pick-line",
        type: "line",
        source: "pick",
        paint: { "line-color": "#2378b5", "line-width": 2 },
      });
    });
    instance.on("click", (event) => pick.current(event.lngLat.lng, event.lngLat.lat));
    map.current = instance;
    return () => instance.remove();
  }, []);

  useEffect(() => {
    if (query.trim().length < 3 || query === chosen) return setPlaces([]);
    const timer = setTimeout(async () => setPlaces(await searchPlaces(query, lang)), 300);
    return () => clearTimeout(timer);
  }, [query, chosen, lang]);

  function goTo(lng: number, lat: number) {
    map.current?.flyTo({ center: [lng, lat], zoom: 8 });
    pick.current(lng, lat);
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
            className="min-w-0 flex-1 rounded-xl border border-pond-200 bg-white px-4 py-2.5"
          />
          <button
            type="button"
            onClick={useMyLocation}
            className="rounded-xl bg-pond-600 px-4 py-2.5 font-medium text-white"
          >
            {t.myLocation}
          </button>
        </div>
        {places.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-pond-100">
            {places.map((place) => (
              <li key={`${place.lat},${place.lng}`}>
                <button
                  type="button"
                  className="block w-full px-4 py-2 text-left hover:bg-pond-50"
                  onClick={() => {
                    setChosen(place.name);
                    setQuery(place.name);
                    goTo(place.lng, place.lat);
                  }}
                >
                  <span className="font-medium">{place.name}</span>
                  <span className="block text-xs text-pond-700">{place.detail}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div
        ref={container}
        className="h-[55vh] min-h-80 overflow-hidden rounded-2xl ring-1 ring-pond-100"
      />
      <Results result={result} lang={lang} dangerList={dangerList} familyNames={familyNames} />
    </div>
  );
}

function Results({
  result,
  lang,
  dangerList,
  familyNames,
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

  if (result.state === "idle") return <p className="text-pond-700">{t.mapHint}</p>;
  if (result.state === "loading") return <p className="text-pond-700">{t.mapLoading}</p>;
  if (result.state === "error") return <p className="text-danger-fg">{t.mapError}</p>;
  if (result.state === "spot") {
    return (
      <p className="rounded-2xl bg-white p-4 ring-1 ring-pond-100">
        {t.mapInsideSpot} <a href={result.spot.path}>{result.spot.name}</a>
      </p>
    );
  }
  if (result.species.length === 0) return <p className="text-pond-700">{t.mapNothing}</p>;

  const families = groupByFamily(result.species);
  const red = flagged.filter((f) => f.tier === "red");
  const yellow = flagged.filter((f) => f.tier === "yellow");
  const name = (s: LiveSpecies) => s.common ?? s.name;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-pond-700">{t.mapSummary(result.species.length, radiusKm)}</p>
      {red.length > 0 && (
        <section className="rounded-2xl border-2 border-danger-edge bg-danger-bg p-4">
          <h2 className="flex items-center gap-2 font-semibold text-danger-fg">
            <svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden="true">
              <path
                d="M10 3L2 17h16L10 3zM10 8v4M10 14.5v.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t.redHeadingCount(red.length)}
          </h2>
          <ul className="mt-2 flex flex-col gap-2 text-sm">
            {red.map(({ species, reason }) => (
              <li key={species.inatId}>
                <strong>{name(species)}</strong>: {reason}
              </li>
            ))}
          </ul>
        </section>
      )}
      {yellow.length > 0 && (
        <details className="rounded-2xl border-2 border-caution-edge bg-caution-bg p-4">
          <summary className="flex cursor-pointer items-center gap-2 font-semibold text-caution-fg">
            <svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden="true">
              <path
                d="M10 3v8M10 14.5v.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            {t.yellowLabel(yellow.length)}
          </summary>
          <ul className="mt-2 flex flex-col gap-2 text-sm">
            {yellow.map(({ species, reason }) => (
              <li key={species.inatId}>
                <strong>{name(species)}</strong>: {reason}
              </li>
            ))}
          </ul>
        </details>
      )}
      <section>
        <h2 className="text-xl font-semibold">{t.familiesHeading}</h2>
        <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {families.slice(0, 40).map((family) => (
            <li key={family.name} className="border-b border-pond-100 pb-2">
              <span className="font-medium">
                {familyNames[family.name]?.[lang] ?? familyNames[family.name]?.en ?? family.name}
              </span>
              <span className="block text-xs text-pond-700">
                {family.species.slice(0, 3).map(name).join(" · ")}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-xs text-pond-700">{t.safetyNote}</p>
    </div>
  );
}
