# Kansai Heritage Map

A student project mapping UNESCO World Heritage component sites in Kyoto, Nara and Osaka.

## Development

```sh
npm install
npm run dev
```

```sh
npm run build
npm run preview
```

Built with Vite, React, TypeScript, and MapLibre GL JS. Styling uses plain CSS modules, with global viewport sizing in `src/index.css`.

Phase 0 displays only the OpenFreeMap Liberty basemap and navigation controls, centered at longitude 135.65, latitude 34.85, zoom 8.5. Basemap resources require an internet connection; no API key is needed. MapLibre's default attribution is retained.

See [the roadmap](docs/ROADMAP.md) for upcoming phases and [AGENTS.md](AGENTS.md) for project rules. GitHub Pages deployment will be configured in Phase 7.

## Site data (Phase 1)

`src/data/sites.geojson` contains the 30 requested Point features. Data is not yet rendered on the map.

```sh
npm run check:data
node --test scripts/validate-sites.test.mjs
```

The validator checks the schema, feature count, IDs, and Kansai bounds, warns about points less than 100 metres apart, and regenerates [the review table](docs/data-review.md). See [source and uncertainty notes](docs/data-sources.md) before using coordinates or adding photographs.

Exact phase prompts and final reports are kept in [docs/prompts](docs/prompts/README.md), beginning with Phase 1.

## Photo credits (Phase 1b)

Run `npm run photos:fetch` with Node 18+ to resolve the picks in `docs/photo-picks.json` against the Wikimedia Commons API. This is an offline data-maintenance command; application code never imports it or calls the Commons API.

The command requests 800px thumbnails and strips HTML from artist metadata. It accepts only CC BY, CC BY-SA, CC0, or Public domain, and leaves rejected or incomplete records null. Category picks select the first JPEG in ascending Commons category sort-key order, following pagination. It writes `docs/photo-fetch-report.json` with resolved files, licence rejects, unmatched names, and errors. Network requests are paced and rate-limit responses are retried; the import may take several minutes. Missing metadata or unmatched names produce a nonzero exit status after saving the report and usable results.

Run `npm run check:data` after importing to refresh the review table. An empty credit for an existing photo warns; an absent required property still fails validation.
