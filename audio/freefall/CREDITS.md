# FREEFALL — the sounds (its own files: all CC0 1.0 · it also plays JAYWALK's NEW BEST — CC BY 4.0, below)

The owner's picks (take A of each), copied byte for byte from the delivery (`Downloads\grok\freefall\sfx\` — its `notes.txt` has
each source's page, the processing and the measured loudness): `python -P -E scripts/build-freefall-assets.py`.
MPEG-1 Layer III, 192 kbps CBR, 44.1 kHz. Every source of THESE files was verified CC0 1.0 on its own page.

**ALSO PLAYED (FIX C — N4): JAYWALK's `audio/jaywalk/new-best.mp3` (NEW BEST) — CC BY 4.0, the attribution REQUIRED:** "Fantasy Achievement
Unlock Magical Stinger" by TommasoMotteran (https://freesound.org/people/TommasoMotteran/sounds/859080/) — Licensed under CC BY 4.0
(https://creativecommons.org/licenses/by/4.0/). FREEFALL's own row in the site's Credits sheet names it (js/ui/credits.js). The area's
arrival, a rival out + last one standing are JAYWALK's / the city's other shared sounds (their credits: audio/jaywalk/CREDITS.md).

| file | source |
| --- | --- |
| `bounce.mp3` | "C4.wav" by joesh2, CC0 1.0. https://freesound.org/s/577691/ |
| `whoosh.mp3` | "Whoosh - Weighted string - Airy whistle" by Sadiquecat, CC0 1.0. https://freesound.org/s/855733/ |
| `blaze.mp3` | "Fire Burst Flash" by Za-Games, CC0 1.0. https://freesound.org/s/539972/ · "ignite_flame_01" by DaUik, CC0 1.0. https://freesound.org/s/798713/ |
| `shatter.mp3` | "Break something (ice/glass/...)" by Aurelon, CC0 1.0. https://freesound.org/s/422633/ · "Smash.ogg" by egomassive, CC0 1.0. https://freesound.org/s/536777/ |
| `crash.mp3` | "zap1" by Kenney (www.kenney.nl), CC0 1.0. https://kenney.nl/assets/digital-audio · "impactPunch_heavy_000" by Kenney (www.kenney.nl), CC0 1.0. https://kenney.nl/assets/impact-sounds |
| `lights-out.mp3` | "MnG - Power Down.wav" by SergeyIonov, CC0 1.0. https://freesound.org/s/467405/ |
| `bottom.mp3` | "Underwater Deep Impact" by Sheyvan, CC0 1.0. https://freesound.org/s/470084/ · "Sparkling Star 01.wav" by LilMati, CC0 1.0. https://freesound.org/s/462095/ |
| `skylight.mp3` | "neon tube smash explode shatter glass debris.flac" by kyles (Freesound 453499), trimmed — CC0 1.0. https://freesound.org/s/453499/ |
| `splashdown.mp3` | "Foley_Natural_Water_Jump_Mono.wav" by Nox_Sound (Freesound 585744), trimmed — CC0 1.0. https://freesound.org/s/585744/ |
| `fireworks.mp3` | "Firework during New Years Eve @ Groningen.wav" by JelleGeus (Freesound 179987), trimmed + softened — CC0 1.0. https://freesound.org/s/179987/ |

THE BREAKTHROUGHS' three (`skylight` · `splashdown` · `fireworks` — `Downloads\grok\freefall\breakthroughs\`, its `notes.txt` +
`notes-fireworks.txt`) are byte copies too; `skylight` + `splashdown` come in about 7 dB quieter than the rest (−23.4 / −23.7 LUFS
against ≈ −16): they are loudness-matched by their GAIN in `js/games/freefall/sounds.js` (the build machine has no MP3 encoder).

Area arrival + NEW BEST + (F5C) a rival's OUT + LAST ONE STANDING are JAYWALK's files (`audio/jaywalk/area-arrive.mp3` · `new-best.mp3` ·
`out-drop.mp3` · `last-standing.mp3` — `audio/jaywalk/CREDITS.md`). THE WRAP — a match's last 10 s: JAYWALK's `runway-tick.mp3` (Ben, CC0) + HIGH
RISE's `perfect.mp3` an octave down (crystal-bell-08, arseniiv, CC0 — `audio/highrise/CREDITS.md`). The site's credits sheet lists all of FREEFALL's in its own group (`js/ui/credits.js`).

MAGMA A (Dec 17) — OVERDRIVE + CRUMBLING FLOORS: `overdrive-charge.mp3` · `overdrive-release.mp3` · `crumble.mp3` · `crumble-backup.mp3`
(the two crumbles ALTERNATE) — GROK-MADE for Neon Speakeasy (synthesised, no samples; the owner approved them: no credit needed), byte
copies of `Downloads\grok\freefall\magma\` (its `notes.txt`: −16.3 · −16.9 · −16.5 · −16.5 LUFS — matched to the rest). Plain swappable
files: a new file under the same name replaces one (bump nothing else).

MAGMA B (Dec 17) — THE MAGMA CORE: `seabed-crack.mp3` (a byte copy) · `magma-rumble.mp3` (made from Grok's `magma-rumble-loop.wav`: the 12 s
seamless loop with 1 s of its own wrap before + after, mono 96 kbps — `scripts/build-freefall-assets.py --only=magma`) — GROK-MADE for Neon
Speakeasy (synthesised, no samples; the owner approved them: no credit needed), from `Downloads\grok\freefall\magma\` (its `notes.txt`:
−16.3 · −20.3 LUFS — the rumble a quiet bed on purpose). The walls `assets/freefall/walls/magma-night.webp` · `magma-day.webp` — Grok-made too.
