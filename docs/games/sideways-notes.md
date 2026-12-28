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

## U3 (Dec 28 2026) — moved from view.js

```js
// view.js, before: export const CHASER = Object.freeze({ near: 4.9, far: 12.5, ease: 3, blend: 0.9, peel: 1.6
/** 7B — THE CHASER (the cop car that lit up — docs/sideways.md "THE COP CHASE ON SCREEN"): he follows YOUR OWN LINE (the path your car drew)
 *  `near` + `far` × (THE GAP / CHASE.gapMax) metres behind you (centre to centre — `near` = his nose on your tail), the distance eased `ease`
 *  a second; he comes off the lit car's own place over `blend` s · ESCAPED: he peels off — `peelM` further back + `peelSide` m to a side over
 *  `peel` s, fading · BUSTED: he closes to `ram` m in `ramS` s (the ram) and stays there, lit, while you crash */
// view.js, before: export const LEAN_FROM = 32, LEAN_AHEAD = 6, LEAN_REACH = 0.8;
/** P5B — CAMERA FEEL (subtle — the owner): GEAR UP = a small ZOOM-OUT kick (the camera ${GEAR}% further, eased back over 0.6 s) · NUCLEAR reached =
 *  a short PULL-IN, eased back · a NEAR MISS = a tiny SHAKE (a few px at 390, gone inside 0.25 s, its own cooldown). View-only, read off the
 *  drawn record; never the HUD (drawn in its own pass); reduced motion / the site's Reduced effects / the calm camera = none of them */
/** P6 — FAIR TRAFFIC's LEAN: above LEAN_FROM m/s the camera's look-ahead sample moves LEAN_AHEAD samples further a m/s (½ m each) and its lean
 *  reaches LEAN_REACH m further a m/s (at most 6 m/s over: v7's top 36.9 → +29 samples, +3.9 m) */
// view.js, before: if (uNight < 0.5) {
// FIX B — S2 THE DAY ROAD (the review's order — the night is untouched: every line below is DAY only):
//   THE KERB   the barrier that ends your run = the clearest line on the screen: a bold painted kerb ${KERB_W} m wide against each
//              barrier's foot — blocks of that side's NEON as paint + white (the pair the tubes wear by night, THE WAVE's new pair behind its
//              front) + a dark contact line where the deck meets the barrier
//   THE DECK   the asphalt takes the stage's sky (its horizon colour, hue only) — never one flat grey under four skies
// view.js, before: const RAMP_V = `attribute float aTop; varying vec2 vUv; varying float vTop; void main() { 
// ---- 7A — THE RAMP: a wedge in its lane (uv: x across 0 … 1, y up the ramp 0 … 1 · aTop 1 = its slope, 0 = its sides + lip). NIGHT: a dark plate
// under NEON CHEVRONS in the stage's pair (they chase up the ramp), its edges + lip lit — its twin in the glow pass draws the light alone. DAY:
// the pair's pastel, cream chevrons with a dark edge (U2), a white lip; the sides plain concrete
// (7B follow-up — the owner: the ramp's chevrons pointed BACKWARDS: their tip is now at the FRONT, pointing up the road the way traffic goes)
// view.js, before: const ARROW_V = `attribute float aI; varying vec2 vUv; varying float vI; void main() { vUv
// ---- 7B — THE LANE CALL: chevron ARROWS painted flat on the deck in the ramp's lane (uv: x across 0 … 1, y up the road 0 … 1; aI the arrow's
// number, 0 = the furthest from the ramp). NIGHT: neon in the stage's pair, a pulse running up the lane toward the ramp (still under reduced
// motion) — its twin in the glow pass. DAY: CREAM with a 2 pt dark edge (U2). Outside the chevron: discarded
// view.js, before: function edgeGeometry(THREE, tips) {
/** 7A — ONE broken edge, built `edgeW` wide across (x), at the lip line z = 0, broken INTO the gap (local −z): the teeth (flat, a hand over
 *  the deck), the slab's cut face (2.2 m deep, its normal into the gap — the far edge, turned round, shows it to the camera), the REBAR
 *  (rods out of the slab, some bent down; their last 12 cm hot). The tips' places (local) → `tips` (x, y, z a rod). Made once */
// view.js, before: const STATIC = roadMode === 'static', WHOLE = roadMode === 'whole' || STATIC, GPU_OLD = gp
  /** P3B — THE STUTTERS' A/B (the lab's switches): `?road=whole` = the road as P3A built it (the whole window in the frame that needs
   *  it, into the buffers it is drawn from) · `?gpu=p3a` = the passes as P3A drew them (the soft pass at half the canvas, the backdrop
   *  first, three.js's own soft shadows, both sky pictures always read) — the "before" of every number of the pass */
  // (P4A — `?road=static`: one long window, laid once — P3A's whole build, never again in the run)
// view.js, before: const FX_ON = fxOn !== false, CHASE = FX_ON && chase !== false, REDUCED = !!reduced;
  /** `?fx=0` — THE FIRE off (P3A's A/B: P2C's picture — no sprites, no ribbons, no chase lights: the before of the draw calls) ·
   *  `?chase=0` — the chase lights alone off (the tubes' colours as the palette has them: the neon + the ghost checks read them) */
// view.js, before: const WORLD = world !== false;
  /** `?world=0` — THE WORLD off (P2C's A/B: P2B's bare roadside — no bridge, no towers through the clouds, no billboards): the before of
   *  the draw calls + the frame budget, and the ghost test's strict half (the road's own tubes, nothing else glowing) */
// view.js, before: const CALM = !!calm, LEAD_K = CALM ? 0.36 : 0.62, LEAD_MAX = CALM ? 5.5 : 11, LEAD_EASE = 
  /** THE CALM CAMERA (P2B — `?cam=calm`, a lab switch to test the owner's possible motion sickness; the normal camera is unchanged):
   *  HALF the sideways lead (× 0.36, ± 5.5 m — normal × 0.62, ± 11 m) · the lead itself EASES IN (4.5 a second, on top of the
   *  camera's own follow — normal: none, the lead jumps with the road) · NO SHAKE at OUT · the car's body does not roll in a slide */
// view.js, before: const idx = new Uint32Array((2 * NS - 1) * (verts / 2) * 6);
    // strips of quads: each pair of neighbours in the cross-section's list, sample to sample
    // P4A — THE ROAD's RING: sample k lives in slot k mod NS; row j joins slot j mod NS to slot (j + 1) mod NS, the rows laid TWICE over
    // (2 NS − 1 of them) — so any window is ONE contiguous draw range from its first sample's slot (a window that moves only moves the
    // range). `?road=whole` / `static` lay slot = sample: rows 0 … NS − 2, as before.
// view.js, before: const chaseU = { value: CHASE ? 1 : 0 }, CHASE_GLSL = `float mine = swSide.x * step(vCh.y,
  // THE BARRIER TOPS: a vertex carries its SIDE (its colour attribute: r = the left barrier, g = the right) — the colours are the pair's.
  // DAY: paint (lit, shadowed) in the pair's softest pastels · NIGHT: THE TUBES — unlit, the pair's two colours, the old pair still ahead
  // of THE WAVE; the front itself flashes.
  // P3A — THE CHASE LIGHTS: a vertex also carries `aCh` — the metres along the road · the side of the corner that comes NEXT (the
  // course's own `ps`). The tube on THAT side — the side to hold — pulses in sequence TOWARD the corner; the other one stays steady.
  // By day the same pulse is a dash of the pair's vivid colour running along the pastel paint.
// view.js, before: const DV = createDistricts(THREE, { scene, soft, ride, timeU, nightU, hazeU, camU, neon: N
  // ---- THE DISTRICTS (Dec 16 — district-view.js; docs/sideways.md "THE DISTRICTS"): the skies + palettes past DOWNTOWN, the roadside's other
  // shapes, THE STORM's rain + lightning, THE TUNNEL CITY — its walls are a ribbon of the road's own window (`tunG`: build() lays it, the
  // ring + the two sets + the ranged uploads are the road's), its rings, its portal. LOOK ONLY: the road's own meshes are never touched.
// view.js, before: { const sn = surfG.attributes.normal.array, tn = topG.attributes.normal.array; for (let i 
  // P3B — THE ROAD's TWO SETS OF BUFFERS (THE ROAD IN SLICES, below): the NEXT window is built into the set that is NOT on screen, a
  // slice a frame; the frame that needs it swaps the two. What never changes is shared, written ONCE: the indices, the tops' sides, and
  // the normals of the surface + the barrier tops (straight up).
// view.js, before: const RANGED = ['position', 'normal', 'uv', 'aLane', 'aCh'];
  // P4A — THE HITCH HUNT: A SLICE GOES UP WHEN IT IS BUILT. P3B handed the whole window (≈ 250 KB: the surface, the walls, the tops) to
  // the GPU in the ONE frame that swapped it in; now each set's changing attributes carry UPLOAD RANGES (ranges.js — zero garbage) and an
  // UPLOADER (a mesh of the staged set that draws nothing: its material is never drawn, but the renderer still hands a changed geometry's
  // ranges to the GPU) takes each slice up in the very frame it was built — the swap itself uploads nothing.
// view.js, before: const HUDU = hudUniforms(THREE), SBOX = new Float64Array([-1, 0, 0, 0]);
  // P4C — TRAFFIC (cars.js): the course's cars, instanced a kind (built once; no traffic kit = none drawn — the rules still have them)
  // P5 — CARS UNDER THE SCORE: the score's block on the picture (cars.js#HUD_GLSL) — the traffic, its lamps + the ghosts thin out under it
// view.js, before: const CHR = new Float64Array(CH_N), CHS = new Float64Array(14), PR = new Float64Array(CHAS
  // ---- 7B — THE CHASER (CHASER above): the record the cars draw him from (CHR — cars.js#CH_N) · his state (CHS: [0] — · [1] the distance
  // eased · [2] the chases seen · [3] the light-up's time ([0] the escapes seen then) · [4 … 6] the lit car's place then (x, y, h) · [7] the escape's time (−1) · [8] the
  // peel's side · [9] the out's time (BUSTED) · [10] the lit car's id · [11] the candidates' last look) · YOUR PATH (PR: x, y, h, s a frame —
  // the ring; PRN: [0] points · [1] the head · [2] s) · a scratch pose (CP)
// view.js, before: function layoutSky() {
  // ---- THE SKY's place on the screen: the picture ACROSS the screen; the band = its rows down to the horizon. An upright phone shows
  // the whole sky at the picture's real size (1170 px of its 1280: never upscaled); where that would be taller than BAND_MAX of the
  // screen (a wide window), the band keeps to BAND_MAX and shows the picture's LOWER rows — the sun + the skyline. (The water's mirror
  // still climbs the whole picture.)
// view.js, before: {
    // THE NEON PAIR follows the stage too (scenery.js#neonAt — f(the run's seed, the stage); `?neon=` pins one): the pair the car is
    // leaving + the one it geared up to. The tubes, the gloss and the bridge read both (THE WAVE puts the new one behind its front);
    // everything else takes the two crossfaded with the sky. Colours copied into uniforms that are already there: nothing is made.
// view.js, before: const WORK = new Float64Array(7);
  /** THE STUTTER METER's clocks (the lab reads them): [0] when a window was last built WHOLE in one frame (P3B: never in a run — a new
   *  run's first window, a long stall, `?road=whole`) · [1] when a picture was last uploaded (ms) · [2] when a window was last swapped
   *  in · [3] the road's own work in the last frame (ms: its slice, or its swap) · [4] the most it took in a frame since the run's
   *  start · [5] the windows built whole since then */
// view.js, before: const PB = new Int32Array([-1, 0, 0, 0, -1, 0]), PB_SCAN = 96, PB_SLICE = 48;   // ([5] br
  // ---- P5 — THE BRIDGE AHEAD: while no bridge stands in the window, the NEXT one's blocks are copied + handed to the GPU PB_SLICE a frame (the
  // mesh drawn with no instance meanwhile); the frame it enters only shows it. `?bridge=old` = P2C's one-frame copy.
  //   PB: [0] the bridge staged (its first sample; −1 none) · [1] its row · [2] its blocks handed over · [3] its blocks · [4] the scan's next sample
// view.js, before: for (let l = 0; l < SOFT_RT.length; l++) {
      // THE SOFT PASS: a share of the screen's CSS size a level (P3B — SOFT; P3A: half the canvas, whatever the phone's ratio) · the
      // bloom's targets at CSS size, a share a level (never the phone's 3×: a blur has no use for it). EVERY level's targets are sized
      // here, at a quiet moment: a step in a run picks another, it allocates nothing.
// view.js, before: async warm(l = look) {
    /**
     * EVERYTHING BUILT + UPLOADED BEHIND THE OPENING (FREEFALL's rule): the look's four sky stages, the clouds' atlas, the ripple map —
     * decoded off the frame, uploaded here. The lab then draws a frame of every pass before the first drive (its programs compile there).
     * A picture that will not load leaves its plain stand-in (the page still drives).
     */
// view.js, before: prime(on, idx) {
    /** EVERY PROGRAM OF THE WORLD COMPILES BEHIND THE OPENING (P2C): the start line has no bridge (and may have no billboard) in its
     *  window — for the warm frames a bridge stands in (`on`), so its programs (the picture's, the glow twin's, the
     *  sun's depth) are the GPU's before the first drive; then it goes (`off`) and the road is laid as it is. P3A: THE FIRE the same
     *  way — a sprite of the pool is in the air for the warm frames (the sprites' program + their twin's), every emitter has run. */
// view.js, before: bridgeFlash(t) { NUM[2] = t < 0 || t >= 1 ? -1 : t; },
    /** THE BRIDGE's FLASH — P3's hook, and THE WAVE of a GEAR UP's neon change (the add-on): `t` = how far the change has run, 0 … 1
     *  (under 0 = none) — its front climbs the bridge's cables + towers and the barriers' tubes from the bridge's near end, the NEW pair
     *  behind it, the old one still ahead; the front itself flashes (`flash`: the lab's `?gear=flash` makes it a bright one). */
// view.js, before: shot(d, into) {
    /**
     * P4A — THE SHARE CARD's HERO FRAME (FREEFALL F5A's way: STAGED, never the crash): the car at `d` — a moment of the run the stage
     * replayed (its deepest drift) — drawn ONCE more for the card alone, the camera snapped to it, THE FIRE's moving bits left out (the
     * sprites + the ribbons: they belong to other moments) — P5: but THE BURST from its exhausts, posed for the card (fx.heroBurst) —, no shake, the pods up by night; the picture is copied out of the canvas in the
     * same turn → `into` (a 2D canvas, the card's box). The screen's next frame is the scene as it was. Never in a run.
     */
// view.js, before: frame(d, plain = false) {
    /**
     * ONE FRAME. d = the drawn car, a typed record (DRAWN — the lab writes it, never a new object): x, y (metres, the engine's axes), h, v
     * (radians, clockwise from up), idx (its sample), spd (m / s), out (0 | 1), t (seconds — the picture's clock), dt (seconds since the
     * last frame), stage (the sky's stage: GEAR UPs behind the car), fade (0 … 1: how far the crossfade INTO that stage has come).
     */
// view.js, before: const fast = dspd > LEAN_FROM ? Math.min(dspd - LEAN_FROM, 6) : 0, leadMax = LEAD_MAX + fa
      // the camera: ahead of the car up the screen, leaning to where the road goes (the sample ~26 m on), eased
      // (P6 — FAIR TRAFFIC: past 32 m/s — v7's faster stages — the lean looks further up the road + reaches further, so a car coming round a
      //  sharp curve is on the picture sooner; at the old speeds the camera is exactly P5B's)
// view.js, before: const cr = dout > 0.5 && !REDUCED ? Math.min(1, d[DRAWN.ot] / 0.3) : 0, crk = cr * cr * (3
      // (THE CRASH: the camera stays over the road and WATCHES THE DROP — a thing below the deck is seen further down the screen, so its
      //  target slides that way as the car falls, all the way to the water)
      //  target slides that way as the car falls, all the way to the water. It lets go of the road ahead — the lead + the look-ahead
      //  ease out in the crash's first third of a second — and stays over the CAR: wherever it went out, the drop + the splash are on screen)
// view.js, before: if (SHOT[0]) want.set(dx0 - Math.sin(dh) * SHOT_TAIL, 0, -dy0 + Math.cos(dh) * SHOT_TAIL);
      // (7B — 7A's JUMP CAMERA is gone: the normal camera through a jump; THE LANE CALL calls it early)
      // (P5 — THE SHARE CARD's hero frame: the camera over the car + its burst — the car a touch toward its tail, so the card's crop centres
      //  car + flames, never clamped against the picture's edge: P4A's look-ahead put a drifting car near a side and its tail off the card)
// view.js, before: { const vk = dt > 0.001 && WXP[2] === 1 ? 1 / dt : 0, vx = (tgt.x - WXP[0]) * vk, vz = (tg
      // THE DISTRICTS' own frame: the rain, the lightning (the sky's light lifts a touch with it — never the road's colours), the tunnel's lights
      // (the weather's numbers: the camera's place · the target's own velocity — the flakes streak against it · THE LANE AHEAD on the picture,
      //  the car → the road SNOWFALL.laneM on: the snow thins over it · the headlights' far end: the flakes glitter there)
```

## U3 (Dec 28 2026) — moved from cars.js

```js
// cars.js, before: const PASTELS = [0xf4a7b9, 0x9fd3f2, 0xb7e4c7, 0xfde2a4, 0xcdb9f2, 0xf8c49e, 0xe9eaf0, 0xa
/** THE FADE: over the first metres past the bridge a car comes onto, the last before its exit. P6B — v8 (THE SEE LINE, `T.line`): NO fade
 *  past the bridge — a car is on this run's road only once it came on beyond THE SEE LINE (72 m from your nose), so it is never drawn near you
 *  on its first frame: it comes in with the FAR FADE alone, out at the far end of the road (the dithered see-through car near you is gone) */
//  (the numbers + THE RULE — never a fade inside the hittable zone: carsee.js)
/** P6 — FAR FADE (FAIR TRAFFIC — the players: "semis spawn directly on top of me"): a car fades in from FAR UP THE ROAD — invisible from
 *  FAR_IN metres ahead of your car (along the road), whole by FAR_IN − FAR_D — never a pop close by. Whole before THE REACTION RULE's SEE
 *  (tuning.js#TRAFFIC.seeCm, 46 m): sideways-lab.mjs --only=fair measures the first-seen distance a stage on the phone */
//  (P6B: the numbers live in tuning.js#CAR_FAR — THE SEE LINE is proven against them in Node; carsee.js reads them)
/** DAY: the pastels (a fill car's own from its id) — the cop car + the semi keep their own colours (their models carry no paint) */
// cars.js, before: export const LAMP = Object.freeze({ beam: -1, pool: 8, spray: 16, top: 1.5, flare: 1.4 });
// THE SOFT LIGHTS (Dec 16 — the owner: "they're cut off like by a horizontal line — it needs to diffuse more"). THE CAUSE: a quad's SHAPE …
/** a lamp quad's kind, carried in `a` beside its brightness: a FLARE (a bright core + its halo) · a BEAM on the deck (−) · a POOL of spill (+ 8) ·
 *  a plume of tire SPRAY on the deck (+ 16 — THE STORM) */
---

# U3 — the comments moved Dec 28 from stage.js, hudgl.js, world.js, district-view.js, scenery.js (word for word)

## U3 — moved from js/games/sideways/stage.js

### before `const DIP_IN_MS = 130, DIP_OUT_MS = 220;`

```js
/** THE DIP (the cartridge's start): the screen darkens this fast at the tap — the run's own road (its seed picked by the server AFTER the
 *  tap) is laid behind it — and comes back this fast once it is */
```

### before `if (!CLOCKED) { const f = districtFrom(q.get('district') || ''); if (f > 0) over.from = f; }`

```js
  // THE DISTRICTS — `?district=clear|fog|snow|storm|tunnel` (+ the old words docks · desert; the lab + the test page — never a clocked run): the run STARTS
  // inside that district (its first stage); `&look=day|night` picks the look · `?rain=b` · `?thunder=b` = the storm's backup takes
```

### before `const PLAY = LAB ? playOf(q, RULE_SETS) : null;`

```js
  /** v12 — KEEP CRASHED RUNS: THE PLAYBACK (THE LAB only — /admin's REPLAY links): a kept run's own seed (`?sd=`), rule set (`?rs=`) + input log
   *  (`?rlog=` — runlink.js) drive the car, exactly as the judge replayed it; `?at=` = the tick the picture starts at (the engine runs there
   *  first, unseen — 5 s before the crash) */
```

### before `const WN = q.get('whatsnew') === '1' ? { seen: () => false, mark() {} } : o.whatsNew ? wnStore()`

```js
  // THE CARDS PASS — WHAT'S NEW (whatsnew.js): ONE card a device on a SOLO stage's title — the cartridge asks (`o.whatsNew`), a match + the daily
  //  never do · `?whatsnew=1` (the test page) = a device that never saw it
```

### before `const CHASE_ON = !CLOCKED && q.get('chaseon') === '1', CAR = !CLOCKED ? q.get('car') || '' : '',`

```js
  // P4D — `?streak=hot|fire|nuclear` (the lab + the test page, never the cartridge's clocked run): HOT STREAK's LOOK held at a level (the count stays the run's)
  /** 7B — `?chaseon=1` (THE LAB only — the speed + the look's shots): a cop chase PINNED on (started off every bridge, THE GAP held over 300 —
   *  never BUSTED by it; ESCAPED at each bridge as ever). The run is no longer its log's (the replay line says so) */
```

### before `const gearEl = h('b.sw-gearw', { 'aria-hidden': 'true' }, 'GEAR UP');`

```js
  // P4B — GEAR UP's word (it flashes under the tally at a GEAR UP) + THE MATCH's pieces: the clock of the last 30 s, a rival's name tag, an
  // edge marker's gap. With the HUD in the 3D view these are only the SOURCES of its look (hidden — css .sw-gl): never written in a run
```

### before `const distEls = DISTRICTS.slice(1).map(d => { const w = d.name.split(' '), cut = w.length > 2 ? `

```js
  // (P6 — THE SCORE IN THE CORNER: the score's block top-right; the flashes big + centred in their own block)
  // THE DISTRICTS — THE MOMENT: the district's NAME, big, in GEAR UP's place on the bridge that enters it (GEAR UP's style; a long name on two lines)
```

### before `const logoEl = h('h1.sw-logo', { 'aria-label': 'SIDEWAYS' });`

```js
  // THE TITLE SCREEN (P2C; laid out again in P3A): THE LOGO up top (the view draws it over its dark band — this is its place on the
  // page + its name for a reader), the car parked on the start line, clear in the middle, and BELOW THE CAR: how to play (two lines), ONE
  // bar in SIDEWAYS's ELECTRIC VIOLET (the shell's end-screen bar — a rounded rectangle, never a pill; a tap anywhere drives too), the
  // best. NOTHING lies over the car (the E2E measures it at 390 / 402 / 430).
```

### before `let inputOn = false;`

```js
  // (7A — THE GHOST THUMB: every state that is not a driven run lets every thumb go — the OUT card, the crash, the end, a pause, the count, a
  //  cover; `inputOn` = the input's arrays exist — setState runs once before they are made)
```

### before `let MATCH = false, matchT0 = 0, spectate = false, T_RUN = PLAY ? PLAY.T : null, capped = false, `

```js
  // P4B — THE MATCH: on/off · this page's clock at tick 0 (0 = not adopted) · a spectator (no run of my own) · the rule set's table ·
  // the rivals (ghosts.js — their cars on MY shared road) + their names / seats / paints · whom I watch (−1 none) · THE CAP reached
```

### before `const SH = new Int32Array(3);`

```js
  // THE HERO FRAME's moment (P4A — the share card): [0] the tick of the run's DEEPEST DRIFT so far · [1] how deep (the nose against the way it moves, A16)
  // (the hero frame's moment: [0] its tick · [1] its slide · [2] its sample — FIX B — S11: kept only while its road is still in the course's ring)
```

### before `const HERO_BACK = 160, heroIn = k => k - HERO_BACK >= R.course.n - (MASK + 1);`

```js
  /** FIX B — S11: the hero frame draws from the LIVE course ring (RING samples): its window (HERO_BACK behind … the view's front ahead) must
   *  still be there — the oldest sample the ring holds is course.n − RING */
```

### before `let lost = false, lostT = 0, rebuilding = false, glTries = 0, glDown = null, rebuilds = 0, losse`

```js
  // P5B — THE LOST CONTEXT (FREEFALL's stage.js + JAYWALK's lesson; the owner's iPhone: after a few REMATCHES the score went BLANK — iOS took
  // the context, three.js gave it back by itself and re-uploaded the GL HUD's EMPTIED canvases): `lost` = no picture is drawn until the new
  // view is up (the run itself ticks on — the clock's) · a loss → a WHOLE rebuild a moment later (or at once when the context comes back):
  // a fresh canvas, the view, its pictures, THE GL HUD RE-BAKED from the page's sources, the sounds re-hung on its bus · a few tries, the
  // no-GL line between them. `rebuilds` + `losses` = the tests' eyes.
```

### before `let bestByC = 0, bestK = -1, bestScan = 0, bestOwed = false;`

```js
  // FIX B — Group 3 YOUR BEST FROM THE ACCOUNT: a host's best that says `by: 'corners'` (the cartridge: THE BOARD's own best for this account —
  // the same on any phone) puts the gold line at the CORNER COUNT: the first laid sample whose corner count BEATS it — crossing the line IS
  // a new best. Without it (no account, offline, the lab + the test page) the line stays at this phone's best DISTANCE, as before.
```

### before `const WHY = ['frame', 'road', 'pic', 'shader', 'dom', 'gear', 'tier', 'look'], W_FRAME = 0, W_RO`

```js
  // ---- THE STUTTER METER (FREEFALL's hitch log): every frame of a run over 20 ms is NAMED by the one-off work that landed just before it
  //   road    the road's window was rebuilt (every 4 m)          pic     a picture was uploaded to the GPU
  //   shader  a program was compiled                              dom     the page was written (the HUD's number, a class, the panel)
  //   gear    a GEAR UP's first frames (the crossfade starts)     tier    a quality step (the canvas is re-made)
  //   look    the look turned (day ↔ night)                       frame   none of those — the browser's own (a collection, the compositor)
```

### before `const SOFT_N = 4, SOFT_SPAN = 5000, SOFT_HOLD = 5000, GPU_JS = 5, gAt = new Float64Array(SOFT_N)`

```js
  // THE SOFT RULE (P3B): a long frame — against the phone's OWN cadence — whose frame before held little of OUR work is the GPU's. SOFT_N
  // of them within SOFT_SPAN ms → THE SOFT LEVEL steps down (a texture swap, nothing allocated — so it is made AT ONCE, in the run).
```

### before `const KIND = ['ours', 'busy', 'gpu'], bOurs = new Float32Array(HLOG), bBusy = new Float32Array(H`

```js
  // ---- `?fps=2` — THE BREAKDOWN (FREEFALL FIX B's): each hitch split into OURS (the update · the build · the submit of the frame before the
  // gap), BUSY (the main thread held by other work in the gap — a 4 ms ping that could not run: a collection, Safari's own work) and the
  // rest, WAIT with the thread free (the GPU, the compositor, the display) — put in the biggest of the three. Records made once.
```

### before `function adopt(A, t0) {`

```js
  /** THE SIDEWAYS DAILY A — A HELD TRY PICKED UP (a fresh page, or the server's log differs from this page's): the run REBUILT from the server's
   *  events (`A.ev` — engine.js#replay's input, the v12 PLAYBACK's driver) to the hold's tick `A.at` unseen, its holds (`A.holds`) kept for the
   *  writer, then PAUSED · 3 · 2 · 1 to `t0` (this page's clock at the leg's tick 0 — the server's stamp + 2.4 s): EXACT RESUME */
```

### before `setState('crash'); N[OUT_AT] = performance.now(); N[CLOCK_OUT] = N[CLOCK];`

```js
    // THE CRASH (P3A): the engine has stopped; the picture carries on for a second and a half — through the barrier, a breath of slow
    // motion as the car tips over the edge, the drop through the clouds, the splash — then the card (a tap skips to it)
```

### before `stage.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: `

```js
  // iOS: no long-press callout, no magnifier, no scroll, no double-tap zoom — the touch is the game's (the CSS says the same)
  // THE EMPTY GLASS: a touchend / touchcancel with no finger left lets every touch thumb go (a touchstart only says "the game's touch")
```

### before `let offPad = null;`

```js
  // P4B — THE CONTROLLER (kit/gamepad.js's HOLD channel — lazy: fetched on the first pad this page sees): LT · LB · D-pad left · the stick left
  // = the LEFT half, the right ones = the RIGHT half — the SAME input a thumb gives (the same tick, the same log: the judge can't tell them
  // apart); both held = two thumbs (the newest speaks); unplugged mid-hold = a release. A = the screen's main button (TAP TO DRIVE · DRIVE
  // AGAIN · WATCH's next car; the podium's own data-pad marks first), B = the kit's own (back). Its quiet line never while a car is driven.
```

### before `const runTickNow = now => CK[0] + Math.floor((now - N[T0]) / TICK_MS);`

```js
  // ---- THE HOLD (the cartridge's SOLO run — FREEFALL's + HIGH RISE's): the page hidden holds the run at its tick; back = PAUSED · 3 · 2 · 1,
  // then on. The run's clock stops at the pause (the time away + the count never were run time). No pause left: the run goes on unseen.
```

### before `if (o.recount && (state === 'go' || (state === 'run' && K.t === 0 && performance.now() < N[T0]))`

```js
    // (THE SIDEWAYS DAILY A — o.recount: hidden BEFORE tick 0 (nothing played) = back to the start line, the try's next START begins it again; hidden
    //  in a way back's 3 · 2 · 1 = that way back asked for again on the return (the server stamps it anew — its leg was empty))
```

### before `if (!HOLDS && state === 'run' && o.onHide) { catchUp(performance.now()); try { o.onHide(false); `

```js
    // (FIX A — the review's S3: a MATCH never holds — but what was played goes up NOW (a locked / closed phone's node is complete to its last
    //  word, so the host can end it at its own replayed out — match.js#endedFor); the run goes on unseen)
```

### before `const now = performance.now();`

```js
      // (PHONE BEHAVIOUR — a DAILY on a very slow line: three stamps too late, then it goes on behind the server's clock, a count of its own first — ≤ 5 s: THE
      //  SPEED CHECK takes 8)
```

### before `const fit = () => {`

```js
  // ---- THE QUALITY TIERS (the match kit's rule — kit/tiers.js: a step only at a quiet moment, never in a run; a capped phone is not a slow one)
  // THE LOGO's place: the page lays its box out (CSS: under the corner tab, in the sky), the view draws the picture there — never wider than
  // the picture's own pixels on this screen (its own size: never upscaled). Read here, at a resize — never in a frame.
```

### before `function scoreBoxNow() {`

```js
  /** a BAKE of the GL HUD (a quiet moment: the warm-up, a size; a font that landed late → once more) */
  /** P5 — CARS UNDER THE SCORE: the score's block (the number, its caption, the tally, the STREAK line — the GL HUD's own sources, laid
   *  out where the picture draws them) → the view (CSS px from the canvas's top-left). A quiet moment only (a bake, a size) — never a frame */
```

### before `const worldTau = now => (now - matchT0) / TICK_MS;`

```js
  // ---- P4B — THE MATCH (docs/sideways.md "THE MATCH"): the rivals' ghosts on MY road, a frame at a time — ZERO GARBAGE, no page
  /** the world's tick now (the match's clock: tick 0 = matchT0 on this page's clock), a fraction in */
```

### before `function matchHud() {`

```js
  /** THE MATCH's HUD record: the clock of the cap's last 30 s · a tag over each rival (none near the car on screen) · an EDGE MARKER for one
   *  off the screen ahead / behind ("ALICE +3": the corner gap to the car on screen) — the GL HUD lays them (hudgl.js) */
```

### before `const viewOpts = () => ({ canvas, car, props, traffic, antialias: q.get('aa') == null || !LAB ? `

```js
  // ---- P5B — THE LOST CONTEXT + THE LEAKS (FREEFALL's stage.js: lost → preventDefault → a rebuild a moment later; restored → at once)
  /** the view's switches — ONE place: the first build and a rebuild make the same view */
```

### before `function dropView(v, hd) {`

```js
  /** a view + its GL HUD let go WHOLE: the HUD's quads + atlases, the view's targets + renderer, then the CONTEXT ITSELF (forceContextLoss —
   *  never left for a collection: iOS counts every live context, and a page over its budget loses the one it is drawing with) */
```

### before `noGl: false,`

```js
    /** SIDEWAYS — THE RED CLOUD: true once this page proved it can NOT draw the game (no WebGL — the view would not build): it can never drive a
     *  run, so its host (screen.js) never asks a GO for it and never holds the room's move with one (THE RUN HOLD) */
```

### before `shot(w, hgt) {`

```js
    /**
     * THE SHARE CARD's HERO FRAME (P4A — staged, FREEFALL F5A's way): the run REPLAYED to its deepest drift (or a second and a half before
     * the out), the car drawn there once more for the card alone (view.shot) → a canvas of `w` × `h` | null. At the END only (never a run).
     */
```

### before `setMatch(on) { MATCH = !!on; el.classList.toggle('is-match', MATCH); if (MATCH) { hint.hidden = `

```js
    // ---- P4B — THE MATCH's hands (screen.js + the test page's bot room drive the stage with them — FREEFALL F4B's)
    /** a match on this stage: no title, no TAP TO DRIVE (3 · 2 · 1 starts it), no hold (a hidden phone's run goes on) */
```

### before `count(txt, names, goIn = 1000) {`

```js
    /** 3 · 2 · 1 + the names (BEFORE the GO): `txt` '3' | '2' | '1' — at '1' the GO is handed to the page's own timeline (it shows at
     *  `goIn` ms with nothing written then) · '' = gone. names = [{ name, hex, me }] (built again only when they change) */
```

### before `thumbs: () => ({ ids: Array.from(PID), touch: Array.from(PTOUCH), newest, input: inputNow() }),`

```js
    /** P4B — THE CONTROLLER (kit/gamepad.js's HOLD channel): the pad's side now (0 · 2 left · 3 right) — the same input as a thumb */
    /** 7A — THE GHOST THUMB's proof (the lab's): the thumbs remembered now (pointer ids, −1 free), the newest slot, THE INPUT as the engine gets it */
```

### before `driver(name) {`

```js
    /** 7A — the LAB's hands: a ghost takes the wheel (`name` — a skill) or lets go of it (null) mid-run (the jump tests: the ace to the ramp, then a thumb) */
    // (THE LOCKDOWN CHECK: a TEST ghost's page too — `o.testBot`, a local emulator page only (screen.js / daily-run.js#TEST): the E2Es end a
    //  run on purpose (the wheel let go → the next bend) instead of waiting out a seed's long tail)
```

### before `block(text) { const t = String(text || ''); if (t === blockTxt) return; blockTxt = t; el.classLi`

```js
    /** FIX A — S6 · S16 (FREEFALL FIX B — S8's block): the title holds NO run — `text` says why (a phone not in this room's solo run · a run
     *  that ended when the page closed); '' = the title as it was */
```

### before `sound(flip = true) {`

```js
    /** P4A — THE LAB's SOUND SWITCH: the game's sound ON ↔ OFF (the site's own setting underneath — it stays the default on a fresh visit):
     *  OFF = ALL OFF, ON = the sound + the music on. → 'ON' | 'OFF' now ('' = no sound engine) */
```

### before `clearTimeout(lostT); offGL(canvas);`

```js
      // P5B — THE LEAKS: the GL HUD's quads + atlases, the view, and THE CONTEXT ITSELF given back now (a REMATCH mounts a new stage: the old
      // context never waits for a collection — iOS counts every live one)
```

### before `const OWN_MUSIC = o.music !== 'console';`

```js
    // THE SOUND (P3B): the shared engine, the game's sounds (+ the music on a page of its own) are asked for AT ONCE (beside the pictures);
    // the bytes are fetched + DECODED behind the opening — nothing is fetched, decoded or loaded in a run. Any of it failing = a silent game.
```

### before `if (OWN_MUSIC && !DRIVE && MO) MO.loadMoodMusic().then(d => {`

```js
        // THE MUSIC by THE GAME LOOK (a page of its own — the lab, the test page: the shared music system's mood decks; the cartridge: the
        // console's station, by its MUSIC row) — it starts with the first tap (the shared unlock), under the car's sounds
```

## U3 — moved from js/games/sideways/hudgl.js

### before `export const CALL_S = PF_S;`

```js
/** P4D — HOT STREAK's callout (HOT · ON FIRE · NUCLEAR as each is REACHED): PERFECT's flash, number for number — under a second; it gives way
 *  to a GEAR UP's word (the same place: the two never show together) */
```

### before `export function lowNow(H, D, jr, ju) {`

```js
/** … is it low this frame? (records in, never a decimal handed over: nothing allocated) — a flash is on AND a jump is ahead (the JUMP marker up), under it (`jr`)
 *  or flown (`ju` — the drawn record's fields); once low it stays low until its flash is over: never a hop back up over the road */
```

### before `export const GLOW = Object.freeze({ hMin: 0.1, hK: 0.22, hz: 2.6, a: 0.9, aK: 0.7 });`

```js
/** 7B — THE CLOSING GLOW (the cop chase): a red / blue light along the screen's bottom edge — `hMin` + `hK` × the closeness of the screen's
 *  height, red on the left half, blue on the right, the two flashing in turn `hz` times a second (the light bar's own rhythm); reduced motion:
 *  a steady tint of both. Additive (never darkens the road) */
```

### before `export const FADE = Object.freeze({ lo: 0.45, mist: 0.65, down: 0.15, up: 0.3, hold: 0.25 });`

```js
/** THE SCORE OUT OF THE WAY (Dec 18 — the owner): the score block's alpha while the road / a car is behind it (`lo`), the ease down + back up
 *  (s — the stage's own: stage.js#hudFrame), the hold after the last covered frame (a slice grazing the box never flickers it) */
//  (THE SCORE'S DARK BLOB, Dec 18 — the owner: 30 % → 45 %, the outline fading WITH the letters — one alpha for every layer; `sa` < 0 = the
//  block hidden: the end card's — the big number is the score)
```

### before `function dropCodes() {`

```js
  /** BAKE (a quiet moment — the warm-up, a size, a look, a font that landed): every piece from its source, as it looks NOW */
  /** P5B — THE LEAKS: the code tables' atlases (one texture each) let go with the quads — a re-bake (a size: Safari's toolbar between two
   *  runs, a font that landed) made five new ones and kept the old five on the GPU for the page's life */
```

### before `let flashFoot = P.gear.t + P.gear.h; for (const S of P.calls) flashFoot = Math.max(flashFoot, S.`

```js
    // (P6 — the edge markers AHEAD stack under the score's block wherever it sits: never over the corner's numbers)
    // (FIX B — M3: … and under the centred flashes' column too (GEAR UP · the callouts — now under the block): a marker never meets a flash)
```

### before `if (P.jump) { const a = H[HUD.jA]; if (on && a > 0.004) { const hw = P.jump.w / 2, x = Math.max(`

```js
    // 7B — THE LANE CALL: the JUMP marker over the ramp's lane (kept clear of the corner buttons)
    // (THE SCORE OUT OF THE WAY: over the ramp's lane still — but where it would meet the score's block it drops just under the block's foot)
```

## U3 — moved from js/games/sideways/world.js

### before `const CREAM = 0xf3e6d0, DECK = 0xe2d5c0, CABLE = 0xb99f7c;`

```js
// ---- the colours (the paintings': cream with mint + salmon by day; pink + cyan neon by night)
// (the cables + hangers a shade of sand: seen from above they lie over the cream walk — the painting's pale cables would vanish on it)
```

### before `const GLOW_A = 1, GLOW_B = 2, ACC_A = -1, ACC_B = -2;`

```js
/** THE NEON PALETTES (the add-on, Dec 4 — the owner: "always the same pink + cyan"): nothing in a shape names a neon colour — a block's
 *  neon is a ROLE (GLOW_A the pair's first colour: the LEFT tube's · GLOW_B its second: the right tube's) and a trim's DAY colour is a role too
 *  (ACC_A · ACC_B: the pair's pastels — MIAMI's are the paintings' salmon + mint). The view holds the pair as uniforms: a GEAR UP
 *  changes two colours, nothing is rebuilt. */
```

### before `export const BRIDGE = Object.freeze({`

```js
// THE BRIDGE (the look target: Downloads\grok\sideways\look\bridge\bridge-day.png + bridge-night.png � two tall stepped ART DECO towers �
```

### before `const WIN = { flag: 2 };`

```js
// =====================================================================================================================================
// THE TOWERS THROUGH THE CLOUDS: Art Deco skyscraper TOPS — stepped setbacks, fins, spires, a sunburst or a stepped crown — six variants.
// A template's y = 0 is its TIP (everything is below it); its shaft runs down into the clouds (`floor`). Its colours are ROLES:
//   col  0 the body · 1 its accent (the rims, the fins — the trim's day colour) · 2 its roof (a shade lighter)
//   glow 0 none · 1 its neon · 2 its second neon
// =====================================================================================================================================
```

### before `const DECO_PARS = 'varying vec3 vCol; varying vec3 vGlow; varying vec4 vInfo; varying vec3 vW; v`

```js
// ---- the blocks' shaders. uSeq = THE WAVE: x the bridge's
// first z · y 1 / its length · z the wave's front along it (in bridge lengths; far past it = the new pair everywhere) · w how bright
// the front itself flashes. uNeonA0 · B0 = the pair before the wave, uNeonA1 · B1 = the pair behind it; uAccA · B = the day's pastels. uFog: x, y a block sinks into the clouds between these
// heights · z how much haze it always carries · w how much of it the clouds' haze takes with its depth.
```

### before `export const DECO_GLOW_F = 'uniform vec4 uFog; uniform float uGlowK; uniform vec3 uCut; uniform `

```js
/** the glow's twin: the neon alone — a body is BLACK (it hides what is behind it). uCut: x the glow
 *  target's height (px) · y the sky band's share of the screen · z 1 = keep under the horizon line (the skyline's) */
```

### before `export function windowTexture(THREE) {`

```js
/** THE WINDOWS' picture (baked once — never a window's own geometry): 8 × 8 windows; rgb = a window's LIGHT (warm, a few cyan + pink;
 *  an unlit one near-black), alpha = "this is glass" (by day: a darker band) */
```

## U3 — moved from js/games/sideways/district-view.js

### before `import { DISTRICT_SKY, DISTRICT_REV } from './district-data.js';`

```js
// SIDEWAYS — THE WEATHER ZONES ON SCREEN (Dec 17 — the detail: docs/sideways.md "THE WEATHER ZONES"). A VIEW's file (three.js = its first
// argument): what a zone draws that CLEAR does not. LOOK ONLY. A zone = its ATMOSPHERE — NEON FOG: THE BANK under the deck (the soft
// pass) + THE MIST over the road · SNOW: THE SNOWFIELD + THE FLAKES · THE STORM: the RAIN + the LIGHTNING's FLASH on the whole screen
// (the cars' spray: cars.js) · THE TUNNEL: walls, rings, THE PORTAL, the vault — THE WEATHER STOPS DEAD AT THE PORTAL.
// THE FAIRNESS RULE: the mist is cut out of every car + the road's edge (the view's stencil) and never passes MIST.road over the road;
// the flakes thin to SNOWFALL.lane over the lane ahead; the flash adds FLASH.k of light at the most.
```

### before `const seg = 'float swSeg(vec2 p, vec2 a, vec2 b) { vec2 ab = b - a; float t = clamp(dot(p - a, a`

```js
// THE SNOW: a small soft quad along a moment of the flake's own path across the picture (it streaks as the car drives). Over the lane
// ahead (uLane) only uThin.z of the flakes are kept, eased; by night a flake in the headlights' reach (uBeam) glitters slowly.
```

### before `const MIST_F = 'uniform sampler2D tF; uniform float uT; uniform float uK; uniform vec3 uTint; un`

```js
// THE MIST (over the road): ONE sheet just above the deck; its second read = the noise where the eye's ray is hi m higher (the fog has
// depth). Its alpha is held in uRoad.x … uRoad.y; the cars + the road's edge are cut out of it (the stencil).
```

### before `export function createDistricts(THREE, { scene, soft, ride, timeU, nightU, hazeU, camU, neon, SK`

```js
/** createDistricts(THREE, { scene, soft (the soft pass's scene), ride (a twin into the glow's pass), timeU, nightU, hazeU, camU, neon (the
 *  view's pair: its own Color objects), SKY, skyTex, loadPicture, upload, reduced }) → the zones' pieces */
```

### before `frame(d, DR, night, seed, cx, cz, fx, fz, headK, CH, beat, softL, softOn, X) {`

```js
    /** ONE FRAME: the drawn record, the look, the seed, the car's place + forward, the lamps' factor, the chase record, the beat (−1 none),
     *  the soft level, the weather drawn at all, and X — [0 … 2] the camera's place · [3, 4] the target's velocity (m/s) · [5 … 8] THE LANE
     *  AHEAD on the picture (car → the road laneM on; x in screen HEIGHTS) · [9, 10] the headlights' far end */
```

## U3 — moved from js/games/sideways/scenery.js

### before `export const NEON_PAIRS = 8;`

```js
// ---- THE NEON PALETTES (P2C add-on — the owner: "always the same pink + cyan"): the neon is a PAIR (the left tube's colour + the right
// one's — world.js#NEONS holds the colours), and every GEAR UP switches to another. WHICH pair a stage wears = f(the run's seed, the
// stage): the first pair is the seed's, the order is the seed's — everyone on one seed sees the same colours (a match, the daily), and
// two runs rarely look alike. READABILITY FIRST: the tubes ARE the road's edge — a pair may only appear on the sky stages where both
// its colours stay clear of that stage's sky, clouds and sea: NEON_OK, THE TESTED TABLE (the lab's `neon` check measures every pair on
// every night stage off the finished picture; the owner's rule: a pair that blends in is dropped).
/** the pairs: 0 MIAMI · 1 SUNSET · 2 ULTRAVIOLET · 3 TOXIC · 4 GOLD RUSH · 5 ICE · 6 LAGOON · 7 EMBER */
```

### before `export const NEON_OK = Object.freeze([`

```js
/** the pairs each sky stage may wear (the stage = GEAR UPs behind the car, looping over 4: purple · magenta · teal · midnight by night) */
// (measured Dec 4 — ΔE of a pair's weaker tube against what lies beside it, 10th percentile; + the owner's rule, by eye, on the 32 shots)
//   purple     MIAMI 42 · SUNSET 53 · TOXIC 103 · GOLD RUSH 75 · ICE 65 · LAGOON 63 · EMBER 80     out: ULTRAVIOLET 43 (violet + blue ARE that sky)
//   magenta    ULTRAVIOLET 61 · TOXIC 106 · ICE 68 · EMBER 58     out: SUNSET 24 · MIAMI 35 · GOLD RUSH 39 · LAGOON 41 (pink, crimson, coral on a pink sky)
//   teal       SUNSET 79 · ULTRAVIOLET 58 · TOXIC 62 · GOLD RUSH 88 · LAGOON 61 · EMBER 90     out: ICE 33 · MIAMI 48 (cyan + ice blue on a teal sea)
//   midnight   all eight (55 … 104)
```

### before `export const NEON_TITLE = Object.freeze([1, 4, 7]);`

```js
/** THE TITLE's PAIRS (P3A — the owner, Dec 4: the title's neon never fights THE LOGO's violet → cyan): a run's FIRST stage — the one the
 *  title screen shows, the car parked on its start line — wears a pair with NO cyan, aqua or violet in it. Not MIAMI, ULTRAVIOLET, ICE
 *  or LAGOON (the owner's list) — and not TOXIC either (its second colour is a teal: an aqua by any other name): the three WARM pairs,
 *  SUNSET · GOLD RUSH · EMBER. A sky stage's list, the stage's own table cut down to them (EMBER clears every sky: never empty). */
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
