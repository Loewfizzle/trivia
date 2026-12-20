# CITY FIX PASS 1 (Dec 20 2026) — a city pass: THE LEFTOVER RED + THE iPHONE FREEZE + THE ROOM CRASH + PRISM DROP's TWO ERRORS

A fix pass: no look change anywhere. RE-PUBLISH: **NO** (no rules change — every fix lives in the code).

## START
- Read: CLAUDE.md, docs/harbor/decisions.md, docs/harbor.md (KNOWN ISSUES + "THE RULES FROM CLAUDE.md (moved Dec 16 — THE TRIM)"), docs/testing.md, the
  inbox (`Downloads\NEON\ADDONS.md` — THE INBOX WRITE RULE). This pass builds the six OPEN city entries the brief named; THE ROOF BOARD + THE
  CHAMPION and THE STATS SHEET stay OPEN for the next two city passes.
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs https://www.neonspeakeasy.com` — 242 marks, NO FIX mark open (the export's only change: its
  date line — not committed).
- `gh run list`: tests + deploy-watch GREEN since Dec 20's PAIRS SWITCH fix (the one `tests` red of the day, run 50668966978, was fixed at its cause by
  THE PASSWORD's pass — ede7ede1, green in 50671745473). The last harbor run that RAN: **50061926756 (Dec 17, "THE CLOUD'S REDS — THE CONFIRM") — RED,
  1 of 15 jobs: `lobbyfix2` › "THE LEAVER ONCE (a drop, the host's screen): one figure (most at once 2 of 489 frames)"**. Every harbor run since:
  skipped (no tagged city push).
- Own servers: the emulators (`tests/integration`, `npm run emulators`) + `scripts/serve.mjs --emu` on :5173; the code before (b5262813) as a
  `git worktree` served on :5174 (`--emu`) for every red-before + A/B. The owner's preview on :5190 untouched.

## GROUP 0 — NO RED IS EVER CARRIED
- **The cloud's red (harbor 50061926756, `lobbyfix2` › THE LEAVER ONCE, a drop on the host's screen: two figures at once).** Its cause was found +
  fixed on Dec 17 (47ce10ba — `core/room-seed.js`: two room-mates were dressed alike by the same look seed, one room in 997), pushed WITHOUT the
  harbor tag (that pass's two cloud runs were spent); RESCORE's tagged push deployed it. Never proven in the cloud. **Proven here** (THE ONE-RUN LOCK, a quiet machine, its own log + timeout — `harbor-lobbyfix2.log`): harbor `JOB=lobbyfix2` **101 / 101** — the drop on the host's screen: "one figure (most at once 1 of 497 frames)"; every LEAVER ONCE case 0 doubled frames.
- **The leaver hang (RESCORE's Beelink run: "timeout: lvpn in the room", a 20 s wait that took 187 s).** Not a test to loosen: kit.mjs#waitFor already
  names a page that stops answering for 60 s. In the same run the 402-wide second room's guest seated at once and the `leaver` group took 83 s (the cloud's: 89 s) — no page stopped answering. Not reproduced, as RESCORE found (7 / 7 alone twice, 101 / 101 again); if it ever comes back, its line names the page + the wait.
- This pass's tagged push = the harbor cloud proof (the whole run) — its result is the last line of this log.

## GROUP 1 — THE iPHONE FREEZE
The rows: "harbor stall … the loop restarted (watchdog) — the page was BUSY (t2 · snow fresh)" ×2, the owner's iPhone (the PWA, 402 × 874), Dec 17
12:43 + 12:44 PM, build 12383fd (with A STALL NAMES ITS FRAME + the halo fix) — NO "the longest frame" → no city frame ran long: the busy time was
BETWEEN frames. The full report: the gap began ≈ 23.1 s after the open, "in between frames", focused, lying snow; long tasks only at the boot; the
only event in the gap's window: the beat lead's first "settle start" (23.3 s — the audio context's first start). Two Windows Chrome rows (Dec 17
4:57 / 5:00 PM): the same shape ("the longest frame: the harbor 44 ms" — a short frame).

**Reproduction — NOT reproduced** (a test-side wrapper timed EVERY callback ≥ 25 ms — timers, frames, idle, microtasks, promise reactions, every
event listener, sockets' / ports' / media / requests' on-handlers — and every rAF gap > 250 ms; fresh opens at 402 × 874 @3, lying snow
(`snow=fresh&wx=clear`), held 40–60 s; logs `Downloads\NEON\city-fix-1\logs\wk23-*.log`, `cr23-*.log`):

| the open | engine | after the boot (≥ 6 s) |
| --- | --- | --- |
| plain, music on | WebKit (no CPU throttle exists in Playwright's WebKit) | no rAF gap > 250 ms; no callback ≥ 40 ms but the software-GL frames (~42 ms) |
| a first TAP at 21 s (the audio's unlock — the report's 23.3 s "settle start") | WebKit | none |
| the service worker on (a PWA-style second open) + a first tap at 22 s | Chromium 4× | the unlock's pointerdown 122 ms; no gap |
| plain | Chromium 4× | none |
| THE OWNER's path (testAdmins → THE RADIO: created ~3 s in, its closed-desk poll every 20 s → the first at ~23 s — the rows' timing, and only the owner's devices have it) | Chromium 4× | none (one 75 ms idle callback at 47 s) |
| the owner's path + a first tap at 23 s | WebKit | none |

What lands ~20–25 s in on the owner's phone and is not in any of these: the real audio output (Playwright plays to no device), the live data
(/api/sky's real snowpack, the champion, the live radio state), real iOS memory pressure. **So (1) ships** — the next row names it:

**WHAT RAN BETWEEN FRAMES** (`ui/long-tasks.js`): every callback outside a frame is STAMPED when it ran ≥ RAN_MS (16 ms) — Safari (no long-task
API): the timers + intervals (as before, now down to 16 ms), the idle callbacks, EVERY function event listener (through `EventTarget.prototype` —
one wrapper per listener + type + capture, so removeEventListener / `once` / the same listener twice behave as before; an object listener passes
through), the on-handlers a library sets instead (WebSocket — Firebase's socket — · MessagePort · Worker · BroadcastChannel · XMLHttpRequest ·
FileReader · an element's onload / onerror); Chromium: each SCRIPT of a long animation frame on its own; both: the city's turn pieces (turns.js)
and long frames. A stall's row (`scene.js#frameGap`):
- its MESSAGE names the longest callback INSIDE the gap: `…, between frames: <kind> <name>` (or `nothing named`; omitted when a long frame already
  named it) — a different cause = a different /admin group;
- its DETAIL (the reported error's stack field — /admin shows the LATEST report's, so the real numbers survive the grouping's N) =
  `gap NNNN ms from NN.N s up · named N ms · unnamed N ms` + `ran: <s up> <kind> <name> <REAL ms> · …` (every stamp from 3 s before the gap
  through its end, the 8 longest) + the frame that sent it. "unnamed" = the gap's ms no stamp claimed: a promise chain, a module's evaluation, the
  engine itself (GC, a decode on the thread);
- the full report (/admin → Reports from phones) carries the same lines.
Cheap when nothing stalls: two clock reads a callback; a stamp only past 16 ms; the ring trimmed to its last 8 s.

RED before / GREEN after (`wk-stallname.mjs`, WebKit, 1.7 s outside the frame): a port's onmessage · a window `message` listener · a promise chain —
the code before: "the page was BUSY" naming nothing (the iPhone's shape); now `between frames: on MessagePort.onmessage: portBusy` + `… portBusy
1700 ms` in the detail · `between frames: event message Window: windowBusy` + `… 1701 ms` · `between frames: nothing named` + `unnamed 1761 ms`;
the frame case still names its frame (`the longest frame: bakes 1700 ms of 1722`). Unit `tests/stall-ran.test.mjs` (the window, the merge of
overlaps, the real ms, the lines' length, a listener's remove / once / twice, an on-handler's `this`).
**Speed (no slower):** `title-perf.mjs --city 2 --ab http://localhost:5174 --cpu 4` (Chromium — it uses the long-animation-frame API, the wrappers
are Safari's): 9 / 9 windows "same", 0 slower. WebKit (where the wrappers run), the same lying-snow open, A B B A A B, 10 s each: 12.0 vs 12.1 fps,
p95 91 vs 92 ms (this machine's WebKit is software GL) — the same. **No look change:** `pixdiff.mjs` 402 × 874 vs the code before: night 0.002 %
(77 px), golden 0 % — party 1.9 % / noon 0.12 % beyond the A-A noise, ONLY on things that move (the party's dancers' arms — the crowd's dance phase;
the clouds' drifting edges); every still pixel the same, and no drawing code changed (scene.js: the stall row only). Pictures:
`Downloads\NEON\city-fix-1\pixdiff\`.

## GROUP 2 — THE ROOM CRASH ("TypeError: gamesOpen.close is not a function", room-city.js:647)
GAMES' state was `{ pending }` while its chunks loaded, then `{ sheet, rows, mw, mwT }` — neither had a `close()`; the start's `gs.close` check
silently skipped both, and destroy() threw. GUESTS had the same `{ pending }` (a guest list could open over the match), the player card and INVITE
opened after their awaits with no check. Now **ONE REAL CLOSE**: `closeGames()` / `closeGuests()` close an open sheet and CANCEL a pending one
(the chunks, once in, open nothing — GUESTS checks before it opens, never open-then-close); `quiet()` = the room gone OR its start begun — no
lazy room sheet (GAMES, GUESTS, the player card + its full card, INVITE) opens then. The start + destroy() use the one close. The host card was
already a real close (closeHostCard). Harbor group **`sheetclose`** (room2): (1) a guest LEAVES with GAMES open; (2) a guest's GAMES + GUESTS still
LOADING (their chunks held back 5 s) as the host STARTS → no throw, no sheet over the match in the 7 s after. The code before: 1 / 2 — (2) threw the
/admin row's exact "gamesOpen.close is not a function" and opened 2 sheets over the match; now 2 / 2.

## GROUP 3 — PRISM DROP's TWO ERRORS
**(a) "RULES REFUSED update rooms/*/prism/*/* {p, sc, ln, lv}" at the END (Dec 18 3:59 pm).** Classified: core/rules-lag.js — ONE place —
`roundOfPath` takes PRISM DROP's per-match player nodes (prism · prismq · prismcall) beside OVERCLOCK's, and `roundMoved` calls the SAME match in an
END phase ('end' | 'final') late → the quiet 'late-round'. Every live game checked: OVERCLOCK (play / ready / results — covered before), PRISM DROP
(the only live 'end'), HOLD'EM (its moves go to the server's dealer — no room player node), JAYWALK · HIGH RISE · FREEFALL · SIDEWAYS (proof
trees — 'late-proof'). **The result WAS lost:** the refused write was the WINNER's (its board still ran when the host flipped to 'end'; the rules
allow no write in a battle's / SURVIVAL's 'end'), so the results — read from the boards at 'final' — kept its older score / lines / level, and
showEnd()'s own "the winner's save, written before the board shatters" never landed. **THE CLOSE** (no rules change): one living board left →
'play' for CLOSE_MS (1.5 s — `closeAt`, `cs`, `cw`), every phone starts its end show at once (the moment 'end' used to), the winner's board
freezes + saves its final numbers, then 'end' — 'final' still END_MS after the close began (the end show's length unchanged); SURVIVAL's survivor
time ends at cs; nothing new happens inside the close. Sims: `tests/prism.test.mjs` "THE CLOSE" (the winner's late numbers in the results), three
sims stepped through the close; `tests/late-round.test.mjs` (the owner's row's shape: in play = the alarm, the END = late). docs/prism.md.
**(b) The WebGL loss (Dec 19 11:46 AM, an iPhone mid-match: "Attempted to assign to readonly property" at worlds.js:316 · "shaderSource … must be
an instance of WebGLShader" at worlds.js:322).** worlds.js: `let buf` (+ the attribute) rebuilt on the restore, every old program dropped, cur /
prev recompiled at the first frame after (a world asked for WHILE LOST included), compile() → null while lost, every create null-checked, a shader
that truly fails remembered. light.js: a build against a dead context / a failed shader makes no programs (never a null into attachShader).
**Every other WebGL layer:** `fx/gl.js` (the vault's cards — a loss switches that surface to 2D for good, never reuses a GL object) · BREACH's
`plasma.js` (rebuilds all on the restore — its shader helper made null-safe the same way) · HIGH RISE's `empty.js` (the lab's control page —
clears only, keeps nothing) · the three.js stages of JAYWALK / HIGH RISE / FREEFALL / SIDEWAYS (three.js re-inits its own state on the restore;
their stages already watch lost / restored) · the harbor's fireworks (a loss = no GL from then on). `prism-glloss.mjs` — Chromium + WebKit: a real
WEBGL_lose_context loss → a switch to another world while lost → restoreContext → the new world drawn (100 % lit), the light lit again. The code
before: 2 / 8 — WebKit threw BOTH iPhone rows word for word and stayed black; now 8 / 8.

## FINAL TESTS (the Beelink, one at a time, nothing else busy — logs: Downloads\NEON\city-fix-1\logs\)
- unit `node tests/unit.mjs`: UNIT_FINAL (the preload graph's header line regenerated — prism 624 → 629 KB).
- harbor `JOB=lobbyfix2` 101 / 101 · `JOB=room2` 66 / 66 (with `sheetclose`) · `ONLY=stallfix,core,dock,neon` 80 / 80 · `ONLY=sheetclose` on the
  code before 1 / 2 (red), now 2 / 2.
- `e2e-prism.mjs` FAST 69 / 69 (battle + SURVIVAL + RUSH matches through THE CLOSE) · the smoke `e2e-smoke.mjs` 42 / 42, errors none.
- `wk-stallname.mjs` 4 / 4 (WebKit) · `prism-glloss.mjs` 8 / 8 (2 / 8 on the code before) · title-perf A/B same · pixdiff (above).
- NOT run here: the whole harbor suite (THE LOCAL TESTING RULE — the cloud's, on this tagged push); rules + /api (untouched).
- Servers: this pass's emulators, serve.mjs --emu (:5173) and the code before (:5174 + its worktree) stopped at the end; the owner's :5190 untouched.

## OPEN FOR BEN
(1) RE-PUBLISH: NO (no rules change). (2) Nothing new to decide. Named, not asked: THE CLOSE is 1.5 s (`logic.js#CLOSE_MS`) — the end show
starts at the same moment as before and lasts as long; the stall row's message now ends ", between frames: <the longest callback>" (a new /admin
group shape) and its DETAIL holds the real ms. (3) THE iPHONE FREEZE was NOT reproduced here — on your iPhone: open the home-screen app
(https://www.neonspeakeasy.com/ — the PWA), wait 30 s on the city with snow lying; if the stall row comes back, its DETAIL on /admin now says
what ran. (4) The Dec 17 5:55 pm entry's part (2) — the tri-vision poster's first-try failure + its label — left for the next city pass's roof-board
redo (that loader is being replaced), as the brief said.

## COMMITS
1393a360 (groups 1–3) · ebc9103a (the final tests + the docs — tagged harbor) · the pass log's last line.

## THE CLOUD
The tagged push ebc9103a: harbor **GREEN, 15 / 15 jobs** (run 50687222661 — `lobbyfix2` included: the Dec 17 red proven fixed in the cloud) · tests GREEN (50687222589) · deploy-watch GREEN (50687222654) — LIVE. One cloud run this pass.

## THE LATE ADD-ON — MONDAY'S NOTICE: TWO MORE LINES (the inbox, Dec 20 5:32 pm — it arrived AFTER this pass's final tests + push)
Built anyway, named: the inbox rule leaves a late entry for the next pass, but this one had to ship before Mon Dec 21 4 am NY (the notice shows once a
phone, its id 'breach-live-1' kept) and no other pass pushes before then. `js/ui/notice.js`: five sections in the owner's order — BREACH · HIGH RISE
GETS A DAILY TWIST ("Every HIGH RISE daily now plays one twist: GOLD FLOORS, WIDE LOAD or NIGHT SHIFT." — the names are the code's; **the text
fixed:** NOT "a new one each time" — `highrise/logic.js#dayTwist` avoids only the previous CALENDAR day, and under the BREACH alternation HIGH RISE's
dailies fall every other day: Dec 22 and Dec 24 are both GOLD FLOORS) · HOW THE DAILIES SCORE (trimmed to fit) · A NEW LOOK (THE PASSWORD — live
since Dec 19–20; COAST CLEAR has no look change on main, NOT claimed) · COMING SOON. No scroll at 390 × 844 / 402 × 874 / 430 × 932 or 390 × 650
(`Downloads\NEON\city-fix-1\notice\`). `tests/notice.test.mjs` 4 / 4 (+ the order, the twist names, the repeat, the id). Pushed tagged ci — the
pass's second (and last) cloud run + its second deployment.

THE LATE ADD-ON in the cloud: tests GREEN (run 50689839505) + deploy-watch GREEN (50689839575) on 58d4daa8 — LIVE before Monday 4 am. Servers: this pass's emulators + serve.mjs --emu (:5173) + the code before (:5174, its worktree removed) stopped; the owner's :5190 untouched.
