# THE BOUNCER — B1: THE LAB (Dec 14 2026 — the engine, the sim, the grey-box lab page)

A new game's first pass: is turning guests away / letting them in by a changing door rule FUN on an upright iPhone? Nothing else is
built until that answer. The game's doc: `docs/bouncer.md`. The owner's decisions: `docs/games/plan.md` "THE BOUNCER (Dec 13–14)".

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched. The lab makes no server call
at all (its test reads the request list: nine modules, its sheet, the fonts).

## OPEN FOR BEN
1. **THE VERDICT — play it:** `https://www.neonspeakeasy.com/bouncer-lab` (after this push's deploy) · on the beelink:
   `http://192.168.1.187:5190/bouncer-lab`. Tap the LEFT half to turn away, the RIGHT half to let in. The LAB tab (top left) is the
   meter + the switches (FORCE a house rule / a prop family, JUMP to a rule layer, speed ×). Fun → B2 gets built; not fun → say what
   felt wrong and which switch came closest. It is a GREY-BOX: block people, flat props, no sound — judge the game, not the art.
2. **A FAST CALL SCORES THE SAME AS A SLOW ONE.** You wrote "a tap is allowed while the front guest is still walking up (rewards fast
   readers)". Built: the tap is allowed (from 0.13 s after they step up) and the next guest steps up at once — so a fast reader moves
   through the line faster. But your score list has no speed term, so a fast call earns the same points. If "rewards" should be POINTS
   (say + 50 % for a call made before they reach the rope), tell me — it is one number in the table and the sim re-proves the curve in
   a second. Not built: it would be a scoring rule you did not ask for.
3. **SAME AS LAST — my verdict: TWEAK, and the tweak is in the lab.** As you described it (in only if they match the guest before) it has
   one unfair moment: the first guest under the sign has to match a guest you judged by ANOTHER rule — you were looking at their
   sunglasses, not their hat. So in the lab the sign SHOWS the last guest's prop while it says SAME AS LAST (the icon changes with every
   guest): memory helps, a glance saves you. Try `…/bouncer-lab?house=same`. Keep it like this, go back to pure memory, or cut it.

Nothing else is yours to decide; the calls below are yours to overrule.

## THE METER'S NUMBERS (the beelink — Chromium on its GPU, 390 × 844 @3, the canvases at 2)
- **PRESS → DRAWN:** p95 **1 frame / 16.2 ms** (a real thumb by CDP touches, six taps; from the page hearing the press to the frame
  that drew the call being handed over). From the touch event's own stamp: 49 ms — headless Chromium queues an injected touch three
  frames; a phone does not. A frame that owes no tick but holds a tap runs its tick early, so a tap never waits a second frame.
  **Your iPhone's own number is on the panel.**
- **4× CPU, a bot at the door for 20 s:** the busiest night (PAIRS ALL NIGHT, late, DOWNPOUR) **59.9 fps** · frame p95 16.8 · p99
  16.9 ms · 1 of 1,171 frames over 20 ms; a plain night from the start **60.0 fps** · p95 16.8 · p99 16.9 · 0 of 1,172.
- **Garbage in play** (Chromium's allocation sampler, a bot calling 1.7 guests a second): the lab's own code makes **0.6 KB of objects
  a second** (HIGH RISE's line: 12) — the HUD's words at a call. Boxed numbers (Chromium only — a fraction handed to a canvas call costs
  12 bytes there; Safari's engine boxes nothing): **17 KB a second**, down from 223 (rounded boxes through the browser's own `roundRect`,
  the star as ONE path, whole-number places) — what is left is two fractions a figure (its scale). The heap grew 0.5–0.7 MB in 20 s.
- **Three canvases** at 780 × 1688 (390 × 844 @2): the street painted once a night, the sign once a rule, the line every frame.
- NOT MEASURED: a real iPhone (that is what the lab is for). WebKit here proves the page + the engine (JavaScriptCore = V8 on 40
  nights' hashes), never a frame time.

## THE SIM'S CURVE (1,000 seeds a bot — `node scripts/bouncer-sim.mjs --seeds=1000 --houses=1`)
| who | lasts p10 · p50 · p90 (s) | guests p10 · p50 · p90 | score p10 · p50 · p90 | strikes: wrong · too slow |
| --- | --- | --- | --- | --- |
| THE MACHINE (a perfect reader, 0.3 s) | NEVER OUT: 200 / 200 reach the hidden 30:00 | 4,807 · 4,817 · 4,827 | ≈ 22.6 million | — |
| `ace` (reads in 0.50 s) — target 4 min + | 252 · **429** · 567 | 429 · **727** · 968 | 283,030 · **674,560** · 1,118,060 | 81 % · 19 % |
| `sharp` (0.60 s) — target 2 – 3 min | 78 · **164** · 242 | 114 · **231** · 343 | 27,030 · **96,250** · 186,650 | 89 % · 11 % |
| `decent` (0.73 s) — THE MID BOT, target 60 – 90 s | 42 · **83** · 118 | 49 · **98** · 139 | 5,370 · **21,250** · 40,710 | 89 % · 11 % |
| `casual` (0.88 s) | 38 · **59** · 83 | 38 · **58** · 83 | 2,790 · **7,670** · 15,300 | 81 % · 19 % |
| `rookie` (1.07 s) — target 45 – 60 s | 31 · **48** · 61 | 25 · **39** · 50 | 1,050 · **3,120** · 5,920 | 78 % · 22 % |

- **Every target is met**, and good players are out at clearly DIFFERENT guest counts — the medians: 39 · 58 · 98 · 231 · 727 guests
  (each skill 1.5 – 3 × the one below; no clump at the top: THE MACHINE shows there is no wall to clump against). The scores spread
  wider still (3 thousand → 675 thousand): the weekly race separates.
- **THE CURVE** (walk + window a guest): 2.5 s at the first guest → 1.5 s by guest 14 → ≈ 1.1 s by guest 40 → ≈ 0.8 s by guest 130 →
  ≈ 0.65 s by guest 300 → flattening toward 0.42 s (never reached). `docs/bouncer.md` "THE TUNING TABLE".
- **The bots are assumptions about people** — a comfortable read of 0.5 s (the ace) to 1.07 s (a first-timer), the pace of a
  one-feature yes / no card game — with a human's trade: squeezed for time they hurry, and the hurry costs accuracy. Your thumb is the
  real test; if you last far longer or shorter than "decent", the curve moves, not you (`?speed=` on the panel tries it at once).

### EVERY HOUSE RULE against THE PLAIN NIGHT (the median night's length, the same 1,000 seeds; ⚑ = over ± 20 %)
| house rule | `ace` | `sharp` | `decent` | `rookie` | verdict |
| --- | --- | --- | --- | --- | --- |
| THE PLAIN NIGHT | 438 s | 172 s | 86 s | 51 s | (the baseline — never a day's pick) |
| PAIRS ALL NIGHT | + 2 % | − 2 % | − 6 % | + 1 % | **KEEP** — it costs almost nothing in the sim; in the lab a pair at the rope fits a 390 pt screen with its props on the outer sides (never on HANDS NIGHT: the table) |
| DOUBLE TROUBLE | − 1 % | − 3 % | − 4 % | − 3 % | keep |
| SAME AS LAST | − 4 % | − 2 % | − 2 % | − 4 % | **TWEAK** (OPEN FOR BEN 3) — fair in the numbers; unfair in its first guest without the sign's help |
| SIGN GOES DARK | − 3 % | − 3 % | − 3 % | − 3 % | keep |
| EARLY FLIP | + 1 % | + 1 % | − 1 % | − 3 % | keep |
| VIP RUSH | − 5 % | − 5 % | − 9 % | − 6 % | keep (never on WRISTBAND NIGHT: the table) |
| DECOY NIGHT | − 10 % | − 15 % | − 14 % | − 9 % | keep — the hardest night, inside the line; watch it in B3's first week |

No flag: every house rule is within 16 % of the plain night for every skill.
**THE MATCH CLOCK** (B4's mode, the same seeds): rookie 45 s · casual 62 s · decent 91 s · sharp 215 s · the ace 580 s — the mode works;
its own pace (`clockPer`) is B4's to tune.

## WHAT WAS BUILT
- **Step 0:** your decisions → `docs/games/plan.md` "THE BOUNCER (Dec 13–14)"; `docs/bouncer.md`; CLAUDE.md's doc row; the lab export
  (0 open FIX marks).
- **GROUP 1 — THE ENGINE** (`js/games/bouncer/` tuning · night · engine — pure, integers only, 60 ticks a second): 21 props in 7 body
  slots; four PROP FAMILIES (a main slot + a side slot, so a combined rule can be worn); seed → THE NIGHT (weather, family, house rule,
  troublemaker(s), the ramp) + THE RULE SCHEDULE (simple → flip → simple → combined, then a mix; uneven gaps 8–14 → 5–9; pairs from
  guest 30, the dark sign from 70, flips inside combined rules from 100, a VIP inside a pair from 130, the troublemaker's return) + THE
  LINE (parties built ahead into a ring, each from its own dice); the door's verdict; the step (the call, THE LOCK, the buzzer's 0.5 s,
  TOO SLOW, the flicker THEN the new rule, the streak capped ×4, the first-call bonus); the daily's guest count OR B4's match clock on
  the SAME schedule; a run = seed + conf + the calls (guest · side · tick); `replay` = the same step; the packed line. ONE tuning table.
- **GROUP 2 — THE SIM + THE BOTS** (`bot.js` · `scripts/bouncer-sim.mjs`): five human skills + THE MACHINE. What the sim found before
  any pixel: (a) with a fixed reaction time the window never mattered — every bot died of read errors at a constant rate (luck, not
  skill) → the bots got a human's speed–accuracy trade and the curve was tightened until each skill is squeezed where its own read no
  longer fits; (b) pairs under that tighter window were a wall for first-timers → a pair waits 30 % longer; (c) the same sign could come
  up twice in a row (a combined rule and its mirror) and a troublemaker kept the last night's body on a re-used run — both fixed, both
  held by tests.
- **GROUP 3 — THE LAB** (`bouncer-lab.html` · `css/bouncer-lab.css` · `lab.js` · `view.js`): grey-box at the real layout — the HUD, the
  neon rule sign (the rule as icons on grey busts + its words + the house rule's mark), block figures with BIG prop shapes scaled by
  distance, the rope, the two halves, HOW TO PLAY (OK + "Don't show again"), TONIGHT, BANNED TONIGHT's 2 s, the buzzer (0.5 s, with
  WHY), TOO SLOW, the end card, THE PANEL (THE FEEL METER, the seed, FORCE a house rule / a family, JUMP to a layer, speed ×, the match
  clock, a bot, THE REPLAY LINE — shown, checked, and played back from a pasted string). Night only. No sound. In the local server's
  page map, THE PAGES LOAD list, CLAUDE.md's page list.
- **TESTS + DOCS:** below; `docs/bouncer.md`, this log, ROADMAP + its history, `docs/testing.md`, CLAUDE.md (a doc row, the page list).

## CALLS I MADE (yours to overrule)
- **THE QUEUE CLOSES UP AT ONCE:** after a right call the next guest steps up immediately — you set the pace, the window (their walk +
  their patience at the rope) sets the limit. A queue, not a conveyor: nobody waits for a belt.
- **THE LOCK = 0.13 s** after a guest steps up before a tap can call them (a double tap never calls a guest you have not seen). A tap
  inside it WAITS for it (never lost). A tap during BANNED TONIGHT, on the buzzer or while the sign flickers is DROPPED: the line stands.
- **THE FLICKER HOLDS THE LINE** for its half second, and the first guest under a new sign waits 0.4 s longer (the sign has to be read).
- **THE HIDDEN 30:00** (the site's rule for every endless game) is in — "no cap" for a person: the ace's 90th percentile is 9½ minutes.
- **FOUR PROP FAMILIES** from your "headwear / hands / jacket …": HEADWEAR (caps · cowboy hats · headphones + sunglasses) · HANDS
  (umbrellas · skateboards · balloons · boomboxes + glow sticks · phones) · JACKET (leather · hoodies · Hawaiian · tracksuits + parrots) ·
  WRISTBAND (the four colours + tickets). Each has a second body area so "A + B" can be worn at once.
- **THE COMPATIBILITY TABLE has two rows:** HANDS NIGHT never meets PAIRS ALL NIGHT (two open umbrellas side by side hide each other) ·
  WRISTBAND NIGHT never meets VIP RUSH (the gold band sits where the colour does). DECOY NIGHT needs BANNED in play (it always is).
- **EVERY DAY HAS ONE HOUSE RULE** (never a plain night; the plain night is the sim's baseline + the panel's "none").
- **THE TROUBLEMAKER'S TRAITS:** three body areas × three — HAIR (mohawk · afro · pigtails) · FACE (round glasses · moustache · face
  paint) · NECK (scarf · bow tie · gold chain); two areas a troublemaker. On HEADWEAR NIGHT: FACE (not the round glasses) + NECK, so no
  hat ever hides a trait. A guest of the line never carries a banned trait by accident (a decoy is always deliberate, exactly ONE trait).
- **WHO BREAKS THE RULE:** a VIP breaks it 70 % of the time (else the star means nothing) · a decoy passes it 65 % (turning them away
  is the trap) · the troublemaker matches it whenever they can.
- **THE POINTS you left open:** 10 × the speed tier a right call · the streak ×2 from 5 in a row, ×3 from 12, ×4 from 20 · the first
  right call under a new sign + 3 × (10 × tier) · a pair = double · turning the troublemaker away + 5 × (10 × tier).
- **THE SPEED TIERS go by guests judged** (6 · 14 · 24 · 36 · 50 · 66 · 84 · 104 · 126 · 150, then one every 30, for ever).
- **A PAIR WAITS 30 % LONGER** than a single (two to read).
- **EARLY FLIP** = the first flip at guest 3–4 and every second sign is the last one flipped — inside combined rules too, from the start.
- **THE SIGN'S WORDS:** `CAPS GET IN` · `NO SUNGLASSES` · `GREEN WRISTBANDS ONLY` · `CAPS + SUNGLASSES GET IN` · `CAPS + NO SUNGLASSES`
  (a flip inside a combined rule: the wanted one first) · `SAME AS LAST GETS IN`. A rule is always "ALL of these" — never NOT-with-OR.
  Always "sunglasses".
- **THE BUZZER SAYS WHY:** `They match the sign (CAPS GET IN)` · `They don't match the sign (…)` · `A VIP: the gold star always gets
  in` · `BANNED TONIGHT: always turn them away` · `A pair: BOTH must pass`.
- **THE GUESTS CARRY THEIR PROPS ON THE OUTER SIDE OF THE QUEUE** (a raised hand shows the cuff + the small thing; the big thing and
  the parrot on the same side) and the queue zig-zags — that is what lets the NEXT guest read behind a rope guest who fills 60 % of the
  screen. B2's rendered guests should keep it.
- **ANOTHER TAKE** (`conf.take`): the engine can deal another line on the same night (same weather, house rule, troublemaker). Off: all
  three tries of a day share one line, as you wrote. It is there if B3 wants try 2 and 3 to differ.
- **A new night each run in the lab** unless `?seed=`; the lab keeps your best score + "don't show again" in this browser only.
- **THE FINAL PUSH CARRIES THE HARBOR TAG, not the ci one:** the last cloud harbor run (THE BOOT HANG PASS) is RED and its two fixes
  went up untagged — only a harbor-tagged push runs harbor again (it runs the tests job too). NO RED IS EVER CARRIED.
- **THE PREVIEW SERVER on :5190 was restarted** (it was an older `serve.mjs` that did not know `/bouncer-lab`).

## THE LOOK REVIEW
The shots: `Downloads\NEON\bouncer-b1\` (15 screens × 390 / 402 / 430 @3 + 1440 × 900; `pt\` = the first round's phone-size copies,
re-made for the second) — never the repo.
1. **My first pass (390):** the street was confetti (random windows + hard reflection bars) → rebuilt as calm blocks with ONE neon bar
   each; the buzzer was a timed fade that had gone by the time you looked → it now stands exactly as long as the line does; the HUD's two
   small rows read as one line → the speed bar moved before its label; the afro wore a second hair cap; the VIP's star was a blob → one
   upright gold star with a white edge.
2. **My second pass:** far guests crowded the NEXT guest → from the 4th on the queue closes in behind the rope guest's head; a tap could
   wait a second frame (p95 2 frames) → every tap is drawn in the next frame.
3. **THE FRESH-EYES REVIEWER** (a subagent that did not build the pass; every screen at 390 at point size + at 3×, samples of 402 / 430 /
   1440; judged: readable in ~200 ms · the sign + the rope guest + the next guest clear · nothing overlapping · no pills). Round 1 —
   **2 MUST FIX, 9 SHOULD FIX, 7 NITS; no pill anywhere.** All fixed but two nits:
   - MUST — a far guest's bright props over the rope guest's head / shoulders read as the rope guest's (cyan headphones over a cowboy
     hat under a HEADPHONES rule) → **only the rope guest and the NEXT guest are in colour; everyone further back is a grey silhouette**
     (this also answered "which one is next?").
   - MUST — the side guests' outer props were cut by the screen's edge → the next guest stands further in and a little smaller (the
     widest thing they carry is 3–4 pt inside the edge at all three phones — the layout test holds it); the boombox is carried closer.
   - SHOULD — DOUBLE TROUBLE's label did not say whose traits were whose → each pair of traits under its own figure · the sign competed
     with BANNED TONIGHT → it waits dimmed · the moustache vanished on dark skin → black with a pale edge · THE SIGN IS DARK was the
     faintest text on any screen → bold, + "the last rule still counts" · a pair was never explained → A PAIR: BOTH MUST PASS + a line
     on HOW TO PLAY · "ridged" and "striped" cuffs were both bars → the ridged one has a toothed edge · the skateboard read as a stick →
     a wide violet deck, four wheels · the ✕ / ✓ ghosts looked switched off → tinted, less faint · wording (the TONIGHT label, a bot's
     best score, the buzzer's why).
   - NOT changed, on purpose: the score's zero looks like a strike box (the site's number font — B2's HUD) · a balloon tops out 6 pt
     under the sign (the layout's own rule: it can not touch).
   Round 2 (the re-shot set): every round-1 MUST is FIXED; **one NEW must** — my pair reminder ran into TURN AWAY at 390 / 402 → it
   hangs under the sign now (re-shot + looked at: clear) · the end card's "should be OUT — PHONES GET IN" contradicted itself → "They
   don't match the sign (PHONES GET IN)" on its own line · the dimmed sign was see-through → the box stays solid, its content dims.
   **Left as it is (the reviewer: SHOULD / NIT):** when the NEXT guest wears headphones and the rope guest a cowboy hat, the cup touches
   the brim by ≈ 3 pt — two coloured guests side by side on a 390 pt screen; B2's rendered guests + the readability test own it.
Rough by design: block people, flat props, no sound, no ambient street, no camera juice.

## THE TESTS THIS PASS RAN (the beelink; every server it started is stopped — see the end)
- **Unit** `node tests/unit.mjs`: **3,667 green** (26 new: `bouncer-engine` 18 · `bouncer-seeds` 1 — 250 nights × the five bots,
  replay = live on the log and the packed line · `bouncer-lab` 7).
- **The lab E2E** `tests/integration/bouncer-lab.mjs` (a plain `serve.mjs` on :5196): load · cards · input · run · replay · layout
  **90 / 90** · shots **120 / 120** (60 screens, no page error on any) · speed + alloc **10 / 10** (under the machine's timing lock) ·
  webkit **9 / 9** (real taps, THE REPLAY LINE green, the page's log + 40 seeded nights on the same hash in JavaScriptCore and Node).
- **THE PAGES LOAD** (`kit/page-loads.mjs`, fresh emulators + `serve.mjs --emu`): 26 / 26 — every page with its own script, `/bouncer-lab`
  among them, in Chromium + WebKit.
- **THE SIM**: the tables above (1,000 seeds a bot; ≈ 1 s a table).
- NOT RUN (untouched): the rules tests, the `/api` tests, the smoke test's games, every game's E2E, the harbor suite locally (THE LOCAL
  TESTING RULE: the cloud's, on this push's tag — and it is the run that confirms THE BOOT HANG PASS's two untagged test fixes).
- **REDS MET:** none carried. Two reds were mine on the way and fixed at their cause: the layout check found a pair's widest prop 19 pt
  past the edge at 402 / 430 (the pair made smaller — the check kept), and the engine tests found a sign that could repeat + a
  troublemaker's body kept from the night before on a re-used run. **The cloud's one red (a harbor check that was only true at
  60 fps): THE CLOUD, below.**

## THE INBOX
Read at the start, after each group's commit and before the final tests: no entry for THE BOUNCER. This pass's OPEN FOR BEN entry is
appended (the inbox write rule: re-read first, append only).

## THE CLOUD
- **At the START:** the last tagged harbor run was RED (THE BOOT HANG PASS: audio `music`'s RETURN + street's `freeze`), both fixes
  pushed untagged (3a720506). So this pass's final push carries the harbor tag (it runs the tests job too).
- **RUN 1 (395452ea):** tests GREEN · deploy GREEN · harbor: **audio + street GREEN — THE BOOT HANG PASS's two fixes are confirmed** —
  and ONE new red, in a job this pass never touched: perf › `9g THE CRANE NEVER PULSES` (1.29 % against its 0.6 % line; 0.00 % in the
  two runs before).
  - **The cause (not the crane):** the check read every frame against a 31-FRAME RUNNING MEDIAN — which is the frame's own baked
    step only while a 1° step of the crane lasts ≥ 16 frames, i.e. at 60 fps. The cloud drew slower for a moment: one step lasted 14
    frames, the median became its neighbours' ink, and the honest difference between two baked frames (61,400 vs 62,203 — exactly the
    1.29 % reported) was read as a pulse on 14 of 240 frames, over the 5 % a p95 allows. Reproduced on the beelink with the page
    throttled: the old reading is 0.00 % at 1×, **1.37 % at 4× · 1.25 % at 6× · 2.07 % at 8× CPU** (red from 4×).
  - **The fix (the check, made true at any frame rate — not loosened):** "never pulses" = the lattice's ink is CONSTANT while one
    baked frame is up (the old blend moved it 1.2 % through every step). The check now groups its samples by the baked frame drawn
    (the slew, one frame a degree; a sample within 0.03° of a half is left out, never guessed) and holds each group's ink within 0.3 %
    — measured 0.00 – 0.01 % at 1×, 4×, 6× and 8× CPU — plus: the crane moves (≥ 3 frames), the lattice is in the box, no step frame
    to frame is a flash (< 4 %; measured ≤ 2.4 %). `tests/integration/harbor-e2e/perf.mjs` 9g; `TW_PULSE_CPU=4 ONLY=tower` = the
    cloud's slow frames. The tower group locally: 15 / 15 at all four speeds.
- **RUN 2 (this fix, the pass's second and last cloud run):** **tests GREEN · harbor GREEN (all 15 jobs — perf, audio, street among them) · the deploy GREEN** (6253b62b). No
  red is carried out of this pass.

## THE SERVERS
This pass's own: a plain `serve.mjs` on :5196, the emulators + `serve.mjs --emu` on :5173 — all stopped by PID as its last step. The
preview server on :5190 (yours, for the tappable link) was an older `serve.mjs` that did not know `/bouncer-lab`: stopped and started
again from this checkout, left RUNNING.
