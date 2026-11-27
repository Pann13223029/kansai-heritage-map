# Kansai Heritage Map

A student project: an interactive map of UNESCO World Heritage component sites in Kyoto, Nara and Osaka. The project will also be a case study on prompting Codex, so keep code clean, typed and easy for university students to read.

## Stack and scope

- Vite + React + TypeScript.
- Use maplibre-gl directly; no React map wrapper library.
- Basemap: OpenFreeMap Liberty at https://tiles.openfreemap.org/styles/liberty (free, no API key).
- Configure MapLibre with `setWorkerUrl` and the Vite worker URL import from `maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url`.
- Plain CSS with CSS modules; no UI framework.
- Deployment target: GitHub Pages (Phase 7).
- Never add a dependency without asking first.
- Out of scope: Kii Mountain Range sites, Himeji and other Kansai listings.
- Follow docs/ROADMAP.md. Implement only the requested phase. Keep README.md and docs/ARCHITECTURE.md aligned with behavior changes.

## Site data

Site data will live in `src/data/sites.geojson` as GeoJSON Point features. Each feature has these properties:

- `id`
- `name_en`
- `name_ja`
- `city`: `kyoto | nara | osaka | shiga`
- `listing`: official UNESCO property name
- `inscribed_year`
- `description_en`
- `description_ja`
- `unesco_url`
- `coords_verified`: boolean
- `image_url`: Wikimedia Commons file URL or null
- `image_credit`: author + licence, or null
- `image_source_page`: Commons page URL or null

If unsure about a photo URL or credit, use null; never guess a URL.

Never invent facts silently. If unsure of a coordinate or fact, set `coords_verified: false` or leave a TODO comment. JSON cannot contain comments, so use a TODO in accompanying documentation for uncertain facts in GeoJSON.

## Code and completion rules

- Keep components small (under approximately 150 lines), typed, and free of `any`.
- Every task ends with `npm run build` passing and a git commit named `phase N: ...`.
- Final replies must be at most 150 words, contain no full file contents, and use these headings in this order: **Done** / **Files changed** / **Commands run** / **Decisions I made** / **Questions for you**.

## Prompt log

Every phase, save the user’s exact prompt plus the final report to `docs/prompts/phase-NN.md` (zero-padded phase number), with two sections: `Prompt` and `Codex report`.
