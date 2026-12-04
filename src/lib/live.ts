import type { DangerEntry, Tier } from "../../pipeline/danger.ts";
import type { Photo } from "../../pipeline/inat.ts";
import type { Kind } from "../../pipeline/kinds.ts";

export type LiveSpecies = {
  inatId: number;
  name: string;
  common?: string;
  count: number;
  ancestorIds: number[];
  photo?: Photo;
  family?: string;
  kind?: Kind;
};

export type LiveFamily = { name: string; kind: Kind; count: number; species: LiveSpecies[] };

const openLicenses = new Set(["cc0", "cc-by", "cc-by-sa", "pd"]);

export function openDefaultPhoto(photo?: {
  id: number;
  license_code: string | null;
  attribution: string;
  medium_url?: string;
  url: string;
}): Photo | undefined {
  if (!photo || !openLicenses.has(photo.license_code ?? "")) return undefined;
  return {
    url: photo.medium_url ?? photo.url.replace("/square.", "/medium."),
    attribution: photo.attribution,
    license: photo.license_code as Photo["license"],
    source: `https://www.inaturalist.org/photos/${photo.id}`,
  };
}

export function dangerByAncestors(
  ancestorIds: number[],
  list: Pick<DangerEntry, "inatId" | "tier" | "aphiaId">[],
): { tier: Tier; entry: number } | undefined {
  for (const id of [...ancestorIds].reverse()) {
    const entry = list.find((candidate) => candidate.inatId === id);
    if (entry) return { tier: entry.tier, entry: entry.aphiaId };
  }
  return undefined;
}

export function groupByFamily(species: LiveSpecies[]): LiveFamily[] {
  const families = new Map<string, LiveFamily>();
  for (const s of species) {
    if (!s.family) continue;
    const family = families.get(s.family) ?? {
      name: s.family,
      kind: s.kind ?? "other",
      count: 0,
      species: [],
    };
    family.count += s.count;
    family.species.push(s);
    families.set(s.family, family);
  }
  return [...families.values()]
    .map((f) => ({ ...f, species: f.species.sort((a, b) => b.count - a.count) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function circle(lng: number, lat: number, radiusKm: number, steps = 64): number[][] {
  const earthRadiusKm = 6371;
  const angular = radiusKm / earthRadiusKm;
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const bearing = (i / steps) * 2 * Math.PI;
    const pointLat = Math.asin(
      Math.sin(latRad) * Math.cos(angular) +
        Math.cos(latRad) * Math.sin(angular) * Math.cos(bearing),
    );
    const pointLng =
      lngRad +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angular) * Math.cos(latRad),
        Math.cos(angular) - Math.sin(latRad) * Math.sin(pointLat),
      );
    return [(pointLng * 180) / Math.PI, (pointLat * 180) / Math.PI];
  });
}
