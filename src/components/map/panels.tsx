import type { DangerEntry, Tier } from "../../../pipeline/danger.ts";
import type { Area } from "../../../pipeline/geo.ts";
import type { Kind } from "../../../pipeline/kinds.ts";
import type { Photo } from "../../../pipeline/inat.ts";
import { abundances } from "../../lib/abundance.ts";
import { shortCredit } from "../../lib/credit.ts";
import { formatNumber, pages, ui, type Lang } from "../../lib/i18n.ts";
import {
  dangerByAncestors,
  groupByFamily,
  type LiveFamily,
  type LiveSpecies,
} from "../../lib/live.ts";
import { radiusKm } from "../../lib/liveApi.ts";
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
  red: { name: string; short: string }[];
  yellow: number;
  species: number;
  sightings: number;
};
export type LiveDanger = Pick<DangerEntry, "aphiaId" | "inatId" | "tier" | "short">;

const shownFamilies = 12;
const chip = "rounded-full bg-white px-2.5 py-0.5 text-sm font-bold text-muted";
const heading = "font-display text-[1.75rem] leading-tight font-extrabold focus:outline-none";

export function Intro({
  lang,
  pins,
  onPin,
}: {
  lang: Lang;
  pins: MapPin[];
  onPin: (pin: MapPin) => void;
}) {
  const t = ui[lang];
  const byCountry = Map.groupBy(pins, (pin) => pin.country);
  return (
    <div>
      <p className={heading}>{t.homeHeading}</p>
      <p className="mt-1 text-muted">{t.mapHint}</p>
      <h2 className="mt-6 font-sans text-sm font-extrabold tracking-wide text-sea-deep uppercase">
        {t.spots}
      </h2>
      {[...byCountry].map(([country, list]) => (
        <div key={country} className="mt-3">
          <h3 className="font-bold text-muted">{country}</h3>
          <ul className="mt-1 grid gap-2">
            {list.map((pin) => (
              <li key={pin.id}>
                <button
                  type="button"
                  onClick={() => onPin(pin)}
                  className="flex w-full items-center gap-3 rounded-3xl bg-white p-2 pr-3 text-left"
                >
                  <Thumb photo={pin.photo} kind="fish" className="size-11" />
                  <span className="min-w-0 flex-1 font-display text-lg leading-tight font-bold">
                    {pin.name}
                  </span>
                  {pin.red.length > 0 && (
                    <TierBadge tier="red" lang={lang} label={t.redCount(pin.red.length)} />
                  )}
                  <Chevron className="size-5 text-sea-deep" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function SpotSummary({ pin, lang }: { pin: MapPin; lang: Lang }) {
  const t = ui[lang];
  return (
    <div>
      <h2 data-result-heading tabIndex={-1} className={heading}>
        {pin.name}
      </h2>
      <RedVerdict red={pin.red} lang={lang} compact />
      <a
        href={pin.path}
        className="mt-3 flex items-center justify-center gap-2 rounded-full bg-sea px-5 py-3 text-white no-underline hover:bg-sea-deep"
      >
        {t.openSpot(pin.name)}
        <Chevron />
      </a>
      {pin.yellow > 0 && <YellowLine count={pin.yellow} lang={lang} />}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className={chip}>{t.speciesCount(pin.species)}</span>
        <span className={chip}>{t.sightingsCount(formatNumber(lang, pin.sightings))}</span>
      </div>
    </div>
  );
}

function RedVerdict({
  red,
  lang,
  compact = false,
}: {
  red: DangerItem[];
  lang: Lang;
  compact?: boolean;
}) {
  const t = ui[lang];
  if (red.length === 0) return null;
  return (
    <section className="mt-3 rounded-3xl bg-coral-soft p-3">
      <TierBadge tier="red" lang={lang} solid />
      <p className="mt-1 font-display text-xl font-extrabold">{t.redHeadingCount(red.length)}</p>
      {compact ? (
        <p className="mt-1 font-bold">{red.map((animal) => animal.name).join(", ")}</p>
      ) : (
        <DangerRows items={red} tone="text-coral-ink" />
      )}
    </section>
  );
}

type DangerItem = { name: string; short: string; thumb?: { photo?: Photo; kind: Kind } };

function DangerRows({ items, tone }: { items: DangerItem[]; tone: string }) {
  return (
    <ul className="mt-2 flex flex-col gap-2">
      {items.map(({ name, short, thumb }) => (
        <li key={name} className="flex items-center gap-3">
          {thumb && <Thumb photo={thumb.photo} kind={thumb.kind} className="size-11" />}
          <span className="min-w-0">
            <strong className="block leading-tight">{name}</strong>
            <span className={tone}>{short}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function YellowLine({ count, lang }: { count: number; lang: Lang }) {
  const t = ui[lang];
  return (
    <p className="mt-2 flex flex-wrap items-center gap-2 rounded-3xl bg-sun-soft p-3 font-bold">
      <TierBadge tier="yellow" lang={lang} />
      {t.yellowLabel(count)}
    </p>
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
}) {
  const t = ui[lang];
  const title = (
    <h2 data-result-heading tabIndex={-1} className={heading}>
      {place ? t.mapNear(place) : t.mapPicked}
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
  const photoOfFamily = new Map(families.map((f) => [f.name, familyPhoto(f)]));
  const dangerItem = (f: Flagged): DangerItem => ({
    name: speciesName(f.species),
    short: f.short,
    thumb: {
      photo: f.species.photo ?? photoOfFamily.get(f.species.family ?? ""),
      kind: f.species.kind ?? "other",
    },
  });
  const labels = abundances(families, (f) => f.count);
  const common = families.filter((f) => labels.get(f) === "common").slice(0, shownFamilies);
  const others = families.filter((f) => !common.includes(f));
  const tierOf = (family: LiveFamily): Tier | undefined => {
    const ids = new Set(family.species.map((s) => s.inatId));
    const tiers = flagged.filter((f) => ids.has(f.species.inatId)).map((f) => f.tier);
    return tiers.includes("red") ? "red" : tiers.includes("yellow") ? "yellow" : undefined;
  };
  const red = flagged.filter((f) => f.tier === "red");
  const yellow = flagged.filter((f) => f.tier === "yellow");
  const credits = [
    ...flagged.flatMap((f) =>
      f.species.photo ? [{ name: speciesName(f.species), photo: f.species.photo }] : [],
    ),
    ...families.flatMap((f) => {
      const photo = familyPhoto(f);
      return photo ? [{ name: familyName(f.name), photo }] : [];
    }),
  ].filter((credit, i, all) => all.findIndex((c) => c.photo.url === credit.photo.url) === i);
  const row = (family: LiveFamily) => {
    const tier = tierOf(family);
    return (
      <li key={family.name}>
        <button
          type="button"
          onClick={() => onFamily(family)}
          className="flex w-full items-center gap-3 rounded-3xl bg-white p-2 pr-3 text-left shadow-[0_2px_0_rgba(29,43,79,0.08)]"
        >
          <Thumb photo={familyPhoto(family)} kind={family.kind} className="size-12" />
          <span className="min-w-0 flex-1 hyphens-auto [overflow-wrap:anywhere]">
            <span className="block font-display text-lg leading-tight font-bold">
              {familyName(family.name)}
            </span>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              {t.speciesCount(family.species.length)}
              {tier && <TierBadge tier={tier} lang={lang} label={t.includesTier[tier]} />}
            </span>
          </span>
          <Chevron className="size-5 text-sea-deep" />
        </button>
      </li>
    );
  };

  return (
    <div>
      {title}
      <p className="mt-1 text-sm text-muted">{t.mapSummary(marine.length, radiusKm)}</p>
      <RedVerdict red={red.map(dangerItem)} lang={lang} />
      {yellow.length > 0 && (
        <details className="group mt-2 rounded-3xl bg-sun-soft">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 p-3 font-bold">
            <TierBadge tier="yellow" lang={lang} />
            {t.yellowLabel(yellow.length)}
          </summary>
          <div className="px-3 pb-3">
            <DangerRows items={yellow.map(dangerItem)} tone="text-sun-ink" />
          </div>
        </details>
      )}
      <p className="mt-2 text-sm text-muted">
        {t.shortSafety} <a href={pages.disclaimer[lang]}>{t.readDisclaimer}</a>
      </p>
      <h3 className="mt-5 font-display text-2xl font-extrabold">{t.familiesHeading}</h3>
      <p className="font-sans text-sm font-extrabold tracking-wide text-sea-deep uppercase">
        {t.abundance.common}
      </p>
      <ul className="mt-2 grid gap-2">{common.map(row)}</ul>
      {others.length > 0 && (
        <details className="group mt-3">
          <summary className="mx-auto flex w-fit max-w-full cursor-pointer list-none items-center gap-2 rounded-full bg-navy px-5 py-3 text-center font-bold text-white">
            {t.moreFamilies(others.length)}
          </summary>
          <ul className="mt-3 grid gap-2">{others.map(row)}</ul>
        </details>
      )}
      <Credits credits={credits} lang={lang} />
    </div>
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
