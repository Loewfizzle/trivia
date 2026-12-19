# THE PASSWORD — LOOK PASS 1: THE REAL PICTURE + THE BRASS KEYPAD (Dec 19) — the pass log

The owner's decisions: `docs/games/plan.md` "THE PASSWORD — THE NEW LOOK (Ben, Dec 19)". The game's doc: `docs/password.md` "THE NEW LOOK"
+ "THE RENDER RIG". LOOK ONLY: no rule, no score, no server change (RE-PUBLISH: NO). Built on the Beelink. The owner's ADD-ON mid-pass (his
chat): the keypad mock-ups at `Downloads\grok\password\keypad-mock-night.png` / `-day.png` — the direction (a brass plate on the door, dark
glass keys in brass bezels, green / gold glow, ruled-out darker but readable, wide ENTER + DEL), never the pixels.

## GROUP 0 — the start
- `gh run list`: tests + deploy-watch green on every push since Dec 17; the last real harbor run (50061926756, Dec 17) red in `lobbyfix2`
  › THE LEAVER ONCE — already fixed by 47ce10ba (`core/room-seed.js`, untagged, confirmed locally — docs/harbor/passes/iphone-fix.md); its
  cloud proof waits for the next city pass's harbor-tagged push (this pass is a game pass: the ci tag, no harbor run).
- THE INBOX: nothing addressed to THE PASSWORD. THE LAB's export: no open FIX mark.
- STEP 0: the owner's decisions appended to `docs/games/plan.md` (3e46b0d9).

## GROUP 1 — THE REAL PICTURE + THE BRASS KEYPAD (77f5fc68)
- **THE RIG** (`scripts/password-render/` — docs/password.md "THE RENDER RIG"): BREACH's Blender 5.3.1 + Cycles on the 780M. The assets folder's
  two plank doors are CASTLE doors (arched, strap hinges — the owner: "speakeasy, not medieval"): NOT used; the front door is built from the CC0
  scans (Poly Haven dark planks / distressed painted planks / castle brick, ambientCG Metal048B for the brass) with riveted steel stiles. THE BACK
  ROOM = CommonSpence's "Bank Vault Door" (CC BY 4.0) on Poly Haven velour velvet; its own wheel re-made in brass as the row's wheel, its top
  bolt block + rod taken off the backdrop. Drafts: 4 s at quarter size; the full set ≈ 17 min (8 backdrops + 14 parts).
- **WHAT THE DRAFTS TAUGHT (kept in the rig):** a flat brass face mirrors what stands BEHIND the camera — black at night, olive by day until the
  REFLECTION CARDS; a part rendered with the scene's stiles kept their rivets poking through its frame — a part now renders on ONE flat
  shadow catcher; the parts through the backdrop's own camera (shifted) so their sheen varies like the scene's; the day's fire-escape slats
  only on the brick (shadow linking) — never across the door, where the brass pictures would have to carry them too.
- **THE LIVE LAYER** (docs/password.md "THE NEW LOOK"): scene.js (4 layers + the wide 4; decoded before shown; one scale for both so they
  line up) · the name plate · the door row (lamps + the peephole / wheel) · THE PANEL (nine-sliced brass, bezel rings in the gaps, the glass
  faces flip) · THE BRASS KEYPAD (keypad.js — the kit keyboard untouched) · the letters painted on canvases (letters.js).
- **THE KEY SIZE, measured** (password-look.mjs FIT — every key's tap area vs the kit keyboard's in the screen's 16-pt gutters):
  390 × 844: 37.2 × 54 (today 35.8 × 54) · 402: 38.4 · 430: 41.2 · 375 × 667: 35.7 (today 34.3) · 1440: 50.2 (today 48.8 — the keypad's
  column is the kit's 520 pt there). The tile: 58 · 63 · 64 · 40 (390 × 650) · 42 (375 × 667) · 64 (desktop).
- **60 fps, MEASURED** (PERF: 390 × 844 @3x, the CPU slowed 4 ×, a Chrome trace over three guesses of real touches): the first build already
  held 60 fps (p95 16.7 ms) but laid the page out 55 times + decoded ~1,000 pictures. Found by the trace's invalidation tracking + hiding one
  part at a time: a transform going none → a value (the press, the pop), the marks' bar + dot changing size, box-shadow / text-shadow changing
  with the state (the visual overflow), the door line's text, the key pseudo-elements switching stacking context (opacity 0 ↔ 1 without a
  z-index); the panel frame, the keypad plate + the key bezels re-rastered with the glass inside them. Fixed (docs/password.md "60 fps,
  MEASURED"). **Now: p95 16.8 ms, Layout 0, image decodes 0.**
- **THE BUDGET** (named — `tests/password-look.test.mjs`): 22 pictures, 1,573 KB (scenes 579 · wide 703 · brass 291); a night run fetches
  ~413 KB, a day run ~510 KB (the wide pictures only on a desktop / an iPad; the other look 1.5 s after the mount).
- The checks: unit 3,967 / 3,967 · password-look 38 / 38 · e2e-password 42 / 42 (its look flip now checks the owner's rule: the glass the
  SAME, the brass + the scene in the other light; ENTER · Z…M · DEL; the door line from its painter) · the smoke 42 / 42.

## GROUP 2 — THE FRESH-EYES REVIEW (a separate agent, the shots at real phone size against Grok's art + the owner's list)
Its ten points → **fixed:** (1 MUST) the vault wheel sat on a visible rectangle + its shadow cut off — the catcher took a faint sky shadow over
the whole picture: a shadow pixel now fades out over the picture's margin (`pw_pack.py`), the wheel's margin 18 pt, the wheel 59 pt across ·
(2) the night keypad dull + its rivets lost — its brass lifted (`GAIN`), rivets 4.5 pt · (3) ENTER crowded its bezel — 10.5 pt; lit amber only
once five letters are in · (4) the night back room didn't read — relit (the velvet + the vault's rim) · (5) two loose vertical neon tubes read
as glitches at 430 + on a desktop — removed (the alley keeps its arrow + keyhole signs) · (6) the door row's text small — 11 / 12 pt, a lone
name centred · (7) the end screen's gold minis outlined — filled · (8) the green flat — deeper toward the edge. **Kept, named:** (9) the end
card's neon headline + tube buttons (THE SHELL) · (10) the peephole's size (the row has no width to spare at 375). Its recheck: all ten
fixed or accepted, ONE left for the owner (below).

## OPEN FOR BEN
- **On a desktop the keypad is wider than the door** (the reviewer): the plate keeps the kit keyboard's 520-pt column so no key is smaller
  than today's (50 pt wide there); capping it at the door's width (~352 pt) would make the desktop keys ~34 pt. Kept the key size (your
  rule) — say if the desktop should match the door instead (a desktop types on its own keyboard anyway).

## THE FINAL LOCAL RUN (the Beelink, one at a time, this pass's own emulators + `DAILY_TEST=1 serve.mjs --emu` + a plain serve.mjs)
unit 3,967 / 3,967 · `password-look.mjs` 38 / 38 (FIT at 390 / 402 / 430 full screen, 390 × 650 + 375 × 667 Safari, 1440 × 900 · LOOK · PERF:
591 frames, p95 16.8 ms, Layout 0, image decodes 0) · `e2e-password.mjs` FAST 42 / 42 · the smoke 42 / 42. WebKit (Safari's engine) shot
checked by eye. Rules + /api untouched (RE-PUBLISH: NO). Shots: `Downloads\NEON\password-look-1\` (review2 = the reviewer's, review3 = after
its fixes, reveal\, webkit\, check-final\).

## THE CLOUD
The ci-tagged push 835f7c42: `tests` 50548804946 GREEN (unit 5 / 5 shards + rules + /api + smoke) · deploy-watch 50548804811 SUCCESS (LIVE). No harbor run (a game pass). Servers: this pass's emulators, serve.mjs :5195 + :5196 stopped by PID at the end; the owner's :5190 left running.
