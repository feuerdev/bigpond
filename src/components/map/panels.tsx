import { useState, type ReactNode } from "react";
import type { DangerEntry, Tier } from "../../../pipeline/danger.ts";
import type { Area } from "../../../pipeline/geo.ts";
import type { Photo } from "../../../pipeline/inat.ts";
import { shortCredit } from "../../lib/credit.ts";
import { formatNumber, imprintUrl, pages, ui, type Lang } from "../../lib/i18n.ts";
import {
  dangerByAncestors,
  groupByFamily,
  type LiveFamily,
  type LiveSpecies,
} from "../../lib/live.ts";
import type { Classified } from "../../lib/speciesIndex.ts";
import { Chevron, Thumb, TierBadge } from "./ui.tsx";

export type MapPin = {
  id: string;
  name: string;
  country: string;
  path: string;
  lng: number;
  lat: number;
  area: Area;
  photo?: Photo;
  red: number;
};
export type LiveDanger = Pick<DangerEntry, "aphiaId" | "inatId" | "tier" | "short">;

const shownFamilies = 12;
const heading = "font-display text-[1.75rem] leading-tight font-extrabold focus:outline-none";

export function Intro({ lang, pins }: { lang: Lang; pins: MapPin[] }) {
  const t = ui[lang];
  const byCountry = Map.groupBy(pins, (pin) => pin.country);
  return (
    <div>
      <p className={heading}>{t.homeHeading}</p>
      <p className="mt-1 text-muted">{t.mapHint}</p>
      <h2 className="mt-12 font-sans text-sm font-extrabold tracking-wide text-sea-deep uppercase">
        {t.spots}
      </h2>
      {[...byCountry].map(([country, list]) => (
        <div key={country} className="mt-3">
          <h3 className="font-bold text-muted">{country}</h3>
          <ul className="mt-1 grid gap-2">
            {list.map((pin) => (
              <li key={pin.id}>
                <a
                  href={pin.path}
                  className="flex w-full items-center gap-3 rounded-3xl bg-white p-2 pr-3 text-navy no-underline"
                >
                  <Thumb photo={pin.photo} kind="fish" className="size-11" />
                  <span className="min-w-0 flex-1 font-display text-lg leading-tight font-bold">
                    {pin.name}
                  </span>
                  {pin.red > 0 && <TierBadge tier="red" lang={lang} label={t.redCount(pin.red)} />}
                  <Chevron className="size-5 text-sea-deep" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <nav className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
        <a href={pages.about[lang]} className="text-muted">
          {t.about}
        </a>
        <a href={pages.disclaimer[lang]} className="text-muted">
          {t.disclaimer}
        </a>
        <a href={pages.privacy[lang]} className="text-muted">
          {t.privacy}
        </a>
        <a href={imprintUrl} className="text-muted">
          {t.imprint}
        </a>
      </nav>
      <p className="mt-2 text-center text-sm text-muted">{t.dataCredit}</p>
    </div>
  );
}

type Flagged = { species: LiveSpecies; tier: Tier; short: string };

export function flagSpecies(
  species: LiveSpecies[],
  dangerList: LiveDanger[],
  lang: Lang,
): Flagged[] {
  return species.flatMap((s) => {
    const danger = dangerByAncestors(s.ancestorIds, dangerList);
    const entry = danger && dangerList.find((d) => d.aphiaId === danger.entry);
    return danger && entry ? [{ species: s, tier: danger.tier, short: entry.short[lang] }] : [];
  });
}

const speciesName = (s: LiveSpecies) => s.common ?? s.name;

export function classify(species: LiveSpecies[], classes: Map<number, Classified>): LiveSpecies[] {
  return species.flatMap((s) => {
    const family = classes.get(s.inatId);
    return family ? [{ ...s, family: family.name, kind: family.kind }] : [];
  });
}

export function LiveResults({
  place,
  species,
  flagged,
  lang,
  classes,
  slow,
  onRetry,
  familyName,
  familyPhoto,
  onFamily,
  yellowOpen,
  onYellowToggle,
}: {
  place?: string;
  species: LiveSpecies[];
  flagged: Flagged[];
  lang: Lang;
  classes?: Map<number, Classified>;
  slow: boolean;
  onRetry: () => void;
  familyName: (family: string) => string;
  familyPhoto: (family: LiveFamily) => Photo | undefined;
  onFamily: (family: LiveFamily) => void;
  yellowOpen: boolean;
  onYellowToggle: (open: boolean) => void;
}) {
  const t = ui[lang];
  const title = place && (
    <h2 data-result-heading tabIndex={-1} className={heading}>
      {t.mapNear(place)}
    </h2>
  );
  if (!classes) {
    return (
      <div>
        {title}
        {slow ? (
          <p role="status" className="mt-2 flex flex-wrap items-center gap-2 text-muted">
            {t.notChecked}
            <button type="button" onClick={onRetry} className="font-bold text-sea-deep underline">
              {t.retry}
            </button>
          </p>
        ) : (
          <p role="status" className="mt-2 animate-pulse text-muted">
            {t.findingFamilies}
          </p>
        )}
      </div>
    );
  }
  const marine = classify(species, classes);
  if (marine.length === 0) {
    return (
      <div>
        {title}
        <p className="mt-2 text-muted">{t.mapNothing}</p>
      </div>
    );
  }
  const families = groupByFamily(marine);
  const riskyIn = (family: LiveFamily) => {
    const ids = new Set(family.species.map((s) => s.inatId));
    const risky = flagged.filter((f) => ids.has(f.species.inatId));
    const tier: Tier | undefined = risky.some((f) => f.tier === "red")
      ? "red"
      : risky.length > 0
        ? "yellow"
        : undefined;
    return {
      tier,
      risky: risky.filter((f) => f.tier === tier),
      alsoYellow: tier === "red" ? risky.filter((f) => f.tier === "yellow") : [],
    };
  };
  const rows = families.map((family) => ({ family, ...riskyIn(family) }));
  const sections = {
    red: rows.filter((r) => r.tier === "red"),
    yellow: rows.filter((r) => r.tier === "yellow"),
    green: rows.filter((r) => !r.tier),
  };
  const photoOf = (row: (typeof rows)[number]) =>
    row.risky.find((f) => f.species.photo)?.species.photo ?? familyPhoto(row.family);
  const credits = rows
    .flatMap((row) => {
      const photo = photoOf(row);
      return photo ? [{ name: familyName(row.family.name), photo }] : [];
    })
    .filter((credit, i, all) => all.findIndex((c) => c.photo.url === credit.photo.url) === i);
  const row = (entry: (typeof rows)[number]) => {
    const lineFor = (animals: Flagged[]) =>
      animals[0] &&
      `${animals.length === 1 ? speciesName(animals[0].species) : t.riskySpecies(animals.length)}: ${animals[0].short}`;
    const riskLine = lineFor(entry.risky);
    const yellowLine = lineFor(entry.alsoYellow);
    return (
      <li key={entry.family.name}>
        <button
          type="button"
          onClick={() => onFamily(entry.family)}
          className="flex w-full items-center gap-3 rounded-3xl bg-white p-2 pr-3 text-left shadow-[0_2px_0_rgba(29,43,79,0.08)]"
        >
          <Thumb photo={photoOf(entry)} kind={entry.family.kind} className="size-12" />
          <span className="min-w-0 flex-1 hyphens-auto [overflow-wrap:anywhere]">
            <span className="block font-display text-lg leading-tight font-bold">
              {familyName(entry.family.name)}
            </span>
            {riskLine && (
              <span
                className={`block text-sm leading-snug font-bold ${entry.tier === "red" ? "text-coral-ink" : "text-sun-ink"}`}
              >
                {riskLine}
              </span>
            )}
            {yellowLine && (
              <span className="block text-sm leading-snug font-bold text-sun-ink">
                {yellowLine}
              </span>
            )}
            {!riskLine && (
              <span className="block text-sm text-muted">
                {t.speciesCount(entry.family.species.length)}
              </span>
            )}
          </span>
          <Chevron className="size-5 text-sea-deep" />
        </button>
      </li>
    );
  };

  return (
    <div>
      {title}
      <Section tier="red" rows={sections.red.map(row)} lang={lang} />
      <Section
        tier="yellow"
        rows={sections.yellow.map(row)}
        lang={lang}
        open={yellowOpen}
        onToggle={onYellowToggle}
      />
      <Section tier="green" rows={sections.green.map(row)} lang={lang} shown={shownFamilies} />
      <p className="mt-4 text-sm text-muted">
        {t.shortSafety} <a href={pages.disclaimer[lang]}>{t.readDisclaimer}</a>
      </p>
      <Credits credits={credits} lang={lang} />
    </div>
  );
}

function Section({
  tier,
  rows,
  lang,
  shown = rows.length,
  open,
  onToggle,
}: {
  tier: Tier | "green";
  rows: ReactNode[];
  lang: Lang;
  shown?: number;
  open?: boolean;
  onToggle?: (open: boolean) => void;
}) {
  const t = ui[lang];
  const [all, setAll] = useState(false);
  if (rows.length === 0) return null;
  const background = { red: "bg-coral-soft", yellow: "bg-sun-soft", green: "bg-leaf-soft" }[tier];
  const count = (
    <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-bold">{rows.length}</span>
  );
  if (tier === "yellow") {
    return (
      <details
        className={`group mt-3 rounded-3xl p-3 ${background}`}
        open={open}
        onToggle={(event) => onToggle?.(event.currentTarget.open)}
      >
        <summary
          data-attr="yellow-tier"
          className="flex cursor-pointer list-none items-center gap-2"
        >
          <h3 className="font-sans text-base">
            <TierBadge tier="yellow" lang={lang} label={t.tierHeading.yellow} />
          </h3>
          {count}
          <svg
            viewBox="0 0 20 20"
            className="ml-auto size-6 shrink-0 transition group-open:rotate-180"
            aria-hidden="true"
          >
            <path
              d="M5 8l5 5 5-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
        </summary>
        <ul className="mt-2 grid gap-2">{rows}</ul>
      </details>
    );
  }
  return (
    <section className={`mt-3 rounded-3xl p-3 ${background}`}>
      {tier === "red" ? (
        <>
          <div className="flex items-center gap-2">
            <TierBadge tier="red" lang={lang} solid />
            {count}
          </div>
          <h3 className="mt-1.5 font-display text-lg leading-tight font-extrabold">
            {t.tierHeading.red}
          </h3>
        </>
      ) : (
        <div className="flex items-center gap-2">
          <h3 className="font-display text-lg leading-tight font-extrabold">
            {t.tierHeading.green}
          </h3>
          {count}
        </div>
      )}
      <ul className="mt-2 grid gap-2">{all ? rows : rows.slice(0, shown)}</ul>
      {!all && rows.length > shown && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="mx-auto mt-3 flex w-fit max-w-full items-center gap-2 rounded-full bg-navy px-5 py-3 text-center font-bold text-white"
        >
          {t.moreFamilies(rows.length - shown)}
        </button>
      )}
    </section>
  );
}

export function FamilyView({
  family,
  flagged,
  lang,
  title,
  onBack,
}: {
  family: LiveFamily;
  flagged: Flagged[];
  lang: Lang;
  title: string;
  onBack: () => void;
}) {
  const t = ui[lang];
  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 flex items-center gap-1 rounded-full px-2 py-1 font-bold text-sea-deep"
      >
        <Chevron className="size-5 rotate-180" />
        {t.back}
      </button>
      <h2 data-result-heading tabIndex={-1} className={`mt-1 ${heading}`}>
        {title}
      </h2>
      <ul className="mt-3 grid gap-2">
        {family.species.map((s) => {
          const danger = flagged.find((f) => f.species.inatId === s.inatId);
          return (
            <li key={s.inatId} className="rounded-3xl bg-white p-3">
              <div className="flex items-center gap-3">
                <Thumb photo={s.photo} kind={family.kind} className="size-16" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg leading-tight font-bold">{speciesName(s)}</p>
                  {s.common && <p className="text-sm text-muted italic">{s.name}</p>}
                  <p className="mt-1 inline-block rounded-full bg-cream px-2.5 py-0.5 text-sm">
                    {t.sightingsCount(formatNumber(lang, s.count))}
                  </p>
                </div>
              </div>
              {danger && (
                <p
                  className={`mt-2 flex flex-wrap items-center gap-2 rounded-2xl p-2.5 font-bold ${danger.tier === "red" ? "bg-coral-soft" : "bg-sun-soft"}`}
                >
                  <TierBadge tier={danger.tier} lang={lang} solid />
                  {danger.short}
                </p>
              )}
              {s.photo && (
                <a
                  href={s.photo.source}
                  rel="nofollow"
                  className="mt-1 block text-xs font-normal text-muted"
                >
                  {shortCredit(s.photo)}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Credits({ credits, lang }: { credits: { name: string; photo: Photo }[]; lang: Lang }) {
  if (credits.length === 0) return null;
  return (
    <details className="mt-4 text-sm text-muted">
      <summary className="cursor-pointer font-bold">
        {ui[lang].photoCredits(credits.length)}
      </summary>
      <ul className="mt-2">
        {credits.map(({ name, photo }) => (
          <li key={photo.url}>
            {name}:{" "}
            <a href={photo.source} rel="nofollow" className="font-normal text-inherit">
              {shortCredit(photo)}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
