# THE BOUNCER (NOT a game yet — B1: THE LAB · B2a: THE GUESTS · B2a-FIX 1: FAIR TO JUDGE · B2a-FIX 2: THE SHIFT)

A DAILY game + a live ROOM match, id `bouncer`: first person at the speakeasy's door at NIGHT; TURN AWAY (the left half) or LET IN (the
right half) by a door rule that keeps changing; THREE STRIKES or THE SHIFT CLOCK at 0 end the run. The owner's decisions: `docs/games/plan.md` "THE BOUNCER
(Dec 13–14)". The passes: **B1 THE LAB** (`docs/games/passes/bouncer-b1.md` — the engine, the sim, the grey-box lab page) → B2 THE LOOK +
THE SOUND (B2a THE GUESTS → B2a-FIX 1 FAIR TO JUDGE → **B2a-FIX 2 THE SHIFT** → B2a-FIX 3 FEEL → B2b THE STREET) → B3 THE DAILY → B4 THE
ROOM → B5.

**Where it stands (after B2a-FIX 2):** the game is FAIR TO LEARN — THE SHIFT CLOCK replaces the window a guest had (60 s, +1 a right
call, −5 + a strike a wrong one, it runs only at the rope), a rule change is its own beat between two guests, a miss stops the game
1.5 s, the first 20 guests are gentle, no straight opposite before guest 40 (then FLIPPED), neon RED · YELLOW · GREEN · BLUE wristbands
the guest presents (below: THE STANDING RULES OF B2a-FIX 2). Next: B2a-FIX 3 FEEL (the core sounds, the rule change's sound + flare,
the memory fix to ≤ ~120 MB decoded), then B2b THE STREET.
**(after B2a-FIX 1):** the guests are FAIR TO JUDGE — every prop real size on its own body part, nothing over the
rope guest, a miss card that names the right call, a timer on the rope (below: THE STANDING RULES OF B2a-FIX 1). Next: B2a-FIX 2 FEEL
(the NEW RULE moment, the core sounds, the memory fix), then B2b THE STREET.
**(after B2a):** the rules are built, pure and proven (`js/games/bouncer/` — no GAMES row, no meta, no cartridge, no
server piece, no sound) and the GUESTS are real: seven rendered characters + every prop as sprites (`assets/bouncer/`), played by
`/bouncer-lab` (`?grey` = B1's block people · `?read` = THE READABILITY TEST). Next: B2b THE STREET (the living scene, the sign's
neon art, effects, sound). `/bouncer-lab` still asks ONE question first: is working the door FUN on an upright iPhone?

## THE STANDING RULES OF B2a-FIX 2 (the owner, Dec 14 — `docs/games/plan.md` "THE BOUNCER — B2a-FIX 2: THE SHIFT"; the pass: `docs/games/passes/bouncer-b2a-fix2.md`)
- **THE SHIFT CLOCK** (`TUNE.shift · addRight · addPair · lose`): 60 s to start · +1 s a right call (+2 s a pair) · a wrong call = a
  strike AND −5 s · THREE STRIKES or the clock at 0 end the run. It runs ONLY while a party stands AT THE ROPE (`PH_WAIT`) — never in
  the walk, a rule's beat or a miss. **A call is taken only at the rope** (`canCall`): a tap made while the party walks up in plain view
  waits for the rope (the lab's press queue); one made while the line still clears (a double tap) is dropped. No TOO SLOW. The hidden
  30:00 ceiling stays. THE HUD: a big number top centre (whole seconds), under 10 s it pulses red; +1 / +2 green, −5 red beside it.
- **A RULE CHANGE IS ITS OWN BEAT** (`PH_RULE`, `TUNE.beat` 90): it lands only BETWEEN two parties (`engine.js#next`) — the line
  empty, the sign dark, THE NEW RULE big in the middle (its icons + its words; FLIPPED for a straight opposite), taps ignored, the clock
  frozen, 1.5 s; then the sign lights and the next guest walks up. The first rule of a run gets one too ("TONIGHT'S FIRST RULE").
  B4's match clock: a change that fell due lands at the next party's step.
- **A MISS STOPS THE GAME 1.5 s** (`TUNE.buzz` 90): the card + the ring held, the clock frozen, taps ignored, nothing moves behind it
  (the rain neither).
- **THE SCHEDULE:** the first change after 10–12 guests, then 10–15, late 7–11 (never fewer than 7). **NO STRAIGHT OPPOSITE BEFORE
  GUEST 40** (`night.js#turned`: a prop both signs name, wanted on one and not on the other — never before `flipFrom`; a combined rule
  never turns the last sign's prop round); from it `sFlip` marks exactly those (the FLIPPED card). EARLY FLIP is never a day's pick
  (`H_NEVER`; the lab's force: OFTEN FLIPPED, from guest 40).
- **THE GENTLE FIRST MINUTE:** the first 20 guests see one-prop rules only — no pair (PAIRS ALL NIGHT from 20), no combined rule, no
  SAME AS LAST, no dark sign, no decoy, no VIP; the troublemaker from guest 25 (the flash at the start stays).
- **THE WORDS:** one word, one thing — BALL CAPS, CELL PHONES, the whole name inside a combined rule (LEATHER JACKETS, GREEN WRISTBANDS);
  a test holds it (no prop's words inside another's). A one-prop rule says ONLY (ONLY COWBOY HATS GET IN — "COWBOY HATS GET IN" read
  as "welcome too"); a NO rule's second line says EVERYONE ELSE GETS IN; every combined rule ends GET IN (the ✓ on the sign too).
- **THE BEAT CARD's words:** TONIGHT'S FIRST RULE · NEW RULE · BACK AGAIN (a rule that was up before tonight) — and on every change
  "WAS: <the last sign>"; FLIPPED is always a NEW RULE.
- **NOTHING THAT PASSES FOR THE RULE:** AT MOST ONE extra thing a guest (a texture prop OR a trait of their own); no round glasses on a
  night that can read sunglasses, no bandana on one that can read a hat (`night.js#lookalike`).
- **THE WRISTBANDS:** RED dotted · YELLOW striped · GREEN checked · BLUE plain — neon bands that glow in their own colour (emissive in
  Blender, graded to neon by `scripts/bouncer-render/neon_bands.py`, a halo of their colour in the pack), 6.6 cm × 8 mm (Rain 0.9 of
  it). The VIP band: a deep AMBER, matt, unlit, its star rendered in a key green and graded back to a pale star — never the lemon of
  the yellow band. On WRISTBAND NIGHT every guest PRESENTS the wrist (the raised-arm frame, band or not — `view.js#armIn`; TONIGHT's
  card says "Every guest shows you the RAISED wrist — a band is always worn there"); Victoria (her own stacked black bangles) never
  comes to the door that night (`tuning.js#BAND_LOOK`).
- **THE LINE MOVES CLEAN:** a leaver is gone in 0.25 s (a short slide + a fade, behind everyone); the next party waits `clear` ticks,
  then walks up the middle as a grey silhouette and takes its colours + props only inside the doorway (`IN_AT`). The walk-up cover test
  (`--only=walk`): no frame from a step up to the call shows anything over the face or a rule prop.
- **THE BAR:** a first-time player gets through the first 20 guests without feeling cheated — the bots (≥ 90 % of rookie runs at most one
  strike in their first 20) + the fresh-eyes reviewer.

## THE STANDING RULES OF B2a-FIX 1 (the owner, Dec 14 — `docs/games/plan.md` "THE BOUNCER — B2a-FIX"; the pass: `docs/games/passes/bouncer-b2a-fix1.md`)
- **REAL SIZE, BODY BY BODY, MEASURED WITHOUT HAIR.** A thing WORN is sized + placed from the body part it is worn on — THE MEASURES
  (`scripts/bouncer-render/bn_fit.py`: the face cheek to cheek + brows to chin, each eye's visible box, the nose's tip, the upper lip,
  the chin, the skull's top + its hat band, the ears, the hand, the wrist's own cross-section — a grid of rays that passes THROUGH
  hair). A thing HELD is the size the real thing is (Grok's models are in real metres: a phone 15 cm, a board 80 cm). A thin glow edge
  (the pack's), NEVER BIGGER. A pair the rig can not fit raises `NoFit` (not rendered) and THE BAN TABLE must ban it.
- **THE AUTOMATIC CHECK** (`tests/bouncer-fit.mjs` — the unit test over `assets/bouncer/guests.json`; by hand: `node
  scripts/bouncer-render/fit_check.mjs`): per body × prop, the prop's SOLID box (`props[key].b`) against the body's own part
  (`parts[frame]`, next to the anchors) — real size · on the right part · no more than its share of the face (`fc`) · or banned.
- **THE CONTACT SHEET** (`read_sheet.py`): every prop × every body that may carry it, each tile at the REAL phone size (402 pt, the
  guest at the rope's scale, the face in frame), named "body · prop", PNG — judged TILE BY TILE by a fresh-eyes reviewer against a
  list of named failures. **A shot that RENDERS is not a shot that is RIGHT.**
- **NOTHING COVERS WHAT YOU JUDGE** (`view.js` THE FIT · `--only=cover`): the party at the rope — bodies + everything they wear — is
  inside the doorway (0.78 m of the rope plane): a wide guest stands a step back (never under 0.5 ×), a PAIR stands side by side
  with a clear gap (never over 0.7 ×); a party walks up the MIDDLE; the LEAVERS go off BEHIND the front party; THE NEXT GUEST is in
  colour only when their head + props are clear of the rope party (else a grey silhouette, without props).
- **FAIR MISSES:** THE MISS CARD is OFF the guest (a slim card under the sign; over the rope when the party reaches up to the sign),
  names THE RIGHT CALL from what the guest HAS / HAS NOT (`night.js#explain` → "NO COWBOY HAT → TURN AWAY"), and the view RINGS the
  deciding prop (a dashed ring where a missing one would be). Its words are made once, at the miss. **THE RULE IS FROZEN UNDER IT**
  (the engine reads no schedule while the buzzer holds the line — tested in both clocks).
- **THE TIMER** = the rope's glow (B2a-FIX 1) — **gone with B2a-FIX 2**: the glow is decoration, THE SHIFT CLOCK is the HUD's number.
- **THE TRAITS** (`tuning.js#TRAITS` — SIX, two an area): HAIR mohawk · bandana — FACE round glasses · moustache — NECK scarf · bow
  tie. No face paint, no pigtails, no gold chain (a trait never reads as a rule prop); no afro, no big beard (built twice, failed
  the review twice: a trait that can not be made right is not shipped wrong).
  A body whose own look reads as a trait (`LOOK_T`: Victoria's eye make-up = round glasses) is never the decoy with the other one.
- **THE SIGN's icons** are the props' OWN sprites on a grey bust (`view.js#signCell`). **"A PAIR: BOTH MUST PASS"** is a foil text line.
- **EVERY BOUNCER PASS copies its review sheets + shots to `Downloads\NEON\bouncer-shots\<pass>\`.**

## WHAT IT IS
- You look OUT of the door at a wet neon street. THE LINE comes up the street toward you; the party at the rope is BIG.
- A neon RULE SIGN at the top says who gets in tonight ("ONLY BALL CAPS GET IN"). It changes — and it reads only ONE family of props a night.
- Tap the LEFT half = TURN AWAY, the RIGHT half = LET IN. A right call scores and adds a second to THE SHIFT CLOCK; a wrong call = a
  STRIKE and −5 s. Three strikes or the clock at 0 end the night. Endless: no cap, no speed wall.
- TWISTS: a **VIP** (a gold band with a big star) always gets in · the **troublemaker** (shown once, 2 s, at the start of every try —
  two big traits) is always turned away · a **decoy** (ONE of the two traits) is judged by the rule · **pairs** get in only if BOTH pass.
- Every night has its WEATHER, its PROP FAMILY and ONE HOUSE RULE.

## THE FILES (`js/games/bouncer/`)
| file | what |
| --- | --- |
| `tuning.js` | THE TUNING TABLE + the tables: the props + their slots, the prop families, the texture, the weathers, the house rules + THE COMPATIBILITY TABLE, the traits, the speed tiers. PURE, integers only |
| `night.js` | seed → THE NIGHT (weather, family, house rule, troublemaker(s), the ramp, THE RULE SCHEDULE) + THE LINE (the parties, built ahead into a ring) + the door's verdict + the sign's words. PURE, integers only |
| `engine.js` | the step (60 ticks a second), the two clocks, a run + its log, `replay`, the packed line, `tuneOf`. PURE, integers only |
| `bot.js` | THE BOTS (five human skills + THE MACHINE) — THE SIM's and the lab's `?bot=`. PURE, integers only |
| `view.js` | THE SPRITE VIEW (B2a): THE CAMERA's layout, the queue of rendered guests (body → tint → outfit → props), the exits, THE FRONT |
| `view-grey.js` | B1's GREY-BOX VIEW, as it was (`?grey`) — and the sign's drawn icons + the fallback street / rope both views share |
| `sprites.js` | THE PACK's loader: `assets/bouncer/guests.json` + the atlases a night needs, decoded AHEAD into flat typed tables (the frame loop allocates nothing); the grey silhouettes, the tint copies |
| `lab-read.js` | `/bouncer-lab?read`: THE READABILITY TEST |
| `credits.js` | the art's credit lines (☰ → CREDITS + the lab's panel) |
| `lab.js` | `/bouncer-lab`: the loop, THE PRESS QUEUE, the HUD, the cards, THE PANEL (THE FEEL METER, the switches, THE REPLAY LINE) |

Outside: `bouncer-lab.html` · `css/bouncer-lab.css` (prefix `bn-`) · `scripts/bouncer-sim.mjs` · `tests/bouncer-engine.test.mjs` ·
`tests/bouncer-seeds.test.mjs` · `tests/bouncer-lab.test.mjs` · `tests/integration/bouncer-lab.mjs`.
The dice are the project's integer ones: `js/games/lightsout/rng.js` (xorshift32 — exact in every JavaScript engine).

## THE ENGINE (`engine.js`)
- **Units.** A tick = 1 / 60 s. Everything is a whole number: ticks, guests, percents, points. No fraction is ever in the state.
- **THE INPUT of a tick:** `IN_NONE` 0 · `IN_AWAY` 1 (the LEFT half) · `IN_LET` 2 (the RIGHT half).
- **THE PHASES** (B2a-FIX 2): `PH_INTRO` (BANNED TONIGHT's flash — `intro` ticks; no tap counts) → `PH_RULE` (A RULE'S BEAT: `beat`
  ticks — the first rule's, and every change's) → `PH_WALK` (the front party walks up: `walk` ticks, a fixed pace; its first `clear` the
  guest before is still leaving) → `PH_WAIT` (AT THE ROPE: the only callable phase; THE SHIFT CLOCK runs) · `PH_BUZZ` (a miss: the line
  stands `buzz` ticks) · `PH_OVER`.
- **THE CALL.** A tap is a call on the party AT THE ROPE (`canCall` = `PH_WAIT`). Right → points + `addRight` (a pair `addPair`) on the
  clock, the next party walks up (or the line waits through a change's beat first). Wrong → a strike, − `lose` (never under 0), the
  miss's pause, then the next party.
- **THE SHIFT CLOCK** (`R.clk`): `shift` ticks to start; −1 every tick a party stands at the rope uncalled; at 0 the run ends
  (`END_CLOCK`, `EV_TIME`; the log holds nothing for it: a replay reproduces it from the ticks). **THREE STRIKES** end the run after
  the third pause (a wrong call that empties the clock: its pause, then `END_CLOCK`). **THE CEILING**: a hidden 30:00.
- **A RULE CHANGE** (THE SCHEDULE, in `night.js`) lands only in `next()` — as a new party steps up (the daily: exactly at its guest; the
  match clock: the latest change that fell due): `R.ci` moves, `R.rule` / `R.flip` (FLIPPED) are the new sign's, `EV_BEAT`, `PH_RULE`
  for `beat` ticks (`EV_RULE` at its end), then the walk. The FIRST right call under the new sign earns the bonus (`fresh`; a wrong call
  throws it away).
- **THE SPEED TIERS** (`tierOf`) raise the POINTS, never the time: `TIER_AT` = the guest count a tier starts at (0 · 6 · 14 · 24 · 36 ·
  50 · 66 · 84 · 104 · 126 · 150), then one more every `tierStep` guests, for ever. `speedPct` = the lab's speed × (the walk's pace).
  B1's CURVE (a window that fell with the tier) is gone.
- **THE SCORE** of a right call = `base` × the tier × the streak's multiplier (`multOf`: ×2 from `streak2` right calls in a row, ×3 from
  `streak3`, ×4 from `streak4` — THE CAP; a miss breaks it) — a PAIR `pairPts` percent of that — + `freshX` × (base × tier) for the first
  right call under a new sign + `banX` × (base × tier) for turning the troublemaker away. Uncapped; built to SPREAD players.
- **TWO CLOCKS, ONE SCHEDULE** (`progressOf`): the schedule (rule changes · tiers · the dark sign) is in GUEST units. `MODE_COUNT` (the
  daily) reads the guests judged so far — a change lands exactly as its guest steps up. `MODE_CLOCK` (**B4's room**) reads the match
  clock (one "guest" every `clockPer` ticks) — a change hits every phone at the SAME TICK whatever each player's pace; the line itself
  is the same in both (party for party).
- **A RUN = (seed, its CONF, THE CALLS).** The conf = `{ T (its tuning table), mode, family, house (THE LAB's FORCE; −1 = the seed's
  own), take (another line on the same night) }`. THE LOG = a flat list of whole numbers, three a call: **guest index · side · tick**
  (`tick(R, inp)` writes it; `logOf(R)`). `replay(seed, calls, conf)` runs the SAME step → `{ ok, score, guests, lets, aways, rights,
  wrongs, slows, best, strikes, tier, cause, endTick, hash }`. After the last call the run plays on untouched to its end.
  Refused: `log` (not a flat list of whole triples) · `long` (over `MAX_CALLS` 16,384) · `order` (ticks not rising / at the ceiling) ·
  `side` · `dead` (a call at a tick the door takes none: anywhere but AT THE ROPE — the intro, a beat, the walk, a miss, after the end) · `guest` (a call
  that names another guest than the one at the front; −1 = unnamed) · `after` (calls left over).
- **THE PACKED LOG** (`packLog` / `unpackLog` — THE REPLAY LINE's): a call = `L` (TURN AWAY) / `R` (LET IN) + the ticks since the call
  before, base 36: `R4aL1cR…`. Unpacked, a call's guest is −1 (the replay names it).
- **THE HASH** starts from `LOG_V` (2 since B2a: THE BAN TABLE + the texture cut changed the line · 3 since B2a-FIX 1: the traits · 4
  since B2a-FIX 2: THE SHIFT), folds (tick · guest · side · the score / the strike) at every call and (tick · guest) when the clock runs
  out, then the score · the guests · the strikes · the end tick · the clock left.
- **What happened in a tick:** `R.ev` (a mask: `EV_RIGHT · EV_WRONG · EV_TIME · EV_NEXT · EV_BEAT · EV_RULE · EV_OVER · EV_START`) +
  `evSide · evOk · evWhy · evPts · evG · evClk` (the clock's +/−) — all a view needs; `R.dark` = the sign is dark now; `R.flip` = the
  sign up is a FLIPPED one; `R.at` = the tick the party reached the rope.

## THE NIGHT (`night.js#resetNight`)
- From the seed alone: the **WEATHER** (DRIZZLE · DOWNPOUR · FOG · AFTER THE RAIN — the view's; the rules never read it), the **PROP
  FAMILY**, ONE **HOUSE RULE** (never the plain night: that is the sim's + the lab's), the troublemaker(s), the ramp.
- **THE PROPS** (21; a guest wears ONE a slot): HEAD cap · cowboy hat · headphones — FACE sunglasses — TORSO leather jacket · hoodie ·
  Hawaiian shirt · tracksuit — BIG (held) umbrella · skateboard · balloon · boombox — SMALL (the raised hand) glow sticks · phone ·
  ticket — SHOULDER parrot — WRIST the neon bands (B2a-FIX 2): red (dotted) · yellow (striped) · green (checked) · blue (plain) · the
  amber VIP band.
- **THE PROP FAMILIES** — a night's rules read ONE: `main` (one slot) + `side` (another slot, so "main + side" can be worn together):

  | family | main | side |
  | --- | --- | --- |
  | `head` HEADWEAR NIGHT | caps · cowboy hats · headphones | sunglasses |
  | `hands` HANDS NIGHT | umbrellas · skateboards · balloons · boomboxes | glow sticks · phones |
  | `jacket` JACKET NIGHT | leather jackets · hoodies · Hawaiian shirts · tracksuits | parrots |
  | `wrist` WRISTBAND NIGHT | red · yellow · green · blue wristbands | tickets |

  A guest also wears things from the slots tonight's rules do NOT read (`TEXTURE` — the street's variety; low on purpose). **Since
  B2a only the HEAD (16 %) and the FACE (10 %) are texture** (B2a-FIX 2: the colour bands left the texture — they come out on
  WRISTBAND NIGHT alone; as texture, raised they were the brightest thing on the screen deciding nothing, lowered their sprite floated
  beside the guest): hand things appear on HANDS NIGHT alone, outfits + parrots on JACKET NIGHT alone — their sprites are only fetched
  then. AT MOST ONE extra thing a guest (B2a-FIX 2). A guest's body avoids the bodies of the TWO parties before; a pair's second guest
  is never the first's body — a pair that could only be twins comes alone (B2a-FIX 2: NEVER TWINS).
- **THE BAN TABLE** (`tuning.js#BAN` + `BAN_T` — THE READABILITY TEST's verdicts; `BODIES` = the cast in `look`'s order): `BAN[body]` =
  the props that body never wears, `BAN_T[body]` = the traits it never carries. The line obeys it WITHOUT one more die: a guest's body
  is rolled as before, then stepped to the next body until nothing they wear is banned on it (RAIN bans nothing since B2a-FIX 1: the walk always ends —
  tested over 400 nights). The troublemaker's body is fitted the same way at `resetNight` (against their two traits AND everything
  tonight's rules can ask for); a prop their body bans is simply not worn. The table itself, as it stands: `docs/games/passes/bouncer-b2a-fix1.md` "THE BAN TABLE"
  (B2a's first one: `docs/games/passes/bouncer-b2a.md`). **HOW WIDE A BODY STANDS** (`WIDE`, cm at the rope from the pack's own sprites — a unit test
  holds the table to the pack; `PAIR_WIDE` 124): a pair's two bodies must fit the doorway side by side — Ellie, Rex and Phil come alone —
  and there are NO PAIRS ON HANDS NIGHT (unless the house rule is PAIRS ALL NIGHT in the lab's force).
- **THE COMPATIBILITY TABLE** (`CLASH`): `hands` ✕ PAIRS ALL NIGHT (two guests side by side each with an open umbrella / a balloon
  cover each other) · `wrist` ✕ VIP RUSH (the gold band sits where the colour cuff does). DECOY NIGHT needs BANNED in play (`banned`).
  The lab's FORCE obeys a clashing pair and marks it (`N.clash`).
- **BANNED TONIGHT:** a troublemaker = ONE trait in each of TWO of three areas — HAIR (mohawk · bandana) · FACE (round glasses ·
  moustache) · NECK (scarf · bow tie) — B2a-FIX 1's set (twelve troublemakers). Never hidden: a hair trait is never under a cap / cowboy hat, round
  glasses never under sunglasses — so on HEADWEAR NIGHT the areas are FACE (never the round glasses) + NECK and every hat stays free
  for the rule. Their body is the night's (`banL`): at both visits they are the same person in another jacket. The first visit never
  before guest `banFrom`; they return ONCE (`banBack` … later). DOUBLE TROUBLE: two different troublemakers, never two visits at once.

## THE RULE SCHEDULE (`night.js#addChange` — built ahead, in guest units)
- A rule = up to two TERMS (a prop + wanted / not wanted), or SAME AS LAST — packed in one number (`ruleOf`, `ruleA / AW / B / BW`,
  `R_SAME`). The sign's words (`ruleWords`, B2a-FIX 2): `ONLY BALL CAPS GET IN` · `NO SUNGLASSES` (the sign's second line: EVERYONE
  ELSE GETS IN) · `ONLY GREEN WRISTBANDS GET IN` · `BALL CAPS + SUNGLASSES GET IN` · `BALL CAPS + NO SUNGLASSES GET IN` · `SAME AS LAST
  GETS IN` — always positive, the wanted prop first, every combined rule ending GET IN, **never NOT-with-OR** (a rule is always "ALL of
  these").
- **THE LAYERS arrive in order (B2a-FIX 2):** signs 1 · 2 · 3 = one prop each, each change to ANOTHER prop (the first change after
  `chg0Lo`–`chg0Hi` guests) · sign 4 = the first COMBINED rule (guest 30–42) · sign 5 = one prop · sign 6 = the first FLIPPED sign (sign
  5 turned round, guest ≥ 50) · then a mix: simple 20 % · flip 25 % · combined 30 % · a flip INSIDE a combined rule 25 % — a flip never
  before `flipFrom` (40), a flip inside a combined rule never before `cflipFrom`, a combined rule never before `combiFrom`.
- **Uneven gaps:** `gapLo`–`gapHi` guests between changes early, shrinking from change `lateFrom` to `lateLo`–`lateHi` by change `lateFull`.
- **A change always changes the rule**; a combined rule's two props are always in two slots.
- **WHAT ARRIVES WHEN** (so minutes 2–4 are never "the same, faster"; nothing before guest 20 — THE GENTLE FIRST MINUTE): PAIRS from
  guest `pairsFrom` (PAIRS ALL NIGHT `pairAllFrom`) · VIPs + decoys from `vipFrom` / `decoyFrom` · the troublemaker from `banFrom` · THE
  SIGN GOES DARK from `darkFrom` (its night: `darkNightFrom`; a spell of `darkLo`–`darkHi` guests inside a stretch: it starts after the
  rule was read and the sign is lit again before the next change) · straight opposites from `flipFrom` · flips inside combined rules from
  `cflipFrom` · a VIP inside a pair from `vipPairFrom` · the troublemaker's return.

## THE LINE (`night.js#buildParty` — a ring of 64 parties, built 8 ahead)
- A party's dice come from (seed, take, its index) alone — the same guest whoever asks. A party = one guest, or a PAIR (never the
  troublemaker; never under SAME AS LAST nor right before it — "the last guest" is ONE guest).
- A guest is DRESSED (tonight's main prop `wearMain` %, the side prop `wearSide` %, a little texture), then BENT to pass / break the rule
  at the stretch they stand in: a single passes `passPct` %; a guest who fails a combined rule wears ONE of the two `nearPct` % (the
  near miss); a pair = both pass `pairBoth` % · exactly one breaks it `pairOne` % · both the rest.
- **A VIP** (`vipPct`; never before guest `vipFrom`) BREAKS the rule `vipFail` % of the time — the star is what lets them in.
  **A DECOY** (`decoyPct`) wears exactly ONE banned trait (the one their outfit does not hide) and PASSES the rule `decoyPass` % —
  turning them away is the strike. A guest of the line never wears a banned trait by accident.
- **THE TROUBLEMAKER** wears their two traits, a jacket (the only thing that changes) and whatever the rule asks for: they match the
  rule whenever they can — and are turned away all the same.
- **THE VERDICT** (`verdict(N, i, rule)` — by the rule that counts NOW, not the one they were built for): BANNED → out · VIP → in ·
  else the rule; a pair → in only if BOTH are in (a VIP's star covers the VIP, never the friend). `whyOf()` = `WHY_PASS · WHY_BREAK ·
  WHY_VIP · WHY_BANNED · WHY_PAIR` (the buzzer's words).

## THE HOUSE RULES (`HOUSES` — one a night, shown before the run + as the sign's mark)
| house rule | mark | what changes |
| --- | --- | --- |
| PAIRS ALL NIGHT | `2` | pairs from guest `pairAllFrom` (20 — B2a-FIX 2: never in the gentle first minute), `pairAllPct` % of parties |
| DOUBLE TROUBLE | `!!` | TWO troublemakers (both shown in the flash: `intro2` ticks) |
| SAME AS LAST (on probation) | `=` | from the 3rd change, `samePct` % of signs say SAME AS LAST GETS IN: in only if they wear the same MAIN prop as the guest before (everyone under that sign — and the guest right before it — wears one) |
| SIGN GOES DARK | `◐` | dark spells from guest `darkNightFrom` (20) on, `darkNightPct` % of stretches |
| OFTEN FLIPPED (was EARLY FLIP — never a day's pick since B2a-FIX 2: `H_NEVER`; the lab's force only) | `⇄` | from guest `flipFrom` every second sign is the last one flipped |
| VIP RUSH | `★` | `vipRushPct` % of guests are VIPs |
| DECOY NIGHT | `?` | `decoyNightPct` % of guests are decoys |

Cut by the owner: OPPOSITE DAY, ONE STRIKE NIGHT, FAKE TICKET. `plain` (index 0) = no house rule: THE SIM's baseline + the lab's FORCE.

## THE TUNING TABLE (`tuning.js` — ONE place; `tests/bouncer-engine.test.mjs` holds this table to the file)
Ticks are 1 / 60 s. A run is judged with ITS table (`engine.js#tuneOf`): a number changed here is a new rule set for B3's judge.

| name | value | what |
| --- | --- | --- |
| `strikes` | 3 | THREE STRIKES end the run |
| `banned` | 1 | BANNED TONIGHT is in play (DECOY NIGHT needs it) |
| `intro` | 120 | the troublemaker's flash at the start of every try, ticks (2 s); no tap counts in it |
| `intro2` | 150 | … with TWO troublemakers (DOUBLE TROUBLE: 2.5 s) |
| `shift` | 3600 | THE SHIFT CLOCK a run starts with (60 s) — it runs ONLY while a party stands at the rope |
| `addRight` | 60 | a right call on one guest: + 1 s |
| `addPair` | 120 | … on a pair: + 2 s |
| `lose` | 300 | a wrong call: a strike AND − 5 s |
| `buzz` | 90 | A MISS stops the game (1.5 s): the clock frozen, taps ignored, the miss card + the ring held |
| `beat` | 90 | A RULE CHANGE IS ITS OWN BEAT (1.5 s): the line empty, the new rule big, the clock frozen, taps ignored |
| `walk` | 36 | the next party's walk to the rope (0.6 s), a fixed pace, never on the clock … |
| `clear` | 15 | … the first this many ticks of it the next party waits: the guest who leaves is gone first |
| `lock` | 8 | THE LAB's PRESS QUEUE: a tap made in the walk waits for the rope only once the party has walked this far past `clear` (earlier: dropped — a double tap never calls a guest unseen) |
| `from` | 0 | THE LAB's "start further up the line": guests skipped |
| `speedPct` | 100 | THE LAB's speed ×: the walk's pace, percent |
| `tierStep` | 30 | THE SPEED TIERS (the points): past the tier table one more tier every this many guests, for ever |
| `base` | 10 | a right call = base × the speed tier × the streak multiplier |
| `streak2` | 5 | right calls in a row for ×2 |
| `streak3` | 12 | … for ×3 |
| `streak4` | 20 | … for ×4 — THE CAP |
| `freshX` | 3 | the first right call after a rule change: + this × (base × tier) |
| `pairPts` | 200 | a pair's right call, percent of a single's |
| `banX` | 5 | turning the troublemaker away: + this × (base × tier) |
| `chg0Lo` | 10 | the first rule change after guest … |
| `chg0Hi` | 12 | … to |
| `gapLo` | 10 | guests between two changes, early … |
| `gapHi` | 15 | … to |
| `lateLo` | 7 | … late … (never fewer) |
| `lateHi` | 11 | … to |
| `lateFrom` | 6 | the change number the gaps start shrinking at |
| `lateFull` | 12 | … are fully late at |
| `combiFrom` | 20 | a COMBINED rule never before this guest (THE GENTLE FIRST MINUTE) |
| `sameFrom` | 20 | SAME AS LAST (its night) never before this guest |
| `flipFrom` | 40 | a STRAIGHT OPPOSITE (a prop of the last sign turned round) never before this guest — then its sign says FLIPPED |
| `pairsFrom` | 30 | PAIRS (layer 4) from this guest |
| `pairAllFrom` | 20 | … on PAIRS ALL NIGHT |
| `darkFrom` | 70 | THE SIGN GOES DARK from this guest |
| `darkNightFrom` | 20 | … on SIGN GOES DARK |
| `cflipFrom` | 100 | a flip INSIDE a combined rule from this guest |
| `vipPairFrom` | 130 | a VIP inside a pair from this guest |
| `passPct` | 50 | a guest passes the rule, percent |
| `nearPct` | 70 | a guest who fails a combined rule wears ONE of the two, percent |
| `pairPct` | 26 | a party is a pair, percent |
| `pairAllPct` | 48 | … on PAIRS ALL NIGHT |
| `pairBoth` | 45 | a pair: both pass, percent |
| `pairOne` | 40 | … exactly one breaks it (the rest: both do) |
| `vipFrom` | 20 | a VIP never before this guest |
| `vipPct` | 6 | a guest is a VIP, percent |
| `vipRushPct` | 18 | … on VIP RUSH |
| `vipFail` | 70 | a VIP breaks the rule this often (the star is what lets them in) |
| `decoyFrom` | 20 | a decoy never before this guest |
| `decoyPct` | 6 | a guest is a decoy, percent |
| `decoyNightPct` | 13 | … on DECOY NIGHT (B2a-FIX 2: 18 → 13, every house rule within ± 20 % of the plain night) |
| `decoyPass` | 65 | a decoy passes the rule this often (turning them away = the strike) |
| `traitPct` | 12 | a guest carries some trait of an area, percent (never a banned one by accident; AT MOST ONE extra thing in all) |
| `wearMain` | 78 | a guest wears one of tonight's main props, percent |
| `wearSide` | 45 | … and the side prop |
| `banFrom` | 25 | the troublemaker's first visit: never before this guest |
| `banSpan` | 22 | … within this many guests after |
| `banBack` | 45 | the return (once): this much later, at least |
| `banBackSpan` | 40 | … within this many guests after |
| `darkPct` | 22 | a stretch between two changes has a dark spell, percent |
| `darkNightPct` | 55 | … on SIGN GOES DARK |
| `darkLo` | 3 | a dark spell lasts … guests |
| `darkHi` | 5 | … to |
| `samePct` | 30 | SAME AS LAST (its night): a change is its sign this often, percent |
| `clockPer` | 54 | THE MATCH CLOCK (B4): one "guest" of the schedule every this many ticks (a change that falls due lands at the next party's step) |

## THE SIM (`node scripts/bouncer-sim.mjs [--seeds=200] [--skills=…] [--houses=1] [--clock=1] [--family=…] [--<a TUNE name>=N …]`)
- **THE BOTS** (`bot.js#SKILLS` — every number a whole one) are made of a human's limits and read only what a player sees:
  a READING TIME AT THE ROPE (B2a-FIX 2 — `rt` ticks ± a bell of `jit`, from the moment the party stands at the rope: the shift clock
  runs meanwhile; + `term` for a combined rule, + `pair`, + `sw` under a brand-new sign, + `dark`; − `pre` % read on the way up, never
  under a brand-new sign) · a READ ERROR (`err` per mille a guest) that GROWS with the rule's complexity (`errTerm · errPair · errFresh
  · errDark · errSame` percent) · a MEMORY for the troublemaker (`mem` %, fading `fade` a hundred guests) · a chance to fall for a decoy
  (`decoy`) · an eye for the star (`vip`) · a thumb's tap-rate limit (`gap`) · and THE SQUEEZE — with the shift clock nearly out they
  hurry (down to `fast` % of their read) and the hurry costs accuracy (the square of the squeeze, up to `panic` %).

  | bot | reading time a guest | base error a guest |
  | --- | --- | --- |
  | `ace` | 0.50 s | 0.1 % |
  | `sharp` | 0.65 s | 0.4 % |
  | `decent` (THE MID BOT) | 0.80 s | 0.9 % |
  | `casual` | 1.10 s | 1.0 % |
  | `rookie` | 1.60 s | 1.5 % |

  The reads are the pace of a one-feature yes / no card game (≈ 0.5 s a card for its best players, ≈ 1 s for a first-timer).
  **THE MACHINE** (`machine` — never in a table of people): a perfect reader with a 0.3 s read — the proof the run is endless (it meets
  the ceiling).
- **THE BAR (B2a-FIX 2):** rookie gets through the first 20 guests with ≤ 1 strike on ≥ 90 % of seeds · casual's median run ≥ 2:00 ·
  the ace runs long (the ceiling may be hit). The sim's table: "ends: 3 strikes · the clock · 30:00" + "first 20 guests ≤ 1 strike".
  The table of a pass's numbers lives in that pass's log (B2a-FIX 2: `docs/games/passes/bouncer-b2a-fix2.md` "THE BOTS"). **Run the
  sim after ANY change to `tuning.js`** (≈ 2 s a table at 500 seeds).
- What the sim taught B1: with a fixed reaction time the window never mattered — the window had to MEET the player (B1's CURVE). What
  B2a-FIX 2 taught: a window that shrinks with the guest count is no time to SEE on a phone (the owner: 2.0 s → 0.6 s); the shift clock
  meets the player instead — a read slower than a second drains it, a faster one fills it.

## THE LAB — `/bouncer-lab` (`bouncer-lab.html` · `css/bouncer-lab.css` · `lab.js` · `view.js`)
OPEN (no gate), UNLISTED (noindex nofollow, linked from nowhere), **ZERO SERVER CALLS** (thirteen modules, its sheet, the fonts + `/assets/bouncer/` — the E2E
reads the request list). NIGHT ONLY (it never reads THE GAME LOOK). No sound. This browser keeps three things: `bn:read:v1` (THE READABILITY TEST's tally), `bn:how:off` ("Don't show
again") and `bn:lab:best`.
- **THE INPUT:** `pointerdown` on the stage — the LEFT half = TURN AWAY, the RIGHT half = LET IN (← / → on a keyboard). THE PRESS QUEUE
  (8 taps, in order): a tick takes the head once a party stands AT THE ROPE (B2a-FIX 2) — a tap made while the party walks up in plain
  view (past `clear + lock` ticks of the walk) WAITS for the rope; a tap in the intro, a rule's beat, a miss, or while the line still
  clears (a double tap) is DROPPED. **A press is drawn in the next frame:** a frame
  that owes no tick but holds a tap runs its tick early (at most half a tick borrowed).
- **THE CAMERA — THE LAYOUT OF THE RENDERED GUESTS** (B2a, `view.js#layout`): the camera is the render's — 1.25 m up, level.
  `k` = CSS px a metre at the rope = min((H − the sign's bottom) / 1.51, W / 0.92); the horizon `yh` = H − 0.77 k (0.48 m over the
  ground — the knees — is the bottom edge at the rope; 0.29 m of head-room over a 1.70 m guest is the sign's). A party at queue scale
  `s` is drawn at `k·s` and its ground point at `yh + 1.25·k·s`: every guest's 1.25 m height sits ON the horizon whatever the distance —
  so a SHORT next guest stands lower behind a tall one (the layout check measures every pair). The queue's spots are the sprite
  view's own (`SLOT_X` — the NEXT guest 0.24 of the width out, the doorway's jambs take the edges; a pair 0.14 to each side at 0.7 ×);
  a guest on the other side is drawn MIRRORED (their raised arm on the OUTER side) and their exits swap sets. Far guests are grey
  silhouettes made once at load. A raised-arm guest (and anyone in an outfit) walks up on their idle frame + a small bob; the others
  play the six walk frames. THE FRONT: the street still on the back canvas (its `horizon` row on `yh`), the doorway as its own static
  layer over the line, the posts + rope drawn like a guest at the rope.
  **B2a-FIX 1 — THE FIT** (`view.js#fitOf` · `pose`; the standing rule above): the party AT THE ROPE is placed from the pack's own
  boxes (bodies + everything worn, `props[key].b`) inside the doorway's 0.78 m (`OPEN_M`) — one guest in the middle, a wide one a
  step back (never under `FIT_MIN` 0.5) and shifted until both edges are in; a pair side by side with `PAIR_GAP_M` 0.04 m clear
  between the two, never over `PAIR_MAX` 0.7. The frame's order: the queue far to near → the leavers → the front party → the rope →
  the timer → the ring. THE NEXT guest (`SLOT_X[1]` 0.30 of the width out, × 0.42) is in colour only when `nextClear` says their
  head + props are clear of the rope party — in the cover test's 2,274 next guests that is 0 – 2: in practice the NEXT guest is grey
  too (`?next=colour` = B2a's always-in-colour, for an A / B). `?layout=old` = B2a's places.
- **THE LAYOUT OF THE GREY-BOX** (`?grey`, `view-grey.js#layout` — B1's, as it was): the rope guest fills what is left under the sign —
  17 figure-units of head-room (a hat, an umbrella, a balloon: nothing a guest wears reaches the sign) + 72 units to the knees at the
  bottom edge ≈ 60 % of the height; a pair must fit the width. **THE FIGURE** is drawn in its own units (100 = head to feet) with ALL
  its props on its +x side — the raised hand (the cuff, the small thing), the shoulder's parrot, the big thing — and MIRRORED for a guest
  who stands on the left: every guest carries their props on the OUTER side of the queue. The queue zig-zags (a party's side = its
  index's parity): THE NEXT guest stands wide on the other side from the rope guest's props (0.28 of the width out, 0.47 ×: everything
  they carry stays inside the screen), the one after wide on the other; from the 4th on they close in behind the rope guest's head.
  **ONLY THE ROPE GUEST AND THE NEXT GUEST ARE IN COLOUR** — everyone further back is a grey silhouette (the fresh-eyes review: a far
  guest's bright headphones over the rope guest's hat read as the rope guest's); a guest takes their colours as they step into "next".
  A pair at the rope = two at 0.7 ×, 0.215 of the width to each side, + the words A PAIR: BOTH MUST PASS between the two labels.
- **THE SCREEN:** the HUD band (the corners stay free for ☰ / music — the LAB tab sits where ☰ will): LEFT the score, STREAK ×n + its
  meter (to the next multiplier); THE MIDDLE (B2a-FIX 2) THE SHIFT CLOCK — a big number, whole seconds, SECS under it, under 10 s it
  pulses red, +1 / +2 green and −5 red beside it; RIGHT three strike marks (outline = left, a filled box WITH a cross = used) + LEVEL n
  (the speed tier: the points) · A RULE'S BEAT (`.bn-beat`: NEW RULE / TONIGHT'S FIRST RULE, FLIPPED, the icons big, the words — the
  sign dark meanwhile, `is-beat`; it lights again, `is-lit`) · THE RULE SIGN ("TONIGHT AT THE DOOR", the rule as icons — each prop on a grey bust, a struck
  one = not wanted, a "+" between two, a green check = GET IN — its words, the house rule's mark; its height never changes; under SAME
  AS LAST it SHOWS the last guest's prop and is painted again as every guest steps up; dark, it says THE SIGN IS DARK · the last rule
  still counts; it waits dimmed while the troublemaker is up) · the
  street · the rope (it unclips at the right post for a LET IN) · the halves' faint ✕ / ✓ + TURN AWAY / LET IN · BANNED TONIGHT (the
  intro's 2 s only) · the buzzer = THE MISS CARD (B2a-FIX 1: a red frame + a SLIM card right under the sign — low over the rope, `is-low`, when the
  party reaches up to the sign — WRONG CALL / TOO SLOW + THE RIGHT CALL, "NO COWBOY HAT → TURN AWAY", and a ring on the deciding prop
  on the guest; up exactly as long as the line stands) · THE TIMER (the rope's glow, from the pack's `front.rope.line`) · the cards:
  HOW TO PLAY (before the first-ever run; OK + "Don't show again") → TONIGHT (the weather, what tonight’s rules are about, THE HOUSE RULE) →
  the end (the score, guests let in / turned away, the best streak, how long, the cause).
- **THE CANVASES** (three in the grey view; the sprite view adds the doorway's static layer)**:** the street (painted once a night / a resize) · the line (every frame: clear, the rain, the queue far to near, the
  leavers, the rope) · the sign's icons (once a rule). At most 2× the CSS size. Nothing in a frame builds an array, an object, a closure
  or a string; the loop's clocks live in a typed array. **No number is made on the way to the canvas either:** Chromium boxes every
  COMPUTED fraction handed to a canvas call (12 bytes each — Safari boxes nothing), so a rounded box is the browser's own `roundRect`
  with the figure's numbers passed straight through, the star is ONE `Path2D`, the arcs' angles are made once, and a party's place /
  size / alpha travel as whole numbers (device px · × 1024 · × 256). What is left in Chromium: two fractions a figure (its scale).
- **THE PANEL** (the LAB tab, top-left; closed by default): THE FEEL METER (fps · frame p95 / p99 · frames over 20 ms · PRESS → DRAWN
  from the page hearing the press + from the touch's own stamp) · tonight (seed, weather, family, house rule, the troublemaker + their
  visits) · the switches · THE REPLAY LINE.
- **THE SWITCHES:** `?grey` (B1's grey-box view; no pack is fetched) · `?read` (THE READABILITY TEST — `?ms=` the flash, default 250) · `?seed=N` (else a new night each run) · `?house=plain|pairs|double|same|dark|flip|vip|decoy` · `?family=head|hands|
  jacket|wrist` · `?layer=1…5` (JUMP up the line: 1 the start · 2 the first flip · 3 the first combined sign · 4 pairs · 5 late, guest
  130) · `?speed=<percent>` · `?clock=1` (B4's match clock) · `?bot=ace|sharp|decent|casual|rookie` (a bot works the door) · `?auto=1`
  (no cards: straight in, again after every end — the speed check's) · `?how=1` · `?panel=1` · `?dpr=N` · `?layout=old` (B2a's places — the cover test's red side) ·
  `?next=colour` (the NEXT guest always in colour) · `?line=old` (B2a-FIX 1's line: the walk-up cover test's red side).
- **THE REPLAY LINE:** after every run `replay(seed, calls, conf)` is compared with the live run — `✓ REPLAY = LIVE` or a red
  `✕ REPLAY ≠ LIVE` that opens the panel. A run as ONE string: `bn1.<seed>.f<family|x>h<house|x>m<mode>r<from>s<speed>.<the packed
  calls>` (base 36) — paste it into the panel's box → PLAY THIS LINE BACK plays that night with those calls.
- The page's hook (the tests'): `window.__bn` — `sprites` (the pack's loader + `packInfo()`: files, bytes, load time), `R` (the run), `view`, `state`, `seed`, `conf`, `last` (the last result + its log +
  its line), `readMeter()`, `hold` (a function of the run: true = freeze the picture there) / `resume()`, `press(side)`, `queue()`, `miss` (the miss card's
  words + the deciding prop, made once at the miss), `clock` (the HUD's number, low, the flash), `beat` (the card up, its words, FLIPPED, the sign dark); the
  view's `probe(R, live)` (every drawn party's boxes — the cover tests read it; `live` = the front party where the last frame drew it, its colours' alpha),
  `where()` / `ring()` / `top()`, `signTo()`, `info().leaving`.

## THE PROOFS
- Unit (`node --test tests/bouncer-*.test.mjs`, ≈ 1 s): `bouncer-engine` (THE LINT · the tables · the night = f(seed) · the picks · THE
  SCHEDULE · THE LINE · THE VERDICT — VIP over every rule of every family, BANNED, decoys, pairs · every house rule · THE CURVE · the
  step · the score · a rule change · the dark sign · THE MATCH CLOCK · replay = live + the refused logs · the bots + THE MACHINE · zero
  garbage · the doc's tuning table), `bouncer-seeds` (250 nights × the bots: replay = live, the log + the packed line), `bouncer-lab`
  (the page as source).
- `node tests/integration/bouncer-lab.mjs "<chromium>" [<shots folder>] [--only=load,pack,grey,read,cards,input,run,replay,layout,cover,walk,miss,
  beat,clock,shots,speed,alloc,webkit · review] [--layout=old] [--line=old] [--secs=20] [--w=390]` (a plain `serve.mjs`, no emulators; `E2E_BASE` = its address): real CDP touches; the request list;
  the layout at 390 / 402 / 430; every screen shot at four sizes; 4× CPU; Chromium's allocation sampler; WebKit (Playwright at `~/wk`).
- `/bouncer-lab` is in THE PAGES LOAD list (`kit/page-loads.mjs`).

## THE GUESTS — THE RENDER RIG (B2a: `scripts/bouncer-render/` — Python run by BLENDER, headless, OFFLINE; never on the site)
The lab's block people are replaced by SEVEN rendered guests. Blender is a NEW tool in the art pipeline, like the three.js bake: it runs
on the beelink only, reads the raw art OUTSIDE the repo (RAW ART OFF GIT: `NS_ART_SRC\bouncer` when that folder is there, else the
owner's delivery `Downloads\grok\bouncer`) and only its rendered sprites are committed (`assets/bouncer/`). Mixamo's raw files are
royalty-free in games but may not be redistributed: they never enter the repo.
- **BLENDER 5.3.1** (the latest stable on Dec 14 2026 — the official zip `blender-5.3.1-windows-x64.zip` from download.blender.org, its
  SHA-256 checked against the release's own list, unpacked to `C:\Users\benja\tools\blender-5.3.1-windows-x64\`: no installer, no admin
  prompt). Every script is run as `blender -b --factory-startup --disable-autoexec <file> --python <script> -- <args>` (a downloaded
  .blend's own scripts never run). **Cycles on the Radeon 780M (HIP)**: 27 s a full frame against 70 s on the CPU (`BN_DEVICE=CPU` = the CPU).
- **THE CAST** (`bn_guest.py#CAST`): Snow · Rain · Victoria · Ellie · Rex · Jay · Phil — Blender Studio characters, CC BY 4.0 (the credit
  lines: ☰ → CREDITS + the lab's panel — `js/games/bouncer/credits.js`). At the door: nobody is taller than ~1.72 m (Snow × 0.925) and
  the two small ones are brought up (Ellie × 1.12, Jay × 1.18) so their props read at the rope; what the GAME hands out is hidden on
  them by default — Jay's bucket hat + shades + gold chain, Rain's scarf, Ellie's neckerchief (a scarf is the
  troublemaker's trait), and since B2a-FIX 1 Ellie's own blue watch (it read as a BLUE WRISTBAND).
- **THE ORIGINAL'S LOOK ON THE MIXAMO SKELETON** (`prep_guest.py`, once a guest → `<WORK>\rigged\<name>.blend`): the delivery's
  `mixamo-rigged\*.fbx` carry the 65-bone skeleton but lost their colours; the originals carry the look on a 1,400–2,200-bone film rig.
  The prep opens the ORIGINAL, freezes every mesh it renders as it stands in its rest pose (every film-rig modifier evaluated at its
  RENDER setting — the rig's "performance mode" drivers on the viewport switches are removed first — subdivision capped at 2), keeps
  particle hair on its own scalp (hung on the head bone), drops the film rig, brings the rigged FBX to the original's size + place
  (one scale from the arm span, the floor, the depth of the SHOES — the hair differs between the two) and carries its weights onto the
  frozen meshes by the nearest point of its surface (all seven within 2 mm); eyes, teeth, hair → the head bone alone; a watch, buttons,
  pearls, laces → each loose part moves as ONE piece. The originals' rest pose IS a T-pose: no re-posing was needed.
- **THE POSES** (`bn_pose.py`): a Mixamo clip plays on every guest BY BONE NAME in WORLD space — a bone's turn from its own rest in the
  clip (on Y Bot) is given to the same bone from the guest's rest; the hips' travel is scaled by the hip height. No action is baked: a
  pose is computed for (clip, frame) and set. THE RAISED ARM is ours (`bn_recipe.py#raised` + `bn_guest.py#reach`): two bones solved so
  the hand is held up AT THE CHEST, in front of the shoulder, the forearm UPRIGHT in the picture (B2a-FIX 1: a band shows as a band
  round the wrist; what the hand holds is beside the face, never in front of it) — out to the side clear of the cheek (+ 8.5 cm),
  never past the doorway (0.27 m), never under 1.12 m (the posts stand a metre tall). Per-guest knobs in `CAST[...]['reach']`
  (`out`: Rain + 6 cm, Snow + 2.5 cm — their hand's skin sits inside its joints; Phil's hand is held up BESIDE him).
- **THE CAMERA = THE GAME'S** (`bn_common.py` · `bn_scene.py`): the eye 1.25 m up, level, 1.5 m in front of the rope guest; a sprite is
  the guest's whole body in ONE fixed frame of the rope plane (x ± 0.9 m, z −0.55 … 2.15 m) at **904 px a metre** — the size the rope
  guest needs on a 430-pt-wide iPhone with the game's canvases at 2 ×. `bn_scene.py#project` is that pinhole (checked against
  Blender's own projection at every run): the anchors are made with it.
- **THE LIGHT = the target look:** a warm door-spill KEY from behind the camera (+ its bounce), a MAGENTA rim from behind on one side, a
  CYAN rim on the other, a violet top light, a dim night-blue world; AgX (Medium High Contrast); transparent film; 64 samples +
  OpenImageDenoise, ONE fixed seed — the same recipe renders the same pixels.
- **THE MOVES** (`bn_recipe.py#frames` — 23 body frames a guest): `n-idle` (arms down) · `r-idle` (the RIGHT arm RAISED: THE SHOW — the
  cuff / the VIP band on the wrist, the ticket / phone / glow sticks or the umbrella / skateboard / balloon / boombox in the fist) ·
  `rl-idle` (both raised: HANDS NIGHT's "a big thing + a small thing" — the small one in the left hand) · `n-walk0…5` (WALK UP, one
  stride of Mixamo's Walking In Place) · `away0…6` (TURNED AWAY: Dismissing Gesture × 2 → the turn → four side steps off LEFT) ·
  `in0…6` (LET IN: Standing Fist Pump × 2 → the turn → four side steps off RIGHT). Mixamo's "Reaching Out" (the delivery's show clip)
  is NOT used: on a 0.95 m-wide screen a reach leaves it; the raised fist is the show. **Leaner than "6–8 frames a move" on purpose:**
  every stored frame is decoded memory on the phone (THE SPRITES, below).
- **THE PROPS** (`bn_props.py` · `bn_fit.py` · `render_props.py` — B2a-FIX 1: REAL SIZE, BODY BY BODY): each prop is fitted to each
  body from THE MEASURES (`bn_fit.py#measures` — a grid of rays that passes THROUGH hair: the face, the eyes, the nose, the upper
  lip, the chin, the skull + its hat band, the ears, the hand, the wrist's own cross-section), placed on the guest in the pose it is
  shown in, and rendered ALONE with THE BODY AS A HOLDOUT (a hand in front of a handle stays in front; the body still shades it). A
  pair that can not be fitted raises `NoFit` (nothing rendered; `nofit` in the manifest; THE BAN TABLE must ban it). Grok's models
  (real metres; `load_glb` sets `rotation_mode = 'XYZ'` — a glTF object turns by quaternion and ignored every tilt B2a asked for):
  cap (on the skull, its peak turned 48°) · cowboy hat (on the skull, from the head's widest) · headphones (the band stretched over
  the SKULL, a cup on each EAR) · THE NEON SHUTTER SHADES (the slats on the eyes, face-width × 1.12 — no visor behind them) ·
  umbrella (open, whole, over the head — only the shaft is shortened) · skateboard (80 cm, upright at the side) · boombox (compact,
  by its handle at the chest — ON THE SHOULDER for the three whose hand is beside the face) · balloon · phone (15 cm) · parrot (on
  the shoulder, beside the face). A HELD thing sits in the hand's own SKIN (`grip()` — the hand's vertices, where the joints run
  more than 2.5 cm off them: five of the seven). BUILT HERE: the four wristbands — terry SWEATBANDS built round the arm's own
  cross-section, the mark PRINTED on them (B2a-FIX 2: NEON — red dotted · yellow striped · green checked · blue plain, emissive, 6.6
  cm × 8 mm, the print dark; then graded to neon by `neon_bands.py`) — the amber VIP band (dark + matt in Blender, graded to amber,
  its pale star untouched) with its star ON it, the glow sticks (21 cm), the ticket (15 × 6.5 cm), and the troublemaker's six traits (a fan of
  mohawk spikes, a dotted bandana with its knot, white round glasses a lens an eye — never dark lenses: those are the rule's
  sunglasses —, a moustache on the upper lip, a striped scarf, a violet bow tie). A thin bright edge is added by the pack (the
  traits get none); NEVER BIGGER than the real thing. AgX washes a saturated colour pale: the bands' base colours are deeper
  than they look.
- **THE OUTFITS** (`bn_outfit.py` · `render_outfits.py` — JACKET NIGHT's four props) are MATERIAL SWAPS: leather (ambientCG Leather026's
  normal map, a silver zip) · hoodie (cords + a pocket) · Hawaiian (Grok's seamless print, short sleeves) · tracksuit (a zip, a hem,
  arm stripes drawn in the shader) are PAINTED over the guest's own torso + sleeves — a mask written on the meshes from the spine /
  shoulder / arm weights, the pattern laid out in the rest pose so it rides the body. Rendered on `n-idle` + `r-idle` only, each frame TWICE: the
  beauty + THE GARMENT MATTE (`wear(..., matte=True)`: the garment plain white, everything else a holdout) — the pack's overlay
  takes its alpha from the matte: OPAQUE (B2a kept "what changed against the plain frame": a mint hoodie over a cream jumper had
  "not changed" and was see-through).
- **THE FRONT** (`render_front.py`): brass POSTS + a red VELVET ROPE (sheen) on brass snap hooks — `rope0` clipped shut, `rope1…3` it
  unclips at the right post and swings down to hang from the left — rendered by the game's camera in a guest's own frame; THE DOORWAY:
  the brick jambs at both screen edges (ambientCG Bricks097 — colour, normal, roughness), their reveals running back to a dark steel
  frame, lit warm from behind us and magenta / cyan from the street, rendered for the whole screen (860 × 1864).
- **THE PACK** (`pack.py` — plain Python + Pillow, seconds; the ONLY place a sprite's stored size is decided): masters → WebP atlases +
  ONE manifest `assets/bouncer/guests.json`. A SPRITE = `[atlas, x, y, w, h, ox, oy, res×1000]` — its box, its top-left corner from THE
  GROUND POINT (master px), its stored scale. A guest's atlases: `a` (always), `p` (the head props, cuffs, traits, ticket, parrot —
  always), `rl` + `ph` (HANDS NIGHT only), `o` (JACKET NIGHT only). `anchors[frame][bone] = [x, y, degrees, scale]`: a prop is ONE
  sprite rendered on its `ref` frame; on any other frame the game hangs it on its bone's anchor (move, turn, scale). **Manifest v2
  (B2a-FIX 1):** a prop also carries `b` (its SOLID box) + `fc` (its share of the face, ‰); a guest `parts[frame]` (where the face,
  eyes, skull, ears, nose, lip, chin, neck, shoulders, hands, wrists land on the three standing frames — THE AUTOMATIC CHECK's
  ground, THE FIT's and the ring's) + `nofit`; `front.rope.line` (the rope's top edge at three points: the timer's path).
- **THE RUN, start to end** (each step can be stopped + started; a frame already rendered is skipped unless `--force`; `--draft` = half
  size, 24 samples, into `<WORK>\draft`): `prep_guest.py` × 7 → `render_guest.py <name>` × 7 → `render_props.py <name>` × 7 →
  `render_outfits.py <name>` × 7 → `render_front.py` → `python -P -E scripts/bouncer-render/neon_bands.py` (B2a-FIX 2: the bands graded
  to neon — after ANY run that re-renders a band; idempotent, the render kept as `<key>.raw.png`) → `python -P -E scripts/bouncer-render/pack.py --front` →
  `node scripts/bouncer-render/fit_check.mjs` (THE AUTOMATIC CHECK) → `python -P -E scripts/bouncer-render/read_sheet.py --out <folder>`
  (THE CONTACT SHEET: every prop × every body that may carry it, placed by THE FIT, 402 pt; `--only <bodies>` `--props <keys>` `--banned`).
  `pack.py --front` rewrites the three front files with the same pixels in other bytes: `git checkout HEAD -- assets/bouncer/street.webp
  assets/bouncer/door.webp assets/bouncer/rope.webp` after it unless the front was re-rendered. `<WORK>` = `Downloads\NEON\bouncer-b2a\work` (`BN_WORK`).

## WHAT THE NEXT PASSES INHERIT
- **B2a-FIX 3 (FEEL — next):** the core sounds, the rule change's sound + its full flare (B2a-FIX 2's beat is plain visuals: the card,
  the dark sign), the memory fix to ≤ ~120 MB decoded (decoding by need — the line is known 8 parties ahead).
- **B2b (THE STREET — the living scene, the sign's neon art, effects, sound, three refine passes):** the guests + the front are in
  (B2a). Open for B2b: a groomed BEARD + an afro
  are modelling jobs (B2a-FIX 1 dropped both); Phil's hand holds nothing (every held thing + the colour bands are banned on him —
  a closed-fist pose would lift that); the sign's icons are the props' own sprites on a grey bust (neon art = B2b's); the street is ONE flattened still (`pack.py#front` — unflatten it
  layer by layer); a raised-arm / outfit guest walks up on a bobbing still; the idle is ONE frame (breathing = B2b's); the DECODED
  size of the pack (docs/games/passes/bouncer-b2a.md "THE SPRITE SIZE") wants a real iPhone's verdict — the fix on file is decoding by
  need (the line is known 8 parties ahead).
- **(B2's old note, kept for the grey view):** `view-grey.js` keeps B1's layout rules (the head-room, the OUTER-side props, the
  zig-zag) and the engine's events (`R.ev`). THE READABILITY TEST decides which props go on which body; a prop that fails drops out of
  `FAMILIES` (the phone is the candidate) — that is a new rule set. The art in `Downloads\grok\bouncer\` stays OFF git.
- **B3 (THE DAILY):** the judge = `replay(seed, calls, conf)` with the day's table; the log's bounds are `replay`'s refusals; `take`
  is ready if the three tries should not share one line (today they do: the owner's "same troublemaker all day"). THE HOLD's signals
  are in the log: the gaps between calls (too fast / too uniform).
- **B4 (THE ROOM):** `MODE_CLOCK` + `clockPer`; the line is the same for every phone; the tier and the rule are the clock's.

## THE PASSES
- **B1 — THE LAB** (Dec 14 2026): `docs/games/passes/bouncer-b1.md`.
- **B2a — THE GUESTS** (Dec 14 2026): `docs/games/passes/bouncer-b2a.md`.
- **B2a-FIX 1 — FAIR TO JUDGE** (Dec 14 2026): `docs/games/passes/bouncer-b2a-fix1.md`.
- **B2a-FIX 2 — THE SHIFT** (Dec 14 2026): `docs/games/passes/bouncer-b2a-fix2.md`.
