# LIGHTS OUT — P8: THE BRUTE + THE SOUND, BUILT BY A SWARM (Dec 23 2026 — view + sound only)

The owner: "Swarm it. Use as many agents as you need. Work as hard as you need to. Just do it right, make it look good." The brute's mesh is
KEPT, its rig thrown away and built again; his 22 ElevenLabs picks play in the run. The rules, the engine, the net, the replay, the server:
untouched (the git diff since 9297292a names none of them). The game stays HIDDEN (the lab only, online play off).
The game's doc: `docs/lightsout.md` "THE BRUTE's RIG" · "THE CLIPS" · "THE SOUND".

**RE-PUBLISH: NO.**

## HOW IT RAN
A lead + the builders, each in its own worktree: three rigs of the same mesh · one for the surface, the muzzle and the view · two for the sound (the files + the player, the
triggers + the mix) · fresh judges each round who had built nothing and were asked to REJECT · one sound judge with his own copy of the rig.

## THE THREE RIGS (the same mesh, the same cameras; the stretch = the worst edge in any frame of any clip)
| | A — the mesh's own pieces (**WON**) | B — by body region | C — a new clean skeleton |
| --- | --- | --- | --- |
| parts / bones | 19 / 21 | 16 / 18 | 16 / 18 |
| stretch in head, plates, cannon | 0.00 % | 0.00 % | 0.00 % |
| the feet | planted (0.001 m/s) | planted | 0.06 – 0.07 m/s |
| better at | reads as the brute from every side, the cleanest plates, the face stays in sight | the cleanest face, the best left arm, the smallest file (292 KB) | the strongest kick, the heaviest walk + fall |
| worse at | the first round's stiff left arm, a one-beat shot, a stiff fall | holes at the knees | the lean hides the face |
Both judges of round 1 rejected all three and both ranked A, then B, then C. A then took B's left arm and C's weight (the two-beat shot, the limp fall).

## THE JUDGING ROUNDS
1. **Two judges, three candidates, unlabelled:** none passes; A wins. The list → A's round 2 (the left arm, the two-beat shot, the cannon arm forward, the limp death, knees, neck, belt; no open edge left).
2. **Two fresh judges, the finished brute in the real run:** REJECT, two faults that show at phone size: the DEATH (a hollow collar, a stretched neck, a body that lay propped up)
   and the AIM (a far brute's cannon pointed 60 – 90° off its own red line while it was still turning). The walk, the charge and the shot pass; "it reads as the same character".
3. **Two more fresh judges, the MERGED game (this is also THE LAST LOOK: day + night, waves 5, 9 and 10): PASS + PASS** ("he reads as the character in brute-beauty.png"; one "narrowly"), no fault
   that must be fixed. Both named the dark bowl beside his head as he falls toward the camera; one each the near aim that looks like a hanging arm, the kick over his own leg, the hard eye glint, a
   spark before he has turned, the night burst's white core, the weak contact under his feet.
4. **The polish round** — those, and nothing else: a real pale neck, the line at his target's body (the barrel tips 6° as a rule, 17.5° at most), the pitch let go at the shot (the barrel jumps up), a softer eye, no glow before the
   barrel is on its line, half the burst's core by night, a dark contact patch under each planted foot. **Two last fresh judges: PASS + PASS**; the one who saw both builds side by side: ship the new one.

## THE STRETCH, BEFORE → AFTER (`node tests/fixtures/lightsout-rig.mjs <glb>`)
| part | the old rig | now |
| --- | --- | --- |
| the cannon | 877 % | 0.00 % |
| the chest | 436 % | 0.00 % |
| the left hand | 233 % | 0.00 % |
| the head | 211 % | 0.00 % |
| the pelvis | 173 % | 0.00 % |
| the thighs | 130 / 111 % | 0.00 % |
| the feet + toes | 110 – 117 % | 0.00 % |
| every other plate | 39 – 87 % | 0.00 % |
| the feet's slide in the walk (L / R) | 0.60 / 0.35 m/s | under 0.01 |
| open edges | 1,367 | 0 |
The walker's + the swarmer's heads on the same measure: 1.6 % / 1.5 % at worst: nothing to see at game size, their files byte-identical.

**What the judges still see** (none of it a fault that must be fixed): the aim of a brute right IN FRONT of you looks low from the tilted camera, near the walk's outline: the glow + the red line say it; from behind
it is plainly raised · from above he is mostly skull, so his eyes read narrower than the picture's · he falls where he dies, so his body can lie over the gate or a bench · close up only: ragged edges at the
nape + where the arm enters the cannon, shoulder pads a little plainer than the target's, the back of his head 20 cm off the floor when he lies (the collar's rim holds it).

## THE AIM, MEASURED (46 wind-ups of real runs + 49 that began facing away; degrees off the red line on screen, median / worst)
0.10 s: 12 / 68 and 60 / 118 · from 0.20 s to the shot: 0.0 / 0.0 in both. (Before round 3: 60 – 90° off for the first half second.)

## THE SPEED (alone on the machine, a 4× slower CPU, 390 × 844 @3)
- The busiest frames (64 aliens, 7 brutes, THE OVERLORD, 4 troopers, every gadget): 60.0 fps, 0 late, 31 draw calls at most: the same as P6.
- With THE SOUND on (16 voices, ~22 sounds a second): 60.0 fps, 0 late; the cues + the player cost 0.1 ms a frame (p95 1.1); objects made a second: the cues 0, the player 0.4 KB (its one source a sound).
- Objects made a second by the game's code in that scene: 0.56 KB (the line: 2). The final check caught 17.8: the new foot patches handed fractions to a call, a new object each time. Their numbers live in one list now.
- The first speed run had measured SILENCE: in the bench one tick took all four troopers at once ~25 s in, the run was over. Its troopers stand now, and a check says it was loud while it was measured.

## THE SOUND
Every sound, its trigger, level and cap: `docs/lightsout.md` "THE SOUND". The calls:
- SECOND WIND + LAST STAND = the revive sound; CALL IT A NIGHT = overlord-beaten; the brute's stomp = a softer blast; the overlord's landing = a bigger drop-in; the slam plays as its ring fires.
- A dark wave: the lights first, the wave's start 0.7 s later. The gadgets, the walkway and a teammate's card are silent (no file was picked for them).
- The minigun's take has no spin-up: it is made from its own firing part, slowed down. The laser's take dies away at once: its loop is laid from its body. The bass of the two big booms is cut for a phone's speaker.
- **THE SOUND JUDGE rejected the first mix:** two warnings at once buried each other (a brute's charge up to 8 dB under the rest) and the charge's own duck dulled the blast. Now the charge stands over the
  slam + being hurt (it is the only one you can still act on), no charge is refused for one just begun, the slam is out of the way in a second, the laser is 3 dB up.
- Nobody here can hear. Only the owner's ears pass it.

## THE REDS ON THE WAY (none carried)
- The foot patches' garbage (above). · The speed run that measured silence (above).
- `lightsout-lab.mjs` P7 FACING (`?face=aim`), an OLD check: its thumb was pushed once at 60° off the aim and read 0.3 s later; with the aliens near, the aim had drifted to 90 – 140° by then, four tries in a row now and then
  (2 of 6 rounds). The game was right every time (the body within 8° of its target). The test's thumb keeps its angle until the reading now: 16 of 16 rounds, the same limits.

## CALLS (built, his to overrule)
- The game's budget line: modules 16 → 18, code 350 → 416 KB (the sound's four small modules); the sounds a line of their own (450 KB).
- The brute alone gets a finer picture (768) + its made normals + roughness: 341 KB of the 345 KB his file always had.

## TESTED (on the merged code, the Beelink)
The whole unit suite 4,209 · the lab: a local solo run 12, the run's moments 30 + 32, a refresh in the middle 8 + 26, the rollback bench 2, the busiest frames 30, the thumb + the facing 71 · the hidden lab's closed doors 11 ·
the models lab 23 · the sound in the lab 22, its player 13 (once on ONE core: 8 s), the mix 43, the speed with the sound 6. Untouched since 9297292a (git diff, empty): engine · tuning · rng · lockstep · net · replay ·
feel · hold · bot · `/api` · `database.rules.json` · `js/config.js`; the six other models byte-identical.
**NOT TESTED:** a real iPhone / Safari (the look, the speed, the sound through its speaker) · how the mix SOUNDS (no agent can hear) · a rollback in the middle of a turn, by eye · online play with the sound (it is off).
Not run, by the prompt: seed sweeps, the cross-engine run, the sim, the rules + `/api` suites.

**THE CLOUD:** pushed be1c3ed5 (Dec 23) → tests 51494578099 GREEN, all nine jobs (the sound player's 13 ran there for the first time); LIVE (deploy-watch 51494578108), the brute.glb on the site = the committed one.
