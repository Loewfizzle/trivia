// BORDERLINE — THE CASINO SPIN (docs/borderline.md "THE CASINO SPIN"): PURE. While the globe turns, countries all over it light up and die away, about twenty at once; then fewer and fewer;
// the last few go one by one between countries near the real one, slower and slower, one beat of doubt — and it lands. This file decides who lights when; the stage only shows it.
// SAFE: a light fades in and out, no country lights twice within AGAIN (about twice a second at the most), never more than BIG big ones at once (the globe never goes on and off as a whole), at most
// two begin in one frame (four, then three in the first ones), never more than SHARE of the land on the page.
const { min, max, exp, log, ceil, sqrt } = Math, clamp = v => max(0, min(1, v)), soft = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
/** how many stand clearly lit in the full storm · how many at the very most, with those that come and go · how a light comes and goes (ms) · how soon the same country may light again · how many big ones (square degrees) at once · the smallest a jump goes to · how much of the land on the page may be lit at once · how long before the jumps the real one stays dark (ms) · ticks: at most one every … ms */
export const MANY = 21, MOST = 38, IN = 70, OUT = 210, AGAIN = 450, BIG = 2, HUGE = 420, SEEN = 14, SHARE = 0.37, CALM = 760, TICK = 1000 / 15 + 1;
/** THE POP: a light begins brighter than it stays (0 … 1, gone after POP ms) */
export const POP = 150, pop = (l, t) => (t <= l.at || t >= l.at + POP ? 0 : 1 - soft((t - l.at - 40) / (POP - 40)));
/** the jumps at the end, one by one: how many, how long they take together */
export const JUMPS = Object.freeze({ first: { n: 6, ms: 1500 }, hop: { n: 4, ms: 860 }, last: { n: 5, ms: 1250 } });
/** n jumps in `ms`, every gap `by` times the one before, the last one (the doubt) longer still → when each begins, from 0 */
export function gaps(n, ms, by = 1.28, doubt = 1.35) { const g = Array.from({ length: n }, (_, i) => by ** i * (i === n - 1 ? doubt : 1)), k = ms / g.reduce((a, b) => a + b, 0), at = []; let t = 0; for (const v of g) { at.push(t); t += v * k; } return at; }
/** the full storm lasts this long (of the time before the jumps) */
export const FULL = 0.78;
/** how many should be clearly lit, u = 0 … 1 through the storm: about 20, then 10, 5, 2 */
export const crowd = u => (u < FULL ? MANY : MANY * exp(-(u - FULL) / (1 - FULL) * log(MANY / 2)));
/** how bright a light is at `t` */
export const level = (l, t) => (t <= l.at || t >= l.end ? 0 : l.peak * soft((t - l.at) / IN) * soft((l.end - t) / l.out));
const dice = seed => { let a = 2166136261; for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** HOW MUCH LAND A VIEW SHOWS: over this place, how many countries stand on the face of the globe, a big one counted more, those at its edge hardly (`far` = the eye's distance from its middle) — a table the trip asks (camera.js#trip) */
export function richOf(places, far) {
  const LO = 36, LA = 17, T = new Float32Array(LO * LA), big = places.filter(p => p.area > 1.2).map(p => ({ v: p.v, see: 0.5 + sqrt(min(p.area, 900)) / 10 }));
  for (let y = 0; y < LA; y++) for (let x = 0; x < LO; x++) { const la = (y * 10 - 80) * Math.PI / 180, lo = (x * 10 - 180) * Math.PI / 180, a = Math.cos(la) * Math.sin(lo), b = Math.sin(la), c = Math.cos(la) * Math.cos(lo); let n = 0; for (const p of big) n += p.see * soft(((p.v[0] * a + p.v[1] * b + p.v[2] * c) * far - 1) / (far - 1) * 1.6 - 0.45); T[y * LO + x] = n; }
  return (lon, lat) => { const x = (((lon * 180 / Math.PI + 180) / 10) % LO + LO) % LO, y = max(0, min(LA - 1.001, lat * 18 / Math.PI + 8)), i = Math.floor(x) % LO, j = Math.floor(y), u = x - Math.floor(x), v = y - j, k = (i + 1) % LO; return (T[j * LO + i] * (1 - u) + T[j * LO + k] * u) * (1 - v) + (T[(j + 1) * LO + i] * (1 - u) + T[(j + 1) * LO + k] * u) * v; };
}
const away = (a, b) => Math.acos(max(-1, min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
/**
 * ONE SPIN's lights. `ms` = how long it takes, `kind` = first | hop | last, `places` = every country { id, v (its middle, a direction), area (square degrees) }, `goal` = the real one's id,
 * `choices` = the ids of the four answers, `seen(t)` → (v) => is that place on the page at t → { lights: [{ id, at, end, out, peak, c (which of the three colours) }], ticks: [ms], alone: when the
 * jumps begin, path: their countries }. The real one never lights in the jumps; at least half of them are not among the four answers.
 * A CONTINENT (continent.js#landLights) says the rest: `only(t)` → the ids that may light up (null: all), `begin` = when the storm starts, its own jumps and limits; `leap`: the biggest country a jump goes to; `field(t)`: how much land may shine at once, for the page's sake (square degrees: the globe comes and goes). Everybody else: the whole globe's, as they stand here.
 */
export function spinPlan({ ms, kind, places, goal, choices = [], seen, seed = 0, only = null, begin = 0, jumps: J = JUMPS[kind], many = MANY, share = SHARE, huge = HUGE, least = SEEN, small = 1.2, leap = Infinity, field = null }) {
  const rnd = dice(seed), lights = [], ticks = [], mine = t => { const ids = only && only(t); return ids ? p => ids.has(p.id) : () => true; }, alone = ms - J.ms, last = new Map(), lands = new Map(), byId = new Map(places.map(p => [p.id, p])); let c = 0, tick = -1e9;
  /** a colour none of its lit neighbours has, as far as there is one */
  const colour = (v = null, on = []) => { const n = [0, 0, 0]; if (v) for (const l of on) { const w = byId.get(l.id).v; if (v[0] * w[0] + v[1] * w[1] + v[2] * w[2] > 0.90) n[l.c] += 1; } const least = min(...n), from = c + 1 + Math.floor(rnd() * 2); for (let i = 0; i < 3; i++) if (n[(from + i) % 3] === least) return (c = (from + i) % 3); return c; }, pick = l => l[Math.floor(rnd() * l.length)];
  // THE JUMPS: near the real one, the doubt right beside it
  const g = byId.get(goal), see = seen(ms), own = mine(ms), near = places.filter(p => p.id !== goal && p.area >= least && p.area <= leap && own(p) && see(p.v)).map(p => ({ id: p.id, d: away(p.v, g.v), mine: choices.includes(p.id) })).sort((a, b) => a.d - b.d), pool = near.slice(0, 16), path = [], most = Math.floor(J.n / 2);
  while (path.length < J.n && pool.length) {      // (from the end: the doubt first, among the nearest; then farther and farther)
    const k = path.length, ok = pool.filter(p => !p.mine || path.filter(q => q.mine).length < most), from = min(max(0, ok.length - 4), k * 2), p = pick(ok.slice(from, from + 4)); if (!p) break; path.push(p); pool.splice(pool.indexOf(p), 1);
  }
  path.reverse(); const quiet = new Set([goal, ...path.map(p => p.id)]);
  // THE STORM (what the jumps will visit, and the real one, stay dark in its last moments): as many as `crowd` wants stand CLEARLY lit, big and small — a big one is only a little likelier —,
  // two at most begin in one frame (four, then three in the very first ones); what has turned out of sight does not count
  for (let t = begin; t < alone - 40; t += 16) {
    const u = (t - begin) / (alone - begin), see = seen(t + 90), own = mine(t), up = lights.filter(l => l.end - 30 > t), on = up.filter(l => see(byId.get(l.id).v)), clear = on.filter(l => l.end - l.out * 0.5 > t + 40).length; let n = min(t - begin < 30 ? 4 : t - begin < 80 ? 3 : 2, ceil(crowd(u) * many / MANY - clear - 0.5), MOST - on.length);
    if (n <= 0) continue; const all = places.filter(p => p.area > small && own(p) && see(p.v)); let big = on.filter(l => byId.get(l.id).area > huge).length, room = 1e9;
    for (const d of [40, 140, 260]) { const s = seen(t + d); let land = lands.get(s); if (land == null) lands.set(s, land = places.reduce((k, p) => k + (s(p.v) ? p.area : 0), 0)); room = min(room, share * land - up.reduce((k, l) => { const p = byId.get(l.id); return k + (l.end - l.out * 0.5 > t + d && s(p.v) ? p.area : 0); }, 0)); }      // (never more than SHARE of the land that is on the page now or in a moment: the globe turns)
    if (field) for (const d of [40, 200]) room = min(room, field(t + d) - up.reduce((k, l) => k + (l.end - l.out * 0.5 > t + d ? byId.get(l.id).area : 0), 0));
    while (n-- > 0) {
      const free = all.filter(p => !(t - last.get(p.id) < AGAIN) && !(t > alone - CALM && quiet.has(p.id)) && p.area <= room && !(big >= BIG && p.area > huge)); if (!free.length) break;
      const w = free.map(p => 1.5 + sqrt(min(p.area, 60))), sum = w.reduce((a, b) => a + b, 0); let x = rnd() * sum, i = 0; while (i < free.length - 1 && (x -= w[i]) > 0) i++; const p = free[i]; room -= p.area; if (p.area > huge) big++; last.set(p.id, t);
      const l = { id: p.id, at: t, end: t + IN + 110 + rnd() * 150 + OUT, out: OUT, peak: p.area > huge ? 0.86 : 1, c: colour(p.v, on) }; last.set(p.id, l.at); lights.push(l); on.push(l);
      if (t < alone - 70 && t - tick >= max(TICK, 72 + 75 * max(0, u - 0.66))) { tick = t; ticks.push(t); }
    }
  }
  // (as the jumps begin the storm is over: what still shines goes out one after the other, the last ones just after the first jump)
  const still = lights.filter(l => l.end > alone - 60).sort((p, q) => p.end - q.end); still.forEach((l, i) => { l.end = min(l.end, max(l.at + IN + OUT * 0.7, alone - 120 + 260 * ((i + 1) / still.length))); l.out = min(OUT, l.end - l.at - IN); });
  const at = gaps(path.length || 1, J.ms); path.forEach((p, i) => { const t = alone + at[i], next = i + 1 < path.length ? alone + at[i + 1] : ms; lights.push({ id: p.id, at: t, end: next + 150, out: 150, peak: 1, c: i % 2 }); if (t - tick >= TICK) { tick = t; ticks.push(t); } });
  return { lights, ticks, alone, path: path.map(p => p.id) };
}
