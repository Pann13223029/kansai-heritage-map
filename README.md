# Kansai Heritage Map

An interactive map of 30 UNESCO World Heritage component sites in Kyoto, Nara, Osaka and Shiga, built as a student project and a case study in prompting Codex.

**[Open the live map](https://pann13223029.github.io/kansai-heritage-map/)** · [Project roadmap](docs/ROADMAP.md) · [Architecture and interaction flows](docs/ARCHITECTURE.md) · [Data sources and review notes](docs/data-sources.md)

The map shows city-coloured sites, a searchable site list, a detail panel, a nearby explorer and an English-only tour. The line in tour mode shows stop order; it is not a travel route. An EN/JP toggle was planned but deferred.

Select a site and choose **Explore nearby** to see other sites within 2, 5 or 10 km. Results include all cities and UNESCO listings, sorted by distance. Distances are **straight-line estimates** between checked-in points, not routes or travel times. The forest's point is unverified, so results involving it carry a warning. Grouping nearby visits may reduce travel, but the map does not calculate environmental impact.

## Run locally

Use Node.js 22 or newer. The map and photos need an internet connection; OpenFreeMap requires no API key.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Before committing changes, run:

```sh
npm run check:data
npm run build
npm run lint
npm run test:nearby
node --test scripts/validate-sites.test.mjs scripts/fetch-photo-credits.test.mjs
```

`check:data` validates the 30 GeoJSON features and regenerates [the review table](docs/data-review.md). The build compiles TypeScript and creates `dist/`. `npm run preview` serves that production build locally.

## Follow the code

The app uses Vite, React, TypeScript, MapLibre GL JS directly, and plain CSS modules. It has no React map wrapper or UI framework.

| Start here | Purpose |
| --- | --- |
| [`src/App.tsx`](src/App.tsx) | Holds selection, city filter, search and tour state. |
| [`src/components/MapView.tsx`](src/components/MapView.tsx) | Creates the MapLibre map and updates its layers. |
| [`src/lib/mapLayers.ts`](src/lib/mapLayers.ts) | Defines circle and label layers and their filters. |
| [`src/lib/cityColors.ts`](src/lib/cityColors.ts) | Defines the four colours shared by markers and legend. |
| [`src/lib/nearbySites.ts`](src/lib/nearbySites.ts) | Calculates straight-line distances and sorts nearby results. |
| [`src/components/NearbyExplorer.tsx`](src/components/NearbyExplorer.tsx) | Shows radii, ranked results and coordinate warnings. |
| [`src/data/sites.geojson`](src/data/sites.geojson) | Checked-in site facts and photo credits. |
| [`src/types/site.ts`](src/types/site.ts) | Typed site schema used by the UI. |

[Architecture and interaction flows](docs/ARCHITECTURE.md) contains Mermaid diagrams of map startup, selection, nearby exploration, the tour, and publication.

## Edit site data

Each site is a GeoJSON Point with English and Japanese names and descriptions, its UNESCO listing, a source URL, a coordinate confidence flag and photo metadata. See [AGENTS.md](AGENTS.md) for the complete schema. Coordinates are reference points, not entrances. The separate Kasugayama Primeval Forest point remains unverified; see [data notes](docs/data-sources.md).

To update photos, edit the file or category picks in [`docs/photo-picks.json`](docs/photo-picks.json), then run `npm run photos:fetch`. That Node maintenance script retrieves thumbnail URLs and credits from Wikimedia Commons, writes [`docs/photo-fetch-report.json`](docs/photo-fetch-report.json), and updates the GeoJSON. The browser app never calls the Commons API. Review the report and run `npm run check:data` before committing. The current data has photos for 30/30 sites.

## Publish

Pushes to `main` run [the GitHub Pages workflow](.github/workflows/pages.yml): install dependencies, validate data, test nearby distances, build `dist/`, and deploy. Vite derives the repository path from `GITHUB_REPOSITORY` during the Actions build. The repository's Pages source is GitHub Actions.

The exact phase prompts and reports are in [`docs/prompts`](docs/prompts/README.md).
