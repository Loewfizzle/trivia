# THE PASSWORD — LOOK PASS 2: THE MOMENTS + THE SOUNDS (Dec 19) — the pass log

The owner's decisions: `docs/games/plan.md` "THE PASSWORD — LOOK PASS 2: THE MOMENTS + THE SOUNDS (Ben, Dec 19)". The game's doc:
`docs/password.md` "THE MOMENTS + THE SOUNDS". LOOK + SOUND ONLY: no rule, no score, no server change (RE-PUBLISH: NO). Built on the Beelink.

## GROUP 0 — the start
- `gh run list`: no red (THE LOOK REDO's push 50563993698 green; every later run skipped). THE INBOX: nothing addressed to THE PASSWORD. THE
  LAB's export: 242 marks, no open FIX (the timestamp-only change not committed). STEP 0: the owner's decisions appended to `docs/games/plan.md`
  (6fdb25f5).

## GROUP 1 — THE MOMENTS + THE SOUNDS (869c77d4)
- **THE SOUNDS** (`scripts/build-pw-sounds.py` → `audio/sfx/password/` + the GENERATED `sfx-set.js`): ONLY the files PICKS.md names (20 takes —
  its near = `pw-near-v2-1`, its delete / not-a-word / door-open / vault-open = the `-backup` takes, as it says); no ambience. Each take trimmed to
  its own attack (the delivered takes had 5–985 ms of silence in front — the deadbolt 982 ms) + a 40 ms tail fade; levelled into ONE mix by its
  loudest 100 ms through a phone speaker (a 200 Hz high-pass), the set placed where the PW2 set sat (measured the same way at its runtime gains:
  a key -29 dB, a flip -33, the hit -28, near -29.5, the moments -21 … -25, the stings -21); the gain baked through BREACH's look-ahead limiter
  (5 ms, 80 ms release, -1 dBFS) — every runtime gain 1. Mono 44.1 kHz 96 kbps, no ID3: 248 KB (THE SOUND BUDGET 260). The PW2 Grok / Sonniss set
  + `build-pw-sfx.py` removed; ☰ → CREDITS now names ElevenLabs (a courtesy). THE DAILIES' engine plays a sound's TAKES in turn (`takeOf`).
- **THE PIECES** (`scripts/password-pack/moments.py`, run by `pack.py`): the peephole's cover (the plate's own brass band — night over the slot,
  day under it + its mirror image) + the night knob (a disc of the painting); the vault wheel: the plate behind it filled along the circles in
  polar coordinates (a straight blend of the edges' light + a mirror clone of their grain), by day round the ROUND DOOR's own centre (measured on
  its rim) with the straight band + the frame filled along their rows and the handles' painted shadows lifted onto their own layer; the turning
  sprite = the painting where it differs from the plate. **The rotational median the owner suggested was measured first and not used:** near the
  hub the spokes cover most of a ring (back-day: 80 % of the inner band), so the median there is a spoke — the circle-wise fill keeps the
  painting's own light + grain instead. The turn at 0° = the painting (mean |Δ| 0.25 / 0.46 of 255). The four paintings untouched (byte-identical).
- **THE WIRING** (`moments.js`, `view.js`): the five moments + their sounds; **TWO BOARDS** (each door's grid placed in its own painting's
  slots — the reveal swaps them) + the tag's back-room width by a scale, so nothing lays the page out in a moment; every piece kept PAINTED at
  0.4 % when off + THE BACK ROOM's painting kept painted under THE FRONT DOOR's (`scene.js#warm`), so nothing is decoded in a moment.
- **GREEN + GOLD** one step deeper: #27a254 / #b78520 (rims #208544 / #966c19), the white letter 3.0 : 1 on the face's lightest top; the glow
  keeps the stills' tone.
- **THE CHECKS:** `tests/password-moments.test.mjs` (7) · `tests/integration/password-moments.mjs` (each moment night + day: it runs, its sounds
  start on the audio context, the rest screen = the painting; the real-speed MP4 clips with the sounds mixed in) · `password-look.mjs` PERF now
  through a solve, a back-room guess, a vault solve + a lockout · the preview + the E2E wait for the peephole (the keys are locked while it plays).

## GROUP 2 — THE FRESH-EYES REVIEW (a separate agent: ONLY the stills, the rest shots, the clips' frames + the owner's three questions; four rounds)
**The rest screens, every round:** front-night / front-day / back-night / back-day — YES (the painting matches; only the allowed differences —
the deeper green / gold, the tag's true count, the corner buttons).
**Round 1** — peeps NO (a blink shut at the clip's start — the replay hook's, not a real start; the centre knob standing still while one cover
slid through it) · solves Q2 YES / Q3 NO (LOOK PASS 1's crossfade under a centred flood = a double exposure; the tag jumping + naming the back
room early) · vaults Q1 + Q2 YES (the light read as a drawn 1-px outline over the bracket) · day spin: the painted light turns with the wheel ·
lockouts + guesses YES. → the clip from a real fresh mount; the night cover = two leaves parting from behind the knob; the flood = a whole wash,
the swap under it; the panel light soft, faded across the top; the spin shorter.
**Round 2** — peeps, lockouts, guesses YES · solves NO (the wash became a flat peach card for 0.55 s; the music button stayed on top) · vaults NO
(the soft light cut off at a hard box — its wrapper clipped it) · day spin lighting still turning. → a wider wrapper (the light fades to nothing);
a brief peak with a CUT; the music button dims; the day EVEN-LIT copy mid-spin.
**Round 3** — eight YES; solves NO (the cut came before the peak — both scenes readable across it); vault-day NO (the even copy's keyframes not
proportional to the turn — two wheels at different angles). → the peak held ~0.2 s with the cut in its middle; the copy locked to the same
angle (each keyframe 360° × its offset, the same easing); the clip frames cleared before each recording (round 2's leftovers were in a folder).
**Round 4 — all ten moments: Q1 NO (no new / fake art) · Q2 NO (no ghosting, seams or smears at real size) · Q3 YES (premium).** Its two
nits, both "only when looking": the back button washed out before the music button (fixed after the round: only the music button dims, on the
flood's own curve) · light sheen bands across the day wheel mid-hand-over ("at speed they read as glints" — kept). Zoomed only, kept: the night
slot's opening square-cornered while the leaves travel; a small notch in the plate above the night hub while the wheel is turned.

## OPEN FOR BEN
- **Nothing new to decide.** Named calls, yours to overrule: a guess's wheel clicks then SETTLES BACK (still locked) — a wheel left turned would
  make the rest screen differ from your still · by night the cover is two leaves parting from behind the centre knob (the knob as their post) ·
  THE BACK ROOM's lockout = the deadbolt only (no slot there) · the flood is now a whole warm wash with one cut at its peak (LOOK PASS 1's centred
  flood + dissolve double-exposed — the reviewer) and the front reveal is 2.6 s (the edge's 0.95 s first) · by day an even-lit copy of the wheel
  spins mid-turn (the window's light is painted into it) · the keys wait ~0.5 s while the peephole opens at the door's start · the day run's
  picture budget raised by name 620 → 680 KB (the moments' 121 KB) · PICKS.md's own names followed where the brief said "pw-near" (`pw-near-v2-1`).
- **LISTEN on your iPhone** (the mix is measured, not heard): the preview links in the summary — one tap starts each moment with its sound.

## THE FINAL LOCAL RUN (the Beelink, one at a time, this pass's own emulators + `DAILY_TEST=1 serve.mjs :5196 --emu` + `serve.mjs :5197 --emu` + a plain `serve.mjs :5195`)
unit 3,978 / 3,978 · `password-look.mjs` FIT 74 / 74 · LOOK 4 / 4 · ENDS 11 / 11 · STILLS 4 / 4 · PERF 5 / 5 (390 × 844 @3x, CPU slowed 4 ×, a
solve + a back-room guess + a vault solve + a lockout: 1,358 frames, **p95 16.7 ms, Layout 0, image decodes 0**) · `password-moments.mjs` 58 / 58
(the ten clips) · `e2e-password.mjs` FAST 42 / 42 · the smoke 42 / 42. Rules + /api untouched (RE-PUBLISH: NO).
**The files:** `Downloads\NEON\password-look-2\compare\` (the four rest screens beside the stills) · `clips\` (the ten real-speed MP4s with their
sounds, night + day) · `review\` (the reviewer's sheets + crops) · `logs\`.

## THE CLOUD
The ci-tagged push 79adb973: `tests` 50580908302 GREEN (unit shards + rules + /api + smoke) · deploy-watch 50580908268 SUCCESS (LIVE). No harbor
run (a game pass). Servers: this pass's emulators + serve.mjs :5195 / :5196 / :5197 stopped by PID at the end; the owner's :5190 left running (the
preview links).
