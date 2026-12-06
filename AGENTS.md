# Big Pond

Shows beachgoers which sea animals live at a coast and which ones to watch out for, at https://bigpond.feuer.dev. It is the web successor of the iOS app in [feuerdev/fish](https://github.com/feuerdev/fish). The plan and every product decision live in a Claude doc that Jannik keeps.

## Structure

- `spots/`: one JSON file per spot: names, URL slugs and "in <place>" phrases in English and German, the country, the OpenStreetMap relation (`osm`) and the sea area as a GeoJSON polygon. `pnpm areas <spot>` regenerates the area from the OSM boundary plus 10 km of sea. Spots without `osm` keep a hand-drawn area.
- `pipeline/`: the refresh script and its parts. It lists the animal species iNaturalist has around each spot (birds, insects, arachnids and amphibians left out), keeps the ones WoRMS marks as marine, fetches their sightings inside the spot's area, groups them by WoRMS family and adds common names and openly licensed photos.
- `content/danger.json`: the curated danger list. Each entry rates a WoRMS taxon yellow ("keep your distance") or red (can kill or seriously injure a swimmer) and covers every species below it. The most specific entry wins. Every entry needs a short line for cards (at most 36 characters) and a full reason, both in English and German, and at least one source that supports it. Red is only for animals that can kill or seriously injure a swimmer.
- `data/snapshots/`: one generated JSON file per spot. Never edit these by hand.
- `data/species.json`: the generated list of sea animals: every iNaturalist species checked against WoRMS, with the WoRMS tree of the marine ones and iNaturalist's English and German family names. The place refresh and the live map both use it to decide what counts as a sea animal. The site serves a slim version at `/species.json`. Never edit it by hand.
- `content/intros/<spot>.<lang>.md`: the one-sentence intro under each spot title.
- `data/observation-photos.json`: openly licensed photos picked from iNaturalist sightings for species whose default photo isn't open, keyed by iNaturalist id (`null` when none was found). `pnpm photos` fills in species that aren't in it yet; it isn't part of the refresh. Hand-picked and snapshot photos come first.
- `content/photos.json`: hand-picked photos for dangerous species, keyed by WoRMS id, in the snapshot photo format. Only CC0, CC BY, CC BY-SA or public domain.
- `content/excluded.json`: reviewed wrong records, each with the spot, the WoRMS id, a reason and a link. The site removes them from that spot's data.
- `content/families.json`: common names for WoRMS families, in English and German, that replace iNaturalist's names where those are missing or awkward.
- `src/`: the Astro site. Country pages only exist for countries with at least two spots.

## Data refresh

```sh
pnpm species            # rebuild the sea animal list worldwide (once a year, takes hours)
pnpm refresh            # all spots
pnpm refresh crete      # one spot
```

The refresh checks species missing from `data/species.json` against WoRMS and adds them, so the list and the spots stay in step. It applies the danger list, so run it again after changing `content/danger.json`. OBIS only contributes species that are on the danger list and that nobody photographed on iNaturalist.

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
