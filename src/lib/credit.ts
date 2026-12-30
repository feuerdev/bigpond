import type { Photo } from "../../pipeline/inat.ts";

const licenseLabels: Record<Photo["license"], string> = {
  cc0: "CC0",
  "cc-by": "CC BY",
  "cc-by-sa": "CC BY-SA",
  pd: "Public domain",
};

export function creditParts(photo: Photo): { name: string; license: string } {
  const attribution = photo.attribution.replaceAll("&amp;", "&");
  const named = attribution
    .replace(/^\(c\)\s*/i, "")
    .split(",")[0]!
    .trim();
  const uploader = attribution.match(/uploaded by (.+)$/)?.[1]?.trim();
  const name = named === "no rights reserved" && uploader ? uploader : named;
  const isFree = photo.license === "cc0" || photo.license === "pd";
  return { name: `${isFree ? "" : "© "}${name}`, license: licenseLabels[photo.license] };
}

export function shortCredit(photo: Photo): string {
  const { name, license } = creditParts(photo);
  return `${name} · ${license}`;
}
