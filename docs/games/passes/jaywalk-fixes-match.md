# JAYWALK — FIXES + MATCH: THE THREE REDS · THE NO-HUD SWITCH · FREEFALL's MATCH FIXES (Nov 28 2026 · the Beelink · Opus 5.5)

The owner's decisions: `docs/games/plan.md` "JAYWALK — FIXES + MATCH (Nov 28)". As built: `docs/jaywalk.md` "THE MATCH FIXES" + "THE NO-HUD
SWITCH". **No rules change** (`database.rules.json` untouched; `game.ends` / `game.rescored` ride under `rooms/$code/game`, which has no
child whitelist; the leaver's `e` is the rule JAYWALK already had — its own GO + 3 h). Course rules (v1 + v2), hits, the trail and the look
unchanged; three.js untouched. Logs + shots: `Downloads\NEON\jaywalk-fixes-match\`.
THE ADD-ON INBOX: the FIX PASS B entry (JAYWALK's half) + the two Nov 28 "any pass" entries built; the FIX PASS C anti-cheat entry left OPEN
(the NEXT JAYWALK pass); nothing new arrived during the pass. THE CARD LAB: 226 marks, no open FIX.

| group | commit | what |
| --- | --- | --- |
| Step 0 | aa41a11b | the owner's Nov 28 decisions in docs/games/plan.md (+ the lab export) |
| 0 — THE THREE REDS | 55c55d0a | date-bound fixtures made date-proof; the grace asserted on both sides |
| 1 — THE NO-HUD SWITCH | af29b170 | the lab's `&nohud=1` |
| 2 — FREEFALL's MATCH FIXES | 1de4f611 | S1 · S6 (a) + (b) · S7 · S9 · S15 · the yielded duplicate tab |
| 3 — THE TWO ANY-PASS ITEMS | b7a09735 | the end-screen icons in the game's colour · the solo XP line's DONE |
| the close | (the tagged commit) | this log, the final run |

## GROUP 0 — THE THREE REDS: all three DATE-BOUND fixtures, no player affected
The cause, proven: THE PROOF PASS's old-phone grace ended **Nov 27 09:00 UTC** (`core/proof.js#T0_SUNSET_MS` — a GO into a tree with no stamp
`t0` — and `versions.js#CV_GRACE_END_MS` — a node with no course version `cv`, played as v1). Every red fixture still wrote the OLD way:
1. **rules.test.mjs 102 / 107 → 107 / 107** — five JAYWALK / HIGH RISE proof-node cases GOed into an unstamped tree (refused since the
   sunset). Each now writes THE STAMP first, as every phone does (`stampAt` — the stamp + the room's tree counter); J2's tree, begun by a
   4-h-old GO, gets its stamp in the fixture. Both sides of the cutoff were already pinned on fixed clocks (THE SWITCH-OVER's LEGACY + STRICT
   namespaces) — unchanged, green.
2. **/api 76 / 78 → 79 / 79** — the HTTP case sets the suite's clock to the REAL now, so every JAYWALK case after it played on today:
   unversioned v1 nodes, refused `version` past the grace (H6A's report → `not_in_match`; THE PROOF PASS's solo runs → `skip`). Both now pin
   a v2 day past the grace (`onV2Day` — never backwards) and write `cv: 2` nodes on v2 courses (+ the stamp). NEW: "JAYWALK — THE OLD-PHONE
   GRACE" — an unversioned solo node counted as v1 inside the grace and refused after it, a `cv 2` node counted on both sides, on a FIXED clock.
3. **e2e-jaywalk-match 8c** — the scripted H6A match wrote v1 nodes with no `cv` → the server refused them ("no outcome"). Now the nodes a
   phone writes now: the version in force at the first GO + the stamp (+ the page-side lane check reads the run's `cv`). **110 / 110.**

**Real or not:** every phone on the code since Nov 22 writes `cv` (J2) and since Nov 20 THE STAMP (THE PROOF PASS); a real 3-phone match on
the emulators with the current code is credited end to end (the server's replay = LIVE for all three, the cards, YOUR BEST ANYWHERE, the
board — e2e-jaywalk-match's own flow). Only a phone still running a build from before Nov 22 would be refused since Nov 27 09:00 UTC — the
grace's design. **The live /admin error list could NOT be read** (the in-app browser is not signed in as the owner — nothing was signed in
or written): OPEN FOR BEN 3.

## GROUP 1 — THE NO-HUD SWITCH (the lab only)
`&nohud=1` on `jaywalk-lab.html`: every HTML layer over the canvas hidden AND nothing written to them in play (the lane count + its pop,
the mode line, the start / arrival words, the bars, the seed line, the blackout band); the `&hud=1` meter stays — plain text, no glow, once a
second, never during a 10 S TEST. The scene's own flyers (inside the play area) stay: the look. The live game is unchanged.
`jaywalk-lab.mjs --smooth=nohud` **10 / 10** (noon + night: only the meter over the canvas, the lane count never written, the meter plain;
without the switch the HUD as ever) — `Downloads\NEON\jaywalk-fixes-match\nohud\`.

## GROUP 2 — FREEFALL FIX B's MATCH FIXES, PORTED
| fix | JAYWALK before | now | proven |
| --- | --- | --- | --- |
| S1 a silent phone's late end | the podium stood | `director.js#rescore` (game.ends · phase final again → the night record · `rescored`); every podium rebuilt; the late phone's own = scoredNow (the host's moment kept) | unit (`tests/jaywalk-fixmatch.test.mjs`) |
| S6 (a) a deliberate LEAVE | the others waited 18 s (+ a drop's wait) | `e` (`w: 'left'`) AT ONCE, written straight — the judge's own end of the moves handed over | E2E 8e: `e` in 0.0–0.1 s; the server's replay takes it (never "old build") · unit |
| S6 (b) no on-time GO | the 18 s idle rule | ended 3 s after THE FIRST GO's window (`noRunFor`) | unit |
| S7 a lost phone | THE LEADER already skipped it (`behind`, 0.9 s) | a ghost held 8 s = a QUIET end: out of "n LEFT" + LAST ONE STANDING, never an OUT; a tap's next + the WATCHING line skip it | unit |
| S9 the podium's fallback | — | a plain top-3 list 3 s after a podium whose block has no rows | E2E 8e (CHARLIE's block taken away) |
| S15 the clock after a lock | **already JAYWALK's** (H4B `onVis` → `anchor()`) | — | E2E 8e: the page clock frozen 8 s while hidden → back ON the match's clock at once |
| the yielded duplicate tab | wrote proof like any tab | no GO / chunk / end / cv; a match watched ("PLAYING IN YOUR OTHER TAB"); every edge re-adopted | E2E 8e: the yielded tab writes nothing, takes over from the node, the first one then sends nothing more |
The HEAD TO HEAD, the OUT banner, the gravestones and LAST ONE STANDING are untouched (`tests/jaywalk-moments.test.mjs` green); a leaver is no
OUT banner (nothing got them) but leaves the count. `e2e-jaywalk-match` **122 / 122** with section 8e.

**Found on the way (a test artefact, not a product bug):** FREEFALL's S15 method — `performance.now` set 20 s BACK mid-page — hung the
JAYWALK page a few seconds later (its main thread busy, the debugger could not attach). A real phone's clock never runs backwards; the
section freezes the page clock while hidden instead (as iOS does) — green.

## GROUP 3 — THE TWO ANY-PASS ITEMS
- **SHARE + HOME / ROOM icons in the game's colour** (`css/components.css .final-link .final-ico` reads the bar's `--fin` — END_ACCENT /
  ACCENT): JAYWALK red · HIGH RISE pink · FREEFALL teal · OVERCLOCK orange · PRISM blue; the words + the divider unchanged. A light podium
  keeps its own ink (PRISM's paper by day: a light-blue icon on cream fails 3:1). Every accent ≥ 3.8 : 1 on its end background. Shots
  (390, night + day): `Downloads\NEON\jaywalk-fixes-match\icons\`.
- **The solo XP line says DONE only when it is** (`core/solo-line.js`): `so.n` = this run's place in the day's count (the step's `day.so`
  after it) → DONE only when `so.n > so.max`; a 0 for any other reason (DON'T COUNT, THE DAILY CEILING, a refused run) = no line.

## THE CALLS I MADE (named — yours to overrule)
- The leaver's `e` is written STRAIGHT (not through the proof writer, which sends nothing once the room is left) and carries the judge's
  own end of the moves already handed over — moves still on the phone at the leave are lost (THE LATE PROOF CHUNK's rule).
- S7 in JAYWALK = a ghost HELD 8 s (its projection would have ended, no end came) — never mere silence: a JAYWALK player may stand still.
- The plain-list podium shows the rows only — JAYWALK's frame already names the winner over the body.
- A leaver's end is no OUT banner.

## THE FINAL RUN (local, the Beelink — this pass's own fresh emulators + `DAILY_TEST=1 serve.mjs --emu`; logs in the session's scratchpad)
- Unit `node --test tests/*.test.mjs` **2,883 / 2,883** (new: `tests/jaywalk-fixmatch.test.mjs`; `solo-line` + `jaywalk-moments` grown).
  THE BOOT unchanged; JAYWALK alone 50 modules / 522 KB of 610 (was 512 — nothing raised).
- `rules.test.mjs` **107 / 107** · `/api` `server.test.mjs` **79 / 79** (were 102 / 107 and 76 / 78 — THE THREE REDS).
- Side by side: `e2e-jaywalk` FAST (today) **123 / 123** · `e2e-highrise` FAST (the shared code) **107 / 107** · smoke **27 / 27**.
- `e2e-jaywalk-match --perf` (the match suite + the 4-player match, once): **124 / 126** — every new check green (8e: the dup tab + its
  take-over, S15, S6 (a) + the server's replay of the leaver, S9) and the 4-player match at 60 fps on every tier (p95 16.8 ms, worst
  ≤ 17.0 at 4× CPU); the 2 reds = ONE race in 8b (unchanged code): two guests claimed the vanished host at once and the loser's claim was
  refused by the rules — EXPECTED (host.js#claimHost marks it) but the suite's console filter counted the SDK's warning line. The filter now
  leaves that line out (checked against the exact logged lines); the 4 earlier full runs this pass were green there (110 / 110 → 122 / 122).
- `jaywalk-lab.mjs --smooth=nohud` **10 / 10**.
- Every server this pass started was stopped at its end (the emulators + `serve.mjs --emu`).

## OPEN FOR BEN
1. **RE-PUBLISH: nothing** (no rules change).
2. **THE NO-HUD A/B on your iPhone** (phone cool + unplugged, each link opened fresh, three 10 S TESTs each — DROPS + BIG lower with nohud =
   the HUD move is worth a pass): `https://neonspeakeasy.com/jaywalk-lab.html?cv=2&tod=noon&weather=clear&hud=1` ·
   `…&hud=1&nohud=1` · `https://neonspeakeasy.com/jaywalk-lab.html?cv=2&tod=night&hud=1` · `…&hud=1&nohud=1`.
3. **The live /admin errors since Nov 27** — not read (the in-app browser isn't signed in as you): a quick look for "jaywalk run refused …
   version" rows tells whether any old-build phone was refused after the grace.
4. **FREEFALL's own S6 (a)** goes through its proof writer, which (since THE FREEFALL CITY PASS) sends nothing once the room is left — its
   leave `e` may no longer go up; worth a look in FREEFALL's next pass (the inbox says so).
5. HIGH RISE's half of the FIX PASS B entry stays OPEN for HIGH RISE's chat; the FIX PASS C anti-cheat is the next JAYWALK pass.
