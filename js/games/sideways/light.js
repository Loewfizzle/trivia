// SIDEWAYS U6 — THE LIGHT (docs/sideways.md "U6 — DEPTH"): ONE sun for everything that stands on the road — your car, the rivals, the traffic, the cop,
// the gem and every shadow. Fixed in the WORLD (the camera never turns: it always comes from the lower left of the screen); a car turns under it.
// To move the sun, change LIGHT.dir; to change its colours, LIGHT.day / LIGHT.night. PURE: no three.js (tests/sideways-light.test.mjs reads it).

const unit = v => { const l = Math.hypot(...v); return Object.freeze(v.map(x => x / l)); };
/** `dir` where the light comes from (x right · y up · z toward you) · `steps` where one flat step ends and the next begins (a surface's cos to the light):
 *  dark side | half shade | full colour | bright · a look: `dark` · `half` = the share of the paint that is left (the screen's own colours) · `bright` =
 *  how far a lit surface goes toward `glow`: white by night, the evening's warm gold by day (a black one 0.4 of that) · `foot` = how much is left right down at the wheels · `gloss` = the one diagonal streak */
export const LIGHT = Object.freeze({
  dir: unit([-0.6, 0.62, 0.5]), steps: Object.freeze([0.17, 0.5, 0.68]), soft: 0.012,
  day: Object.freeze({ dark: Object.freeze([0.62, 0.52, 0.64]), half: Object.freeze([0.95, 0.85, 0.88]), bright: 0.24, glow: Object.freeze([1, 0.88, 0.62]), foot: 0.58, gloss: 0.4 }),
  night: Object.freeze({ dark: Object.freeze([0.44, 0.38, 0.5]), half: Object.freeze([0.74, 0.7, 0.74]), bright: 0.26, glow: Object.freeze([1, 1, 1]), foot: 0.45, gloss: 0.34 }),
});
/** the scenery's own sun: the same compass direction, higher up — a barrier's shadow stays short on the road (the road must read first) */
export const SUN = unit([LIGHT.dir[0] * 0.75, LIGHT.dir[1] * 1.27, LIGHT.dir[2] * 0.79]);

const f = v => v.toFixed(4), v3 = a => `vec3(${a.map(f).join(', ')})`, D = LIGHT.dir, flat = Math.hypot(D[0], D[2]), [S0, S1, S2] = LIGHT.steps, S = LIGHT.soft;
/** the same steps on the CPU (the tests' eyes): a normal, a height (m) → [r, g, b shares of the paint, toward white] */
export function shadeOf(n, y, night) {
  const L = night ? LIGHT.night : LIGHT.day, l = Math.hypot(...n), k = (n[0] * D[0] + n[1] * D[1] + n[2] * D[2]) / l, m = k < S0 ? L.dark : k < S1 ? L.half : [1, 1, 1], u = Math.max(sm(0.1, 0.95, y), sm(0.5, 0.8, n[1] / l)), foot = L.foot + (1 - L.foot) * u;
  return [m[0] * foot, m[1] * foot, m[2] * foot, k < S2 ? 0 : L.bright];
}
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** THE GLSL (every shader's one copy). `c` = a colour in the SCREEN's own numbers · n the normal in the world · w the place from the car's middle in
 *  the world (m) · y how high on the car (m; a taller one hands in less) · nt 0 day | 1 night → the lit colour
 *  swLit: the four steps + darker toward the wheels · swGloss: the streak's strength — it lies across the light, so it slides over a turning car */
export const LIGHT_GLSL = `const vec3 SW_L = ${v3(D)};
vec3 swLit(vec3 c, vec3 n, float y, float nt) {
  n = normalize(n); float k = dot(n, SW_L);
  vec3 m = mix(mix(${v3(LIGHT.day.dark)}, ${v3(LIGHT.night.dark)}, nt), mix(${v3(LIGHT.day.half)}, ${v3(LIGHT.night.half)}, nt), smoothstep(${f(S0 - S)}, ${f(S0 + S)}, k));
  m = mix(m, vec3(1.0), smoothstep(${f(S1 - S)}, ${f(S1 + S)}, k)) * mix(mix(${f(LIGHT.day.foot)}, ${f(LIGHT.night.foot)}, nt), 1.0, max(smoothstep(0.1, 0.95, y), smoothstep(0.5, 0.8, n.y)));
  return mix(c * m, mix(${v3(LIGHT.day.glow)}, vec3(1.0), nt), (0.4 + 0.6 * max(c.r, max(c.g, c.b))) * smoothstep(${f(S2 - S)}, ${f(S2 + S)}, k) * mix(${f(LIGHT.day.bright)}, ${f(LIGHT.night.bright)}, nt));
}
float swGloss(vec3 w, vec3 n, float nt) {
  float q = dot(w.xz, vec2(${f(D[0] / flat)}, ${f(D[2] / flat)}));
  return smoothstep(0.3, 0.6, normalize(n).y) * smoothstep(0.2, 0.24, q) * (1.0 - smoothstep(0.62, 0.66, q)) * mix(${f(LIGHT.day.gloss)}, ${f(LIGHT.night.gloss)}, nt);
}`;

/** THE SHADOW: a soft dark patch under a car, `off` m away from the light, `soft` its edge (m), `pad` how far past the body; `k` its strength [day, night] · `road` = the
 *  other cars' · `far`: by night it falls so many times as far (U8: seen beside the car, not only under it) · `ink` its colour (never black: U7) · `fog` the share of it left in the thick of the fog (`fogNight` by night: U8).
 *  Your own lies in the ROAD's shader (no draw), on the ground and in a jump: `rise` further off, `grow` bigger, `fade` paler a metre up */
export const SHADOW = Object.freeze({ off: 1.0, far: 1.4, rise: 0.85, soft: 0.85, pad: 0.2, k: Object.freeze([0.62, 0.85]), road: Object.freeze([0.5, 0.62]), ink: 0x150e2a, fog: 0.5, fogNight: 0.65, grow: 0.09, fade: 0.14 });
/** … the way it falls [x, z], by night: straight away from the light · U7 by day: to the right and a little toward you, about 1 : 0.3 — the sun you SEE stands ahead,
 *  so nothing's shadow may point at it (the light on the cars stays where it is: from straight ahead their backs would be dark) */
export const SHADE_DIR = Object.freeze({ night: Object.freeze([-D[0] / flat, -D[2] / flat]), day: Object.freeze([1 / Math.hypot(1, 0.3), 0.3 / Math.hypot(1, 0.3)]) });
/** … where it lies for something `up` m over the road: [x, z] from it (m) */
export const shadowAt = (up, day = false) => SHADE_DIR[day ? 'day' : 'night'].map(v => v * (SHADOW.off + up * SHADOW.rise));
/** … a CAR's (U8): by night `far` times as far, so that it is seen beside the car — the gem's stays where it was tuned */
export const carShadowAt = (up, day = false) => shadowAt(up, day).map(v => v * (day ? 1 : SHADOW.far));
/** … the scenery's sun by day: where the shadow map's light stands (the barriers', the lamps', the bridge's shadows fall the same way; high: a barrier's own stays on half its kerb) */
export const SUN_DAY = unit([-SHADE_DIR.day[0], 2.1, -SHADE_DIR.day[1]]);
/** the patch: `p` a place in the car's own frame (across, along; m), `h` the car's half size → 0 … 1 */
export const SHADOW_GLSL = `float swShade(vec2 p, vec2 h) { vec2 q = abs(p) - h + 0.5; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.5; return 1.0 - smoothstep(${f(SHADOW.pad - SHADOW.soft * 0.4)}, ${f(SHADOW.pad + SHADOW.soft * 0.6)}, d); }`;

/** THE LEAN: the body rolls to the OUTSIDE of its slide, `k` × the slip, at most `max` rad, eased (`tau` s: about 0.15 s to be there — a quick tap never
 *  rocks it); the rules + the hit box never see it */
export const LEAN = Object.freeze({ k: 0.34, max: 0.2, tau: 0.055 });
/** the roll it is heading for (rad; + = its right side up) · 0 with reduced motion */
export const leanTo = (slip, still) => (still ? 0 : Math.max(-LEAN.max, Math.min(LEAN.max, slip * LEAN.k)));
/** … one frame of the ease */
export const leanStep = (now, to, dt) => now + (to - now) * (1 - Math.exp(-Math.max(0, dt) / LEAN.tau));
/** … how far the body is lifted for it (m; `half` = its half width): its low side stays on the road */
export const leanLift = (lean, half) => Math.sin(Math.abs(lean)) * half;
/** U7 — THE SUN by day: how many of the road's corners it sinks over (the fog's first: districts.js) · its radius (of an upright phone's width: 24 pt at 390) · its middle
 *  over the horizon (radii), first → last · its colour at the foot, first → last · its pale top's · its glow (`mist`: behind the fog) · its path on the water, first → last */
export const SUNSET = Object.freeze({ corners: 16, r: 0.0615, up: Object.freeze([1.5, -1.06]), from: 0xffb52e, to: 0xff5a3c, pale: Object.freeze([0xfff0c0, 0xffb080]), glow: 0.5, mist: 0.34, path: Object.freeze([1.1, 0.4]) });
