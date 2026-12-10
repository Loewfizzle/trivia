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

## THE NUMBERS
- **THE BLOCKLIST:** 3,650 seeds → at most **44** attempts (DAILY A 48), **3.6** on average (~6), never the fallback; 365 days → at most **19** (32),
  re-rolled on 291 days; words per grid min 60 · median 77 · max 165. The max moved only a little: the RUDE 3-letter words (ASS · SEX · TIT) the owner
  keeps rolling for are most of the rolls.
- **THE CAP (50 %):** the possible points p10 80 · median 106 · p90 177 → the cap 40 · 53 · 89 points — **a median grid: 53 points ≈ 40 words = 100**.
  The honest bots' DAILY POINTS (medians): casual 53 · good 68 · great 83 · ace 97.
- **60 FPS** (390 × 844 @3, 4× CPU, swiping): 422 frames · p50 16.7 · p95 16.8 ms · 0 over 20 ms; the reviewer's own run: night 1,032 / day 1,037
  frames, p99 16.8 ms, 0 over 20 ms (headless desktop Chromium — not a phone's GPU).

## THE FRESH-EYES REVIEW (a separate agent that never saw the build — shots at dsf 3, both looks, 375 / 390 / 430 / 1440)
Fixed: the word's glow clipped to a hard box (`.gl-word` overflow) · the day's long-word green 3.8 : 1 → #17611a · ADMITTED touched its line at
375 × 667 · the share's single-count bars were capsules (radius ≤ a quarter of the bar, a taller floor) · the swiped letters washed out under the
flash (kept lit through it + the unlit glass opaque) · the rail read as a strikethrough (lower, dimmer) · the FOUND list clipped hard (a fade) · the
table read tan (a paler wash) · the mark's tiles (a dim glass edge by night, a warm cream edge by day) · a lone "big." (text-wrap: pretty) · a
texture seam at 1440 (the grounds `cover`). Left, named: below.

## THE CALLS I NAMED (yours to overrule)
1. BREAST / BREASTS stay MILD (never score); only the BREAST- compounds play.
2. THE RULES CARD's 3 visits are counted per PHONE (`gl:visits`); the "?"-opened card has a BACK.
3. No FINISH-early button — the run is the 80 s (‹ leaves it running; the ticket says RESUME and goes straight back in).
4. The first press takes a tile anywhere on its face; the swipe's later tiles need the inner 60 %.
5. COAST CLEAR's weekly board turns to best 3 / ranked from 2 from THIS week (Mon Dec 7) — mid-week, as you asked.
6. The tile notes: a major pentatonic from a little under each file's note; the night adds a soft buzz under the pluck.

## THE FINAL RUN (the Beelink; FRESH emulators for the browsers, fresh again for rules + /api)
- unit **3,499 / 3,499** (+ `tests/glow-play.test.mjs` 11) · rules **123 / 123** · /api: daily-glow **10** · daily-module 24 · daily-week 8 · coastclear 17 ·
  password 11 · daily-release 12 · daily-jaywalk 9 · daily-freefall 12 · daily-highrise 11 · daily-drop 16 · progression 10 · backup 2 · share-card 5 ·
  server **87 / 87**
- browsers (`DAILY_TEST=1 … 5173`; GLOW's on `… DAILY_TEST_PAIR=off DAILY_TEST_OFF=glow … 5174`): **e2e-daily 176 / 176 (FIRST)** · e2e-jaywalk-daily-run
  90 / 90 · **e2e-glow-daily-b 27 / 27** · e2e-highrise-daily ALL GREEN · e2e-highrise-daily-b 25 / 25 · e2e-freefall-daily ALL GREEN · e2e-coastclear
  (FAST) 43 / 43 · e2e-password 41 / 41 · e2e-this-week 79 / 79 · smoke 36 / 36.
- Not run: the harbor groups (no city file touched — boot files changed by a line each: config.js's row, marks.js's mark; THE BOOT BUDGET 122 modules /
  2,060 KB, nothing raised).
- Shots: `Downloads\NEON\glow-daily-b\` (r1–r3 · cast · review · final\shots). Every server this pass started is stopped except Ben's plain :5190
  (started by this pass — it was not running — and LEFT RUNNING for the links).

## OPEN FOR BEN
1. **THE RULES:** GLOW WORDS needs DAILY A's file live — `Downloads\NEON\database.rules.dec8-glow-a.json` (this pass added none). Not published = every
   word's write refused = 0 points a run. NOT MEASURED from here.
2. **THE CARDS' ART** (THE LONG WORD · FORTY) — the next pass; it empties `api/_lib/catalog.js#ART_PENDING` (earned + remembered until then).
3. **Re-check the 50 % cap** after a week of real play (your word).
4. Seen by the reviewer, shared by every daily (not changed here): ADMITTED stamped above YOUR SCORE IS BEING CHECKED on a held run · the day look's
   main button is the dailies' day blue (not the house pink) · a ticket's "DAILY BEST · 36 POINTS" can break after the dot.
