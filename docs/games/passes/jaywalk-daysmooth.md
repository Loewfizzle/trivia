# JAYWALK — DAY SMOOTH (Dec 31 2026 — built on the Beelink)

The owner's words + the decision: docs/games/plan.md "JAYWALK DAY SMOOTH". The build: docs/jaywalk.md "DAY SMOOTH". The numbers: docs/games/jaywalk-notes.md
"DAY SMOOTH — THE MEASURE". A VIEW pass: no course, hit, proof, judge, scoring or server file changed; NIGHT's picture is the same to the pixel. **RE-PUBLISH: NO.**

## What was built
1. **ONE CLOCK PER FRAME** (`frame-clock.js`, pure; `view.js`): the movers' place in a frame comes from that frame's own timestamp, not from the moment the script happened to
   get there. Day and night. `&jwclock=old`.
2. **A LIGHTER DAY GROUND + FOG** (`night-fx.js`, `night.js`): the finest asphalt grit fades to its own average where a grain gets smaller than about a pixel; the fog bank is 80 soft
   puffs instead of 126, and each puff's square is trimmed to the part anyone can see. `&daygpu=old`.
3. **THE SKY BAND STANDS STILL** (`night.js#skyTopGet`, `sky-tint.js`, `fireworks.js`, `sky-snow.js`): by day the fireworks and the snow fly in a band of their own over the
   tinted picture, in colours worked out from the tint. `&sky=old`.
4. **THE AUTO LOOK's SMALL HITCH** (`night.js#lookGL`): no new program asked for at a look change mid-run; a style or a data-attribute is written only when it changed.

## What the pictures say
- `&daygpu=old&sky=old` against the code before: 0 pixels different (noon, New Year's Eve golden). Night, Dec 31 23:58: 0 pixels different, old against new.
- **THE GRAIN, honestly:** at an iPhone's 3× only the finest grit (70 cells a lane) ever gets that small, from about three lanes up the screen (1.69 px a cell at the kid's lane, 1.16 → 0.96
  five to eight lanes up). The coarser grit starts eleven lanes up; the grass grain never does. The change is small on purpose: near lanes are the same picture.
- **A FIRST VERSION THAT DID NOTHING (found by measuring):** the puffs taken out sat mostly under the screen's foot, and the grain's fade cost the ground 3 % with a sum at every pixel. The trim and the
  size worked out at the lane's corners put both right; the picture did not change (at most 2 levels of 255).
- **THE FOG:** averaged over six moments, noon is 0.6 to 6.9 levels (of 255) brighter in the fog's rows, the snow day up to 5 darker, so the fog is a little stronger than before, never thinner.
- **THE SKY:** bursts and flakes sit in the sky as before at sunrise, golden, sunset and overcast (mean difference 0.03 to 0.10 of 255).
- A loading wobble older than this pass: now and then a tree's or the kid's sun shadow comes out a little different from one load to the next, in the old code too.

## WHY DAY NEVER LEAVES THE TOP LEVEL (looked at, nothing changed: `kit/tiers.js` is shared by eleven games)
On this PC the level stays at 2 in every day run (no frame is late enough). For a phone, the rule itself was run with a 60 Hz phone's numbers (six runs of 60 s):

| late frames by day at the top level | what the rule does |
| --- | --- |
| up to about 2 % | nothing: "slightly off" is under its line (6 late frames in 2 s, twice) |
| 4 to 15 % | steps down once, at the next still screen (after the run, never in it) |
| **25 to 50 %** | steps down, and one run later **jumps back up for good**: "capped" |
| 60 % | steps down and stays |

The third line is a misreading. The probe asks whether the MEDIAN frame got 15 % faster. With under half the frames late the median is 16.7 ms before and after, so a step that helped
reads as "gave nothing = the phone's own cap", and with a light CPU neither rule steps down again until the page is loaded anew. The fix belongs in the shared file (judge the probe by the
late frames too): a pass of its own, OPEN FOR BEN.

## The switches
Lab: `https://www.neonspeakeasy.com/jaywalk-lab.html?look=day&tod=noon&hud=1` + `&daygpu=old` · `&sky=old` (New Year's Eve: `&tod=golden&date=2026-12-31`).
The real game: no address opens a run by itself (only the daily has one). The city's address carries the switch, then JAYWALK → PLAY NOW: `https://www.neonspeakeasy.com/?jwclock=old` ·
`?daygpu=old` · `?sky=old`, or together `?jwclock=old&daygpu=old&sky=old`. They last until the page is opened without them. They go once the owner has picked.

