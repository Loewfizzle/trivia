# THE VAULT — the cards, THE CARD LAB + THE EFFECT LIBRARY (THE VAULT 1A + 1B, Nov 2–3 2026)

What a player COLLECTS (cards · emblems · name glows) and how each one LOOKS + MOVES. The items themselves (ids, names, tiers, who gets
them) are PROGRESSION's (`docs/progression.md`, `js/core/items.js`); this doc is their ART: the slim strips, the effect library, the lab
where the owner approves them. The owner's decisions: `docs/harbor/decisions.md` §15 (THE VAULT + THE VAULT — THE SPLIT, SLIM FIRST + THE
EFFECT LIBRARY); the passes: `docs/harbor/passes/vault-1a.md` (THE STYLE TEST — this one). **The owner's marks: `docs/vault-lab-marks.md`
— the next VAULT pass reads it FIRST** (`node scripts/lab-export.mjs https://www.neonspeakeasy.com` refreshes it from the live site — FR6 FIXES A: no argument = the local server).

| file | what |
| --- | --- |
| `js/vault/catalog.js` | PURE — THE LAB's catalog (every item the lab shows, in order, + what it does), `cleanMark` (the server's check), the sample guests |
| `js/vault/strip.js` | THE SLIM STRIP — `stripEl(row)` (the plate: emblem + NAME + LV; the material; the tier tag; the frame) + `mountStrips(host, rows, { calm })` (a list on ONE effect surface) + `LOOKS` (each card's material + effect) |
| `js/vault/emblems.js` | THE TWO TEST EMBLEMS (the bolt in NEON + PRISM — inline SVG, CSS motion) + THE PROMINENCE RULE (`prominence(cardTier, emblemTier)`) |
| `js/vault/lab-views.js` · `js/vault/lab.js` · `lab.html` | THE CARD LAB's views (shared with the no-Firebase preview) · the `/lab` page (admins only) |
| `js/vault/approved.js` | ONLY APPROVED ART SHIPS — `isApproved(id)` / `approvedIds()` from the lab's public export |
| `api/_lib/lab.js` (+ `api/admin.js`) | the marks: `labMarks` / `labMark` (admins only, audited, a history) + `GET /api/admin?lab=export` |
| `js/fx/renderer.js` | THE EFFECT LIBRARY's ONE SHARED RENDERER (surfaces + slots, one clock, one rAF, its own tier guard) |
| `js/fx/gl.js` | THE GL PAINTER (1B): a 2D-context look-alike over WebGL2 — every surface draws through it (the 2D canvas the fallback) |
| `js/fx/hearts.js` · `sheen.js` · `tube.js` | 1B's effects: hearts drifting up · the foil's shine pass + a glint · a neon tube inside the edge |
| `js/vault/picker.js` · `js/vault/full.js` | THE VAULT PICKER (the profile's real strips) · THE FULL CARD (+ its sheet, the profile's own card) |
| `js/ui/fit.js` · `js/app.js#installVV` (was ui/vv.js) | THE NAME NEVER CUTS OFF (fitName) · every bottom sheet above Safari's toolbar (--vv-ob) |
| `api/_lib/catalog.js` · `api/_lib/lab-text.js` | NAMES ONLY TO OWNERS: the server-only catalog (+ withShow) · the lab's names + descriptions |
| `tests/integration/vault-bench.mjs` | THE VAULT BENCH (A FULL LOBBY at a CPU slowdown, each cost off in turn) |
| `js/fx/kit.js` | the shared kit: a seeded RNG, eases, PRE-BAKED SPRITES (glow, sparkle, heart, smoke puff, flame tongue) |
| `js/fx/index.js` + `smoke · frost · flames · prism · marquee · glitter · laser · ufo .js` | the effects (the registry) |
| `css/vault.css` | the strips (`vl-`), the emblems, the lab; the surface (`fx-`) |
| `assets/vault/*.webp` · `scripts/build-vault-textures.mjs` | the card textures (1050 × 660 WebP — tinted copies of Grok's CC0 picks; credits in ☰ → CREDITS) |
| `tests/integration/vault-preview.html` | THE LAB without Firebase (`?view=strips|emblems|glows|lobby|full &mix=samples|legend|<card id> &wear=emb,glow|<emblem id> &bare=1 &still=1 &tier=0|1|2 &only=<ids>`) |
| `js/vault/emblem-art.js` | THE VAULT 2A — THE EMBLEM SYSTEM: the shapes (`SH`), `EMBLEM_ART` (id → shape + finish), the finishes' builders (`FIN`), the neon tube stack + the 12 sign-up shapes, `TUBE_STYLES`, `emblemEl()` |
| `js/vault/glows.js` · `js/vault/sheet.js` | NAME GLOWS (`GLOW_ART`, `applyGlow`) · css/vault.css on demand (no effect library) |
| `js/fx/sign-kit.js` · `opening.js` · `house.js` · `bevel.js` | 2A: the app's neon baked for a card (tube letters, the switch-on) · `card-founder`'s scene · `card-house`'s scene · `card-platinum`'s bevel light |


## NO BLACK TILES — EVERY CARD DRAWN IN CODE HAS ITS BAKED STILL (LOAD FIX 3, Nov 10 — docs/harbor/passes/load-fix-3.md)
- A card whose picture IS its effect (a near-black material — PENTHOUSE · THE DIAL, the 8 sighting cards, INFERNO, PRISM, NOIR, LEGEND, MARQUEE
  GOLD, NEON CAMO, WILDFIRE, ETERNAL, WITNESS, FOUNDER, HOUSE, DEV SOURCE, PRISM DROP's three strips) has its effect's STILL frame baked —
  `node scripts/build-card-stills.mjs "<browser>"` → `assets/vault/still/<card>-s.webp` (the strip) / `-f.webp` (the full card) + the
  GENERATED block at the end of css/vault.css — its material wherever the effect is NOT painting it: `fx/renderer.js` marks a painted slot
  `.fx-on`, the still is `:not(.fx-on)` (never under a live effect: most effects are transparent light over the material). The list:
  `js/vault/stills.js` (STILLS + CSS_ART — the materials that ARE their look in CSS). **A NEW code-drawn card = its STILLS row + the build**;
  `tests/card-stills.test.mjs` fails on a dark card with neither. Re-run the build after an edit to a listed card's effect (the art unchanged
  = no LAB_V bump). PRISM DROP's full cards keep PD-5B's own (`build-pd-cards.mjs`).
## THE BAR (the owner, said twice: "make sure they are HIGH QUALITY")
Every card at the class of I WANT TO BELIEVE (`docs/harbor/plan.md` "THE SIGHTING CARDS' BAR": the real baked model, real light, depth,
motion) — never a flat gradient with a sticker on it. **Fewer, better:** a card that can't reach it isn't shipped. Every new card gets
THREE refine passes, judged MOVING on the phone (shots.mjs `--page … --crop XxYxWxH --every ms --count n` bursts + WebKit 402 × 874 @3),
side by side with the owner's sketch. Every card + emblem at 3×.

## THE TIERS (decided — COMMONS STAY STILL)
**COMMON** still (a real material — the emblem may lead) · **UNCOMMON** one clear effect · **RARE** an effect + GLOWING EDGES · **EPIC**
two effects together, bold · **LEGENDARY** a living scene + THE BORDER LASER. The same bar on every tier; the tier sets HOW MUCH moves.
The tag colours: common gold · uncommon mint · rare sky · epic violet · legendary a gold pill.

## SLIM FIRST (the owner, Nov 2 10:14 + 10:20 pm)
The SLIM STRIP is the card people SEE (the lobby's guest list, menus, THE BOARD's rows, the end of round) — the primary canvas, its flare
top quality; the full card is the bonus (a great strip gets TAPPED and opens it). **The strip:** ~360 × 64 pt, radius 12; a glass PLATE
(left) with the player's EMBLEM (36 pt), NAME (20 pt, ivory, ≥ 15 : 1 on the plate over any art) + `LV n` (· HOST); the TIER TAG
bottom-right; the card's art + motion everywhere else, calmer under the plate. **THE VAULT 1A built the 8 samples as strips; 1B builds the
full cards + the rest to the same bar, from the owner's marks.**

## THE PROMINENCE RULE
The higher tier on a strip LEADS: a still COMMON card + a showy emblem → the emblem gets the full motion + the spotlight (BRUSHED GOLD +
the PRISM bolt); a busy legendary card → the emblem plays QUIETER (I WANT TO BELIEVE + the NEON bolt). `emblems.js#prominence(card,
emblem)` → `lead` (the emblem ≥ a tier above) · `even` · `quiet` (the card ≥ two tiers above); the emblem's CSS reads `is-lead / is-even /
is-quiet`.

## EMBLEMS = A SHAPE + A FINISH (VAULT 2 builds them; 1A tests two)
NEON tube (the house style, the commons) · PRISM · CHROME · GOLD · ICE CRYSTAL · MOLTEN · GLITCH · GALAXY … (emblem-finishes.png), by
tier, + the shared effects; the shape always reads at 28 pt. LIGHTS OUT (TR-3B) from the REAL model's silhouette + its lights (WHITE
corners, a RED centre). The two test emblems are inline SVG with CSS motion (transform + opacity: no canvas): NEON = four strokes (the
glow, the tube, the white core) + an ignition flicker; PRISM = a rainbow sliding through the shape's clip, a white edge, a sheen, a glint.

## THE EFFECT LIBRARY (`js/fx/` — SHARED, not card-only)
**ONE SHARED RENDERER — never a canvas per card.** A SURFACE is one canvas behind a host's children (a list of strips, the lab, later the
lobby's guest list, an emblem row, the end of round); each card is a SLOT in it. One clock + one `requestAnimationFrame` for every surface
on the page. **Only what's on screen draws**: a surface off screen (IntersectionObserver) or a hidden page draws nothing, a slot scrolled
away isn't drawn. **Reduced motion** (the OS setting, the app's REDUCED EFFECTS): each slot's still frame (`effect.stillT`), drawn once.
**Sizes** from ResizeObservers — never a layout read in the frame loop. **Memory**: the canvas through `ctx2d` (the memory guard counts it);
a surface ≤ ~2.6 MP (THE PIXEL BUDGET — the lab's tall list; a lobby of 8 at 3× never meets it). **Speed**: its own frame-time guard steps
its tier (slow frames down, a long calm up); THE TIER TABLE (`core/harbor-tiers.js`): `fxDpr` (the canvas's pixel ratio cap: 1 / 1.5 / 2 —
the plate, the name + the frame stay DOM at the phone's full ratio) and `fxParticles` (45 / 70 / 100 % of each effect's particles).
**Layering without more canvases**: the host is a stacking context; a strip must NOT be one (no transform / opacity / filter on the strip
itself — LOBBY 2.0's entrance animates a WRAPPER, never the strip) so the material (z 0) < the canvas (z 1) < the plate, tag + frame (z 2+).

```js
import { createSurface } from '/js/fx/renderer.js';
import { FX } from '/js/fx/index.js';
const S = createSurface(host);                         // host: a positioned element (.fx-host)
S.add(el, FX.flames, { seed: 3, calm: 1, radius: 12 }); // el: any element inside the host — its rect is the slot
S.remove(el); S.destroy();
```
**An effect** = `{ id, tier, bleed, stillT, draw(c, slot, t, Q) }` — `c` already at the slot's top-left in CSS px; `slot.w / h`, `slot.opts`
(seed, calm, radius, tint); `Q = { q (the tier's particle share), still, dpr, calm, tier }`. **Stateless by time**: a frame is a pure
function of `t` + the seed (the same frame on every phone, a still frame for free). Particles STAMP pre-baked sprites (`kit.js`) — never a
gradient per particle per frame. Draw with `'lighter'` for light, `source-over` for matter; clip to the slot (`rrect`) unless a glow should
bleed past the edge.
**A NEW EFFECT**: a file in `js/fx/` + its line in `js/fx/index.js` + (if it costs) its particles scaled by `Q.q`. Where the city already has
the effect (the aurora, lightning, skywrite smoke, fireworks), the card version STARTS from the city's own (one look); in the city an
effect obeys THE WIND, THE LIGHT, the timetable + the tier budgets.

### The effects so far (1A)
| effect | what moves | built for |
| --- | --- | --- |
| `smoke` | stretched banks drifting in two depths, lit amber by a lamp, curling off the edge + two continuous ribbons | SMOKE ROOM |
| `frost` | rime breathing in from the rim, crystals (baked dendrites) revealed as they grow, a jagged crack running + a glint riding it | FROSTBITE |
| `flames` | a wall of flame tongues (two layers, mirrored + leaning), the ember bed, sparks, a breathing heat edge | INFERNO |
| `prism` | a white beam into a glass prism, a rainbow fan sweeping out, a glint on the glass, a holo sheen across | PRISM |
| `marquee` | brass-socketed bulbs chasing round the frame (+ a ring flash), a neon tube (an arrow) flickering on + off | THE MARQUEE |
| `glitter` | bursts with a shockwave: foil flakes flashing, hearts tumbling, sparkles popping; the card's own glitter twinkling | GLITTER BOMB |
| `laser` | THE BORDER LASER — a white-hot comet with a coloured tail racing the rounded edge (`drawLaser` for any legendary) | every legendary |
| `ufo` | the city's baked UFO (`screens/harbor/ufo-model.js`) turning + bobbing, its ports chasing, the beam pulsing, motes rising, the night + skyline baked per size | I WANT TO BELIEVE |

## THE 8 SAMPLE STRIPS (THE VAULT 1A — the owner approved the set, Nov 2 10:23 pm)
| # | card (id) | tier | the strip |
| --- | --- | --- | --- |
| 1 | BRUSHED GOLD (`card-brushed`) | common | STILL — real brushed gold (Metal009 tinted + high-passed), a bar-rail sheen, a crisp bevel; its PRISM emblem leads |
| 2 | SMOKE ROOM (`card-smoke`) | uncommon | `smoke` over a dark lounge, a warm lamp top-left |
| 3 | FROSTBITE (`card-frostbite`) | uncommon | `frost` over real ice (Ice004, tinted cold + darkened) |
| 4 | INFERNO (`card-inferno`) | rare | `flames` over black-red heat |
| 5 | PRISM (`card-prism`) | rare | `prism` over black glass |
| 6 | THE MARQUEE (`card-marquee`) | epic | `marquee` over a red velvet curtain |
| 7 | GLITTER BOMB (`card-glitter`) | epic | `glitter` over real pink glitter (Silver_Glitter_6, tinted) |
| 8 | I WANT TO BELIEVE (`card-sg-ufo`) | legendary | `ufo` + `laser`, a gold + green neon frame; its NEON emblem plays quieter |
New ids this pass: SMOKE ROOM · FROSTBITE · INFERNO · PRISM · GLITTER BOMB · HEARTBREAKER (the pink pair: HEARTBREAKER level 4, GLITTER
BOMB level 8 — early, easy to get; no PINK CHAMPAGNE). Where SMOKE ROOM · FROSTBITE · INFERNO · PRISM unlock: 1B. BRUSHED GOLD → common.

## THE CARD LAB (`/lab` — admins only; reused by 1B, VAULT 2 + every future collectible)
Open it: the radio → LEDGER → THE CARD LAB, or /admin → The Card Lab ›, or `neonspeakeasy.com/lab` — in the browser where the owner's
profile lives (the server checks `whoami` + every mark: `ADMIN_PIDS` only; THE CREW + strangers get the door). **THE STRIPS**: every item at
real phone size (a 390-wide column), MOVING as in the game, the strip FIRST; its NAME + TIER + id + what it does; under it **APPROVE** ·
**FIX** (+ a note → SAVE NOTE) · **CUT** (tap the lit one again to clear). **A FULL LOBBY**: 8 strips at once in the lobby's calmer cut —
THE 8 SAMPLES, 8 LEGENDARIES, or 8 of one — with a live readout (frames a second, the effects' tier, their draw cost, the canvas size).
**STILL** = reduced motion; **TIER 0 / 1 / 2** pins the effects' tier (AUTO = the guard). FULL CARDS = 1B.
**A NORMAL SCROLLING PAGE** (HOTFIX Nov 3 — the owner's iPhone: a swipe didn't scroll): `css/base.css` locks the app to one screen
(html/body height 100% + body overflow hidden); the lab undoes it on its own `html.vl-lab-html` / `body.vl-lab-on` (vault.css, like
admin.css). Any new stand-alone page that loads base.css needs the same unlock — and a FINGER test (a scrollIntoView moves a locked page).
**The marks** live in `vault/lab/{id}` = `{ m: approve|fix|cut|null, note, at, by }` (server-written only; the rules' default deny), each
change audited (`audit/` act `labMark`) + kept in `vault/labLog`. **THE EXPORT** `GET /api/admin?lab=export` (edge-cached a minute) = ids +
marks + notes + when — no names, no profile ids — read by `js/vault/approved.js` (only APPROVED art ships to players) and by
`scripts/lab-export.mjs` → `docs/vault-lab-marks.md` (the next pass reads it first). **Until a card is APPROVED it stays lab-only**: nothing
outside the lab draws a strip yet (LOBBY 2.0 puts them in the guest list, through `approvedIds()`).

## A NEW CARD / EMBLEM plugs in by
its item in `core/items.js` (id, name, tier — the award engine grants it) → its row in `js/vault/catalog.js` (the lab shows it) → its look
in `js/vault/strip.js#LOOKS` (a material in `css/vault.css .vl-s-<mat>` + an effect from `js/fx/`, or a new effect) → three refine passes
in the lab's preview → the owner marks it in THE CARD LAB → APPROVED ships. Every new legendary / holiday / game / daily brings its own
(the standing rule — plan.md "NEW CONTENT = NEW COLLECTIBLES").

## Measured (THE VAULT 1A, the mini PC)
A FULL LOBBY of 8 LEGENDARY strips at 4× CPU on the real compositor: median 16.7 ms, 0 of 240 slow frames, the effect tier held at 2 (the
draw ~7–9 ms in the slowed time); the 8 samples 58–60 fps. Software compositing (the default test browser) at 4×: ~40 fps (the canvas
rasterised on the CPU — a phone's GPU never pays it). Headless WebKit on Windows runs EVERY page at ~10 fps (the lab with no canvas 92 ms a
frame, the city's title 110 ms; 8 legendaries 77–88 ms — no worse than its baseline): it judges looks, not speed. **The iPhone decides**:
the lab's readout on the owner's phone.

## Tests
`tests/vault.test.mjs` (the catalog, the marks, THE PROMINENCE RULE, the pink pair, the tier rows, the looks + the registry) ·
`tests/integration/lab.test.mjs` (/api on the emulators: the owner marks — stored, audited, the history; the crew + a stranger refused;
the export has no names) · `rules.test.mjs` (nobody reads / writes the marks) · the harbor `vault` group (the lab's 10 items on ONE canvas,
the marks, 8 legendaries at 4× CPU = 60 fps, only on-screen slots draw + a hidden page stops, reduced motion = still frames; BY FINGER — real touch swipes at 402 × 874 scroll the lab +
A FULL LOBBY → 8 LEGENDARIES top → bottom, a tap marks + clears, the membership card's key section + the bring sheet scroll; the same lab
in WebKit at iPhone size — Playwright 1.56 in `~/wk` or `WK_PLAYWRIGHT`, skipped with a warning elsewhere; its mobile WebKit taps but
can't drag, so it scrolls by PageDown, blocked by the same lock).

## THE VAULT 1B (Nov 3) — passes/vault-1b.md
### SPEED (the owner's iPhone is the verdict)
On iOS Safari a **2D canvas is rasterised by CoreGraphics on the CPU** (in Safari's GPU process), call by call: the page's timer reads ~0
while the calls still hold the frame. So every surface draws through **THE GL PAINTER** (`js/fx/gl.js` — a 2D-context look-alike over
WebGL2: triangles in one batch, sprites in one atlas, gradient LUTs, AA fringes, an SDF rounded clip, the stencil for other clips). The 2D
canvas is the fallback (no WebGL2 · a lost context · `&fx=2d` · GPU DRAW off). **Rules for an effect on the GPU path**: few calls still
matter (the tessellation runs on the CPU) — bake what never changes into a sprite (`kit.sprite`), keep strokes to the curves you need,
set `c.fxTol` coarse while building a clip of many circles; `c.isGL` tells you which path you're on. The top tier draws at the phone's
full 3× (`fxDprGl`). **Scroll-pause** (default on): a scroll / a moving touch holds the effects + pauses their clock. **The guard's
probation**: a tier step down that doesn't help is undone + held 30 s. **THE DIAGNOSTICS ROW** (the lab, owner-only): CSS GLOWS · EMBLEMS ·
CANVAS FX · THE LASER · UFO SPRITES · SCROLL-PAUSE · GPU DRAW (remembered: `vl:diag`; `&diag=nofx,nolaser,nosprites,nopause,noglow,noemb,nogpu`)
+ the readout. **THE VAULT BENCH**: `node tests/integration/vault-bench.mjs "<chrome>"` (env CPU, MIX, SW, SCROLL, RUNS — bare: all 8 on
screen). Measured at 4× CPU, 3×, the full tier: 8 legendaries 60 fps, each card alone ~60, THE 8 SAMPLES 55.7 (the 2D path 31 / 23).

### THE FULL CARD (`js/vault/full.js`)
`fullCardEl({ card, who, spotted })` + `mountFull(surface, el, card)` · `openFullCard(id, who)` (a sheet) · `mountFullCard(host, id, who)`
(the profile's own card). The ID-1 shape (1.586 : 1, sized in cqi); the strip's material (`.vl-s-*` — a material can add `.vl-fcm-*` rules
for the big card); the effect with `opts.full` (every effect lays itself out for it — `kit.unit(s)` = the strip-sized unit); a foil sheen
(rare +); NEON SPEAKEASY (+ №) + the tier; FOUNDING MEMBER; the plate (emblem + name + BAND · LV); MEMBER SINCE + the card's name. A SIGHTING
card: the whole scene, its title in neon, when it was spotted, the corner brackets, THE BORDER LASER. Its own lab mark (`full-<card>`).

### THE VAULT PICKER (`js/vault/picker.js`) + THE NAME (`js/ui/fit.js`)
The profile's cards: the REAL slim strips (the player's emblem + name + LV), the card's name + tier over each, WEARING ✓, tap to wear, VIEW
→ the full card; unapproved art → a plain strip in the card's palette. `fitName(el, { min, two })`: a name is ALWAYS whole — shrunk to fit,
then two balanced lines; never an ellipsis (the card, the strips, the full card, the podium).

### NAMES ONLY TO OWNERS
The catalog is the SERVER's: `api/_lib/catalog.js` (every item's name / line / look, the 30 achievements + their checks, WHAT each level +
streak milestone gives — registered into the shared registries at import) + `api/_lib/lab-text.js` (the lab's names + descriptions — handed
to the lab with the marks, admins only). The site's code keeps the logic, the ids (the art's keys), the ORIGINAL GILDED, and WHEN a level
gives something (`REWARD_LEVELS`). Every /api answer goes through `withShow` → `show: { items, ach }` for exactly the ids it holds; the
client's /api wrapper registers them (+ keeps this device's own: `ns:show`). The look previews (local only) import the catalog off the
local server. **A NEW item**: its row in `api/_lib/catalog.js` (+ `lab-text.js` + `js/vault/catalog.js#LAB` for the lab) + its LOOK.
`tests/vault-names.test.mjs` proves the shipped code carries no catalog.

### THE LAUNCH SET (the cards with art — every one through THE CARD LAB; only APPROVED art ships)
| id | name | tier | effect | material | earned | lab |
| --- | --- | --- | --- | --- | --- | --- |
| card-brushed | BRUSHED GOLD | common | — (its emblem leads) | brushed gold (Metal009) | TOP SHELF (ten wins) | strip ✅ · full new |
| card-smoke | SMOKE ROOM | uncommon | smoke | a lamp-lit lounge | level 12 | strip ✅ · full new |
| card-frostbite | FROSTBITE | uncommon | frost | real ice (Ice004) | level 16 | strip ✅ · full new |
| card-inferno | INFERNO | rare | flames | black-red heat | level 42 | strip ✅ · full new |
| card-prism | PRISM | rare | prism | black glass | level 22 | strip ✅ · full new |
| card-marquee | THE MARQUEE | epic | marquee | red velvet | THE HOST | strip ✅ · full new |
| card-glitter | GLITTER BOMB | epic | glitter | pink glitter (Silver_Glitter_6) | level 8 | strip ✅ · full new |
| card-sg-ufo | I WANT TO BELIEVE | legendary | ufo + laser | the night over the harbor | a UFO sighting | strip ✅ · full new |
| card-gilded | GILDED | common | — | black lacquer, the brass fan, a double frame | everyone | strip new (full = the Gilded card) |
| card-midnight | MIDNIGHT | common | — | a scattered star field, a nebula | level 3 | new |
| card-heartbreaker | HEARTBREAKER | uncommon | hearts | pink into violet | level 4 | new |
| card-brass | BRASS DECO | common | — | engraved brass, a deco lattice | level 5 | new |
| card-emerald | EMERALD & BRASS | uncommon | sheen | green-black lacquer, a stepped crown | level 10 | new |
| card-neonglass | NEON GLASS | uncommon | tube | smoked glass | level 18 | new |
| card-chrome | SILVER CHROME | uncommon | sheen | polished chrome, a prism rim | level 20 | new |
| card-champagne | MIDNIGHT & CHAMPAGNE | uncommon | sheen | navy lacquer, Chrysler arches | level 25 | new |
The rest of the catalog (25 cards + 8 sighting cards) keeps a plain strip until built (passes/vault-1b.md "Known issues").

## THE VAULT 1C (Nov 3) — passes/vault-1c.md
### THE ONE TIER PALETTE (`js/core/rarity.js` + css/base.css `--tier-*`)
COMMON grey · UNCOMMON green · RARE blue · EPIC purple · LEGENDARY gold — the cards' tier tags, the picker, THE PROGRAM (every row its badge +
its name tinted: `programTier`), later emblems + glows. `--tier-<id>` = the light on a dark ground, `--tier-<id>-ink` = words on paper.

### THE SIGHTING CARDS (`js/fx/sg-*.js`)
Each the city's OWN art in a scene of its own: `sg-kit.js#city(name, load)` lazy-loads a city painter (legends.js's TR-3B, ghostship.js's
`ghostArt`, aurora.js's `AURORA_LOOKS`, balloons.js's `balloonArt`) — the backdrop stands alone until it's in; `backdrop()` / `skylineLayer()`
bake the sky + the harbor's skyline (its windows a separate layer — LIGHTS OUT turns them off column by column); `stage(s)` = the subject's
box (a strip: right of the plate; a full card: centred high, above the title). The jets are the city's models RE-BAKED at a hero angle:
`node scripts/bake-model.mjs "<chromium>" sr71-card` / `f22-card` (`scripts/bake/card-shots.mjs` — the city recipes' own pages; a shot's `pts`
report where a nozzle lands) → `assets/vault/sg/` (+ `sg-jets.js`: afterburners + shock diamonds, contrails, a tileable cloud deck).
**THE SCENE** (`js/vault/full.js#upgradeScene`): the reveal's pair + the album's no-photo tile show the full card's art without its words once
`full-<card>` is APPROVED. **A NEW LEGENDARY'S CARD**: its `sg-<id>.js` (from the city's painter), its LOOK (`mat: 'sg-<id>'` + a `--sg` light in
vault.css), its two lab rows + names (api/_lib/lab-text.js).

### THE HELD-BACK CARDS + the new effects
`scan` (CAMO) · `spot` (VELVET ROOM) · `rays` (GOLD FOIL) · `embers` (THE 30-NIGHT FLAME, CENTURY's 2nd) · `twinkle` (MARBLE & GOLD, SAPPHIRE's +
PRISM LEGEND's 2nd) · `confetti` · `circuit` · `holo` (PRISM LEGEND) · `bulbs` (THE MARQUEE · GOLD BULBS — bulbs + searchlights) · `penthouse`
(lights + traffic) · `veil` (AURORA — the city's strands under glass) · `neoncamo` (an edge map of the material's own texture, mapped as
the CSS covers it) · `witness` (the star chart) · `blaze` (WILDFIRE, ETERNAL FLAME). **`combo(id, tier, [fx, opts]…)`** (js/fx/index.js) = an
epic's two effects on ONE slot. A light / busy material's FULL card gets dark bands under its corner words (every word legible).

### THE LAUNCH SET — 1C's cards (all NEW in the lab: strip + full card each, waiting for the owner's marks)
| id | name | tier | effect | material | earned |
| --- | --- | --- | --- | --- | --- |
| card-sg-tr3b | LIGHTS OUT | legendary | sgTr3b | the city going dark | a TR-3B sighting |
| card-sg-blackbird | SKY KING | legendary | sgBlackbird | dusk over the cloud sea | a Blackbird sighting |
| card-sg-f22 | AFTERBURNER | legendary | sgF22 | a hard blue day over the deck | an F-22 sighting |
| card-sg-ghostship | THE FLYING DUTCHMAN | legendary | sgGhost | Halloween night, the moon | a ghost-ship sighting |
| card-sg-aurora | SKY DANCER | legendary | sgAurora | the harbor under the aurora | an aurora sighting |
| card-sg-fireball | MAKE A WISH | legendary | sgFireball | the night + the Milky Way | a fireball sighting |
| card-sg-skull | HOT AIR, COLD BLOOD | legendary | sgSkull | a cold night over the roofs | a skull-balloon sighting |
| card-sg-btc | FIX THE MONEY, FIX THE WORLD | legendary | sgBtc | the festival at sunset | a ₿ balloon sighting |
| card-zebra | ZEBRA | uncommon | sheen (pink) | zebra hide | FULL HOUSE |
| card-camo | CAMO | uncommon | scan | ERDL camo | THE REGULAR |
| card-velvet | VELVET ROOM | rare | spot | oxblood velvet | level 32 |
| card-aurora | AURORA | rare | veil | glass | level 35 |
| card-rosegold | ONYX & ROSE GOLD | rare | sheen (rose) | onyx + lattice | level 40 |
| card-gold | GOLD FOIL | rare | rays | hammered foil | level 44 |
| card-flame30 | THE 30-NIGHT FLAME | rare | embers | charcoal | a 30-night streak |
| card-marble | MARBLE & GOLD | rare | twinkle | marble + gold veins | MADE MAN |
| card-neoncamo | NEON CAMO | rare | neoncamo | night camo | PARTY ANIMAL |
| card-carbon | CARBON | rare | sheen (cyan) | carbon weave | PATIENCE PAYS |
| card-confetti | CONFETTI | rare | confetti | party violet | MANY HAPPY RETURNS |
| card-circuit | CIRCUIT | rare | circuit | PCB green | OVERCLOCKED |
| card-noir | VELVET NOIR | epic | tube + smoke | black velvet | level 58 |
| card-sapphire | SAPPHIRE & SILVER | epic | sheen + twinkle | sapphire | level 60 |
| card-legend | PRISM LEGEND | epic | holo + twinkle | black holo | level 70 |
| card-century | CENTURY | epic | flames + embers | burnished bronze | a 100-night streak |
| card-marquee-gold | THE MARQUEE · GOLD BULBS | epic | bulbs | black velvet | KINGPIN |
| card-penthouse | PENTHOUSE | epic | penthouse | the night view | PENTHOUSE SUITE |
| card-wildfire | WILDFIRE | legendary | wildfire | the burning ridge | a 200-night streak |
| card-eternal | ETERNAL FLAME | legendary | eternal | violet night | a year's streak |
| card-witness | THE WITNESS | legendary | witness | the star chart | THE WITNESS (every legend) |
**Held back** (a plain strip for owners until built): PLATINUM (level 95), THE HOUSE (level 100), FOUNDING MEMBER — passes/vault-1c.md.

## THE VAULT 2A (Nov 3) — passes/vault-2a.md
### THE 3 HELD CARDS
FOUNDING MEMBER (`card-founder`, legendary — `js/fx/opening.js`): OPENING NIGHT — the title's own NEON tubes + SPEAKEASY (the city's tube
alphabet) on the speakeasy's roof frame, lighting letter by letter (`sign-kit.js#ignite`), searchlights once it all burns, the EST. 1924 date
stone in the parapet; the member's REAL № in gold (DOM: `.vl-no` on the strip, `.vl-fc-stamp` on the full card — it carries MEMBER SINCE).
THE HOUSE (`card-house`, legendary, level 100 — `js/fx/house.js`): the speakeasy's front in full blaze (a baked Deco facade, the blade + its
chasing bulbs, NEON, a gold neon crown over the door) + gold willows raining behind the roof. PLATINUM (`card-platinum`, EPIC): brushed
platinum (`assets/vault/platinum.webp`), a CSS diamond-cut bevel, a cold sheen (`sheen` opts.gain) + the light running the bevel (`bevel.js`).

### THE EMBLEM SYSTEM — a shape + a finish (`js/vault/emblem-art.js`)
**An emblem is a box of small SVG LAYERS** (`span.ve`): the still parts in the base layer; **each moving part its own layer, an HTML `<i
class="ve-l">` holding its `<svg>`, animated on transform + opacity** (the compositor moves it — Chromium never composites an animated SVG
element, and motion on SVG children repaints the whole SVG every frame: that cost 8 legendaries + the samples 26 fps); a part moving INSIDE
the shape slides under a mask of it (`i.ve-m`). No canvas, no filters; crisp at 3×; reduced motion = the still frame.
**THE 28-PT RULE:** every shape reads at 28 pt on a lobby strip — one or two tubes / one bold silhouette + one bright accent; effects TOUCH or
SURROUND the shape (frost at the tips, embers beside it, its own lights, a glint), never fill over it.
**The finishes:** NEON (the house style — the sign's tube stack: glass → two soft glows → body → white-hot core → a hairline highlight; the
commons; TODAY'S 12 SIGN-UP SHAPES are commons on it, in the player's colour) · PRISM (a rainbow sweeping inside) · GOLD (struck gold, a shine
+ a glint) · CHROME (black chrome, a light gliding; the TR-3B's own lights) · ICE CRYSTAL (frost growing at the tips) · MOLTEN (crust, glowing
cracks, a drip, embers) · GLITCH (ghosts, the jump, slices tearing) · GALAXY (a nebula drifting inside, stars, ports).
**TUBE STYLES** (separate unlocks, worn on ANY neon emblem — `TUBE_STYLES`): TWO-TONE (a gradient: the colour into its partner) · BREATHING
(the glow layer + the body layer breathe) · A CHASING LIGHT (six runs of white-hot light flashing in turn round every tube). A special finish
keeps its own light (a tube style shows on neon only).
**NAME GLOWS** (`js/vault/glows.js` — the NAME only, never the level line; always readable): a class on the name + (moving ones) a few
aria-hidden pieces along the text (`--w` ≈ its width from its letters, so they follow fitName's size + its two lines; fitName measures
without them). EMBER (common, still) · GOLD LEAF (gold leaf + a glint) · ELECTRIC (arcs on the top edge + off the end). No filter under a
moving piece.
**THE PROMINENCE RULE = the budget** (`emblems.js#prominence` → `.is-lead / .is-even / .is-quiet`; durations × `--sp`): LEAD (the emblem
out-ranks the card) plays EVERY layer; EVEN plays its signature motion only (the secondary layers `.ve-2` rest on their still frame);
QUIET holds the still, lit frame; **a LEGENDARY card always leads** — its emblem + the name glow (`.vg-still`) hold still.

### THE SET (2A's samples — n 98–114 in THE CARD LAB, waiting for the owner's marks)
| # | id | name | finish | tier | earned |
| --- | --- | --- | --- | --- | --- |
| 98 | emb-key | THE KEY | neon | common | HOUSE WARMING |
| 99 | emb-sweetheart | SWEETHEART | neon | common | level 6 |
| 100 | emb-owl | THE OWL | neon | uncommon | NIGHT OWL |
| 101 | emb-prism | FOUR ON THE FLOOR | prism | rare | FOUR ON THE FLOOR (PRISM DROP) |
| 102 | emb-house | THE HOUSE (the crown) | gold | legendary | level 100 |
| 103 | emb-snowflake | SNOWED IN | ice crystal | epic | SNOWED IN |
| 104 | emb-torch | THE FLAME | molten | epic | a 50-night streak |
| 105 | emb-lightning | RAINMAKER | glitch | epic | RAINMAKER |
| 106 | emb-sg-tr3b | LIGHTS OUT | chrome | legendary | a TR-3B sighting |
| 107 | emb-sg-ufo | I WANT TO BELIEVE | galaxy | legendary | a UFO sighting |
| 108 | (the 12 sign-up shapes) | — | neon | common | everyone (the one you pick) |
| 109–111 | tube-twotone · tube-breath · tube-chase | TWO-TONE · BREATHING · A CHASING LIGHT | tube styles | common · uncommon · uncommon | levels 7 · 30 · 26 |
| 112–114 | glow-ember · glow-gold · glow-spark | EMBER · GOLD LEAF · ELECTRIC | name glows | common · rare · rare | FIRST ROUND · level 50 · COMEBACK KID |

### THE PICKER (`js/vault/picker.js#stylePicker`) + THE LAB
Emblems, tube styles + name glows are ROWS like the cards: each the player's OWN strip (their worn card) wearing that option, WEARING ✓, tap to
wear (the first row = none); ONE effect surface for the whole VAULT section (`progress/profile.js`). The lab: EMBLEMS + GLOWS tabs (marks as
for the cards), A FULL LOBBY's WEAR THE SAMPLES (`&wear=emb,glow`; one id on all 8: `&wear=<id>`); `vault-bench.mjs WEAR=…`.

### A NEW EMBLEM / FINISH / GLOW plugs in by
its item row (`api/_lib/catalog.js` + `lab-text.js`) → `js/vault/catalog.js#LAB` (kind emblem / tube / glow, its finish) → its art: an emblem
`EMBLEM_ART[id] = { shape, finish }` (+ its shape in `SH`); a NEW finish a `FIN` builder (the base layer still, each moving part
`C.layer('cls')`, a part moving inside the shape `C.mask(d).layer()`, secondary motion `ve-2`) + its keyframes (transform + opacity only,
× `--sp`); a glow `GLOW_ART[id]` + its `.vg-<look>` CSS → three refine passes at 28 pt on a strip first → the owner's marks.

### Measured (the mini PC, 4× CPU, the real compositor, 3×)
8 legendaries + every sample's emblem + glow 58.7–59 fps (before the layer fix: 33.5) · THE 8 SAMPLES (guests in their sign-up shapes) 60 ·
THE 8 SIGHTINGS 60 · THE NEW 21 60 · 8 still cards with every emblem LEADING 60 (0.9 ms main thread).

## THE VAULT 2B (Nov 3) — passes/vault-2b.md
| file | what |
| --- | --- |
| `js/vault/dress.js` | DRESS YOUR CARD — `dressPanel(data, o)` (the profile's ONE panel + YOUR COLLECTION) · `openDress(data, o)` (the pinned live strip, 4 tabs CARD · EMBLEM · GLOW · TUBE, tier-edged tiles, a tap wears it at once — `o.wear(slot, id)` → a refusal puts it back —, a long-press / VIEW FULL › → the full card) |
| `js/core/member.js` · `api/_lib/members.js` | MEMBER NUMBERS — `memberLabel(mn)` ('0001') · the server's back-fill + `memberNo(pid)` (the owner Nº 1, then join order, never reused) |
| `js/core/dev-cards.js` · `js/fx/dev-switch.js` · `js/fx/dev-source.js` | THE TWO DEV CARDS (ONE OF ONE · DEV — the owner's only) · THE SWITCHBOARD · THE SOURCE |
| `js/fx/speak-front.js` | THE CITY's REAL SPEAKEASY face-on for a card (the city's own wall painters + its real rooms; lazy, baked per size) — FOUNDING MEMBER's + THE HOUSE's full cards |
| `js/vault/beat-sync.js` | ON THE BEAT's clock (a party night + a song: each pulse layer's animation set onto the grid) |

### DRESS YOUR CARD — renamed CUSTOMIZE in THE VAULT 2C (the owner's approved mock — Downloads\NEON\vault\dress-your-card.png)
The profile: your strip as it is now (live), the worn pieces' names, a big **DRESS YOUR CARD** button; **YOUR COLLECTION** = what you own (cards ·
emblems (+ your own shape) · glows · tubes) — never a total of what exists. The dress screen: the strip PINNED (its own surface — it leads),
"THE LOBBY SEES THIS" · **VIEW FULL ›**, the worn names, 4 tabs; tiles 3 across, each edged in its tier colour (`--tier-*`), the worn one ticked,
the DEV cards first then the rarest; the EMBLEM / GLOW / TUBE tabs start with YOUR SHAPE / NO GLOW / PLAIN TUBE; the TUBE tab says so when a
special finish is worn (tube styles light neon). Taps = pointerdown + pointerup (iOS); a hold (450 ms, or the browser's own long-press) → the
full card; the hold's lift never clicks what it opened. The profile preview: `progress-preview.html?view=profile&dress=1&tab=emblem&dev=1`.

### THE TWO DEV CARDS
| n | id | name | tier | effect | earned | lab |
| --- | --- | --- | --- | --- | --- | --- |
| — | card-dev-switchboard | THE SWITCHBOARD | ONE OF ONE · DEV | devSwitch | the owner's (ADMIN_PIDS) — never earnable | 116 strip · 118 full: new |
| — | card-dev-source | THE SOURCE | ONE OF ONE · DEV | devSource | the owner's (ADMIN_PIDS) — never earnable | 117 strip · 119 full: new |
Legendary in every rule (the prominence rule, the laser — `rgb2`: gold → red · green → magenta), a tier above in LOOK: the tag ONE OF ONE · DEV
(ONE OF ONE on the strip), THE DEVELOPER · № 0001 on the plate (THE DEV on the strip). Their art shows on HIS card without an APPROVE (he is the
lab — approved.js); they lead the lab.

### THE REST OF THE SET (all NEW in the lab, n 115–159 — waiting for the owner's marks; only APPROVED art ships)
| id | name | finish / kind | tier | earned |
| --- | --- | --- | --- | --- |
| emb-crown | THE CROWN | neon (+ gems) | rare | level 55 |
| emb-cocktail | LAST CALL | neon | common | LAST CALL |
| emb-diamond | DIAMOND | neon | common | level 13 |
| emb-glasses | THE CREW | neon (+ a clink) | uncommon | THE CREW |
| emb-sunrise | EARLY BIRD | neon (+ rays) | uncommon | EARLY BIRD |
| emb-bullseye | DEAD ON | neon (+ a hit) | uncommon | DEAD ON |
| emb-crescent | CRESCENT | neon (+ a star) | uncommon | level 37 |
| emb-butterfly | BUTTERFLY | neon (wings flap) | uncommon | level 9 |
| emb-peephole | KNOCK KNOCK | neon (+ the peephole) | rare | KNOCK KNOCK |
| emb-stars | THE TRIPLE | neon (+ the light hops) | rare | THE TRIPLE |
| emb-wings | WINGS | metal · silver | epic | FREQUENT FLYER |
| emb-bitcoin | HODL | coin | epic | HODL |
| emb-sunburst | SUNBURST | metal · gold | epic | level 75 |
| emb-ace | THE ACE | metal · obsidian | legendary | level 90 |
| emb-sg-blackbird | SKY KING | metal · black (+ afterburners) | legendary | a Blackbird sighting |
| emb-sg-f22 | AFTERBURNER | metal · grey (+ flames) | legendary | an F-22 sighting |
| emb-sg-ghostship | THE FLYING DUTCHMAN | spectral | legendary | a ghost-ship sighting |
| emb-sg-aurora | SKY DANCER | aurora | legendary | an aurora sighting |
| emb-sg-fireball | MAKE A WISH | comet | legendary | a fireball sighting |
| emb-sg-skull | HOT AIR, COLD BLOOD | balloon · bone | legendary | a skull-balloon sighting |
| emb-sg-btc | FIX THE MONEY, FIX THE WORLD | balloon · ₿ | legendary | a ₿ balloon sighting |
| emb-hw | THE LANTERN | neon (+ the candle, a bat) | epic | Halloween (a counted match on its days) |
| emb-tg | HARVEST | autumn | epic | Thanksgiving |
| emb-xmas | DECK THE HALLS | neon (+ bulbs chasing) | epic | Christmas |
| emb-nye | AULD LANG SYNE | neon (+ bubbles, a burst) | epic | New Year's |
| tube-gold | GOLD TUBE | tube style | rare | level 47 |
| tube-flicker | OLD SIGN | tube style | rare | level 65 |
| tube-ember | SLOW BURN | tube style | uncommon | a 14-night streak |
| tube-burnt | BURNT OUT | tube style | rare | level 53 |
| tube-beat | ON THE BEAT | tube style (party grid) | epic | level 80 |
| glow-afterglow | AFTERGLOW | glow · still | common | a 7-night streak |
| glow-ice | ICE | glow · still | common | level 15 |
| glow-neon | NEON | glow | uncommon | level 28 |
| glow-candle | CANDLELIGHT | glow | uncommon | DAILY BREAD |
| glow-frost | FROST | glow | uncommon | level 23 |
| glow-fire | FIRE | glow | rare | level 38 |
| glow-starlight | STARLIGHT | glow | rare | STARGAZER |
| glow-tinsel | TINSEL | glow | rare | SEASON'S GREETINGS |
| glow-champagne | CHAMPAGNE | glow | rare | level 85 |
| glow-prism | PRISM | glow | epic | level 70 |
| glow-glitch | GLITCH | glow | epic | level 63 |

**The new finishes** (`FIN` in emblem-art.js, each receiving its art row): METAL (a palette — silver · gold · black · grey · obsidian —, a struck
face, a dark edge + a bright bevel, engraved lines, a shine gliding, a glint; its shape's own accents: afterburners, rays, feather tips, the
ace's running light) · COIN · SPECTRAL · AURORA · COMET · BALLOON · AUTUMN. **A neon shape may carry its own accents** (`SH[x] = { tubes, fx(C),
group }` — `group` = layers moved as ONE HTML layer: the butterfly's wings). **Name glows**: a moving copy of the name = `data-t` → `::before /
::after` (opacity / transform only; off on a two-line name, a legendary card, reduced motion). **Tube styles**: GOLD TUBE · OLD SIGN · SLOW BURN ·
BURNT OUT · ON THE BEAT join TWO-TONE · BREATHING · A CHASING LIGHT.

### Measured (the mini PC, 4× CPU, the real compositor, 3×)
8 THE SOURCE strips 60 fps (3.4 ms busy) · 8 THE SWITCHBOARD 60 (4.0) · 8 still cards wearing the busiest 2B mix (every emblem leading, every
moving glow) 60 · 8 legendaries + the same 60 · THE 8 SAMPLES ~56 with the 2A wear and the 2B wear alike (2B adds nothing measurable).

## THE VAULT 2C (Nov 3) — THE POLISH — passes/vault-2c.md
| file | what |
| --- | --- |
| `js/vault/gems.js` | THE TIER GEM (`gemEl(tier, { dev })`) — the strip's tier mark (no words); THE DEV GEM |
| `js/fx/fire.js` | REAL FIRE — a baked noise flipbook (`fireSheet`) stamped as whole tiles (`drawFire`) — INFERNO + CENTURY |
| `js/progress/trophies.js` | ACHIEVEMENTS AS TROPHIES (the profile) |
| `404.html` | THE WRONG DOOR (docs/title.md) |

### THE LAB 2.0 (`js/vault/lab-views.js` — the owner: "getting cluttered")
Reached from the ☰ menu (**THE LAB** — admins only: the same server `whoami` yes as the ADMIN row, `screens/harbor/remote.js`; nobody else
gets the row) or `/lab`. A sticky **top bar**: `‹ THE CITY` (→ `/`) · **THE LAB** (a tap = back to the top) · **"N NEED YOU"** (ALL CAUGHT UP at 0).
**4 sections** (CARDS · EMBLEMS · GLOWS + TUBES · LOBBY TEST, each with its count under the filter) + **5 filters** (NEEDS YOU — the default:
never marked + CHANGED · CHANGED · FIX · APPROVED · ALL, each with its count; empty → "All caught up." + where the rest is). **ONE ROW PER ITEM**:
its tier gem, its number + name, NEW / its state, the id; the slim strip — **FULL CARD ›** flips it to the full card IN PLACE (the face keeps
its own marks: `full-<card>`; the toggle says when the other face needs him); the **CHANGED** box; what it does; APPROVE · FIX · CUT. A row
stays put after a mark until the filter changes (nothing jumps away under the finger). **LOBBY TEST** = A FULL LOBBY + a SETTINGS ·
DIAGNOSTICS sheet (STILL, the tiers, the diagnostics row, the WEAR mixes) + the fps readout (only there).
**VERSIONS + CHANGED**: `js/vault/catalog.js#LAB_V` holds each item's version (1 unless bumped); `api/_lib/lab-text.js#LAB_CHANGES` the dated
"what changed" line per version (server-side with the names — the lab gets them with the marks: `labMarks → { marks, text, changes }`). A
mark stores the version it was made at (the server stamps `v` — `cleanMark`); `labStatus(id, mark)` = new · changed · approve · fix · cut. **A
pass that edits an item's art or words bumps its LAB_V + writes its line** — it drops back into NEEDS YOU beside his old mark. (An APPROVE still
ships the newer art: CHANGED asks for a re-look, it never pulls approved art.) **NEW** = a lab number above the highest this device has seen
(`localStorage vl:seen`; a first visit marks nothing new). The export (`scripts/lab-export.mjs`) adds each item's version + CHANGED.
**THE LAB FEEDS EVERY PASS (the owner, Nov 15 — CITY E):** EVERY pass (not only a VAULT pass) starts with
`node scripts/lab-export.mjs https://www.neonspeakeasy.com` (a GET of the marks — nothing written to the live site) → `docs/vault-lab-marks.md`
committed with the pass; every OPEN FIX mark (`| FIX |` with a version equal to the item's current one) is built to its note as a group of
that pass — the art / words changed, `LAB_V` bumped, its dated `LAB_CHANGES` line, the stills rebaked (`build-card-stills.mjs`) + THE STRIP MATCH;
the item then shows under CHANGED until the owner re-marks it. A FIX the prompt names as a stray tap is left alone (said in the summary); a CUT
is listed in the summary, never deleted by the pass. A FIX whose note renames the item changes the name in `api/_lib/lab-text.js` (server-only
— ITEM NAMES ONLY TO OWNERS), never the id.
CITY E built the first two: **MOSTARAC** (#206/#199, was ZA DOMOVINU — the chequered flag → the Stari Most, `scripts/build-card-pass-art.py#stari_most`,
`ONLY=zadomovinu,zadomovinu-strip`; its own strip `zadomovinu-strip.webp`) + **THE HORSESHOE** (#208 — a U: `emblem-art.js#SHOE`). **THE TEXT GLASS HUGS
ITS WORDS (CITY E):** a full card's rank line and its MEMBER rows (`.vl-fc-rows`) each wear their own glass, trimmed to their words — never one panel
over the space beside a short rank (vault.css THE CARD TEXT STANDARD; `full.js`). `fullcard-preview.html &emb=<emblem>` shows an emblem on a card.
Preview: `vault-preview.html?marks=old` (every item approved at v1 + INFERNO's FIX — what he meets after this pass) · `&marks=done` (all caught
up) · `&filter=` · `&face=full` · `&fd=1` (every sample member a FOUNDER).

### THE TIER GEM + THE DEV GEM (`js/vault/gems.js`, css `.vl-gem*`; the owner's approved mock tier-gem.png)
The strip's tier pill → a small gem in the bottom-right corner, no words (the full card + CUSTOMIZE still spell the tier): COMMON a smooth grey
stone · UNCOMMON a small green emerald cut · RARE a blue faceted brilliant · EPIC purple + a sparkle popping · LEGENDARY a bigger gold brilliant
+ a glint crossing + a tiny star. **THE DEV GEM** (the dev cards' strips — "very bright, vivid, pulsing, dancing"): 27 pt, three prismatic
facet sets cross-fading (the facets cycle the spectrum), a rainbow light sweeping across inside the gem (a CSS mask of it), a slow bright pulse,
four sparkles popping in turn, a soft rainbow halo turning — it plays even on a legendary-led strip (THE PROMINENCE RULE's one exception). Built
like the emblems: small SVG layers, each moving part its own HTML layer, transform + opacity only; reduced motion = the still frame (the dev gem
bright, its sparkles lit). FOUNDING MEMBER's № → gold letters in the top corner (no pill).

### "1 OF 1" (was "1 OF 1 · DEV") + FOUNDER + THE BADGE SLOT
**LOBBY 2.0 B (the owner, Nov 4 7:12 am): the pill reads just "1 OF 1"** — "· DEV" cut off FOUNDER on THE SWITCHBOARD; and THE TOP LINE NEVER CLIPS
(`vault/full.js#fitTop`: NEON SPEAKEASY · FOUNDER / · № n + the pill side by side — the letter-spacing tightens first, then the size; checked on all 50
full cards at 390 / 402 / 430 + a 72 % viewer). Both dev full cards v3.
The dev cards' tag (`core/dev-cards.js#ONE_OF_ONE`) reads **1 OF 1 · DEV** (the owner's ADD-ON, 7:16 pm — it replaced "#1 OF #1"), BOLD (the
display face at 900), on the FULL CARD + in CUSTOMIZE only — the strip has the dev gem. **FOUNDER** is the badge's word everywhere (the full
card's pill, the Gilded card's pill); the CARD keeps its name FOUNDING MEMBER. **`js/vault/full.js#BADGE`** — each card's SLOT (`pill` under the
top line · `top` IN the top line: "NEON SPEAKEASY · FOUNDER" — the dev cards, their № dropped there (it's under the name) · `stamp` — FOUNDING
MEMBER's own gold stamp) + its MOVING PARTS as fractions of the card (the VU meter + lamps, ON AIR, the jacks; the typed line + the sign; the
sign + the boxer's window; the building; the UFO). Ambient motion that fills a card (confetti, sparkles, flames, a firework's trails) is the
card's ground, not a part. The harbor `vault` group proves no badge box overlaps a part at 390 / 402 / 430.

### NO CARD-GAME ROOM + THE SHADOWBOXER (`js/fx/speak-front.js#drawBoxer`)
The speakeasy bake never paints the retired card game (`o.live` — the back room, default `['back']`); FOUNDING MEMBER's + THE HOUSE's full cards
draw **THE SHADOWBOXER** live in that pane — the city's own painter (`screens/harbor/boxer.js#boxerRoom` + `core/harbor-boxer.js#boxerPreview`,
his first round looped over 160 s), through the card's painter in the front's wall units, clipped to the glass. Reduced motion: a still pose.

### REAL FIRE (`js/fx/fire.js` — the owner's FIX on INFERNO; CENTURY shares it)
The 1A teardrops → a baked FLIPBOOK of a real fire field: 12 frames of a 192 × 144 band (domain-warped value noise, periodic across + looped in
time, through a blackbody ramp), baked once per page (~a few tens of ms) into one atlas sprite; a frame draws only whole tiles of it (never
sliced: a tile stretched to different heights side by side tears the field) — three layers crossing (tall + slow behind, quicker in front), a
dark wash under the name plate, the ember bed, the sparks, the breathing edge.

### CUSTOMIZE + ONE EMBLEM SYSTEM (`js/vault/dress.js`, `core/items.js#SIGN_EMBLEMS`)
DRESS YOUR CARD is **CUSTOMIZE** (the profile's **CUSTOMIZE YOUR CARD**; the screen's title CUSTOMIZE). The 12 sign-up shapes are COMMON emblems
`emb-sign-<shape>` ("NEON BOLT" … — public: every member owns them, so their names ship with the site) — STARTER (owned from the first second;
the rows back-fill into `pstats/{pid}/it` on 'me' once stats exist — a sign-up writes no stats: a first match must still look like one); they sit in CUSTOMIZE's EMBLEM tab with the earned ones (no "YOUR SHAPE" tile). Wearing one = the profile's shape
(`profiles/{pid}/a`, + the device's own identity) and takes a worn earned emblem off (`es`). Sign-up still picks a starter; afterwards the
emblem / card / glow / tube change ONLY in CUSTOMIZE; EDIT PROFILE = the name + the colour (`screens/setup.js#pickShape`). GLOW tiles: the name
pinned to its tile (Safari sized the grid item to its text, so the fit never saw the overflow) — shrinks, then two lines.

### THE PROFILE (docs/profiles.md "THE PROFILE's ORDER") + ACHIEVEMENTS AS TROPHIES (docs/progression.md)

## LOBBY 2.0 A (Nov 3) — CENTURY's sunburst, THE STEPPED PLATE, FOUNDER's glint, EQUIP — passes/lobby-2a.md
- **CENTURY** (epic, v3 — `js/fx/deco.js`, `fx/index.js#century`): NO FLAMES (the owner: too close to INFERNO) — burnished BRONZE foil + an ART
  DECO SUNBURST pressed into it — its heart MIDDLE-RIGHT on the strip since SHELL 2.0 B2 (the hero-spot rule; was behind the name plate) (broad + slender rays, stepped arcs, a sun disc — baked once, one drawImage a frame),
  a slow LIGHT SWEEP across the metal, golden embers (embers, no bed). **THE MOTIF RULE**: no two cards share a main motif on the strip — the
  flames are INFERNO's alone (tests/lobby-2a.test.mjs); GOLD FOIL's gold rays (lit in turn at the strip's right foot) are the nearest cousin.
- **THE STEPPED PLATE** (`strip.js#stepPlate`): the name row full length, the level row past "LV n" by 12 pt then a rounded inner step; the
  card's own glass clipped (`clip-path: path()`) + an SVG edge line in the plate's own inset colour; ONE ResizeObserver for every plate (never a
  frame loop); a step < 30 pt → the plate as it was; `.vl-lv` is `align-self: flex-start` (measured by its text).
- **FOUNDER**: 900 weight, a touch bigger, a glint every ~5 s (`.vl-fc-fd::after`, `.pg-card-fd::after` — transform + opacity).
- **EQUIP, NOT WEAR**: TAP TO EQUIP · EQUIPPED ✓ · "tap a reward to equip it" (labels, ARIA, the lab's EQUIP THE SAMPLES, the CSS badge).
- The guest list (`screens/room-guests.js`) is the strips' new home in the room: the calm cut, approved art only, THE JOIN ENTRANCE (a new strip at
  its full animation for 3.2 s, then calm).

## THE PLATE COVERS ITS WIDEST LINE (LOBBY FIXES, Nov 4)
The full card's plate takes its second line's real width (the level, or THE DEVELOPER · № 0001) + the emblem + its paddings as a floor —
`full.js#coverWidest` (one ResizeObserver; a min-width beats the plate's 70 % cap). The strips' stepped plate already reached past its lower row.
Checked by `tests/integration/plate-preview.html` (every full card + strip, no Firebase) in the harbor's `platefit` group (390 / 402 / 430). Both
dev full cards v4 (CHANGED in THE LAB).

## THE COVER — A FULL CARD HOLDS EVERYTHING BEHIND IT (THE SPEED PASS B, Nov 4 — the owner's 8:05 pm lag)
`vault/full.js#openFullCard` (CUSTOMIZE's VIEW FULL, GUESTS, a player tap, the profile — every full card on top) covers what's behind it:
`fx/renderer.js#fxCover(keep)` HOLDS every fx surface outside the card (not drawn, not cleared — the frame it showed; its clock stopped and
resumed from that frame on CLOSE; covers count), `body.vl-covered` pauses every CSS animation outside `.vl-full` (css/vault.css), the city's
frames are held (`vl-cover` → scene.js), the backdrop 92 % near-black, never a backdrop-filter. Measured (4× CPU, 402 @3, SKY KING over
CUSTOMIZE): 33.3 ms a frame (206 of 240 slow) → 16.7 ms (0 slow) — the same as the card alone. `fxBehind()` = slots drawn behind (tests).
A NEW pop-up that shows a full card goes through `openFullCard` (or calls `fxCover` itself).

## A FONT THAT ARRIVES LATE (THE SPEED PASS, Nov 4)
`ui/fit.js#fitName` + `full.js#fitTop` fitted on `document.fonts.ready` + a box resize only — a name whose face started loading AFTER `ready`
resolved kept the fallback face's fit and overflowed once the real face landed (LOBBY FIXES' cloud red: 2 of 42 glowing names). Every fitted
element now re-fits once more on the FontFaceSet's `loadingdone` (`fit.js#onFontsLoaded` — one listener; an element shown then removed drops
out). Proof: the vault group's "A FONT THAT ARRIVES LATE" (a fitted name whose face grows wider + `loadingdone` → it fits again).

## THE GEMS ON THE FULL CARD (SHELL 2.0 A, Nov 5 — docs/harbor/passes/shell-a.md; refs/shell/tier-gem-cards.png + oneofone-corner.png)
The full card's tier pill is gone: `full.js#tierBadge` puts the SAME tier gem the strips wear (`gems.js#gemEl`, 28 pt + its glow) in the card's
TOP-RIGHT corner, on the top line beside NEON SPEAKEASY (`fitTop` measures it). The tier's NAME shows only where cards are picked (CUSTOMIZE's
grid, THE LAB) + in the card's screen-reader label. **THE 1-OF-1 BADGE** (the dev cards; the gift cards when they come): the animated rainbow
DEV GEM (32 pt) with "1 OF 1" to its LEFT in the gem's own light (`.vl-fc-1of1` — a spectrum on the letters + a dark edge under them, so it reads
on gold), inset so its halo clears the rounded corner; the strips keep the rainbow gem alone (calm). A new card needs nothing: its tier picks
its gem. **The results rows** wear the strips too (`ui/strip-board.js` — one shared surface a list, calm) — THE PROMINENCE RULE + the cover's
budget apply as in the guest list.

## THE HERO-SPOT RULE (SHELL 2.0 B2 — the audit; docs/harbor/passes/shell-b2.md)
Every slim strip's MAIN FEATURE sits middle → middle-right — its centre right of a 10-letter name's plate on every phone (≥ 0.60 across; LOEWFIZZLE's
name row ends at 0.58 at 390), the whole feature clear of the plate's level row + the tier gem; the plate NEVER over a card's art element.
`js/vault/hero.js#HERO` declares each focal card's box (the effect's own layout numbers; the gift cards' from their spec's `hero`), `heroMisses()`
the pure half, harbor `platefit` the live plate at 390 / 402 / 430. A NEW card with a focal element = its row. B2 moved: CAMO's reticle, CENTURY's
sun, the TR-3B, the prism, EMERALD's crown, the UFO, the marquee's arrow, THE SOURCE's NEON, THE SWITCHBOARD's jacks + its full card's ON AIR (up
in the band under the top line) — each with its CHANGED line.

**THE EXCEPTION** (the owner, Nov 5 4:54 pm): THE SWITCHBOARD's ON AIR sign sits under the gem's corner and he LIKES it — DON'T MOVE IT (its box is
the card's second one in `HERO`: checked only clear of the gem).

## THE CARD LAYOUT RULE — "show the most of the card" (CARD FIXES, Nov 5 evening — docs/harbor/passes/card-fixes.md)
- **THE PLATE HUGS ITS TEXT** (strip + full card): never a fixed wide box — its width is its longest row + padding (on a GIFT full card a little
  tighter: a smaller emblem, less air). **THE STEP** on both plates (`vault/strip.js#stepPlate` — one function), and **THE REVERSE STEP**: when
  the SECOND row is the longer (the dev line, LV n · HOST, a short name) the NAME row steps in — the upside-down L, the same thin edge line + a
  rounded corner (the owner's mock: reverse-step-mock.png); a long name keeps the normal step. The plate says which: `data-step` n / r (+ x2, y1).
- **EACH CARD's HERO BOX**: a gift card's `heroFull` (else `hero`) in `js/fx/gift-specs.js`; any other full card may declare one in
  `vault/layout.js#FULL_HERO`. **THE PLATE PLACEMENT** (`vault/layout.js`, ONE ResizeObserver + a re-lay once the step is measured): the plate's
  max-width ends before the hero (the name fits smaller first), then it keeps its own place (mid-left) unless that touches the hero (its real
  stepped shape) or a top / foot piece → the nearest clear spot (lower / upper-left). A GIFT strip's plate ends before its face (`strip.js#heroRoom`).
- **NOTHING OVERLAPS** on a full card: the top line, the tier gem / 1 OF 1 badge, the FOUNDER pill (a clear gap under the top line — and NONE on a
  GIFT card), the plate, MEMBER SINCE, the card's name. The top line SHORTENS to "№ 0001" before it would reach the badge (`full.js#fitTop`).
- **The dev line** reads **DEV · № 0001** on the strip. **The full card's plate = the NAME + LV n only** (the owner, 6:04 pm): THE RANK is its own
  gold line above MEMBER SINCE (`.vl-fc-rank`; the dev cards DEV · <RANK>, their № back on the top line); the full plate steps only for a longer
  second row. A gift card may carry its OWN strip picture (`stripArt` in gift-specs.js — BRUH's). Proof: harbor `cardfit` (every card × 390 / 402 /
  430 × founder or not × short / long names: nothing overlapping, the plate off the hero, LV n only, the rank line + the printed name) + `platefit`.

## THE GIFT TIER + THE GIFT TOOL (SHELL 2.0 B2 — the owner, Nov 4 3:52 pm – Nov 5 12:58 pm)
- **1-OF-1 cards like the dev cards** (`js/core/gift-cards.js`): the rainbow DEV GEM on the strip, the 1-OF-1 badge on the full card, legendary
  in every rule (the prominence rule, the laser) — and their art + motion play even on a legendary-led strip (the prominence rule's exception).
  `core/dev-cards.js#isOneOfOne` = a dev card or a gift card (the gem, the badge, CUSTOMIZE's order); only the dev cards carry DEV · Nº (CARD FIXES).
  Never earnable, in no reward table; their art always shows to their one owner (`approved.js` — he gives one only once he's picked it).
- **THE 11** (names on the server only — api/_lib/catalog.js): the nephew's five, Cambria's two, Liam's three — all GIFTABLE — + the owner's own
  card (OWNER_GIFTS: granted by the server to ADMIN_PIDS on `/api/profile 'me'` (audited `giftOwner`), never listed in GIFTS, refused to anyone else).
- **THE ART** = the material: `assets/vault/gift/<art>.webp` (1280 × 800 — `scripts/build-gift-art.mjs` composes the seven from art/gifts/src/
  (copies of the owner's Downloads\NEON\gifts — never the originals): the subject right, the left dark for the plate, flat Grok backgrounds keyed
  out + despilled; the four ADD-ON pictures arrive laid out and are only converted). The strip shows the art's middle band at the spec's crop
  (`gift-specs.js` `strip` = the CSS's `background-position` %, checked equal); the full card's plate sits lower (47 %) to keep the face clear.
- **THE MOTION** = ONE engine, `js/fx/gift.js` (on the shared surface + the GL painter — never a canvas per card), drawing each card's LAYERS from
  `js/fx/gift-specs.js` in ART pixels mapped exactly like the CSS crop: motes (dust, embers, snow, sparks), breathing / buzzing / flickering lights,
  sweeps (gleams, glints, a star flare), rays, CRT scanlines, a synthwave grid, baked words (HIT HARD., PRESS START — a sprite, never GL text),
  flash-bulb pops, a REGION of the art moved (the ball spins, the ransom letters jitter), a sprite that moves (the polaroid), a pulsing heart,
  palms, heat haze, paint drips, swaying beams, smoke, aurora, frost, breath, speed streaks, the neon edge, a copier's light bar. The full card the
  whole show, a strip the calmer cut (fewer motes, softer, no full-only layers); reduced motion = the still frame. 60 fps: 8 gift strips at 4× CPU
  on the GPU path 63 fps · 0 slow; the three busiest full shows alone the same bar (harbor `vault`).
- **THE GIFT TOOL** (`/admin → GIFTS`, `api/_lib/gifts.js`): pick a card, type a NAME TAG, GIVE (the second tap confirms) — owner-only (the admin
  gate), `gifts/{card}` taken in a TRANSACTION first (ONE PROFILE EVER: a second give refused, 409 `taken`), then the card into their items,
  EQUIPPED (`profiles/{pid}/cd`), a reveal waiting (`ppriv/{pid}/gift`); audited `giftGive`. **THE REVEAL** (`js/profile/gift-reveal.js`): a light
  `giftCheck` 6 s after the title is up → "A GIFT FROM THE HOUSE · ONE OF ONE · IT'S YOURS" (CARD FIXES: solid — ONE OF ONE white, IT'S YOURS gold) over the full card FLIPPING IN (the stage — card +
  canvas — turns; transform + opacity; reduced motion: it appears) → IT'S YOURS = `giftSeen` (once). Never over a match.
- **THE LAB → GIFTS**: the 11 (strip + FULL CARD ›) with **PREVIEW ON MY CARD ›** — the reveal as the owner's own card, nothing granted. The
  LOBBY TEST has THE GIFTS mix. Proof: tests/shell-b2.test.mjs + server.test.mjs "THE GIFT TOOL" + rules.test.mjs (gifts/ nobody's).
- **THE 1 OF 1** (B2): back to the RAINBOW GRADIENT (the owner: "the fancy gradient colour, just more VISIBLE"): bright stops only, a touch bigger, a
  dark drop-shadow edge (a text-shadow would paint over a clipped gradient), the darker backing pill, a 10 pt gap after FOUNDER (6 in the 72 %
  viewer) — every letter ≥ 6 : 1 over the backing laid on white (8.9–12.2 measured; harbor `roomfix`).

## OVERCLOCK CARDS — REDLINE + PHOTO FINISH (Nov 5 night — docs/harbor/passes/overclock-cards.md)
OVERCLOCK's two player cards, made by the city chat from Grok's art (the owner's approved mock: Downloads\NEON\gifts\overclock\overclock-cards-mock.png).
NORMAL unlockable cards (not 1-of-1): the server's achievements `redline` / `photo-finish` grant them from the room's own record (docs/progression.md).
- **THE ART = the material** (`assets/vault/oc/<art>.webp`, 1280 × 720 — `scripts/build-oc-cards.mjs` from copies in `art/oc-cards/src/`): Grok's masters
  converted; the FX plates (light on PURE black) turned into **light with alpha** (alpha = the brightest channel, the colour divided out) so they draw
  `'lighter'` over the art with no black box; cropped to their light + halved. Baked once: REDLINE's heat (Grok's S-curve → its right crescent fitted —
  a circle at 863, 295, r 154 — scaled onto the dial, MASKED to the red zone's ring sector) + its chrome CAP cut out as a feathered disc (the needle
  pivots under it). The crop: `js/fx/oc-specs.js` (`strip` = the CSS's background-position — checked equal; `ocMap` = the CSS cover exactly —
  NOT `gift.js#artMap`, which keeps the gift art's 800-px height in its drawn height).
- **THE MOTION** = `js/fx/oc-cards.js` (ONE file, the shared surface + the GL painter): **REDLINE** (legendary) — THE NEEDLE (a baked tapered blade:
  white-hot core, orange-red glow) sweeps up from rest (7:30) when the card appears (the slot's own clock), SLAMS past the peg, bounces back into the
  red (≈ 3:30) + SHAKES — a hard stepped judder settling into a fine tremble that never stops, a rev every 6.4 s (`needleAt` — pure, tested); THE HEAT
  pulses with the shake; THE SPARKS (two staggered copies) pour off the tip up + right; THE BORDER LASER in molten orange. **PHOTO FINISH** (rare —
  its GLOWING EDGES in electric blue, `--ge`) — THE LASER: a red line on the finish line + a point scanning top → bottom + back (2.8 s a pass); as it
  passes between the noses THE FLASH pops (~250 ms) + THE SPARKS crackle; the light trails' SHEEN slides back. Reduced motion = the mock's frame.
- **THE HERO BOXES**: REDLINE's strip = the cap + the pegged needle (its tip clear of the gem's corner); its full card = the cap + the needle's sweep +
  the red zone (the plate may cover the dial's cold left rim, as in the mock). PHOTO FINISH = the noses on the line (strip) / the cars' fronts + the line (full).
- **REDLINE's strip gem** sat on the gauge's hot red edge → a dark disc behind it (`.vl-s-oc-redline > .vl-gem::before`), its gold light kept small.
- **A STILL FRAME WAITS FOR ITS IMAGES** (found here): `sg-kit.js#image` calls `renderer.js#fxAssetIn()` when a picture lands — a reduced-motion
  frame drawn before it came is drawn again (REDLINE's still frame had no needle; the gift cards' still frames had the same gap).
- THE LAB: `card-redline` · `card-photofinish` (n 182 · 183) + their full cards (184 · 185), with their motion lines; the credit "Card art created with Grok".
- **THE AFTER-MATCH TILES** (the owner's ADD-ON): the end-of-round moment's achievement + unlock rows show the REAL item (`progress/moment.js#itemSwatch`) —
  one square tile: the vault's own emblem, a glow on your name, your shape in a tube style, the flame; a card = a mini of its real art (approved art
  only — else its palette) in a card-shaped tile.

## THE CARD TEXT STANDARD (Nov 6 — docs/harbor/passes/buzzed-lightyear.md; css/vault.css "THE CARD TEXT STANDARD")
ONE rule for EVERY full card (normal, gift, dev, legendary — the owner, Nov 6 8:42 am: the top line + the printed name "really hard to see and
read" on busy art). The three text spots — the top line (NEON SPEAKEASY · № …), the bottom-left block (the rank, MEMBER SINCE, the date), the
printed card name — get (1) a MINIMUM SIZE: the top line 10.5 px (fitTop never under 10 — the "№ n" short form first), the name 13 px / 3.6cqi
at 800, the block's small lines 10 px; (2) a SOFT GLASS WASH behind each — a ::before with a feathered box-shadow spread (never a hard box, no
backdrop filter over the moving art, nothing the layout measures), dark (`--vl-tw` / `--vl-ta` on `.vl-fc`), LIGHT on the light materials
(brushed, chrome, brass, platinum, the shiba's scrapbook page) which keep their dark ink; (3) a dark edge on the letters (a light rim on the light
materials); more gap under the rank (1.6 em). BRUH's big gold name keeps its size + gets the wash; ON AIR unchanged. A NEW card gets it for free
— never a card's own text treatment unless the owner approves it (BRUH). Proof: harbor `cardfit` (every full card at 390 / 402 / 430).

## BUZZED LIGHTYEAR — THE GIFT CARD TAKEN APART (Nov 6 — docs/harbor/passes/buzzed-lightyear.md)
`card-gift-buzzed` (the 12th gift, the 11th giftable): a flat pop-art picture whose SPIRAL TURNS BEHIND HIM — `scripts/build-buzzed-art.py`
splits it (the spiral FITTED to the art as a formula, him + the HIC! cut out, the light as a black + alpha map, the halftone lattice) and the
engine draws it back in five new layer kinds (js/fx/gift.js): `spiral` (redrawn from the formula, turning), `dots` (the halftone + a shimmer
wave), `cutout` (a baked RGBA piece in place — the light, him), `orbit` (stars round a ring: the far half before him, the near half after),
`pop` (a hiccup swell + wobble). They fade in over the still art on the slot's own clock; `still` skips them (the approved picture IS the
reduced-motion frame). Its strip picture is COMPOSED from the full one (eyebrows → chin, the owner) with the same fit, so the strip's motion
uses the same numbers mapped. **A gift's OWN strip picture is mapped by ITS height** (`artMap(w, h, crop, ah)` — `dh = ah * k`; it was the
full picture's 800, which threw BRUH's strip layers up off their spots — fixed here, BRUH's strip v4).

## THE PASSWORD's REWARDS — SAFECRACKER + KEYHOLE (PW2, Nov 7 — docs/password.md "THE REWARDS' art")
THE PASSWORD's two collectibles, awarded by the SERVER from its own record of the run (`api/_lib/pw.js#flags` → the award engine; never a phone's claim):
- **SAFECRACKER** (`card-safecracker`, rare — both doors in ≤ 6 guesses combined): the owner's APPROVED Grok art (Downloads\grok\dailies-cards-v2\card-safecracker.png,
  a copy in `art/pw-cards/src/`) → `assets/vault/pw/safecracker.webp` (1280 × 720, converted only — `scripts/build-pw-cards.mjs`) = **the material**
  (`css/vault.css .vl-s-pw-safecracker`; the plate on the dark vault wall). **The motion** = `js/fx/pw-cards.js#pwSafe` on the shared surface through THE GL
  PAINTER, in art px mapped like the CSS crop (`js/fx/pw-specs.js#pwMap`): GOLD DUST pouring out of the vault to the right (two staggered drifts,
  flickering, winking out past the edge), the blaze inside the doorway BREATHING, a glint running round the wheel's rim every ~5.6 s; reduced motion = a
  still frame. **THE HERO** (the wheel + the open door's gold) sits at ≈ 0.62 across the strip — THE HERO-SPOT RULE (`vault/hero.js` reads `PW_SPECS` like
  `OC_SPECS`); the full card's `heroFull` keeps the plate on the wall (`vault/layout.js`). THE LAB: n 188 (the strip) · 189 (the full card).
- **KEYHOLE** (`emb-keyhole`, uncommon — any full crack): NEON TUBES like the other emblems (`emblem-art.js` shape `keyhole`: the round eye + the slot in amber,
  a pink key's tip at the eye; a warm light glowing through the hole as its own `ve-keyglow` layer — opacity only). The keyhole picture in dailies-cards-v2
  was a shape reference only. THE LAB: n 190.
- Their names + lines live on the server (`api/_lib/catalog.js`, `lab-text.js`); the lab's APPROVE · FIX · CUT gates the art like every card.

## COAST CLEAR's REWARDS — GHOST RUN + LIGHTHOUSE (CC2, Nov 7 — docs/coastclear.md "THE REWARDS")
COAST CLEAR's two collectibles, awarded by the SERVER from its own record of the run (`api/_lib/cc.js#flags` → the award engine; never a phone's claim):
- **GHOST RUN** (`card-ghost-run`, rare — a clear with ZERO spots at or under 50 s on the score's clock, ≈ the best ~9 % of clean runs by THE SIMULATION):
  the owner's APPROVED Grok art (Downloads\grok\dailies-cards-v2\card-ghost-run.png, a copy in `art/cc-cards/src/`) → `assets/vault/cc/ghost-run.webp`
  (1280 × 720, converted only — `scripts/build-cc-cards.mjs`) = **the material** (`css/vault.css .vl-s-cc-ghost-run`). **THE STRIP sits ~10 % lower than
  centre** (`background-position: 50% 64%` — a per-card value: the boat sits low; the full card 50% 56%); the boat right of centre (THE HERO ≈ 0.66 across —
  `vault/hero.js` reads `CC_SPECS` like `PW_SPECS`) leaves the left clear for a long name; the bow's tip runs on under the gem, so the gem gets a dark
  backing (REDLINE's precedent). **The motion** = `js/fx/cc-cards.js#ccGhost` on the shared surface through THE GL PAINTER (art px mapped like the CSS
  crop — `js/fx/cc-specs.js#ccMap`): the SPRAY thrown back off the bow (droplets arcing, flickering out), the lighthouse's lamp BREATHING + a short beam
  sweeping round every ~4.8 s, a soft shimmer where the searchlights cross, a light running along the hull's cyan trim every ~6.2 s; reduced motion = a
  still frame. The full card's `heroFull` keeps the plate on the dark left (`vault/layout.js`). THE LAB: n 191 (the strip) · 192 (the full card).
- **LIGHTHOUSE** (`emb-lighthouse`, uncommon — any clear): NEON TUBES (`emblem-art.js` shape `lighthouse`: the white tapered tower + its stripe, the gold
  lamp room + cap, a cyan wave at its foot); its BEAM swinging on the lamp (`ve-lhbeam` — one HTML-wrapped layer, scaleX through 0 = the lens turning) +
  the lamp's glow breathing (`ve-lhglow`). The lighthouse picture in dailies-cards-v2 was a shape reference only. THE LAB: n 193.
- Their names + lines live on the server (`api/_lib/catalog.js`, `lab-text.js`); the lab's APPROVE · FIX · CUT gates the art like every card.

## THE CARD PASS — SEVEN GIFTS, THE GIFT QUEUE, THE SLIM-CARD LONG-NAME STANDARD (Nov 7 night — docs/harbor/passes/card-pass.md)
- **The seven 1-of-1 gifts** (GIFTABLE 18 + the owner's own): the noir dispatcher, the lawyer's two (the punk stencil, the gig poster — a LIGHT
  card), the buddy's two wasteland cards, the Mostar friend's two (sharing THE FLAG STRIP). Each = its full picture + its OWN strip picture
  (`assets/vault/gift/<art>[-strip].webp` — `scripts/build-card-pass-art.py`, the originals copied into `art/gifts/src/`), a `stripArt` in
  `js/fx/gift-specs.js`, its hero boxes, THE LAB 194–207. A card's own printed-name treatment only where the owner approved it (the dispatcher's
  red neon — his mock); NOT GUILTY takes THE CARD TEXT STANDARD's light rule.
- **FX PLATES** (Grok's light on pure black) ship as LIGHT WITH ALPHA (`build-card-pass-art.py#lit`): the effect canvas is TRANSPARENT — black
  drawn 'lighter' there turns opaque black. The gift engine's `plate` layer draws them (breathe · flicker · burst · rise).
- **New gift-engine layers** (`js/fx/gift.js`, documented at the top of gift-specs.js): plate, blinds, siren, grain, terminal (typed lines baked as
  sprites, revealed by a clip — never text in the GL frame), rush, shimmer, trace, flicker; region ripple / jiggle (scaled up to cover its own
  spot — no ghost) / flutter / creak (clipped to a polygon).
- **THE GIFT QUEUE**: every gift waits in a line (`ppriv/{pid}/gq`); the reveal plays ONE card at a time, "GIFT n OF m" + FROM THE HOUSE, NEXT
  GIFT › → IT'S YOURS; seen as each closes; a refresh resumes; the old single slot migrates (docs/profiles.md).
- **THE SLIM-CARD LONG-NAME STANDARD** (a RULE from now on — the owner, Nov 7): the longest name is `NAME_MAX` (js/config.js — 12). On every
  slim card the hero sits far RIGHT — a NEW card's strip hero centred **0.75–0.85** across (the gift strips: `tests/card-pass.test.mjs`), the left
  free for the plate; every strip that declares a hero CAPS its plate there (`strip.js#heroRoom`), so a long name shrinks — never over the
  subject. **JAYWALK THE POLISH PASS (the owner, Nov 18): a name NEVER WRAPS MID-WORD on a slim card** — the plate may run to the gem
  (`calc(100% - 58px)` — it kept 124 px beside a non-friend plate), the name ONE line: shrunk to 12 px, then an ellipsis as the last resort
  (`ui/fit.js` `o.one` → `.fit-cut`); the two-line split stays for the full card + the podium ("THE NAME NEVER CUTS OFF" there). Harbor
  `stripfit` at 390: the widest twelve (W×12) reaches the ellipsis on 11 hero-capped strips, MAXIMILIANOS on 1. Checked live by harbor **`stripfit`** (every strip at 390, `'W'.repeat(NAME_MAX)` + MAXIMILIANOS, LV 100).
  A strip moves right by ZOOMING OUT its crop (`strip: [100, py, z]` — the art then sits right on its own ground colour; the gift / PW / CC maps
  all take the zoom). Moved this pass: the nephew's three, SUNSET STRIP, GOLDEN HOUR, GOLDEN BOOT, BUZZED LIGHTYEAR, SAFECRACKER, GHOST RUN.
- **A full card's plate keeps its own cap** (`strip.js#layStep` no longer writes a full card's max-width — Safari let a 12-letter name run over a
  gift card's face); `ui/fit.js#refit` re-fits a name whose box was capped from outside.
- **THE HORSESHOE** (`emb-horseshoe`): its real neon art (shape `shoe`) — no emblem waits on a placeholder glyph now.

## FRIENDS B — THE TIER GEM = ONE SHAPE + THE STEP DROPPED (Nov 8 — docs/harbor/passes/friends-b.md)
- **THE TIER GEM = ONE SHAPE** (`js/vault/gems.js`, the owner Nov 6): the faceted BRILLIANT for every tier at ONE size (18 px on a strip; the full
  card's own clamp); the tier = colour + shine only — COMMON silver-grey (still, softly lit) · UNCOMMON green (still, softly lit — the emerald-cut
  octagon RETIRED, as is the common's river stone) · RARE blue, facets lit · EPIC purple + its sparkle · LEGENDARY gold + glint + tiny star · DEV /
  1-of-1 keep the bigger rainbow DEV GEM. Everywhere `gemEl` draws (strips, full cards, THE LAB, CUSTOMIZE, the after-match rows). The before /
  after sheet: `docs/harbor/passes/friends-b/gems-before.jpg` · `gems-after.jpg` (`tests/integration/gems-preview.html`).
- **DROP THE STEP** (both kinds): every plate is ONE clean rounded box as wide as its longest row — `strip.js#layStep` now only keeps a strip's plate
  capped before its hero (THE SLIM-CARD LONG-NAME STANDARD) and sets `data-step=''` so `vault/layout.js` lays a full card. The slim dev line reads
  **DEV** (the full card's stays DEV · <RANK>).

## SLIM CARDS ON SCORES (DFIX2, Nov 8 — Ben: "they look so good, we need to start using them"; docs/progression.md "DFIX2")
- **FIXES R3 (Nov 16) — THE STEP IS BACK (the owner, Nov 15 11:16 pm; it supersedes DROP THE STEP for the normal step):** R2's plate hugged the
  NAME only — under a short "LV 13" sat a block of empty glass over the art. `strip.js#layStep` cuts the glass again: the TOP step full width
  behind the emblem + the NAME (+ its padding), the BOTTOM step ending ONE plate-padding (its computed right padding: slim 11 px, full 3.6 cqi)
  after the LV line; rounded outer corners + a small inner radius; the plate's own glass through a clip-path (every material) + its own thin
  edge line along the step (`.vl-step` — no seam). The LV line about as wide as the name (a step under 14 px) = the plain rectangle; never the
  reverse step. FULL + SLIM through the ONE function (`vault/full.js` calls it too); `vault/layout.js#shape` already reads `data-step / x2 / y1`
  (the full card's placement keeps off a hero with the real shape). Proof: `tests/integration/plate-hug.mjs` 64 / 64 (BEN · RYLEN · LOEWFIZZLE ·
  12 W's, GILDED + VELVET, glow on / off — the bottom step's edge vs the LV line ≤ the padding); the stills unchanged (`build-card-stills --check`
  current — they bake the material, not the plate). Shots `Downloads/NEON/fixes-r3/plate-rylen-390x844.png` (HALL OF FAME 1 OF 1 · GILDED ·
  VELVET ROOM, full + slim).
- **THE OWNER-ONLY EXCEPTION (CITY PASS 3, Dec 20 — the owner):** the ☰ STATS sheet's player lists (MOST ACTIVE PLAYERS + NEW THIS WEEK) are PLAIN
  TEXT ROWS — the username + the player number (name#tag) left, the count (or JOINED …) right, 44 pt, one line (a long name ends in an ellipsis,
  whole once its row is opened) — no slim card, no still (`js/admin/stats-view.js#nameRow`). Owner-only screens only; every PUBLIC player list
  keeps its slim cards (the rule below is unchanged). docs/profiles.md "CITY PASS 3 — THE STATS SHEET REDONE".
- **SLIM CARDS EVERYWHERE A PLAYER LIST SHOWS** (the owner's standing decision from DFIX2 on): the dailies' SCORES → YOUR TABLE draws each FINISHER's row as
  their equipped slim card through the results lists' OWN code — `js/ui/strip-board.js` now exports the pieces (`stripKit()` loads the vault, the effects,
  the plain palettes + the APPROVED set once a page; `stripFor(K, pub, p)` = one card from any public face — a room player's profile, a friend's card
  (`api/_lib/friends.js#cardOf`), your `me`; `stripFx(K, surface, strip, seed)` = its motion on a shared surface, CALM, radius 12). A NEW list of players
  uses these three — never a second strip system (`tests/shell.test.mjs`). ONE effect surface per panel; an unapproved card → its plain colours; no card →
  the Gilded plain strip; the name always whole. The rank sits LEFT of the card, the score on the line UNDER it at its right end (never over the card);
  YOU = a lit frame drawn along the card (`css/daily.css` ".dy-cards .is-me .dy-card::after" — never a pill or a tinted row).
- **A preview approves its own set:** `&labmarks=<id,id,…>` (`js/vault/approved.js`) on a local server or a private LAN address — the daily preview shows a
  legendary, a rare, an uncommon with MAXIMILIANOS, LOU's zebra UNAPPROVED (plain) and RAY with no card (Gilded) side by side.

## THE DAILY MODULE's CARDS — PERFECT WEEK + PENTHOUSE · THE DIAL (DM2, Nov 8 — docs/progression.md "DM2")
- **PERFECT WEEK** (`card-perfect-week`, epic — THE SWEEP 7 daily-days in a row, server-awarded): the owner's pick (Grok's `card-perfect-week-backup.png` →
  `art/dm-cards/src/` → `assets/vault/dm/perfect-week.webp` by `scripts/build-dm-cards.mjs`) + `js/fx/dm-cards.js` (data in `dm-specs.js`): a light runs along
  the fan one ticket a beat, then the whole fan flares + settles; the burst breathes, sparks drift. The strip zoomed out + set right (the fan 0.78 across).
- **PENTHOUSE** (`card-penthouse` — v2 in THE LAB, its CHANGED line): design "A · THE DIAL", **DRAWN IN CODE** (`js/fx/ph-dial.js`; the geometry PURE in
  `ph-specs.js` for hero.js + layout.js): an Art Deco floor dial 1 → 9 → PH (PH set apart) in gold on black lacquer + sunburst rays, over gold elevator doors
  with chevrons between fluted pilasters. The static scene is baked ONCE per slot size at the phone's ratio (one sprite — crisp at 3×); live: the needle (a
  baked sprite, rotated), the floors lighting as it passes, PH's blaze + bloom, the doors' line of light, a glint round the arch (an 8-s loop; reduced motion =
  the landed frame). The full card covers the 1000 × 630 scene (the pivot 74 % across, the left 42 % dark for the name); the SLIM strip has its OWN band (20–52 %
  down — the upper floors, the arch + PH) at the strip's height, the pivot ~0.80 across, PH clear of the gem. The old window-over-the-city effect
  (`js/fx/penthouse.js`) stays registered, unused.

## THE BTC CARD — the ₿ balloon card's premium art + THE BURNER FLARE (Nov 8–9 — docs/harbor/passes/btc-card.md)
- `card-sg-btc` (LEGENDARY, its line + emblem unchanged; the unlock unchanged — any ₿ balloon tap, server-verified) rebuilt on Grok's master
  (`art/btc-card/src/card-btc-backup.png` → `assets/vault/btc/` by `scripts/build-btc-card.mjs`) + `js/fx/btc-card.js` (data + the burn schedule in
  `btc-specs.js`). The old city-model scene (`sg-balloons.js#btc`, fx `sgBtc`) stays registered, unused.
- **THE CLEAN BASE** (a new pattern for a card whose subject MOVES over Grok's art): the build fills the subject out of the master (`btc-clean` —
  a push-pull fill) and cuts it out on its own (`btc-balloon`); the effect draws the clean master OPAQUE first, then the moving subject. Two rules
  learned: (1) light drawn 'lighter' on the TRANSPARENT effect canvas adds fully only over an opaque canvas pixel — a partial opaque patch shows
  its outline as a dark edge under a big glow, so the base is the WHOLE picture; (2) the GL painter's shared atlas is 2048² for every slot on the
  page — keep a card's sprites small and let ONE big picture (> 1024 px) go external (a 560 × 540 patch overflowed it in a lobby of 8 sightings).
- THE FLARE (the envelope lit from inside in its own shape, hottest at the mouth — `btc-lit`; the ₿ blazing; the bloom; Grok's glow plate moved
  onto the REAL burner; the water catching it), THE BLOCK RING every 10 s, the coins rising + spinning, the sway, the sheen, THE REVEAL (a full card:
  the balloon rises in + a big first burn). Reduced motion = the lit frame. Its own strip band (20–52 % down); the full card in the standard layout
  (`vault/full.js#ART_SIGHTINGS`), its hero the balloon.

## PRISM DROP's CARDS — FIRST KO · PERFECT CLEAR · COMEBACK (PD-5B, Nov 9 — docs/harbor/passes/pd-5b.md)
- Normal unlockable cards, awarded by the server from the room's own record (docs/progression.md "THE ACHIEVEMENTS"): FIRST KO (`card-first-ko`, common),
  PERFECT CLEAR (`card-perfect-clear`, rare — its GLOWING EDGES white-violet), COMEBACK (`card-comeback`, epic). THE LAB: n 211–213 (strips) · 214–216 (full).
- **DRAWN IN CODE** in PRISM's night neon (`js/fx/pd-cards.js` — the effects `pdFirstKo` / `pdPerfect` / `pdComeback`; the geometry PURE in `pd-specs.js`:
  each card ONE scene of 1000 × 630, the full card covering it at 0.9 flush right, the strip its OWN band at the strip's height, the hero at `cx`). The
  static scene baked once per slot size (PENTHOUSE's pattern), the moving parts sprites + stamps. FIRST KO = the jewel block that cracks, bursts into its
  own shards + a red neon KO, re-forms · PERFECT CLEAR = the empty well + the prism's rainbow fan sweeping through it · COMEBACK = the stack at the red
  line, the white-hot piece, the race + the clear, the top row falling away, the light rising.
- **A DRAWN-IN-CODE CARD's MATERIAL = its own still frame** (`scripts/build-pd-cards.mjs` → `assets/vault/pd/*.webp`, on `.vl-fcm-pd-*`): the places that
  draw no effect (the after-match tile — `progress/moment.js#itemSwatch`) show the real art; the effect paints over it everywhere else. (PENTHOUSE · THE
  DIAL still shows its plain ground there — the same script pattern would fix it.)
- **THE ONE MOVING COMMON:** FIRST KO moves (the owner's PD-5B spec — mostly at rest, the burst every 7.5 s); every other common stays still
  (`tests/vault.test.mjs#COMMON_MOVES`).
- **A NEW item in THE LAB stays v1 with no LAB_CHANGES line** — it shows NEW; a version bump + a change line are for an item already marked (`vault-2c.test.mjs`).

## JAYWALK's CARDS — SONIC BOOM · CLOSE ENCOUNTER · RIGHT OF WAY (Nov 12 night — docs/harbor/passes/jaywalk-cards.md Group 1)
Built step for step like REDLINE + PHOTO FINISH (passes/overclock-cards.md): Grok's approved masters + five FX plates (copies in
`art/jaywalk-cards/src/`, the USE files only) → `assets/vault/jw/` by `scripts/build-jaywalk-cards.mjs` (the plates as LIGHT WITH ALPHA, cropped to
their light + halved — `jw-specs.js#PLATES`; the owner's marks baked: RIGHT OF WAY's cap-strap lettering painted out, CLOSE ENCOUNTER's trails faded in
the lower-left corner, fx-hop's first third cleared). THE MOTION on the shared surface (`js/fx/jw-cards.js`; the numbers + timing PURE in
`js/fx/jw-specs.js` — `ringAt`, `hopAt`): SONIC BOOM (rare) — the burners on both plumes + THE RING bursting out of the vapor cone every 4 s with a
flash, the city's lights dipping; CLOSE ENCOUNTER (rare) — the beam's pulse + sway, its pool, a sheen up the cars' trails (30 slices, never over the
plate's corner); RIGHT OF WAY (legendary — he leads) — the hop drawing on + the puff at his hip every 5 s, the runway chase, THE BORDER LASER in hot
pink. The strips zoomed out + set right (each hero ≈ 0.78 across — THE SLIM-CARD LONG-NAME STANDARD), the full cards' art at 80 % by its width
(`jwMap`, crop[3] 'w'); SONIC BOOM's strip gem gets REDLINE's dark backing. Lab n 217 → 222, v1 (NEW — no LAB_V bump: a bump would show CHANGED);
the credit "JAYWALK — card art + billboard art". **No unlock yet** — no achievement names them (`tests/jaywalk-cards.test.mjs`); JAYWALK's pass 6
adds the three A(…) rows at the marked comment in `api/_lib/catalog.js` (beside the OVERCLOCK ones) + empties `vault-2b.test.mjs`'s DORMANT list.

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The doc table row

| `docs/vault.md` | THE VAULT (1A–2A, Nov 3; 1C: THE ONE TIER PALETTE `core/rarity.js`, the 8 SIGHTING CARDS from the city's own models `js/fx/sg-*.js`, the held-back cards; 2A: the 3 held cards + THE EMBLEM SYSTEM — `js/vault/emblem-art.js` (a shape + a finish as composited SVG layers), tube styles, name glows `js/vault/glows.js`, the picker's style rows, the lab's EMBLEMS + GLOWS tabs, THE PROMINENCE RULE as the budget): the CARDS' ART — THE CARD LAB (`/lab`: the owner's APPROVE · FIX · CUT; `docs/vault-lab-marks.md` = his marks, read FIRST in a VAULT pass), THE EFFECT LIBRARY (`js/fx/` — ONE shared renderer, never a canvas per card; how a new effect / card / emblem plugs in), the slim strips (SLIM FIRST), the tiers, THE PROMINENCE RULE, THE BAR |

### The card + emblem rules (THE VAULT 1B–2C, THE GIFT CARDS, THE CARD LAYOUT RULE, …)

- **EMBLEMS + GLOWS MOVE ON THE COMPOSITOR (THE VAULT 2A):** an emblem's every moving part is its own HTML-wrapped layer (`js/vault/emblem-art.js` — never a CSS animation on an SVG element: it repaints every frame), transform + opacity only; THE PROMINENCE RULE is the budget (a legendary card leads: its emblem + name glow hold still).
- **THE VAULT 2B:** DRESS YOUR CARD is the profile's wardrobe (`js/vault/dress.js`); a MEMBER Nº is `profiles/{pid}/mn` (server-only — the owner Nº 0001; never the tag's digits); the two DEV cards are the owner's only (`js/core/dev-cards.js` — granted + checked by the server); a card that shows THE SPEAKEASY draws the city's own front (`js/fx/speak-front.js`).
- **A FULL CARD ON TOP HOLDS EVERYTHING BEHIND IT (THE SPEED PASS B):** every full card opens through `vault/full.js#openFullCard` — the fx surfaces behind held (`fx/renderer.js#fxCover`), every CSS animation outside it paused (`body.vl-covered`), the city's frames held; a new pop-up that shows a full card goes through it (docs/vault.md "THE COVER").
- **THE GIFT CARDS (SHELL 2.0 B2 — docs/vault.md "THE GIFT TIER"):** 1-of-1 cards (`core/gift-cards.js`; `dev-cards.js#isOneOfOne` = dev or gift: the
  rainbow gem + 1 OF 1), given ONLY by the owner's `/admin → GIFTS` (`api/_lib/gifts.js`: `gifts/{card}` = ONE PROFILE EVER, equipped, a reveal —
  `profile/gift-reveal.js`); the owner's own one (OWNER_GIFTS) granted on 'me' like the dev cards, never giftable. THE GIFT QUEUE (THE CARD PASS): gifts wait in a LINE (`ppriv/{pid}/gq` — server-only), the reveal plays one card at a time ("GIFT n OF m"). Their art = the material
  (`assets/vault/gift/` — `scripts/build-gift-art.mjs`), their motion = ONE engine (`fx/gift.js` + the layers as data in `fx/gift-specs.js`).
- **THE CARD LAYOUT RULE (CARD FIXES — docs/vault.md):** a full card's pieces never overlap + its plate keeps off the card's HERO (`js/vault/layout.js` — one
  ResizeObserver; a gift's `heroFull` in gift-specs.js, any other card's in `FULL_HERO`); the plate hugs its text — ONE clean rounded box, NO step
  (FRIENDS B dropped both kinds — `strip.js#layStep` keeps only the hero cap); NO FOUNDER pill on a gift card; a full card's plate = NAME + LV n (THE RANK = a gold line above MEMBER SINCE; DEV · <RANK>); the strip's dev line reads DEV. **THE CARD TEXT STANDARD** (Nov 6 — docs/vault.md): every full card's top line, bottom-left block + printed name = a minimum size + a soft glass wash (a ::before) + a dark edge — never a card's own text treatment unless the owner approves one (BRUH).
- **THE SLIM-CARD LONG-NAME STANDARD (THE CARD PASS, Nov 7 — docs/vault.md):** the longest name = `NAME_MAX` (12); a NEW strip's hero centred 0.75–0.85 across
  (move a strip right by zooming its crop out: `strip: [100, py, z]`); every strip with a hero caps its plate there (`strip.js#heroRoom`); harbor `stripfit` checks
  every strip with `'W'.repeat(NAME_MAX)` + MAXIMILIANOS at 390. FX plates (light on black) ship as LIGHT WITH ALPHA — the effect canvas is transparent.
- **THE HERO-SPOT RULE (SHELL 2.0 B2):** a strip's main feature middle → middle-right (its centre ≥ 0.60 across), clear of the plate + the gem —
  a NEW focal card = its row in `js/vault/hero.js` (checked live at 390 / 402 / 430: harbor `platefit`).
- **NO BLACK TILES (LOAD FIX 3 — docs/vault.md):** a card DRAWN IN CODE = a baked still as its material (`js/vault/stills.js` + `node scripts/build-card-stills.mjs`),
  shown only where its effect isn't painting (`fx/renderer.js` marks `.fx-on`); a new one = its STILLS row (`tests/card-stills.test.mjs`).
- **THE VAULT 2C:** the strip's tier mark is THE TIER GEM (`js/vault/gems.js` — no words; the dev cards' DEV GEM); a pass that edits a lab item's art bumps `js/vault/catalog.js#LAB_V` + writes its line in `api/_lib/lab-text.js#LAB_CHANGES` (it shows CHANGED in THE LAB 2.0); the 12 sign-up shapes are commons everyone owns (`core/items.js#SIGN_EMBLEMS`) — the shape changes only in CUSTOMIZE; an unknown path gets THE WRONG DOOR (`404.html` — keep vercel.json free of rewrites).
- **ITEM NAMES ONLY TO OWNERS (THE VAULT 1B):** the catalog (names, lines, achievements, what each level / milestone gives, the lab's names) lives in `api/_lib/catalog.js` + `lab-text.js` (never served); a phone gets display rows only for what it owns (`withShow` → the /api wrapper registers them). A new item = its row there. `tests/vault-names.test.mjs` fails on a leak. The two approved exceptions, both on THE PLAYER PAGE's answer only (`api/_lib/player.js`): the TOP 3 RAREST achievements' names, and (Nov 13) the WORN card's name (`card.cn` — CARD NAMES YOU CAN SEE: someone else's full card never shows a blank name).

## CITY C — THE CARD TOP LINES · THE SIGHTINGS' STANDARD LAYOUT · THE STRIP MATCH (Nov 15 2026 — docs/harbor/passes/city-c.md)
- **THE TOP LINES** (`vault/full.js#foilOf`): the top line = NEON SPEAKEASY only; a gold-FOIL text line under it — "✦ FOUNDING MEMBER ✦" (a founder's
  card; not a gift card, not FOUNDING MEMBER itself) / "✦ PROPRIETOR ✦" (the owner's DEV cards) — `.vl-fc-fd.vl-fc-foil` (no pill, the top line's soft
  backing, a dark bronze foil on the light materials; vault/layout.js sets it close under the top line); the rank without "DEV ·"; MEMBER Nº under
  MEMBER SINCE (label | value rows). THE GILDED (`progress/card.js`) the same. Preview: `tests/integration/fullcard-preview.html?cards=…&fd=1&glow=…`.
- **THE SIGHTINGS** use the standard layout: the heroes right of the plate on a full card + `vault/layout.js#SIGHT_HERO`; the name + spot line in the
  bottom-right corner (`.vl-fc-sgt`). LAB_V 2 for the eight full cards.
- **THE STRIP MATCH**: a slim card's material frames its picture exactly as its effect's first frame, at any width — a zoomed strip picture of its own
  = `max(z%, 64 × 1280 / h × z px) auto` (fx/gift.js#artMap's own scale — BUZZED); a picture that is an effect LAYER = a transparent baked still over
  the page (stills kind `o` + a hand rule — GOLDEN HOUR); baked strip stills sit at the hero's centre across. Check: `node tests/integration/strip-match.mjs
  "<chromium>" --still --size 330` (and 402).

## CITY D (Nov 15) — THE LIVE LANE (the memory kills on SCORES + CUSTOMIZE) — passes/city-d.md
- Every slim-card LIST goes through `ui/strip-board.js#stripKit().liveList(list)` (`js/ui/live-lane.js` — the surface API: add / remove / destroy):
  its strips show their BAKED STILLS (`vault/stills.js`; a CSS card its own art); at most **3** strips ON SCREEN (≥ half in view) run live, PAGE-WIDE
  (topmost first; `opts.prio` — the guest list's joiner), each on its OWN small 2D canvas (`createSurface(el, { gpu: false })` — never a GPU context),
  one started a frame ~200 ms after the screen settles; a strip leaving the screen stops + frees its canvas at once; reduced motion = no live strip.
  Never `createSurface` over a list again (`tests/live-lane.test.mjs`). WHO'S ON, STATS and the radio's lists stay plain stills.
- CUSTOMIZE YOUR CARD (`vault/dress.js`): the grid's tiles = stills (no canvas in the grid); the pinned strip is the one live card; the profile
  behind it is held (`fxCover`). The proof: `tests/integration/scores-memory.mjs` (docs/testing.md).
- **FIXES R1 — STILL ART IN EVERY GRID** (CUSTOMIZE crashed again on the owner's iPhone browsing the EMBLEMS): every emblem tile was a stack of
  animated composited layers (91 animations running in the EMBLEM tab, 40 in GLOW — measured). `.vl-dr-still` (CUSTOMIZE's grid + the trophies'
  lists): no animation / will-change / transition on any tile (emblems, glows, tubes, gems); a glow tile = its letters' own light (the moving
  pieces hidden, as `.vg-still`); an off-screen tile is skipped (`content-visibility: auto`). Only the PINNED strip moves. Proof: `scores-memory.mjs
  --case customize` — EVERY tab (CARD · EMBLEM · GLOW · TUBE) scrolled end to end ×3 at 390 @3, 4× CPU: 0 tile animations, GPU contexts / canvas
  pixels / memory flat, no reload. Shots: Downloads/NEON/fixes-r1/customize-*.png.
- The owner's slim card reads **LV n** like everyone's (was DEV); ✦ PROPRIETOR ✦ lives on the full card only; the dev gem stays.

### FIXES R2 — THE SOURCE (final adjustment) + CANDLELIGHT
- **THE SOURCE** (`fx/dev-source.js#layoutOf`, full card): measured at 390 the name plate covers x ≤ 0.74, y 0.31–0.59 — the prompt
  `> city.build({ by: 'LOEWFIZZLE' })` hid behind it. Now CENTRED over NEON in the band right under the plate (≤ 10.5 px, ~9 at a phone's card,
  on its own dark strip) and NEON just below it in the card's right half (x 0.615–0.965, y 0.655–0.82), clear of OCT 2026 + THE SOURCE label —
  its feet never cut. The 1 OF 1 tag as it was; the slim strip unchanged. `LAB_V` 7 + its LAB_CHANGES line; the stills rebuilt.
- **CANDLELIGHT** (`glow-candle`, css/vault.css `.vg-candle`): the owner couldn't tell it was on at his phone size — the LETTERS are candle-gold
  (#ffd38c) with their own steady amber halo (static: it reads in every still), the flickering copy on top brighter, never below 0.35. `LAB_V` 2.
  Before / after: `Downloads\NEON\fixes-r2\candle-before|after\`. `plate-preview.html` takes `&glow=<id>`.
- **THE NAME PLATE HUGS ITS CONTENT** (the owner's add-on, Nov 15 9:10 pm — "a regression"): measured on this build in Chromium AND WebKit, glow
  on or off, BEN / LOEWFIZZLE / WWWWWWWWWWWW on GILDED + VELVET ROOM: the glass ended 9 px (full) / 16 px (slim) after its text — no empty tail
  reproduced (LOEWFIZZLE's plate reaching ~74 % of a full card is the name's own size at LV 23). The right padding made EVEN with the left (slim
  16 → 11 px, full 5 → 3.6 cqi — css/vault.css, the ONE place) and GUARDED: `tests/integration/plate-hug.mjs` (24 checks — the glass ≤ 4.5 % of
  the card past its text on a full card, ≤ 13 px on a slim, three names × two materials × a glow). Shots: `Downloads\NEON\fixes-r2\plates-*\`.

## THE CHAMPION LOOK (Nov 29 — docs/harbor/passes/champion.md; the owner's spec: the inbox, Nov 26 10:00 am)
The WEEKLY CHAMPION's card (docs/progression.md "THIS WEEK + THE CHAMPION") everywhere a slim or full card shows, from Monday 4 am to the next Monday 4 am. Built ONCE: `js/vault/champ-art.js`
(the art) + `js/core/champ.js` (who — PURE) + css/vault.css "THE CHAMPION LOOK", asked by `ui/strip-board.js#stripFor`, `room-guests.js`, `dress.js` (your pinned strip), `vault/full.js#fullCardEl`,
`progress/card.js#gildedCard`. No game knows about it. It layers on the player's own card: the effect, the tier frame, the gem stay.
- **The slim card**: a struck brushed-gold SEAL (an SVG: the milled edge, fixed grain, a crown) 34 pt in the band BETWEEN the name and the face; `CHAMPION · LV n` in foil; a gold frame. The
  band is measured (`strip.js#layStep` → `layChamp`): the name's cap makes room first (a 12-letter name always whole), the seal shrinks to 26, and a band narrower than that hangs it on the
  card's top-right corner — clear of the name, the face and the gem (the end screens' 232-pt strips, the hero-left cards on small phones). FIREBALL's streak reaches under that corner by 3–7 px.
- **The full card**: the seal ~80 pt, tilted, over the top-right corner (the gem steps left; THE SWITCHBOARD's is 62 pt so ON AIR stays whole); WEEKLY CHAMPION under the name; the frame.
- **Smooth**: three keyframes, transform + opacity alone (`tests/champion.test.mjs`): the glow = one static baked shadow whose OPACITY breathes, the glint + the gleam slide in clipped boxes,
  3 s, one beat. A slim card moves only with `.ch-live`: THE LIVE LANE gives the champion's strip a slot FIRST (with or without an effect of its own — still ≤ 3 a page); no slot = the still
  seal + frame. Off screen / covered (body.vl-covered) / hidden = stopped; reduced motion + REDUCED EFFECTS = still. By day a deeper, warmer gold.
- **WHO, with no read of its own**: the record { id (a BOARD id), week } rides on two answers a phone already asks for — `/api/daily today` (the dock's) and `/api/board` — and cards match it by
  the board id they carry (`id` / `bid`). A read of progress/champion/pub at boot would open a socket on every title (e2e-conn: the title opens none), and would wait on the rules' re-publish.
  Faces with NO board id (a room's players, the player page opened from a room, your own card) carry the server's mark: `profiles/{pid}/ch` = the week won (`api/_lib/week.js#markChampion`, at the
  crowning; moved by DON'T COUNT / UNDO, healed once an instance). Both mean something only while that week is LAST week.
- (THE FRIENDS FIX, Nov 29: THE BOARD's OWN row dropped `id` + `ch` — a list that draws you from this phone's profile must keep both.)
- Not dressed: CUSTOMIZE's tiles (cards you don't wear yet), THE LAB, /admin's lists, the share pictures.

## THE YOU ROW (CITY H2, Nov 18 — the owner's pick B, THE GLOW — Downloads/NEON/city-h2/refs/you-row-options.png)
ONE standard for YOUR card in EVERY slim-card list — THE BOARD, SCORES (friends + everyone, today + all time), JAYWALK's YOUR TABLE, every
game's results rows (`ui/strip-board.js#upgradeBoard`): `markMine(strip.el, mine)` (`YOU_CLS = 'sb-me'`) puts the class on YOUR strip; the look is
ONE rule in css/vault.css — `.vl-strip.sb-me::after`: no box, no edge line, no tint strip — a 1.5-px pink hairline + a soft pink glow hugging the
card (the house pink), BREATHING slowly (`sb-breathe`, 3.6 s — the pseudo-element's OPACITY alone, never an animated shadow); reduced motion /
reduced effects = the glow held steady at 0.85. Your rank number pink (each list's own rank cell: `.bd-row.is-me .bd-rank`, `.jw-table-list
li.is-me .jw-table-n`, `.lb-row.lb-strip.is-me .lb-rank`). REMOVED: THE BOARD's pink left edge + wash (CITY E), JAYWALK's ring in your colour
(THE TOUCH-UP PASS — `.jw-table-list li.is-me::before`), SCORES' lit frame (DFIX3), the results rows' tint on a slim-card row. THE LIVE LANE holds:
the glow is CSS round a still (no surface, no lane). `tests/you-row.test.mjs`; e2e-jaywalk's YOUR TABLE check.

## THE RULES FROM CLAUDE.md (moved Nov 18 — CITY I, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
CITY I brought CLAUDE.md from 40.9 KB to under 32 KB: these standing-rule lines moved here word for word; CLAUDE.md keeps ONE short line pointing at this heading.

- THE LIVE LANE (CITY D): every slim-card LIST = baked STILLS; ≤ 3 on-screen strips live page-wide, each its own small 2D canvas (`K.liveList` — never a surface over a list); CUSTOMIZE's grid = stills → docs/vault.md.
- THE STRIP MATCH (CITY C): a slim card's material frames its picture EXACTLY as its effect does at any width (`tests/integration/strip-match.mjs`; stills at the hero's centre, kind `o` = transparent) → docs/vault.md.

## THE STRIP MATCH's 13 (CITY I, Nov 18 — measured, NOT changed; named here)
`strip-match.mjs --still --size 402` (max 9): **aurora 45 · frostbite 33.4 · marquee 33.4 · sg-btc 32.7 · neonglass 25.6 · century 20.8 · noir 20.1 ·
smoke 19.2 · inferno 19 · dev-switchboard 12.9 · neoncamo 11.4 · glitter 10.5 · marquee-gold 10.2** — the same 13 as on CITY H1's + H2's code.
- **Nine CSS-ART cards** (aurora, frostbite, marquee, sg-btc, neonglass, century, smoke, glitter, dev-switchboard — `js/vault/stills.js#CSS_ART`): the
  material IS the card's own CSS picture (approved in THE LAB) and the live effect ADDS a layer over it (marquee's bulbs + its arrow, the aurora's
  curtain…) — the gap is a layer fading in, not a re-framing. CITY C's `o` still (the effect's frame baked TRANSPARENT over the material — the
  goldenhour gift's way) would close it, but it changes how those strips look in EVERY list → the owner's call (CITY I's OPEN FOR BEN).
- **Four baked-still cards** (inferno, noir, neoncamo, marquee-gold): `build-card-stills.mjs` re-baked them BYTE-IDENTICAL — the stills are current;
  the live strip draws its frame differently from its 360 × 64 bake (inferno's flames shorter) — the cause is not pinned (the renderer starts at tier 2
  = the bake's q 1). Left for the next VAULT pass with the numbers above.

## THE SLIM-CARD LAYER (CITY PART 2, Nov 21 — the owner said YES to CITY I's call)
The nine CSS-ART cards whose live effect ADDS a layer (aurora, frostbite, marquee, sg-btc, neonglass, century, smoke, glitter, dev-switchboard)
show that layer in EVERY list from the first frame: `js/vault/stills.js` kind **`l`** = the effect's still frame baked TRANSPARENT at 360 × 64
(`scripts/build-card-stills.mjs`), laid over the card's own CSS picture by the GENERATED `.vl-s-<mat>:not(.fx-on) > .vl-mat::before` (stretched
to the strip's box — the better fit than a hero-anchored one, measured) until the effect paints. The other stills re-baked byte-identical;
LAB_V bumped for the nine (+ their LAB_CHANGES line). `strip-match.mjs --still` before → after:
| card | 402 before → after | 330 before → after |
| --- | --- | --- |
| aurora | 45 → 15.3 | 40.8 → 14.2 |
| frostbite | 33.4 → 7.7 | 33.2 → under 9 |
| marquee | 33.4 → 12.5 | 31.3 → 13.3 |
| sg-btc | 32.8 → 24.3 | 31.6 → 24.9 |
| neonglass | 25.7 → under 9 | 26.8 → under 9 |
| century | 20.8 → under 9 | 19.4 → 11.9 |
| smoke | 19.2 → 20.4 | 21.1 → 19.8 |
| dev-switchboard | 13.2 → 9.8 | 11.3 → under 9 |
| glitter | 10.5 → 12.8 | 10.6 → 11.8 |
What is left is the effects' own framing (sg-btc's balloon sits further right live; smoke's wisps + glitter's hearts move) — never the bare
picture popping a layer in. **The four baked-still cards** (inferno, noir, neoncamo, marquee-gold) stay as CITY I named them: re-baked
byte-identical, the live renderer frames its first frame differently from the 360 × 64 bake (not pinned — not quick: the renderer's tier /
pixel ratio at the strip's first frame); for the next VAULT pass.

## GARDEN PARTY — the LV 34 epic (THE GARDEN PARTY PASS, Nov 21 — docs/harbor/passes/garden-party.md)
The owner's girl cards = **GARDEN PARTY ONLY** (PINK RIOT + THE VANITY not built — their art stays in `Downloads\grok\girl-cards\`, untouched).
Built like the JAYWALK cards: Grok's master + two FX plates (COPIES in `art/garden-party/src/`, + Grok's notes) → `assets/vault/gp/` by
`scripts/build-garden-party.mjs` — the master converted; **the petals plate is REAL ALPHA** (8 chroma-keyed cut-outs): each petal found as its own
island of alpha + packed into ONE sheet (`gp-petals.webp` — `gp-specs.js#PETALS`: its box + its centre on the plate) so each can drift on its own;
**the sparkle plate** light on black → light with alpha, cropped + halved (`gp-sparkle.webp`), its brightest starbursts found (`GLINTS`). The build
also draws the slim / full previews at the spec's crops (`%TEMP%/gp-preview-*.png`).
- **THE SLIM CARD framed ON THE BOUQUET** (the owner): zoomed IN (120 % by the width — the art fills the strip, no ground band) so the flowers fill
  the strip: the bouquet's heart (the lilac rose + the peach peony) at 0.78 across, the blurred rose garden behind the plate (a 12-letter name on
  one line at 330–430). The plate a plum glass (rgba(24,10,22,.84) — the art behind it is light); the tier gem gets a soft plum backing (as SONIC
  BOOM's) so the stone reads on the petals; the frame in the roses' blush.
- **THE FULL CARD**: the art FILLS it (113 % by its width — 1.586 : 1), set right. Its `heroFull` = the bouquet's face, the vase, the teacup + the
  macarons: the plate may sit over the bouquet's left third so a 12-letter name stays on ONE line (refine 1 — at the whole table's box it wrapped
  LOEWFI / ZZLE12). THE CARD TEXT STANDARD's dark wash reads on the mid-tone art as given (no card-own text treatment).
- **THE MOTION** (`js/fx/gp-card.js`, epic = two effects): **THE PETALS** drift down through the sunlit air over the bouquet — each its own speed
  (52–70 art px/s), a sway, a tumble (a turn + a flip: its width breathing), faded in at the top + out at the foot; at the still moment each sits
  exactly where Grok put it (`petalAt` — PURE). **THE SUN SPARKLES** — the plate breathing ('lighter') + its starbursts twinkling IN TURN (`glintAt`
  — never all at once). On the strip ×0.88 and kept off the plate's side + the gem's column (THE PROMINENCE RULE reads the tier). Reduced motion =
  the still frame.
- **NO BLACK TILES / THE STRIP MATCH**: a CSS-ART card whose effect adds a layer → stills kind **`l`** (`card-garden-l.webp` — THE SLIM-CARD LAYER);
  `strip-match.mjs --still`: **0.3 at 402 · 1.9 at 330** (the line: 9).
- **Wiring**: `api/_lib/catalog.js` (the item + `{ lvl: 34 }` — the name only on the server: NAMES ONLY TO OWNERS) · `js/core/levels.js#REWARD_LEVELS`
  (+34) · `js/vault/catalog.js` (lab n 229 / 230, NEW v1 — a new item never shows CHANGED, so no LAB_V bump) · `api/_lib/lab-text.js` · `js/vault/strip.js`
  LOOKS · `css/vault.css` `.vl-s-gp-garden` / `.vl-fcm-gp-garden` · `js/fx/index.js` (`gpGarden`) · `vault/hero.js` + `vault/layout.js` (the hero
  boxes) · `vault/stills.js`. Previews: `fullcard-preview.html?cards=card-garden&strip=1` · `&dress=card-garden` (NEW — CUSTOMIZE wearing it) ·
  `friends-preview.html?player=P_nova&cd=card-garden` (THE PLAYER PAGE) · `board2-preview.html?cd=card-garden` (NEW `cd`). Shots:
  `Downloads\NEON\garden-party\`.

## THE LAST FOUR SLIM CARDS — PINNED + FIXED (THE GARDEN PARTY PASS, Nov 21 — CITY I's "not pinned")
The causes, measured one at a time (the bake vs a list strip, a coarse-grid diff — `strip-match.mjs`'s own metric):
- **INFERNO**: `calm` — every list passes `calm: 1` (strip-board.js, strip.js, picker.js), which draws the flames' band 0.85 tall; the bake had none
  (calm 0) — CITY I's "inferno's flames shorter" — + the WIDTH (the fire's tiles across the strip) + the bake's BLACK ground in place of its red gradient.
- **VELVET NOIR**: the width (the smoke's layout) + the black ground in place of its velvet. (Its seed only moves the smoke's phase — rows 2+ differ
  by the smoke's moment, the same variety the motion gives; the still is the first row's.)
- **MARQUEE GOLD**: the width — its bulbs are `round((w − 10) / 10)` across: a 360-pt bake shown at 370 had a bulb fewer.
- **NEON CAMO**: already under the line (7.8 at 402 · 8.9 at 330) — kept as it was.
THE FIX (`js/vault/stills.js` kind **`w`** + `scripts/build-card-stills.mjs`): the strip's still baked TRANSPARENT with the lists' own options
(`STILL_OPTS` — calm 1, seed 1) at EVERY width step (`stillWidths` — every 20 pt from 280 to 480; MARQUEE GOLD every 10 pt, on its bulb-count
steps), at 1.5× (a lossless alpha at 2× was ~35 KB a width), laid over the card's OWN material by `.vl-mat::before`; the material is a container
(`container-type: inline-size`, only while the effect isn't painting) and a container query picks the nearest width, stretched to the strip (the
best fit, measured). Chromium + WebKit pick the right file (300 / 352 / 402 / 470 checked). ~1 MB on disk (43 files); a strip fetches ONE (~20 KB).
`strip-match.mjs --still` before → after: **inferno 19.2 → 7.2 (402) · 14.4 → 1.6 (330) · noir 20.9 → 1.3 · 16.8 → 1.0 · marquee-gold 10.3 → 0.4 ·
11.3 → 0.5** (430: 1.5 · 0.9 · 0.4). LAB_V: INFERNO 3, NOIR 2, MARQUEE GOLD 2 (+ their LAB_CHANGES lines — the art itself unchanged).

## FREEFALL's THREE CARDS (F4A, Nov 26 — hidden until its go-live; docs/freefall.md "THE CARDS")
SPLASHDOWN (rare) · TERMINAL VELOCITY (epic — Grok's v1, the ORANGE fire) · ROCK BOTTOM (legendary): THE LAB 231–233, their full cards 234–236.
Grok's art = the material (the picture alone — no layer of their own yet): `assets/vault/ff/*.webp`, 1280 × 720, baked by
`scripts/build-freefall-cards.mjs` from the masters OUTSIDE the repo (RAW ART OFF GIT — `<NS_ART_SRC>\freefall\cards\` or the owner's
delivery folder). `js/fx/ff-specs.js` = the crops + the hero boxes in JAYWALK's / HIGH RISE's format (the CSS `.vl-s-ff-*` /
`.vl-fcm-ff-*` carries the same numbers — `tests/freefall-cartridge.test.mjs` holds them equal): THE SLIM-CARD LONG-NAME STANDARD (the
face to the RIGHT — the hero 0.78–0.79 across, clear of the tier gem; the left its dark ground), the full card's art set right at 80 %.
Unlocked ONLY by FREEFALL's achievements on the feat flags of the SERVER's replay (`freefall-harbor` · `freefall-terminal` ·
`freefall-bottom`) — nothing is awarded while THE SWITCH is OFF.

## SIDEWAYS's THREE CARDS (THE CARDS PASS, Dec 18 — LIVE from the deploy, straight out of the lab; docs/sideways.md "THE CARDS")
GOLD RUSH (rare — 8 gems in one run) · SHAKEDOWN (epic — 2 cops wrecked in one run) · END OF THE LINE (legendary — THE TUNNEL CITY, stage 13 since U10, Dec 29). The
owner approved the art Dec 18: SHIPPED (`js/vault/approved.js`) + their tiers (`js/vault/catalog.js#SHIPPED_TIERS`) — never a lab row. FREEFALL's
pipeline exactly: `assets/vault/sw/*.webp` (1280 × 720) baked by `scripts/build-sideways-cards.mjs` from the masters OUTSIDE the repo (RAW ART OFF GIT —
`<NS_ART_SRC>\sideways\cards\` or the owner's delivery `Downloads\NEON\sideways-cards\`; the picks card-gold-rush-b.png · card-shakedown-b.png ·
card-end-of-line-v2.png); `js/fx/sw-specs.js` = the crops + the hero boxes, `css/vault.css .vl-s-sw-* / .vl-fcm-sw-*` the same numbers
(`tests/sideways-cards.test.mjs` holds them equal). THE SLIM-CARD LONG-NAME STANDARD with the car WHOLE + CLEAR OF THE TIER GEM (`hero.js#GEM_BOX` —
the brief's "clear of the tier gem"): GOLD RUSH's car rides the strip's top half · SHAKEDOWN flush right (the car + the cop end at 0.86) · END OF THE
LINE set LEFT of flush (`strip: [69, 38, 0.7]`, its art's right edge faded into its ground — `fade`: a NEW shape, its rings stand over the car).
Unlocked ONLY by SIDEWAYS's achievements on the feat flags of the SERVER's replay (`sideways-goldrush` · `sideways-shakedown` · `sideways-endofline`).
The end card says it: "NEW CARD · <name>" (`js/games/sideways/endscreen.js#showCards`).

### THE CARDS MOVE (Dec 21 — the pass: docs/games/passes/sideways-cards-motion.md; the owner: "should be a lot of flair")
The motion = `js/fx/sw-cards.js` on the SHARED surface, built like JAYWALK's `jw-cards.js`: in ART px at the CSS crop's own mapping. **The light is the
picture's own:** `scripts/build-sideways-lights.py` (numpy + Pillow) cuts each light out of the card's art — the rings, the road's reflections, the lamps, the
flames, the facets — into ONE small sheet a card (`assets/vault/sw/sw-*-light.webp`, 51 – 143 KB) and writes the parts' table (`sw-specs.js#SW_LIGHTS`,
GENERATED); neighbours overlap to exactly 1, so no box, no seam; what passes behind the car has the car's outline cut out. Anchors + timing = PURE in `sw-specs.js`.
- **END OF THE LINE** (8 s): every 1.33 s a wave of light is born at the tunnel's end + comes OUT ring by ring (`ringTime`: even steps of depth = faster + brighter
  as it comes; the thirteen rings fitted on the art within 1.6 px), over the roof's edge as it passes him, then down the wet road (`roadAt`). A ring RESTS under a
  shade between waves — the one thing here that is not added light (the painted neon is already bright: without the dip no wave reads at 390). The tail lights
  pulse; the brakes tapped at 2.9 + 6.5 s. THE BORDER LASER = `laser.js#drawComet`: cyan → magenta, one soft line round the true corners; its frame line in cyan.
- **SHAKEDOWN** (8 s): the bar swells red, then blue, each once a second, over the smoke + his car + the road; the fire climbs, flickers + breathes; embers; the
  reflection shimmers (less of it under the blue — together they go pastel).
- **GOLD RUSH** (9 s): a glint over the facets three times + THE BURST every 4.5 s (flash, sparks behind the car's roof line, the road's gold a beat after); pops in the calm.
- **The strip's cut:** GOLD RUSH's flying shards + five of its road glints are the FULL card's only (above the crop · under the tier gem); its shower leaves lower + wider
  there, over the roof into the dark; fewer embers, bigger; every light at 0.94.
- **A SHEET IS ITS OWN TEXTURE** (`gl.js` `fxOwn`): in the atlas the three sheets overfilled it in a mixed lobby — a refill EVERY frame, 60 → 9 fps. A card's big plate sets it.
- **FLASH SAFETY:** measured on the clips' frames (WCAG: a swing ≥ 0.1 of relative luminance): nothing over 3 a second but single flame tips, 0.18 % of the picture.
- **THE SPEED** (vault-bench, 4× CPU, 402 @3, tier 2; busy ms a frame): the mixed lobby (the three + ufo · right of way · tr-3b · reaper · no quarter) 1.48 – 1.50 → 1.68 – 1.73,
  60 fps, 0 slow; eight of one card: GOLD RUSH 0.12 → 0.66 · SHAKEDOWN 0.44 → 0.81 · END OF THE LINE 0.38 → 1.10, all 60 fps, 0 slow.
- The stills (kind `wf`): `build-card-stills.mjs --missing`; `card-swap.mjs` slim · full · 46 pt + `strip-match.mjs`: 0 over. The look: `tests/integration/card-loop.mjs` (any frame, or an mp4 loop).
  A change to a plate or a curve = bake the three cards' stills again (delete them, `--missing`).
  Their 45 files went over THE STILLS' LINE (1,530 files): it was NOT raised — WILDFIRE, INFERNO + NOIR joined the rich layers' width list (`stills.js#FEW`: 29 → 14
  widths each, the phones' own all kept; their swap measured the same) → 1,526 files, 20.2 MB.

## THE STRIP MATCH IS GREEN (THE OLD REDS, Nov 29 — docs/harbor/passes/old-reds.md; both modes, 402 · 330 · 430, the limit untouched)
- **THE FIRST FRAME** — rewritten by THE CARD + TAP FIX (Dec 1): the section below, "A CARD NEVER FADES THROUGH LAYERS" (the 2.4 s slow start + `hand`'s blend are GONE).
- **A still = the list's own draw** (`STILL_OPTS`: seed 1, calm 1) and a list's live strip draws seed 1 too (`live-lane.js#laneOpts`; the row's seed = its pace). Kinds: `s` a full-bleed scene · `l` a
  layer over the card's own material · `w` the same at every width step (it lays out by the width) · `s` beside `l` / `w` = any tile that is not a slim strip. The layers sit over `.vl-mat::after` (z 1).
- The check starts each live strip as a list does (`fullcard-preview.html#__live` — its own 2D canvas, on screen). `--still` = the still frame; without it = ~0.6 s into the motion.
| card | was (still · moving) | the cause → the fix |
| --- | --- | --- |
| sg-btc | 24.2 · 32 | baked before its light + coins loaded → the bake waits for every plate; the draw waits for all its art; kind w; the strip starts in the burn its still shows (its row's pace slides it apart after) |
| smoke · aurora · glitter · frostbite · century | 20.4 · 15.3 · 12.8 (the last two under) | baked calm 0 / seed 3 → STILL_OPTS |
| marquee | 12.5 · 15 | a bulb more or fewer than the bake's 360 pt → kind w on its 15-pt bulb steps; the chase comes in from all-lit |
| neoncamo · prism · legend · wildfire · eternal | 11.4 · 12.9 · 16.7 · 12.7 · 12.5 | baked on black in place of the card's own material → s + l; wildfire's + eternal's still drew other random tongues than the live one |
| dev-source | 15 · 33.4 | its code was four live source files (every edit changed it) → the snapshot `assets/vault/dev-code.txt` (`build-card-stills.mjs --code` = a fresh one); its letters baked before the mono font → it waits (2.5 s at most); kind w at 2× |
| dev-switchboard | 9.4 · 10.9 | the card's dark wash lay over the layer → z-index 1; the beat, the hum, the dust blend in |
| sg-ghostship · sg-aurora · sg-ufo | under · 18.5 · 21.1 · 10.3 | their model arrives late (drawn without it) → `false` until it is in; their loops anchored at the still; kind w (but the UFO) |
| founder · sg-blackbird · sg-f22 | over at 330 | the 360-pt bake cropped → kind w |
| noir · inferno · marquee-gold · comeback · buzzed · first-ko | moving only, 12–24 | the random moment → THE FIRST FRAME (first-ko starts with its block cracked, the KO handed off before the burst) |
LAB_V + a LAB_CHANGES line for the 21 strips whose still or start changed; no art redrawn. FIRST KO stays v1.
- **THE GL PAINTER's VERTEX WRITER** (`fx/gl.js`): a vertex = four floats + a colour word + a misc word made once a primitive; no array a point; `ctx.fxLine(x0, y0, x1, y1)` = a stroked straight piece
  without a path (use `if (c.fxLine)` — the 2D context has none). A full lobby of 8 at 4× CPU: 17–20 ms of script → 7–12, 60 fps. An edit there = an old-vs-new pixel check over every effect.

## A CARD NEVER FADES THROUGH LAYERS (THE CARD + TAP FIX, Dec 1 2026 — docs/harbor/passes/card-tap-fix.md; the owner's report, Nov 30)
**THE INVISIBLE SWAP** — slim + full, every card: the live effect's FIRST FRAME is the still it takes over from.
- **The baked still IS the first live frame** (`scripts/build-card-stills.mjs`): `draw(…, t0 = startAt(fx), { still: false })` with the mount's own options — a strip `STILL_OPTS` (radius 12, seed 1, calm 1),
  a full card `mountFull`'s (radius 18, seed 3, calm 0, 370 × 233 = its real size at 402). **`startT`** on an effect = the moment its motion starts from (else `stillT`): a real live frame that reads
  well standing in a list, with calm motion right after it.
- **The motion runs at its own pace from there** (`renderer.js#slotTime`): 0.3 s to reach it (`EASE_IN`, linear — 0.15 s behind from then on), ±4 % a row. `hand(Q, still, live)` picks one, NEVER a blend.
- **A slim strip's reduced-motion frame = that same frame** (`renderer.js#held`); a full card keeps its own still frame.
- **No frame before its art** (`renderer.js#artIn`): a slot's first draw is tried on a scratch canvas; while an image / JSON / city module is on its way (`kit.js#art`, counted by `sg-kit.js`) the still stays;
  4 s at most. So no plate pops in over a picture already swapped.
- **A FULL CARD WEARS ITS OWN LAYER** (kind `f` = transparent over the card's own material, `.vl-fc.vl-s-X:not(.fx-on) > .vl-mat::before`). No strip rule may reach `.vl-fc` (`:not(.vl-fc)` on every
  `s` rule): since THE OLD REDS its `:not(.vl-strip)` had outranked `.vl-fcm-X` — a full card showed the SLIM picture blown up until its effect painted.
- **A GIFT's full card = `background-size: cover`** (the strips' zooms — 66 % … 90 % — had leaked into nine of them: the picture small in the middle, the effect full-size over it).
- **BUZZED LIGHTYEAR's pieces start where the picture has them** (`gift.js#since`): its 0.7 s fade-in (1.7 s under the slow clock) was the owner's "fading into other layers".
- **Four motions breathe** (the same pace on average, the start moment in their lull — how THE STRIP MATCH stays green with no slow start): INFERNO + WILDFIRE gust, THE MARQUEE's chase runs in waves,
  THE SOURCE streams in bursts, PRISM LEGEND's band glides over the card and hurries back off it.
- **The checks:** `tests/integration/card-swap.mjs "<browser>" [--full] [--size n]` (frames held: the still vs exactly the first painted frame — mean ≤ 6, the worst 12-pt block ≤ 30) + THE STRIP MATCH, both modes;
  `card-cast.mjs` = every painted frame of the first 1.5 s; `tests/first-frame.test.mjs`, `tests/card-stills.test.mjs`. A NEW card with an effect: its STILLS row (`lf` · `wf` when it lays out by its width) + the build.

## WHERE IT CAME FROM (THE XP SCREEN + THE RACE, Dec 1 2026 — docs/harbor/passes/xp-race.md; the owner, 8:20 pm: "many items and no idea how I earned them")
- **THE SOURCE** = `api/_lib/item-source.js#itemSource(id)` → { kind, label, detail } — SERVER ONLY, PURE, from the tables that already decide it (LEVEL_REWARD_ROWS · MILESTONE_ITEMS ·
  ACH_ROWS' items · SEASONAL_ITEMS · the sightings' pairs (`sg` + core/sightings.js) · the gift cards (`gift`) · FOUNDING MEMBER · the dev cards · the starter set). Nine kinds: starter ·
  level · streak · achievement · season · sighting · gift · founder · dev. `tests/item-source.test.mjs` walks EVERY catalog item — none unknown.
- **ONLY TO OWNERS:** it rides on an OWNED item's display row (`catalog.js#displayOf` → `src`; a profile's `me` also carries the starter set's rows); `tests/vault-names.test.mjs` names
  item-source.js as a catalog reader whose one importer is catalog.js. Nothing about an item you don't own; never "how to unlock".
- **CUSTOMIZE** (`js/vault/source.js`): every owned tile's second line (`sourceLine` — light blue, 10 px UI caps, wraps, never cut): LEVEL 30 · 12% · ACHIEVEMENT · 4% · SIGHTING · 2% ·
  FOUNDER · 9% · GIFT · 1 OF 1 · STARTER · DEV. **A HOLD**: a card → its full card with HOW YOU GOT IT · HOW RARE under it (`sourcePanel` as `openFullCard`'s `foot`; VIEW FULL › too); an
  emblem / glow / tube → the same panel in THE SHEET (`openSourceSheet`). A tap still wears. HOW RARE = THE TROPHY CASE's words + `pctFor` (no new scan, no new poll); under 1 % = "<1%".
- **YOU** (`progress/profile.js#customizeBar`): ONE row under the collection's count line — ACHIEVEMENTS · N EARNED › (THE ROW, the trophy icon) → THE TROPHY CASE; none held = no row.

## THE CROWN COUNT (THE CHAMPION'S WEEK, Nov 29 2026 — docs/harbor/passes/champions-week.md; the numbers: docs/progression.md "BEST 5 OF 7 · THE AVERAGES · THE CROWN COUNT")
Built once in the shared card code (`vault/champ-art.js`, `core/champ.js#crownsOf` → `strip-board.js#stripFor`, `room-guests.js`, `dress.js`'s pinned strip, `full.js`, `progress/card.js`):
- **The current champion**: THE CHAMPION LOOK + **×N on the seal** from the second crown — a small struck gold tab at its foot (`.vl-ch-n`, ~11 pt on the slim seal, ~20 on the full).
- **A past winner, for good**: a SMALL PLAIN crown beside the level (`crownMark` → `.vl-cr`) + ×N from two, in the level line's own ink — one flat colour, no gold, no glow, no seal, no motion, no frame.
- Out where THE CHAMPION LOOK is out: CUSTOMIZE's tiles, THE LAB, /admin's lists, the share pictures. A list that draws you from this phone's profile keeps `cw` beside `id` + `ch` (`board/view.js#myPub`).

## THE LEGENDS PASS — NO QUARTER + THE REAPER + THE SMOKE TUBE + ✦ PROPRIETOR ✦ (Dec 10 2026 — docs/harbor/passes/legends.md; the owner's decisions: docs/harbor/decisions.md "THE LEGENDS PASS")
- **NO QUARTER** + **THE REAPER** — two LEGENDARY cards on Grok's art (`Downloads\grok\military-cards\` — RAW ART OFF GIT), each with a LIVE FULL-CARD
  SMOKE built like INFERNO's flames (the whole bottom half edge to edge, wisps reaching higher — the LEFT RULE does not apply: the text reads the INFERNO
  way) + THE EYES (NO QUARTER: a slow pulse + a quick flare · THE REAPER: a heartbeat, then a bigger flare). Earned by the SERVER only, from the deploy on
  (no back-credit): NO QUARTER = 50 room-match wins · THE REAPER = 5 room-match wins in a row, each against 2+ other real players.
- **THE SMOKE TUBE** — a tube style: the emblem's neon wreathed in slow smoke; earned by a TRUE 30-night streak (no freeze / WIN IT BACK / outage day
  counts) — grandfathered as far as the server's records prove.
- **✦ PROPRIETOR ✦** on every full card the OWNER wears (the server-verified owner — ADMIN_PIDS), never a client flag.

## THE SMOKE GLOW (THE NO-RED PASS, Dec 10 2026 — docs/harbor/passes/no-red.md; earned: docs/progression.md "THE SMOKE GLOW")
THE SMOKE TUBE's NAME twin, epic. `js/vault/glows.js` GLOW_ART `glow-smoke` = `{ look: 'smoke', deco: 'wisp', n: 4, extra: ['sdrift', 'swisp'] }`
(`extra` — new: one-off pieces after the numbered ones); css/vault.css "THE SMOKE GLOW".
- **Two effects (the epic's count):** four SMOKE STRANDS rising off the name, each leaning right on a breeze (past the letters' end + into the
  plate's edge, where it can be seen) and fading, staggered 1.4 s over 5.6 s; + one long HAZE strand sliding behind the name and out past its end (11 s).
- **BEHIND THE LETTERS, NEVER OVER:** `.vg-smoke { isolation: isolate }` + `.vg-smoke > i { z-index: -1 }` — the strands paint above the plate,
  under the text; the letters keep their colour + a crisp dark edge (the text-shadow). A strand rises at most ~0.7 em, so a slim card's name near
  its top edge keeps its smoke on the card (the first cut rose 1.3 em and left BEN's gold card).
- **THE STRANDS ARE STATIC PICTURES** (an SVG data image: one curve in five stroke layers — a faint dark rim so it reads on a bright card (gold), then
  light-grey layers to a near-white core; a gradient MASK fades its ends) on HTML elements the compositor moves (transform + opacity only) — EMBLEMS + GLOWS
  MOVE ON THE COMPOSITOR: never an animated SVG element, no filter, no will-change. (Round radial puffs were tried first: they read as bubbles; behind
  a 3-letter name they were wholly hidden.) The smoke's tint: the names are always cream (#fff8ee) — the strands' light-grey is that cream's smoke.
- **STILL** (reduced motion, a LEGENDARY card's `.vg-still` — THE PROMINENCE RULE: the card leads —, the lab's STILL, CUSTOMIZE's grid `.vl-dr-still`):
  the moving pieces hidden, **`.vg-swisp`** = two still strands rising off the letters' top; in the grid scaled 1.5× (a static transform — no layer).
- **THE BUDGET:** `vault-bench.mjs` (MIX=samples, CPU=4, GPU) with all 8 strips wearing it (`WEAR=glow-smoke` — the lab's `&wear=glow-<id>`, new: one
  glow on all 8): 59.7 fps · p95 16.8 ms · busy 3.89 ms a frame (FIRE: 60 · 3.43; the samples' mixed glows: 59 · 3.81).
- Looks reviewed at 390 (the lab row: a 3-letter slim card on gold, a LEGENDARY slim card (still), the full card) + CUSTOMIZE's GLOW tab with a
  12-letter name (`fullcard-preview.html?dress=…&own=glow-smoke,…` — `&own=` new) + WebKit (`--wk`) + 1440: Downloads\NEON\no-red\glow\.
- The lab: n 242 (NEW by its number; a new item = v1, no LAB_V bump — THE LEGENDS PASS's call), its text in `api/_lib/lab-text.js`, first in the
  lab's glow mix (`lab-views.js` GLO).

## THE TWO GIFTS PASS (Dec 10 2026 — docs/harbor/passes/two-gifts.md) — PAID POOPER + ZARK LOPEZ · A SLIM CARD AT ANY HEIGHT
- **Two 1-OF-1 gifts** (GIFTABLE 20 + the owner's own): PAID POOPER (for DIMETIME — the stall-graffiti selfie: green gas bubbles that never cross his
  face, paint drips, the stall light cutting out to BLACKLIGHT) + ZARK LOPEZ (for ZACH — the saluting officer: the sunburst's rays turning BEHIND him,
  the outline breathing with them, the print's dots, the medals glinting in turn). Six new gift-engine layers (`stall` · `bubbles` · `paint` · `burst`
  · `print` · `glints` — js/fx/gift.js; their paths PURE in js/fx/gift-paths.js, the face rule tested: tests/two-gifts.test.mjs). A gift strip may name
  a `room` (js/vault/hero.js#ROOM) — the plate stops before a second feature left of the face (the graffiti). A gift spec may name its `stillT`.
- **A SLIM CARD AT ANY HEIGHT (the rule):** the renderer draws every slim strip as its 64-pt layout, scaled uniformly (fx/renderer.js#slotScale); every
  strip still is baked per logical width (kind `w` — no single-bake `l` strip still any more) and picked by the strip's ASPECT (a size container) —
  never stretched to a height. A NEW card with a strip effect: `wf` in js/vault/stills.js (its widths: stills.js#stillWidths — the narrow ones included).
  Proof: tests/strip-heights.test.mjs + `card-swap.mjs --height 46 | 72 [--size 280]`.

## THE SNAP + THE FINER NARROW STILLS (THE STALL FIX PASS, Dec 11 2026 — docs/harbor/passes/stall-fix.md; the owner's YES to THE TWO GIFTS PASS's OPEN FOR BEN 2)
A slim card at another height (the end board's 46 → 72 pt, HOLD'EM's 50, CUSTOMIZE's 60) now swaps INVISIBLY from its still to its first live frame.
The leftovers after THE TWO GIFTS PASS were three causes, not one:
- **THE WIDTH (THE SNAP — `fx/renderer.js#snapW` + `#layOf`):** an effect whose pieces COUNT by the width re-lays everything when one count steps —
  FLAME 30's coals are `round(w / 10.24)`: the end board's 72-pt strip is 220.4 logical pt → 22 coals, its 220 bake → 21, and the one extra coal
  shifted every flame + ember drawn after it on the same random stream (card-swap block 89). Finer steps alone can't close it (a count can step
  between ANY bake and the real width). So a strip whose card has PER-WIDTH stills (`vault/strip.js#fxOpts` carries them: `ws`) is laid out at
  the width of the still its box SHOWS — the generated CSS's own aspect pick (a baked width serves up to the midpoint with the next) — and
  stretched across the box exactly as that still is (100 % 100 %). Its first live frame IS the still, at any width.
- **THE CORNERS:** the still is clipped by the strip's own rounding (`.vl-mat::before { border-radius: inherit }`); the live canvas wasn't —
  at 46 pt the 64-pt layout's 12-pt corner is 8.6 pt, and its sliver showed past the strip's 12 (the worst blocks, 33 – 48, were the
  top-right corner). Now `.vl-strip > .fx-canvas { border-radius: inherit }` + the radius stays the BAKE's (12 in the 64-pt layout —
  `toLogical` no longer divides it by the scale): the laser's head sits by it (W − r), as baked.
- **THE SOURCE's code rain** at 72 pt (2.25 px a pt) read soft from its 2× still (mean 6.1): its strip stills are baked at 2.5× now.
- **THE FINER NARROW STILLS** (`vault/stills.js` W_LOW · W_LOW_FEW): every 10 pt from 200 (was every 20), the rich layers 210 / 225 / 240 / 255 /
  270 (was 220 / 245 / 270) — with THE SNAP they don't decide the match; they keep the stretch a still (and now the live strip) is shown at
  small: ≤ 2.5 % across (≤ 3.6 % for the rich layers), was ≤ 5.7 %. Bytes: assets/vault/still 17.88 → 19.92 MB in git (1,289 → 1,481 files:
  +276 bakes, −84 retired, THE SOURCE +0.32 MB) — tests/repo-growth.test.mjs's stills line; a phone fetches only the ONE still its strip's box
  picks. `node scripts/build-card-stills.mjs "<chromium>" --missing` writes only the stills not on disk yet.
- **Measured** (`card-swap.mjs --height`, mean ≤ 6 · block ≤ 30, nothing loosened) — strips over the limits, before → after, at 280 / 330 / 402:
  46 pt 16 / 13 / 31 → 0 / 0 / 0 · 64 pt 16 / 2 / 0 → 0 / 0 / 0 · 72 pt 7 / 12 / 3 → 0 / 0 / 0 (100 → 0 of 738); the phones' own widths 390 / 402 / 430
  + 1440 at 46 + 72 pt: 0; full cards at 402: 0 of 82; THE STRIP MATCH 330 / 402 / 430, moving + still: 0. Review sheets (still | first live
  frame | 0.3 s on): Downloads/NEON/stall-fix/review/sheet-h46-w402.png · -h72-w402 · -h46-w1440 · -h72-w1440.
- Seen on the way, not a card's: the strip's NAME rasterizes a half pixel differently once the canvas arrives (Chrome lifts the text over the
  composited canvas into its own layer, snapped to whole device pixels — the name sits at y 21.25 at 46 pt); ≈ 1 of a strip's mean, under every limit.

## THE TWO MORE GIFTS PASS (Dec 12 2026 — docs/harbor/passes/two-more-gifts.md) — CLEVER GIRL + MISSING TIME · A GIFT IS OFFERED · MEMBER Nº FIRST
- **Two more 1-of-1 gifts for BILL** (the names server-side; the code says "the rainy-fence card" / "the staring-visitor card"): their pictures +
  pieces from `scripts/build-two-more-gifts-art.py`, their motion as gift-engine layers (`js/fx/gift.js` — rain · storm · eye · breath · spark ·
  plate `crackle` · veins · galaxy · pull · aura · stare), their timelines PURE (`js/fx/gift-paths.js#strikeOf / flashAt / glintAt / sparkAt /
  stareAt / pullAt` — `tests/two-more-gifts.test.mjs`). The layers after `storm` read F.flash / F.glint; every layer of the stare card reads F.stare.
- **A LIGHT PLATE IS ALWAYS LIGHT WITH ALPHA** (never opaque on black): the effect canvas is transparent over the card's picture and the GL
  painter's 'lighter' (ONE + ONE) adds ALPHA too — an opaque plate hides the picture under it. Save the alpha lossy (`alpha_quality`) when it is big.
- **A CLIP that isn't convex = several convex subpaths** (`gift.js#sector`): the GL painter's stencil fills each subpath as a convex fan.
- **PAID POOPER's slim card v7:** no plate cap (THE TWO GIFTS PASS's `room` gone — `hero.js#ROOM` stays for a future card); DIMETIME's plate at
  its full size; LAB_V 2.
- **A GIFT IS OFFERED, NOT EQUIPPED** (the owner, Dec 12): `api/_lib/gifts.js#giftGive` grants (the item + the reveal) and never wears it; the
  reveal (`profile/gift-reveal.js`) offers EQUIP IT (the one pink main — the vault's own `style` equip) → EQUIPPED ✓, or KEEP MY CARD (quiet).
- **MEMBER Nº ON EVERY FULL CARD, ABOVE MEMBER SINCE** (the owner's mock, Dec 12): the rank → MEMBER Nº → MEMBER SINCE (`vault/full.js` + the plain
  card `progress/card.js`); THE PLAYER PAGE's answer carries `mn` (assigned by `members.js#memberNo` when missing) and every opener passes `no`
  (the page, the podium, the gift reveal, the owner's card, CUSTOMIZE, a room player's card). THE BOARD's ROWS + the friends lists' stranger
  cards still never carry it (they are not full cards).
- **ONE OWNER OF THE SLIM CARD (THE HARDENING PASS, Dec 13 — the inbox's ResizeObserver LOOP on /board):** the plate's step watched the plate + its
  rows and `ui/fit.js` watched the name; the step capped the plate (a hero's `max-width`), the fit shrank the name, the plate moved again INSIDE
  the same delivery (WebKit: "loop completed with undelivered notifications"). Now ONE observer watches the STRIP only (`vault/strip.js#watchStrip` —
  a box nothing inside it resizes) and lays the plate in ONE pass: the cap → the name's fit → the step (`layStrip`); `fitName(el, { lay })` keeps no
  observer of its own (its fonts + first-frame triggers run the whole layout). The first frame unchanged (strip-match 0 over at 402 + 330 still,
  card-swap 0 over). THE ONE-OWNER GUARD = harbor `stripfit` (every observer spied: no delivery may resize a watched box at its own depth or above;
  nothing inside a strip watched by a resizing observer; 0 loop errors — red on the old code). The FULL card keeps its own observers (no loop seen).
- **THE LATE SHEET (FREEFALL — THE WAKE WITHOUT FRAMES pass, Dec 16 — `docs/games/passes/freefall-wake.md`):** `vault/sheet.js#vaultSheet` stops
  waiting at 2.5 s, so on a busy phone / a slow line a strip can paint BEFORE `css/vault.css` applies — its plate laid UNSTYLED (~720 px tall) and the
  sheet's arrival changes the PLATE, never the strip THE ONE OBSERVER watches: the step line ran far below the card (a podium +467 px, MORE BELOW — the
  8-player FREEFALL E2E, red on the old code too). Now the sheet's own `load` (any loader's — captured at the document) lays every slim card on the
  page once more (`vault/strip.js`, the `load` listener above `watchStrip`); no new observer, nothing watched. Proof: `ffend-preview.html?…&latesheet=1`
  (`window.__lateSheet()`) — old code 719 px steps + 440 px of scroll after the sheet, new 60 px + 0 (`freefall-play.mjs --wake` · `tests/vault-late-sheet.test.mjs`).

## THE SAY CHEESE PASS (Dec 15 2026 — docs/harbor/passes/say-cheese.md) — SAY CHEESE, a 1-of-1 LEGENDARY gift
- **The card** (`card-gift-cheese`, material `g-cheese`, art `cheese`; the NAME server-side only — `api/_lib/catalog.js` + `lab-text.js`; the
  shipped code + CSS call it "the Dec 15 gift"): the owner's approved Grok art AS IS (`Downloads\NEON\art-src\say-cheese\` — RAW ART OFF GIT) →
  `scripts/build-say-cheese-art.py` → `assets/vault/gift/cheese` (the picture, 140 KB) · `cheese-strip` (the slim card's own picture, 43 KB) ·
  `cheese-flash` (the burst + sparkles, LIGHT WITH ALPHA, 10 KB) · `cheese-hero` (his solid cut-out — the soft halo dropped, so redrawing him
  never doubles the glow, 40 KB) · `cheese-wink` (a 64×64 patch of his own yellow from between the eyes — the eyes MEASURED on the hero layer:
  left (775, 298), right (897, 285), 47×47 + an 8 px shadow; 1 KB). 1 OF 1 + the rainbow gem, never FOUNDING MEMBER, the name bottom-right,
  GIFTABLE (/admin → GIFTS), OFFERED never equipped, NEW in /lab (n 251 strip, 252 full — v1, no LAB_V).
- **The motion** (gift-engine layers in `js/fx/gift.js` — `snap` · `cheese` · `runs` + glints; their timelines PURE in `js/fx/gift-paths.js`,
  `tests/say-cheese.test.mjs`): THE FLASH every 5–7 s (a little random, deterministic per seed) — the burst pops from 0.85 in 0.06 s, 10–16
  white / gold sparkles fly out of his centre, the whole card's light lifts, all faded by ~1 s; HIM — a 0.32 s squash-and-stretch on each flash
  (never under his own size; he is redrawn OVER the flash light, so his face stays clean) and a ~0.15 s WINK between flashes; THE DRIPS — 4–6
  slow neon runs at a time from real smiley bottoms, a round bead at the tip, then fading, kept off the plate, the foot, the name corner, NEON
  SPEAKEASY and the tag (`gift-specs.js#CHEESE_NO` — tested); THE GLINTS — one or two four-point stars at a time on the wet paint. THE SLIM CARD
  (THE LIVE LANE) = the pop + the sparkles at its own hero (the strip picture's own mapping) + glints, the burst clipped off his face; no drips,
  wink or bounce. Reduced motion = the approved picture. THE INVISIBLE SWAP: 15 stills `assets/vault/still/card-gift-cheese-*` (card-swap 0 over,
  strip-match 0 over).

## THE GIFT CHECK (THE TRIM + GIFT PASS, Dec 16 2026 — docs/harbor/passes/trim-gifts.md) — the record, the states, EQUIP FOR THEM, SHOW AGAIN, THE REVEAL MADE KID-SIMPLE
The owner gave his 1-of-1 SAY CHEESE and could not tell if the player ever saw the offer: `giftSeen` stamped the line entry and cleared the line once
all were seen — nothing lasted.
- **THE RECORD** (server-written only — `gifts/` is DURABLE, no client rule): the gift's own lock `gifts/{card}` = `{ pid, at, by }` + **`seenAt`** +
  **`choice`** ('worn' | 'kept') written when the reveal is CLOSED BY THE PLAYER (`api/_lib/gifts.js#giftSeen` — the phone says `c`: WEAR IT →
  'worn', LATER → 'kept'; 'worn' is believed only when the profile wears the card — `core/gift-cards.js#giftChoice`; an old phone's word-less
  close = what it wears) + **`eq`** `{ at, by }` (EQUIP FOR THEM) + **`again`** (SHOW AGAIN's time). A SHOWN-AGAIN reveal's close writes the
  record again (the latest).
- **THE STATES** (`core/gift-cards.js#giftState` + `#giftStateLabel`, PURE): **WAITING** (an unseen entry in `ppriv/{pid}/gq` — or the old single
  slot — whatever the record says: "WAITING — shown again" after SHOW AGAIN) · **SEEN <when>** · **SEEN <when> · WORN** · **SEEN <when> · KEPT**, and
  **WORN NOW** whenever the player's profile wears it (`profiles/{pid}/cd`), whatever the record says. A gift given BEFORE the record (Dec 16): its
  line still queued = WAITING; its line gone = SEEN with no date ("SEEN (before the record began)").
- **/admin → GIFTS** (`js/admin/admin.js#givenRow`): the GIVEN cards first, the newest on top; each says **TO name#tag · MEMBER Nº nnnn · GIVEN <when>**
  (through `giftList` — owner-only; never a pid on screen), its state tag (amber WAITING · blue SEEN / KEPT · green WORN) + a green **WORN NOW**
  tag, "YOU EQUIPPED IT FOR THEM <when>", and the owner's two buttons, each behind a confirm **SHEET** (`ui/sheet.js` — never a pop-up a phone can lose):
  - **EQUIP FOR THEM — THE OWNER's OVERRIDE** (the owner, Dec 16 — HIS button only; "OFFERED, never equipped" stands for everyone else):
    `giftEquipFor` (ADMIN_PIDS — the admin gate) — the card must be given AND in that player's items; refused when already worn (`worn`) or done
    once (`done_once` — after it, what they wear is theirs). The write is their own EQUIP IT's (`profiles/{pid}/cd` + the old finish id `f`
    retired): their next load wears it (the slim card, the full card, the stills); CUSTOMIZE YOUR CARD changes it any time. Audited
    (`giftEquipFor`). A reveal still waiting plays next open already on **EQUIPPED ✓** + DONE (`giftCheck`'s `on`).
  - **SHOW AGAIN**: `giftShowAgain` queues a SEEN gift's reveal once more (`{ id, at, again: true }` in their line); refused while it waits
    (`waiting`). Audited.
- **THE REVEAL MADE KID-SIMPLE** (`profile/gift-reveal.js`): **YOU GOT A GIFT** + the CARD's NAME big in gold (`giftCheck` now carries `name` — theirs:
  ITEM NAMES ONLY TO OWNERS) + ONE OF ONE · FROM THE HOUSE, on a dark backing (the title's own words never show through); the card flips in; ONE
  big **WEAR IT** (the pink main, xl — it IS EQUIP IT) → EQUIPPED ✓; a small **LATER** (= KEEP MY CARD; after WEAR IT: NEXT GIFT › / DONE). Read at
  390 / 402 / 430 + 1440 (`tests/integration/e2e-gifts.mjs` checks the headline, WEAR IT and LATER all on screen, ≥ 44 pt).
- **IT CAN'T BE MISSED**: a reveal CLOSED BY SOMETHING ELSE — a match starting (`room-city.js`'s `closeAll`), a kick, another full card opening — is
  NOT seen: `vault/full.js` tells `who.onClose('forced' | 'replaced')`, the reveal sends no `giftSeen`, the line stops, the gift plays again next
  open. Before this pass the match start's `closeAll` closed the reveal AS SEEN. `/api` down at the open (no `giftCheck` answer) = nothing shown,
  nothing marked — the next open plays it (both proven in the E2E).
- **WEAR IT — the one exception to EQUIP, NOT WEAR** (LOBBY 2.0 A's player-text rule — `tests/lobby-2a.test.mjs`): the owner's own words for the
  reveal's big button (Dec 16 — "ONE big WEAR IT … it IS EQUIP IT"); every other player-facing label still says EQUIP (the lab's line too).
  /admin's WORN / KEPT / WORN NOW are owner-only words.
- **THE NAME CASE**: a username made only of symbols (":]") — `parseTag(':]#5061')`, `nameKey` = ":]", the tag key `tags/:%5d/5061` (`encodeKey`
  escapes "]"), `boardName` shows it as typed; /admin's row, the reveal's card (`tests/trim-gifts.test.mjs`, the /api suite, the E2E).

## THE RULES FROM CLAUDE.md (moved Dec 16 — THE TRIM: the text CLAUDE.md held, verbatim)
- SLIM CARDS EVERYWHERE A PLAYER LIST SHOWS — only through `ui/strip-board.js` (never a second strip system); every place 1 / 2 / 3 = THE DECO MEDALS (`ui/medal.js`).
- THE YOU ROW (CITY H2): YOUR card in EVERY slim-card list = ONE breathing pink glow (`ui/strip-board.js#markMine`); no list keeps its own "me" box / edge / tint → docs/vault.md.
- THE LIVE LANE (lists = baked STILLS, ≤ 3 live strips) · THE STRIP MATCH (a slim card's material frames its picture as its effect does) → docs/vault.md "THE RULES FROM CLAUDE.md (moved Nov 18 — CITY I …)".
- EMBLEMS + GLOWS MOVE ON THE COMPOSITOR (`js/vault/emblem-art.js` — never a CSS animation on an SVG element); THE PROMINENCE RULE is the budget.
- A FULL CARD ON TOP HOLDS EVERYTHING BEHIND IT — every full card through `vault/full.js#openFullCard`.
- THE CARD LAYOUT RULE (`js/vault/layout.js`) + THE CARD TEXT STANDARD; THE SLIM-CARD LONG-NAME STANDARD (`config.js#NAME_MAX` 12); THE HERO-SPOT RULE (`js/vault/hero.js`).
- NO BLACK TILES: a card drawn in code = a baked still (`js/vault/stills.js` + `node scripts/build-card-stills.mjs`); a SLIM card at ANY height = its 64-pt layout scaled, its still picked by ASPECT (`fx/renderer.js#slotScale`) → docs/vault.md.
- THE INVISIBLE SWAP (THE CARD + TAP FIX): a still IS the first live frame, the motion at its own pace, never a blend (`card-swap.mjs` + `strip-match.mjs`) → docs/vault.md.
- THE SLIM-CARD LAYER (CITY PART 2): a CSS-art card whose effect ADDS a layer = stills kind `l` (the layer baked transparent over its picture until the effect paints) → docs/vault.md.
- THE GIFT CARDS: 1-of-1, given ONLY by the owner's `/admin → GIFTS` — OFFERED, never equipped (EQUIP IT / KEEP MY CARD); the DEV cards the owner's only; a MEMBER Nº is server-written, on EVERY full card above MEMBER SINCE → docs/vault.md.
- A pass that edits a lab item's art bumps `js/vault/catalog.js#LAB_V` + writes its line in `api/_lib/lab-text.js#LAB_CHANGES`.
