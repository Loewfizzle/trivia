# BORDERLINE — P2: the camera fix, America, the sounds (Dec 24, 2026)

Lab only (/borderline-lab). RE-PUBLISH: NO (no rules touched, no database, no server call). The game's doc: docs/borderline.md. The owner's decisions: docs/games/plan.md "BORDERLINE (Ben, Dec 24)".
Every question, for the owner to read: docs/borderline-questions.md. Built in its own worktree beside BOT BLITZ P3A.

## What was built
- **THE CAMERA**: the whole globe stands for 0.9 s with the country lit, then one smooth fall of 1.9 s; the country question stands far out (a third of the page, its neighbours whole); as the wave turns the planet gold the
  camera pushes in for the capital. `?view=near|mid|far`.
- **THREE SMALL FIXES**: Chile's (Norway's, Japan's) outline is calm; every name has a clean dark edge, no smudge; the buttons + the bottom of the page turn gold with the wave; a wrong pick is dashed on the map too.
- **AMERICA**: fifty states baked from public-domain data, all 50 capitals (+ 150 more cities) checked against a second source; the land lays itself out of the globe into a flat map; the lower 48, Alaska, Hawaii, the Northeast blown up.
- **FIND 5 STATES** (25 s, place / lift / swap / LOCK IN), the reveals one by one, one gold wave, the light hops to each of the five, their capitals; the header of ten split marks; a simple end.
- **THE SOUNDS**: the owner's seventeen picks, 223 KB, on the site's one engine; the state reveals climb; SOUND ON / OFF in the lab, remembered.
- **THE LAB**: `?part=` · `?view=` · `?state=` · `?sound=0`; `?autoplay` plays America too.

## The fresh-eyes review (one reviewer, read-only) → one fix round
"Could you work out where this is?" at the default distance: Brazil, Chile, Japan yes; Chad + Slovenia yes for the place, the name is the question; Qatar hard. Near fails for Chad + Qatar, so `mid` stays the default.
Fixed: one "your pick" name at a time in the reveals, the last look = the five true names only · a name wider than its country stands under it (Slovenia was covered) · smaller names on America, a small state's beside its handle ·
Chile's block follows the real coast, its shade no longer a stripe · two pins nearer than 24 pt show only the capital · a wrong pick whose middle is out of the picture is not drawn · the asked state alone keeps the white edge · the
Northeast keeps its frame until the camera leans in, then fades out at its sides · each blank handle carries its state's shape · a dark fade behind the header, solid buttons.
Not done: Qatar from farther away (the owner's "never under about 44 pt" decides) · the empty lower third in the flight to America (a nit).

## Found by the checks, fixed at the cause
- America was built during the first spin: 384 ms of nothing. Now it is built a sheet at a time in quiet moments and its shaders are compiled beside the show.
- A finger between two handles could mean the wrong small state (Connecticut for Delaware): the nearest handle wins.
- Newport's island was left off Rhode Island by the calm coast. MASSACHUSETTS did not fit its button. three.js logged an error for the flat shapes (no third number).

## The speed
The beelink, 390 x 844 at 3x, `--cpu 4`, whole runs of twenty questions with the sound on, on the real compositor (`tests/integration/borderline-speed.mjs`): one all right, one a mix.
| step | fps | p50 | p95 | over 20 ms | worst frame |
| --- | --- | --- | --- | --- | --- |
| the first spin · the look · the change · the flight to America · the five states · the reveals · the gold wave · the hops | 59.9 | 16.7 | 16.8 | 0 % | 17 ms |
| the drop | 59.8 | 16.7 | 16.8 | 0.2 % | 33 ms |
| a country question (America is made ready behind the first one: nothing moves but the clock's bar) | 59.2 | 16.7 | 16.8 | 0.5 % | 100 ms |
| the whole run | 59.9 / 59.6 | 16.7 | 16.8 | 0.1 % | 100 ms; the mix 667 ms, once, after some two minutes: this PC's headless Chromium stalls there on any page |

America's first second: worst frame 17 ms. Every sound's first playing: worst frame 17 ms. A run played by itself takes 102 s (all right) to 122 s (a mix); a person who thinks 3 s an answer and 15 s for the states: about 2 min 25 s.
It downloads 1.6 MB: 951 - 1,001 KB of maps, 227 KB of sounds, 149 KB of the page's own code, 197 KB of three.js, 66 KB of fonts. All twelve countries + America + the sounds together: 1.9 MB.

## Calls made (nothing asked)
The arrival borrows the spin's whoosh (softer) + a soft lock as the map lies; the hopping light borrows the tick (no sound was picked for either) · the finger's LENS: while it rests on the big map the map grows 1.5x round it ·
a small country also keeps at least 18 degrees of the world round it, so Qatar shows the Gulf · a run takes one state from each of five groups, easy to hard; the capitals are asked easiest first · on the five reveals the first tap
shows all five, the second goes on · the ratings are Claude's own guess · small states' shapes on the blank handles (no names).

## Real vs placeholder
Real: the maps, the questions, the steps, the finger, the sounds. Placeholder: the name in plain type, twelve test countries, the end screen, the phone's own clock, no score, no daily.

## Not tested
A real iPhone (speed, the notch, the sound by ear, a thumb on the small states) · Safari's engine: America opened + looked at on this PC (it draws the same, no error), never timed, and without sound (that build has no web audio) · a screen reader · the mix by a human ear.

## OPEN FOR BEN
1. Your iPhone, with sound: https://www.neonspeakeasy.com/borderline-lab?fps=1
2. How far out should the country question stand? https://www.neonspeakeasy.com/borderline-lab?view=mid (now) · https://www.neonspeakeasy.com/borderline-lab?view=far
3. States in the crowded middle have 26 to 32 pt of their own on a 390 phone, not 36: a map of the whole country can't give more. While your finger rests, the map grows and each has 36 or more. Good enough?
4. Read docs/borderline-questions.md: any city or rating you would change?
