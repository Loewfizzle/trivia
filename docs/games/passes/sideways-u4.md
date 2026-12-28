# SIDEWAYS U4 — THE SOUNDS (Dec 28 2026)

SOUND + LOOK ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "THE SOUND". The owner's decisions: docs/games/plan.md.

## What was built
1. **The files:** 32 new sounds (ElevenLabs, the owner's picks) + the four announcer lines + the storm's rain and thunder; the old takes, their switches, tests and credits are gone. TWO SETS: the first drive waits for the first alone; the second follows behind the title. `scripts/build-sideways-assets.py --only=audio`.
2. **The engine:** two loops, on and off the gas, cross-faded with equal power behind one shared gain; a throttle of its own (`sounds.js#gasStep`), for the sound only: a real slide takes the gas off, the tick the thumb lets go starts the way back. The surge, the rev at the start. `?enginevol=` (dB, −9 to +9).
3. **Pops, bangs, flames:** one sound a burst; the blast on every PERFECT, its big flame first; the crackle only after a long slide without a PERFECT; GEAR UP and BIG GEAR; NUCLEAR's own bang; an explosion at a streak of 15, 20, 30 and on; everything else one for one.
4. **The announcer:** NUCLEAR, TUNNEL CITY, BUSTED, NEW RECORD: never two at once.
5. **The look:** the braking semi has two big lamps and a bar, his amber goes dark once he brakes; the traffic appears later and quicker (`CAR_FAR` [62, 6]); EMBER is out of the day's storm and tunnel.

## Calls made
- Every level is set in THE PHONE's BAND (over about 350 Hz), not by the file's whole loudness.
- A corner may be judged a moment BEFORE the release: the crackle is allowed within 0.4 s either way.
- An announcer line asked for in the first 2 s waits until 2 s (so the tunnel's test link still speaks).
- A crash without the cop cuts a line that is being said.
- The rev after PLAY AGAIN is 10 dB lower ("half as loud" to the ear).
- The pop INTO a slide has no flame of its own.
- The siren starts a moment late if the second set was still on its way when he lit up.
- The explosion plays 0.12 s after its PERFECT, so that the blast is heard first.
- A missed jump is the barrier hit, low and soft, no glass.
- The rain starts again after iOS rebuilt the audio (before, it stayed off until the next storm).
