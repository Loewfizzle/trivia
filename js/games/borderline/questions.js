// BORDERLINE — THE QUESTIONS (docs/borderline.md "THE QUESTIONS"): PURE. The countries: countries.js, the fifty states: states.js, who shares a border: touch.js. `deal` picks a run's five + five
// and shuffles the choices. It knows no map, no clock and no daily: a daily's (or a match's) wrapper hands in its own seed. Names = the buttons' own, as in assets/borderline/maps.json.
import { STATES, stateBy } from './states.js';
import { COUNTRIES } from './countries.js';
import { TOUCH } from './touch.js';

export const STOPS = COUNTRIES, byKey = key => STOPS.find(s => s.key === key) || null;
/** a word → a repeatable random (xmur3 + mulberry32) */
export function rng(word) {
  let a = 1779033703 ^ word.length;
  for (let i = 0; i < word.length; i++) { a = Math.imul(a ^ word.charCodeAt(i), 3432918353); a = a << 13 | a >>> 19; }
  return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function shuffled(list, r) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** all countries in five groups, from easy to hard (naming it + its capital together): a run takes one of each */
export const GROUPS = Object.freeze((() => { const l = [...STOPS].sort((a, b) => a.find + a.cap - b.find - b.cap || a.find - b.find || (a.key < b.key ? -1 : 1)), n = l.length; return [0, 1, 2, 3, 4].map(i => Object.freeze(l.slice(Math.round(i * n / 5), Math.round((i + 1) * n / 5)))); })());
export const groupOf = key => GROUPS.findIndex(g => g.some(s => s.key === key));
/** may two countries be in one run? Not when they touch, when one is an answer in the other's question, or when its capital is */
export const clash = (a, b) => a === b || TOUCH[a.key].split(' ').includes(b.key) || a.countries.includes(b.name) || b.countries.includes(a.name) || a.cities.includes(b.capital) || b.cities.includes(a.capital);
const CLASH = new Map(STOPS.map(a => [a, new Set(STOPS.filter(b => clash(a, b)))]));
/** how much more often one has to be drawn so that all of a group come up alike (one that clashes with many is turned down more often) */
const WEIGHT = new Map(GROUPS.flatMap((g, i) => g.map(s => [s, 1 / GROUPS.reduce((p, h, j) => (j === i ? p : p * (1 - h.filter(q => CLASH.get(s).has(q)).length / h.length)), 1)])));
const drawn = (list, r) => { let x = r() * list.reduce((t, s) => t + WEIGHT.get(s), 0); for (const s of list) { x -= WEIGHT.get(s); if (x < 0) return s; } return list.at(-1); };
/** `n` countries for a seed, one of each group, from easy to hard (`first`: that one is among them, and leads; `had`: the ones this phone has had — the others come first, group by group)
 *  → [{ key, name, capital, asks: [{ choices, right }, …] }] */
export function dealWorld(seed, n = 5, first = null, had = null) {
  const r = rng(String(seed)), lead = first && byKey(first), pools = GROUPS.map(g => { const f = had ? g.filter(s => !had.has(s.key)) : g; return f.length ? f : g; }); let five = null;
  for (let i = 0; i < 4000 && !five; i++) { const t = (i < 2000 ? pools : GROUPS).map(g => drawn(g, r)); if (lead) t[groupOf(lead.key)] = lead; if (t.every((a, k) => t.every((b, m) => m <= k || !CLASH.get(a).has(b)))) five = t; }
  if (n < 5) { const one = lead || shuffled(five, r)[0]; five = [one, ...five.filter(s => s !== one)].slice(0, n); } else if (lead) five = [lead, ...five.filter(s => s !== lead)];
  return five.map(s => stopFor(s, r));
}
/** one country / one state as a run plays it, its choices in `r`'s order (`r` = any stream of numbers in [0, 1): the lab's own above; the daily's is the server's keyed one � api/_lib/borderline-deck.js) */
export const stopFor = (s, r) => ({ key: s.key, name: s.name, capital: s.capital, asks: [ask(s.countries, s.name, r), ask(s.cities, s.capital, r)] });
export const stateFor = (s, r) => ({ key: s.key, id: s.id, name: s.name, capital: s.capital, find: s.find, cap: s.cap, ask: ask(s.cities, s.capital, r) });
/** what a phone has had, with one more: a group that has all been had starts over */
export function remember(had, key, groups = GROUPS) { const g = groups.find(q => q.some(s => s.key === key)), out = new Set(had); if (!g) return out; out.add(key); if (g.every(s => out.has(s.key))) for (const s of g) if (s.key !== key) out.delete(s.key); return out; }
const ask = (all, right, r) => { const choices = shuffled(all, r); return { choices, right: choices.indexOf(right) }; };
/** the fifty in five groups of ten, from easy to hard (finding it + its capital together) */
export const TIERS = Object.freeze((() => { const l = [...STATES].sort((a, b) => a.find + a.cap - b.find - b.cap || a.id - b.id); return [0, 1, 2, 3, 4].map(i => Object.freeze(l.slice(i * 10, i * 10 + 10))); })());
/** five states for a seed, one of each group (`must`: that one is among them; `had`: as above) → [{ key, id, name, capital, find, cap, ask }], the easiest to find first */
export function dealStates(seed, must = null, had = null) {
  const r = rng(`usa ${seed}`), want = must && stateBy(must);
  return TIERS.map(t => { const l = shuffled(t, r), s = (had && l.find(q => !had.has(q.key))) || l[0]; return want && t.includes(want) ? want : s; }).sort((a, b) => a.find - b.find || a.find + a.cap - b.find - b.cap)
    .map(s => stateFor(s, r));
}
/** a whole run: { stops, states } (`part`: all | world | america · `had` = { c, s }: two Sets of keys) */
export const deal = (seed, { part = 'all', n = 5, country = null, state = null, had = null } = {}) => ({ stops: part === 'america' ? [] : dealWorld(seed, n, country, had && had.c), states: part === 'world' ? [] : dealStates(seed, state, had && had.s) });
