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
