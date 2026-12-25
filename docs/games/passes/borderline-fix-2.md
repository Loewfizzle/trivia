# BORDERLINE — FIX 2: THE GLOW, THE SMALL STATES, THE LOGO'S LINE (Dec 25, 2026)

RE-PUBLISH: NO. It holds in the daily (live by itself from Mon Dec 28), in solo and in a match: one stage. Questions, scoring, clocks and what the server says are untouched.
The game's doc: docs/borderline.md ("PLAYING AMERICA", "THE TITLE"). The owner's decisions: docs/games/plan.md "BORDERLINE" (Dec 25). Built in its own worktree.

## What was built
- **THE MAP GAVE STATE CAPITALS AWAY** (the reason this had to be live before Monday): after a missed state the next question glowed on its right city, after a right one the next state was already solid. The light's hop to the next state clears both now.
- **"TAP TO GO ON"** in a run's first reveal; **the ticket** says "Countries, states, capitals."; **no signal** says "Still sending it." instead of promising that the answer is kept.
- **THE OPEN NORTHEAST**: the eight small states keep their fill and get a strong border, everything else goes halfway to the sea. Hold and pinch zoom there too. A pinch on the Northeast of the big map opens it.
- **THE ASKED STATE IS WHOLE**: Maryland, Delaware, Vermont and New Hampshire no longer fade at the edge of their window.
- **THE LOGO'S LINE**: thicker, in the look's own colour, and a bright spark with a glowing tail runs along the real border every 4 seconds.
- **NO STRAY MAP PIECES**: in a state's capital question only the piece its state stands on is there. After a refresh and in a match too.
- **THE FIX ROUND** (after the review): Maryland's name in the open box stood against Delaware's coast. A name there is never nearer to another small state than to its own now.

## Calls made
- The window's edge is 0.021 wider with a soft edge of 0.029 (asked: 0.03 and 0.04, "or better"): with those numbers it touched Alaska at 430 x 932. All eight states are whole.
- The tail has the line's own colour in HOLOGRAM, AURORA and CANDY, so it could hardly be seen on it: it got a soft glow, and on the dark looks a thin white core.
- BLACKOUT's line is #4b8dff, a little lighter than its blue: it reads better against black.
- While the light hops from one state to the next the whole map is there for a moment, or the hop would cross nothing.
- `tests/borderline-finger.test.mjs` forbade a zoom in the box; it now asks for one (changed on purpose, as the brief said). `tests/daily.test.mjs` held the ticket's old line.

## The review (a helper who did not build it, at real phone size)
Nothing on the map tells a capital, every asked state is whole, no stray pieces. Maryland is easy to find and hit; Rhode Island is a sliver unzoomed and comfortable after a hold or a pinch. The logo is seen first, and its line reads against both words in all six looks. Fixed: Maryland's name.
Not changed: a placed state on ICE is a grey blue near the sea's, on SUNRISE a dull grey beside the strong orange of the open ones (placed states look as before, as decided; see OPEN FOR BEN) · the spark on the pale looks is quieter than on the dark ones, as decided.

## Proof
- **The capitals**: the lab's `clear` part plays whole runs in the lab, solo and two matches (right, missed, no answer, skipped): on the old code all six runs are red, now nothing of a reveal stands in any question, in the country half either, and each state's piece is there alone. `e2e-borderline-daily.mjs` asks the same of a whole daily run and after two refreshes.
- **The taps**: 200 on each of the twelve smallest states at three sizes, all right. With the zoom, taps within 20 pt of Rhode Island's middle mean it every time, held and pinched (the weakest of the eight: Massachusetts, 93 % held at 375).
- **60 fps** at `--cpu 4`, 3x, HOLOGRAM + SUNRISE: the box opening, the zoom in it, the title with its spark: 59.8 or better, worst frame 33 ms. New in `borderline-speed.mjs`: `--only zoom`, `--only title`. In the first half second of a cold start the globe stands still once for about 130 ms while the maps are unpacked: the same on the code before this pass (131 ms); the line moves on the compositor and does not wait for it.
- `e2e-borderline-match` fast 13 of 13, solo 7 of 7 · `daily-borderline` 8 of 8 · `e2e-borderline-daily` 53 of 53 (six more than before) · `e2e-borderline-live` 46 of 46 · the smoke test 46 of 46 · the lab's checks: box, finger, pinch, taps, miss, sizes, names, calm, title, clear, hint, near, plates, late, skips, hidden, context.
- The new unit tests also on one core of this PC.
- The pictures: Downloads\NEON\borderline-shots\FIX-2 (`map`, `capitals`, `title`, `lines`, `daily`).

## Reds met, each with its cause
- The solo match, once: `daily-borderline.test.mjs` ran beside it and empties `seats` + `uids` in the same emulator. Never those two at once. Alone it is green.
- The lab's `clear` + `hint`, once: eight parts in one browser beside two other browsers, 24 pages of 3D loading at once, longer than the 25 s a page may take. In a browser each they are green, twice.

## Not tested
A real iPhone. The live site: no rooms are opened there by a pass.

## OPEN FOR BEN
1. On ICE and SUNRISE a placed state is paler than the open ones around it. The reviewer read SUNRISE's as switched off. A stronger colour for "placed" on these two looks? Today's is kept.
