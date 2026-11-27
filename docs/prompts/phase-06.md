# Prompt

continue

Follow-up:

build only EN for now for token and time efficiency

# Codex report

**Done**  
Phase 6 adds an English-only tour through the currently visible sites, with previous/next controls and a stop-order line. Phase 5 language switching remains deferred.

**Files changed**  
Added tour controls and styles, updated App and MapView, and marked Phase 6 done in the roadmap.

**Commands run**  
`npm run check:data`, `npm run build`, and `npm run lint` passed. Committed as `phase 6: English site tour`.

**Decisions I made**  
The line shows stop order and is explicitly labelled as not a travel route. Changing filters ends the tour. No dependencies were added.

**Questions for you**  
None.
