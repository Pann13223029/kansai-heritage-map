# Prompt

Phase 1 of 8: site data. Read AGENTS.md first. Do NOT render markers or build any UI. Data and tooling only.

## 1. Update AGENTS.md
- Add 3 photo fields to the schema: image_url (Wikimedia Commons file URL or null), image_credit (author + licence, or null), image_source_page (Commons page URL or null). If unsure, use null; never guess a URL.
- Add a "Prompt log" rule: every phase, save my exact prompt plus your final report to docs/prompts/phase-NN.md (two sections, "Prompt" and "Codex report"). Create docs/prompts/README.md explaining the folder in 3 lines.
- Add "Out of scope: Kii Mountain Range sites, Himeji and other Kansai listings."

## 2. Create src/data/sites.geojson (30 Point features)
Use exactly these sites. Don't add or drop any:
- Historic Monuments of Ancient Kyoto (inscribed 1994), 17: Kamigamo Shrine, Shimogamo Shrine, Tō-ji, Kiyomizu-dera, Enryaku-ji (city: shiga), Daigo-ji, Ninna-ji, Byōdō-in, Ujigami Shrine, Kōzan-ji, Saihō-ji, Tenryū-ji, Rokuon-ji (Kinkaku-ji), Jishō-ji (Ginkaku-ji), Ryōan-ji, Nishi Hongan-ji, Nijō Castle
- Historic Monuments of Ancient Nara (1998), 8: Tōdai-ji, Kōfuku-ji, Kasuga Taisha, Kasugayama Primeval Forest, Gangō-ji, Yakushi-ji, Tōshōdai-ji, Heijō Palace Site
- Buddhist Monuments in the Hōryū-ji Area (1993), 2: Hōryū-ji, Hokki-ji (city: nara)
- Mozu-Furuichi Kofun Group (2019), 3 representative tombs: Daisen Kofun, Kamiishizu Misanzai Kofun, Konda Gobyōyama Kofun (city: osaka)

For each site: kebab-case id, correct Japanese name, a 1–2 sentence description in EN and JA, the listing's UNESCO URL, and photo fields (null if unsure). Set coords_verified: true only if you are highly confident the point is on the site itself. Otherwise false.

## 3. Create scripts/validate-sites.mjs (plain Node, no new dependencies)
Add the npm script "check:data". The script must:
- fail if a required field is missing, an id is duplicated, or the feature count is not 30
- fail if a point is outside the Kansai box (lon 135.2–136.2, lat 34.3–35.3)
- warn if two points are closer than 100 m
- write docs/data-review.md: one table row per site with name, city, lat/lon, a Google Maps link (https://www.google.com/maps?q=LAT,LON), coords_verified and has_photo, so a human can spot-check quickly

## 4. Finish
Run `npm run check:data` and `npm run build`, and fix any failures. Save the prompt log. Commit "phase 1: site data". Reply in the AGENTS.md format, and include how many sites are coords_verified: false and how many have no photo.

# Codex report

**Done**  
Phase 1 complete: exactly 30 bilingual Point features. Committed as `phase 1: site data`.

**Files changed**  
GeoJSON, validator and tests, source notes, review table, project rules, roadmap, README, npm script, and exact prompt/report log.

**Commands run**  
`npm run check:data`, `node --test scripts/validate-sites.test.mjs` (5 passed), and `npm run build` all passed. Git commit created.

**Decisions I made**  
Used UNESCO component coordinates for 29 sites. **1 site has coords_verified: false**: Kasugayama Primeval Forest. **30 sites have no photo**; unverified photo fields remain null. Documented sources and tomb aliases. No dependencies or UI added. Existing bundle-size warning remains.

**Questions for you**  
None. The forest coordinate is flagged for human review.
