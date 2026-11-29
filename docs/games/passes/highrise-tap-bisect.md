# HIGH RISE THE TAP BISECT — lab switches to find the stall on the tap (Nov 29, 2026)

The owner's decisions: `docs/games/plan.md` "HIGH RISE THE TAP BISECT". **THE SWITCHES ARE LAB ONLY: the live game is unchanged** (below). **RE-PUBLISH: nothing.**
**+ ONE SMALL LIVE FIX (the owner's mid-pass add-on): a finished daily ticket opens its end screen — GROUP 4.**

**THE EVIDENCE** (Ben's iPhone, dd35f8d): avg TAP FRAME ≈ 33 ms vs a plain frame 17 — nearly every tap drops one frame; our pieces 0.0–0.7 ms, "browser" ≈ 15–20 ms.
Fingers 17 / 22 · `&bot=1` 14 / 23 · `&touch=old` 16 / 26 · night 19 / 27 · `&snd=0` 25 / 30 · `?empty=1` (calm) 0 / 1,801.

## GROUP 1 — THE SWITCHES (/highrise-play; combinable; named on `?fps=2`'s first line: "HITCHES n / FLOORS m · BUF RING")
| switch | the readout | what it takes away |
| --- | --- | --- |
| `&buf=ring` | BUF RING | no write into a buffer the GPU may still be drawing from: the boxes' four instance buffers (matrix · aColor · aFx · aUp) turn over THREE sets every frame, the sparks' four + the rings' three at each write. The same picture |
| `&up=0` | UP 0 | no instance upload at all on a landing's frame + the next one (boxes, sparks, rings; the picture lags two frames; the last sent boxes are drawn again) |
| `&fx=0` | FX 0 | every tap effect of the picture: the PERFECT / grow-back / gold / pink rings, the white flash, the edge flare, the camera's bump, the swell, the sparks, the falling piece (a missed slab just goes). The announcer stays (it is HTML — `&hud=0` takes that) |
| `&bloom=0` | BLOOM 0 | the bloom pass, for the whole run, at any tier (never built) |
| `&warm=1` | WARM 1 | "first time" work: behind the welcome, once, a scratch run through the REAL rules (2 cuts, 8 perfects, 2 grow-backs, the gold + the pink tape's flash, a miss; 46 draws) through the scene's own adopt → events → draw, where a player would see it — all inside one frame whose last draw is the welcome, so none of it is shown |

**`&buf=ring`'s approach** (`bufring.js`, 2.7 KB, knows nothing of the game): three geometries share the still attributes (position, normal, uv, index); each carries its own
instanced attributes over ONE typed array — `put()` fills the same numbers as ever. A geometry keeps its own vertex array in three.js 0.160, so a turn is one bind: nothing
is wired again, nothing is made in a frame (a unit test pins the turn). To go live: night.js makes one over its boxes and calls `next(nb)` in place of its four `upRange()` calls.

Where it lives: `bisect.js` (the switches) + `bufring.js` load lazily from `play.js`, only with a switch on the address. The cartridge's files hold five one-line hooks in
`night.js` (`LAB`, null without a switch) + the stage's hand-over (`PAGE && o.lab`): + 0.5 KB. HIGH RISE ≈ 2,594 of 2,600 KB.

## HOW TO READ THE RESULTS — three things found while building
1. **The boxes' buffers are written EVERY frame, not only on a tap** (measured: ≈ 670 frames in a row, 4.4 KB plain vs 4.2 KB at a landing). So a plain `bufferSubData` wait would cost
   every frame. What IS written only on a landing: the rings' + the sparks' buffers (a frame later) — `&buf=ring` turns those too.
2. **By DAY there is no bloom** (the day look never draws it). Link 4 (`look=day&bloom=0`) is the plain day run, less only the bloom's memory + warm-up; **its real test is NIGHT** (link 4b below).
3. **The TAP frame's gap ends BEFORE the landing is drawn.** The meter's "tap frame" = from the frame before the touch to the landing frame's START; the landing's uploads, effects and
   render come after it and would show in the NEXT number, "landing n" (the card's line under TAP). So read both: if a switch helps "avg tap frame", our picture's GPU work reaches
   backwards into that gap; if all five leave it ≈ 33, the stall is not in what a landing draws.

## GROUP 2 — CHECKS (the Beelink: Chromium with 4× CPU + WebKit's software GL — NOT an iPhone; no frame rate is claimed)
- `tests/integration/highrise-bisect.mjs` (new): each switch × day + night + all five at once — the readout names it, the TAP lines work + fit, no page error, no server call; and what the switch did,
  read off the GL calls: ring = no buffer written in two frames running (the plain run: always the same ones) · up=0 = a two-frame pause at each of 8 landings · fx=0 = 0 rings, 0 sparks,
  0 pieces · bloom=0 = 13 → 6 draw calls (night) · warm=1 = every state drawn, the real run untouched (floor 0, its own tower).
- **`&buf=ring` = the plain run, byte for byte:** 97 / 97 canvas frames in each of night + day × tier 2 + 0 (Chromium) and night + day × tier 2 (WebKit), on a virtual clock; whole-page pictures
  (`highrise-tappix --bq "&buf=ring"`) 20 / 20.
- **THE LIVE GAME UNCHANGED:** `highrise-tappix`, dd35f8d against this tree, night + day × tiers 2 · 1 · 0 — 60 / 60; REPLAY = LIVE on every run; zero-garbage + the allocation measure below.
- A trap for the next pixel test: three.js throws `Math.random` for every geometry's id, so a seeded clock must re-seed at the frame it compares from (both scripts do now).

## GROUP 4 — THE ADD-ON (Ben, Nov 29): A FINISHED HIGH RISE TICKET OPENS ITS END SCREEN (live)
FREEFALL DAILY B's OPEN item 5: the ticket said "Your run is resting" (`end-sheet.js` had no HIGH RISE branch). Now, like FREEFALL's: the sheet shows a still of the daily card's own frame in the look on
screen — HIGH RISE · how it ended (TOO SLOW …) · the floors big (a NEW DAILY BEST in the house gold) · ONE SHOT · n PERFECTS · YOUR TOWER where each slab landed (the perfects lit) · the date + the address
(`daily-share.js#renderEnd`; THE POSTER is night only, so it is not used here). The server's `ended` (`endView`) adds `s` = SHARE TODAY's own spoiler-free inputs — never the seed, never a tick; an older
server sends none = the numbers alone. Night + day, 0 / 1 / 200 floors, 390 · 402 · 430 · 1440. JAYWALK's finished ticket still says "resting" — its own chat's.
**LEFT OPEN, on purpose:** FREEFALL FIX PASS C's HIGH RISE half (THE HOLD + THE COPYCAT) — HIGH RISE's next pass. (GO FIX's "HIGH RISE has no review HOLD" was a fact, not a decision.)

## OPEN FOR BEN
1. **YOUR iPHONE, ~30 s each, calm, a screenshot of each end card** (a plain run first or last is the yardstick: `?fps=2&look=day`):
   (1) https://neonspeakeasy.com/highrise-play?fps=2&look=day&buf=ring · (2) https://neonspeakeasy.com/highrise-play?fps=2&look=day&up=0 · (3) https://neonspeakeasy.com/highrise-play?fps=2&look=day&fx=0 ·
   (4) https://neonspeakeasy.com/highrise-play?fps=2&look=day&bloom=0 · (4b, the bloom's real test) https://neonspeakeasy.com/highrise-play?fps=2&look=night&bloom=0 · (5) https://neonspeakeasy.com/highrise-play?fps=2&look=day&warm=1
2. If all of them stay ≈ 33 ms: the next bisect is "a tap that does nothing" (the bot marks the moment but drops no slab). Still ≈ 33 = the moment itself, not the drop. Not built: say so and it is a short lab pass.

## TESTS — the final run
Local, the Beelink, this pass's own emulators + `DAILY_TEST=1 serve.mjs --emu`, one suite at a time: unit 2,946 / 2,946 (zero-garbage incl.; new: `tests/highrise-bisect.test.mjs` 4) · `highrise-bisect` Chromium 124 / 124 +
WebKit 116 / 116 · `highrise-tappix` 60 / 60 (dd35f8d against this tree) + 20 / 20 (`&buf=ring`) · `highrise-play` 237 / 237 + `--measure` 33 / 33 · `highrise-tapframe --check` 12 / 12 · `highrise-alloc` 12 / 12 ·
`highrise-prewarm` 35 / 35 · `e2e-highrise` fast 121 / 121 · smoke 27 / 27. The add-on: `e2e-highrise-daily-b` ALL GREEN (20; new: the ticket's tap, night + day) · `daily-tickets` 5 / 5 · `/api` `daily-highrise` 8 / 8.
Not run: `e2e-highrise-match`, `e2e-highrise-daily`, the rules suite (no match, run or rules file touched).
