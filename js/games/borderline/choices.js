// BORDERLINE — WHAT YOU PLAY (docs/borderline.md "WHAT YOU PLAY"): PURE. THE LIST, one place for all of it: solo's START screen, a match's row in the room's sheet (js/games/metas.js says the same seven in its own few words:
// tests/borderline-choices.test.mjs), the lab. A choice = which steps a round has, what is dealt, what is remembered, how long the globe takes. THE DAILY KNOWS NOTHING OF THIS FILE.
//   kind: 'full' = five countries + America, twenty questions · 'world' = five countries of all of them · 'land' = five countries of one continent; both: name it, then its capital = ten questions
//   · 'states' = five of the fifty states on the flat map, the same ten questions, nothing placed. It has a `code` (a memory of its own, as a continent) — what belongs to a continent alone (STUDY, its light on the globe) asks for the KIND, never for the code
// A ROUND's steps are stop.js's own numbers: countries only = 0 to 9 (`first`, `last`), the full game 0 to 15. Nothing here says that a round has five places but `places`.
import { COUNTRIES } from './countries.js';
import { FIND_AT, STEPS, LONG, kindOf } from './stop.js';
import { rng, shuffled, clash, stopFor, dealWorld, dealStates, byKey, TIERS } from './questions.js';
import { stateBy } from './states.js';
import { WRONG, BESIDE } from './state-names.js';

/** THE CONTINENT of every country, by its key (docs/borderline.md "THE WORLD"): each stands in exactly one. Turkey, Russia, Cyprus and Egypt stand where countries.js lists them */
const LANDS = Object.freeze({
  africa: 'algeria angola benin botswana burkinafaso burundi cameroon centralafricanrepublic chad congo drcongo egypt eritrea ethiopia gabon gambia ghana guinea guineabissau ivorycoast kenya lesotho liberia libya madagascar malawi mali mauritania morocco mozambique namibia niger nigeria rwanda senegal sierraleone somalia sudan tanzania togo tunisia uganda zambia zimbabwe',
  asia: 'afghanistan armenia azerbaijan bangladesh bhutan cambodia china easttimor georgia india iran iraq japan jordan kazakhstan kuwait kyrgyzstan laos lebanon malaysia mongolia myanmar nepal northkorea oman pakistan philippines qatar saudiarabia southkorea syria tajikistan thailand turkey turkmenistan unitedarabemirates uzbekistan vietnam yemen australia newzealand papuanewguinea',
  europe: 'albania austria belarus belgium bosnia bulgaria croatia czechrepublic denmark estonia finland france germany greece hungary iceland ireland italy latvia lithuania moldova montenegro netherlands northmacedonia norway poland portugal romania russia serbia slovakia slovenia spain sweden switzerland ukraine unitedkingdom',
  americas: 'argentina belize brazil canada chile colombia costarica cuba dominicanrepublic ecuador elsalvador guatemala guyana haiti honduras mexico nicaragua panama paraguay peru suriname unitedstates uruguay venezuela',
});
/** is it one of Europe's? (the country question shows less of the world there: camera.js#WIDE) */
const EUROPE = new Set(LANDS.europe.split(' '));
export const inEurope = key => EUROPE.has(key);
const round5 = { places: 5, first: 0, last: FIND_AT - 1, of: 10, states: false }, land = (id, name, code) => Object.freeze({ id, name, count: LANDS[id].split(' ').length, kind: 'land', code, ...round5 });
export const LIST = Object.freeze([
  Object.freeze({ id: 'full', name: 'THE FULL GAME', count: null, kind: 'full', places: 5, first: 0, last: STEPS - 1, of: 20, states: true }),
  Object.freeze({ id: 'world', name: 'THE WHOLE WORLD', count: COUNTRIES.length, kind: 'world', ...round5 }),
  land('africa', 'AFRICA', 'af'), land('asia', 'ASIA + OCEANIA', 'as'), land('europe', 'EUROPE', 'eu'), land('americas', 'THE AMERICAS', 'am'),
  Object.freeze({ id: 'states', name: 'THE 50 STATES', count: 50, kind: 'states', code: 'st', ...round5 }),
]);
export const FULL = LIST[0], choiceOf = id => LIST.find(c => c.id === id) || FULL;
/** what the list says on the right: "44 countries" · "20 questions" · "50 states" */
export const sizeLine = c => (c.count ? `${c.count} ${c.kind === 'states' ? 'states' : 'countries'}` : `${c.of} questions`);

// ---- A CONTINENT: its countries from easy to hard (naming it + its capital together), cut into its OWN five levels
const easy = (a, b) => a.find + a.cap - b.find - b.cap || a.find - b.find || (a.key < b.key ? -1 : 1);
const lands = new Map();
/** THE FIFTY, asked like countries: a state with the three it is mixed up with (state-names.js), its five levels = the ones the five states of the full game are dealt from. Two clash when they touch (a corner is enough), when one is among the other's wrong names, or its capital among the other's cities */
const five0 = () => TIERS.map(t => t.map(s => Object.freeze({ key: s.key, code: s.key, id: s.id, name: s.name, capital: s.capital, cities: s.cities, countries: Object.freeze([s.name, ...WRONG[s.key].map(k => stateBy(k).name)]), find: s.find, cap: s.cap })));
const clashS = (a, b) => a === b || BESIDE[a.key].includes(b.key) || WRONG[a.key].includes(b.key) || WRONG[b.key].includes(a.key) || a.cities.includes(b.capital) || b.cities.includes(a.capital);
const shape = (id, all, levels, hit) => ({ id, code: choiceOf(id).code, all, levels, hits: new Map(all.map(a => [a, new Set(all.filter(b => hit(a, b)))])), by: new Map(all.map(s => [shortOf(s), s])) });
/** { all: its countries, easy to hard, levels: five lists of them, hits: country → those it may not share a round with, by: short code → country } · 'states': the same shape, of states */
export function landOf(id) {
  if (lands.has(id)) return lands.get(id); if (id === 'states') { const levels = five0(), L = shape(id, levels.flat(), levels, clashS); lands.set(id, L); return L; }
  const keys = new Set((LANDS[id] || '').split(' ')), all = COUNTRIES.filter(s => keys.has(s.key)).sort(easy), n = all.length;
  const L = shape(id, all, [0, 1, 2, 3, 4].map(i => all.slice(Math.round(i * n / 5), Math.round((i + 1) * n / 5))), clash); lands.set(id, L); return L;
}
/** a country in a room's memory, short: Natural Earth's code ("tcd"), a state's two letters ("co") */
export const shortOf = s => s.code.toLowerCase();

// ---- WHAT HAS BEEN HAD: { n: how many rounds there were, from: the round this lap began with, at: { short code: the last round it was asked in } }. A LAP is over only when ALL of the continent has been asked — never level
// by level; a round that never got to its end counts for what it did ask
export const EMPTY = Object.freeze({ n: 0, from: 1, at: Object.freeze({}) });
/** the memory as the next round finds it: a lap that is through is a new one from that round on → { n (its number), fresh: the first round of a lap that follows another, had(s), last(s): the round it was asked in, 0 = never } */
function nextRound(L, mem) {
  const m = mem || EMPTY, at = m.at || {}, last = s => Number(at[shortOf(s)]) || 0, n = (Number(m.n) || 0) + 1, from = Number(m.from) || 1, through = L.all.every(s => last(s) >= from);
  return { n, from: through ? n : from, fresh: through, had: s => !through && last(s) >= from, last };
}
/** one more country asked, in round `n` (the lap's start as the deal found it) */
export const landAdd = (mem, id, n, key) => { const m = mem || EMPTY, L = landOf(id), s = L.all.find(x => x.key === key), R = n > m.n ? nextRound(L, m) : m; return s ? { n: Math.max(n, m.n), from: R.from, at: { ...m.at, [shortOf(s)]: n } } : m; };

/** while more than this much of a continent is left (a lap's first round) any order will do: else every room, and every phone, would open Africa with the same five. It costs no lap a round */
const LOOSE = 0.85;
/**
 * FIVE COUNTRIES OF A CONTINENT for a seed, around what was had, asked from easy to hard; no two of them clash.
 *   1  one of each of its own five levels, only ones that were not had; the ones that clash with the most of what is left are tried first (else they are what is left over, all against each other)
 *   2  the levels dropped: as many as fit that were not had — the rest are those asked longest ago, never one of the round before
 * The first round of a new lap keeps away from the last TWO rounds if it can. → { n: the round's number, keys }
 * THE FIFTY STATES always keep their levels, in their order (all fifty in ten rounds: tests/borderline-states.test.mjs). A level that has nothing left that fits — a match was broken off, so the easy ones ran ahead — gives the one asked longest ago
 * instead, never a clash. `must`: a state that has to be in it, and leads (the lab)
 */
export function dealLand(seed, id, mem = EMPTY, must = null) {
  const L = landOf(id), R = nextRound(L, mem), r = rng(`land ${id} ${seed}`), mixed = shuffled(L.all, r), near = (s, k) => R.last(s) > 0 && R.n - R.last(s) <= k;      // (asked in one of the last k rounds)
  const open = (from, k) => { const l = from.filter(s => !R.had(s) && !near(s, k)), left = new Set(l), hits = s => { let c = 0; for (const x of L.hits.get(s)) if (left.has(x)) c++; return c; }; const loose = l.length > L.all.length * LOOSE; return l.map(s => [s, loose ? 0 : hits(s)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); }, fits = (five, s) => five.every(a => !L.hits.get(a).has(s));
  if (id === 'states') {
    const lead = must && L.all.find(s => s.key === must), kept = (k, most) => { const N = open(mixed, k), P = L.levels.map(l => { if (lead && l.includes(lead)) return [[lead, 0]]; const now = N.filter(s => l.includes(s)); return [...now.map(s => [s, 0]), ...mixed.filter(s => l.includes(s) && !now.includes(s) && !near(s, 1)).sort((a, b) => R.last(a) - R.last(b)).map(s => [s, 1])]; });
      const go = (five, m) => { if (five.length === 5) return five; for (const [s, old] of P[five.length]) if (old <= m && fits(five, s)) { const w = go([...five, s], m - old); if (w) return w; } return null; }; for (let m = 0; m <= most; m++) { const w = go([], m); if (w) return w; } return null; };
    const five = (R.fresh && kept(2, 0)) || kept(1, 5); return { n: R.n, keys: (lead ? [lead, ...five.filter(s => s !== lead)] : five).map(s => s.key) };
  }
  const levels = k => { const pool = new Set(open(mixed, k)), P = L.levels.map(l => { const s = new Set(l); return [...pool].filter(x => s.has(x)); }), go = five => { if (five.length === 5) return five; for (const s of P[five.length]) if (fits(five, s)) { const w = go([...five, s]); if (w) return w; } return null; }; return P.every(l => l.length) ? go([]) : null; };
  /** `m` new ones that fit together, then the oldest of the others */
  const some = k => { const N = open(mixed, k), old = mixed.filter(s => !N.includes(s) && !near(s, 1)).sort((a, b) => R.last(a) - R.last(b)), fill = (five, i) => { if (five.length === 5) return five; for (; i < old.length; i++) if (fits(five, old[i])) { const w = fill([...five, old[i]], i + 1); if (w) return w; } return null; };
    const pick = (five, i, m) => { if (five.length === m) return fill(five, 0); for (; i < N.length; i++) if (fits(five, N[i])) { const w = pick([...five, N[i]], i + 1, m); if (w) return w; } return null; };
    for (let m = Math.min(5, N.length); m >= 0; m--) { const w = pick([], 0, m); if (w) return w; } return null; };
  const five = (R.fresh && (levels(2) || some(2))) || levels(1) || some(1); return { n: R.n, keys: [...five].sort(easy).map(s => s.key) };
}

// ---- THE ROOM'S MEMORY (rooms/{CODE}/meta/used/borderline: true or nothing): the round's number stands in the key, "x-af-3-tcd" — a first letter of its own (c, s, l and m are the full game's)
export const roomKey = (id, n, key) => { const L = landOf(id); return `x-${L.code}-${n}-${shortOf(L.all.find(s => s.key === key))}`; };
/** … read back, round by round */
export function roomMemory(used, id) {
  const L = landOf(id), rounds = new Map(); for (const [k, v] of Object.entries(used || {})) { const w = k.split('-'); if (v !== true || w[0] !== 'x' || w[1] !== L.code || !L.by.has(w[3]) || !(Number(w[2]) > 0)) continue; const n = Number(w[2]); if (!rounds.has(n)) rounds.set(n, []); rounds.get(n).push(w[3]); }
  let m = EMPTY; for (const n of [...rounds.keys()].sort((a, b) => a - b)) for (const c of rounds.get(n)) m = landAdd(m, id, n, L.by.get(c).key); return m;
}

// ---- A ROUND'S OWN TIMES (stop.js reads them from a run's `times`; none: its own LONG). A continent's first country has today's, to the millisecond; the next four: out to the whole continent, the lights, the landing, the way in (ms from
// the end of the last reveal: 0–700 out · the lights to 1700 · it stands lit to 2200 · in to 3720 · the clock opens at 4100)
export const LAND_TIMES = Object.freeze({ spin: Object.freeze({ first: LONG.spin.first, hop: 1700, last: 1700 }), look: Object.freeze({ first: LONG.look, hop: 500, last: 500 }), drop: Object.freeze({ first: LONG.drop, hop: 1520, last: 1520 }) });
/** THE FIFTY STATES' (the same for every state: the server's judge knows a step's number, not its state). The next one, from the end of the last reveal: 0–600 out to the whole map, the light jumps from 300 and LANDS at 1200, one move in 2200–3200, the choices at 3600.
 *  The first: the globe flies to America for 2500, the light 2800–3700, in 4700–5700, the choices at 6100. `turn` = the way to the capital, a second and a half (a country's is LONG.turn) */
const all3 = n => Object.freeze({ first: n, hop: n, last: n });
export const STATE_TIMES = Object.freeze({ spin: Object.freeze({ first: 3700, hop: 1200, last: 1200 }), look: all3(1000), drop: all3(1020), turn: all3(1500) });
export const timesOf = c => (c.kind === 'land' ? LAND_TIMES : c.kind === 'states' ? STATE_TIMES : null);
/** the way to country `i` of `n`, until its question's clock opens */
export function wayMs(c, i, n = c.places) { const k = kindOf(i, n), T = timesOf(c); return (T ? T.spin[k] + T.look[k] + T.drop[k] : LONG.spin[k] + LONG.look + LONG.drop) + LONG.ask; }

/** … and from a name's answer to its capital's question */
export const turnMs = c => { const T = timesOf(c); return (T && T.turn ? T.turn.hop : LONG.turn) + LONG.ask; };

/** a country or a state of choice `c` by its key: what a question is made of */
export const cardOf = (c, key) => (c.kind === 'states' ? landOf(c.id).all.find(s => s.key === key) || null : byKey(key));
/** a round for ONE phone: `mem` = { c, s: the keys it has had, x: { continent: its memory } } → { stops, states, n: a continent's round number }. `first`: a country (of the fifty: a state) that has to be in it, and leads (the lab) */
export function dealChoice(seed, c, mem = {}, first = null) {
  if (!c.code) return { stops: dealWorld(seed, c.places, first, mem.c), states: c.states ? dealStates(seed, null, mem.s) : [], n: 0 };
  const D = dealLand(seed, c.id, mem.x && mem.x[c.id], c.kind === 'states' ? first : null), r = rng(`cards ${c.id} ${seed}`); return { stops: D.keys.map(k => stopFor(cardOf(c, k), r)), states: [], n: D.n };
}
