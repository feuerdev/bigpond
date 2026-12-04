import { familySlugs, hubCodes, snapshotOf, spots } from "./data.ts";
import { countries } from "./countries.ts";
import type { Lang } from "./i18n.ts";

export function slugPaths(lang: Lang) {
  return [
    ...spots.map((spot) => ({
      params: { slug: spot.slug[lang] },
      props: { spot, code: undefined },
    })),
    ...hubCodes.map((code) => ({
      params: { slug: countries[code]!.slug[lang] },
      props: { spot: undefined, code },
    })),
  ];
}

export function familyRoutes(lang: Lang) {
  return spots.flatMap((spot) => {
    const snapshot = snapshotOf(spot);
    const slugs = familySlugs(snapshot, lang);
    return snapshot.families.map((family) => ({
      params: { slug: spot.slug[lang], family: slugs.get(family.aphiaId)! },
      props: { spot, family },
    }));
  });
}
