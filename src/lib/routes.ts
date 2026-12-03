import { countryCodes, spots } from "./data.ts";
import { countries } from "./countries.ts";
import type { Lang } from "./i18n.ts";

export function slugPaths(lang: Lang) {
  return [
    ...spots.map((spot) => ({
      params: { slug: spot.slug[lang] },
      props: { spot, code: undefined },
    })),
    ...countryCodes.map((code) => ({
      params: { slug: countries[code]!.slug[lang] },
      props: { spot: undefined, code },
    })),
  ];
}
