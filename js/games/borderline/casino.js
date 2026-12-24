// BORDERLINE — THE CASINO SPIN (docs/borderline.md "THE CASINO SPIN"): PURE. While the globe turns, countries all over it light up and die away, about twenty at once; then fewer and fewer;
// the last few go one by one between countries near the real one, slower and slower, one beat of doubt — and it lands. This file decides who lights when; the stage only shows it.
// SAFE: a light fades in and out, no country lights twice within AGAIN (under one and a half times a second), never more than BIG big ones at once (the globe never goes on and off as a whole).
const { min, max, exp, log, ceil } = Math, clamp = v => max(0, min(1, v)), soft = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
/** how many at once in the full storm · how a light comes and goes (ms) · how soon the same country may light again · how many big ones (square degrees) at once · the smallest a jump goes to · how much of the land on the page may be lit at once · how long before the jumps the real one stays dark (ms) · ticks: at most one every … ms */
export const MANY = 22, MOST = 26, IN = 70, OUT = 230, AGAIN = 720, BIG = 2, HUGE = 420, SEEN = 14, SHARE = 0.34, CALM = 760, TICK = 1000 / 15 + 1;
/** the jumps at the end, one by one: how many, how long they take together */
export const JUMPS = Object.freeze({ first: { n: 6, ms: 1500 }, hop: { n: 4, ms: 860 }, last: { n: 5, ms: 1250 } });
/** n jumps in `ms`, every gap `by` times the one before, the last one (the doubt) longer still → when each begins, from 0 */
export function gaps(n, ms, by = 1.28, doubt = 1.35) { const g = Array.from({ length: n }, (_, i) => by ** i * (i === n - 1 ? doubt : 1)), k = ms / g.reduce((a, b) => a + b, 0), at = []; let t = 0; for (const v of g) { at.push(t); t += v * k; } return at; }
/** how many should be lit, u = 0 … 1 through the storm: about 20, then 10, 5, 2 */
export const crowd = u => (u < 0.66 ? MANY : MANY * exp(-(u - 0.66) / 0.34 * log(MANY / 2)));
/** how bright a light is at `t` */
export const level = (l, t) => (t <= l.at || t >= l.end ? 0 : l.peak * soft((t - l.at) / IN) * soft((l.end - t) / l.out));
const dice = seed => { let a = 2166136261; for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const away = (a, b) => Math.acos(max(-1, min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
/**
 * ONE SPIN's lights. `ms` = how long it takes, `kind` = first | hop | last, `places` = every country { id, v (its middle, a direction), area (square degrees) }, `goal` = the real one's id,
 * `choices` = the ids of the four answers, `seen(t)` → (v) => is that place on the page at t → { lights: [{ id, at, end, out, peak, c (which of the three colours) }], ticks: [ms], alone: when the
 * jumps begin, path: their countries }. The real one never lights in the jumps; at least half of them are not among the four answers.
 */
export function spinPlan({ ms, kind, places, goal, choices = [], seen, seed = 0 }) {
  const rnd = dice(seed), lights = [], ticks = [], J = JUMPS[kind], alone = ms - J.ms, last = new Map(), byId = new Map(places.map(p => [p.id, p])); let c = 0, tick = -1e9;
  const colour = () => (c = (c + 1 + Math.floor(rnd() * 2)) % 3), pick = l => l[Math.floor(rnd() * l.length)];
  // THE JUMPS: near the real one, the doubt right beside it
  const g = byId.get(goal), see = seen(ms), near = places.filter(p => p.id !== goal && p.area >= SEEN && see(p.v)).map(p => ({ id: p.id, d: away(p.v, g.v), mine: choices.includes(p.id) })).sort((a, b) => a.d - b.d), pool = near.slice(0, 16), path = [], most = Math.floor(J.n / 2);
  while (path.length < J.n && pool.length) {      // (from the end: the doubt first, among the nearest; then farther and farther)
    const k = path.length, ok = pool.filter(p => !p.mine || path.filter(q => q.mine).length < most), from = min(max(0, ok.length - 4), k * 2), p = pick(ok.slice(from, from + 4)); if (!p) break; path.push(p); pool.splice(pool.indexOf(p), 1);
  }
  path.reverse(); const quiet = new Set([goal, ...path.map(p => p.id)]);
  // THE STORM (what the jumps will visit, and the real one, stay dark in its last moments)
  for (let t = 0; t < alone - 40; t += 16) {
    const u = t / alone, see = seen(t + 110), all_ = lights.filter(l => l.end - 40 > t), on = all_.filter(l => see(byId.get(l.id).v)), want = min(crowd(u) - on.length, MOST - all_.length); let n = min(3, ceil(want - 0.5));
    if (want > 0.5) {      // (what is turning out of sight hardly counts: MOST in all)
      const big = on.filter(l => byId.get(l.id).area > HUGE).length, all = places.filter(p => see(p.v)); let free = all.filter(p => !(t - last.get(p.id) < AGAIN) && !(t > alone - CALM && quiet.has(p.id))), room = SHARE * all.reduce((n_, p) => n_ + p.area, 0) - on.reduce((n_, l) => n_ + byId.get(l.id).area, 0); if (big >= BIG) free = free.filter(p => p.area <= HUGE); free = free.filter(p => p.area <= room);
      while (n-- > 0 && free.length) { let p = pick(free); if (rnd() < 0.8) for (let k = 0; k < 2; k++) { const b = pick(free); if (b.area > p.area) p = b; } room -= p.area; free = free.filter(q => q !== p && q.area <= room && (p.area <= HUGE || q.area <= HUGE)); last.set(p.id, t); const long = IN + 110 + rnd() * 170 + OUT; lights.push({ id: p.id, at: t, end: t + long, out: OUT, peak: p.area > HUGE ? 0.72 : 0.94, c: colour() }); if (t < alone - 70 && t - tick >= max(TICK, 72 + 75 * max(0, u - 0.66))) { tick = t; ticks.push(t); } }
    }
  }
  const at = gaps(path.length || 1, J.ms); path.forEach((p, i) => { const t = alone + at[i], next = i + 1 < path.length ? alone + at[i + 1] : ms; lights.push({ id: p.id, at: t, end: next + 150, out: 150, peak: 1, c: colour() }); if (t - tick >= TICK) { tick = t; ticks.push(t); } });
  return { lights, ticks, alone, path: path.map(p => p.id) };
}
