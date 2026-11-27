# Prompt

Phase 2 of 8: markers. Read AGENTS.md first. Do NOT build the detail panel, filters or i18n yet.

## 0. Photo fix (do this first)
In scripts/fetch-photo-credits.mjs: add "Attribution" to the licence allowlist, and when Artist is missing, use "Public domain" (if that is the licence) or the uploader's name as the credit. Rerun photos:fetch. Expect 30/30.

## 1. Markers
- Load src/data/sites.geojson as one GeoJSON source, drawn as one MapLibre circle layer. No HTML markers, no new dependencies.
- Colour by city using src/lib/cityColors.ts as the single source of truth (later phases reuse it). Use colour-blind-safe colours: kyoto #E69F00, nara #56B4E9, osaka #009E73, shiga #D55E00.
- Circles: radius about 7 px, white 2 px stroke. Labels (name_en) appear at zoom ≥ 11. Use a font that already exists in the OpenFreeMap style's layers.
- On load, fit the map to all sites with padding.
- Hovering shows a pointer cursor. Clicking a marker stores selectedSiteId in React state (lifted to App) and makes that circle visibly bigger. No panel yet; Phase 3 uses this state.
- Add a small legend (bottom-left) built from cityColors.ts.

## 2. Structure
- Map logic lives in small files: src/components/MapView.tsx, src/components/Legend.tsx, src/lib/mapLayers.ts (layer and paint definitions), src/types/site.ts (Site type matching the GeoJSON schema).

## 3. Finish
Run check:data and build. Save the prompt log. Commit "phase 2: markers". Update ROADMAP.md. Reply in the AGENTS.md format with: photos X/30 and anything that looked wrong on the map (overlapping or misplaced points).

---

Follow-up:

continue

# Codex report

**Done**  
Phase 2 committed as `phase 2: markers`. Photos: **30/30**.

**Files changed**  
MapView, Legend, city colours, layer definitions, Site types, App selection state, photo importer/data, roadmap, documentation, and prompt log.

**Commands run**  
`photos:fetch`, `check:data`, 12 tests, build, and lint passed.

**Decisions I made**  
One GeoJSON source and circle layer; labels start at zoom 11. Selection enlarges circles from 7px to 11px. No dependencies added.

Overview overlaps appeared around Kyoto, Uji, and Nara; no obvious regional outliers. Kasugayama's coordinate remains unverified. Zoomed labels were not conclusively visually checked because browser zoom actions stopped responding.

**Questions for you**  
None.
