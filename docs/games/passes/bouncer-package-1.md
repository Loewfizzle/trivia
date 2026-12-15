# THE BOUNCER — THE PACKAGE, PART 1: SOUND, MUSIC, THE STREAK, SWIPE (Dec 14 2026)

The owner's decisions: `docs/games/plan.md` "THE BOUNCER — THE PACKAGE, PART 1". The game's doc: `docs/bouncer.md`. This log is written
group by group; its summary is filled in at the pass's finish.

## GROUP 1 — THE SOUND + THE MUSIC
- The delivery's WAV masters (OFF git) → AAC .m4a by `scripts/build-bouncer-sounds.py`: 18 one-shots (mono, trimmed, the decoded peak
  −1 … −3 dBFS) + 4 beds + the music (stereo, levelled to round 3's LUFS list, saved PADDED: the player loops a window of the loop's own
  length — seamless whatever a decoder does with AAC's priming). The generated table: `js/games/bouncer/sound-data.js`.
- `js/games/bouncer/sound.js` (PURE: the table, THE MIX, THE CUES — what a tick makes sound) + `js/games/bouncer/sfx.js` (the player, on
  the SITE's audio engine: its one AudioContext, its SFX + MUSIC buses, its unlock, THE SOUND TABLE's one mute; the loops are a BED).
