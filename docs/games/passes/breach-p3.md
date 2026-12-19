# BREACH — P3: THE ENDINGS + THE SOUND (Dec 18 2026 — on /breach-lab only: no server, no daily, no cartridge)

The owner's new length, THE GRACE, the between-rounds order with the screen-text sound, the real endings (the loss + THE LOCKED SCREEN,
the win's file), the key tones option B and the ElevenLabs set in one mix. The game's doc: `docs/breach.md`. The owner's decisions:
`docs/games/plan.md` "BREACH — P3 THE ENDINGS + THE SOUND" (Step 0, commit 1e4ea00f). P3b (the room waking up, the carved eye, the
picture polish) and P4 (THE DAILY) are next.

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched. No other game, no daily, no
`config.js` row, no city file was touched (the site's ☰ CREDITS gains BREACH's lines in P4, when the daily ships).

## OPEN FOR BEN
1. **THE PHOTOS ARE PUBLIC FILES** (the reviewer's point): as you asked, the six pictures ship in the repo with neutral names
   (`assets/breach/file-1.webp` …) and no metadata — but anyone can open them without winning and reverse-search them. The coordinates
   are safe (P4's server); the pictures are not gated. If the win should stay a real secret, P4 serves the PICTURES from the server too
   (only to a winner) and they leave the repo — one line in P4's prompt. Everything else below is a named call (yours to overrule).

## WHAT TO PLAY ON THE iPHONE — https://www.neonspeakeasy.com/breach-lab
A touch = the boot, then LAYER 01's line types (listen for K1's blips + its "verified"), the beat, the code. Play a few layers, then
miss on purpose (the red key + the shake, ACCESS DENIED, power-down, LOCKED OUT, the countdown → THE LOCKED SCREEN). TUNE (top right):
**WIN NOW** (the whole win: the file, full screen — tap the coordinates to copy, tap elsewhere to go back to the locked win) · **NEXT FILE**
(watch all six) · **SHOW LOCKED (LOSS)** / **SHOW LOCKED (WIN)** · **LAST LAYER** (the one length) · SOUND ON / OFF. NEW CODE (top left)
after an ending. The room hum starts with your first touch; the drone comes in from LAYER 07.

## WHAT IS REAL, WHAT IS A PLACEHOLDER (for your review)
- **REAL:** the length (LAYER 15, 150 taps), the points, the speed steps, THE GRACE, the between-rounds order + its timing, the end
  screen (LAYER + POINTS), the wrong key's red + shake, the loss sequence, THE LOCKED SCREEN (its layout, the dead keys, the countdown to
  the next BREACH on the site's own 4 am day line), THE FILE's whole sequence + its look, the six photos, the key tones, K1, the sound set
  + its mix, the credits.
- **PLACEHOLDERS until P4:** the COORDINATES (the stand-in `00°00'00"N 000°00'00"W` — P4's server serves the real ones through
  `files.js#setSource`) · the FILE NUMBER (the lab cycles 1 … 6 on this phone; P4: the server's unseen pick + your seen list) · the SAVED
  RESULT (this phone's localStorage; P4: the server's, so another device shows the same screen) · THE SLOT (a faint dashed frame "P4 · THE
  DAILY BUTTONS" — P4 puts the standard daily buttons there) · the lab's NEW CODE + TUNE (the lab's only).
- **WIRED, NOT PLAYED YET (P3b):** sparks + eye-opens (`sfx.moment('sparks')`, `sfx.moment('eye-opens')`).

## THE BOT SIM — the new crack rate (reported, not tuned)
`node scripts/breach-sim.mjs 3000`: **8.4 % of the bots crack the whole code** (251 of 3,000; P2's 22 symbols: ~1.7 %). Points mean
62.7, taps mean 67.7; a perfect run (taps 0.26–0.68 s apart) takes 2.78 min. The layers reached: 02:8 03:109 04:115 05:211 06:261 07:318
08:356 09:326 10:308 11:226 12:177 13:145 14:103 15:337. (The bots' memory spans follow the Human Benchmark sequence test's spread —
mean ~10; a span of 17 = the whole code.) One number lowers or raises it: `engine.js#CONFIG.layers`.

## WHAT WAS BUILT (commits)
- **STEP 0** (1e4ea00f) — your decisions into `docs/games/plan.md` (the length, the points, the steps, the grace, the end screen, the
  tones, K1, the between-rounds order, the sound set, the wrong key, the photos, NO FREE PLAY, the ticket for P4, the room's story, the
  P3 / P3b split). (The plan held no "FREE PLAY: yes" line to strike — the reversal is recorded as its own line.)
- **GROUP 1 — THE RULES** (2076a56a): `CONFIG.layers` 15 = the ONE length (`max`, the rounds, the taps + the points derive from it;
  a P2 phone's kept code LENGTH reads as its last layer) · THE GRACE (`engine.js#judgedAt` + `graceOf`: the last 150 ms of the LAST key's
  light — never more than that key's own light — judged at the playback's end; a second tap in the same window before the run is told
  past the end is held too) · the LINE phase + the BOOT as engine phases with FIXED times (`bootMs` 900 · `clearMs` 700 · `lineMs` 1500
  · `leadMs` 300 = the beat; fixed so a re-worded status line never moves a judged run) · the status groups on 15 layers · THE TYPING
  clock (`status.js#typing`: K1's pace, right-aligned to end before the "verified").
- **GROUPS 2–4 — THE SOUND, THE LOSS + THE LOCKED SCREEN, THE WIN + THE E2E** (ae64f64f) — see docs/breach.md "THE SOUND", "THE
  WRONG KEY", "THE LOCKED SCREEN", "THE WIN — THE FILE"; the E2E's GAME · ENDINGS · SHOTS · VIDEO, and the two bugs it found (NEW CODE
  kept the last ending's time, so the next loss jumped straight to the locked screen; the glass's copy had no old-phone fallback).
- **THE REVIEW's FIXES** (8d721e95) — below.

## NAMED CALLS (yours to overrule)
1. **THE SUB OF THREE TONES** — your spec says the sub is 0.6 AND every tone keeps >= 89 % above 200 Hz; the pyramid, the alien and
   Saturn's subs land at 131–175 Hz, where 0.6 leaves only 79–85 % above 200 Hz (your reference clip's own alien + Saturn measure 82 %).
   Those three subs are 0.38 → 90.5–93.7 %; pitch + length still match the clip (brightness +3–5 %). One function: `tones.js#subGain`.
2. **THE PLAYBACK HUM** (the spec's optional hum under the code) is IN, at the clip's own level against the tones (0.17).
3. **THE LINE IS RIGHT-ALIGNED IN TIME** (fixed between-rounds times for the server's judge): a short line ("STOP") waits ~1 s behind a
   blinking cursor, then types; a long one types a little faster than 40 ms a letter to fit. Every line's "verified" lands at the same
   moment, 300 ms + the beat before the code.
4. **THE MOMENTS' LEVELS:** levelled through a phone speaker and baked in through a peak limiter (never a clipping peak); access-granted's
   huge sub-boom holds it at -13.6 dB there (the target was -11) — still the loudest moment but one.
5. **THE LOCKED WIN ON THE GLASS:** the picture left, the text right — the coordinates are small at 390 pt (~10 pt letters); a tap on
   the picture opens the file full screen (big). THE SLOT is 76 px under the machine (the machine moves up — no part of it covered).
6. **THE LAB's NEW CODE** (top left, the lab's only) replaces P2's "touch anywhere after an ending" (a tap on a dead key now flickers
   LOCKED, as on the real locked screen).
7. **THE CREDITS** a licence asks for (Copernicus' attribution) are on the served page (TUNE) — a *.md never deploys; P4 adds them to ☰
   CREDITS with the daily.
8. **THE FILE's TIMELINE** ≈ 7.8 s after the view moves in (the cursor 0.8 s · the symbols 75 ms each · the scramble 1 s · Enter · the
   picture 3.4 s — data-load's own length) — one table, `win.js#WIN`.

## THE FRESH-EYES REVIEW (a reviewer that did not build it — read-only, the whole diff)
**Fixed:** (1) a list of the places' words, HASHED, was in `tests/fixtures/` — a plain hash of a common word is undone in seconds: the
list now lives OUTSIDE the repo with the delivery (the test reads it where it is), and the two local commits that held it were rebuilt
before any push (it never left this machine) · (2) the FIRST TOUCH's sounds (crt-on, LAYER 01's K1) were silent: the context only
counted as awake once its resume() promise came back — it now counts from the touch that asks it · (3) the win's K1 blips sounded 800 ms
BEFORE their glyphs (the zoom's lead) · (4) THE LOCKED WIN could show another file's picture (the last one shown) · (5) a win whose file
never came (P4's server) hung on ACCESS GRANTED, and a late answer could land after NEW CODE — a run token + the win without its file
after 6 s · (6) TUNE's numbers kept on the phone were dropped by a reload mid-run · (7) a LEAVE left the playback hum, a line's K1 and a
pending power-down playing — `tones.js#silence` + `sfx.js#hush`. **Held up:** the engine (the replay deterministic; THE GRACE gives no
time and counts nothing twice; the LINE phase consistent everywhere; P4's judge should refuse events whose times go backwards — noted for
P4) · days.js across 4 am + DST · nothing shows the code's length or the taps during play · no real coordinate anywhere.

## THE PROOFS (all local, Chromium on the Beelink; the servers this pass started stopped at its end)
- unit (the whole suite) · the engine (THE GRACE: -151 / -150 / -149 ms, the replay) · the lab as source (THE PUBLIC REPO RULE: only the
  all-zero stand-in passes; the places' words by hash; the photos' WebP chunks — it caught a real coordinate I had written into a comment
  as a format example, removed before any commit) · the sound set + THE MIX.
- `tests/integration/breach-sound.mjs` — 29 / 29: the six tones + K1 rendered offline from the game's own code vs your clips (pitch to
  0.1 Hz of the clip's, length within 0.04 s, every tone 90.5–100 % above 200 Hz; K1: the two blip notes, "verified" going up, 17 blips
  for 17 letters, 8 dB under a key).
- `tests/integration/breach-lab.mjs` — GAME 37 / 37 · ENDINGS 16 / 16 · FAST 3 / 3 · PERF 3 / 3 (390 × 844 @3x, the CPU slowed 4 ×:
  p95 16.8 ms, 2 frames of 1,757 over 25 ms — one is the first touch making the audio context — NO Layout, NO image decode during play) ·
  SIZES 34 / 34.
- THE FINAL LOCAL RUN (after the review's fixes, nothing else busy): unit 3,935 / 3,935 · smoke 40 / 40 (fresh emulators) · the lab's
  E2E 93 / 93 (FAST · GAME · ENDINGS · PERF · SIZES; PERF p95 16.8 ms, 3 of 1,757 frames over 25 ms, Layout 0, image decodes 0) · the
  sound 29 / 29 · THE PAGES LOAD /breach-lab OK in Chromium + WebKit. The cloud run on the tagged push: the line below.

## THE PICTURES + THE RECORDINGS — `Downloads\NEON\breach-shots\p3\`
`390-* / 402-* / 430-*`: 01 the boot · 02 a cleared layer · 03 LAYER 02's line typing · 04 the wrong key · 05 ACCESS DENIED · 06 LOCKED OUT
· 07 the locked loss + the countdown · 08 SHOW LOCKED (LOSS) · 09 SHOW LOCKED (WIN) · 10–16 the win step by step · `390-file-1 … 6` the six
files at phone size · `probe\red-vs-orange-390.png` (every key red beside the lit Bitcoin key) · `breach-p3-390 / 402 / 430.webm` (a run →
a wrong key → THE LOCKED SCREEN → WIN NOW → the file; silent) · `review-390-*.png` (contact sheets).

**THE CLOUD:** the tagged push (762ae29f) — tests GREEN (run 50441994700), deployed; the live /breach-lab serves P3 (static GETs: the page, win.js, sfx-set.js, a photo, a sound — the live engine has `layers` + `graceMs`). The servers + emulators this pass started were stopped (the owner's :5190 preview left running).
