// THE NUCLEAR MOMENT (docs/sideways.md): a streak of 10 (20, 30) → a dark beat, a wall of light from the car up the screen, behind it THE NUCLEAR WORLD: road, barriers, water,
// fog, sky; then it melts back. PURE: the moment's clock + the words of GLSL every shader that shows it shares; where things stand on the picture is view.js'.
/** s after it is lit: `dark` the beat's way down · the wall starts at `go` and stands on the horizon at `reach` (on the screen: the same on every phone) · the one that runs back is off the
 *  picture at `back` · the painted sky is in `sky` later · `life` (30: `gold`), then it goes within `melt` · `wall` the second wall's delay (20) · cut short: a streak `lost`, THE `mouth`, the
 *  `out` screen · `calm` = reduced motion's fade · `k` what is left in the dark, on the screen's own colour: the road, the world beside + behind it */
export const NUKE = Object.freeze({ dark: 0.06, go: 0.14, reach: 0.4, back: 0.32, sky: 0.1, life: 4.5, gold: 6, melt: 1, wall: 0.25, lost: 0.4, mouth: 0.3, out: 0.25, calm: 0.5, k: Object.freeze([0.35, 0.28]) });
/** the record. Kept: lit at (−1 none) · its life · walls · gold · what stood already when it was lit again · a cut's start (−1 none) + length. A frame's: how much of it all there is · the world's share
 *  (what has no place on the screen of its own) · the painted sky · the dark · each wall's way, 0 the car … 1 the horizon, + its light · the one that runs back · the swirl's phase */
export const NK = Object.freeze({ at: 0, life: 1, walls: 2, gold: 3, base: 4, cutAt: 5, cut: 6, on: 7, world: 8, sky: 9, dark: 10, p1: 11, l1: 12, p2: 13, l2: 14, back: 15, phase: 16, n: 17 });
const ease = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
export const nukeNew = () => { const S = new Float64Array(NK.n); S[NK.at] = -1; S[NK.cutAt] = -1; return S; };
/** gone at once: a new run, another car watched, a view built anew */
export function nukeOff(S) { S[NK.at] = -1; S[NK.cutAt] = -1; for (let i = NK.on; i < NK.phase; i++) S[i] = 0; }
/** lit by the streak's `n`: 10 one wall · 20 two · 30 a gold one + a longer life. Still there from before: the wall again, its time anew, no second dark */
export function nukeLight(S, now, n) { S[NK.base] = S[NK.at] < 0 ? 0 : S[NK.world]; S[NK.at] = now; S[NK.cutAt] = -1; S[NK.walls] = n === 20 ? 2 : 1; S[NK.gold] = n === 30 ? 1 : 0; S[NK.life] = n === 30 ? NUKE.gold : NUKE.life; }
/** it goes, from what stands now, within `s` seconds (a quicker end already on its way stays) */
export function nukeCut(S, now, s) { if (S[NK.at] < 0 || (S[NK.cutAt] >= 0 && S[NK.cutAt] + S[NK.cut] <= now + s)) return; S[NK.cutAt] = now; S[NK.cut] = s; }
/** how far up the screen a wall is `u` s after it was lit: 0 the car … 1 the horizon … past it */
export const wallAt = u => (u <= NUKE.go ? 0 : Math.min(1.7, Math.pow((u - NUKE.go) / (NUKE.reach - NUKE.go), 1.2)));
const wallLight = u => ease(NUKE.go - 0.01, NUKE.go + 0.03, u) * (1 - ease(NUKE.reach, NUKE.reach + 0.09, u));
/** ONE FRAME (`held`: 1 the car is crashing — it stays as it is · 2 PAUSED · 3 · 2 · 1 — its clock stands) */
export function nukeStep(S, now, dt, held, calm) {
  if (S[NK.at] < 0) return;
  if (held > 1) { S[NK.at] += dt; if (S[NK.cutAt] >= 0) S[NK.cutAt] += dt; } else if (held && S[NK.cutAt] < 0 && now - S[NK.at] > NUKE.reach + NUKE.sky) S[NK.at] += dt;
  const u = now - S[NK.at], b = S[NK.base], life = S[NK.life], cut = S[NK.cutAt] < 0 ? 1 : 1 - ease(0, S[NK.cut], now - S[NK.cutAt]);
  if (u >= life + NUKE.melt || cut <= 0) { nukeOff(S); return; }
  const k = cut * (1 - ease(life, life + (calm ? NUKE.calm : NUKE.melt), u));
  S[NK.on] = k; S[NK.phase] = calm ? 0 : (S[NK.phase] + dt * 0.9) % 1;
  if (calm) { S[NK.world] = k * Math.max(b, ease(0, NUKE.calm, u)); S[NK.sky] = S[NK.world]; return; }
  S[NK.world] = k * Math.max(b, ease(NUKE.go, NUKE.reach, u)); S[NK.sky] = k * Math.max(b, ease(NUKE.reach, NUKE.reach + NUKE.sky, u));
  S[NK.dark] = b > 0.02 ? 0 : cut * ease(0, NUKE.dark, u) * (1 - ease(NUKE.reach + NUKE.sky, NUKE.reach + NUKE.sky + 0.1, u));
  S[NK.p1] = wallAt(u); S[NK.l1] = cut * wallLight(u); S[NK.back] = ease(NUKE.go, NUKE.back, u);
  if (S[NK.walls] > 1) { S[NK.p2] = wallAt(u - NUKE.wall); S[NK.l2] = cut * wallLight(u - NUKE.wall); } else S[NK.l2] = 0;
}

/** THE SHARED UNIFORMS. Rows are the picture's, 0 its top … 1 its foot: the wall is ONE straight line across everything. uNa: the wall's row · the one that runs back · how much · what stood already ·
 *  uNb: the wall's light · the second's row + its light · the dark · uNc: their cores' + tails' heights · uNg: gold · the swirl's phase · 1 / the picture's height, px · the painted sky
 *  swIn: is this row behind the wall · swRim: a line's or a barrier's share of it: quick, two colours half and half are a grey · swWall: its light (its core's share last) · swVio: the nuclear violets, dark → light · swNuke: a plain thing of the world in all of it (`g` its light → the violets') */
/* (TRAP: a bare Vector4 has w = 1 — the dark beat for good) */
export const nukeUniforms = THREE => ({ uNa: { value: new THREE.Vector4(0, 0, 0, 0) }, uNb: { value: new THREE.Vector4(0, 0, 0, 0) }, uNc: { value: new THREE.Vector4(1, 1, 1, 1) }, uNg: { value: new THREE.Vector4(0, 0, 1, 0) } });
const pow22 = k => Math.pow(k, 2.2).toFixed(4);
export const NUKE_GLSL = `uniform vec4 uNa; uniform vec4 uNb; uniform vec4 uNc; uniform vec4 uNg;
float swRow() { return 1.0 - gl_FragCoord.y * uNg.z; }
float swIn(float r) { return uNa.z * max(uNa.w, smoothstep(uNa.x, uNa.x + uNc.x * 0.5, r) * (1.0 - smoothstep(uNa.y - 0.02, uNa.y, r))); }
float swRim(float k) { return smoothstep(0.35, 0.65, k); }
vec4 swOne(float d, float h, float l) { float e = (d - h * 0.5) / (h * 0.5); return vec4(mix(vec3(0.069, 0.392, 1.0), vec3(1.0, 0.584, 0.0212), uNg.x) * (d > 0.0 ? exp(-d / (h * 2.6)) : exp(d / (h * 0.3))) * 0.9, exp(-e * e)) * l; }
vec4 swWall(float r) { return swOne(r - uNa.x, uNc.x, uNb.x) + (uNb.z > 0.0 ? swOne(r - uNb.y, uNc.z, uNb.z) : vec4(0.0)); }
vec3 swLight(vec3 c, float r) { vec4 w = swWall(r); return mix(c + w.rgb, mix(vec3(0.905, 0.93, 1.0), vec3(1.0, 0.922, 0.686), uNg.x), min(w.a, 1.0)); }
vec3 swVio(float v) { return mix(vec3(0.007, 0.0024, 0.0497), vec3(0.195, 0.0437, 0.745), v); }
vec3 swNuke(vec3 c, float g) { if (uNa.z + uNb.w <= 0.0) return c; float r = swRow(), k = swIn(r); return mix(c * mix(1.0, ${pow22(NUKE.k[1])}, uNb.w), swVio(clamp(sqrt(dot(c, vec3(0.3, 0.5, 0.2))) * g, 0.0, 1.0)), k); }`;
