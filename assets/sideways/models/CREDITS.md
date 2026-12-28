# SIDEWAYS — the car

`car.glb` — "80s Car" by Nick Ladd, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), via Poly Pizza (https://poly.pizza/m/7tPSW5UYD20)

Originally published on Google Poly (Nov 30 2017). The geometry is the author's, unchanged. Two changes were made to the file before it
came here (so the game can spin the wheels and recolour the body): each wheel's four pieces are grouped under an empty at the wheel's
centre (`Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`), and the body's colour material is renamed `Paint`. In the game the car is
scaled, its `Paint` material is recoloured, and its lamps glow by night (js/games/sideways/car.js).

## The street lamp + the chevron sign's frame (P2B)

`lamp.glb` (Kenney "City Kit (Roads)" light-curved) · `sign.glb` (Kenney "City Kit (Roads)" sign-highway-wide): **Kenney (www.kenney.nl), CC0** —
https://kenney.nl/assets/city-kit-roads. CC0 1.0: no credit is required; a courtesy line. The files are the owner's delivery byte for
byte (`Downloads\grok\sideways\models\`); the chevrons on the sign's face are drawn by the game.

## The new car + the police car (SIDEWAYS U2)

`car-e.glb` · `cop.glb`: made with Meshy from pictures made with Grok, for this game. The textures were thrown away and painted again in
code (`scripts/build-sideways-car.mjs`, `scripts/build-sideways-cop.mjs`). The new car's POP-UP HEADLIGHTS are cut from `car.glb` above:
"80s Car" by Nick Ladd, CC BY 3.0 — recoloured, scaled, moved. `car.glb` itself now loads only on `/sideways-play?car=old`.

## The cop car (U2)

`cop.glb` — made with Meshy from a Grok picture, the owner's own (`Downloads\grok\sideways\for-claude\cop-car.glb`). Repacked by
`scripts/build-sideways-cop.mjs`: eleven pieces → one, its colours on the corners, its pale edge (an inside-out shell) in the same piece.
