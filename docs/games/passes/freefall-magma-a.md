# FREEFALL — MAGMA A: OVERDRIVE + CRUMBLING FLOORS (the rules pass — Dec 17 2026)

The owner's brief: `docs/games/plan.md` "FREEFALL — MAGMA A". The standing text: `docs/freefall.md` "MAGMA A".

## GROUP 0 — THE ROOM (the budget, never raised)
- FREEFALL's line was **618.5 / 620 KB** (45 modules / 46). The hunt for dead weight: every export of the graph's modules checked against
  every file in the repo (js · api · tests · scripts · the pages) and every declared name in each module against its own uses — **no dead
  code left** (the candidates were spread options + tiny constants that are used). The debug-only `?fps=2` BREAKDOWN stays: the WAKE pass
  and `freefall-play.mjs` still measure with it.
- So the room came from FIX A / FIX C's pattern: **94 long comments of FREEFALL's own view modules moved VERBATIM to `docs/freefall.md`
  "THE CODE NOTES — MAGMA A"** (a whole-line block ≥ 200 characters, a trailing comment ≥ 110) — the pure rules (`engine.js` · `tuning.js` ·
  `proof.js` · `tower-gen.js`) keep every word. THE PROOF: each changed file's TOKENS (acorn's tokenizer, comments aside) are identical
  before and after — the mover refuses to write otherwise. **618.5 → 587 KB (−30.7 KB); the line stays 620.**
