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
4. **The polish round** — those, and nothing else. (@@R4@@)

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

## THE SOUND
Every sound, its trigger, level and cap: `docs/lightsout.md` "THE SOUND". The calls:
- SECOND WIND + LAST STAND = the revive sound; CALL IT A NIGHT = overlord-beaten; the brute's stomp = a softer blast; the overlord's landing = a bigger drop-in; the slam plays as its ring fires.
- A dark wave: the lights first, the wave's start 0.7 s later. The gadgets, the walkway and a teammate's card are silent (no file was picked for them).
- The minigun's take has no spin-up: it is made from its own firing part, slowed down. The laser's take dies away at once: its loop is laid from its body. The bass of the two big booms is cut for a phone's speaker.
- **THE SOUND JUDGE rejected the first mix:** two warnings at once buried each other (a brute's charge up to 8 dB under the rest) and the charge's own duck dulled the blast. Now the charge stands over the
  slam + being hurt (it is the only one you can still act on), no charge is refused for one just begun, the slam is out of the way in a second, the laser is 3 dB up.
- Nobody here can hear. Only the owner's ears pass it.

## CALLS (built, his to overrule)
- The game's budget line: modules 16 → 18, code 350 → 416 KB (the sound's four small modules); the sounds a line of their own (450 KB).
- The brute alone gets a finer picture (768) + its made normals + roughness: 341 KB of the 345 KB his file always had.
