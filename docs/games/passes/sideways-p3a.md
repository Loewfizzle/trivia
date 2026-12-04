# SIDEWAYS — P3A: THE FIXES + THE FIRE (Dec 4 2026 — TWO THUMBS only, the billboards out, the bridge solid, the title, the violet; every visual effect; PERFECT; the event bus)

The game's doc: `docs/sideways.md` ("THE STEERING" · "PERFECT" · "THE FIRE" · "THE MOMENTS" · "THE EVENTS" · "THE NUMBERS — P3A").
The owner's notes this pass builds: `docs/games/plan.md` "SIDEWAYS — the owner's notes after P2C (Dec 4)" (Step 0). Built on the
beelink. P3 is split: **3A = the fixes + every visual effect (this pass) · 3B = every sound + the music + the mix**, hung on 3A's
events.

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched; the lab makes no server
call (the E2E counts the requests).

## OPEN FOR BEN
Nothing genuinely new to decide. What only your eyes + your phone can say, and the calls to overrule ("CALLS I MADE"):
1. **THE VIOLET:** `#7614f5` with white ink. It is the bar on the title + DRIVE AGAIN + the OUT card's frame — say if it should be
   bluer, redder, lighter.
2. **THE TITLE:** the band behind the logo (how dark: 0.8 by night, 0.6 by day; how tall: 1.9 logo heights) and the layout.
3. **THE BRIDGE, solid:** the car is under the arch + crown for about a third of a second a tower (you can not see it there). It
   is a straight — but if it bothers you, the arch could go see-through only over the car.
4. **THE BACKFIRE:** the patterns + the flame's size; **THE CRASH** (1.5 s — is it too long by the tenth run? a tap skips it).
5. **PERFECT:** does it feel EARNED on a real thumb? The sim says a decent player gets one corner in four. Its five numbers are
   in the table (`TUNE.pf*`) — the sim answers a change in five minutes.
6. THE NEON MARK (the games-list icon) is still open — yours, from new sketches.

## THE CURVE (TWO THUMBS — the only steering) + THE PERFECT RATES (`node scripts/sideways-sim.mjs --seeds=200 --ace=90`)
| who | lasts p10 · **p50** · p90 (s) | corners p10 · p50 · p90 | GEAR UPs p50 · p90 | PERFECT (share of its corners · a run's p10 · p50 · p90) |
| --- | --- | --- | --- | --- |
| THE ACE, 90 s from the start · on the hardest road | never out: 200 / 200 · 200 / 200 | 39 · 44 a run | — | **69 %** · 51 % on the hardest road |
| A GREAT RUN | 110 · **210** · 368 | 49 · 94 · 168 | 9 · 16 | 26 % · 14 · 25 · 42 |
| a REAL DECENT PLAYER | 76 · **109** · 161 | 31 · 47 · 72 | 5 · 7 | **24 %** · 7 · 12 · 17 |
| a REAL FIRST-TIMER | 28 · **53** · 81 | 10 · 21 · 33 | 2 · 3 | 13 % · 1 · 3 · 5 (6 runs of 200 with none) |
| never played a phone game | 8 · **26** · 49 | 3 · 9 · 19 | 1 · 2 | 11 % · 0 · 1 · 2 |

The curve is P2B's TWO THUMBS column, number for number (the targets: first-timer ≈ 45 – 60 s · decent ≈ 90 – 120 s · great 3 + min —
all met; taking ONE THUMB out of the engine changed nothing TWO THUMBS drives through). PERFECT's targets — a decent bot 15 – 30 %
of its corners, the ace most — are met. Every run's log replayed to its live run, perfects and all (200 / 200 a rank).

## DRAW CALLS + FRAME BUDGET (the beelink — Chromium with the GPU, 390 × 844, the canvas at 3×; `docs/sideways.md` "THE NUMBERS — P3A")
| what | number |
| --- | --- |
| draw calls, the busiest frame of A WHOLE RUN (its GEAR UP + its crash in it), **before (`?fx=0`) → after** | night **39 → 43** · day **32 → 34** (the lines the tests hold: 44 · 38). The + 4 by night: the sprites 1 · the ribbons 1 (the skid marks + the light trails) · their two twins in the glow's pass 2; by day + 2 (no twins). Against P2C's "up to 40 night / 34 day": the billboards' three draws are gone, the pop-up pods add their two pieces (+ the glass's twin by night) |
| 4× CPU, A WHOLE RUN WITH THE EFFECTS (a first-timer's ghost on seed 14: 33 s, 14 corners, 4 PERFECTs, a GEAR UP, the crash) | **0 of 2,077 frames over 20 ms**, night AND day |
| … THE GEAR UP's 2.5 s in it (the big bang, the shockwave rings, the wave, the sky's crossfade) | **0 of 150** |
| … THE CRASH in it (the burst, the slow motion, the drop, the splash) | **0 of 91** (its worst frame 17 ms) |
| 4× CPU, the hardest road, THE ACE 20 s — a long drift after a long drift, by night (smoke, glowing skids, trails, pops all the way) | **60.0 fps**, frame p95 16.8 · p99 16.9 ms, **0 of 1,172 frames over 20 ms** — the same by day and with the box car |
| a whole 75 s run at 4× CPU through three GEAR UPs (THE ACE) | **0 of 4,530 frames over 20 ms by night · 0 of 4,506 by day** — three GEAR UPs (three waves, three shockwaves, three sky crossfades) in it; the stutter meter names nothing |
| garbage in play (the allocation guard) | the lab's own code **0.6 KB (night) · 1.2 KB (day)** of objects a second (the line: 4) · three.js 52 · 30 KB (its lines 56 · 37) |
| compiled / uploaded in a run | nothing: 30 → 30 programs by night, 20 → 20 by day, through the backfires, the GEAR UP and the crash |

## THE LAB LINKS (after this push's deploy; on the beelink swap the host for `http://192.168.1.187:5190`)
- **Drive it** (the title, then your own run): https://www.neonspeakeasy.com/sideways-lab
- the title by night: https://www.neonspeakeasy.com/sideways-lab?look=night · by day: https://www.neonspeakeasy.com/sideways-lab?look=day
- **A ghost's whole run with every effect** (a first-timer's hands: backfires, 4 PERFECTs, the GEAR UP at ≈ 20 s, THE CRASH at 33 s):
  by night https://www.neonspeakeasy.com/sideways-lab?bot=first&seed=14&look=night · by day https://www.neonspeakeasy.com/sideways-lab?bot=first&seed=14&look=day
- the ace to the first bridge + under its arch (the SOLID head, the GEAR UP's flash + shockwave): https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=night
- the hardest road, the ace (one long drift after another): https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=3&from=8&look=night
- THE FIRE off (the A/B — P2C's picture): https://www.neonspeakeasy.com/sideways-lab?fx=0 · the chase lights alone off: https://www.neonspeakeasy.com/sideways-lab?chase=0
- the GEAR UP's wave as soft as P2C had it: https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=night&gear=soft
- the calm camera (no shake at all): https://www.neonspeakeasy.com/sideways-lab?cam=calm
- the panel (the meter, the switches, THE REPLAY LINE with the perfects): https://www.neonspeakeasy.com/sideways-lab?panel=1

## WHAT WAS BUILT
**GROUP 0 — THE FIXES**
- **TWO THUMBS ONLY.** ONE THUMB (ROAD-AHEAD) is out of the engine (`pressSide`, the press-time side), the table (`steer` · `look` ·
  `dead`), the codes (`STEER_*`, `IN_HOLD`), the bots (their other branch), the sim (`--steer`), the lab (the two-choice control on
  the title + the OUT card, `?steer=`, the device's `sw:lab:steer`) and every test. The input is a side or nothing (`0` · `2` · `3`
  — the log's shape is P2B's; `1`, a bare hold, is refused). **LOG V4**: the run's hash starts from the version alone, the result
  carries the perfects. A unit test reads the engine files + the sim for anything of ONE THUMB.
- **THE BILLBOARDS — removed:** `scenery.js#boardAt` + its numbers, `props.js`'s frame + face, the view's three meshes + the warm
  frame's stand-in, `assets/sideways/models/billboard.glb`, `assets/sideways/world/` (the three faces + its credits), the Kenney
  line in the models' credits, the lab's credit line, the build's step (`world` → `title`), the cross-engine sum, the E2E's reads
  and shots. A unit test holds the code + the repo clean of them.
- **THE BRIDGE — solid:** the head's fade is out of the blocks' shaders (`vFade`, `uHead`), the glow's twin and the shadow's depth
  material (the head casts across the deck by day). The E2E counts the frames its shape is between the camera and the car.
- **THE TITLE SCREEN:** (a) a soft DARK BAND right across the screen behind the logo, in both looks, drawn AFTER the bloom (one quad
  in a scene of its own — the far road's tubes and their glow fade under it); (b) no steering setting; the logo up top, the car
  clear in the middle, HOLD TO DRIFT · HOLD THE SIDE YOU TURN TO · the bar · the best below it — nothing over the car; (c) the bar,
  DRIVE AGAIN and the OUT card in SIDEWAYS's ELECTRIC VIOLET; (d) the title's neon pair is SUNSET, GOLD RUSH or EMBER — the run's
  own first pair (`scenery.js#NEON_TITLE` · `neonAt(sd, stage, first)`).
- **THE NEON PAIRS — KEPT vs ADDED.** KEPT, as P2C's add-on built them: the eight pairs + their day pastels (`world.js#NEONS`), the
  tested table a sky stage (`NEON_OK`), the seeded order (never the same pair twice running), THE WAVE up the bridge
  (`view.bridgeFlash` + `waveU`), every neon a uniform, `?neon=1..8`. ADDED: the title's pairs (a run's FIRST stage is cut down to
  the three warm ones — from the first GEAR UP on, P2C's progression as it was); the wave's front BRIGHT by default (the GEAR UP's
  flash; `?gear=soft` = P2C's); the pair now also colours THE FIRE (the skids, the smoke's tint, the sparks, the flame's warm
  colour, the shockwave rings, the embers) + the chase lights' pulse.

**GROUP 1 — THE FIRE** (`js/games/sideways/fx.js` — new; "THE FIRE" in the doc)
- ONE pool of 512 GPU sprites (ONE instanced draw + its twin by night), flown in their shader; the atlas = twelve sprites of
  Kenney's Particle Pack (CC0) in one 23 KB grey picture, built by `build-sideways-assets.py --only=fx` (the zip only read).
- THE BACKFIRE (the patterns: `popPlan`), THE TYRE SMOKE, THE SPARKS (the corner's reach), THE SKID MARKS (glowing in the pair),
  THE LIGHT TRAILS (longer with speed) — the last two ONE mesh of ribbons (+ its twin) — THE CHASE LIGHTS (the tubes' shader, from
  the course's `ps`), THE EMBERS.

**GROUP 2 — THE MOMENTS**
- **PERFECT in the engine** (`engine.js#step`, `TUNE.pf*`): THE LINE + THE EXIT, judged from the car's own numbers; `perfects` in
  the result + its hash; tuned with the sim. On the page: the flash, the tally, `N CORNERS · M PERFECTS`.
- GEAR UP (the bright wave, the shockwave rings, THE BIG BANG), THE POP-UP HEADLIGHTS (the model's pods hinged in `car.js`), YOUR
  BEST (the road's own shader), THE CRASH (`crashPose` · `crashScale` · THE THROW), THE EVENT BUS (ten events — the doc's table).

## CALLS I MADE (yours to overrule)
- **The violet = `#7614f5`**, white ink (6.6 : 1). PULSE's `#a374ff` carries dark ink and is 2.5× as light: side by side they are
  a pale lavender and a deep violet. (`#7a22ff` was first: 1.86 : 1 from PULSE's in light — pushed deeper to 2.0.)
- **The title's pairs leave TOXIC out too** (your list: not MIAMI, ULTRAVIOLET, ICE, LAGOON). TOXIC's second colour is a teal —
  an aqua beside a cyan logo. So the title is SUNSET · GOLD RUSH · EMBER: three warm pairs against the violet → cyan word.
- **The title's pair IS the run's first pair** (no colour jump at the tap) — so every run opens warm for its first 19 s; from the
  first GEAR UP all eight are in play. The other way (a title-only pair, then a jump or a fade to the seed's) read as a glitch.
- **The band is 1.9 logo heights tall**, not the whole top of the screen: the first try (2.8) blacked out the sky band.
- **PERFECT's "tight line" = never more than a quarter of the half width to the corner's OUTSIDE** (the inside is free). A line
  that had to touch the apex was tried in the probe: the ace — which drives the middle — took a third of its corners; the ranks
  no longer spread.
- **PERFECT's exit is judged 0.3 s after the corner — or where the next corner begins** (an S-bend has no straight to judge on).
- **A PERFECT's big burst comes when it is JUDGED** (0.3 s after the corner), on top of the release's own pop; a mere release
  never cuts THE BIG BURST short, anything newer replaces an older burst's queue (bursts never run into each other).
- **GEAR UP = THE BIG BANG first, then the afterburn** (the punch on the tick) — not a crackle that ends on it 0.4 s late.
- **The flame's "warm colour"** = the warmer of the pair's two by its red against its blue + green: GOLD RUSH burns crimson (not
  gold), ICE white, TOXIC lime, ULTRAVIOLET violet.
- **Sparks fly when the car's outermost CORNER is within 10 cm of the barrier** (a car 24° sideways reaches 2.4 m from its centre),
  not when its centre is near the edge line: the picture decides. Every crash is preceded by a scrape.
- **THE CRASH throws the car CLEAR OF THE ROAD** (18 – 38 m, straight out first): the camera looks down from the south, so a car
  that fell straight down beside a road that lies down-screen fell BEHIND THE DECK — the drop + the splash were hidden. The
  first throw of a fan whose whole fall + splash is seen clear of the road is taken; the camera lets go of the road ahead and stays
  over the car.
- **The pods are DOWN on the title** and flip up at the tap (by night). By day they stay down the whole run.
- **YOUR BEST is a distance** (metres from the start line, this device's furthest run — a new key, `sw:lab:bestm`); drawn from
  90 m. On a new road each run it is "how far", not "which corner".
- **The chase lights run by day too** (a dash of the pair's vivid colour on the pastel paint): the cue is a rule of the road, not
  of the night.
- **Reduced motion:** no slow motion, no shake, no camera drop, the pods simply up, PERFECT a plain fade; the effects themselves stay.
- **A keyboard:** the arrows (A + D) hold their side; space / enter only start a run (with ONE THUMB gone they have no side to hold).
- `?gear=flash` is gone (the bright front is the default); `?gear=soft`, `?fx=0`, `?chase=0` are new.

## THE LOOK REVIEW (the shots: `Downloads\NEON\sideways-p3a\`, never the repo)
Looked at, not just measured — the effects' shots are THE CANVAS AT THE VERY FRAME of each moment (`fx-night-*.jpg` · `fx-day-*.jpg`:
the pop-ups ×2 · a drift · a pop · a big pop · a PERFECT's big bang · the GEAR UP ×3 · a scrape · the crash ×5, + the HUD's PERFECT +
the OUT card as whole-phone shots), the title at 390 / 402 / 430 + 1440 × 900 in both looks, the bridge's five moments.
- **Pass 1** (the first run, the title): the band was 2.8 logo heights — it blacked out the whole sky band → 1.9 (behind the word
  only, the horizon's glow shows under it); the day's tyre smoke was a dirty dark grey → pale; the bar's violet against PULSE's.
- **Pass 2** (the effects' first shots): the flames read SMALL at phone size (half a car's width) → every pop a third bigger, the
  tongues longer; a car that went out on the far side of the camera's lead fell + splashed OFF THE SCREEN → the crash's camera
  lets go of the road ahead and stays over the car.
- **Pass 3:** the fall was still not seen — the car dropped BEHIND THE DECK (the road lay down-screen of where it went out; from
  this camera a thing below the deck is seen further down the screen) → THE THROW (it is flung clear, the first way of a fan whose
  fall + splash is seen clear of the road); the GEAR UP's shockwave rings were too wide for a phone (off the screen in a quarter
  second) → smaller, a little ahead of the car; a square of faint haze round the big bang's wisp → the sprites' haze cut.
- **Pass 4:** no ring was drawn at all — a flat sprite lies face DOWN as its quad is laid and was culled → both faces drawn (the
  PERFECT's ring, the splash's rings, the shockwave now show); on a bridge the clouds are two thin strips on a phone → one more
  ring races out along the deck; the exhaust's tongue pointed FORWARD over the car (a streak follows its own flight — and it flies
  with the car) → a direction of its own, back from the car; a hard straight edge across every big flame → a standing sprite was
  being cut in half by the deck it stands on: its depth is taken nearer the camera by its own size.
- **The last look** (the final code): two tongues of flame out of the exhausts, white-hot to the pair's warm colour; the skids
  glowing in the pair; THE CRASH from the smash to the splash, the car in sight all the way down; the title clean in both looks.
- NOT fixed, named: on the title by night the left tube's chase pulses still run up through the band (dimmed to a fifth) — they
  are the direction cue, kept. The deck's shockwave ring crosses the road ahead for about a quarter second on the bridge's
  straight (faint, a ring of light — nothing is covered).

## THE TESTS THIS PASS RAN (the beelink; every server it started is stopped — see the end)
The FINAL RUNS, on this code, with nothing else busy:
- **Unit** — `node --test tests/*.test.mjs`: **3,324 / 3,324** (`tests/sideways-fx.test.mjs` new — 7 tests: the atlas + its cells,
  the pop patterns from the seed + the tick, the crash's pose + THE THROW's fan, the event list against this doc, the pool as
  source; the engine's PERFECT cases; the world / neon / lab files rewritten for the fixes).
- **Node = Chromium = WebKit** — `sideways-cross.mjs`: **16 / 16** (the 240-seed sweep with the perfects in every result: 1,767 of
  3,683 corners PERFECT, 61 runs ended off the road, 254 GEAR UPs — number for number in all three engines; THE COURSE's sum is
  P2B's; the scenery without the billboards; `neonAt(sd, stage, first)` for the first 40 stages).
- **The lab E2E** — `sideways-lab.mjs`, whole, in two halves: `world` + `alloc` + `speed` **102 / 102**; the other sections
  **479 / 480** — its one red was the CALM CAMERA's shake check, and the fault was the check's own: it read the camera at OUT, which
  now comes 1.5 s after the smash (the shake is long over — "the normal camera's shake: 0.00 m"). It waits for the crash now; the
  `camera` section re-run on its own: **8 / 8**. Nothing loosened. Its new `fx` section alone: **63 / 63** (a whole ghost run heard
  on the bus, by night + by day: every event's count against the engine's own; `gear` in the frame of the car's `gearTick`; the
  pods' angle; the sprites alive + born; the PERFECT flash under the score for < 1 s; `N CORNERS · M PERFECTS`; YOUR BEST's line
  read off the picture; the crash's order + its times, the tap that skips it; `?fx=0` = the same hash, no sprite; the draw calls
  before → after; 4× CPU through the GEAR UP + the crash).
- **Smoke** — `e2e-smoke.mjs` on fresh emulators: **33 / 33** with THE PAGES LOAD (/sideways-lab in Chromium + WebKit).
- **THE SIM** — `node scripts/sideways-sim.mjs --seeds=200 --ace=90`: the table above; every log replayed to its live run.
- NOT RUN: the rules + `/api` tests (nothing under `database.rules.json` or `/api` was touched — zero server writes); the harbor
  groups (the city is untouched).

**The lab's marks** (`scripts/lab-export.mjs`, the live site, a read): 0 open FIX marks. **The inbox**: no add-on for SIDEWAYS at
the start, after the groups' commit or before the final tests (the file unchanged since 12:12).

**THE SERVERS:** this pass started its own emulators (twice — the second time fresh for the smoke test) + `scripts/serve.mjs 5173
--emu`; all of them are stopped (by their own PIDs). The preview server on :5190 was running before the pass and is LEFT RUNNING
(the lab links on the beelink).
