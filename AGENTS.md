# Big Pond

Shows beachgoers which sea animals live at a coast and which ones to watch out for, at https://bigpond.feuer.dev. It is the web successor of the iOS app in [feuerdev/fish](https://github.com/feuerdev/fish). The plan and every product decision live in a Claude doc that Jannik keeps.

## Structure

- `spots/`: one JSON file per spot: names and URL slugs in English and German, and the sea area as a GeoJSON polygon.
- `pipeline/`: the refresh script and its parts. It lists the animal species iNaturalist has around each spot (birds left out), keeps the ones WoRMS marks as marine, fetches their sightings inside the spot's area, groups them by WoRMS family and adds common names and openly licensed photos.
- `content/danger.json`: the curated danger list. Each entry rates a WoRMS taxon yellow ("look, don't touch") or red (can kill or seriously injure a swimmer) and covers every species below it. The most specific entry wins. Every entry needs a reason in English and German and at least one source that supports it. Red is only for animals that can kill or seriously injure a swimmer.
- `data/snapshots/`: one generated JSON file per spot. Never edit these by hand.

## Data refresh

```sh
pnpm refresh            # all spots
pnpm refresh crete      # one spot
```

The refresh applies the danger list, so run it again after changing `content/danger.json`. OBIS only contributes species that are on the danger list and that nobody photographed on iNaturalist.

A refresh is manual and takes a few minutes per spot, because iNaturalist allows about one request per second. Taxonomy lookups are cached in `.cache/`. Species lists, sightings and the OBIS checklist are fetched fresh every time. Review the snapshot diff before committing it.

Only photos under CC0, CC BY, CC BY-SA or public domain end up in snapshots, so that the site can carry ads or affiliate links later.

## Verification

| Change             | Run                                                                |
| ------------------ | ------------------------------------------------------------------ |
| Any code           | `pnpm check`                                                       |
| Pipeline behaviour | also `pnpm refresh <spot>` for one spot and read the snapshot diff |
| Only Markdown      | `pnpm lint`                                                        |

The PR description has a Verification section: the head commit, each command with its result, and what you checked by hand.

## Tests

Automated tests cover critical paths only: area checks, the species and family grouping, the marine filter, the quality gate, danger tiers, the danger list's completeness and photo licences. Tests never call the real APIs.
