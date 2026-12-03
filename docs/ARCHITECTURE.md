# Architecture and flows

This guide follows the application from its checked-in data to the screen. It describes the current English-only implementation; [the roadmap](ROADMAP.md) records the deferred EN/JP toggle.

## Runtime pieces

```mermaid
flowchart LR
  G[sites.geojson] --> D[sites.ts: typed collection]
  D --> A[App.tsx: React state]
  D --> M[MapView.tsx: MapLibre]
  C[cityColors.ts] --> L[mapLayers.ts]
  G --> N[nearbySites.ts: Haversine and sorting]
  TS[transit-snapshot.json] --> TR[transit.ts: radius and ranking]
  TR --> A
  C --> LG[Legend]
  L --> M
  N --> A
  A -->|selected ID, visible IDs, nearby IDs, transit stops and route, tour stops| M
  A --> S[SiteSearch]
  A --> T[TourControls]
  A --> P[SiteDetail]
  A --> X[NearbyExplorer]
  M -->|marker click: site ID| A
  S -->|filter or result selection| A
  T -->|tour step| A
  P -->|Explore nearby| A
  X -->|radius or result selection| A
```

`App` owns the state. `MapView` creates one MapLibre map, one site GeoJSON source, one circle layer and one label layer. The tour adds a separate dashed line source and layer. React renders the controls and detail panel; the site markers themselves are MapLibre circles, not HTML elements.

## Opening the map

```mermaid
sequenceDiagram
  participant App
  participant MapView
  participant MapLibre
  participant OpenFreeMap
  App->>MapView: Render with all 30 visible IDs
  MapView->>MapLibre: Create map and request Liberty style
  MapLibre->>OpenFreeMap: Fetch style, tiles and glyphs
  MapLibre-->>MapView: load event
  MapView->>MapLibre: Add sites source, circles and labels
  MapView->>MapLibre: Fit bounds to all 30 points
```

Labels use `name_en` and appear at zoom 11 or above. The map uses the existing Noto Sans Regular font from the OpenFreeMap style.

## Finding and selecting a site

```mermaid
flowchart TD
  I[City filter or search text changes] --> F[matchingSites filters the 30 features]
  F --> V[App passes visible IDs to MapView]
  V --> C[MapLibre filters circles and labels]
  F --> R[SiteSearch lists matching sites]
  R -->|keyboard or pointer selection| X[App stores selectedSiteId]
  C -->|marker click| X
  X --> B[Selected circle grows from 7 to 11 px]
  X --> P[SiteDetail shows photo, credit, names and UNESCO facts]
  X --> E[Map eases to selected point]
  P -->|Close or Escape| Z[Clear selection; return focus to search]
```

Search checks English and Japanese names, ignoring case and Latin diacritics. City and text filters combine. Changing either filter clears the selection and ends an active tour. The always-visible matching-site list gives keyboard users a way to choose every site without manipulating the map canvas.

## Exploring nearby sites

```mermaid
flowchart TD
  P[SiteDetail: Explore nearby] --> A[App saves selected site as origin]
  A --> C[Clear city and text filters; end tour]
  C --> R[Choose 2, 5, or 10 km; default 5]
  R --> H[Haversine distance from GeoJSON points]
  H --> F[Exclude origin; include points within radius]
  F --> S[Sort by distance, then English name]
  S --> L[Ranked list with straight-line estimates]
  S --> M[Map outlines nearby circles in dark colour]
  L -->|Choose result| D[Exit nearby mode; open its detail panel]
  L --> W[Warn when either point is unverified]
```

The calculation uses the 30 checked-in points and does not request a routing service. It crosses city and UNESCO listing boundaries. MapLibre keeps each city's circle fill; a dark outline marks nearby sites and the larger circle marks the origin. For Kasugayama Primeval Forest, the point is unverified, so any distance involving it is flagged. Radius controls and result buttons work by keyboard.

The Transit view uses the same 2, 5 and 10 km choices, applied to saved pedestrian-route lengths. It lazily loads the checked-in snapshot. Only sites with desk-reviewed public access points have walking results; the reviewed snapshot covers Nijō Castle, Nishi Hongan-ji, Ninna-ji, Tō-ji and Tōdai-ji. The list groups boarding platforms into stops, ranks rail and bus separately, and shows up to 10 of each. Selecting a stop draws its saved route and enlarges its pin. The browser makes no OSM or Valhalla API requests.

```mermaid
flowchart LR
  O[Reviewed OSM site entrance] --> M[Valhalla pedestrian matrix]
  S[Reviewed OSM stop nodes] --> M
  M --> G[Nearest platform per stop group]
  G --> R[Valhalla route for selected groups]
  R --> J[Checked-in transit snapshot]
  J -->|lazy load| A[Transit panel and MapLibre layers]
  A -->|choose stop| L[Saved walking route line]
```

## Tour mode

```mermaid
flowchart LR
  F[Current matching sites] --> S[Start tour]
  S --> N[Select stop 1]
  N --> P[Previous / Next]
  P --> N
  N --> M[Move map and open detail panel]
  F --> L[Dashed stop-order line]
  P --> E[End tour]
  E --> C[Clear selection and line]
```

The tour follows the order of the checked-in GeoJSON after filtering. Its dashed line connects points directly to show sequence; it is **not** a walking, driving or transit route. With fewer than two stops, the line source contains no line feature.

## Data maintenance and deployment

```mermaid
flowchart TD
  P[photo-picks.json] -->|photos:fetch, Node only| W[Wikimedia Commons API]
  W --> G[sites.geojson with URL and credit]
  G -->|check:data| V[Validator]
  G -->|test:nearby| T[Distance and warning tests]
  Q[transit-reviewed.json] -->|transit:fetch, Node only| O[OSM node API and Valhalla]
  O --> X[transit-snapshot.json]
  X -->|check:transit| B
  V --> R[data-review.md]
  G --> B[Vite production build]
  B --> D[dist/]
  D -->|GitHub Actions on main| H[GitHub Pages]
```

`photos:fetch` is an offline maintenance command. It is not imported into the web app. The validator checks feature count, required fields, unique IDs and bounds, and warns about nearby points or an empty photo credit. GitHub Actions runs validation before building and publishing.

For source attribution, coordinate uncertainty and tomb-name mappings, see [data sources and review notes](data-sources.md). For exact student prompts and Codex reports, see [the prompt log](prompts/README.md).
