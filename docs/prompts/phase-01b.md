# Prompt

Phase 1b: photos. Read AGENTS.md. Data only, no UI.

I added docs/photo-picks.json: Wikimedia Commons file names for each site, keyed by name_en (Hokki-ji has a category instead of a file).

1. Write scripts/fetch-photo-credits.mjs (plain Node 18+ fetch, no new dependencies) that, for each pick, calls the Commons API
   (action=query, prop=imageinfo, iiprop=url|extmetadata, iiurlwidth=800) and sets on the matching feature:
   - image_url = the 800px thumbnail URL
   - image_credit = "<Artist, HTML stripped> · <LicenseShortName>"
   - image_source_page = the file's description page URL
   For a "category" pick, use the first JPEG in that category (list=categorymembers, cmtype=file).
2. Match picks to features by name_en, ignoring case and diacritics. Report any pick or feature that doesn't match.
3. Licence rule: keep only CC BY, CC BY-SA, CC0 or Public domain. Anything else → leave the photo fields null and list it in your report.
4. Add npm script "photos:fetch". Run it once and commit the updated GeoJSON. The app must never call the Commons API at runtime.
5. Extend validate-sites.mjs: warn (don't fail) if image_url is set but image_credit is empty.

Run check:data and build, save the prompt log, and commit "phase 1b: photo credits". Reply in the AGENTS.md format with: photos filled X/30, licence rejects, unmatched names.

---

Follow-up:

docs/photo-picks.json is now in place. Continue Phase 1b exactly as instructed above. In the prompt log, include both my original prompt and this follow-up.

# Codex report

**Done**  
Photos filled **27/30**. Committed as `phase 1b: photo credits`.

**Files changed**  
Fetcher, validator, tests, GeoJSON, photo picks/report, review table, documentation, npm script, and prompt log containing both prompts.

**Commands run**  
`photos:fetch` (retried after rate limiting), `check:data`, 11 tests, and build. Validation, tests, and build passed; fetching reported missing artist metadata.

**Decisions I made**  
Licence rejects: **Daisen Kofun** and **Konda Gobyōyama Kofun** (“Attribution,” outside the allowlist). **Daigo-ji** remains null because Commons lacks `Artist`. Unmatched names: **none**. No UI, dependencies, or runtime API calls added.

**Questions for you**  
None; the three unresolved photos remain null.
