# SIDEWAYS — THE NOTES (moved out of the code, U1 — Dec 27 2026)

The long comment blocks of the modules SIDEWAYS preloads (js/games/preload-graph.js `sideways`), moved here VERBATIM so a phone downloads
code, not history (JAYWALK's way — docs/games/jaywalk-notes.md). In the code each block keeps its first line, ending in " …" (the rest is
here, under the module, "before" the code line that follows it). A pass that changes one of these modules writes its long notes HERE (or in
docs/sideways.md) and keeps the code's comments to one line. The game's doc: docs/sideways.md.

## js/games/sideways/car.js

### the header

```js
// SIDEWAYS — THE CAR (P1 — docs/sideways.md "THE CAR"): "80s Car" by Nick Ladd (CC BY 3.0 — assets/sideways/models/CREDITS.md), the
// owner's file as it came (assets/sideways/models/car.glb: 55 nodes, 51 meshes, 9 flat-colour materials, no textures). Our own small
// reader (JAYWALK's way — no GLTFLoader): the 51 meshes become SEVEN pieces —
//   paint   every "Paint" primitive → ONE mesh whose material colour IS the car's colour (`?paint=<hex>`; later: each ghost its own)
//   rest    everything else of the body (glass, trim, black) → ONE mesh, vertex colours
//   lamps   the four tail lamps → ONE unlit mesh (bright by night: the emissive; plain by day)
//   pods    (P3A — THE POP-UP HEADLIGHTS) the two light pods on the hood ARE separate pieces of the model: each a small "Paint" box
//           (its housing) with the headlight glass on its front. They become ONE group hinged on the pods' rear lower edge — its two
//           meshes: the housings (the car's paint) + the glass (unlit, its own material: dark until the lights snap on). The view
//           turns the group: DOWN (flush with the hood — by day, and on the start line) … UP (the model's own pose).
//   wheels  Wheel_FL / FR / RL / RR → four meshes, each around its own hub: spun about X by the car's speed
// The model's nose is −Z (three's "into the screen") — so heading 0 = up the screen needs NO half turn (the notes' 180° is for a +Z game).
// Its origin is moved to the middle of the wheelbase, on the ground. `boxCar()` = the box-wedge placeholder behind `?car=box`: the same
// shape of answer, so the view never asks which one it holds.
```

## js/games/sideways/cars.js

### before `export const LAMP = Object.freeze({ beam: -1, pool: 8, spray: 16, top: 1.5, flare: 1.4 });`

```js
// THE SOFT LIGHTS (Dec 16 — the owner: "they're cut off like by a horizontal line — it needs to diffuse more"). THE CAUSE: a quad's SHAPE
// was read off its BRIGHTNESS (over 1.5 = "a beam") — so a cop's light bar turned into a beam every time its pulse passed 1.5: brightest
// along the quad's own edge, a hard line; the beam itself began AT its brightest (a line across the road); and every quad was depth-tested
// — cut where it met a car's body, the barrier, the deck. NOW a quad's KIND is its own number (LAMP.*: the sign + the tens of `a`), every
// kind fades to NOTHING at all four edges of its quad, a flare carries a wide soft second HALO (uHalo: whole by night, a third by day),
// and nothing is depth-tested (light is ADDED — it is never clipped by what it touches).
```

## js/games/sideways/carsee.js

### the header

```js
// SIDEWAYS — THE CARS YOU SEE (THE INVISIBLE CAR HOTFIX, Dec 11 — docs/sideways.md "TRAFFIC" → "EVERY CAR YOU CAN HIT IS DRAWN"): WHICH of
// the course's traffic cars the picture draws, WHERE and HOW SOLID — ONE place, no three.js (cars.js draws what this picks; the view's chaser
// asks it for a pattern car's place; tests/sideways-carsee.test.mjs proves it against the engine in Node). VIEW ONLY: it reads the course,
// decides nothing the rules see — the engine, the judge and every board are untouched.
//
// THE RULE: EVERY CAR THE ENGINE CAN HIT IS DRAWN, FULLY VISIBLE, WHERE THE ENGINE HAS IT — always, at every quality tier.
//   (1) THE CHASE HIDE (7B): the lit cop is not drawn as a pattern car only while it is HIS stage's car (the slot still holds the chase's
//       stage — a slot is reused every 4 stages, and a car of a later stage with the same id was hidden for the rest of the run: THE CAUSE
//       of the live "HIT A CAR" with no car on screen) AND the chaser covers it (drawn whole on its place) or it is out of reach behind you
//   (2) THE FADES: the exit fade only on a car out of reach BEHIND you; the far fade only past the hittable zone (it ends ≥ 56 m out)
//   (3) THE CAP: a kind's slots are filled NEAREST FIRST (the hittable zone, then the rest) — the cap only ever drops the farthest
//   pickCars(C, ft, youA, CH, hit, out) → n rows of ROW numbers · poseOf(C, id, ft, out) → the pattern car's drawn place
//   (v13 — SMART TRAFFIC: a braking semi drawn where it has dropped to (slipAt) · a lane changer where it is across the road (latAt) — the engine's
//   slipOf / latOf as floats at the picture's tick; a row's SIGNAL (its blinker's side · the semi's caution · + its brake lights) for cars.js)
```

### before `export const WRECK = Object.freeze({ hit: 0.24, life: 1.7, fade: 0.55, brake: 1.4, side: 3`

```js
/** v12 — THE WRECK (THE SHAKE — docs/sideways.md "THE LATE GAME (v12)"): the near miss put him on your line — he lunges at the car you threaded
 *  (`hit` s: from his place to its tail, eased), THE HIT (fx.wreck: the flash, the sparks, the fireball, the smoke — the crunch + the boom,
 *  the siren cut), then he TUMBLES off behind you: his speed bleeding off (`brake` a second — he falls back as you drive on), `side` m to the
 *  side away from the car, up `lift` m and down, `roll` rad over, his lights out, fading over the last `fade` s of `life` (reduced motion: no
 *  roll, no lift — a slide + the fade). view.js#wreckFrame draws it — the numbers here, so the Node guard reads the same ones. he meets the car on its FLANK on your line's side, `back` m at most behind its centre (a car's rear corner — beside a semi, never inside its 15 m), `flank` m past its side */
```

## js/games/sideways/course.js

### the header

```js
// SIDEWAYS — THE COURSE (P1 + P2A — docs/sideways.md "THE COURSE" · "THE STAGES"): the road = f(seed). PURE + INTEGERS ONLY + CROSS-ENGINE
// SAFE (shifts, xors, Math.imul, + − ×, an integer division of small integers through Math.floor — never a sine, a root, a float in the
// state, a clock or a dice that is not the seed's). The road is its CENTRE LINE, one sample every half metre: straights + corners (a corner
// = the heading stepping the same amount every sample). It is built AHEAD lazily, into a ring (zero garbage for ever): the same samples
// whoever asks, whenever.
// THE STAGES (P2A): the road is a run of STAGES — each a run of corners at ONE speed, ending on a BRIDGE (a straight, STRAIGHT UP THE SCREEN:
// the stage's last corner is THE RETURN, it brings the heading back to exactly 0). Part way across the bridge = GEAR UP: from there the
// speed + the width climb to the next stage's (a straight line across the rest of the span) — the next stage is faster + harder.
//   createCourse() · resetCourse(C, seed, T) · ensure(C, upTo) · stageRow(stage)
// A sample k (read through `k & MASK` — the last RING samples are kept):
//   px py   where the centre line is (FP)            ph   the heading of the piece from k to k + 1 (A16)
//   pc      the heading's step a sample (0 on a straight, ± in a corner: its side)
//   ps      the side of THE NEXT CORNER (+1 right, −1 left) — a corner is "next" until its last sample is behind
//   pk      corners CLEARED once the car is at this sample (how many corners end at or before it)
//   pw      the road's half width here (FP)           pv   the car's speed here (FP a tick)
//   pg      GEAR UPs behind this sample (the stage the car is in = pg + the lab's `from`)      pb   1 on a bridge
//   pj      7A — THE JUMP: 1 = this sample is the RAMP's (its lane: the jump's) · 2 = THE BROKEN GAP (the whole deck) · 0 = road
//   pt      THE CHEVRONS (P2B): a sign stands on the OUTSIDE of the corner at this sample — ±1 a sharp corner · ±2 a hairpin (the sign = the
//           way the corner bends: + right, − left); 0 = none
// v13 — GOLD GEMS (GEM in tuning.js): a ring of the gems laid so far (`gN`): gA where (FP along) · gL across (FP from the centre line) · gT its
//   kind (1 THE INSIDE · 2 THE SQUEEZE) — laid as a corner begins (gemCorner — their own dice, never the road's: v13's road IS v12's)
```

## js/games/sideways/drive-music.js

### the header

```js
// SIDEWAYS — THE MUSIC (P5B — docs/sideways.md "THE MUSIC"; the owner's picks, Dec 6): the game's OWN driving tracks REPLACE the site's
// mood music inside SIDEWAYS (the lab, the test page, the cartridge — app.js plays nothing while the cartridge says ownMusic):
//   NIGHT = night-drive ("Chillwave Nightdrive", Bogart VGM, CC BY 3.0) · DAY = day-drive ("happy lofi day", Tarush Singhal, CC0) —
//   by THE GAME LOOK. `?music=0` = the old shared music. (P6 — the owner kept the picks: the backups + `?music=b` are gone.)
// ONLY the current look's song is fetched — in the BACKGROUND, after the title shows (the game never waits: a first run on slow signal may
// start silent, the music joins at the next start). It is DECODED OFF THE RUN (never while the car drives — a quiet moment: the title, the
// end), mono 32 kHz (12 MB for 96 s, where a stereo 48 kHz buffer would hold 37). It plays on ONE buffer voice that LOOPS ON THE SAMPLE:
// the file is the loop PADDED either side (scripts/build-sideways-assets.py --only=music), the voice loops the window [at, at + loop] — a
// decoder's MP3 delay can never make a gap. The voice plugs into the shared music input (music.js#musicInput: the low-pass → the MUSIC bus
// — the site's MUSIC ON / HEAR THE HARBOR / ALL OFF + its volume apply as to any song); THE MUSIC OFF / MUTED = nothing fetched, decoded
// or played. In play: it starts at GO, the car's sounds duck it (GEAR UP, the crash — sfx.js through `hands`), HOT STREAK's sweep reaches
// it (the shared low-pass), at OUT it drops to END_LEVEL and plays on under the end screen — PLAY AGAIN flows straight back in.
```

## js/games/sideways/engine.js

### the header

```js
// SIDEWAYS — THE ENGINE (P1 + P2A + P3A — docs/sideways.md "THE ENGINE"): FIXED-STEP TICKS (60 a second), ONE INPUT (not held · held on
// the LEFT half of the screen · held on the RIGHT half — TWO THUMBS, the only steering since P3A).
// PURE + INTEGERS ONLY + CROSS-ENGINE SAFE: no DOM, no three.js; never a sine, a root, a power, a float in the state, a random number
// that is not the seed's, a clock or a frame time (tests/sideways-engine.test.mjs lints these three files). Positions are fixed point
// (FP a metre), angles A16 (the direction table: tables.js), every division is of small integers through Math.floor / a shift.
//
// THE DRIFT: the car drives itself at its stage's speed. HELD → its HEADING turns to the thumb's side (the half of the screen it is on,
// as it is now); the direction it MOVES only closes a share of its gap to the heading every tick (GRIP) — so
// the car SLIDES, nose into the corner. RELEASED → the turning stops, the slide settles straight, and the heading eases onto the road's
// own direction (THE STRAIGHTEN — it lines the car up on a straight; it is far too slow to take a corner). OUT = the car's centre past
// the road's painted edge (+ THE GRACE). The score = CORNERS CLEARED.
// THE STAGES (P2A): the road's own samples carry the speed, the width, the stage and the bridges (course.js); the car reports `stage` (GEAR
// UPs behind it), `bridge` (1 on a bridge) and `gearTick` (the tick of its latest GEAR UP, −1 before the first) — for the view.
//
// PERFECT (P3A): a corner taken on a TIGHT LINE and EXITED STRAIGHT + CENTRED — judged HERE, by the step, from the car's own numbers
// (the RESULT, never the number of taps): part of the replay + the result's hash. The car reports `pf` (perfects so far) + `pfTick`.
//
// A RUN = (seed, its table and its INPUT EVENTS: tick * 4 + the input from that tick on, LOG V4).
// `replay(seed, log, T)` runs the SAME `step` the live run uses.
//   createRun() · resetRun(R, seed, T) · tick(R, inp) · replay(seed, log, T) · resultOf(R) · tuneOf(over) · copyCar(to, from) · step(K, C, inp)
//   inputOf(inp) (an input as the engine reads it: a side, or nothing)
```

## js/games/sideways/fx.js

### the header

```js
// SIDEWAYS — THE FIRE (docs/sideways.md "THE FIRE" · "THE MOMENTS" · "THE EVENTS"): every visual effect of a run + the ONE EVENT BUS the
// sounds hang on. A VIEW's file: the engine, the replay and the hash never read it.
//   THE SPRITES   ONE fixed pool of GPU particles (Kenney's Particle Pack, CC0: assets/sideways/fx/fx.webp), flown in their shader — nothing
//                 moved on the CPU after its birth; ONE instanced draw (+ its glow twin)
//   THE RIBBONS   ONE mesh of quads laid a frame at a time: the SKID MARKS + the tail lamps' LIGHT TRAILS (+ its twin)
//   THE MOMENTS   BACKFIRE (popPlan) · PERFECT · GEAR UP · POP-UP HEADLIGHTS · YOUR BEST · THE CRASH (crashPose) · the chase · THE WRECK · the gem
//   THE EVENTS    fx.on(name, fn) → its off() (EVENTS). A payload is ONE object a name, reused: copy what you keep.
// ZERO GARBAGE IN PLAY. NOTHING EVER COVERS THE ROAD AHEAD. NO three.js of its own (the pure halves are read in Node): createFx takes THREE.
```

## js/games/sideways/ghosts.js

### the header

```js
// SIDEWAYS — THE GHOSTS (P4B — docs/sideways.md "THE MATCH"; FREEFALL F4B's ghosts.js is the model). PURE (no DOM, no three.js): every rival
// of a match is driven HERE from their own proof node — the chunks they send (250 ms flushes) — on the match's ONE road (the course every
// phone lays from the same seed: the cars step on the SAME shared course, never one of their own).
//   conf   the CONFIRMED car: stepped through their input events exactly as the judge will, to their last event's tick
//   run    the DRAWN car: the confirmed car carried on to THE WORLD's tick with their last input held (what their thumb is most likely
//          doing) — always ON THE ROAD on screen while they are alive: a prediction that would leave the road is HELD (stood still, then
//          faded) until their own `e` says it did (a ghost is NEVER shown OUT during their signal drop); a correction is eased in
//   watch  WATCH THE LEADER: an EXACT playback WATCH_DELAY ticks behind the world (by then their chunks are here) — a late chunk older than
//          that rebuilds it from the confirmed car (never from the start: the shared road's ring keeps only 2 km behind)
// ZERO GARBAGE in a frame: stepGhost / stepWatch make nothing (the event lists grow only when a chunk ARRIVES — a network moment).
```

## js/games/sideways/hudgl.js

### the header

```js
// SIDEWAYS — THE HUD IN THE 3D VIEW (P4B — docs/sideways.md "THE HUD"; FREEFALL FIX D's hudgl.js is the way): the owner's iPhone hitch hunt
// after P4A — only `?hud=0` helped (1.7 % → 1.1 % of frames over 20 ms) — so the run's HUD is drawn INSIDE the WebGL picture, the frame's last
// pass: CORNERS (the big number + its caption), PERFECT's flash + its tally, the new GEAR UP flash, TWO THUMBS' guide (it fades after the
// fourth press), and THE MATCH's pieces — the rivals' name tags, THE EDGE MARKERS ("ALICE +3"), the small clock of the last 30 s.
// THE SAME LOOK: every piece is PAINTED FROM ITS PAGE SOURCE (the stage's own elements, hidden while this draws — kit/hudpaint.js: the
// computed font, colour + text-shadows; the glows at 1×, the letters + their tight edges at the phone's own 3×), at the same place.
// BAKED at a QUIET MOMENT (the warm-up · a size · a look · the rivals' list) — reads the page there, never in a frame. A FRAME writes no page
// and allocates nothing: a number is laid from its digits (no string), a quad's numbers go into arrays made once, a value that did not change
// re-lays nothing.
```

## js/games/sideways/proof.js

### before `export function judgeNode({ seed, node, mirror = false, mode = 'solo', rules = null, holds`

```js
/**
 * THE JUDGE OF ONE NODE (PURE — the host's podium AND the server's count): { seed, node, mirror } →
 *   { ok: true, corners, perfects, distance, stage, outTick, tick, hash, cause, escapes (SIDEWAYS DAILY B — the cops escaped), holds, moves, thumb, cut? } | { ok: false, why }
 * THE SERVER'S OWN REPLAY with THE SAME ENGINE the phone ran — the phone's `e` (its claim) is never read. Refused: no GO · a rule set
 * that is not this one ('rules') · more chunks than its clock allows · a hole / a bad chunk / a text that is not canonical ('chunks') · a
 * chunk's clock running back · a log AHEAD of the real clock · more holds than a solo run has · THE THUMB's SPEED ('thumb') · everything
 * engine.js#replay refuses (an event after the out: 'after' — a log that is not a rising list of real changes). A log BEHIND the clock with
 * no silence to explain it — or past a hold with no way back — is CUT: judged up to its last on-time event, the last input then held (the
 * car drives on with it until the road ends the run). `mirror` = the HOST's own live mirror (a chunk in flight carries the phone's estimate).
 */
```

## js/games/sideways/props.js

### the header

```js
// SIDEWAYS — THE ROADSIDE (P2B — docs/sideways.md "THE ROAD"): the STREET LAMP + the CHEVRON SIGN's frame — Kenney's "City Kit (Roads)"
// models (CC0 — assets/sideways/models/CREDITS.md), the owner's files as they came (lamp.glb · sign.glb), read by the car's own small
// reader (no GLTFLoader). Their colours are a palette picture the files only NAME (it is not in the delivery): each face points at ONE
// cell of it, so a vertex's `u` IS its colour's name — the view colours the pieces itself:
//   aTone 0  the pole / the posts / the frame (lit)      1  the lamp's GLASS (unlit: pale by day, the night's glow)
//         2  the sign's own panel (dark — the game's chevron face stands in front of it)
// The sign's FACE is ours: a plane the view draws its chevrons on, tilted back toward the overhead camera.
// (P2C's BILLBOARD is gone — the owner, Dec 4: "they look dumb".)
//   loadProps() → { lamp, sign, face } (geometries, in metres) · boxProps() (plain boxes — what the page falls back to)
```

## js/games/sideways/scenery.js

### the header

```js
// SIDEWAYS — THE SCENERY (P2C — docs/sideways.md "THE WORLD"): WHERE the world's pieces stand = f(the course). PURE + INTEGERS ONLY +
// CROSS-ENGINE SAFE (shifts, xors, Math.imul, + − ×, Math.floor — never a sine, a root, a float, a clock, a dice that is not the seed's):
// the same bridge towers, the same skyscraper tops for every player, in every engine. The VIEW only draws them
// (world.js builds their shapes) — nothing here is a rule: the engine never reads it, a replay never depends on it.
// Nothing here touches the course's own dice: a place is a HASH of (the run's seed — `C.sd` — and the slot), read with the road's own
// samples. Every function writes whole numbers into the caller's `out` (made once: zero garbage) and reads only samples that are
// already built — the caller's promise: `k + REACH < C.n` (the view's window ends 282 samples short of what the engine keeps built).
//   bridgeAt(C, k, out)        a bridge sample → the WHOLE bridge: its first sample, its length, its two towers' samples
//   towerAt(C, slot, side, out) THE TOWERS THROUGH THE CLOUDS: a slot every TOWER_EVERY samples, either side → a skyscraper top, or none
//   neonAt(sd, stage, first)   THE NEON PALETTES: the pair of colours a stage wears
// (P2C's BILLBOARDS — boardAt — are gone: the owner, Dec 4, "they look dumb".)
```

## js/games/sideways/sounds.js

### before `gear: 3.67,                            // gear-shift (loud −16.1 · phone −18.3): −4.8 dB ·`

```js
// GEAR UP (P4A put the car sounds UNDER the engine — the owner after P4A: "MUCH LOUDER, a big moment"). P4B: OVER the engine's loudest
// bed by 11+ dB (K-weighted) — and through THE PHONE-SPEAKER MODEL (sound-data.js `phone`: nothing under ≈ 350 Hz, where a phone plays
// nothing) the upshift lands at −13.0 dB against the engine's −31.7 at full speed (+18.7 dB), with the engine dipped under it + THE BIG
// BANG (backfire-2) on the gear tick at −13.2 phone. `?gearvol=` (−12 … +12 dB) moves the whole GEAR UP FROM THE DEFAULT (the lab + the test page)
// P5 — +6 dB THE DEFAULT (the owner's pick by ear from P4B's `?gearvol=6`; every level below × 1.995 = +6.0 dB): through the phone model
// the upshift −7.0 vs the engine's −31.7 at full speed (+24.7 dB); its peak lands over full scale — the soft limiter rounds it, as the bang's
```

## js/games/sideways/stage.js

### the header

```js
// SIDEWAYS — THE STAGE (P4A — docs/sideways.md "THE GAME"): THE RUN ON A PAGE — the input, the loop, the view, the sounds, the HUD, the
// title, the crash — ONE copy for the three places a run is driven (FREEFALL's stage.js is the pattern): THE LAB (/sideways-lab — lab.js
// adds its panel), THE TEST PAGE (/sideways-play — play.js) and THE CARTRIDGE (view.js — the proof, the end screen). P1 – P3B's lab.js
// loop, moved here whole; what each place adds comes in through `o`:
//   o.q        the switches (URLSearchParams — the lab's every one; the test page's A/B; the cartridge none)
//   o.lab      the lab's own (the tuning switches, the bot, the paint, the pins, its own OUT card + DRIVE AGAIN)
//   o.hook     a window name for the tests ('__sw' the lab · '__swPlay' the test page · '__swStage' the cartridge on a local emulator page)
//   o.best     { read() → { corners, metres }, write(corners, metres) } — YOUR BEST + its gold line
//   o.go       () → Promise<{ seed, t0, note }> — THE CARTRIDGE's GO: the run's seed is picked AFTER the tap, tick 0 = `t0` (this page's
//              clock) — THE RUN RUNS ON THE CLOCK from then on (the proof's speed check); none = the lab's way (a frame's time, a stall dropped)
//   o.holds    the pauses a run may take (THE HOLD: the page hidden holds a SOLO run — 3 · 2 · 1 back) + o.resume(i) → Promise<this page's
//              clock at the server's stamp | 0 (none) | −1 (no way back)> · o.onHide(held) · o.onUnstamped() → the run's note
//   o.onRun(R) · o.onFrame() · o.onOut(result, log, holds) · o.onEnd(result) (after THE CRASH — none: the lab's own OUT card)
//   o.music    'own' (the page plays the mood decks itself: the lab, the test page) · 'console' (the cartridge: the console's station)
//   o.look     () → 'day' | 'night' (the cartridge: THE GAME LOOK, read live) · none = the page's own (`?look=`, the sun)
//   o.note     the page's quiet line on the start screen (the test page: TEST PAGE — NOTHING COUNTS YET)
// THE HITCH HUNT (P4A — GROUP 0): `?fps=1` the hitches · `?fps=2` THE BREAKDOWN (each hitch: ours = update · build · submit / busy / wait)
// + THE UPLOAD METER (the bytes + calls handed to the GPU a frame) · the A/B switches, each turning ONE moving system off, named at the
// head of the line: `?road=static` · `?skid=0` · `?trails=0` · `?fx=0` (the sprites) · `?fire=0` (THE FIRE whole — P3A's old `?fx=0`) ·
// `?chase=0` · `?clouds=0` · `?water=0` · `?hud=0` (no HTML over the canvas in a run) · `?gear=shift|shift-b|blowoff|none` (the sound).
// P4D — `?streak=hot|fire|nuclear` (the lab + the test page — never a clocked run): HOT STREAK's look held at that level the whole run.
```

### before `const N = new Float64Array(21), MUS_AT = 20, ACC = 0, LAST = 1, CLOCK = 2, OUT_AT = 3, PAN`

```js
// (ZERO GARBAGE IN PLAY: the clocks are floats that change every frame — in a typed array, never a variable a closure holds)
//  N: [0] the tick time owed (the lab's way) · [1] the last frame's time · [2] the picture's clock, s · [3] when the car was out ·
//  [4] the panel's last paint · [5] this frame's own work, ms · [6] the last write to the page · [7] the last tier step · [8] the last look
//  change · [9] how much of THE TITLE's logo shows · [10] the picture's clock when the car was out · [11] when the OUT card came up ·
//  [12] the phone's own cadence · [13] THE SOFT RULE's last step · [14] THE CLOCK: this page's time of the segment's first tick ·
//  [15] the count's end (a hold's way back; 0 none) · [16] the fps line's last paint · [17] this frame's update ms · [18] its build ms ·
//  [19] its submit ms
```

### before `const PID = new Int32Array(4).fill(-1), PSIDE = new Uint8Array(4), PAGE = new Int32Array(4`

```js
// ---- THE INPUT: TWO THUMBS. Every thumb on the glass is remembered with its HALF of the screen: the newest thumb speaks. Four slots, made once.
// 7A — THE GHOST THUMB (two players, live: "my car was automatically steering hard right"): a thumb was removed ONLY by its pointerup /
// pointercancel — when iOS never delivered that lift, a stale RIGHT thumb spoke for ever, nothing cleared it between runs, and a 5th thumb
// overwrote slot 0.
// THE STEERING HOTFIX (Dec 10 — the owner, Justin, Bill on iPhones: "steering is 100% broken — literally nothing"): 7A's two removers
// DROPPED FINGERS THAT WERE REALLY ON THE GLASS whenever iOS's delivery differed from a desktop engine's — `lostpointercapture` taken as a
// lift (iOS's implicit touch capture), and THE TRUTH FROM THE GLASS pairing a touch with a thumb BY POSITION (< 48 px) on touchstart and
// dropping every touch thumb it could not match / count (iOS's own order of touchstart vs pointerdown, its coordinates, its touch list).
// Now ONE rule each, nothing by position, nothing on a touchstart: a thumb goes at ITS OWN pointerup / pointercancel · when the glass is
// EMPTY (a touchend / touchcancel with `e.touches.length === 0` — every touch thumb goes: the ghost's cure) · a lost capture lifts only a
// mouse / pen (never a touch) · letGo() at every run's start + whenever the run is not driven (setState) · all 4 taken → the OLDEST.
```

### before `function noteIn() {`

```js
// ---- THE PRESS QUEUE (THE QUICK-TAPS HOTFIX, Dec 11 — Bill: "it doesn't register, especially with a lot of immediate lefts and rights").
// The ticks used to READ THE THUMBS ONCE A FRAME: a tap whose press + lift both landed between two frames (a quick tap in a slow frame, a
// tap under one tick) never reached the engine; and THE THUMB cap (20 changes a second — the rule set's) skipped a change "until the next
// tick" — but the next tick read the glass again: a short tap held back by the cap was GONE. Now EVERY change of the input is queued IN
// ORDER the moment its event arrives (noteIn — every input handler calls it); each tick takes the queue's HEAD and lets it go only once the
// engine TOOK it (the cap waits, never drops). THE RULE: EVERY PRESS THE PLAYER MAKES TURNS THE CAR — at least one tick, in order. A lift
// still in the queue between two DIFFERENT sides goes (L → R straight: the lift is no press, and the cap keeps its room); a re-press of
// the same side keeps its lift (L · 0 · L — two presses). The engine + the judge are untouched (every replay identical).
```

### before `if (/[?&]inputlog=1\b/.test(typeof location === 'object' ? location.search : '')) {`

```js
// `?inputlog=1` (THE STEERING HOTFIX; THE QUICK-TAPS HOTFIX, Dec 11 — OFF THE ROAD): any page (the lab, /sideways-play, the cartridge, the
// daily). The page's own order of pointer / touch / capture events is RECORDED QUIETLY through the run (nothing drawn, nothing written to
// the page while you drive) and shows ONLY once the run is over — the lab's OUT card, the end screen (the test page's, the cartridge's, the
// daily's): the last 40 events + the thumb table + ONE count line (presses seen · changes the engine took · cancels · the cap's waits) —
// one phone screenshot right after a miss. Each event line: seconds since the GO · the event (PD / PU / PC! pointer down / up / cancel ·
// TS / TE / TC! touch start / end / cancel · lc / gc capture lost / got · pm / tm moves ×n) · its pointer + side or its touches · after
// it: the thumbs (pointer id + side, * = the newest) · the input · q = presses waiting · k = the engine's tick. Off = nothing listens.
```

## js/games/sideways/streak.js

### the header

```js
// SIDEWAYS — HOT STREAK (P4D — docs/sideways.md "HOT STREAK"; the owner's notes: docs/games/plan.md "SIDEWAYS — HOT STREAK + THE ICON (Dec 6)").
// FUN, NOT DIFFICULTY: a count the run's OWN events drive — LOOK + SOUND ONLY. Never the speed, never the score (CORNERS), never the hash,
// never the proof's verdict, never a board. PURE + INTEGERS ONLY + CROSS-ENGINE SAFE (the lint reads it, as the engine): the same streak on
// every engine, live or replayed (the end screen's BEST STREAK is the judge's own replay — a refresh shows the same number).
//   +1   a PERFECT corner (the engine's K.pf) · a NEAR MISS on a car (the engine's K.nm) · 7A: a CLEAN JUMP (the engine's K.jn — its landing)
//   HOLD a corner whose exit was judged NOT perfect (the engine's K.pj − K.pf): the count STAYS (P5 — THE HOT STREAK FIX, the owner's
//        run: 18 PERFECTS in 37 corners gave BEST STREAK 3 — P4D's one-level-down wiped every streak at HOT; docs/games/plan.md
//        "SIDEWAYS — GO-LIVE (Dec 6)")
//   0    a BARRIER SCRAPE: the car's outermost corner within STREAK.gapCm of the barrier (its foot SHOULDER past the edge line — the view's
//        sparks' own test, in whole numbers: the model's half box turned by the nose's angle off the road). Once a scrape: the next only
//        after the car has come STREAK.offCm clear (the sparks' own hysteresis)
// THE LEVELS: HOT ≥ 3 · ON FIRE ≥ 6 · NUCLEAR ≥ 10 (STREAK.at). BEST STREAK = the highest count of the run.
// In one tick the gains come first, then a scrape (a fault always has the last word).
//   createStreak() · resetStreak(S) · streakStep(S, K, C) (after the engine's step — engine.js#tick does it) · levelOf(n)
```

## js/games/sideways/traffic.js

### the header

```js
// SIDEWAYS — TRAFFIC (P4C — docs/sideways.md "TRAFFIC"): slower cars driving THE SAME WAY, in the highway's three painted lanes. PURE +
// INTEGERS ONLY + CROSS-ENGINE SAFE (the engine's own rules: shifts, Math.floor, Math.imul, the seeded integer dice — never a float, a sine
// that is not the table's, a clock). Part of THE COURSE (its state lives on the course object: every ghost's own road carries its own
// copy) — the same cars for every phone of a match, in every engine, and in the judge's replay.
//
// THE MODEL: a stage's traffic is ONE RIGID PATTERN — every car of the stage drives at ONE speed (the row's `tf` percent of the stage's own),
// so the cars never move against each other: THE GAP RULE is proven on the pattern once, when it is laid. The pattern is laid when the
// course draws the stage's first sample after its bridge (A — the ANCHOR) at THE PACE CLOCK's tick there (tT = the tick a car driving the
// centre line at the road's own speed reaches A — course.js#pace): car j is at A + o_j at tick tT, and moves V a tick from there.
//   ENTRY  a car is on the road from the moment it passes A (the bridge's far end) — before that it is not (the bridge stays clear)
//   EXIT   it leaves the road `TRAFFIC.exitCm` before the next bridge (E — known once the course draws that bridge)
//   THE SEE LINE (P6B — v8, `T.line`): MEASURED FROM THE PLAYER, NEVER THE PACE — each car is decided ONCE by THE RUN'S OWN CAR (engine.js#step's
//          `own`), the tick it first stands past A: its REAR ≥ THE SEE LINE ahead of your NOSE → on the road until its exit; closer → it never
//          exists for this run. The same answer whenever the road is built (a phone 600 m ahead, the judge 320 m). Fewer cars only, never more.
//   THE PLAYER'S ANCHOR + THE OWN PRUNE (v8, `T.anchor`): a stage's pattern is timed when THE RUN'S OWN CAR passes P (`anchorCm` before A), and
//          what it would not reach before the exit comes off when it passes `pruneCm` before it — never by the pace clock, never by how far
//          the road was built (v7 pruned at the drawn bridge: the phone + the judge disagreed). The whole story: docs/sideways.md "THE SEE LINE".
// THE GAP RULE (pattern time): never three abreast — a PAIR fills the two OUTER lanes and leaves the MIDDLE (the road's own line: every
// corner's radius is built for it), only where it leaves a drifting car's width + room, and never two pairs running;
// between two cars at least both lengths + yours + `swBase` ticks of closing, and `swLane` more for every lane the free way moves.
// A car = (lane −1 · 0 · +1, its offset, its kind — SUV · sports car · delivery van · THE COP CAR · THE SEMI: P4C's add-on, JAYWALK's car kit).
//   trafficReset(C) · trafficStage(C) (the course, at a stage's anchor) · trafficExit(C, bridgeSample) · carAlong(C, s, j, t, loose) ·
//   carPose(C, id, t, out, loose) · trafficSee(C, al, t) (THE SEE LINE — the run's own car) · trafficTick(K, C, al, stage, own) (the
//   engine's step: THE SEE LINE · THE HIT → OUT 'car' · THE NEAR MISS → the car's `nm*`)
// v13 — SMART TRAFFIC (`T.smart`; SMART in tuning.js): THE LANE CHANGE + THE BRAKE, laid on the pattern (trafficStage — their own dice, every
//   fairness rule checked there: a move that would break one is never laid), STARTED by THE RUN'S OWN CAR (trafficSee — `tbt`, the tick it
//   signals): slipOf (how far a braking semi has dropped behind the pattern) + latOf (a lane changer's place across the road) are part of
//   carAlong / carPose — the hit, the near miss, THE AIR, the bots' look and the drawing all read them. gemBeside: THE SQUEEZE's place (GEM)
```

### before `function smartLay(C, s, rs, rows, lane, dv, swLane, V, P) {`

```js
/** v13 — SMART TRAFFIC laid on slot s's pattern (`rows` rows: RM their masks · RD the die each drew on top of THE GAP RULE's least (−1 the
 *  first) · RJ its first car): THE LANE CHANGE for a single car · THE BRAKE for a semi — its own dice (the seed + the road stage: never the
 *  pattern's), the chance growing a stage from SMART.from. THE FAIRNESS RULES, with the gaps the pattern really has: never two moved rows
 *  running, never a pair; a lane change ONE lane over, THE GAP RULE held to the rows before + after it DURING the move (the car across both
 *  lanes — the free way as narrow as it gets) and AFTER it; a brake only where the gap behind the semi holds its whole drop more. Its trigger
 *  distance (FP): the warning + the move at the stage's closing + a margin — trafficSee keeps it on the picture */
```

### before `const HAIR_S = Math.floor(cm(CHASE.hairCm) / DS);`

```js
/** 7B — THE COP CHASE: the slot's CHASE COP (its car index j) — or −1: none (yet). The FIRST cop car of the stage's pattern, in the order it was
 *  laid, whose PASS POINT E (where a car on the stage's pace passes it: A + o · vp / (vp − V) — a pattern number, the same for every phone of a
 *  match) is ≥ `clearT` ticks of travel past the bridge, has `c0` … `c1` of the stage's corners still to come, no HAIRPIN sign from 12 m behind
 *  it to `hairCm` on, and its seeded dice (the seed, the stage, the car) under `pct`. A stage whose jump was planned (course.js#jP) has none;
 *  nor an older rule set. `idx` = the asking car's sample: a pass point whose look-ahead lies past what every engine surely has built (idx +
 *  AHEAD) is not decided yet (−1 — every later cop is further still). PURE + integers; reads the course only, writes nothing */
```

### before `export function trafficTick(K, C, al, stage, own = 0) {`

```js
/**
 * ONE TICK of traffic for car K (the engine's step, after the move): `al` = your car's distance up the road now (FP), K.al the tick
 * before. `own` = K is THE RUN'S OWN CAR (engine.js#tick — the live run, the replay, the judge, a ghost's confirmed car): THE SEE LINE is
 * decided first (trafficSee); a look-ahead's car (own 0) reads the cars not decided yet as on the road (carAlong's `loose`). THE HIT (your box against a car's box — both rotated, the separating-axis test, integers) → 1 (the step puts the car OUT,
 * cause 'car': K.hitId = the car). THE NEAR MISS (feel only — never in the hash, never scored): the tick your centre passes a car's
 * centre with at most `nearCm` of air between the two boxes and no touch → K.nm++ · nmTick · nmSide (the side the car was on: −1 left)
 * · nmKind · nmId. THE AIR (K.air) for the bots. → 0
 */
```

## js/games/sideways/tuning.js

### before `export const MAX_LOG = 16384;`

```js
/** a run's log = its INPUT EVENTS, one whole number each: tick * 4 + the input from that tick on (never more than MAX_LOG: an event past it is
 *  not taken, live and replay alike). THE INPUT: 0 = let go · 2 = held, the LEFT half of the screen · 3 = held, the RIGHT half (1 — a hold with
 *  no side — is refused). THE RULE SET's version (LOG_V) is in the run's hash from tick 0, so no run is ever mistaken for another set's; an old
 *  set's run is judged by ITS OWN table (RULE_SETS below), paid, and ranks only while proof.js#RANKED names it. The sets, newest first (the whole
 *  story of each: docs/sideways.md): v13 GOLD GEMS + SMART TRAFFIC (a fresh board `sideways-v13`) · v12 THE LATE GAME · v11 THE COP CHASE ·
 *  v10 JUMPS · v9 THE CURVE KEEPS CLIMBING · v8 THE SEE LINE · v7 FAIR TRAFFIC · v6 TRAFFIC · v5 THE STRAIGHTEN REMOVED · v4 TWO THUMBS + PERFECT */
```

### before `pfOut: 25,`

```js
/** PERFECT (P3A — docs/sideways.md "PERFECT"; judged by the step, part of the replay + the hash): a corner taken on A TIGHT LINE and
 *  EXITED STRAIGHT + CENTRED — the RESULT is judged, never the number of taps.
 *    pfOut    THE LINE: all the way through the corner the car's centre is never further than this to the OUTSIDE of the centre
 *             line, percent of the road's half width (it never runs wide)
 *    pfWait   THE EXIT is judged this many ticks after the corner's last sample is behind (0.3 s) — or the moment the next
 *             corner begins, when that comes first (an S-bend)
 *    pfHead   … the direction the car MOVES is within this of the road's own (A16 — 6°)
 *    pfSlide  … the slide is over: the nose within this of the direction it moves (A16 — 8°)
 *    pfLat    … and the car's centre within this of the centre line, percent of the half width */
```

## js/games/sideways/view.js

### the header

```js
// SIDEWAYS — THE VIEW (docs/sideways.md "THE VIEW" · "THE SKY" · "THE WORLD" — every piece's whole story there): three.js (0.160, the
// READABLE build — the page's import map). A VIEW only: it reads the engine's road (the ring's integers) + the drawn car, and decides nothing.
// THE CAMERA (angled overhead, never turning, leading the road) · THE ROAD (one ribbon rebuilt every 4 m: asphalt + its paint, the barriers,
// the neon tubes by night, the piers) · THE ROADSIDE (lamps, chevrons) · THE WORLD (the bridges, the towers through the clouds) · THE TITLE ·
// THE FIRE (fx.js) · THE SKY band (a GEAR UP crossfades it) · THE WATER + THE CLOUDS (the half-size SOFT PASS) · DAY's sun + shadow · NIGHT's
// bloom of TWINS · the cars (cars.js) · the gems (gemview.js) · the weather (district-view.js). ZERO GARBAGE IN PLAY: a frame allocates nothing.
// createView({ canvas, car, props }) → { size, warm, setLook, setPaint, setCar, reset, frame, info, work, dispose }
```

### before `export const DRAWN = Object.freeze({ x: 0, y: 1, h: 2, v: 3, idx: 4, spd: 5, out: 6, t: 7,`

```js
/** the drawn car's record (a Float64Array of DRAWN.n): where each number sits. P3A — what THE FIRE reads: `held` (0 | 1 — the thumb as
 *  it is drawn) · `lat` + `hw` (metres: how far the car is to the side of the centre line · the road's half width there) · `tick` (the
 *  engine's) · `pf` (PERFECTs so far) · `gears` (GEAR UPs behind the car) · `run` (0 the start line · 1 driving · 2 out) · `ot` (THE
 *  CRASH's clock, seconds since the car was out — the picture's, slow motion and all) · `side` (the side it went out on). P4C — TRAFFIC:
 *  `ft` (the world's tick a fraction in — the traffic's clock: the drawn car's, the crash's slow motion after an out) · `hid` (the car you
 *  hit — traffic.js's id, −1 none) · `otick` (the tick you were out) · `nm` `nms` `nmk` (THE NEAR MISS: how many so far · the side the car
 *  was on · its kind — after HIT A CAR, the kind of the car you hit) · `hx` `hy` (where you hit it — metres, the engine's axes) */
```

### before `export const JUMP_LOOK = Object.freeze({ h: 2.4, rampH: 0.95, lean: 0.11, bounce: 0.09, ca`

```js
/** 7A — THE JUMP's LOOK (docs/sideways.md "JUMPS (7A)" — the picture only: the engine flies the car flat along the road; the view lifts it).
 *    h        the flight's top, metres over the ramp's line (a 1 s arc: up off the lip, down past the gap)
 *    rampH    the ramp's lip, metres (the car rides up it, leaves from its height)
 *    lean     the nose's lift on the ramp + at the launch (rad; it dips for the landing)
 *    bounce   THE SUSPENSION on touchdown: the body sinks this far, then rocks back (m — off under reduced motion)
 *    camLift  THE CAMERA LIFTS a touch in the air (the share it pulls back at the top of the arc) · thump the shake on touchdown
 *    edgeW    the broken edges' mesh is built this wide (m) and scaled to the deck's width
 *    (7A's JUMP CAMERA — the run-up's pull-back — is GONE: 7B, the owner "I don't really like that camera pullback". The camera stays the normal
 *    drive camera through a jump; the jump is called early by THE LANE CALL instead)
 *    THE LANE CALL (7B — tuning.js#JUMP.callT): glowing chevron ARROWS painted in the ramp's lane from 2 s of travel before the ramp —
 *    `arrowM` apart, `arrowL` long, `arrowW` of the lane wide; at most ARROWS_MAX · `markFrom` the HUD's JUMP marker shows from this far (m)
 *    before the first arrow until the car reaches the ramp */
```

### before `const ROAD_PARS = 'varying vec3 vLane; varying vec3 vRW;`

```js
// ---- THE ROAD's SURFACE (P2B): three.js's own Lambert (the sun, its shadow map, the fog) with three pieces added —
//   THE PAINT   the two edge lines (pure white, ON the rule's edge whatever the deck's width: `vLane` = metres from the centre line ·
//               the rule's half width · metres along) + the lane dashes (4 m on, 4 m off), antialiased by the pixel's own size
//   THE ASPHALT its colour tiled in the WORLD (the mesh's uv), its normal map bending the light, its ROUGHNESS in the colour's alpha
//   NIGHT GLOSS a slightly WET deck: the tubes' colours lie along the edges (a band that fades into the road), the headlights' lane ahead
//               of the car, the tail lamps' red behind it — all broken up by the roughness + the bumps, in patches. No second render.
```

### before `const BAND_H = 1.9;`

```js
// ---- THE TITLE (P2C; P3A): THE LOGO — a picture on PURE BLACK, drawn so the black VANISHES: what the picture adds stays, and the scene shows
// through wherever the picture is dark (out = logo + (1 − its brightest channel) × the scene — a premultiplied blend: never a black
// box, never a dark fringe; the picture's own bytes go to the screen as they are).
// P3A — THE BAND (the owner: "the pink + blue barriers interfere with the logo"): behind the word a soft DARK BAND lies RIGHT ACROSS THE
// SCREEN, in BOTH looks (`uBack`): whole behind the logo, fading out above + below it (never a hard edge). The quad = the band (the
// screen's width × BAND_H logo heights), drawn AFTER the bloom — the far road, its tubes AND their glow all fade under it.
// vQ: the logo's own box = −1 … 1 both ways.
```

### before `const NEON = { a0: new THREE.Color(), b0: new THREE.Color(), a1: new THREE.Color(), b1: ne`

```js
// ---- THE NEON PALETTES (the add-on, Dec 4 — the owner: "always the same pink + cyan"): the neon is a PAIR (world.js#NEONS — its first
// colour the LEFT tube's, its second the right one's), every GEAR UP switches to another (scenery.js#neonAt: f(the run's seed, the
// stage) — the same colours for everyone on a seed), and EVERY NEON IS A UNIFORM: the tubes, the road's wet gloss, the bridge's
// outlines + cable lights, the towers' trims, the lamps' glass + pools, the chevrons' glow, the car's underglow, the skid's ember.
// A change writes a few colours — nothing is rebuilt, no picture, no program.
//   a0 · b0   the pair BEFORE the wave (the stage the car is leaving)      a1 · b1   the pair behind it (the stage it has geared up to)
//   a · b     the two, crossfaded with the sky (what has no place along the bridge: the towers, the lamps, the chevrons, the car)
//   da · db   the DAY's pastels, crossfaded (the bridge's accents) · ta · tb the barrier tops' paint by day (softer still)
```

### before `const rampU = { uA: { value: NEON.a }, uB: { value: NEON.b }, uDa: { value: NEON.da }, uDb`

```js
// ---- P4B — THE GHOSTS (docs/sideways.md "THE MATCH"): every rival = THE SAME CAR, see-through, its OWN paint (ghosts.js#PAINTS by seat) —
// ONE instanced draw for all seven (the car's pieces merged once into one geometry: its paint takes the rival's colour, the rest its own),
// no headlight beams, trails, skids or flames, never in the glow pass, never a shadow; drawn after the opaque world with the depth test on
// (on the road, behind a tower) — and a touch BEHIND at equal depth (polygon offset): MY car is always on top. Built + its program drawn
// behind the opening; a frame writes 7 matrices + 7 alphas into arrays made once (zero garbage).
// ---- 7A — THE JUMP's pieces (made once; placed when a jump comes into the road's window — commit(); never visible = never compiled? no:
// they are ALWAYS drawn (frustumCulled off), parked far under the world when no jump is near — so the warm-up compiles them before the
// first drive and a run never compiles a program)
```

### before `const RS = new Int32Array(13), RF = new Float64Array(2), SETK = new Int32Array([RS_NONE, R`

```js
// ---- THE ROAD IN SLICES (P3B — THE STUTTERS; docs/sideways.md): the NEXT window is built AHEAD, a SLICE a frame, into THE OTHER SET of
// buffers; the frame that needs it only SWAPS the sets (`commit`) — a buffer is never written while the GPU may draw from it. A window needed
// before it is whole is finished there and then — counted (`WORK[5]`). `?road=whole` = P3A's way.
//   RS: [0] the window being built (its first sample; RS_NONE = none) · [1] its samples built · [2] its piers' parts · [3] its lamps ·
//       [4] its signs · [5] its first bridge sample (−1 none) · [6] its towers: 0 due · 1 not due · 2 laid · [7] the towers' blocks ·
//       [8] the towers · [9] the set it is built into · [10] the set on screen
// P4A: RS[11] = the first sample the staged set still NEEDS (its ribbon is written from there on: the ring keeps the rest) · SETK = the
// window each set holds (RS_NONE: nothing yet) · RFI[0] = the run's origin is fixed (THE RING: one origin a run — slot writes never move)
```

## js/games/sideways/world.js

### the header

```js
// SIDEWAYS — THE WORLD's SHAPES (P2C — docs/sideways.md "THE WORLD"): THE BRIDGE (the owner's two approved paintings, built in code) + THE
// TOWERS THROUGH THE CLOUDS. A VIEW's file: WHERE they stand is scenery.js's (pure, f(the course)); this file is WHAT they are.
// Everything is DECO BLOCKS — ONE instanced unit box a draw, each block with its own place + turn, a TAPER (its top narrower or wider:
// a spire, a pyramid, a sunburst's ray), its day colour, its night NEON, and what it is:
//   kind 0  a BODY (lit; by night a dark silhouette — with rows of lit WINDOWS when flagged)
//        1  a TRIM (by day an accent — mint, salmon; by night a NEON TUBE: unlit, it glows through the bloom)
//        2  a CABLE piece (by night a string of lights: a bead of its neon at each piece's middle)
//        3  a HANGER (by night a soft glow)
//   flag 1  THE HEAD of a bridge tower — the part that spans the road (P3A, the owner: it stays SOLID — the car drives under it; P2C faded it)
//        2  WINDOWS on its upright faces (a baked picture — never a window's own geometry)
// THE SHAPES ARE TEMPLATES, laid once behind the opening (plain code, garbage and all — nothing is driving yet): a bridge for every row
// of THE STAGES (its length + its deck's width are the row's), six tower variants. In a run a bridge is ONE copy of its template into
// the instance buffers; a tower is one tight loop over its template (scaled, moved, tinted) — typed arrays only: ZERO GARBAGE IN PLAY.
// NO three.js HERE (the shapes are numbers: the unit tests read them in Node) — the two things that are three's take it as their first
// argument: createBlocks(THREE, max) · windowTexture(THREE).
```

### before `export const BRIDGE = Object.freeze({`

```js
// =====================================================================================================================================
// THE BRIDGE (the look target: Downloads\grok\sideways\look\bridge\bridge-day.png + bridge-night.png — two tall stepped ART DECO towers
// with setbacks, fins, the tall arch for the road, a SUNBURST CROWN; cream with mint + salmon; the main cables in big sweeping curves
// tower to tower and down to the deck's ends; thin hangers at EVEN spacing; by night neon outlines, strings of lights, lit deck edges).
// OURS RUNS STRAIGHT UP THE SCREEN under an overhead camera, so:
//   THE LEGS stand OUTSIDE the deck (never over the road), stepped, sinking into the clouds like the piers
//   THE HEAD (the arch, the beam over it, its setbacks, the sunburst) spans the road — SOLID: the bridge is a straight, the car drives under it
//   THE CABLES hang in the legs' own plane, outside the barrier; the hangers drop to a SIDE DECK (a cream walk either side, its outer
//   rail lit by night) — the road's own deck + barriers + tubes run straight through
// Local axes: x across (0 = the centre line), y up (0 = the road), z = −(metres along) from the bridge's first sample.
// =====================================================================================================================================
```

## U3 — moved from js/games/sideways/fx.js

### before `export const STREAK_HOW = Object.freeze({ up: 1, down: 2, snuff: 3 });`

```js
/** 7A — JUMPS' two (THE EVENTS' payloads): `jump` {} — the car leaves the ramp's lip · `land` {} — its touchdown past the gap (a clean jump) */
/** P4C — TRAFFIC's two (THE EVENTS' payloads): `near` { side (the side the car was on: −1 left), kind (0 sedan … 4 box truck) } · `hit` { kind } — the crash into a car (its own `crash` follows) */
/** P4D — HOT STREAK's one: `streak` { level (0 none · 1 HOT · 2 ON FIRE · 3 NUCLEAR — now), was (the level before), how (1 REACHED · 2 LOST — a corner not perfect · 3 SNUFFED — a scrape) } */
```

### before `export const STREAK_TRAIL = Object.freeze([1, 1.5, 1.65, 1.8]), STREAK_TAIL = Object.freez`

```js
/** P4D — the light trails by the streak's level: their life × (night) · the tail lamps' light (r, g, b — over 1 = the bloom's) */
```

### before `export const STREAK_FX = Object.freeze({ flame: Object.freeze([0, 30, 36, 44]), trail: Obj`

```js
/** P4D — the streak's fire: the steady exhaust flame's tongues a second (a pair) · the flame trail's puffs a second (a pair) · the rhythm's
 *  pops apart (s) ON FIRE / NUCLEAR · THE BURST's pulse apart (s) · the hot glow's sprites a second — by the level (index = the level) */
```

### before `export function popPlan(sd, tick, cls, out) {`

```js
/**
 * THE BACKFIRE's PATTERN for one burst → out = [n, (delay ms, size) × n] (an Int32Array of 13 — made once). The dice are the run's seed +
 * the tick the burst begins (the same run, the same pops — a ghost's too):
 *   a small corner      ONE small pop
 *   a real drift        ONE BIG POP — or TWO POPS
 *   a long drift        A CRACKLE of 3 – 4 quick pops — half the time ending on ONE BIG BANG
 *   a PERFECT           the crackle, ALWAYS ending on THE BIG BANG
 *   a GEAR UP           THE BIG BANG at once (the shift's punch), two pops of afterburn
 */
```

### before `export const BF = Object.freeze({ big: Object.freeze([12, 15, 18]), gap: 4, odds: 3, secon`

```js
/** THE CARDS PASS — THE BACKFIRES (the owner's ElevenLabs takes — docs/sideways.md "THE BACKFIRES"; LOOK + SOUND only, fx's own dice, never
 *  the engine's): BIG GEAR = the GEAR UP into stage 12 · 15 · 18 (as shown) — a double pop, #5 then #4 `second` s later, in place of that
 *  gear's BIG BANG · a LONG drift's exit = ONE pop (#1 / #2 / #3 at random) 1 time in `odds`, never two within `gap` s (it voices that
 *  release: its crackle's flames stay, their sound is hushed) · each pop a tailpipe FLASH (`flash` s) */
```

### before `export const CRASH = Object.freeze({`

```js
/** THE CRASH (the engine has stopped: a picture only) — its clock. `r` = REAL seconds since the car was out → how fast the picture's
 *  clock runs: a breath of SLOW MOTION as the car tips over the edge (0.1 … 0.55 s), then the drop at full speed */
```

### before `export const DAY_FX = Object.freeze({ ringCover: 0.25, smokeG: 0.5, smokeK: 0.5, soot: 0.3`

```js
/** FIX B — S2 THE DAY EFFECTS: a ring's cover by day · the drift smoke (grey + × its side's neon) · ON FIRE + NUCLEAR's sooty smoke · the
 *  skid's rubber by day (× its alpha) · NUCLEAR's heat pool by day */
```

### before `const PARTS = parts !== false, SKIDS = skid !== false, TRAILS = trails !== false;`

```js
  // P4A — THE HITCH HUNT's A/B switches (the lab + the test page): `?fx=0` the sprites (smoke, flames, sparks, embers) · `?skid=0` the skid
  // marks · `?trails=0` the light trails — each off ALONE (the events still fire: the sounds never depend on a picture)
```

### before `const IBR = ranged(ib, 4);`

```js
  // (P4A — THE HITCH HUNT: a frame that emits hands the GPU only the sprites it wrote — P3A uploaded the whole pool, 45 KB, on every
```

### before `const RPR = ranged(ribG.attributes.position, 6), RTR = ranged(ribG.attributes.aT, 6);`

```js
  // (P4A: a frame's new pieces only — a skid pair + a trail pair; P3A uploaded all 736 pieces, 47 KB, on every frame of a slide AND every
```

### before `function pop(size) {`

```js
  /** ONE POP of THE BACKFIRE: a flame puff at each exhaust — layered sprites: a white-hot core, the tongue, a wisp, the speckle,
   *  smoke after a real pop, sparks; THE BIG BANG adds its flash */
```

### before `if (nightU.value < 0.5) E[13] = DAY_FX.ringCover;`

```js
    // (FIX B — S2: by DAY a ring COVERS a little — added light washes out on the bright deck: PERFECT's gold read olive)
```

### before `adopt() { ADOPT[0] = 1; },`

```js
    /** FIX B — S4: the next frame takes what the drawn record already shows as SEEN (nothing of it fires again) */
```

### before `rebar(x, y, z) {`

```js
    /** 7A — THE BROKEN GAP's REBAR: a few sparks from a rod's hot tip at (x, y, z) (three's axes), dripping into the gap — the view's timer */
```

### before `wreck(x, z, vx, vz, side) {`

```js
    /** v12 — THE WRECK (the view, the frame the tumbling cop meets the car you threaded): at (x, z) — three's axes — moving (vx, vz) m/s:
     *  a hit flash, the crash's sparks + shards, a short FIREBALL (night: neon-hot orange-pink · day: a white-gold flash) + smoke (day grey),
     *  then the event (the sound's crunch + boom, the siren cut). `side` = the way he tumbles */
```

### before `gem(x, y, z) {`

```js
    /** v13 — GOLD GEMS: THE GRAB at (x, y, z) (three's axes — the gem's place, the view's): a gold-white flash, a gold ring racing out on the deck,
     *  gold sparks bursting up + out with a few glints — then the event (the chime). SMART TRAFFIC: a semi starts to BRAKE (the air brake) */
```

### before `update(d, roadH, pair) {`

```js
    /**
     * ONE FRAME, before the picture is drawn. d = the drawn car (the view's DRAWN record), `roadH` = the road's own heading at its
     * sample (radians), `pair` = the neon pair worn now. It writes N (the view reads it back: the shake, the pods, the crash's pose) and gives birth to what the frame needs.
     */
```

### before `if (ADOPT[0]) {`

```js
      // (FIX B — S4: ADOPT — the watched car's totals (or a rebuilt view's run so far) are the fire's "seen" counts, quietly: no BIG BANG, no
```

### at the end of `I[24] = d[DR.jn] | 0; I[25] = (d[DR.jt] | 0) + 1;`

```js
// (7A — a watched car's jumps so far: never a false launch / touchdown)
```

### before `const gap = d[DR.why] === 2, sv = Math.sin(d[DR.v]), cv = Math.cos(d[DR.v]), side = gap ? `

```js
          // the out: where it was going, how it spins — and the burst where it meets the barrier
          // (7A — MISSED THE JUMP: off the broken edge, nose first — no barrier to break; the side it leans to = the side of the road it was on)
```

### before `if (d[DR.hid] >= 0) { if (ON) carBurst(d[DR.hx], -d[DR.hy], side); EV.hit.kind = d[DR.nmk]`

```js
          // P4C — HIT A CAR: the impact where the two met first (sparks + debris), its own event — then the crash as ever
```

### before `const cop = d[DR.why] === 3;`

```js
          // 7B — BUSTED: he rams you from behind — the impact's burst at your tail, then the crash as ever
```

### before `if (ON) {`

```js
          // the splash, far below: a white burst + rings on the water
```

### before `const u = Math.min(1, t / 0.26), back = 1 + 2.2 * (u - 1) * (u - 1) * (u - 1) + 1.2 * (u -`

```js
          // the flip (0 … 0.26 s, a little past the top and back), then the lights snap on — over-bright for a moment
```

### before `ring(P[0], 0.07, P[1], 3, 46, 0.6, neon.a, 0.45, 0);`

```js
            // (… and one racing out along the DECK: on a bridge a phone sees the clouds only as two thin strips)
```

### before `{`

```js
      // ---- P4D — HOT STREAK (streak.js's count, through the drawn record — LOOK + SOUND ONLY): a level REACHED = its pop (+ rings · NUCLEAR:
      // THE BIG BANG) · LOST = a cool-down puff off the exhaust · SNUFFED (a scrape) = the flame out + a smaller puff. While it lasts: HOT a
      // steady exhaust flame + the trails longer + brighter · ON FIRE + backfire pops on a rhythm + the trail itself in flames · NUCLEAR +
      // THE BURST pulsing on the car + a hot glow round it. A ghost's car is never in the record: only YOUR streak burns
```

### before `if (lvl >= 2 && now >= F[27]) {`

```js
        // ON FIRE: the pops on a rhythm (never over a burst's own pops) — P5B (the owner: "the constant rhythm pops are annoying"): LOOK ONLY —
        // the event says `beat`, the sound skips it (sfx.js): a backfire is HEARD only at its usual moments, as before the streak
```

### before `const nc = r === 0 ? neon.a : neon.b, soot = !night && I[22] >= 2, g = night ? 0.2 : soot `

```js
              // (FIX B — S2: by DAY the smoke wears its side's colour — a pastel of the pair, never grey on the grey deck; ON FIRE + NUCLEAR
```

### before `if (run === 1) {`

```js
      // ---- 7A — THE JUMP: the launch (sparks off the ramp's lip + the event) · the touchdown (a spark burst under the car, a dust ring, the event)
```

### before `if (run === 1) {`

```js
      // ---- 7B — THE COP CHASE: he lights up (the event — the whoop + the siren are the sound's) · ESCAPED at the bridge (the event)
```

### before `if (d[DR.ces] > I[27]) { I[27] = d[DR.ces] | 0; EV.escape.wreck = d[DR.cwn] > I[28]; if (E`

```js
        // (v12 — THE SHAKE: an escape by THE WRECK says so — the siren cuts at his hit, never a fade behind you)
```

### before `if (run === 1 && d[DR.nm] > I[20]) {`

```js
      // ---- P4C — THE NEAR MISS (the engine's own: a car passed with a hand's width of air): a few sparks off that side + the event
```

### before `if (run === 1 && F[22] > 0 && !I[13] && d[DR.idx] >= F[22]) { I[13] = 1; F[8] = now; EV.be`

```js
      // ---- YOUR BEST: the gold line is passed — the road ahead flashes gold
```

### before `if (car) for (let i = 0; i < 12; i++) { exhaustFlame(1 + (i % 3)); flameTrail(2 + (i & 1))`

```js
        // (P4D — HOT STREAK's every emitter, warm behind the opening: nothing of a level's fire is a first run in the drive)
```

### before `heroBurst(d, age = 0.05) {`

```js
    /**
     * P5 — THE SHARE CARD's BURST (the owner: "the hero car gets THE BURST — its exhaust flames"): the posed car `d` (the replayed moment
     * view.shot draws) gets THE BIG BANG's backfire + the exhaust flame + NUCLEAR's tail burst — the game's own flame look, its own
     * emitters — born `age` s ago (the frame catches them flaring), the car held still (no throw of its own: the picture is frozen). For the
     * card ALONE: → a restore() the shot calls after its one render (the pool, the dice + the clocks put back as they were; the whole pool
     * re-sent once — at the END only, never in a run). null = no sprites (`?fx=0` · THE FIRE off · no car yet).
     */
```

### before `function exhaustFlame(lvl) {`

```js
  /** P4D — HOT's STEADY FLAME: one short tongue at each exhaust, riding with the car (its throw = the car's own) — a flame that never goes out
   *  while the streak lasts (by day the fire covers: a real fire's orange; by night the warm colour of the pair, + its glow twin) */
```

### before `const s = lvl >= 3 ? 2.1 : lvl >= 2 ? 1.85 : 1.6, tz = car.tail[0][2] + PZ + 0.25, bx = -P`

```js
    // (refine 1: P4D's first look was a pair of thin tongues — too small at 390 by day; now bigger + a white-hot core at each pipe)
```

### before `function flameTrail(lvl) {`

```js
  /** P4D — ON FIRE's FLAME TRAIL: flame left on the road behind each tail lamp (it stays where it was born, rises a little, cools) */
```

### before `function nukeGlow() {`

```js
  /** P4D — NUCLEAR's HOT GLOW: a big soft pool of light on the deck round the car, riding with it (short-lived, laid ~22 a second: a steady glow) — less by day */
```

### before `function nukeBurst() {`

```js
  /** P4D — NUCLEAR's BURST: a fire burst pulsing at the car's tail (every STREAK_FX.burst s) — light, never paint */
```

### before `function streakReach(lvl) {`

```js
  /** P4D — a level REACHED: its pop (HOT a pop · ON FIRE a big pop + a ring · NUCLEAR THE BIG BANG + two wide rings + a kick) */
```

### at the end of `if (lvl >= 3) { ring(P[0], 0.06, P[1], 2, 18, 0.6, GOLD, 0.8, 0.06); ring(P[0], 0.06, P[1]`

```js
// (THE BIG BANG kicks the camera its own 0.2: the shake stays tiny)
```

### before `function coolPuff(snuff) {`

```js
  /** P4D — a level LOST: a cool-down puff of smoke off each exhaust (SNUFFED by a scrape: smaller, quicker — the flame simply goes out) */
```

### before `function nearSparks(x, z, ch, sh, side, spd) {`

```js
  /** P4C — THE NEAR MISS's sparks: a short fan off the side of your car the passed car was on (x, z three's; ch / sh the car's heading) */
```

### before `function lipSparks() {`

```js
  /** P4C — HIT A CAR's impact: where your car met the other (x, z three's) — a white-hot burst, sparks both ways, a few shards + smoke */
  /** 7A — the launch: a spray of sparks off the ramp's lip under the tail, thrown back + down */
```

### before `function landBurst(night) {`

```js
  /** 7A — the touchdown: sparks out from under the car, low + fast, + a dust ring on the deck (by night in the pair's colour) */
```

### before `function gapDust() {`

```js
  /** 7A — MISSED THE JUMP: a puff of concrete dust where the car went over the broken edge (no barrier, no fire) */
```

### before `function wreckBurst(x, z, vx, vz, side) {`

```js
  /** v12 — THE WRECK's burst behind you: carBurst's flash, sparks + shards — moving with him — then a short fireball + a smoke puff */
```

### before `blankE(); E[0] = x; E[1] = 1.2; E[2] = z; E[3] = vx * 0.85; E[5] = vz * 0.85; E[6] = 0.3; `

```js
    // the hit flash: a big white-hot burst (day: white-gold) — readable at the screen's bottom edge on a phone
```

### before `for (let k = 0; k < 9; k++) {`

```js
    // the fireball: hot tongues rolling up + back (night: orange-pink neon · day: gold → orange)
```

### at the end of `E[3] = vx * 0.85 + (rnd() - 0.5) * 5; E[4] = 2.5 + rnd() * 4; E[5] = vz * 0.85 + (rnd() - `

```js
// (they ride his momentum: near him, at the screen's foot)
```

### before `for (let k = 0; k < 5; k++) {`

```js
    // the smoke puff: dark by night (it reads on the neon), grey by day
```

### before `function crashBurst(side, roadH) {`

```js
  /** THE CRASH's burst: where the car meets the barrier — sparks, shards, a fire burst; the tube breaks there */
```
