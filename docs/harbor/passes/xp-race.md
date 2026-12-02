# THE XP SCREEN + THE RACE + WHERE IT CAME FROM — a city pass (Dec 1 2026)

RE-PUBLISH: nothing (no rules change). The owner's decisions: `docs/harbor/decisions.md` "THE XP SCREEN + THE RACE + WHERE IT CAME FROM"; the notes:
`docs/harbor/plan.md` "OWNER'S NOTES — DEC 1 2026 (evening)". The inbox: Nov 30 2:15 pm (THE XP SCREEN) · Dec 1 7:47 pm (the champion's show) · 7:50 +
8:05 pm (THE RACE) · 8:09 pm (the champion box's words) · the owner's 8:20 pm WHERE IT CAME FROM (the prompt). THE LAB: no open FIX marks.
Shots (out of git): `Downloads\NEON\xp-race\` — `r1-` / `r2-` / `r3-` = the refine rounds.

## GROUP 0 — THE BOOT CLEANUP's three cloud reds (094e9b17)
1. **e2e-harbor · show — TWO PAGES, ONE FACE** ("A shows highrise, B holdem-open, the clock's face 1"): NOT the clock. A face joins the rotation only once ITS
   picture has decoded (`scene.js#triFacesNow`, CITY F) — page B was still warming its row faces, so it turned between TWO faces (JAYWALK · HOLD'EM) while A
   turned between FOUR: turn 224521329 → n % 4 = 1 = HIGH RISE on A, n % 2 = 1 = HOLD'EM on B. The check now waits until both pages turn between the SAME
   faces (≤ 30 s) and names both lists. 4 / 4 locally (A + B on 4 faces each).
2. **e2e-harbor · holiday — THE CLIMB HOME** (a known flake: LOAD FIX, OC1, SHELL 2.0 B2, LOBBY 2A, THE CHRISTMAS PROMENADE): proven by the design's own
   numbers — the SECOND spider is tapped ~6 s after the first, its trip runs up to drop 2.3 + land 0.55 + crawl 15 + climb 3.4 + the turn home ≈ 2.4 ≈ 24 s,
   and a scare on the word (the tired tube every ~25 s) holds a crawling trip 5–7 s more; the 24-s wait (started once the FIRST reeled) ended before that
   on a slow cloud box. The condition is unchanged; the wait covers the trip the code allows (40 s) and a red names both spiders' state. 4 / 4 locally.
3. **/api — THE HELD WINNER** (not ok 83, "jaywalk: the fixture (79 · 40 · 12; [])"): DATE-BOUND. The HTTP case leaves the test clock at the REAL now; since
   Dec 1 17:00 UTC (V2_DAY) `onV2Day()` no longer pins it, so every fixture seed is today's — that run's JAYWALK seed gave a script run the judge did not
   hold (79 lanes). Both runs of the day (e8c9ad2f green, 094e9b17 red) were past V2_DAY: a coin flip. The fixture is now SEARCHED for the shape the case
   needs (a held first, an honest 2nd, 3rd — `play(build, want)`, like the bad-row search it already had); the server's checks are untouched. server 83 / 83.

## GROUP 1 — THE XP SCREEN = A + B (`js/progress/moment.js` + `css/progress.css` "THE XP SCREEN = A + B")
The same builder for every game, rebuilt: full screen; the game's name big + the mode in pink (SOLO RUN alone — `placeLine`'s solo line is the score or
nothing, never "Just you"; a match: MATCH N · the placing + its line); THE LEVEL RING (`levelRing()`: two arcs — what you had, this run's bright segment —
each two half-discs rotating into half-clips (transform only; a half at 0° is hidden: an anti-aliased hairline otherwise), a soft flash as the fill
lands; a level-up completes the ring → the held takeover (unchanged) → the number ROLLS); +XP big (the breakdown only with 2+ lines); the rank in gold +
tagline; THE STREAK (the house flame — the old moment built the WAITING flame and only changed its class, so it never looked lit: the LIT flame now
replaces it at the ignite; N-NIGHT STREAK; seven circles); THE NEXT UNLOCK (a plain "?" card — the phone never knows the next reward, so "something new
for your collection", never "a new card"; "n levels"); ONE pink CONTINUE. Rows keep their place from the first frame; the ring sits in a size container
(cqh) and takes the room left. 375×667 (the fullest — four lines, an unlock, +1 MORE) → 430×932: no scroll (probe: scrollHeight = clientHeight).
**Called + named:** the flame is the house's ONE flame (the owner's pink tube pick, `flame-art.js`) — not the mockup's orange one; the ring's colours pink
+ a pale pink segment; the takeover keeps its gold (a level-up's existing moment). Tests: e2e-profiles 148 / 148 (its words follow: 1-NIGHT STREAK,
NEXT UNLOCK · LV n, the ring replaces the bar check, a solo run's line).

## GROUP 2 — THE RACE + THE CHAMPION BOX's WORDS
- `js/board/view.js`: TABS = race · xp · freefall · jaywalk · highrise · dailies · overclock · prism · holdem; the default THE RACE. `paintRace()` hides the
  period + the picker + YOUR foot line, paints "WIN THE WEEK · TAKE THE CROWN" + the week's blocks from `js/daily/week-tab.js` (`raceOnly`, `help`, `fetch`)
  — ONE builder with THE DAILIES' THIS WEEK. Fresh on every open / tap (`race.refresh()`; the kept answer `ns:bd:race` painted first with UPDATING), no poll.
- The app (signed in): `api('daily', { action: 'week' })` — YOUR row under the 10. /board (no sign-in) + a phone with no profile: **GET /api/board?race=1**
  (`api/board.js#raceQuery` → `api/_lib/week.js#raceView`: the champion + the top 10, public faces through ROW_KEYS + `t`, never a pid — daily-week.test).
- `week-tab.js`: REIGNING CHAMPION · WON <dates>; `noteChampion(w.champ)` — the champion's card wears THE CHAMPION LOOK on any screen this answer paints
  (it didn't on /board); the "?" (`helpButton` → `week-help.js`), its own 44-pt tap area top-right of THE RACE box; `weekSheet()` loads css/daily.css for THE
  BOARD (the same `data-dy` link). css/board.css: the blocks' NIGHT tokens on `.bd-race` (THE BOARD is the night hall in both looks) + the day rules undone.
- Tests: wk-board-taps (the nine tabs + opens on THE RACE), e2e-this-week 79 / 79 (the new words), daily-week 8 / 8 (+ THE RACE on /board), the tab-order
  unit pins (five files) follow the owner's order.

## GROUP 3 — THE CHAMPION'S ANNOUNCEMENT: START QUICK, SEEN ONCE SEEN STARTING
`champ.show`: settle 6 → 3, gap 90 → 0 (a legendary holds it only when due in the show's own time), seen 5. The pieces warm WHILE it settles (the F-22
model / the TR-3B / the finale's engine); NOTHING STARTS COLD's gate unchanged. SEEN = 5 s of the show's own pieces on screen (`piecesAt`: the jets'
typing by day, the finale / the TR-3B by night), the page visible + the city bare (`visibleStep`, a frozen tab adds ≤ 0.5 s) — never as it begins,
no longer at the name (`nameWindow` / `nameSeen` removed). PLAYED (/admin) is counted at the same moment; CLEAR MY SEEN unchanged.
champsky: SEEN at 5.0 visible s (before the drones) · cut at 3.07 s (a reload) = not seen + the next visit tries again · a covered start: 7 s under a
sheet count 0 s, bare again → seen · THE OWNER'S MONDAY's day show seen < 30 s after the reveal (was ~60 s to the name).

## GROUP 4 — WHERE IT CAME FROM (docs/vault.md "WHERE IT CAME FROM")
`api/_lib/item-source.js#itemSource` (server, pure, every catalog item — `tests/item-source.test.mjs`) → `src` on an OWNED item's display row only
(`catalog.js#displayOf`; `me` carries the starter set's too). `js/vault/source.js`: CUSTOMIZE's tile line, the held card's HOW YOU GOT IT · HOW RARE
(`openFullCard`'s `foot`), a held emblem / glow / tube → THE SHEET. YOU: ACHIEVEMENTS · N EARNED › → THE TROPHY CASE. `owners.js#pctOf` keeps one decimal
under 1 % → "<1%" (`core/pct.js#pctShort`; the trophy case's `pctLine` too). **Called + named:** a held emblem / glow / tube opens a sheet (they have no
full card); the achievement's line is shown as the catalog has it ("PHOTO FINISH — Won by a single point."); the dev card's tile says DEV alone.

## LOOK REVIEW
XP screen: r1 → r2 (the hairline, the lit flame, the rows' sizes) → r3 (375×667's fullest fits) · solo / match / a level-up, FREEFALL · HOLD'EM · JAYWALK,
the ring's fill cast (`r3-xp-cast-levelup`). THE RACE: r1 (the hidden switch still showing) → r2 (/board 375 · 430, the app 402, 1440, the "?" sheet).
CUSTOMIZE: r1 (CARD, held card + held emblem) → r2 (CARD · GLOW · TUBE, tighter line spacing). YOU's row r1.

## OPEN FOR BEN
- Nothing new needs his call. Two picks to eyeball on his phone: the house's pink flame on the XP screen (the mockup drew an orange one) and the tile line
  wrapping "ACHIEVEMENT · 24%" onto two lines on 390's narrow tiles (never cut).

## FINAL TESTS (the mini PC, fresh emulators + serve.mjs --emu, nothing else busy)
unit 3,115 · smoke 27 / 27 · e2e-profiles 148 / 148 · e2e-endboard 325 / 325 · e2e-this-week 79 / 79 · wk-board-taps 53 / 53 (WebKit, the nine tabs) · /api server
83 / 83 · daily-week 8 / 8 · rules 112 / 112 · harbor 330 checks in 18 groups: core · dock · holiday · champsky · panel (152 / 152) + the show job's nine
(neon · party · sky · life · quietbuilding · billboard · trivision · trivision-rebuild · trionce) + the holiday job's thanks · panelrows · citylife ·
sightings (178 / 178). The full harbor suite runs in the cloud on the tagged push.
