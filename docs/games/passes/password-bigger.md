# THE PASSWORD — BIGGER TILES + CLEARER KEYS · THE DAILIES — THE PAIRS SWITCH (Dec 20) — the pass log

The owner's decisions: `docs/games/plan.md` "THE PASSWORD — BIGGER TILES + CLEARER KEYS (Ben, Dec 20)" + "THE DAILIES — THE PAIRS SWITCH (Ben,
Dec 20)". The docs: `docs/password.md` "THE BIGGER TILES" · `docs/progression.md` "THE PAIRS SWITCH". No scoring change, no rules change
(RE-PUBLISH: NO). Built on the Beelink.

## GROUP 0 — the start
- `gh run list`: no red (THE FABLE REVIEW's push 50654413618 green; every later run skipped). THE INBOX: nothing addressed to this pass. THE
  LAB's export: 242 marks, no open FIX (the timestamp-only change not committed). STEP 0: the owner's decisions → `docs/games/plan.md` (bc56da98).

## GROUP 1 — THE PASSWORD: BIGGER TILES + CLEARER KEYS
- **Measured at 390 pt (the fit's scale 0.907), before → after:** a tile 46 pt front / 44 × 39 pt back by night (the owner's measure) → **47.2
  × 47.2 pt on all four** (the lit glass; its painted slot 49 pt) — its letter's cap 18.6 → **21.2 pt**, serif → **sans** · a key face 31.4 ×
  51.7 pt in an inner strip (1.8-pt gaps, 8.8-pt margins) → **31.3 × 55.3 pt across the whole plate** (3.6-pt gaps, 3-pt margins; ENTER / DEL 46.9 pt
  wide) — its letter's cap 15.6 → **16.9 pt**, serif → sans · a key's tap cell 30.2 × 59.3 → **34.8 × 64.8 pt** (the plate in thirds) · at 430
  (the still): a tile 52 pt, a key 61 pt tall.
- **THE PICTURES** (`scripts/password-pack/pack.py`, now reading `Downloads\grok\password\redo2\`): the four redo2 paintings (the same scenes; the
  panel bigger, square 162-px slots on all four). **THE SLOTS = Grok's `slots.json`** (no measuring by eye): each tile = its slot 3 px in (the
  stills' lit glass — measured 3 px each side on all four) → 156 × 156 px everywhere, so THE REVEAL never changes the tile size; the panel's
  `frame` box from the same file. THE TAG + THE KEYS measured on the redo2 stills (where each still differs from its painting): the tag 666 × 73
  px (the back room's 651), CENTRED between the frame + the plate on all four; the keys the same on all four — 10 px side margins, a 103.5-px
  face on a 115.2-px pitch (12-px gaps), rows 184 px tall 16 apart, 30 px top + bottom, ENTER + DEL 155 px (1.5 ×). The overlay shots
  (`python pack.py overlay`): `Downloads\NEON\password-bigger\overlay\` — every slot, key + the tag on the line. Budget: 1,483 KB in all (was
  1,551); a night run 418 / 199 KB, a day run 527 / 257 (high / low tier).
- **THE LETTERS = the site's bold SANS** (Chakra Petch 700 — base.css `--font-ui`; no serif left on the play screen): the tiles' painter
  (`letters.js` — the cap 70 px of a 156-px tile = 0.449, 4 px under the middle — the font ≈ 60 % of the slot), the tag (`tag.js` — the
  still's 28-px cap → 13.33 pt at 430, numbers in the same face, the dot 1¼ em between the halves; never under 13 pt), the keys + the note (CSS —
  a key's cap 56 px of 184 → 26.7 pt, ENTER / DEL 32 px → 15.2 pt). The webfont may land after the first paint: the canvases are painted again
  once it is in (`sansReady`). Measured against the stills (430 × 932 @3x): the tile letters within 1–2 px (mean), the keys' within 1–2 px, the
  tag's text within 4 px, the same cap height everywhere. The lit glass a 1-pt rim (the redo2 stills' glass is flat); LOOK PASS 2's deeper
  green / gold kept (the owner's — the stills' brighter tone is the pre-LOOK PASS 2 palette).
- **A KEY's TAP CELL = the plate in thirds** (top to bottom — each row's face inside its third; along a row half the gaps, the end keys out to
  the plate's sides): at 375 × 548 the cells would have been 42.9 pt with the mid-gap split — now 45.9 (the house's 44 held at every size).
- **THE FIT** (`fit.js`): the binding painting is now THE BACK ROOM by NIGHT (its frame's foot 90 px over the plate): the tag's least margin 2 px
  (the still's own: 8–9 px at 3x). Every size checked (`tests/password-look.test.mjs` + `password-look.mjs` FIT): never a crop; the floors (a tile
  ≥ 34 pt, a key ≥ 40 pt) everywhere but 375 × 548, where it is now a tile 33.4 / a key 39.2 pt (THE LOOK REDO's 27.9 / 38.5 — OPEN FOR BEN, as
  before). On the shortest screens the door between GROWS a little (the tag at its 13-pt floor needs more than the back room's 90 px) — the
  seam lies behind the tag.
- **THE MOMENTS re-fitted** (`moments.py`, `moments.js`): the redo2 paintings changed ONLY the tile panel (verified: no pixel moved above y 752
  but the new frame's soft shadow) — the peephole, the door's edge + both wheels are the Dec 19 pixels, re-cut from the new paintings. **The
  door's edge light** — the seam (x 1086 / 1102) now runs BEHIND the wider panel: the light is masked off over the frame's rows (it shows above
  the panel + below it, never across the tiles). **The vault wheel** — the panel's top rail (y 772 on both back screens) stands IN FRONT of the
  wheel's lower bracket: the turning layers are clipped at it (`.pw-mo-wclip`). By day the lowest handle now runs behind the rail, so its hidden
  tip is cut from the Dec 19 painting (`Downloads\grok\password\redo\back-day.png` — the same wheel, whole): a turn never brings a cut-off handle
  round; the plate + every pixel above the rail are the new painting's. The turn at 0° = the painting (mean |Δ| 0.25 / 0.43 of 255). **The light
  round the panel** = the new frame box (`slots.json`).
- **THE FRESH-EYES REVIEW** (three rounds — a new reviewer each, given ONLY the approved stills, the shots + the clips' frames):
  - **Round 1** — NO on composition (the corner buttons), the letters' weight + the keys' width, and 8 of 10 clips. Fixed from it: **THE FLIP** —
    a tile's colour showed ~20 frames before its turn (the mark landed on a timer beside a CSS animation; a late first frame let the colour lead)
    → the turn runs on the Web Animations API in two halves, the mark lands when the first half ENDS · the won row's bounce (a fixed 9 px — more
    than the redo2 rows' 4-pt gap: E rode over H) → 3.5 pt, scaled, over before THE DOOR's light · the end screen's fade slid the tiles 14 px
    across the painted rails → a pure fade, the end panel in place · the keys went blank while the front door was still up → kept to THE CUT ·
    the brass key edge was drawn INSIDE the key (2–5 px narrower than the stills') → outside · the keys' + the tag's ink 10–15 % heavy → 600 + a
    hairline · the key cream → the redo2 stills' · by day the lowest peg's painted shadow stayed on the rail as the peg turned → a clean rail
    patch crossfades in while the wheel moves · the door's edge light left a dark gap under the rail → its feather across the frame's edge.
  - **Round 2** — Q2 tiles in the slots YES. Fixed from it: the tiles' letters 8–20 % heavy → 600 + a hairline (all lettering now within ±3.5 %
    of the stills' ink, measured) · the inks a shade cream → the stills' samples · a solved front door's keys a guess behind → its final marks
    at once · the lit glow too tight (7 %) → 10 %. Checked + not a defect: ENTER / DEL + the key heights (the luminance profiles put every key
    edge in the stills' columns + rows within 1 px — the reviewer's box counted the brass ring) · a dark notch on the rail by day at rest (the
    painting's own pixels — in the still too).
  - **Round 3** — Q4 THE KEYPAD: YES; Q2 positions YES; solve + guess clips YES (the flips edge-on, the bounce in the gaps, the edge light behind
    the frame, the wash clean). Fixed from it: the tiles' hairline added 2–4 px to the cap → folded into the cap (exact now) · ENTER / DEL + the
    tag still 6–17 % heavy → lighter hairlines · the end's slow cross-fade (the keys lingering over the plate, the slots through the panel's
    backing) → a 0.25-s leave, the backing in 0.18 s · on a fresh mount the keys + the tag showed on the bare base before the painting faded in (in
    the real game too) → they come in with it.
  - **Round 4** — Q2 + Q4 YES; the flips' colour edge-on, the bounce, the keys' marks in step: checked fine. Fixed from it: **the night door's
    edge light ran on the iron strap** (LOOK PASS 2's x 1086 — the seam's darkest column is 1104–1106, measured on the painting; two reviewers
    saw it) → 1105 · a pale band over each letter just after its flip (the tile's preserve-3d — the flat glow plane cut through the turning glass)
    → the perspective in the turn itself · the keys faded in behind the painting on a fresh mount → on its own 0.45-s curve.
  - **Round 5** — Q2 + Q4 YES; solve + guess clean (the flips, the edge light ON the seam, the keys' marks in step). Fixed from it: on a fresh
    mount the keys faded in see-through over the fading-in plate → a cover in the base's colour fades OUT over the whole composed screen · the
    end showed the bare painted plate between the keys + the end's backing → the backing cross-fades with the leaving keys (dark into dark),
    shown a frame later (its first layout outside play: Layout 0 held).
  - **Round 6** — Q2 + Q4 YES; solve, lockout, guess, vault (night + day) NO DEFECT. Fixed from it: on the mount the painting still ran its own
    0.45-s crossfade under the lifting cover (the keys + the tag came up ahead of it) → the first painting goes on at once under the cover, the
    cover lifts a frame later (measured: the name plate + the keys now rise in step, 0.13 → 0.75 of final on the same frames).
  - **Standing NOs — not this pass's to change** (OPEN FOR BEN where new): the ‹ BACK + music discs (the house's corner buttons — THE LOOK
    REDO's named call) · LOOK PASS 2's deeper green / gold (the owner's, for the white letter's 3 : 1 — the redo2 stills carry the older, brighter
    gold) · Chakra Petch's own shapes (narrower S / C / E than the stills' face — the owner named the site's UI font) · LOOK PASS 2's approved
    moments: the glow round three sides of the panel (none across the top, where the wheel's bracket stands in front), the wash's ~98 % peak with
    its one CUT, the peephole's two leaves, the even-lit wheel mid-spin by day, the edge light on the measured seam.
- **THE CHECKS:** `tests/password-look.test.mjs` (the tiles 156 × 156 on all four in their frames, the tag centred, the keys' spread, every tap
  cell ≥ 44 pt, the plate in thirds) · `tests/password-moments.test.mjs` (the edge masked over the frame, the clip, the panel's light = the
  frame) · `password-look.mjs` 94 / 94 (FIT · LOOK · ENDS · PERF) · `password-moments.mjs` 58 / 58 + the ten clips.
- **60 fps** (390 × 844 @3x, the CPU slowed 4 ×, route A + B through every moment): p95 16.8 ms, 3 of 1,373 frames over 25 ms, **Layout 0,
  image decodes 0** (the first run; after every review fix: p95 16.7 ms, 5 of 1,384 over 25 ms, Layout 0, decodes 0).

## GROUP 2 — THE DAILIES: THE PAIRS SWITCH
- `js/core/alt-pairs.js`: `PAIRS_SWITCH = 'd20261228'` + two rows in `ALT_PAIRS` — { glow, coastclear, first glow } · { sideways, drop, first
  sideways }. Before Dec 28 their weekday `days` answer exactly as before; from it the shared rule decides. ONE source: the server's day set
  (`api/_lib/dailies.js#liveFor` → `core/daily.js#playsOn`), today's `pairs`, THE RACE's week days (`api/daily.js` — liveFor per day) and each
  game's week rule (`core/weekly.js#weekRule` — the pair's 3 / 2, which these four already had: no scoring change) all read it.
- **The words that named weekdays:** the week help's pair lines (`js/daily/week-text.js#pairRules`) now read the day's rule from the same module —
  "share a day (Tue · Thu · Sat …)" through Dec 27, "take turns — one of them every day" from Dec 28; the server's old `pair` flag (an older
  phone's weekday line) is no longer sent once the GLOW WORDS pair takes turns.
- **THE TABLE** (checked day by day in `tests/alt-pairs.test.mjs` on the real rows + the owner's /admin go-lives):

  | day | GLOW WORDS / COAST CLEAR | SIDEWAYS / THE DROP | BREACH / HIGH RISE |
  | --- | --- | --- | --- |
  | Sat Dec 26 | GLOW WORDS (old weekdays) | THE DROP (old weekdays) | HIGH RISE |
  | Sun Dec 27 | COAST CLEAR (old weekdays) | THE DROP (old weekdays) | BREACH |
  | Mon Dec 28 | **GLOW WORDS** (the switch) | **SIDEWAYS** (the switch) | HIGH RISE |
  | Tue Dec 29 | COAST CLEAR | THE DROP | BREACH |
  | Wed Dec 30 | GLOW WORDS | SIDEWAYS | HIGH RISE |
  | Thu Dec 31 | COAST CLEAR | THE DROP | BREACH |
  | Fri Jan 1 | GLOW WORDS | SIDEWAYS | HIGH RISE |
  | Sat Jan 2 | COAST CLEAR | THE DROP | BREACH |
  | Sun Jan 3 | GLOW WORDS | SIDEWAYS | HIGH RISE |
  | Mon Jan 4 | COAST CLEAR | THE DROP | BREACH |

  (The old weekdays repeat across a weekend — THE DROP Sat + Sun; from the switch day on, never a game two days running.)
- **THE GOLDEN CHECK:** every day before Dec 21 = the old rule's set; Dec 21–27 = the old set but BREACH / HIGH RISE; from Dec 28 the two weekday
  pairs alternate too, every daily outside the pairs as it was, one game a slot.

## THE FINAL LOCAL RUN (the Beelink, nothing else busy; fresh emulators + a fresh `--emu` server)
- unit 4,017 / 4,017 · `password-look.mjs` 94 / 94 (FIT · LOOK · ENDS · PERF — **60 fps: p95 16.8 ms, Layout 0, image decodes 0**) ·
  `password-moments.mjs` 58 / 58 + the ten clips (`Downloads\NEON\password-bigger\clips\`) · STILLS 4 / 4 (`…\password-bigger\compare\`) ·
  `e2e-password.mjs` 42 / 42 · smoke 42 / 42 (THE PAGES LOAD — Chromium + WebKit) · `/api` 108 / 108 (api/daily.js changed) · rules not
  touched (RE-PUBLISH: NO).
- A red on the way, its cause found (not the code): after an emulator restart the `--emu` server kept the old database's day in memory → the
  test's miss word landed a HIT on a different PASSWORD pair; the emulators + the server restarted together = 42 / 42. The E2E's miss check
  now names what it saw (the guesses + the marks).
- THE PREVIEW gained `&frame=WxH` (a Safari-height check on any phone).

## THE CLOUD RED (run 50668966978 — the first tagged push, 92e4875f) + ITS FIX
- `daily-module.test.mjs` (the cloud's rules + /api + smoke job; not in this pass's local run — only `server.test.mjs` was): "a RESEED in the
  last minute before 4 am" builds COAST CLEAR's board on its fixed clock's day 51 = **Wed Dec 30 2026 — GLOW WORDS' day under the new rule**; GLOW
  WORDS isn't registered in that test, so COAST CLEAR played on NO day there (no board stored → a null read). A real gap, not the test's: a pair
  took turns even with one game off. **The fix:** a pair alternates only while BOTH its games are live (`core/daily.js#altPairsLive`, used by
  `liveFor` + `livePairs`) — the weekday pairs' own rule (`pairLiveIn`); with one game off the other plays every day. New test: GLOW WORDS not
  live → COAST CLEAR every day; THE DROP not opened → SIDEWAYS every day. The whole cloud job then run LOCALLY, its own list in its order
  (`emulators:exec`: rules · server · progression · sightings · lab · vault-2b · vault-2c · daily-module · password · coastclear · friends ·
  holdem-server · smoke · sideways-nogl · conn · presence) before the second push.

## OPEN FOR BEN
- **THE GOLD + GREEN:** the redo2 stills carry the BRIGHTER lit colours (gold #de9c20 · green #2eb05c); the game keeps LOOK PASS 2's one-step
  deeper ones (#b78520 / #27a254 — your call then, for the white letter's 3 : 1). Every reviewer named the gold "duller" — keep, or go back to
  the stills' (the white letter would sit at 2.1 / 2.4 : 1)?
- **THE FACE:** "the site's bold sans UI font" = Chakra Petch (base.css `--font-ui`); the stills' lettering is a wider neutral grotesque (its S,
  C, E, J + the Q's tail differ — the size, weight, colour + places match). Say if you want the phone's own system sans instead.
- **THE CORNER BUTTONS** (‹ BACK + music) are not in the stills — the house's corner rule (THE LOOK REDO's named call); by day the ‹ disc sits on
  the window's light.
- **375 × 548** (the smallest iPhone in Safari with its bars): a tile 33.4 pt / a key 39.2 pt — a hair under the 34 / 40 floors (was 27.9 /
  38.5); every other size holds them; the tap cells ≥ 44 pt everywhere.

## THE CLOUD: GREEN — run 50671745473 (ede7ede1; deploy-watch 50671745497 success; harbor skipped — a ci push). LIVE.
