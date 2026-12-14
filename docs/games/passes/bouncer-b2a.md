# THE BOUNCER — B2a: THE GUESTS (Dec 14 2026 — Blender on the beelink, the seven guests + every prop as sprites, the front, THE READABILITY TEST)

B1's grey-box lab is done and live. This pass replaces its block people with the real guests: rendered OFFLINE in Blender at film
quality, packed as sprites, played by `/bouncer-lab`. B2b (the living street, the sign's neon art, effects, sound, the polish rounds)
is next — not this pass. The game's doc: `docs/bouncer.md` ("THE GUESTS — THE RENDER RIG"). The owner's decisions: `docs/games/plan.md`
"THE BOUNCER — B2a".

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched.

## OPEN FOR BEN
1. **PLAY IT ON YOUR IPHONE — AND TELL ME IF IT STRUGGLES.** The guests decode to ≈ 207 MB of pictures on an ordinary night (257 on
   HANDS NIGHT). The beelink holds 60 fps at 4 × CPU; **no iPhone was measured**. If the lab reloads itself, stutters as a guest
   steps up, or the phone gets hot: say which phone — the fix on file is decoding by need (≈ 120 MB), a B2b job. The LAB tab's panel
   shows your phone's own fps + PRESS → DRAWN.
2. **`/bouncer-lab?read` — YOUR READABILITY TEST.** A guest is flashed ¼ s, you tap what they had. Twenty-odd rounds in each mode
   (AT THE ROPE · AS THE NEXT GUEST), then COPY and paste the tally to the BOUNCER chat: every cell under 70 % is the next ban or the
   next re-render. The fresh-eyes reviewer's verdicts are already in (THE READABILITY TABLE); yours overrule them.
3. **VICTORIA + ELLIE CARRY THE FEWEST RULE PROPS** (the table's bans: Victoria no cap / headphones / tops / parrot / pink cuff · Ellie
   no hats / hoodie / tracksuit / colour cuffs). They are still in every line (sunglasses, the hand things, the VIP star, as
   troublemakers' decoys) — but if you would rather re-dress them (Victoria without the beehive, Ellie with her arms down and no
   denim jacket) than ban around them, that is a look call on two of your seven guests: say so and B2b re-renders them.

Nothing else is yours to decide; the calls below are yours to overrule.

## THE LINKS
- https://www.neonspeakeasy.com/bouncer-lab — the lab with the real guests (`?grey` = B1's block people)
- https://www.neonspeakeasy.com/bouncer-lab?read — THE READABILITY TEST on your phone (a guest flashed ¼ s → "which prop?"; its tally
  per prop × body has a COPY button: paste it to the BOUNCER chat)
- http://192.168.1.187:5190/bouncer-lab — the same on the beelink
- The pictures (never the repo): `Downloads\NEON\bouncer-b2a\` — `read\` = THE READABILITY SHEET (every rule prop on every body, at the
  rope + as the next guest, at 390 / 402 / 430 pt, 1 px a point), the lab's screenshots, `work\` = the masters + the rigged files.

## BLENDER
**Blender 5.3.1** (the latest stable; build 2026-12-08, hash 6dba84d904e6) — the official zip from download.blender.org
(`blender-5.3.1-windows-x64.zip`, 425 MB; its SHA-256 `7545c1e6…8005` matches the release's own list), unpacked to
`C:\Users\benja\tools\blender-5.3.1-windows-x64\`: no installer, no admin prompt, nothing on the PATH. Run headless
(`blender -b --factory-startup --disable-autoexec … --python …`): a downloaded .blend's own scripts never run. **Cycles renders on the
Radeon 780M (HIP)**: 27 s a full frame alone against 70 s on the CPU (two jobs at once: 40–60 s each).

## WHAT WAS BUILT
- **Step 0:** your Dec 14 decisions → `docs/games/plan.md` "THE BOUNCER — B2a" (commit f06037af).
- **GROUP 1 — THE RENDER RIG** (`scripts/bouncer-render/`, Python run by Blender; the whole chain is in `docs/bouncer.md`):
  - **The original's look on the Mixamo skeleton** — your call was mine to make: I bound the ORIGINAL meshes to the rig (not the
    rigged FBX's flat copies). Each original file's own meshes are frozen as they render in their rest pose (which IS a T-pose — no
    re-posing), with their own materials, particle hair, eyes; the 65-bone skeleton + its skin weights come from the delivery's
    `*-rigged.fbx`, fitted to the original (all seven within 2 mm) and carried over by the nearest surface. The proof beside the look
    test: `Downloads\NEON\bouncer-b2a\` (the mock-ups against `bouncer-ingame-mockup-v2.jpg`).
  - The Mixamo clips play on every guest by bone name, in world space (no baked actions). The camera is the game's (the eye 1.25 m,
    level, 1.5 m from the rope guest); the light is the target look (a warm key from behind us, a magenta rim one side, a cyan rim the
    other, a dim night-blue world; AgX; transparent film). One recipe, one seed: the same run renders the same pixels.
- **GROUP 2 — THE SPRITES** (the numbers: THE SPRITE SIZE, below):
  - **Seven guests × 23 body frames** — `n-idle` · `r-idle` (THE SHOW: the right arm raised) · `rl-idle` (both) · WALK UP × 6 · TURNED
    AWAY × 7 (the dismissive gesture × 2 → the turn → four steps off left) · LET IN × 7 (the fist pump × 2 → the turn → four steps right).
  - **Every prop as its own layer on every body** (the body a holdout): cap · cowboy hat · headphones · the neon shutter shades ·
    umbrella · skateboard · balloon · boombox · glow sticks · phone (lit) · ticket · parrot · the four cuffs (green STUDDED · pink
    STRIPED · blue RIDGED · orange PLAIN) · the gold VIP band with its big star — and the troublemaker's nine traits (mohawk spikes ·
    afro · pigtails · round glasses · moustache · face paint · scarf · bow tie · gold chain). The rule props are cut bigger than life
    and get a thin bright edge; the traits get none.
  - **The four outfits** (leather · hoodie · Hawaiian · tracksuit) as MATERIAL SWAPS painted over each guest's own torso + sleeves.
  - **THE FRONT:** brass posts + a red velvet rope (clipped shut + three unclipping frames) and the brick doorway (ambientCG
    Bricks097) with real reveals, a steel frame, warm bar light on its face and the street's neon on its inner sides.
  - **PHIL'S PLAIN TEE** (the inbox, 9:00 am): the Union Jack is gone; the tee is rendered near-white + once more alone a frame, and
    the GAME multiplies a colour into that layer at load (six colours in the manifest, none of them an outfit's) — easy varieties
    of the same guy, without one more render.
- **GROUP 3 — THE READABILITY TEST:** THE SHEET (`read_sheet.py`) · `/bouncer-lab?read` · the fresh-eyes verdicts → THE BAN TABLE
  (`tuning.js#BAN` + `BAN_T`, obeyed by the line generator, tested) — THE READABILITY TABLE, below.
- **GROUP 4 — THE LAB SHOWS THEM:** `/bouncer-lab` plays with the real guests in front of Grok's STILL street (flattened — B2b brings
  the layers alive), the doorway in front; `?grey` = B1's view. THE METER'S NUMBERS, below.
- **Credits:** the seven Blender Studio lines + every prop's line → ☰ → CREDITS (`js/ui/credits.js`) and the lab's panel (the lab has
  no ☰) — `js/games/bouncer/credits.js`.

## THE READABILITY TABLE
THE SHEET: `Downloads\NEON\bouncer-b2a\read\` — `<390|402|430>-<body>-rope-1/2.jpg` + `-next-1/2.jpg`: every rule prop on every body, at
the rope and as the next guest, the game's own screen at 1 px a point. THE FRESH-EYES REVIEWER (a subagent that did not build the
pass) judged all 28 sheets at 430 + the lab's screenshots against `bouncer-ingame-mockup-v2.jpg`: **R** reads in ¼ s · **W** weak ·
**F** fails. Round 1's verdicts AT THE ROPE, and what was done about each (✕ = BANNED from the line: `tuning.js#BAN`; → = fixed at
the source and re-rendered):

| prop | snow | rain | victoria | ellie | rex | jay | phil |
| --- | --- | --- | --- | --- | --- | --- | --- |
| cap | R | R | W ✕ | W ✕ | R | R | R |
| cowboy hat | R | R | R | W ✕ | R | R | R |
| headphones | R | R | F ✕ | R | W → | R | W → |
| sunglasses | R | W → | F → | R | W → | R | R |
| leather jacket | W ✕ | R | F ✕ | R | R | R | R |
| hoodie | R | R | W ✕ | W ✕ | R | W ✕ | R |
| Hawaiian shirt | R | R | F ✕ | R | R | W ✕ | R |
| tracksuit | R | R | W ✕ | W ✕ | R | W ✕ | R |
| umbrella | R | R | R | R | R | R | R |
| skateboard | R | R | F → | W → | R | F → | W → |
| balloon | R | R | R | R | R | R | R |
| boombox | R | R | W → | R | R | W → | W → |
| glow sticks | R | R | R | R | R | R | R |
| phone | R | R | R | R | R | R | R |
| ticket | R | R | R | R | R | R | R |
| parrot | R | W → | F ✕ | R | W → | R | F → |
| green (studded) | R | R | R | W ✕ | R | R | W → |
| pink (striped) | R | R | W ✕ | F ✕ | R | R | F → |
| blue (ridged) | R | R | W → | F ✕ | R | R | W → |
| orange (plain) | R | R | W → | F ✕ | W → | R | F → |
| VIP (gold star) | R | R | R | R | R | R | W → |

- **THE BAN TABLE that came out of it** (`tuning.js#BAN` / `BAN_T`; the line steps a guest to the next body, no die spent — tested over
  400 nights): **snow** ✕ leather (black over his own dark tee) · **rain** bans nothing · **victoria** ✕ cap · headphones · parrot (the
  beehive) · all four tops (her dress + pearls stay over them) · pink (pink on pink) · no hair trait, no round glasses (her own round
  eye make-up reads as glasses), no face paint · **ellie** ✕ cap · cowboy hat (the ponytail lifts them off her head) · hoodie ·
  tracksuit (teal / blue over her own denim jacket) · the four colour cuffs (they sit behind her hand) · no hair trait · **rex** no
  afro (a brown ball behind his quiff) · **jay** ✕ hoodie · Hawaiian · tracksuit (a narrow chest behind the rope; his own top IS a
  white track jacket) · **phil** ✕ the four colour cuffs (his raised hand tucks at the collar: a cuff is a thin ring seen edge-on —
  round 2; his VIP star reads). The VIP band is banned on nobody. An outfit a body never wears is not packed either.
- **FIXED AT THE SOURCE (the → cells + the review's systemic MUST FIXES), all re-rendered:**
  - *The translucent box round a prop over groomed hair* (five guests' sunglasses, Victoria's headphones) — a prop's layer was rendered
    with the hair as a holdout, and strands as a holdout leave a haze of alpha over the whole crop. Every prop is now rendered with the
    hair OUT of the scene (a prop is drawn over the hair: it reads first), and the pack's bright edge is made from the prop's solid
    shape only.
  - *The sunglasses were not a visor* — the black visor sat behind the brow and the face cut holes in it. It now stands 3.5 cm off the
    eyes, opaque, no wider than the face.
  - *The tops were told apart by colour alone* (hoodie vs tracksuit: a tritan player can't) — each got a SHAPE: the leather jacket a
    biker's slanted zip + a pale collar, the hoodie a real hood rolled behind the neck (+ its cords + pocket), the tracksuit ONE wide
    white band along the top of each sleeve (the thin stripes had vanished on three guests).
  - *Pink / orange cuffs lost on bare skin; shapes only seen face-on* — every cuff is wider with a dark rim on both edges.
  - *The VIP star was pale cream* → gold. *The ticket was the phone's pale twin* → golden with dark print. *Headphones' red cups in
    ginger hair* → cyan (the sign's own colour). *Pigtails read as ears* → electric-blue bunches with tails.
  - *Skateboard / boombox behind the rope on a short guest* → both held up at the fist. *The parrot off a broad guest's screen* → it
    sits by the neck. *Phil's wrist on the jamb* → his raised wrist comes in. *The balloon as big as a torso, the umbrella in the
    sign* → the balloon is smaller on a shortened string; the umbrella is cut down until its top, as the camera sees it, is under the
    sign. *The same guest at the rope and next* → the line never repeats a body twice in a row when another fits.
  - *The doorway hid a raised hand* → thinner jambs (0.80 m of the rope plane shows, was 0.75).
- **AS THE NEXT GUEST** (round 1; the best case — a slim guest at the rope): umbrella · balloon · glow sticks · phone pre-read on every
  body; hats on most; the tops and cuffs mostly do NOT (a narrow next guest is behind the rope guest's arm). THE CAMERA IS 1.25 m UP:
  a short next guest behind a broad one is behind their shoulder — the layout check measures every ordered pair (the median pair
  shows the whole skull; `jay behind snow` is the one pair under half). Pre-reading is a bonus; the rope is where a guest is judged.
- **ROUND 2 (the re-rendered cells, looked at again at 430 on the rebuilt sheet):** the sunglasses are a black visor on every body —
  Victoria's now read over her fringe (F → R) · headphones are cyan with a band clear of the hair on Rex + Phil · the tops have their
  shapes (the slanted zip, the hood, the hem) · skateboard + boombox are at chest height on Victoria, Ellie, Jay, Phil · Phil's parrot
  is beside his head (F → R) · the umbrella's first re-pose put its rim across five guests' eyes → it now takes the longest shaft
  that still fits under the sign: over the head, the face clear, on all seven · **Phil's colour cuffs still read as thin rings → BANNED**
  (his star reads) · Victoria's skateboard stands at the screen's edge with her hand on it (W, kept). Round 2 was MY second look, not
  a second fresh pair of eyes — the owner's `?read` tally on his phone is the next judge.
- **THE PHONE STAYS IN THE RULES:** R on all seven bodies at the rope and as the next guest (the brief's drop-out rule did not fire).
- **KNOWN, NOT FIXED IN B2a (B2b's list — none blocks a call at the rope):** the sign's icons are still B1's drawn busts, in other
  colours than the sprites (cowboy hat, skateboard, boombox) — the sign's neon art is B2b's · Ellie's arms hang wide (her rig's rest
  pose shows through the idle) and her ponytail is a big plume · Phil's plain tee shows a seam the print used to hide · the scarf's
  hanging end is a flat bar · Snow + Rain are a different studio style from the Sprite Fright five (the delivery's own note) · a
  guest's own look can echo a prop (Victoria's round eye make-up, Jay's white track top, Ellie's watch) — the bans above remove the
  cases that touch a rule · props are not gripped finger by finger.

## THE SPRITE SIZE vs THE BUDGET
**7.23 MB shipped, in 39 files — under your ≤ ~12 MB target.** Nothing is fetched by the site itself: only `/bouncer-lab` asks for
`assets/bouncer/`. THE PER-GAME BUDGET got a `bouncer` line (`tests/integration/game-budget.json`; `tests/bouncer-lab.test.mjs` holds it).

| what | on the wire | when |
| --- | --- | --- |
| the seven bodies (`<guest>.webp`: 2 standing frames at full size + 6 walk + 10 exit frames) | 3,304 KB | always |
| the props every night can show (`-p`: hats, shades, cuffs, the VIP band, ticket, parrot, the nine traits) | 1,067 KB | always |
| Phil's tee layer (`-t`) | 265 KB | always |
| the front (the street still 179 · the doorway 23 · the posts + rope, 4 frames 130) + `guests.json` 87 | 419 KB | always |
| **an ordinary night's first load** | **4.94 MB · 19 files** (215 ms from the local server) | |
| HANDS NIGHT's two atlases a guest (`-rl` both arms up · `-ph` the six hand things) | 1,131 KB | HANDS NIGHT only (6.04 MB in all) |
| the outfits (`-o`: 18 body × outfit overlays — the banned ones are not packed) | 1,046 KB | JACKET NIGHT only |

A guest costs 0.7 MB (Jay) to 1.35 MB (Phil, with his tee layer) all told.

**THE NUMBER TO WATCH IS NOT THE WIRE, IT IS THE MEMORY.** Every pixel of an atlas is 4 bytes once the phone has decoded it, and all
seven guests are in the line at once: **≈ 207 MB decoded on an ordinary night · 257 MB on HANDS NIGHT · 239 MB on JACKET NIGHT** (the
budget's `decodedMb` / `handsMb` / `jacketMb`: 218 / 270 / 252). It started at 473 MB; what brought it down: a standing frame stored
ONCE (the rope's + the line's), the walk at 0.4 and the exits at 0.3 of full size with their four side steps stored as two, props at
0.85 (the big hand things 0.8), outfit overlays cut to the garment at 0.75, a tighter packer (never a sheet taller than 4,096 px),
the tee's source released once its copies are made, two tee colours instead of four. **NOT MEASURED: a real iPhone** — a recent one
should hold it; an old one may not. **What a further cut would cost:** DECODING BY NEED (the line is known 8 parties ahead: keep ~4
bodies decoded, ≈ 120 MB) is a day of B2b work and needs a stall-free hand-over · storing the rope's frames at 0.9 saves ≈ 15 MB and
costs sharpness on the 430-pt phones · 3 × sprites (true iPhone density) would be 2.25 × everything.

Render cost (the beelink, one job at a time): a body frame ≈ 27 s, a prop layer 2–8 s, an outfit frame ≈ 28 s — a guest start to
end ≈ 15 min; the whole cast with props + outfits ≈ 2 h. A DRAFT (`--draft`) of a guest ≈ 2 min.

## THE METER'S NUMBERS
The beelink — Chromium on its GPU, 390 × 844 @3, the canvases at 2, the SPRITE view, all seven guests in the pack:
- **4 × CPU, a bot at the door for 20 s:** the busiest night (PAIRS ALL NIGHT, late, DOWNPOUR) **59.8 fps** · frame p95 16.8 · p99 16.9 ms
  · 2 of 1,168 frames over 20 ms; a plain night from the start **60.0 fps** · p95 16.8 · p99 16.9 · 0 of 1,170. (B1's grey boxes: 59.9 / 60.0.)
- **PRESS → DRAWN:** p95 **1 frame** (30.2 ms from the page hearing the press, six real CDP taps while the pack was still being
  decoded behind them; 16 ms in B1's idle page). Your iPhone's own number is on the panel.
- **Garbage in play** (Chromium's allocation sampler, a bot calling 1.7 guests a second): the lab's own code makes **0.6 KB of objects a
  second** (B1: 0.6) — sprites are decoded AHEAD (`createImageBitmap`), every table is a typed array, nothing is built in a frame.
  Boxed numbers (Chromium only): 22.6 KB a second (B1: 17 — a guest is now a body + up to five prop sprites, each with a scale). The
  heap grew 0.52 – 0.54 MB in 20 s.
- **The first load** (the local server): an ordinary night **19 files · 4.94 MB · 215 ms**, HANDS NIGHT 33 files · 6.04 MB; the page says
  "LOADING THE GUESTS…" with a bar until every atlas is decoded — no sprite is ever decoded in the play loop. A load that fails says so
  and the grey boxes play.
- **The layout** (k = pt a metre at the rope): 390 × 844 → 421.2, the horizon at 519.7 pt · 402 × 874 → 437.0 / 537.5 · 430 × 932 → 467.4
  / 572.1; the sign's bottom 208 pt on all three; a 1.70 m guest has 0.29 – 0.33 m of head-room; the rope guest fills 61 % of the
  height; 0.80 m of the rope plane shows between the doorway's jambs.
- NOT MEASURED: a real iPhone (OPEN FOR BEN 1). WebKit here proves the page, the sprites and the engine's hashes, never a frame time.

## CALLS I MADE (yours to overrule)
- **The original meshes on the rig** (not the original materials on the rigged FBX): the delivery's rigged copies are decimated and
  flat; the originals keep their film materials, eyes and groomed hair.
- **Mixamo's "Reaching Out" is not THE SHOW.** At the rope the screen is 0.95 m wide: a reach leaves it. THE SHOW = the right fist
  raised beside the face, the wrist toward us — one pose that shows the cuff / the VIP band and holds every hand prop. `hand-raising`
  is not used either.
- **Fewer frames than "6–8 a move":** 23 body frames a guest (idle × 3 arm states · walk × 6 · two exits × 7, the exits' four side
  steps stored as two). Every stored frame is decoded memory on the phone; a raised-arm guest (and anyone in an outfit) walks up on
  their standing frame + a small bob.
- **Sprites at 2 ×, not 3 ×:** 904 px a metre = the rope guest at full sharpness on the lab's 2 × canvases at 430 pt (B1 capped its
  canvases at 2 × for 60 fps). 3 × would be 2.25 × the bytes and the memory.
- **Props are ONE sprite each, hung on a bone's anchor** (not a layer per frame): on its own frame a prop is pixel-exact with the
  body as its holdout; on a walk / exit frame it rides the head / the hand (it turns and scales, it does not re-render).
- **The cast's sizes:** Snow × 0.925 (nobody over ~1.72 m: the head-room is the sign's), Ellie × 1.12, Jay × 1.18 (their props read
  at the rope). Jay's bucket hat + shades + chain, Rain's scarf and Ellie's neckerchief are off by default: the game hands those out.
- **The engine's TEXTURE is cut to head / face / wrist** (torso, hand things, parrots only on their own night): their sprites are only
  fetched that night. `LOG_V` 2. The sim after it: rookie 48 s · casual 59 s · decent 82 s · sharp 2:45 · the ace 6:54 — the curve
  did not move (the bots read only tonight's props).
- **The troublemaker's traits** are the engine's nine, built here; the brief's "mohawk bodies / the big beard" were the old Quaternius
  set's. A mohawk is a blade from the front: ours is a fan of spikes.
- **Phil's tee:** TWO colours a session for now (crimson / purple by the guest's hue; the manifest lists six) — a tinted copy is a
  whole decoded atlas (≈ 20 MB). Lifting it is B2b's decode-by-need.
- **Variants** (hair / skin / outfit colours a body): NOT built beyond Phil's tee — every variant is another decoded atlas or another
  tint layer; the tee's mechanism (a near-white garment + a layer the game colours) is the template for more.
- **The next guest stands 0.24 of the width out** (B1: 0.28) and a pair 0.14 to each side (0.215): the doorway takes the edges.
- **The street is ONE flattened still** of Grok's layers (signs lit) — B2b unflattens it.
- **`scripts/serve.mjs` learned `.webp`** (the local server sent octet-stream).
- **The final push carries the ci tag** (a game pass; the harbor suite is untouched).

## THE TESTS THIS PASS RAN (the beelink; every server it started is stopped — see the end)
- **Unit** `node tests/unit.mjs`: **3,674 green** — new / changed: THE BAN TABLE (400 nights × 300 guests; the table bit for bit; never
  the same guest twice in a row when another fits), THE PACK ON DISK, THE PACK IS COMPLETE, the outfits packed = the outfits not
  banned, THE PER-GAME BUDGET's bouncer lines, the lab's 13-module graph, THE READABILITY TEST's page as source.
- **The lab E2E** `tests/integration/bouncer-lab.mjs` (a plain `serve.mjs` on :5197): load · pack · grey · read · cards · input · run ·
  replay · layout **170 / 170** · shots **120 / 120** (15 screens × 390 / 402 / 430 / 1440 × 900, no page error, no 404) · speed + alloc
  **10 / 10** (alone, on a quiet machine) · webkit **9 / 9**.
- **THE PAGES LOAD** (`kit/page-loads.mjs`, fresh emulators + `serve.mjs --emu`): **26 / 26**, `/bouncer-lab` in Chromium + WebKit.
- **THE SIM** (600 seeds, `--houses=1`): rookie 48.2 s · casual 59.2 · decent 82.1 · sharp 164.5 · the ace 414.4 (B1: 48.2 · 58.6 · 83.3 ·
  164.7 · 426.8); no house rule flagged.
- NOT RUN (untouched): the rules tests, the `/api` tests, the smoke test's games, every game's E2E, the harbor suite.
- **REDS MET — none carried.** All were this pass's own, met on the way and fixed at their cause:
  - *the layout check, with the real pack:* a balloon and then the umbrella IN the sign (anything held toward the camera is taller on
    screen than its metres say — both are now clamped by the camera's own projection); small hand things and Phil's cuffs behind the
    doorway's jamb (thinner jambs, the fan / ticket / phone lean in, Phil's wrist comes in, the queue stands further in).
  - *THE PACK IS COMPLETE:* Ellie's anchors were gone — two render jobs of one guest had overwritten each other's `anchors.json`
    (docs/testing.md has the rule now).
  - *the "next guest reads behind" check* measured sprite boxes (Ellie's ponytail made every pair fail): it now measures every ordered
    pair from the guests' own skull + shoulder measures and names the pairs under half.
  - *the screenshots' run* met a 404 once: I had re-packed the art under it (my own rule: no edits under a running browser test) —
    re-taken clean on the final pack.
  - *THE PAGES LOAD* first ran before the emulators were up (started from the wrong folder): four sign-in pages failed for that
    reason alone; re-run on ready emulators: 26 / 26.

## THE INBOX
- Read at the start (nothing for B2a), after Step 0, at 9:00-ish mid-pass (**PHIL'S PLAIN TEE** had arrived — built as its own group,
  before Phil's final frames were rendered: nothing of the Union Jack was ever committed), and before the final tests.
- This pass's OPEN FOR BEN entry is appended (re-read first, append only).

## THE CLOUD
- **At the START:** `gh run list` — the last tagged push (B1's second run, 6253b62b) was GREEN on tests, harbor (15 jobs) and the
  deploy. Nothing red to carry in.
- **THIS PASS's ONE tagged push** (the ci tag): its result is the last line of this section (added after the run, docs only, no tag).
- **THE RUN (45f02391): tests GREEN** (the unit + whole-match simulations' five jobs, the rules + /api + smoke job — 8 m 17 s) **· the deploy GREEN** · harbor skipped (a ci-tagged push runs no harbor; the city was not touched). Live, checked: `/bouncer-lab` 200 · `/assets/bouncer/guests.json` 200 · `rex.webp` served as `image/webp`. One cloud run of the pass's two; nothing red, nothing re-run.

## THE SERVERS
This pass's own — a plain `serve.mjs` on :5197, the emulators + `serve.mjs --emu` on :5173 — are all stopped by PID. The preview
server on :5190 (yours, for the tappable link) was stopped and started again from this checkout (it now knows `.webp`), left RUNNING.
Blender: no process left.

