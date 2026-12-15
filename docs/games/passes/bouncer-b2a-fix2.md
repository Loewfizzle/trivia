# THE BOUNCER — B2a-FIX 2: THE SHIFT (Dec 14 2026 — fair to learn: a shift clock instead of a window a guest, a rule change its own beat, a 1.5 s miss, a gentle first minute, no straight opposite early, neon wristbands presented, exact words)

The owner played B2a-FIX 1 on his iPhone and could not play it: not enough time to see; the rule changed right as he tapped and was
always the opposite of before ("skateboard, no skateboard — you got that one wrong, and you can't even tell"); the wristband sometimes
barely visible; "CAPS" — cowboy hats too? The numbers agreed: a guest's window was 2.00 s, then 1.42 s from guest 6, 1.13 s from 14,
0.95 s from 24, 0.60 s from 104; a rule change was a 0.5 s flicker while the line kept moving. This pass makes the game FAIR TO LEARN.
It is a rule change: `LOG_V` 4. The game's doc: `docs/bouncer.md` ("THE STANDING RULES OF B2a-FIX 2"). The owner's decisions:
`docs/games/plan.md` "THE BOUNCER — B2a-FIX 2: THE SHIFT".

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched.

## OPEN FOR BEN
1. **PLAY IT ON YOUR IPHONE** — the bar is yours: does a first night feel fair now? The shift clock (60 s, +1 a right call, −5 + a
   strike a wrong one, running only while a guest stands at the rope), the rule's own 1.5 s beat with WAS: and FLIPPED, the 1.5 s miss.
   The bots say a slow reader (1.6 s a guest) loses about 0.6 s a guest and a rookie's run now ends on the CLOCK one time in five — the
   reviewers noticed "+1 never shows as a rise" for a slow reader. If it is too tight: `TUNE.addRight` (60 ticks) is the one number.
2. **"ONLY X" → "NO Y" still turns the call round for most guests** — your own Step 0 example (COWBOY HATS GET IN → NO BALL CAPS) does
   it: under ONLY COWBOY HATS a bare head is out, under NO BALL CAPS it is in. Every reviewer read the beat card fine (WAS: …, EVERYONE
   ELSE GETS IN), but four of them named it "the same feeling, softer". Keep it, or keep the same KIND of rule (ONLY … / NO …) through the
   gentle first minute?
3. **THE TROUBLEMAKER is a pure memory test** (shown once, 2 s, at the start — your design, kept). Two first-timer reviewers felt
   cheated when he matched the sign. A small "BANNED TONIGHT" reminder during the night — yes or no?
4. **WRISTBAND NIGHT's cast is four** (Snow, Rain, Jay, Phil): Victoria (her own black bangles), Ellie (a pale-blue denim cuff under the
   wrist) and Rex (his own metal watch + a royal-blue stripe beside the wrist) passed for a band and stay home that night. Re-render the
   three for it (hide Rex's watch, a sleeve on Ellie) in B2b?
5. **NOT MEASURED ON AN iPHONE** (still): the pack decodes to ≈ 197 MB (HANDS NIGHT 240, JACKET NIGHT 243) — B2a-FIX 3's memory fix.

## THE LINKS
- https://neonspeakeasy.com/bouncer-lab — the lab (a new night each run; THE SHIFT CLOCK top centre)
- https://neonspeakeasy.com/bouncer-lab?family=wrist — WRISTBAND NIGHT: the neon bands, presented
- https://neonspeakeasy.com/bouncer-lab?read — THE READABILITY TEST (the new bands are in it)
- The pictures (never the repo): `Downloads\NEON\bouncer-shots\b2a-fix2\` — `bar-r*\` (THE BAR: each round's review set), `verdicts\`
  (the reviewers' tables), `contact-final5\` (THE CONTACT SHEET's band tiles, the last round; `contact-r1 … final4` the earlier ones),
  `lab-shots\` (every screen at 390 / 402 / 430 / 1440), `bots-table.md` (the sim).

## WHAT WAS BUILT
- **Step 0:** the decisions → `docs/games/plan.md` (a79b34c3).
- **GROUP 1 — THE SHIFT** (f267a112; the engine + the tuning, pure, integers, 60 ticks a second):
  - **THE SHIFT CLOCK** replaces the window a guest had (no TOO SLOW): 60 s · +1 s a right call · +2 s a pair · a wrong call a strike
    AND −5 s · three strikes or the clock at 0 end it. It runs ONLY while a party stands AT THE ROPE (`PH_WAIT`) — and a call is taken
    only there (`canCall`); the walk is a fixed 0.6 s (its first 0.25 s the leaver going: `clear`), never on the clock.
  - **A RULE CHANGE IS ITS OWN BEAT** (`PH_RULE`, 1.5 s): it lands only in `next()`, between two parties — the line empty, taps
    ignored, the clock frozen — and the first rule of a run gets one too. B4's match clock lands a change that fell due at the next
    party's step (the latest one due).
  - **A MISS stops the game 1.5 s** (`buzz` 90).
  - **THE SCHEDULE:** the first change after 10–12 guests, then 10–15, late 7–11; one prop × 3 → the first combined rule (guest
    30–42) → one prop → the first FLIPPED sign (guest ≥ 50) → the mix. **No straight opposite before guest 40** (`night.js#turned`; a
    combined rule never turns the last sign's prop round); `sFlip` marks exactly the straight opposites.
  - **THE GENTLE FIRST MINUTE:** 20 guests of one-prop rules — no pair, combined rule, SAME AS LAST, dark sign, decoy or VIP; the
    troublemaker from guest 25; PAIRS ALL NIGHT from guest 20. EARLY FLIP never a day's pick (`H_NEVER`; the lab's OFTEN FLIPPED).
  - **AT MOST ONE extra thing a guest**; no round glasses / bandana on a night that can read sunglasses / a hat (`night.js#lookalike`).
  - **THE WORDS:** BALL CAPS, CELL PHONES (never "PHONES": headphones too?), whole names inside combined rules (LEATHER JACKETS,
    HAWAIIAN SHIRTS, GREEN WRISTBANDS).
  - **THE BOTS** read for a reading time AT THE ROPE (rookie 1.6 s · casual 1.1 s · decent 0.8 s · sharp 0.65 s · ace 0.5 s) and hurry
    when the clock is nearly out.
  - **The tests:** the engine + the sweep rewritten for the new rules (29 / 29), a test per new rule — the clock never runs in a walk,
    a beat or a miss; a change never lands while a guest is callable; no straight opposite before guest 40; nothing but one-prop rules
    before guest 20; FLIPPED marks exactly the straight opposites; one extra thing; the words.
- **GROUPS 2 + 3 — WHAT YOU READ + WHAT YOU SEE** (43562907; one commit — they share view.js, lab.js, view-grey.js and the lab's tests):
  - **THE WRISTBANDS** RED dotted · YELLOW striped · GREEN checked · BLUE plain: neon bands rendered emissive in Blender, 6.6 cm × 8 mm
    (B2a-FIX 1: 6.2 cm × 6 mm; Rain 0.9 of it — her thin wrist, THE AUTOMATIC CHECK's "wrist-sized"), the print DARK, graded to
    neon by the new `scripts/bouncer-render/neon_bands.py` (AgX washed a lit yellow band to peach — the VIP's own look), a halo of
    their own colour in the pack. **The VIP band** a deep AMBER: dark, matt and unlit in Blender, its star rendered in a KEY GREEN that
    the grade turns back into a pale star (a face the cyan rim lit mint-white was being kept white as "the star").
  - **THE WRIST IS PRESENTED** on WRISTBAND NIGHT: every guest lifts the wrist (the raised-arm frame — band, ticket or bare).
  - **The sign's dark icons** (leather jacket, sunglasses): a rim of light + a lift.
  - **A parrot that does not fit** was LEFT in the Blender scene: it stood in every later layer of that guest (Jay's bands). Fixed
    (`render_props.py`).
  - **THE HUD:** THE SHIFT CLOCK top centre (whole seconds, SECS, under 10 s it pulses red; +1 / +2 green, −5 red beside it); LEVEL n
    for the tier (no speed bar); the streak row tightened so the clock never touches it at 390.
  - **A RULE'S BEAT:** the sign dark, the card in the middle (TONIGHT'S FIRST RULE / NEW RULE, FLIPPED, the icons big, the words), then
    the sign lights. **THE MISS PAUSE:** the card + the ring held 1.5 s, nothing moves (the rain neither).
  - **THE LINE MOVES CLEAN:** a leaver gone in 0.25 s behind everyone; the next party waits `clear`, walks up the middle as a grey
    silhouette and takes its colours + props only once inside the doorway.
  - **The press queue:** a call only at the rope; a tap in plain view of the walk waits for it; a double tap is dropped.
- **GROUP 4 — THE BAR** (the bots' table + the first-time-player reviewer — below). What the review changed (each round's fixes in
  the table under THE REVIEW): ONLY X GET IN · NO Y + EVERYONE ELSE GETS IN · every combined rule ends GET IN · the beat card's BACK
  AGAIN + WAS: · "A PAIR: EACH ONE NEEDS BOTH" under a combined rule · NO colour band as texture (bands only on WRISTBAND NIGHT) ·
  Victoria, Ellie + Rex home on WRISTBAND NIGHT (`BAND_LOOK`) · TONIGHT's wrist line · NEVER TWINS + the last two parties' bodies
  avoided · no unnamed side prop in the first 20 guests · the clock's flash unclipped (`contain: paint` cut it), +1 0.7 s / −5 1.6 s ·
  the grey → colour switch quick · rain under the sign. And DECOY NIGHT's rate 18 → 13 % (the sim: the slower first minute made it 22 %
  shorter than the plain night for a rookie; B1 keeps every house rule within ± 20 %).

## THE BOTS (THE BAR — 500 seeds a bot, the night's own house rule; `node scripts/bouncer-sim.mjs --seeds=500`)
| who | lasts p10 · p50 · p90 | guests p10 · p50 · p90 | ends: 3 strikes · the clock · 30:00 | first 20 guests ≤ 1 strike |
| --- | --- | --- | --- | --- |
| `ace` | 8:54 · **23:18** · 30:00 | 424 · **1105** · 1424 | 69 % · 0 % · 31 % | **100 %** |
| `sharp` | 3:12 · **7:04** · 14:06 | 134 · **293** · 585 | 100 % · 0 % · 0 % | **99.6 %** |
| `decent` | 1:40 · **3:22** · 6:15 | 62 · **127** · 230 | 100 % · 0 % · 0 % | **98.4 %** |
| `casual` | 1:30 · **2:58** · 5:25 | 46 · **93** · 170 | 100 % · 0 % · 0 % | **98.2 %** |
| `rookie` | 1:32 · **2:36** · 3:54 | 36 · **62** · 97 | 77.4 % · 22.6 % · 0 % | **95 %** |

The bar: rookie ≤ 1 strike in the first 20 guests on ≥ 90 % of seeds — **95 %** ✓ · casual's median run ≥ 2:00 — **2:58** ✓ · the
ace runs long — **23:18**, 31 % reach 30:00 ✓. Every house rule within ± 20 % of the plain night (300 seeds; the widest: rookie DECOY
NIGHT −15 %, VIP RUSH −14 %). A rookie's run now ends on the CLOCK one time in five (a 1.6 s read loses 0.6 s a guest): the
clock is a real limit for a slow reader, never for a fair one.

## THE REVIEW (the fresh-eyes reviewer, playing a FIRST-TIME player — it decides "done")
THE BAR's set (`--only=bar`, 59 live shots at 402 × 874 @3: a rookie bot's first 25 guests — every guest at the rope, every other
walking up, the first rule's beat, the first change's beat, a miss — + a FLIPPED beat, pairs, the troublemaker, a combined rule, late,
WRISTBAND NIGHT). Each round TWO NEW reviewers, each playing a first-time player with your complaints verbatim, five questions a shot
(the deciding thing · the rule in force · could a change surprise my tap · anything covering · the clock).

| round | first 25 guests (40) | later + WRISTBAND NIGHT (19) | what the FAILs were → what changed |
| --- | --- | --- | --- |
| 1 | 3 FAIL | 3 FAIL + 2 soft | "COWBOY HATS GET IN" read as "welcome too" · a returning rule labelled NEW · a texture band raised over a face · Victoria's bangles = a band · "HOODIES + NO PARROTS" the one sign without GET IN → ONLY X GET IN, every combined rule ends GET IN, BACK AGAIN, WAS:, bands down off WRISTBAND NIGHT, Victoria home, a short grey → colour switch, rain under the sign |
| 2 | 1 | 4 | a lowered texture band floated beside the guest (×4) · THIS RULE AGAIN over FLIPPED · twins → no colour band as texture at all, NEVER TWINS, the last two parties' bodies avoided, FLIPPED always NEW RULE |
| 3 | 23 (one bug) | 3 | the +1 / −5 CLIPPED to a dash by `contain: paint` (it read "−1") · the lowered wrist behind a post → no paint containment, 20 px, EVERYONE ELSE GETS IN, WAS: on every change, TONIGHT's wrist line |
| 4 | **0** | 3 | a pair split one prop each read as "between them they have both" · a fading +2 → "A PAIR: EACH ONE NEEDS BOTH", the flash held then cut |
| 5 | **0** | 1 | Ellie's pale-blue denim cuff under a bare raised wrist + a ticket on ONLY BLUE WRISTBANDS → Ellie home that night, no unnamed side prop in the first 20 guests |
| 6 | **0** | 1 (borderline) | Rex: a royal-blue stripe beside the raised wrist, his own watch on the other → Rex home that night, the +1 0.7 s (the −5 1.6 s) |
| 7 | (clean ×3) | **0** | — |

**Zero FAIL in the last round of both halves.** Every reviewer's table: `Downloads\NEON\bouncer-shots\b2a-fix2\verdicts\bar-r1 … r7.md`.
What they kept saying that is NOT a fail (yours / B2b's): the cast is small (the head night's ban table leaves four hat-wearers); the
mohawk reads as a pink crown; Ellie's ponytail flies across the DINER sign; the sign's red ✕ through a small cap; LEVEL + the score +
the house mark ("2") unexplained; the first VIPs also wore the rule's hat (the star never decided); the yellow band reads as stacked
bangles; HOODIES vs a zip track top; the miss card wraps "TURN / AWAY".

## THE WRISTBANDS' CONTACT SHEET (THE AUTOMATIC CHECK + five fresh-eyes rounds, 27 tiles: the four bands + the VIP on every body)
THE AUTOMATIC CHECK: 131 body × prop pairs, 0 wrong (Rain's thicker band failed it first — 10.2 cm across her 5.4 cm wrist: fitted at
0.9, never the check loosened). The rounds: 1 FAIL (Ellie's VIP washed to cream) → 2 (Ellie + Phil's VIP: peach on pale skin) → 1
(Ellie's VIP: a mint-white face — the grade kept it as "the star") → 1 (the same) → **0** (the key-green star). Round 1's yellow looked
peach / tan (the reason for `neon_bands.py`). Notes kept for B2b (not fails): Ellie's marks read as slits at her 0.89 ×; Jay's band is
the biggest (a chunky cuff over his sleeve); Rain's hangs loose; Phil's VIP band reads a little flat.

## CALLS I MADE (yours to overrule)
- **A call only AT THE ROPE.** The clock runs only while a guest stands there; a call during the walk would cost no time at all. A tap
  made while the guest walks up in plain view waits for the rope (≤ 0.35 s); a double tap's second tap is dropped (B1's THE LOCK).
- **The first rule gets its own beat too** ("TONIGHT'S FIRST RULE", 1.5 s after BANNED TONIGHT): a first-timer reads it before anyone
  walks up.
- **The order of the layers:** one prop × 3 (guests 0 · ~11 · ~23) → the first combined rule (30–42) → one prop → the first FLIPPED (≥ 50).
- **"FLIPPED" = any prop of the last sign turned round** (a one-prop sign reversed, or a combined rule's prop) — a combined rule is never
  allowed to turn one round by the back door (it picks another prop / keeps the polarity).
- **On WRISTBAND NIGHT everybody lifts the wrist**, band or not: the band — or the bare wrist — is always where the eye is.
- **CELL PHONES** (not PHONES): HEADPHONES are texture on HANDS NIGHT. **Whole names in combined rules** (LEATHER JACKETS + NO
  PARROTS): the sign's long-word size takes them.
- **The colours' patterns** follow the order you listed them: RED dots · YELLOW stripes · GREEN checks · BLUE plain.
- **The VIP band is a deep AMBER**, matt, its star pale: next to a lemon neon yellow band it is never one look.
- **LEVEL n** replaces the speed bar (the tier now raises the points only).
- **DECOY NIGHT 13 %** of guests (was 18): every house rule within ± 20 % of the plain night.
- **The bots' reading times** (1.6 · 1.1 · 0.8 s as you set; sharp 0.65 s, ace 0.5 s mine).

## THE TESTS THIS PASS RAN
All on the beelink: a plain `scripts/serve.mjs 5173` (this pass's; the lab makes zero server calls) and, for THE PAGES LOAD, this
pass's own emulators + `serve.mjs 5176 --emu`.
- **Unit** (`node tests/unit.mjs`): **3,684 / 3,684** on the final tree; the three bouncer files **43 / 43**.
- **THE AUTOMATIC CHECK:** 131 pairs, 0 wrong. **THE CONTACT SHEET** (the bands): five rounds to 0 FAIL.
- **The lab E2E** (Chromium, the final tree): load · pack · grey · read · cards · input · run · replay · layout · cover · miss · beat ·
  clock · walk **307 / 307** (PRESS → DRAWN p95 1 frame / 16.8 ms; COVER 2,880 parties × 3 sizes, none covered; WALK 5,604 frames × 3
  sizes, nothing over a face or a rule prop, 66 leavers gone at 0.32 s; BEAT 6 changes, never under a callable guest) · `--line=old`
  **RED** as it must be (24 / 27: props behind the jamb on the walk up, leavers at 0.33 s) · `shots` **144 / 144** (72 files at 390 · 402 · 430 · 1440, the beat, FLIPPED, the walk + the end card new) · `speed,alloc` **10 / 10**
  (59.8 – 60.0 fps at 4 × CPU, 0 – 2 of ~1,170 frames over 20 ms; the lab's own objects 0.4 KB / s) · `webkit` **9 / 9** (Node =
  JavaScriptCore on 40 nights) · `bar` 19 / 19 a round.
- **THE PAGES LOAD** (`kit/page-loads.mjs`, Chromium + WebKit, the emulators): **26 / 26**.
- **THE SIM** (500 seeds): above. `gh run list` at the pass's start: all green.
- **Reds met on the way** (each fixed at its cause, none carried): the old E2E's holds waited for a guest the line never brought
  (the line moves only on a call now) · the sign-fit check still put GET IN on the first line · the clock check read the clock, then
  tapped (it runs between) · PAIRS ALL NIGHT on HEADWEAR NIGHT under the test's 38 % once twins come alone (37 %; the line set at 34 %
  with its reason) · a "call after the end" on a run that reached the ceiling · `file-hashes.json` after every asset / js change.

## THE INBOX · THE CLOUD · THE SERVERS
- **THE INBOX:** read at the start, after each group's commit and before the final tests — nothing new for THE BOUNCER (the two city
  entries of 11:40 am + 1:06 pm are the next CITY pass's). This pass's OPEN FOR BEN entry is appended.
- **THE SERVERS:** every server this pass started is stopped (the plain server on 5173, the emulators + the `--emu` server on 5176 —
  by PID). The owner's preview server on 5190 was left running. No Blender process is left.
- **THE CLOUD:** ONE tagged push (the ci tag). Its result is this log's last line.
- **THE CLOUD RUN IS GREEN** (run 49443368634 on 0802dce4): tests — the five unit + whole-match jobs and rules + /api + smoke; the deploy watch green; harbor not run on a ci-tagged push. LIVE: /bouncer-lab answers 200 and serves `LOG_V` 4. The plain server on 5173 was stopped after the push; only the owner's preview server (5190) runs.
