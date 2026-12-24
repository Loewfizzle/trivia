// BORDERLINE — THE QUESTIONS (docs/borderline.md "THE QUESTIONS"): PURE. The twelve test countries, right answer first; the fifty states: states.js. `deal` picks a run's five + five and shuffles the choices.
// It knows no map, no clock and no daily: a daily's (or a match's) wrapper hands in its own seed. Names = the buttons' own; `map` = the name in assets/borderline/maps.json.
import { STATES, stateBy } from './states.js';

const S = (key, name, countries, cities, hard = 3) => Object.freeze({ key, name, hard, countries: Object.freeze([name, ...countries]), capital: cities[0], cities: Object.freeze(cities) });
export const STOPS = Object.freeze([
  S('australia', 'Australia', ['New Zealand', 'Papua New Guinea', 'Indonesia'], ['Canberra', 'Sydney', 'Melbourne', 'Perth'], 1),
  S('brazil', 'Brazil', ['Argentina', 'Colombia', 'Peru'], ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'], 1),
  S('chad', 'Chad', ['Niger', 'Sudan', 'Mali'], ['N’Djamena', 'Niamey', 'Bamako', 'Khartoum'], 4),
  S('chile', 'Chile', ['Argentina', 'Peru', 'Ecuador'], ['Santiago', 'Concepción', 'Lima', 'Buenos Aires'], 2),
  S('japan', 'Japan', ['Philippines', 'South Korea', 'Indonesia'], ['Tokyo', 'Osaka', 'Kyoto', 'Seoul'], 1),
  S('mongolia', 'Mongolia', ['Kazakhstan', 'Kyrgyzstan', 'Bhutan'], ['Ulaanbaatar', 'Astana', 'Almaty', 'Bishkek'], 3),
  S('nepal', 'Nepal', ['Bhutan', 'Bangladesh', 'Myanmar'], ['Kathmandu', 'Pokhara', 'Thimphu', 'Dhaka'], 3),
  S('norway', 'Norway', ['Sweden', 'Finland', 'Iceland'], ['Oslo', 'Bergen', 'Stockholm', 'Helsinki'], 2),
  S('qatar', 'Qatar', ['Bahrain', 'Kuwait', 'United Arab Emirates'], ['Doha', 'Manama', 'Abu Dhabi', 'Muscat'], 4),
  S('rwanda', 'Rwanda', ['Burundi', 'Uganda', 'Malawi'], ['Kigali', 'Kampala', 'Nairobi', 'Lilongwe'], 5),
  S('slovenia', 'Slovenia', ['Croatia', 'Slovakia', 'Austria'], ['Ljubljana', 'Zagreb', 'Bratislava', 'Vienna'], 5),
  S('turkey', 'Turkey', ['Greece', 'Iran', 'Syria'], ['Ankara', 'Istanbul', 'Izmir', 'Athens'], 2),
]);
export const byKey = key => STOPS.find(s => s.key === key) || null;
/** a word → a repeatable random (xmur3 + mulberry32) */
export function rng(word) {
  let a = 1779033703 ^ word.length;
  for (let i = 0; i < word.length; i++) { a = Math.imul(a ^ word.charCodeAt(i), 3432918353); a = a << 13 | a >>> 19; }
  return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function shuffled(list, r) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** `n` countries for a seed (`first`: that one is among them, and leads): dealt like a deck, nobody twice, from easy to hard → [{ key, name, capital, asks: [{ choices, right }, …] }] */
export function dealWorld(seed, n = 5, first = null) {
  const r = rng(String(seed)), deck = shuffled(STOPS, r), lead = first && byKey(first), rest = deck.filter(s => s !== lead).slice(0, Math.max(0, n - (lead ? 1 : 0))).sort((a, b) => a.hard - b.hard);
  return (lead ? [lead, ...rest] : rest).map(s => ({ key: s.key, name: s.name, capital: s.capital, asks: [ask(s.countries, s.name, r), ask(s.cities, s.capital, r)] }));
}
const ask = (all, right, r) => { const choices = shuffled(all, r); return { choices, right: choices.indexOf(right) }; };
/** the fifty in five groups of ten, from easy to hard (finding it + its capital together) */
export const TIERS = Object.freeze((() => { const l = [...STATES].sort((a, b) => a.find + a.cap - b.find - b.cap || a.id - b.id); return [0, 1, 2, 3, 4].map(i => Object.freeze(l.slice(i * 10, i * 10 + 10))); })());
/** five states for a seed, one of each group (`must`: that one is among them) → [{ key, id, name, capital, find, cap, ask }], the easiest to find first */
export function dealStates(seed, must = null) {
  const r = rng(`usa ${seed}`), want = must && stateBy(must);
  return TIERS.map(t => { const s = shuffled(t, r)[0]; return want && t.includes(want) ? want : s; }).sort((a, b) => a.find - b.find || a.find + a.cap - b.find - b.cap)
    .map(s => ({ key: s.key, id: s.id, name: s.name, capital: s.capital, find: s.find, cap: s.cap, ask: ask(s.cities, s.capital, r) }));
}
/** a whole run: { stops, states } (`part`: all | world | america) */
export const deal = (seed, { part = 'all', n = 5, country = null, state = null } = {}) => ({ stops: part === 'america' ? [] : dealWorld(seed, n, country), states: part === 'world' ? [] : dealStates(seed, state) });
