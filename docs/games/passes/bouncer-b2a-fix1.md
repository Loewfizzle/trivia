# THE BOUNCER — B2a-FIX 1: FAIR TO JUDGE (Dec 14 2026 — the props body by body, nothing covers what you judge, fair misses + the timer, the sign's icons, the troublemaker)

B2a shipped seven rendered guests — and the owner could not judge them fairly on his iPhone: props sized from the HAIR, twice life
size, floating; pairs and leavers over the guest at the rope; a miss card over the thing he had missed; no timer. B2a's own 120 shots
and its fresh-eyes reviewer had passed all of it: **a shot that RENDERS is not a shot that is RIGHT.** This pass is judged on one
thing: can a player judge the guest fairly, at real phone size, unzoomed. The game's doc: `docs/bouncer.md`. The owner's decisions:
`docs/games/plan.md` "THE BOUNCER — B2a-FIX". The spec was the inbox's "2026-12-14 12:05 pm" entry (its eight points are closed below).

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched.

## OPEN FOR BEN
1. **THE NEXT GUEST IS GREY NOW — nearly always.** You asked for "only the NEXT guest in colour, and clearly apart". The doorway is
   0.78 m wide: with the rope party inside it, a NEXT guest's props are almost never clear of them (0 – 2 of 2,274 next guests in the
   cover test), so the rule "in colour only when clear" makes the NEXT guest a grey silhouette in practice — you judge ONE party, and
   nobody else's prop is ever beside them. If you want to SEE who is next in colour all the same: `/bouncer-lab?next=colour` is B2a's
   behaviour for an A / B on your phone. Say which.
2. **NO BIG BEARD, NO AFRO** (you asked for a big beard): both were built twice and failed the tile-by-tile review twice ("shaving
   foam", "a napkin", "a brown ball hat"). Six traits ship: mohawk · bandana — round glasses · moustache — scarf · bow tie. A groomed
   beard is a modelling job; say if you want it in B2b.
3. **THE BAN TABLE GREW** (below): Phil holds nothing and wears no colour band; Victoria + Jay wear no top; Ellie, Rex and Phil never
   stand in a pair. 131 body × prop pairs are left (every prop on at least three bodies). If a body you like is too bare, name it.
4. **NO iPHONE WAS MEASURED** (still): the pack decodes to ≈ 197 MB (240 on HANDS NIGHT, 242 on JACKET NIGHT) — a little under B2a.
   If the lab reloads itself or stutters as a guest steps up: which phone?
5. **PLAY IT** — the eight points of your 12:05 pm entry are closed below; the one thing only you can say is whether the misses now
   feel FAIR at your speed (the card names the call, the ring shows the prop, the rope's glow is your clock).

## THE LINKS
- https://neonspeakeasy.com/bouncer-lab — the lab (`?layout=old` = B2a's places, for an A / B)
- https://neonspeakeasy.com/bouncer-lab?read — THE READABILITY TEST on your phone
- The pictures (never the repo): `Downloads\NEON\bouncer-shots\b2a-fix1\final\` — `contact-sheet\` (THE CONTACT SHEET: every prop ×
  every body that may carry it, 136 tiles at 402 pt, 16 sheets + a PNG a tile), `live-shots\` (the 30), `verdicts\` (every round's
  tables); the same set again in `Downloads\NEON\bouncer-b2a-fix-input\after\`. Each round's own sheets + shots: `contact-r1 … r7`,
  `shots-r1 … r7` beside it; `lab-shots\` = the lab's 60 every-screen shots.

## WHAT THE EVIDENCE REALLY WAS (the real causes — three of the named failures were not what they looked like)
- **"HEADPHONES: two blue teardrop horns with no band" (Phil, Jay)** = not headphones: the troublemaker trait **PIGTAILS** (B2a made
  them electric blue — the headphones' own cyan), which any guest could carry (12 % a guest an area). **"A GOLD HORSESHOE + GOLD DISC
  at the neck" (Victoria, Rex, a hoodie guest, a back-queue Phil)** = the trait **GOLD CHAIN** — no ban leaked: it was a trait, drawn
  twice life size, in the VIP's gold. Both traits are GONE (so is FACE PAINT): a trait may never read as a rule prop.
- **"THE GOLD STAR blob at the hand"** = the VIP band: B2a put an 16 cm star in FRONT of the band, toward the camera. It is a gold
  wristband now, with a 9 cm star badge ON it.
- **ben-11 → ben-12 ("the sign flipped under TOO SLOW")** are two NIGHTS: the house rule's mark on the sign is "=" in one and "★" in the
  other (it is painted once a night), and it rains in one only. The engine never changed a rule under the buzzer — `step()` returns
  before the schedule is read while the line stands; a change that is due starts on the first tick after the next party stepped up
  (now a test, in both clocks). What WAS wrong: the card said "they don't match the sign (…)" over the guest, and the sign flickered
  half a second later — together it read as "the rule changed under me". The card now names the call, sits off the guest, and the
  test holds the order: card → next party → flicker → new rule.
- **Everything else was real**, and had ONE root: `bn_fit.py` measured a head from `max(skull top, HAIR top)` and "the most forward
  point of the head" (Rain's brow: her moustache sat over her eyes), sized every rule prop "bigger than life" with floors
  (`max(0.95, …)`), and a glTF object ignores `rotation_euler` (it turns by quaternion): every tilt B2a asked for was silently dropped.

## WHAT WAS BUILT
- **Step 0:** your decisions → `docs/games/plan.md` "THE BOUNCER — B2a-FIX" (commit 4677ea41).
- **GROUP 1 — THE PROPS, BODY BY BODY** (Blender on the beelink; the chain: `docs/bouncer.md`):
  - **THE MEASURES** (`bn_fit.py`): per body, from the rig, WITHOUT hair — a 4 mm grid of rays cast from in front that pass THROUGH
    hair, lashes and brows: the face's box (brows → chin, cheek → cheek), each eye's visible box, the nose's tip, the nose's base,
    the upper lip + how much room it has, the chin, the jaw; the skull (its top, its hat band, the crown's widest, the ears); the hand
    (palm + fingers, its width); the wrist's own cross-section (its middle + two half-widths — the joint line runs 4 cm off Rain's
    arm). Stored next to the anchors (`guests.json` → `m`, and `parts[frame]`: where each part lands on the three standing frames).
  - **Every prop re-fitted + re-rendered REAL SIZE** (`bn_props.py`) — the named failures, one by one:
    · *shutter shades:* the black visor is gone — the slats on the face, face-width (× 1.12), on the eyes, as tall as that body's eyes need.
    · *headphones:* ONE look — the band is stretched to the SKULL (never the hair), the cups keep their shape and sit ON the ears.
    · *cowboy hat:* on the skull, sized from the head's WIDEST (the skull, the face, the jaw — Phil + Rex); hair that stands over
      it → banned (Victoria, Ellie, Jay).
    · *cap:* on the skull, its peak turned 48° + dipped: a peak in silhouette, not a bowl. (B2a's tilts were never applied: a glTF
      object ignores `rotation_euler`.)
    · *phone / ticket / glow sticks:* the real things' sizes (15 cm · 15 × 6.5 cm · 21 cm sticks), in the hand, at the chest —
      **the raised arm is re-posed** (`bn_guest.reach`): the hand in front of the shoulder, the forearm upright; never in front of the
      face. A held thing sits in the hand's own SKIN (`bn_props.grip`): on five of the seven the hand's joints run 3 – 8 cm off the
      hand they move (Rain's phone "floated beside her fingers" — the review's round 4); Rain's + Snow's hand moved out a little.
    · *wristbands:* a terry SWEATBAND built round the arm's own cross-section just above the wrist — wrist-sized, one clear colour;
      its mark is PRINTED on it (green dots · pink stripes · blue checks · orange plain): B2a's studs read as a spiked bracelet, its
      toothed rim as a poker chip. *VIP:* a wider GOLD band with its star on it.
    · *boombox:* a compact one (40 × 29 cm) by its handle in front of the chest — or ON THE SHOULDER against the head for the three
      whose raised hand is beside the face (Victoria, Jay; Ellie's is banned — the review's round 5). *skateboard:* 80 cm, upright
      at the side. *balloon:* 28 cm. *parrot:* the model is a figurine on flat ground, its toes splayed 18 × 20 cm — no shoulder is
      a flat 18 cm, the outer foot stood on air (rounds 5 + 6): its feet GRIP now (drawn in under the body to 6 cm) and each is set
      down on the skin measured under it, the legs taking up the slope.
    · *umbrella:* open, the whole of it, over the head — only its shaft is shortened to the body, never the canopy squashed.
    · *round glasses:* a lens an eye, as big as that eye; *moustache:* on the upper lip, between the nose's base and the mouth — or
      not at all (`NoFit`: Ellie 4 mm, Jay 0 mm of lip). *bow tie:* 12 cm, VIOLET (no rule prop's colour), at the collar, under the chin.
    · *outfits:* OPAQUE — the overlay's alpha is a rendered GARMENT MATTE (the garment as plain white, everything else a holdout);
      B2a kept "what changed against the plain frame" and a mint hoodie near a cream jumper "did not change". The leather jacket lost
      its pale collar band (it read as the guest's own top showing through).
  - **THE AUTOMATIC CHECK** + **THE CONTACT SHEET** — below.
- **GROUP 2 — NOTHING COVERS WHAT YOU JUDGE** (`view.js`): **THE FIT** — the party at the rope (bodies + everything they wear, from the
  pack's own boxes) is inside the doorway's 0.78 m: a wide guest stands a step back (Phil about × 0.79 — never
  under 0.5) and is shifted so both edges are in; **a pair stands side by side with a 4 cm clear gap**, as big as the two fit, never
  over 0.7 × (the smallest party in 2,880: × 0.64); a party walks up THE MIDDLE; **the leavers go off BEHIND the front party**
  (the "boombox at the rope guest's hip" was a let-in guest walking out IN FRONT of the next one); **the NEXT guest is in colour only
  when their head + props are clear of the rope party** — else a grey silhouette without props (in practice: nearly always grey — OPEN FOR BEN 1). Engine: a pair's two bodies fit the
  doorway (`WIDE` / `PAIR_WIDE`: Ellie, Rex, Phil come alone) and there are no pairs on HANDS NIGHT.
- **GROUP 3 — FAIR MISSES + THE TIMER:** THE MISS CARD is a slim card right under the sign (low, over the rope, when the party reaches
  up to the sign), its big line THE RIGHT CALL from what the guest has / has not (`night.js#explain`): "COWBOY HAT → LET IN", "NO
  COWBOY HAT → TURN AWAY", "LEFT GUEST: NO CAP → TURN AWAY", "VIP STAR → LET IN", "BANNED TONIGHT → TURN AWAY"; the view RINGS the
  deciding prop on the guest (dashed where a missing one would be). THE TIMER = the rope's glow, draining from both posts to the
  middle with the engine's own window; its last third red AND thicker.
- **GROUP 5 — THE REVIEW** (below): seven rounds; what each round failed was fixed at its source or banned, the pack re-rendered.
- **GROUP 4:** the sign's icons = the props' own sprites on a grey bust (`view.js#signCell`) · the traits (below) · BANNED TONIGHT's
  title kept to the middle of the street (it ran into the HOTEL sign) · "A PAIR: BOTH MUST PASS" = a foil text line, no box.

## THE AUTOMATIC CHECK, RED FIRST
`tests/bouncer-fit.mjs#checkFit` — the unit test over `assets/bouncer/guests.json`; by hand `node scripts/bouncer-render/fit_check.mjs`.
Per body × prop: the prop's SOLID box against the body's own part (measured without hair) — real size · on the right part · its share
of the face · or banned (`nofit` must be banned; what is not banned must have its sprite).
- **RED on B2a's pack** (git's own `assets/bouncer`, with the new measures laid beside it): **152 wrong lines over 158 pairs** — among
  them, word for word: `rain · moustache: over the eyes` · `snow · green: 20.8 cm across at the rope (wrist-sized: the wrist is 10.2
  cm)` · `snow · sunglasses: covers 57.8 % of the face` · `snow · cowboy: 2.7 × the head's width at the ears`.
- **RED on this pass's own first full pack too** (11 of 163 — the check found what my eye had passed): boomboxes over three faces,
  Victoria's hair 11.8 cm over her hat, Jay's parrot on his hip, Phil's bow tie on his chin, his umbrella across his face … each fixed
  at the source or banned. And again after the review (headphone cups 10–21 cm under the ears on all seven): the check was
  tightened FIRST (red), then the cups moved.
- **GREEN:** `✓ THE AUTOMATIC CHECK: 131 body × prop pairs checked, 0 wrong` on the final pack (it went red four more times on the way: the held things once they followed the hand's real skin — Rain's glow sticks over 14.8 % of her face —, Snow's glow sticks at 4.2 % against a 4 % share; each fixed at the pose, never at the number).
- **THE COVER TEST, RED FIRST** (`--only=cover --layout=old` = B2a's places with the new pack): **4,222–4,242 wrong over 2,880
  parties** at each of 390 / 402 / 430 (parties past the doorway, pairs overlapping). New layout: **0**.

## THE BAN TABLE (after this pass)
`tuning.js#BAN` (props) + `BAN_T` (traits) — a body never wears these; the line steps the guest to the next body (no die spent). What the
rig can not fit (`nofit`), what THE AUTOMATIC CHECK fails and what the tile-by-tile review fails is banned here, never shipped wrong.

| body | props it never wears | why | traits it never carries |
| --- | --- | --- | --- |
| **snow** | cap · leather | a cap on the skull leaves his quiff standing through it (review r2) · black leather over his dark tee (B2a) | — |
| **rain** | — | (she wears anything: the walk to the next body always ends) | — |
| **victoria** | cap · cowboy · the four tops · parrot · the four colour bands | a hat sits on the SKULL: her beehive stands 12 cm over it (the check) · her dress stays over every top (B2a) · no shoulder beside her face · her own black bangles are on her wrists: a band sits up her forearm (review r1) | mohawk · round glasses (her own eye make-up reads as them) · bow tie (lost under her necklaces — review r2) |
| **ellie** | cap · cowboy · hoodie · tracksuit · parrot · boombox | a hat her head's size is wider than the doorway + her ponytail · teal / blue over her own denim (B2a) · a parrot floats beside her neck (review r1) · a boombox on her shoulder hangs beside her head, her fist on its speaker (review r5) | mohawk · moustache (4 mm of upper lip: `nofit`) · bow tie (real size it is as wide as her chest — review r4) |
| **rex** | headphones | a hair-thin hoop on his narrow, tall head (review r3) | bandana (the same red glance as a cap) · round glasses (white rings on small white eyes) · moustache (a speck) — review r3 |
| **jay** | cap · cowboy · the four tops · parrot | his hair stands through a hat (review r1) · his chest is at the rope's height: a top is behind the rope (the cover test) · no shoulder beside his long face | round glasses · moustache (0 mm of lip: `nofit`) · scarf (his neck is at the screen's bottom edge — review r2) |
| **phil** | every HELD thing (umbrella · skateboard · balloon · boombox · glow sticks · phone · ticket) · the four colour bands | his short open hand, out beside him, holds nothing: things float by it (review r1) | mohawk (a pink tiara on his quiff — review r2) · round glasses (`nofit`: his eyes are 44 mm apart) · scarf (no neck) |

Lifted since B2a: headphones on Victoria (a band over the skull now) · the colour bands on Ellie (on the wrist now). The VIP band is
banned on nobody. **Ellie, Rex and Phil never stand in a pair** (their width) and **Victoria + Ellie + Jay + Phil carry few rule props** —
they are still in every line (sunglasses, the VIP star, as rule-breakers who "have none"). 131 body × prop pairs are left; every prop
and every trait is still carried by at least THREE bodies (the unit test holds that).

## THE REVIEW (the fresh-eyes reviewer — it decides "done")
Two kinds of reviewer every round, each a FRESH agent that had seen nothing: one on THE CONTACT SHEET (tile by tile), one on the 30
LIVE SHOTS (402 pt at 3 ×: every family, pairs, layer 5, the miss cards, a rule change, BANNED TONIGHT, the VIP). The brief = the 22
named failures + your twelve phone shots as "before" + "a previous review said 'looks fine' and passed all of this". A verdict a
tile / a shot; every FAIL fixed at its source or banned; the next round on fresh renders. **Seven rounds; the last one: zero FAIL.**
The full tables: `Downloads\NEON\bouncer-shots\b2a-fix1\final\verdicts\` (and `...\bouncer-b2a-fix-input\after\verdicts\`).

| round | the contact sheet | the 30 live shots | what it failed → what was done |
| --- | --- | --- | --- |
| 1 | 175 tiles: 131 PASS · **44 FAIL** | 19 PASS · **11 FAIL** | the afro + the big beard on every body ("a brown ball hat", "shaving foam") → both traits dropped · Jay's hats, Victoria's bands, Ellie's parrot, Phil's held things + bands + scarf → banned · the cowboy hat's size, the headphone cups under the ears, the glow sticks, the VIP band's star, the leather's pale collar → rebuilt · Ellie's own blue watch (read as a blue wristband) → hidden · the sheet itself placed the guests wrongly → it is placed by THE FIT now |
| 2 | 146: 137 · **9** | 22 · **8** | the VIP star too big + brass-yellow → smaller, satin gold · the orange band read as skin → deep orange + a dark rim on every band · the bow tie the colour of a neck → violet · Victoria's bow tie, Jay's round glasses + scarf, Phil's mohawk, Snow's cap → banned · headphones a wide hoop → sized over the ears (the check: ≤ 1.3 × the ears) |
| 3 | 141: 136 · **5** | 28 · **2** | the pink band washed out → deep pink, dark stripes · Rex's headphones, bandana, moustache → banned · the cowboy hat on Phil + Rex → from the head's widest |
| 4 | 138: 137 · **1** | 28 · **2** | Ellie's bow tie (as wide as her chest) → banned · Rain's phone "floats beside her fingers" (both shots) → the real cause: the hand's joints run 3 – 8 cm off the hand's skin on five bodies; held things are placed on the skin (`grip`), Rain's + Snow's hand moved out |
| 5 | 137: 136 · **1** | 28 · **2** | Ellie's boombox (her fist on the speaker, the box in the air) → banned · Rain's parrot "stands on a flat line in the air" (both shots) → set down on the shoulder under her hair's overhang |
| 6 | the 4 parrot tiles: 2 · **2** | **30 · 0** | the parrot's outer foot still over air on Rain + Rex (the model's toes are splayed 18 × 20 cm) → the feet GRIP + each is set down on the measured skin |
| **7** | the 4 parrot tiles: **4 · 0** | **30 · 0** | — (eight weak passes are listed in `review-r7.md`: none shows a named failure) |

Rounds 6 + 7 re-judged the tiles that had changed (the parrot's four) and ALL 30 shots; the other 132 tiles of the final sheet are the
pixels round 5 passed. A reviewer's PASS was never taken for a tile my own eye doubted: the automatic check went first every time.
What the review can NOT say: how it feels on your iPhone at your speed (OPEN FOR BEN 5).

## THE SPRITE SIZE vs THE BUDGET
The target: the whole pack within 12 MB on the wire. THE PER-GAME BUDGET's bouncer lines (`tests/integration/game-budget.json`) were
LOWERED to this pass's numbers + headroom — nothing raised.

| | B2a | B2a-FIX 1 | the line |
| --- | --- | --- | --- |
| the pack on the wire (38 files) | 7.2 MB | **6.63 MB** | 7,100 KB |
| an ordinary night's first load (19 files) | 4.94 MB | **4.48 MB** | 4,850 KB |
| decoded — an ordinary night | 207 MB | **197 MB** | 204 MB |
| decoded — HANDS NIGHT | 257 MB | **240 MB** | 248 MB |
| decoded — JACKET NIGHT | 239 MB | **242 MB** | 250 MB |

Smaller although the outfits are opaque now (bigger overlays): the props are real size — far fewer pixels than B2a's bigger-than-life
ones. JACKET NIGHT alone is 3 MB over B2a (the opaque overlays), inside its line.

## CALLS I MADE (yours to overrule)
- **The afro and the BIG BEARD are not shipped** (OPEN FOR BEN 2). I built the beard twice (a brown bib + jaw wings; a silver skin
  grown on the jaw + a lobe) and the fresh-eyes reviewer read "shaving foam / a napkin / a ruff under a bare chin" on five bodies;
  the afro read as "a brown ball hat". A trait that can not be made right is not shipped wrong: SIX traits now, two an area
  (mohawk · bandana — round glasses · moustache — scarf · bow tie), twelve troublemakers.
- **THE NEXT GUEST in colour only when clear = grey in practice** (OPEN FOR BEN 1; `?next=colour` for the A / B).
- **The variety guard was re-stated.** Mid-pass I had set a floor of 120 non-outfit pairs; the last two bans (Ellie's bow tie + her
  boombox) left 119. The test now holds what the floor was for — every prop + trait on at least three bodies, every body with at
  least nine things — instead of a bare total. Named here because it is a check I changed on the way to green.
- **The wristbands keep a MARK each** (dots · stripes · checks · plain) — printed on the band: the site's COLOUR-BLIND rule (never by
  colour alone). You asked for "one clear colour": the colour is the band; the mark is on it.
- **The umbrella, the boombox and the hats are real size FOR THE BODY** — the guests are caricatures (Ellie's head is 34 cm wide,
  Rex's skull 10 cm at the brow): a hat is sized from its own skull.
- **No pairs on HANDS NIGHT** (unless the lab forces PAIRS ALL NIGHT): two open umbrellas side by side do not fit a 0.78 m doorway
  at a size worth judging — THE COMPATIBILITY TABLE's own reason, extended to every pair. Ellie, Rex and Phil never stand in a pair.
- **A wide guest stands a step back** (Phil × 0.79): the only way all of him — and what he carries — is inside the doorway.
- **THE MISS CARD stays up the engine's half second** (your buzzer); the card is two short lines, the ring pulses on the guest.
- **Ellie's own blue watch is gone** from her sprites (it read as a BLUE WRISTBAND on wristband night — the review). Rex's gold
  watch stays (the reviewer did not flag it; say so if it reads as a VIP band on your phone).
- **The sign's icons are painted at run time** from the pack's sprites (no new art files): a grey bust of a guest who wears the prop.
- **`?layout=old` and `?next=colour`** are new lab switches (the A / B of THE FIT; the NEXT guest always in colour).
- **LOG_V 3** (the traits, the bans + the pair rules change what a night shows). THE SIM after the last ban: rookie 47.7 s · casual
  58.3 · decent 81.9 · sharp 153.3 · ace 401 (p50, 200 seeds; before the review's bans: 47.9 · 59.2 · 82.1 · 164.4 · 419.7 — the
  same curve).
- **Groups 1–4 are ONE commit** (e4e2e54a): they share view.js, lab.js, tuning.js, night.js and both test files. Group 5 (the
  review's fixes, the final pack, the budget lines) is the next; the docs the last, tagged one.

## THE TESTS THIS PASS RAN
All on the beelink, on this pass's own servers (a plain `scripts/serve.mjs 5197`; for THE PAGES LOAD its own emulators + `serve.mjs --emu`).
- **Unit** (`node tests/unit.mjs`): **3,678 / 3,678** green (the whole suite, on the final tree). The three bouncer files: 37 / 37.
- **THE AUTOMATIC CHECK:** 131 pairs, 0 wrong (B2a's pack: 152 wrong of 158).
- **The lab E2E** (`tests/integration/bouncer-lab.mjs`, Chromium): load · pack · grey · read · cards · input · run · replay · layout ·
  cover · miss · timer **299 / 299** (PRESS → DRAWN p95 1 frame / 18.7 ms; COVER at 390 / 402 / 430: 2,880 parties, 606 pairs, 9,756
  face + rule-prop boxes, none covered, the smallest party × 0.64; `--layout=old` red: 4,222 – 4,242 wrong a size; TIMER: the drawn
  share = the engine's window within one tick; MISS: the card off the guest, the ring, the rule frozen, then the flicker) ·
  `shots` **120 / 120** (60 files, four sizes) · `review` 60 / 60 (the 30 shots) · `speed,alloc` alone on a quiet machine **10 / 10**
  (60.0 fps at 4 × CPU on the busiest night, 0 – 1 of 1,170 frames over 20 ms; the lab's own objects 0.7 KB / s) · `webkit` **9 / 9**.
- **THE PAGES LOAD** (`kit/page-loads.mjs`, Chromium + WebKit, the emulators): **26 / 26**.
- **THE SIM** (200 seeds): rookie 47.7 s · casual 58.3 · decent 81.9 · sharp 153.3 · ace 401.
- **Reds met on the way** (each fixed at its cause, none carried): PRESS → DRAWN 46.6 ms while Blender held the GPU (a timing run
  on a busy machine is not a measurement: re-run alone, 1 frame — docs/testing.md) · the unit suite's `file-hashes.json is current`
  twice (my own edit after the build: rebuilt after the LAST change) · the automatic check's reds above · my own variety floor
  (CALLS). `gh run list` at the pass's start: all green.

## THE INBOX · THE CLOUD · THE SERVERS
- **THE INBOX:** the "2026-12-14 12:05 pm" entry is marked done point by point (a DONE MARKS block) + this pass's OPEN FOR BEN entry;
  the two city entries (11:40 am · 1:06 pm) are the next CITY pass's and were not touched.
- **THE SERVERS:** every server this pass started is stopped (the plain server on 5197, the emulators + the `--emu` server for THE
  PAGES LOAD, by PID). The owner's preview server on 5190 was left running. No Blender process is left.
- **THE CLOUD:** ONE tagged push (the ci tag, on the docs commit). Its result is this log's last line.
- **THE CLOUD RUN IS GREEN** (run 49403525122 on 3fbe16df): tests — the five unit + whole-match jobs and rules + /api + smoke; the deploy watch green; harbor not run on a ci-tagged push. LIVE: /bouncer-lab, the new pack (`guests.json` v2) and `LOG_V` 3 answer 200 on the site. The plain server on 5197 was stopped after the push; only the owner's preview server (5190) runs.
