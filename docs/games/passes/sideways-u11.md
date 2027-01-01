# SIDEWAYS U11 — NUCLEAR, THE REAL MOMENT + THE LAST FIXES (Dec 31 2026)

LOOK + TEXTS ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server rule, board or daily change. The standing text: docs/sideways.md "U11". The owner's decisions: docs/games/plan.md. **After this pass SIDEWAYS is finished: only real bugs.**

## What was built
1. **Two bugs.** The pink flash on the start screen; the city lost when the picture is rebuilt (+ a reloaded daily, a late watcher).
2. **NUCLEAR** (`js/games/sideways/nuke.js`): a dark beat, a wall of light from the car to the horizon, the whole world violet for 4.5 s, `night-1` swirling in every zone. Two walls at 20, a gold one and 6 s at 30.
3. **The small things.** GOT IT has PLAY AGAIN's corners; END OF THE LINE says "past corner 120"; HOW TO PLAY names clean jumps and escapes; the share picture takes its own place; WHAT'S NEW says GO NUCLEAR.
4. **The overdue tests** (below).

## Calls made
- **The wall is one straight line across the SCREEN**, not across the world: a line in the world leans and bends with the road, and it reaches the horizon at another moment on every phone.
- **The ring round the car stays:** beside the wall it says where it began.
- **The edge lines and the barriers change quicker than the world** as it melts (`swRim`): half one colour, half the other is a grey, and the road's edge must stay clear.
- **HOW TO PLAY's HOT STREAK line is 74 characters,** over the 52 its neighbours keep: the owner's own text. It takes three rows at 375 px, nothing is cut.
- **A car that scrapes the barrier before it falls loses its streak first:** then the moment goes with the flames (0.4 s). Otherwise it stands through the crash.
- **The moment's clock stands while the game is paused,** through 3, 2, 1 as well.
- **Old pass tags and history left the code's comments:** the code line had 0.3 KB to give. No rule and no trap went.

## Two more bugs found on the way, fixed
- The daily's `adopt` was hidden by the match's: one object, the same name twice.
- A page younger than its match (`performance.now()` under the match's start) showed no rival to a watcher.

## Traps found
- `addUpdateRange` after a `needsUpdate` with no range: the range wins, the rest of the buffer never goes up.
- **A bare `new THREE.Vector4()` has w = 1.** The neutral set of the moment's uniforms (the towers under the road) had the dark beat in its w: every night tower stood nearly black, all the time. Found by the fresh eyes, old beside new; now every zone is the old picture to the pixel outside the moment.
- Full colours in the edge lines and the tubes burn to white over the barrier's own light: they are kept low there.
- A speed run beside another pass's tests went red (12 late frames); alone, twice, none. The lab's `speed` is no timing run by itself: look at the PC first.

## The fresh eyes
One helper who built nothing saw two silent clips of 10 s, day fog and clear night, and was told only to watch the car. He named it by himself in both: "everything went dark … a bar of light wiped the whole world into neon purple". Then he took the shots (`Downloads\NEON\sideways-shots\U11\`) and answered yes or no:
- every car, light, gem, arrow, gap seen: yes, but for a car that stands behind the word for a moment (today's places for the words: left)
- the road's edge always clear: yes (after `swRim`)
- brown, grey, flat: the gap went brown as it melted and the foam at the piers' feet was grey: **both fixed**. A jump's ramp and arrows keep the zone's own colour: they are a signal, left so
- flicker, pop, violet left over: no
- as good as the target: by day yes; by night the towers were flat and dark: **fixed** (the bare Vector4 above), now violet with their windows
- outside it the same: the night's towers were not: **fixed**, then every zone by day and night laid over the old code's frame: the same

## The overdue tests
- `sideways-cross` (Node, Chromium, WebKit; gems; to the city): 22 / 22, nothing skipped
- `e2e-sideways-rematch`: 26 / 26 · `e2e-steer-touch` (real touches in WebKit): 41 / 41
