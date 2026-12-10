# GLOW WORDS DAILY B — THE LOOK, THE SCREENS, THE SHARE, THE SCHEDULE — LIVE THU DEC 10 (Dec 9–10 2026)

The owner's decisions: `docs/games/plan.md` "GLOW WORDS — DAILY B (Dec 9)" (Step 0, 495a37c8). The area's doc: `docs/glow.md` ("THE PLAY SCREEN", "THE
SOUNDS", "THE TESTS"). Built on DAILY A (014092af). The inbox: no entry addressed to this pass (read at the start, after each group's commit, before
the final tests). The lab export (226 marks): no open FIX.

**GOES LIVE: Thursday Dec 10 2026** — `config.js#DAILIES.glow.liveFrom = 'd20261210'` (THE GO-LIVE IN CODE — the day's line, so this deploy is live at
once even after 4 am; before 4 am Eastern it opens at 4:00 by itself). THE PAIR SCHEDULE on with it (COAST CLEAR Mon · Wed · Fri · Sun, GLOW WORDS
Tue · Thu · Sat); COAST CLEAR + GLOW WORDS weekly boards = best 3 / ranked from 2 from THIS week (w20261207).

**RE-PUBLISH: no new rules file** (this pass changed no rule). GLOW WORDS NEEDS DAILY A's rules live (`Downloads\NEON\database.rules.dec8-glow-a.json`
— `dly/glow/{day}/w/{uid}`): without them every word's write is refused and a run scores 0. NOT MEASURED from here (no Firebase login on the Beelink).

## WHAT WAS BUILT
- **G0 — THE SERVER FIXES:** THE BLOCKLIST's two tiers (`api/_lib/glow-block.js` — RUDE = `BLOCK_IN/START/WORDS`: never a word + never traceable ·
  MILD = `MILD_START/WORDS`: never a word, may show); NAKED, GROIN, the BREAST- compounds play (BREAST / BREASTS stay MILD — the named call); the list
  60,740 words (524 blocked). THE POINTS CAP = 50 % (`rules.js#CAP_SHARE`).
- **G1 — THE PLAY SCREEN** (`js/games/glow/daily-run.js` · `board.js` · `play.js` · `sign.js` · `sfx.js` · `css/glow.css`): THE TITLE SIGN (night neon
  sign / day enamel plaque, in code), the welcome + THE RULES CARD (first 3 visits; OK calls START), the run (hit zones, the path under the letters —
  one 1× canvas glow + an SVG core, every moment on transform / opacity), the timer (night's draining tube / day's bar), FOUND, the end card = the
  server's verdict. Grok's kit baked by `scripts/build-glow-assets.py` (fonts subset WOFF2 ~8 + 4 KB, textures 104 / 9 / 49 KB, ten sounds mono 96
  kbps, the buzz 12 dB down + faded); ONE gain table; THE SHORT-OUT made in code; the tile notes up a pentatonic per letter (`js/daily/sfx.js` learned
  `rate` + `shape`). The Credits: every kit file + SCOWL, shown once the daily is LIVE (`credits.js#shownFor`).
- **G2 — THE TICKET, THE SHARE, THE BOARDS:** the mark (`core/marks.js#MARKS.glow`; a tube's own `day` ink — `ticket-art.js#markArt`), the ONE-try
  RESUME (`today-logic.js`), SHARE TODAY's section + the own card (`daily-share.js` — five word-length bars), TAP THE FINISHED TICKET (`end-sheet.js`),
  THIS WEEK's pair rule from the go-live's own week (`core/weekly.js#pairFrom`).
- **G3 — GO LIVE:** `liveFrom`; the tests rewritten to the live truth (none deleted): `tests/glow.test.mjs` (Thu Dec 10 = GLOW WORDS, Fri = COAST
  CLEAR, PAIR_FROM w20261207), `daily-glow.test.mjs` (3:59 / 4:00 am, a deploy at noon Thursday, the count the same every day; its grid re-pinned:
  the two tiers re-roll less). `DAILY_TEST_PAIR=off` — the emulators keep both halves every day (browser tests on ANY date).
- **THE CARDS (the owner):** THE LONG WORD + FORTY earned + remembered from go-live; SHOWN only when their art lands — `catalog.js#ART_PENDING`
  keeps them out of THE SHOW (a phone never learns of them; the art pass empties the list).
