# THE TOWER MOVE (Dec 12 2026 — a city pass; RE-PUBLISH: NO — no rules change)

The construction tower's yearly cycle moves from `wordV` (the vertical word tower left of the Ferris wheel) to the far-left hero `empire`
(the stepped tower with the mooring mast, f ≈ 0.105) — the owner's Oct 28 8:34–8:39 pm decision (plan.md "THE CONSTRUCTION TOWER → THE
FAR-LEFT TOWER?", ALL DECIDED), slotted now. Every NEW design = THE TALLEST IN THE CITY, its crown's tip level with the SPEAKEASY line, WITH
WORD WINDOWS; `wordV` stays the permanent word tower.

Start: the inbox (no OPEN entry for this pass) · THE LAB export (240 marks, no open FIX) · the cloud runs all green on 5eab45e5 (tests ·
harbor · deploy-watch) — no red carried.

## STEP 0 — the owner's notes (Dec 12) → decisions.md §3 "THE CONSTRUCTION TOWER" (replaced) + plan.md "OWNER'S NOTES — DEC 12 2026"
THE TOWER MOVE is now; `wordV` STAYS a normal finished building (no new look) and keeps its window words all year; the new tall tower's
WORDS are the owner's call BEFORE APRIL — until then it shows the same window-word source as `wordV`; THE DRESS REHEARSAL = the existing
preview links on the new slot.

## FEASIBILITY FIRST — the measurements (CLAUDE.md "Design rules that may conflict")
The title's real rects, measured in Chromium with the iPhone's safe areas (62 / 34 — the owner's phone) and without (a plain browser):

| screen | the line ("——◇" left of SPEAKEASY): x · y | today's mast tip | the skyline's highest (the sunburst) | the new tip |
| --- | --- | --- | --- | --- |
| iPhone 390 × 844 | 55–96 · 263 | 344 | 327 | **263** (81 pt higher) |
| iPhone 402 × 874 | 57–99 · 270 | 363 | 345 | **270** (93 pt higher) |
| iPhone 430 × 932 | 61–106 · 276 | 393 | 374 | **276** (117 pt higher) |
| browser 390 × 844 (no insets) | 55–96 · 201 | 364 | 347 | **201** (163 pt higher) |
| desktop 1440 × 900 | 500–564 · 373 (right ABOVE the slot) | 455 | 438 | **384** (under the ornament's glow) |

- **What it means:** today's skyline is fitted to the reference title (REF_TITLE — the squeeze puts the tallest crown on its tagline), so
  on a real phone the whole skyline sits well under the sign; "level with the line" is ~1.4× the EMPIRE's visible height on the owner's
  phone (the decision's own words: "just a little taller … its top up to about LEVEL WITH the tagline's left decorative line"). Built to
  the line, as decided — the numbers are in the summary for the owner's eye.
- **Side by side:** the slot's centre is 14–16 pt LEFT of the line's left end on every phone — the crown + the line stand side by side; only
  the crown reaches the line's height (every body tier tops out ≥ 15 pt under it), so only the crown's width matters there: the top tier's
  right edge stays ≥ 0.3 pt left of the ornament's 4-pt glow box on every phone (390 is the tightest).
- **The desktop:** THE DESKTOP CAMERA puts the ornament right above the slot → the tip stops just under its glow (12 pt under the line)
  — still the tallest by 54 pt.

## GROUP 1 — THE MOVE
- **The slot** (`core/harbor-tower.js`): `TOWER_ID = 'empire'`. `DESIGNS[0]` = THE EMPIRE exactly as it stands (its form, lime stone, the
  mast) — nothing changes before the first implosion (Apr 18 2027; proven: the slot's tiers are identical to a layout without the tower).
  `designFor`: the EMPIRE before 2027, then the NEW designs in turn, never the EMPIRE again (9e's formula would have brought it back every
  sixth year).
- **THE NEW DESIGNS** (each a different form, stone + crown, a strong silhouette at phone size — a tall shaft carrying the word face, the
  setbacks in the top quarter narrowing to a slim top tier beside the line): THE BEACON (granite, a long needle spire — 2027) · THE ZIGGURAT
  (terra, six even steps + a pyramid — 2028) · THE CUPOLA (cream, a copper dome — 2029) · THE MOORING (red stone, a mooring mast — 2030) ·
  THE CROWN (slate, a stepped crown — 2031), then round again.
- **THE TALLEST IN THE CITY** (`core/harbor-layout.js#tallOf`, PURE): a new design is NOT squeezed — its body height is solved on each screen
  so the crown's tip lands on the line's middle (`LINE.tip` = 0: level), then lowered only as far as nothing of it comes within `LINE.glow`
  (4 pt) of the ornament's box. The line comes from the title (`title.js#textRects().orn` — the ornament measured: 2.7 em wide, 0.55 em left
  of the letters, 0.6 em tall; before the title reports it, derived from the word's box).
- **Re-anchored to the new slot** — everything in `screens/harbor/tower.js` hangs off the slot's own geometry, so the crane, the work lights,
  the charges, the falling floors, the dust + the rubble's haze, the topping-out tree + flag and the opening's searchlights all follow it;
  the site's sounds pan to it (`scene.js#TOWER_PAN` ≈ −0.71, was −0.4 / −0.45). Its base hides as today's EMPIRE's (behind the speakeasy, its
  roof billboard + the near band). The banner plane's announcement has no position (it flies its usual route). There is no excavator in the
  code (9e's "the rubble + the excavator sit behind JAZZ" was the hidden lot).
- **THE FRAME IN ITS SETBACKS:** the steel frame rises to the new design's own body height IN ITS OWN TIERS (each cut at the height reached)
  — never a full-width block above the finished building; the concrete line follows 62 % of the WHOLE frame (`cladY`); the bulb strings run
  along each floor's own width, the floods + the red obstruction lights on the top tier.
- **No searchlight** on the slot while it's a frame / a dark shell / the empty lot (`searchlights.js` — the EMPIRE carried one).
- **The neon:** a new design lights at its grand opening (as 9e); its spire's / dome's needle is lit to its tip (the beacon never floats);
  no spandrel bands across its word face.
- **The beacon beside the sign** (lights.js): a tip within 30 pt of the NEON letters / the SPEAKEASY word burns STEADY + dim, never
  blinking (the owner's crane rule) and never takes the day's white strobe — the sunburst keeps it.
- `&buildd=<1…5>` (THE PREVIEW PANEL's TOWER rows' hint): another NEW design on the rising … finished stages.

## GROUP 1 — THE SUN RE-FIT
- **`L.envelope`** (the sun's): the roofline with the slot at its TALL full height ALL YEAR — every new design's outline joined in,
  whatever stands — identical at every stage and every design (tested: 7 screens × 9 stages + 5 designs + the 2027 opening night).
- **What reads it, honestly:** on every screen the sun's arch, its ends, its catch time + its clear time fit the BASE's roofline
  (`archRoof` — the bands + the quay; the sun passes BEHIND the towers, the slot's included, as it always did) and the god rays stream
  through the fixed SUN_GAPS (the slot's footprint is unchanged — never in a corridor). The envelope's ONE sun reader is the winter
  noon's clearance (`scene.js#archFor`'s `tallest`): it now reads the envelope's MIDDLE half (where the low sun crosses at midday — was the
  10–90 % span) — today on every phone the same crown (the sunburst), so the arch does not move (tested: middle-half of the new envelope =
  the old 10–90 % of the old skyline, 7 screens). The tall far-left slot never lifts the winter sun.
- **`L.skyline`** (new): the other sky layers (the meteors' room, the fireworks' roofs, the fog veil's crowns, the legends' altitude, the
  planes) keep the outline with the slot AS LAID — the same at every stage — so today's sky moves nowhere; what the new tower rises in
  front of, it simply hides (they all draw behind the skyline).

## GROUP 1 — WORD WINDOWS (THE TWIN)
- A finished new design carries a VERTICAL word face (wordV's 5 columns × its pitch, so the same letters read the same way): the top
  floors of its shaft that nothing nearer covers, up to 31 (iPhone: 20–30 rows — "JOY" in the 5 × 7 font on most designs; 16–21 on the
  desktop). None on today's EMPIRE, none at the gap / the rise / topping out / the dark shell.
- **THE TWIN** (`lights.js#place`): whatever lands on `wordV` lands on the slot's face too, laid out on its own face (until the owner picks its
  own words — OPEN FOR BEN before April). The panel's capacity readout still lists A · B · V only.
- `wordV`: a normal finished building now — its words at every stage, all year (tested).

## THE TESTS
- `tests/harbor-tower.test.mjs` (fixed test clocks only): the calendar; THE MOVE (the slot, today's EMPIRE as laid, the designs' cycle,
  the implosions' old buildings); THE TALLEST (7 screens × 5 designs: the tip on the line ±0.5 pt on the phones / under the glow on the
  desktop, nothing in the glow box, taller than the whole skyline by ≥ 8 pt); THE SUN (the envelope + the sky outline identical at every
  stage + design, the drawing never above the envelope, the envelope holds the new tip, the winter clearance unchanged); WORD WINDOWS (both
  towers, every stage); the construction (the frame to the new body height, the 2027 + 2028 implosions' buildings).
- `tests/harbor.test.mjs`: the signs keep off the slot (now TOWER_ID). THE GOLDEN TABLE re-written for the `tower` planner ON PURPOSE
  (44 months — its designs changed; every other planner identical).

## THE LOOK REVIEW (shots.mjs --safe --sizes pass, night + day, full + the new `--crop tower`; Downloads\NEON\tower-move\shots\)
- **r1** (the first new design + THE TWIN): THE BEACON reads as the tallest at 390 / 402 / 430, its spire beside the line, "JOY" on wordV
  AND the new tower. Found: the red beacon floated ~8 pt above the visible spire (the needle too thin to see, its neon stopping at 80 %).
  → **REFINE 1:** a new design's spire / dome needle is neon-lit to its tip + 2.6× thicker by day.
- **r2** (every stage — standing, the implosion mid-drop, rubble, cleanup, rising 0.2 / 0.5 / 0.9, topping, finishing, opening, finished):
  all on the new slot. Found: (a) at the rise's start the crane hid behind the near band + the roof billboard (the far left stands high
  in front); (b) the city's baked NEAR band started at the tagline limit (limitY − 6) — everything of a new tower above it was CUT OFF (by
  day its top missing, by night only the neon outline there); (c) THE ZIGGURAT's steps were all under the neon's MIN_STEP — its contour
  merged into two lines straight up the shaft.
  → **REFINE 2:** (a) the crane's tower always climbs ≥ 8 pt-units clear of the roofs in front (tower.js#geo.front); (b) the NEAR band + its
  lit windows start over the slot's tip when it stands above the limit (scene.js — today's EMPIRE never does: today's bands + memory
  unchanged); (c) THE ZIGGURAT re-proportioned to four bold steps, THE BEACON's + THE MOORING's small steps raised — every step ≥ MIN_STEP
  (tested).
- **r3 / r4**: the early rise (0.05 + 0.2) shows the crane; every design whole by day + night (the spire, the copper dome, the mast, the
  stepped crown, the clean ziggurat neon); topping out's tree + flag on the full setback frame.
- **Today unchanged** (pixdiff.mjs --pin, A = 5eab45e5 on :5174, B = this tree): night 0.002 % / noon 0.0009 % beyond the noise (a few
  promenade pixels), golden 0 %; party = the dancers' motion only (its own A-A noise 1.6 %) — the skyline identical.
- **Recordings** (Downloads\NEON\tower-move\rec\, 402 × 874 with the iPhone's insets): `implosion-day-402x874.mp4` +
  `implosion-night-402x874.mp4` (20 s from 3 s before the charges: the flashes, the floors dropping, the dust burst) ·
  `grand-opening-night-402x874.mp4` (12 s: the searchlights + the new tower's first neon).
- `shots.mjs`: + `--crop tower` (the slot + the line beside its crown) + `--tap x,y` (a real touch first — a link's held implosion starts
  after the title's first tap).

## THE LOCAL TESTS (the mini PC — THE BUILD MACHINE rule; own emulators + serve.mjs --emu, stopped at the end)
- unit 3,606 / 3,606 · smoke 36 / 36 · harbor `tower,skyline,sky,windows,neon,core,harbor,panel,fireworks` 222 / 222 (the new checks: THE
  TALLEST on the live title — THE BEACON's tip 201.2 on the line at 201.2, its beacon steady; THE TWIN "JOY" on wordV + the new tower; THE
  WHOLE TOWER BAKED — its top tier stone by day; TODAY the EMPIRE with no words) · harbor `perf` 12 / 12.
- **title-perf --ab** (A = 5eab45e5 on :5174): five rows "same", ONE "SLOWER (work)" — day, tier 1, +7.8 ms against ±6.3 ms of noise, with
  A's tier moving mid-window (the tool's own line: thrown away, re-run on A). NOT re-run (the rule): the cause found deterministically —
  every 2D-canvas call counted a frame in that exact scene (seeded random, the clock held, tier 1, 120 frames): **A 1,472.2 · B 1,472.2**
  (3 fillRects apart in 120 frames). Today's per-frame path is unchanged by design (the tower layer returns at once for a standing EMPIRE;
  the beacon loop's one constant branch; the title's new ornament measure rides its 500 ms timer, outside the frame) — the row is this
  machine's tier timing, not the code.
- THE GOLDEN TABLE re-written on purpose (the `tower` planner only — 44 months, its designs changed; every other planner identical).

## OPEN FOR BEN
- **The new tower's own WORDS** — yours, before April (Step 0): until then it lights wordV's (THE TWIN).
- **The height, measured** (built to your rule — "its top up to about LEVEL WITH the line"): on your iPhone the tip sits ON the line, 81 / 93 /
  117 pt above today's mast at 390 / 402 / 430 (about 1.4× the EMPIRE's visible height — more than "a little taller": today's whole
  skyline is fitted well under the sign); in a plain browser (no safe areas) it reaches the line there too (163 pt above the mast). Say
  if it should stop lower (one number: `core/harbor-tower.js#LINE.tip` — negative = that many pt under the line).
- The desktop: the ornament stands right above the slot — the tip stops 12 pt under the line (just under its glow).
