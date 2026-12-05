import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createGetJson } from "./http.ts";
import type { License, Photo } from "./inat.ts";
import type { Snapshot } from "./snapshot.ts";

const root = join(import.meta.dirname, "..");
const outFile = join(root, "data", "observation-photos.json");
const openLicenses = ["cc0", "cc-by", "cc-by-sa"];

type ObservationPage = {
  results: {
    user: { login: string; name?: string | null };
    photos: { id: number; url: string; attribution: string; license_code: string | null }[];
  }[];
};

const snapshotDir = join(root, "data", "snapshots");
const snapshots = await Promise.all(
  (await readdir(snapshotDir)).map(
    async (file) => JSON.parse(await readFile(join(snapshotDir, file), "utf8")) as Snapshot,
  ),
);
const chosen = JSON.parse(await readFile(join(root, "content", "photos.json"), "utf8")) as Record<
  string,
  Photo
>;
const missing = [
  ...new Set(
    snapshots.flatMap((s) =>
      s.families.flatMap((f) =>
        f.species.filter((sp) => !sp.photo && !chosen[sp.aphiaId]).map((sp) => sp.inatId),
      ),
    ),
  ),
].sort((a, b) => a - b);

let found: Record<string, Photo | null> = {};
try {
  found = JSON.parse(await readFile(outFile, "utf8")) as Record<string, Photo | null>;
} catch {
  found = {};
}
const save = () => writeFile(outFile, `${JSON.stringify(found, null, 1)}\n`);

const getJson = createGetJson(join(root, ".cache"));
const todo = missing.filter((id) => !(id in found));
console.log(`${missing.length} species without an open photo, ${todo.length} to look up`);
for (const [index, inatId] of todo.entries()) {
  const params = new URLSearchParams({
    taxon_id: String(inatId),
    photo_license: openLicenses.join(","),
    quality_grade: "research",
    order_by: "votes",
    per_page: "5",
  });
  const page = (await getJson(
    `https://api.inaturalist.org/v1/observations?${params}`,
  )) as ObservationPage;
  const pick = page.results
    .flatMap((o) => o.photos.map((photo) => ({ photo, user: o.user })))
    .find(({ photo }) => openLicenses.includes(photo.license_code ?? ""));
  const photo = pick?.photo;
  const uploader = pick && (pick.user.name || pick.user.login);
  found[inatId] = photo
    ? {
        url: photo.url.replace("/square.", "/medium."),
        attribution:
          photo.license_code === "cc0"
            ? `${photo.attribution}, uploaded by ${uploader}`
            : photo.attribution,
        license: photo.license_code as License,
        source: `https://www.inaturalist.org/photos/${photo.id}`,
      }
    : null;
  if (index % 100 === 99) {
    await save();
    console.log(`${index + 1} of ${todo.length}`);
  }
}
await save();
const photos = Object.values(found).filter(Boolean).length;
console.log(`${photos} of ${Object.keys(found).length} species now have an open photo`);
