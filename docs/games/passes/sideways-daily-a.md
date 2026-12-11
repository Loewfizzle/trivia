# SIDEWAYS — DAILY A: THE DAILY ON THE SERVER + THE RUN PATH (ships HIDDEN) — Dec 11 2026

The owner's decisions: `docs/games/plan.md` "THE SIDEWAYS DAILY (Dec 11)" (Step 0, dcf21dcc). The area's doc: `docs/sideways.md` "THE DAILY".
The templates: FREEFALL DAILY A (`freefall-daily-a.md` — 3 tries, THE HELD TRY, EXACT RESUME, THE ROOM WINS' free hold) + JAYWALK J3 (THREE
TRIES ALL DAY) + GLOW WORDS DAILY A (`glow-daily-a.md` — THE PAIR SCHEDULE). The row `config.js#DAILIES.sideways` ships `on: false` (no
`liveFrom`) — nothing of it is reachable on the live site; on the emulators it opens with `DAILY_TEST=1 DAILY_TEST_OFF=sideways`.

(the pass is in progress — the sections below are filled group by group)

## WHAT WAS BUILT
- **G1 — THE PAIR SWITCH, PER PAIR:** a pair = the rows sharing an `order` with `days` (`core/daily.js#pairOf` · `pairLiveIn`, PURE); each pair's
  `days` turn on when ITS OWN rows are all live (`api/_lib/dailies.js#pairLiveOn(day, id)` — `liveFor` asks per row; `livePairs(day)`). COAST CLEAR
  / GLOW WORDS unchanged; THE DROP `days` [0, 2, 4, 6], SIDEWAYS [1, 3, 5], order 3 (its row right under THE DROP's), THE DROP's purple ink +
  THE CHEVRONS (`ticket-art.js`), `measure: 'corners'`. `today`'s `pair` = THE GLOW WORDS PAIR (the week help's PAIR_RULE names it).
  `weekly.js#weekRule`: SIDEWAYS 3 / 2 always; THE DROP 3 / 2 from `SW_PAIR_FROM` (SIDEWAYS' go-live week — none yet: 5 / 3). Note: with the
  owner's day lists Sunday has NEITHER newer game (GLOW WORDS Tue · Thu · Sat, SIDEWAYS Mon · Wed · Fri — 3 + 3 of 7): never both on one day.
