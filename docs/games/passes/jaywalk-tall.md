# JAYWALK — THE TALL SCREEN: NO BLACK BAND IN THE HOME-SCREEN APP (Dec 15–16 2026)

The owner (Dec 15, his iPhone 16 Pro, the HOME-SCREEN APP, night): the bottom ~20 % of the screen FLAT BLACK below a HARD EDGE under the fog,
all run. The decisions: docs/games/plan.md "JAYWALK — THE TALL SCREEN". The standing text: docs/jaywalk.md "THE TALL SCREEN" (+ "THE BOTTOM
BAND": every phone height). Model: Opus 5.5, effort high. The Beelink.

**RE-PUBLISH: nothing** — no rules file, no `/api`, no course / hit / tuning / proof change. REPLAY = LIVE untouched. A VIEW fix only.

## START
- `gh run list`: THE TRIM + GIFT PASS's last tagged push (9d47a357) — tests + harbor + the deploy watch GREEN; nothing red to carry.
- THE ADD-ON INBOX: no OPEN entry for JAYWALK (the Nov 28 / 29 ones were done Nov 30 — SEASONS 2's marks).
- THE LAB export (`node scripts/lab-export.mjs https://www.neonspeakeasy.com`): 242 marks, no open FIX mark.
- Step 0: the owner's report in docs/games/plan.md (0de49528).
- My own emulators + `serve.mjs --emu` on :5173; the OLD code (a worktree of 0de49528) on :5174 for the before run (:5190, Ben's preview, left alone).

## GROUP 1 — FOUND: TWO CAUSES
**THE CAUSE IN ONE LINE:** a steady run keeps the wall 3–5 lanes behind the kid — there the night blackout drew a flat-black slab under a hard
straight edge at the screen's foot (SEASONS 2 only checked the wall at its 5-lane leash), and in the home-screen app iOS can lay the page out
short, leaving the stage's `inset: 0` box above the screen's foot with flat black under it.

1. **THE BLACKOUT AT A STEADY RUN'S DISTANCE (the 3D scene — reproduced at full height, every size).** A real run at 402 × 874 (the real game,
   a steady bot, a frame every 0.7 s): the wall sits 3–5 lanes behind the kid most of the run (not at the leash, 5); whenever it is under ~4,
   the bottom 3–13 % of the screen was FLAT BLACK (up to 20 % at 2.5 behind) under a straight line. Its makers: behind the edge the night's
   ground went to 5 % of itself (`night-fx.js`: `vec3(0.012, 0.016, 0.03) + c * 0.05`) and a 0.93-black BOX lay over it (`night.js` curtain,
   60 × 2.6 × 40) — the box's straight front-top edge = THE HARD LINE, under it = THE SLAB. The lab held still at the wall 2.5 behind shows
   it exactly (`Downloads\NEON\jaywalk-tall\lab-before\w25-night-402.png`); the real run's frame (`…\probe-real\bad4-night-402.png`) is the
   owner's picture: the purple haze, a hard edge, flat black to the foot.
2. **THE SHORT PAGE (the layout — deduced, NOT reproduced on an iPhone).** The stage is `position: fixed; inset: 0` (its height = the box iOS
   lays out); the known home-screen-app fault (THE DEAD BAND, THE FRIENDS FIX — `ui/end-board.js#shortBy`) lays that box out a status bar (or
   more) SHORT of the screen, and what is under it is flat black. The city's own canvas is `100lvh` (`.nd-scene.nd-lvh`) and the owner has
   never reported a band on it — the strongest sign. Chromium can't show it (it never paints past its own window): emulated as a layout.
   Ruled out: the camera (the same framing at 402 × 874 as at 390 × 844 — the same aspect), too few lanes laid (9 behind the camera's lane; the
   foot is ≈ 6), the canvas not filling its stage (874 of 874), lane 0 (plain ground of the season behind the start line, day + night).

## GROUP 1 — FIXED (2baf6489)
- **THE VEIL** (`night.js#VEIL` — the box → ONE flat sheet at the box's old top, 2.5 up: all the camera ever saw of it): its front 1 lane behind
  the DRAWN wall, fading in over 2.6 lanes (a 128-texel alpha map) to 0.78 of a deep purple `0x0b0718`. The ground under the blackout = a
  deep purple + 30 → 16 % of itself (deepening over 1.5 … 6 lanes behind the edge). The screen-edge gradient (`.jw-blackout`, 5 %) in the
  veil's purple, never pure black. Still a clear "keep moving" warning: the lanes behind go dark and darker toward the foot, the edge's purple
  glow + smoke unchanged; the water, logs and cars behind read only faintly.
  By day: the fog bank's white sheet as before, solid from its front (the lip stands on that edge) — a 1-px white map swapped in at a look
  change (never a map added / removed: no new program). One mesh, one draw call, as the box (55 / 30 calls before and after); no per-frame
  garbage (positions only).
- **THE STAGE TO THE SCREEN's FOOT** (`css/jaywalk.css` + `js/games/jaywalk/tall.js`): in the standalone display mode the stage is `100lvh`,
  anchored at the top (the city's own rule; no bars in an app → the kid's place is the same); where even that falls short, `fillStage` sets
  the SCREEN's height (`.jw-full` + `--jw-vh`; `stageShort` PURE — an upright iPhone in the app, the page under the status bar, a gap of
  8 pt … 30 % of the screen), measured at the mount, at 600 ms and at a resize / turn — never in a frame. A Safari tab: untouched. The camera
  solves itself for the taller stage as it does for every phone (the kid at 62 %, ZOOM 8, STRAIGHT).

## GROUP 2 — THE TEST (fecb5047)
`tests/integration/jaywalk-tall.mjs` (+ `kit/jaywalk-foot.mjs` — reads the bottom 25 % of a screenshot in the page: a FLAT-BLACK row = ≥ 97 % of
its pixels near-black (every channel ≤ 16); a BAND = a run of them ≥ 1.5 % of the screen's height (the edge vignette's last px are not one);
a HARD EDGE = the light falling into such a run within 6 px). Sizes: 402 × 874 · 440 × 956 · 393 × 852 · 430 × 932 · 375 × 667.
- `short` — the real game in an emulated iPhone home-screen app whose page is laid out short (the viewport `short` pt less, `screen` the
  phone's, the iPhone user agent, `navigator.standalone`, the safe areas; 402 × 874 also 175 pt short = the owner's ~20 %): the stage + the
  canvas end at the SCREEN's foot. A LAYOUT check (Chromium never paints past its window — the rows under a short page can't be captured).
  Chromium's display-mode can't be emulated through CDP here, so this exercises the `fillStage` fallback; the `100lvh` rule is the city's,
  proven on the owner's phone by the city itself.
- `lab` — /jaywalk-lab held still, every size, day + night: the start (lane 2) + mid-run (lane 64, and lane 61 in winter) with the wall 2.5 ·
  3.5 · 5 lanes behind the kid.
- `run` — the real game at 402 × 874, a steady bot past lane 60, a frame every 0.7 s, night + day; its shots (start + mid-run) → the folder.
- `tests/jaywalk-tall.test.mjs` (unit): `stageShort` (every size, the gates), the css + the view's wiring + its undo, THE VEIL's numbers, the old
  black box + the 5 % ground gone.

**RED ON THE OLD CODE** (the same test, `E2E_BASE` = a worktree of 0de49528 on :5174): **68 / 93** — every `short` layout (the stage ends at
the short page: 812 of 874 · 699 of 874 · 894 of 956 · 793 of 852 · 873 of 932 · 647 of 667), 18 night `lab` scenes (bands of 5.6–6.6 % with
the wall 3.5 behind, 12–13.3 % at 2.5; 375 × 667 only at 2.5 — its shorter screen shows fewer lanes behind), and the night `run`: 29 of 83
frames with a band (3–9 %). Every DAY check was green on the old code too (the fog bank is light — the owner's report was by night), and so
was every scene with the wall at 5 — SEASONS 2's own check, which is why it passed then.
**GREEN ON THE FIX:** short 12 / 12 · lab + run 81 / 81 (the night run: 0 of 99 frames, the day run 0 of 91).

**THE SHOTS** (`Downloads\NEON\jaywalk-tall\`): `before-real-run-night-402-the-owners-picture.png` (the real game, the old code: the haze, a
hard edge, flat black) · `before- / after-wall2.5-night-402.png` · `before- / after-wall3.5-night-402.png` · `before- / after-wall2.5-day-402.png`
(the lab, the wall held) · `run-{start,mid}-{night,day}-402-{before,after}.png` (the real run at 402 × 874) · the lab's whole sets in
`lab-before\` and `lab-after4\` (after1–3 = the refine passes: the veil at 0.6 let the water + cars read too brightly — the warning weak;
0.78 with its front 2.3 lanes back still left the water lane lit; the front at 1 lane + the ramp 2.6 = the final) · the probes in `probe-real\`.

## THE BUDGET (found by the unit suite)
JAYWALK's preload graph has a 540 KB cap (`tests/jaywalk-jt2.test.mjs`) and stood at 539 KB: the veil's code + `tall.js` took it to 544. Fixed
at the cause, the JT2 way — the code's comments trimmed, and twelve long comment blocks of JAYWALK's VIEW modules (variety.js · gl-upload.js ·
arrival.js · daylook.js · moments.js · night-fx.js · index.js · sfx.js) moved VERBATIM to `docs/games/jaywalk-notes.md` (each marked "(THE TALL
SCREEN, Dec 15)"; the code keeps its first line + " …"). The rules modules (replay.js, versions.js) untouched. Now 539.2 KB. The cap unchanged.
Two source-pinning tests pinned the old black blackout (`jaywalk-final` "the night blackout is unchanged" · `jaywalk-day` the curtain's night
colour): they pin the new values now — the look this pass changes on purpose.

## GROUP 3 — SHIP (the final run, local, this pass's own fresh emulators + servers, one suite at a time unless named)
- unit **3,764 / 3,764** (+3: `tests/jaywalk-tall.test.mjs`)
- `jaywalk-tall.mjs` **93 / 93** (short 12 · lab 75 · run 6) — beside it, `e2e-jaywalk.mjs` (today's date) **124 / 124**
- smoke **38 / 38**
- Not run: rules / `/api` (no rules or server file touched); the harbor suite (no city file touched — the cloud runs it on the tagged push).
- Draw calls unchanged (the lab: 55 · 30 · 64 · 34 · 58 · 31 before and after); per frame the veil sets a position + a scale (no allocation).
- Every server this pass started was stopped at the end (the emulators, `serve.mjs --emu` :5173, the old code's :5174 + its worktree);
  :5190 (Ben's preview) left running.

## OPEN FOR BEN
1. **YOUR iPHONE — the home-screen app, night, a steady run past THE DOCKS:** ground (or the purple haze) to the very bottom edge, no flat
   black, no line. The short-page half is DEDUCED (the city's own 100lvh, which has never shown a band on your phone) and proven as a layout in
   Chromium, NOT on an iPhone — a black band still under the game → a screenshot (then the app's window is shorter than iOS lets a page reach).
2. **THE VEIL's strength is a call I made:** 0.78 of a deep purple over a ground at 30 → 16 % of itself — the lanes behind the edge read faintly
   (water, logs, cars) and go darker toward the foot. Darker / lighter = one number (`night.js#VEIL.nightA`); the old look was 0.93 black over 5 %.
3. Named, not asked: by DAY nothing changed (the fog bank was never black; its white sheet + lip as before) · the edge gradient's last 5 % is the
   veil's purple now, not black · /jaywalk-lab (a Safari page) is not wired to the stage fill · the comment blocks moved to jaywalk-notes.md.

## THE CLOUD
The tagged push (238f3a5d): **tests GREEN** (rules + /api + smoke · unit + whole-match simulations 5 / 5 — run 49728632664) · **the deploy watch
GREEN** · harbor skipped (a `ci` push; no city file touched). Live at 238f3a5d.
