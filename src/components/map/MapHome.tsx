import {
  AttributionControl,
  Map as MapLibre,
  Marker,
  NavigationControl,
  setWorkerUrl,
  type GeoJSONSource,
  type LngLatBoundsLike,
  type StyleSpecification,
} from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Photo } from "../../../pipeline/inat.ts";
import { contains } from "../../../pipeline/geo.ts";
import { ui, type Lang } from "../../lib/i18n.ts";
import { circle, type LiveFamily, type LiveSpecies } from "../../lib/live.ts";
import {
  fetchNearby,
  loadSpeciesIndex,
  radiusKm,
  searchPlaces,
  type Place,
} from "../../lib/liveApi.ts";
import type { Classified } from "../../lib/speciesIndex.ts";
import { mapStyleUrl, playfulStyle } from "../../lib/mapStyle.ts";
import { photoUrl } from "../../lib/photos.ts";
import {
  FamilyView,
  classify,
  flagSpecies,
  Intro,
  LiveResults,
  SpotSummary,
  type LiveDanger,
  type MapPin,
} from "./panels.tsx";
import { FishLoader } from "./ui.tsx";

setWorkerUrl(workerUrl);

type Props = {
  lang: Lang;
  pins: MapPin[];
  dangerList: LiveDanger[];
  familyPhotos: Record<string, Photo>;
};

type View =
  | { kind: "intro" }
  | { kind: "spot"; pin: MapPin }
  | { kind: "loading"; place?: string }
  | { kind: "error" }
  | { kind: "live"; place?: string; species: LiveSpecies[]; family?: LiveFamily };

const searchLimitMs = 8000;
const doubleTapMs = 300;

type SheetState = "peek" | "half" | "full";
const sheetOrder: SheetState[] = ["peek", "half", "full"];
const sheetHeight: Record<SheetState, string> = { peek: "h-60", half: "h-[55%]", full: "h-[85%]" };

export default function MapHome({ lang, pins, dangerList, familyPhotos }: Props) {
  const t = ui[lang];
  const container = useRef<HTMLDivElement>(null);
  const sheetBody = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const markers = useRef(new Map<string, HTMLElement>());
  const latest = useRef(0);
  const [view, setView] = useState<View>({ kind: "intro" });
  const [sheet, setSheet] = useState<SheetState>("peek");
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState("");
  const [suggestions, setSuggestions] = useState<{ query: string; places: Place[] }>({
    query: "",
    places: [],
  });
  const places = suggestions.query === query && query !== chosen ? suggestions.places : [];
  const [notice, setNotice] = useState("");
  const [classes, setClasses] = useState<Map<number, Classified>>();
  const [slow, setSlow] = useState(false);
  const lastPick = useRef<() => void>(() => {});

  const flagged = useMemo(
    () =>
      view.kind === "live" && classes
        ? flagSpecies(classify(view.species, classes), dangerList, lang)
        : [],
    [view, classes, dangerList, lang],
  );
  const familyNames = useMemo(
    () => new Map([...(classes?.values() ?? [])].map((c) => [c.name, c[lang]])),
    [classes, lang],
  );
  const familyName = (family: string) => {
    const name = familyNames.get(family);
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : family;
  };

  function loadClasses() {
    setSlow(false);
    loadSpeciesIndex(searchLimitMs).then(setClasses, () => setSlow(true));
  }
  const familyPhoto = (family: LiveFamily) =>
    family.species.find((s) => s.photo)?.photo ?? familyPhotos[family.name];

  function padding() {
    const wide = window.matchMedia("(min-width: 64rem)").matches;
    const sheetHeight = (map.current?.getContainer().clientHeight ?? 600) * 0.55;
    return wide
      ? { top: 90, bottom: 40, left: 440, right: 40 }
      : { top: 80, bottom: sheetHeight + 16, left: 24, right: 24 };
  }

  function fit(bounds: LngLatBoundsLike) {
    map.current?.fitBounds(bounds, { padding: padding(), maxZoom: 11 });
  }

  function showPick(lng?: number, lat?: number) {
    const source = map.current?.getSource("pick") as GeoJSONSource | undefined;
    source?.setData({
      type: "FeatureCollection",
      features:
        lng === undefined || lat === undefined
          ? []
          : [
              {
                type: "Feature",
                properties: {},
                geometry: { type: "Polygon", coordinates: [circle(lng, lat, radiusKm)] },
              },
              {
                type: "Feature",
                properties: {},
                geometry: { type: "Point", coordinates: [lng, lat] },
              },
            ],
    });
  }

  function openPin(pin: MapPin) {
    latest.current++;
    showPick();
    const coords = (
      pin.area.type === "Polygon" ? [pin.area.coordinates] : pin.area.coordinates
    ).flat(2) as number[][];
    const lngs = coords.map(([x]) => x!);
    const lats = coords.map(([, y]) => y!);
    fit([
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ]);
    setSheet("half");
    setView({ kind: "spot", pin });
  }

  async function pick(lng: number, lat: number, place?: string) {
    const pin = pins.find((p) => contains(p.area, [lng, lat]));
    if (pin) return openPin(pin);
    const ring = circle(lng, lat, radiusKm);
    fit([
      [Math.min(...ring.map(([x]) => x!)), Math.min(...ring.map(([, y]) => y!))],
      [Math.max(...ring.map(([x]) => x!)), Math.max(...ring.map(([, y]) => y!))],
    ]);
    showPick(lng, lat);
    setSheet("peek");
    setView({ kind: "loading", place });
    lastPick.current = () => void pick(lng, lat, place);
    const id = ++latest.current;
    if (!classes) loadClasses();
    try {
      const species = await fetchNearby(lat, lng, lang, AbortSignal.timeout(searchLimitMs));
      if (id === latest.current) {
        setView({ kind: "live", place, species });
        setSheet("half");
      }
    } catch {
      if (id === latest.current) setView({ kind: "error" });
    }
  }
  const pickRef = useRef(pick);
  pickRef.current = pick;
  const openPinRef = useRef(openPin);
  openPinRef.current = openPin;

  useEffect(loadClasses, []);

  useEffect(() => {
    if (!container.current) return;
    let instance: MapLibre | undefined;
    let cancelled = false;
    (async () => {
      const style = (await (await fetch(mapStyleUrl)).json()) as StyleSpecification;
      if (cancelled || !container.current) return;
      instance = new MapLibre({
        container: container.current,
        style: playfulStyle(style, lang),
        center: [15, 36],
        zoom: 2.6,
        attributionControl: false,
      });
      instance.addControl(new AttributionControl({ compact: true }), "top-right");
      instance.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
      instance.on("load", () => {
        instance!.addSource("pick", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        instance!.addLayer({
          id: "pick-fill",
          type: "fill",
          source: "pick",
          filter: ["==", "$type", "Polygon"],
          paint: { "fill-color": "#ffffff", "fill-opacity": 0.25 },
        });
        instance!.addLayer({
          id: "pick-line",
          type: "line",
          source: "pick",
          filter: ["==", "$type", "Polygon"],
          paint: { "line-color": "#0b6f7a", "line-width": 3, "line-dasharray": [1.5, 1.5] },
          layout: { "line-cap": "round" },
        });
        instance!.addLayer({
          id: "pick-centre",
          type: "circle",
          source: "pick",
          filter: ["==", "$type", "Point"],
          paint: {
            "circle-radius": 9,
            "circle-color": "#0b6f7a",
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 3,
          },
        });
      });
      for (const pin of pins) {
        const element = document.createElement("button");
        element.type = "button";
        element.className = "map-pin";
        element.setAttribute("aria-label", pin.name);
        if (pin.photo) element.style.backgroundImage = `url(${photoUrl(pin.photo, "small")})`;
        if (pin.red.length > 0) element.dataset.red = "";
        element.addEventListener("click", (event) => {
          event.stopPropagation();
          openPinRef.current(pin);
        });
        markers.current.set(pin.id, element);
        new Marker({ element }).setLngLat([pin.lng, pin.lat]).addTo(instance);
      }
      let pendingTap: ReturnType<typeof setTimeout> | undefined;
      instance.on("click", (event) => {
        if (pendingTap) {
          clearTimeout(pendingTap);
          pendingTap = undefined;
          return;
        }
        pendingTap = setTimeout(() => {
          pendingTap = undefined;
          pickRef.current(event.lngLat.lng, event.lngLat.lat);
        }, doubleTapMs);
      });
      for (const secondTap of ["dblclick", "touchstart"] as const) {
        instance.on(secondTap, () => {
          clearTimeout(pendingTap);
          pendingTap = undefined;
        });
      }
      map.current = instance;
    })();
    return () => {
      cancelled = true;
      instance?.remove();
    };
  }, [pins]);

  useEffect(() => {
    for (const [id, element] of markers.current) {
      element.toggleAttribute("data-selected", view.kind === "spot" && view.pin.id === id);
    }
    sheetBody.current?.scrollTo({ top: 0 });
    sheetBody.current
      ?.querySelector<HTMLElement>("[data-result-heading]")
      ?.focus({ preventScroll: true });
  }, [view]);

  useEffect(() => {
    if (query.trim().length < 3 || query === chosen) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const found = await searchPlaces(query, lang);
      if (!cancelled) setSuggestions({ query, places: found });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, chosen, lang]);

  function choose(place: Place) {
    setChosen(place.name);
    setQuery(place.name);
    setNotice("");
    void pick(place.lng, place.lat, place.name);
  }

  async function search(event: FormEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    try {
      const found = places.length > 0 ? places : await searchPlaces(query, lang);
      if (found[0]) choose(found[0]);
      else setNotice(t.noPlace);
    } catch {
      setNotice(t.mapError);
    }
  }

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => void pick(coords.longitude, coords.latitude),
      () => setView({ kind: "error" }),
    );
  }

  let content: ReactNode;
  if (view.kind === "intro") content = <Intro lang={lang} pins={pins} onPin={openPin} />;
  else if (view.kind === "spot") content = <SpotSummary pin={view.pin} lang={lang} />;
  else if (view.kind === "loading")
    content = <FishLoader label={t.searching(view.place ?? t.thisSpot)} />;
  else if (view.kind === "error")
    content = (
      <p role="alert" className="flex flex-wrap items-center gap-2 py-4 font-bold text-coral-ink">
        {t.mapError}
        <button
          type="button"
          onClick={() => lastPick.current()}
          className="text-sea-deep underline"
        >
          {t.retry}
        </button>
      </p>
    );
  else if (view.family) {
    content = (
      <FamilyView
        family={view.family}
        flagged={flagged}
        lang={lang}
        title={familyName(view.family.name)}
        onBack={() => setView({ ...view, family: undefined })}
      />
    );
  } else {
    content = (
      <LiveResults
        place={view.place}
        species={view.species}
        flagged={flagged}
        lang={lang}
        classes={classes}
        slow={slow}
        onRetry={loadClasses}
        familyName={familyName}
        familyPhoto={familyPhoto}
        onFamily={(family) => {
          setSheet("full");
          setView({ ...view, family });
        }}
      />
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0">
        <div ref={container} className="size-full" />
      </div>
      <form
        onSubmit={search}
        role="search"
        className="absolute inset-x-3 top-3 z-20 lg:right-auto lg:w-[24rem] lg:left-4"
      >
        <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-[0_2px_10px_rgba(29,43,79,0.18)]">
          <label className="sr-only" htmlFor="place-search">
            {t.searchPlace}
          </label>
          <input
            id="place-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setNotice("");
            }}
            placeholder={t.searchPlace}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-full bg-transparent px-4 py-2 font-semibold outline-offset-0"
          />
          <button
            type="button"
            onClick={useMyLocation}
            aria-label={t.myLocation}
            title={t.myLocation}
            className="grid size-10 shrink-0 place-items-center rounded-full text-sea-deep hover:bg-cream"
          >
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
              <circle cx="10" cy="10" r="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <path
                d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <button
            type="submit"
            className="shrink-0 rounded-full bg-sea px-4 py-2 font-extrabold text-white hover:bg-sea-deep"
          >
            {t.search}
          </button>
        </div>
        {places.length > 0 && (
          <ul className="mt-1 overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-navy/10">
            {places.map((place) => (
              <li key={`${place.lat},${place.lng}`}>
                <button
                  type="button"
                  className="block w-full px-4 py-2 text-left hover:bg-cream focus-visible:outline-offset-[-3px]"
                  onClick={() => choose(place)}
                >
                  <span className="font-bold">{place.name}</span>
                  <span className="block text-xs text-muted">{place.detail}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {notice && (
          <p
            role="alert"
            className="mt-1 rounded-full bg-white px-4 py-2 text-sm font-bold text-coral-ink shadow"
          >
            {notice}
          </p>
        )}
      </form>
      <Sheet
        state={sheet}
        onChange={setSheet}
        lang={lang}
        bodyRef={sheetBody}
        hug={view.kind !== "intro" && view.kind !== "live"}
      >
        {content}
      </Sheet>
    </div>
  );
}

function Sheet({
  state,
  onChange,
  lang,
  bodyRef,
  hug,
  children,
}: {
  hug: boolean;
  state: SheetState;
  onChange: (state: SheetState) => void;
  lang: Lang;
  bodyRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const t = ui[lang];
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);
  return (
    <section
      className={`absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-[1.75rem] bg-cream shadow-[0_-4px_20px_rgba(29,43,79,0.18)] transition-[height] duration-300 motion-reduce:transition-none ${sheetHeight[state]} lg:top-20 lg:right-auto lg:left-4 lg:h-auto lg:w-[24rem] lg:rounded-[1.75rem] ${hug ? "lg:bottom-auto lg:max-h-[calc(100%-6rem)]" : "lg:bottom-4"}`}
    >
      <button
        type="button"
        aria-expanded={state === "full"}
        aria-label={state === "full" ? t.showLess : t.showMore}
        className="mx-auto flex w-full touch-none justify-center py-2.5 lg:hidden"
        onPointerDown={(event) => {
          dragStart.current = event.clientY;
          dragged.current = false;
        }}
        onPointerUp={(event) => {
          if (dragStart.current === null) return;
          const moved = event.clientY - dragStart.current;
          dragStart.current = null;
          if (Math.abs(moved) < 20) return;
          dragged.current = true;
          const step = sheetOrder.indexOf(state) + (moved < 0 ? 1 : -1);
          onChange(sheetOrder[Math.max(0, Math.min(step, sheetOrder.length - 1))]!);
        }}
        onClick={() => {
          if (!dragged.current)
            onChange(state === "full" ? "peek" : sheetOrder[sheetOrder.indexOf(state) + 1]!);
          dragged.current = false;
        }}
      >
        <span className="block h-1.5 w-11 rounded-full bg-navy/25" />
      </button>
      <div
        ref={bodyRef}
        className={`min-h-0 flex-1 px-4 pb-6 lg:overflow-y-auto lg:pt-4 ${state === "peek" ? "overflow-hidden" : "overflow-y-auto"}`}
      >
        {children}
      </div>
    </section>
  );
}
