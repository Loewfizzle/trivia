# SIDEWAYS — the sky

The six sky stages (`night-1 … night-4.webp`; by day THE SUNSET, SIDEWAYS U7: `day-1.webp` gold, `day-2.webp` coral) and the clouds (`clouds.webp`): **made with Grok for this game**.
No licence needed, no credit required (the delivery: `Downloads\grok\sideways\look\` — its `README.md` + each folder's `notes.txt`; the day's: `Downloads\grok\sideways\sky\sunset\`, halved from 2560 × 1440).

Built by `scripts/build-sideways-assets.py` (the pictures are kept at their real size, 1280 × 720 — never upscaled).
The water's ripple map is FREEFALL's (`assets/freefall/fx/water-normal.webp`, made with Grok for FREEFALL — reused, no copy).

## THE WEATHER ZONES (Dec 17 2026 — THE DISTRICTS' skies, Dec 16, re-picked) — `fog-*.webp` · `snow-*.webp` · `storm-*.webp`

Six pure-sky HDRIs, **CC0 1.0** (no credit required — a thank-you; the owner's delivery: `Downloads\NEON\sideways-districts\credits.txt`,
its picks + backups — the best fit a zone + look). Built by `scripts/build-sideways-districts.py` from each one's tonemapped 4096 × 2048
JPG: a 104° window of the sky from just under the horizon up, graded + tinted, 1280 × 720, the horizon on the look's own row. The `.exr`
originals + the pictures not chosen are NOT in this repo.

| file | title | author | source |
| --- | --- | --- | --- |
| `fog-day.webp` | Kloofendal Overcast (Pure Sky) | Greg Zaal | Poly Haven — https://polyhaven.com/a/kloofendal_overcast_puresky (kloofendal_overcast_puresky_4k.exr) |
| `fog-night.webp` | Kloppenheim 07 (Pure Sky) — tinted violet | Greg Zaal (original), Jarod Guest (sky edits) | Poly Haven — https://polyhaven.com/a/kloppenheim_07_puresky |
| `snow-day.webp` | Overcast Soil (Pure Sky) — cooled | Jarod Guest (sky edits), Sergej Majboroda (original) | Poly Haven — https://polyhaven.com/a/overcast_soil_puresky |
| `snow-night.webp` | Kloppenheim 02 (Pure Sky) — its moon on the left | Greg Zaal (original), Jarod Guest (sky edits) | Poly Haven — https://polyhaven.com/a/kloppenheim_02_puresky |
| `storm-day.webp` | DaySkyHDRI061B | ambientCG (Lennart Demes) | ambientCG — https://ambientcg.com/a/DaySkyHDRI061B |
| `storm-night.webp` | EveningSkyHDRI028B | ambientCG (Lennart Demes) | ambientCG — https://ambientcg.com/a/EveningSkyHDRI028B |

## One starry night (SIDEWAYS U2 — a test link only: `/sideways-play?look=night&sky=starry`)

`starry-1.webp`: the game's own first night sky (`night-1.webp`, above) repainted in brush strokes by code, for this game.
`starry-flow.webp`: where those strokes run (red = right, green = down, 128 = zero, blue = how much a spot may move), lossless.
