# SIDEWAYS — P3B: THE SOUND + THE STUTTERS (Dec 4 2026 — every sound on the event bus, the music + the mix; the iPhone's long frames: the road in slices, the GPU's cost cut, the soft levels)

The game's doc: `docs/sideways.md` ("THE SOUND" · "THE STUTTERS" · "THE NUMBERS — P3B"). The owner's notes this pass builds:
`docs/games/plan.md` "SIDEWAYS — after P3A + the sound (Dec 4)" (Step 0). Built on the beelink.

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched. The lab makes no server
call: it runs the site's shared audio engine now, behind THE DOOR (every `/api/` request a shared module makes stops on the page —
the E2E reads every request).

## OPEN FOR BEN
Nothing genuinely new to decide. What only your iPhone + your ears can say (I can not listen; every level is measured, none heard):
1. **THE STUTTERS on your iPhone** — a day run with the panel open at OUT: the line now reads `STUTTERS … N of F this run` + the
   soft level + any step the rule made. The A/B (the same road): now · the passes as P3A drew them (`?gpu=p3a&road=whole`).
2. **GEAR UP:** `gear-up.mp3` (the default) against the reversed take (`?gear=rev` — its punch lands on the shift).
3. **THE CRASH:** the tamed rail-hit + FREEFALL's shatter (the default) against sfx-crash as the glass (`?crash=b`); is the rail-hit
   still harsh?
4. **THE MIX on the phone's speaker:** the engine's level (a bed), the screech over a long drift, the backfires (never two alike?),
   THE BIG BANG, a corner's rising note (pleasant by the hundredth?), PERFECT's shimmer, the music under it all.
5. **THE MUSIC's moods:** day = the DAY deck, night = the LATE NIGHT deck (the other games play EVENING by night).

## THE STUTTERS — before → after
The owner's iPhone, P3A, a 56 s day run: **40 frames over 20 ms — "road" 9 · "frame" 31** (our own code at ≈ 1 ms: the GPU).

| what | before (P3A — `?gpu=p3a` · `?road=whole`) | after |
| --- | --- | --- |
| THE ROAD: how a window is built | all 544 samples + its lamps, signs, piers (+ the towers every fifth) in the ONE frame that needs it, into the buffers on screen | AHEAD, a slice a frame (3 of ribbon + 1 of towers), into THE OTHER set of buffers; the frame that needs it SWAPS |
| the road's own work a frame (4× CPU, the same ghost) | mean 0.65 ms · p95 1.6 a rebuild (its worst frame in 20 s: 5.7 ms night · 2.6 day) — 120 windows built whole in 20 s | a slice: mean 0.28 ms · p95 0.6 · the swap: mean 0.15 · p95 0.4 (its worst frame of a 75 s run: 3.1 ms night · 2.6 day); **0 windows built whole in a run** |
| "road" stutters, a whole 75 s run at 4× CPU | 0 (the beelink never showed them: a rebuild is ≈ 0.7 ms here) | **0 of 4,528 (night) · 0 of 4,526 (day)** — no long frame at all |
| THE GPU's time a frame, DAY (the timer query, a ghost driving, 390 × 844 @3; p50, the median of 3 visits) | 2.05 ms | **1.32 ms (− 36 %)** |
| … NIGHT | 2.08 ms | **1.70 ms (− 18 %)** · at the lowest soft level 1.61 ms (day: 1.23) |
| the day's shadow filter | 16 reads of the shadow map a pixel of road (three.js's soft one) | 4 (the 2 × 2 box, the texel's own weights) |
| THE SOFT PASS (water, clouds, towers) on a 3× phone | 585 × 1266 (half the canvas) | 390 × 844 (the CSS size: 2.25 × fewer pixels) — the canvas itself still 1170 × 2532 |
| the backdrop (the sky band + the soft pass laid in) | drawn FIRST, the whole screen, then drawn over | drawn LAST of the solid things, only where nothing hides it (≈ 60 % of an upright phone) |
| the sky's pictures read a pixel | 2 (both stages, always) | 1 between GEAR UPs |
| AUTO quality on repeated long frames | the canvas's own sharpness, 3× → 2× (at the next quiet moment) | **THE SOFT LEVEL first** (the soft pass + the glow: 2 → 1 → 0, at once, in the run — a texture swap); the canvas only after |
| draw calls (the busiest frame) | night 39 · day 31 | the same |
| the meter's line | `STUTTERS … 40 this run` | `STUTTERS … 40 of 3,382 this run` + the road's worst frame + the soft level |

**Honest about "road":** a window was rebuilt in one frame of seven, so ≈ 6 of any 40 long frames follow one by chance; the rebuild
is ≈ 0.7 ms on the beelink (a phone's core is no slower). The road was at most a small part of those 9 — it is spread anyway (and
its buffers are no longer written while the GPU draws from them: the part a desktop can not show). The GPU is the story: by DAY
the soft shadows alone were 16 texture reads on every pixel of road at 3×.

**ONLY THE iPHONE CAN CONFIRM:** that the "frame" stutters are gone at 3× (the beelink's GPU is far from its limit: it shows the
cost falling, never the phone's frames); whether the crisper shadow edge or a soft step shows; the mix on its own speaker.

## THE SOUND
`docs/sideways.md` "THE SOUND" holds the table (every sound, its event, its file), THE MIX, the credits. In short:
- **THE CAR:** the engine (a loop: pitch + a little volume with speed, a small lift at each GEAR UP, cut cleanly at the crash) ·
  the drift screech (a loop, in with the slide's strength, never a hard cut) · the grip chirp (a REAL straighten only) · the
  backfires (one sound a pop, in the frame of its flame: backfire-1 / -4 by the dice, THE BIG BANG = backfire-2, backfire-3 only a
  small last pop; ± 4.5 % pitch, ± 1.5 dB) · the scrape (its loop at exactly 1.700 s, a 90 ms fade out).
- **THE MOMENTS:** PERFECT (the blip × 3, pitched up — no new file) · a corner's note (soft, a step up a stage's pentatonic) ·
  GEAR UP (`gear-up.mp3`; `?gear=rev` = the reversed take started EARLY: its end's punch lands on the gear tick — the road says
  when) · the pop-ups · YOUR BEST (JAYWALK's new-best) · THE CRASH (the tamed rail-hit + FREEFALL's shatter; `?crash=b` sfx-crash)
  · the fall · the splash (sfx-fall cut in two at 1.5 s — an event each).
- **THE MUSIC + THE MIX:** `mood:day` by day, `mood:late` by night, under the car (× 0.72), ducked under GEAR UP (× 0.4, 1 s) +
  the crash (× 0.3, 2.3 s); ONE table of levels (`sounds.js#MIX`), the engine the bed, GEAR UP on top.
- **THE RULES:** the site's sound setting + mute respected (the shared engine; the panel's SOUND switch IS that setting) · unlocked
  at the first tap, the shared way · every sound decoded BEFORE the first drive (an OfflineAudioContext: no tap needed) · the game
  works silent · the panel's SOUND line.

### The files (the build's — `sound-data.js`; `loud` = the K-weighted level of the loudest 100 ms, `phone` = the same through a model of a phone's speaker)
| file | s | loud (dB) | on a phone (dB) | from | what the build did |
| --- | ---: | ---: | ---: | --- | --- |
| `engine-loop.mp3` | 3.368 + 0.4 | −9.0 | −18.1 | sfx-engine-loop | a presence peak (620 Hz, + 5 dB: its 170 Hz fundamental is under a phone's speaker); padded |
| `screech-loop.mp3` | 2.419 + 0.4 | −8.4 | −8.4 | sfx-drift-screech-loop | padded |
| `scrape-loop.mp3` | 1.700 + 0.4 | −14.5 | −18.1 | scrape-v2 | checked to be 1.700 s; padded |
| `grip-chirp.mp3` | 0.397 | −9.8 | −9.8 | sfx-grip-chirp | as delivered |
| `corner-blip.mp3` | 0.260 | −10.8 | −10.9 | sfx-corner-blip | as delivered |
| `backfire-1.mp3` | 0.195 | −10.5 | −11.1 | backfire-1-v2 (arrived −9.7) | its 205 ms of rumble before the pop cut; matched |
| `backfire-2.mp3` | 0.900 | −7.5 | −14.0 | backfire-2-v2 (−8.4) | THE BIG BANG: 3 dB over the pops |
| `backfire-3.mp3` | 0.423 | −10.5 | −11.1 | backfire-3 (−20.0) | matched (+ 9.5 dB, its peaks held) |
| `backfire-4.mp3` | 0.503 | −10.5 | −10.9 | backfire-4 (−15.1) — CC BY 4.0 | matched |
| `gear-up.mp3` | 1.250 | −8.9 | **−11.3** (arrived −18.6) | gear-up (clipped: + 1.8 dB) | harmonics of its lows + its saws lifted + a punch 420 → 170 Hz; limited |
| `gear-up-rev.mp3` | 1.250 | −9.0 | −11.3 | gear-up-reversed | the same, mirrored; its punch 1.242 s in |
| `pop-ups.mp3` | 0.965 | −16.2 | −18.2 | pop-ups-v2 — CC BY 4.0 | a 70 Hz high-pass |
| `rail-hit.mp3` | 0.920 | −10.5 | −14.8 | rail-hit-v2 (clipped in its original) | × 0.7, a 3 kHz low-pass, a soft limiter: its peak −5.8 dB |
| `crash-b.mp3` | 0.960 | −6.6 | −8.2 | sfx-crash | as delivered (`?crash=b`) |
| `fall.mp3` | 0.930 | −17.1 | −19.7 | sfx-fall 0.6 … 1.53 s | the whoosh |
| `splash.mp3` | 1.500 | −16.6 | −19.3 | sfx-fall from 1.5 s | the splash far below |

**16 files, 247 KB** (+ the two reused: FREEFALL's shatter 23 KB, JAYWALK's new-best 30 KB — already the site's). A loop's
seam, measured on the encoded file: a window one loop-length on matches itself to −25 … −38 dB (the codec's own noise).

## THE BUDGET WITH SOUND (the beelink — Chromium with the GPU, 390 × 844, the canvas at 3×)
| what | number |
| --- | --- |
| 4× CPU, A WHOLE RUN WITH SOUND + EFFECTS (a first-timer's ghost, seed 14: 33 s, 14 corners, 4 PERFECTs, a GEAR UP, the crash; the audio unlocked by a real tap) | **0 of 1,964 frames over 20 ms, night AND day**; 124 – 125 sounds started (72 – 74 pops, 14 corners' notes, 4 shimmers, the GEAR UP, the crash) |
| the reversed GEAR UP's punch against the frame that drew the gear tick | **3 ms** (a frame is 17; the unit test: within 2 ticks on 6 seeds × every GEAR UP of a 70 s run) |
| `gear-up.mp3` against the bus's own `gear` | 0 ms (started in the event's own call) |
| decoded before the first drive | 18 of 18, before any tap; **0 fetches + 0 decodes in a run** |
| garbage in play WITH THE SOUND ON | the lab's own code **2.0 KB (night) · 1.9 KB (day)** of objects a second with 88 – 91 sounds started in the 15 s (the line: 4; without the sound 1.3 · 1.5); three.js 51 · 29 KB (P3A's level) |
| a steady car | 0 calls to the audio in 140 frames (a param moves only when its target has) |

## THE LOOK (kept)
Three stills of the same road, side by side — the passes as P3A drew them · now · the lowest soft level — by day + by night
(`Downloads\NEON\sideways-p3b\`): the road, its edges, the car, the HUD are the same pixels' sharpness in all three; the towers
through the clouds + the water are a little softer at the lowest level (they are hazy by design); the lamp's shadow edge is a touch
crisper by day (4 reads for 16).

## CALLS I MADE (yours to overrule)
- **The music's moods:** `mood:day` · `mood:late` (your "lo-fi / chill" + "nightwave / late-night synth"). The other three games
  play `mood:evening` by night.
- **The lab shuffles a deck on the device** (no station: the server clock is a server call, and the lab makes none). The cartridge
  gets the console's station.
- **The music at × 0.72 of your own music level while the car drives** ("under the car's sounds"), whole on the title + the OUT card.
- **THE CRASH's glass = FREEFALL's shatter** (it has the glass: 26 % of it over 2 kHz; sfx-crash has 14 %) — sfx-crash on `?crash=b`.
- **THE SPLASH = sfx-fall's own tail** (made distant in the delivery); FREEFALL's splashdown + JAYWALK's splash are not used.
- **PERFECT's shimmer = the corner blip × 3** (a fifth, an octave, an octave + a fifth up), not a synthesized file.
- **A corner's note starts an octave UNDER the file's note** and climbs a major pentatonic (12 steps): the file's own E6 → B6 ten
  steps up would be shrill.
- **GEAR UP is the loudest thing in a run** (− 8 dB), THE BIG BANG just under it (− 8.6).
- **The engine's pitch also rises a little in a slide** (+ 0.05: the wheels spin up) — a steady stage would otherwise be one note
  for twenty seconds.
- **THE SOFT PASS at the CSS size for everyone** (a 3× phone loses 2.25 × of its pixels there — what a 2× phone always had).
- **The day's shadow: four reads** (an edge ≈ 2 px soft at 3×, where three.js's was ≈ 5).
- **The soft rule steps in the run** (a texture swap); it never steps back up on that page (no flapping) — a reload starts whole.
- **`road` in the stutter meter now needs a reason** (a window built whole, or a slice / swap over 1.5 ms) — P3A named every long
  frame that happened to follow a rebuild.
- **THE DOOR on the lab** (HIGH RISE's + FREEFALL's): the shared audio engine may call `/api/log` — stopped on the page.
- **The imageio-ffmpeg package's ffmpeg** decodes + encodes (the beelink has none on its PATH); MP3 96 kbps mono (GEAR UP stereo 128).

## THE PROOFS (run on this code, the beelink)
- **Unit:** `node --test tests/*.test.mjs` — **3,343 / 3,343** (`tests/sideways-sound.test.mjs` new: 19; `sideways-lab` + 2 — THE ROAD IN SLICES · THE GPU's COST A FRAME).
- **Node = Chromium = WebKit** (`sideways-cross.mjs`): 16 / 16 — the engine is untouched (the sweep's sums are P3A's).
- **The lab E2E, whole** (`sideways-lab.mjs`, every section, ≈ 100 min): **677 / 677 ALL GREEN** — with the new `gpu` section (the GPU's
  time a frame by the timer query: day 2.05 → 1.32 ms, night 2.08 → 1.70; THE SOFT RULE's steps: 0 programs + 0 textures made; the
  A/B shots) and `sound` (18 of 18 decoded before any tap; a real tap unlocks; the crash's sounds; the panel's line + switch;
  GEAR UP's two takes against the bus's own `gear` — the reversed one 3 ms off; a whole run WITH sound at 4× CPU: 0 of 1,964
  frames over 20 ms, night + day); `stutters`: 0 of 4,528 (night) · 0 of 4,526 (day), `road` 0, no window built whole; `speed`:
  60.0 fps at 4× CPU on the hardest road; `fx`: the draw calls 39 → 43 night · 32 → 34 day (P3A's); `world` · `ghost` · `neon` ·
  `title` · `road` as P3A (the picture's proofs read the same); WebKit loads + drives + replays. `alloc` re-run WITH THE SOUND ON: 8 / 8.
- **Smoke** (`e2e-smoke.mjs`, the emulators): **33 / 33** with THE PAGES LOAD (/sideways-lab opens in Chromium + WebKit with its sound modules).
- **THE LOOK:** the P3A passes · now · the lowest soft level, the same road, day + night — looked at side by side (the whole
  frame + the road at the picture's own pixels + the soft pass's corner): `Downloads\NEON\sideways-p3b\`.
- Every server this pass started is stopped (the lab's own `serve.mjs` on 5173, the baseline's worktree server on 5174, the
  emulators); the preview server on 5190 is left up.

## THE INBOX
No add-on for SIDEWAYS at the start, after the code's commit or before the final tests. The lab's marks (`scripts/lab-export.mjs`,
the live site, a read): 0 open FIX marks.
