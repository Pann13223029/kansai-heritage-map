# Prompt

continue

# Codex report

**Done**  
Phase 4 adds city filtering and English/Japanese name search. The map's circles and labels show only matching sites, and search results can select a site.

**Files changed**  
Added SiteSearch, its CSS module, and matching logic; updated App, MapView, map layers, and roadmap.

**Commands run**  
`npm run check:data`, `npm run build`, and `npm run lint` passed. Committed as `phase 4: filter and search`.

**Decisions I made**  
Search ignores case and diacritics. Filters combine city and name, and the detail panel closes if its site is filtered out. No dependency was added.

**Questions for you**  
None.
