# BORDERLINE — P1: the globe + one full stop (Dec 24, 2026)

Lab only (/borderline-lab), silent. RE-PUBLISH: NO (no rules touched, no database). The game's doc: docs/borderline.md. The owner's decisions: docs/games/plan.md "BORDERLINE (Ben, Dec 24)".
Built in its own worktree beside BOT BLITZ P2B.

## What was built
- **THE MAP BAKE**: Natural Earth → a light globe, a sharp close-up + a raised block for each of twelve test countries, 979 KB in 41 files, byte-identical on a re-run; 48 capitals and other cities
  checked against a second source (at most 19.2 km apart).
- **THE GLOBE**: indigo glass, ribbon borders, gold city lights, a violet edge of air, stars; a finger turns it, a flick or START begins.
- **ONE STOP**, five to a run: the spin, the drop, "Name this country", the reveal, the change of colour across the planet, "What's the capital of …?", the reveal; the header's five marks; AGAIN.
- **THE LAB's SWITCHES**: country, stops, wave, slow, autoplay, fps, tier (+ seed, panel).

## The fresh-eyes review (one reviewer, read-only) → one fix round
Fixed: the answers' letters are fetched during the opener (one picture had caught a stand-in font) · Brazil's block stands taller (it read as a sticker) · Chile + Japan: the smallest islands off the block,
thinner outlines, a dimmer foot when hollow · Qatar further off, less violet haze · dark ground under every name · a missed capital: the shell sinks to the ground · "Country 1 of 5" under the spin + its mark lit.
Not done (a nit): dashes round the wrong pick on the map, as on its button.

## Found by the checks, fixed at the cause
- South Korea was "Republic of Korea" on the map: a wrong pick there would never have been outlined.
- A stop whose map came late began its spin in the past, so the spin was cut short.
- The first country's file failing twice left the page dead: now it is asked for until it is here.
- The room for the country was measured with the question empty: 46 px too much, Chile's south end stood under the question.
- Two sharp fjord walls in ten looked inwards; six specks of border were drawn twice.
- **A check of mine pressed BACK on the opener by mistake and so opened the site's own home page without the emulators' flag: it signed in to the REAL Firebase as an anonymous visitor**, once at least. No room, no
  profile, no player. The checks' browser now reaches nothing but this page's files, the fonts and three.js.

## The speed
SPEED_HERE

## Calls made (nothing asked)
Saira Condensed for the answers + the clock, as in the approved pictures · a hidden page's clock runs on, but no question ever begins unseen · a tap skips a reveal or the change, never the spin or the drop ·
the header: a low line = not asked, an open frame = missed · the small wave = the block + the countries that touch it · the globe is computed for every pixel, not a mesh · BACK in a run = the opener, on the opener = the site ·
"Country 3 of 5" under the spin as in the approved picture, without its "Slowing down …".

## Real vs placeholder
Real: the maps, the capitals, the globe, the stop, its steps + clock. Placeholder: the name in plain type, twelve test countries, the 300 ms hold (standing in for the server's reply), the phone's own clock, no
sound, no score, no daily.

## Not tested
A real iPhone (speed, Safari, notch) · Safari's engine at all · a real locked phone (the checks stop + restart the loop) · a screen reader.

## OPEN FOR BEN
1. Your iPhone is the real speed proof: https://www.neonspeakeasy.com/borderline-lab?fps=1&autoplay=mix
2. The wave: BIG (the whole planet, the default) or SMALL (the block + its neighbours)? https://www.neonspeakeasy.com/borderline-lab?wave=small
