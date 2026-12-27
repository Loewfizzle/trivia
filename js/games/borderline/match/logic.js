// BORDERLINE — A MATCH, ITS RULES (docs/borderline.md "A MATCH"): PURE. Two to eight players, the same twenty questions at the same moment: the sixteen steps + their clocks are stop.js's, read from there. Here: what is
// dealt (around what this room has had), which look, when each step opens, what an answer is worth, who is first, what the squares say.
// WHAT IS PLAYED (choices.js) = `settings.what`, the host's: the full game's sixteen steps, or five countries = the first ten of them, `keys.s` empty (THE 50 STATES: the same ten, and `keys.c` holds five states: "CO TX …").
// THE SHARED STATE (rooms/{CODE}/game) = { phase: 'ready' (the maps come) | 'play' | 'last' (the last answer is told) | 'final', seed, look, keys: { c, s } (five + five, a word each), round (a continent's, the fifty states': its number in this room), names, k: the step that is on (`ck` = the same
//   as a word: the rules'), at: when its question opens, ends: when its clock is out, ta: when the answer of the step before it is told, tl: for how long (missing: `tellMs`), gone: { uid: true } who was not here when the last question closed, allIn: when the last player who was here had answered (the last chance to change runs from there), ca: when this step was closed, last: who is the last one on the map,
//   res: { step: { uid: { a: what was picked (a number, −1 nothing · the five states as one word), t: the answering time, r: right or not (the five states: "10110") } } },
//   tms: { step: [when it opened, when its clock was out] } (api/_lib/borderline-match.js grades by them) } — every time is the server's. No right answer is in it.
import { LONG, EACH, FIND_AT, STEPS, limitOf } from '../stop.js';
import { GROUPS, TIERS, dealWorld, dealStates, stopFor, stateFor, byKey, rng, remember } from '../questions.js';
import { stateBy } from '../states.js';
import { ORDER } from '../look.js';
import { FULL, choiceOf, wayMs, turnMs, cardOf, dealLand, roomKey, roomMemory } from '../choices.js';

export { FIND_AT, STEPS, limitOf };
export const GAME_ID = 'borderline', STOPS = 5;
/** THE MATCH's OWN TIMES (ms): the most question 1 waits for everybody's maps · picks are taken this long after zero · from "all in" to the answer, never less · an answer is told this long after it was sent out (it has to
 *  reach every phone first) · the last one on the map gets this much, with two players TWO_GETS (Dec 27: 25 s; LAST_OF_TWO, 15, is what the server's judge and pages opened before then still read: what is longer passes it too) · how long the end's globe rises before the podium stands */
export const READY_MAX = 6000, GRACE = 1000, BEAT = 700, LEAD = 350, LAST_ONE = 10000, LAST_OF_TWO = 15000, TWO_GETS = 25000, RISE = 1100, AWAY_MS = 5000;
/** THE LAST CHANCE (Dec 26): everybody who is here has answered: a pick may still be moved for this long (a country, a capital; the five states' LOCK IN is final) · then the answer comes this long after the close (when the clock ran out: BEAT) */
export const CHANCE = 1500, BEAT_ALL = 350;
/** by when the shared state must have changed (the server's clock), a healthy host given; null: it waits for people (the podium) */
export const dueOf = game => (game.phase === 'ready' ? Number(game.phaseStartAt) + READY_MAX : game.phase === 'last' ? Number(game.fa) : game.phase !== 'play' ? null : game.unseal && String(game.unseal.bl) === String(game.k) ? Number(game.ca) + 500 : game.allIn ? closeOf(game) : Number(game.ends) + GRACE);
/** when a question closes that everybody has answered: the last chance is over, or its clock is out; nobody's time without an `allIn` */
export const closeOf = game => (game.allIn ? Math.min(Number(game.allIn) + CHANCE, Number(game.ends)) : Number(game.ends));

/** what this match is: THE FULL GAME unless the host picked another (its first and last step, how many questions, whether there are states) */
export const choiceIn = game => choiceOf(game && game.settings && game.settings.what), lastStep = game => choiceIn(game).last, questionsOf = game => choiceIn(game).of;

// ---- WHEN: how long a step's answer is told (the longest there is, for everyone), how long the way to a question takes
export const tellMs = k => (k === FIND_AT ? STOPS * EACH.miss + EACH.beat : LONG.wrong);
export function arriveMs(k, C = FULL) {
  if (k < FIND_AT) return k & 1 ? turnMs(C) : wayMs(C, k >> 1);
  if (k === FIND_AT) return LONG.fly + LONG.fask; return (k === FIND_AT + 1 ? LONG.gold + LONG.hop.first : LONG.hop.then) + LONG.ask;
}
/** FASTER WHEN ALL WERE RIGHT: how long step k is told once its answers are known (`res` = { uid: its line }, `here` = who is still here: only they count). A country or a capital that nobody missed takes the time a right one takes in solo; the five states always theirs */
export const tellFor = (k, res, here) => (k !== FIND_AT && here.length && here.every(u => res[u] && res[u].r) ? (k < FIND_AT && !(k & 1) ? LONG.named : LONG.right) : tellMs(k));
/** the step after k, its answer told at `ta` for `tl` → when its question opens */
export const openAfter = (k, ta, C = FULL, tl = tellMs(k)) => ta + tl + arriveMs(k + 1, C);

// ---- WHAT: the ten, around what this room has had; everything else follows from their names and the seed
const list = w => String(w || '').split(' ').filter(Boolean);
/** the room's memory (rooms/{CODE}/meta/used/borderline: true or nothing) → { c, s: Sets of keys, first: the first match's look, n: how many matches there were } */
export function nightOf(used) {
  const o = { c: new Set(), s: new Set(), first: null, n: 0 }; for (const [k, v] of Object.entries(used || {})) { if (v !== true) continue; const w = k.slice(2); if (k[0] === 'c') o.c.add(w); else if (k[0] === 's') o.s.add(w); else if (k[0] === 'l') o.first = ORDER.includes(w) ? w : o.first; else if (k[0] === 'm') o.n++; } return o;
}
/** a match's cards: the keys (ten, or five countries), its look, and which of the ten end their group's round (`laps`: that group starts over with it); a continent, the fifty states: their round in this room instead */
export function dealMatch(seed, used, C = FULL) {
  const N = nightOf(used), land = C.code ? dealLand(seed, C.id, roomMemory(used, C.id)) : null, c = land ? land.keys : dealWorld(seed, STOPS, null, N.c).map(s => s.key), s = C.states ? dealStates(seed, null, N.s).map(q => q.key) : [], first = N.first || ORDER[Math.floor(rng(`look ${seed}`)() * ORDER.length)];
  const lap = (had, key, groups) => (remember(had, key, groups).size <= had.size && !had.has(key) ? 1 : 0);
  return { keys: { c: c.join(' '), s: s.join(' ') }, look: ORDER[(ORDER.indexOf(first) + N.n) % ORDER.length], first, laps: land ? '' : [...c.map(k => lap(N.c, k, GROUPS)), ...s.map(k => lap(N.s, k, TIERS))].join(''), round: land ? land.n : 0 };
}
/** … written into the room as each one comes up (step k: a country; the five states together) → { 'c-chad': true, … }; a group that has been through is forgotten but for this one */
export function marksAt(game, k) {
  const C = choiceIn(game); if (C.code) return k & 1 ? {} : { [roomKey(C.id, game.round, list(game.keys.c)[k >> 1])]: true };
  const out = {}, one = (kind, key, i, groups) => { if (String(game.laps || '')[i] === '1') for (const q of groups.find(g => g.some(x => x.key === key)) || []) out[`${kind}-${q.key}`] = null; out[`${kind}-${key}`] = true; };
  if (k < FIND_AT && !(k & 1)) one('c', list(game.keys.c)[k >> 1], k >> 1, GROUPS); else if (k === FIND_AT) list(game.keys.s).forEach((key, i) => one('s', key, STOPS + i, TIERS)); return out;
}
let deck = null, deckOf_ = '';
/** the questions of a match, the same on every phone: { stops, states, order (whose capital is asked when) } */
export function deckOf(game) {
  const id = `${game.seed} ${game.keys.c} ${game.keys.s}`; if (id === deckOf_) return deck; const r = rng(`cards ${id}`), C = choiceIn(game), stops = list(game.keys.c).map(k => stopFor(cardOf(C, k), r)), states = list(game.keys.s).map(k => stateFor(stateBy(k), r));
  deckOf_ = id; return deck = { stops, states, order: states.map((_, i) => i).sort((a, b) => states[a].cap - states[b].cap || a - b) };
}
export const askAt = (D, k) => (k === FIND_AT ? null : k < FIND_AT ? D.stops[k >> 1].asks[k & 1] : D.states[D.order[k - FIND_AT - 1]].ask);

// ---- HOW MUCH: an envelope (what a phone sealed: { a, at: the server's own stamp }) against the question
/** the five states as one word and back: "OH,,TX,RI," */
export const packPut = put => Array.from({ length: STOPS }, (_, i) => (put && put[i]) || '').join(','), unpackPut = w => { const l = String(w || '').split(','); return Array.from({ length: STOPS }, (_, i) => l[i] || null); };
export function grade(game, k, e) {
  const D = deckOf(game), all = limitOf(k), ran = Math.min(all, Number(game.ends) - Number(game.at)), at = Number(e && e.at), here = !!e && Number.isFinite(at) && at <= Number(game.ends) + GRACE + 1000, t = here ? Math.round(Math.max(0, Math.min(ran, at - Number(game.at)))) : all;
  if (k === FIND_AT) { const put = unpackPut(here ? e.a : ''); return { a: packPut(put), t: put.some(Boolean) ? t : all, r: D.states.map((s, i) => (put[i] === s.key ? 1 : 0)).join('') }; }
  const q = askAt(D, k), i = here && Number.isInteger(e.a) && e.a >= 0 && e.a < q.choices.length ? e.a : -1; return { a: i, t: i < 0 ? all : t, r: i === q.right ? 1 : 0 };
}
const rightIn = v => (typeof v === 'string' ? [...v].filter(c => c === '1').length : v ? 1 : 0);
/** how much one step gave a player (the five states: 0 … 5) */
export const wonAt = (game, k, uid) => { const v = game.res && game.res[k] && game.res[k][uid]; return v ? rightIn(v.r) : 0; };
/** everybody's score so far: { uid: { right (0 … 20, or 10), ms } } — a step nobody has an answer of (left, away) = its whole clock */
export function scores(game) {
  const out = {}, res = game.res || {}; for (const uid of Object.keys(game.participants || {})) { let right = 0, ms = 0; for (let k = 0; k <= lastStep(game); k++) { if (!res[k]) continue; const v = res[k][uid]; right += v ? rightIn(v.r) : 0; ms += v ? Number(v.t) || 0 : limitOf(k); } out[uid] = { right, ms }; } return out;
}
/** THE PLACES: the most right answers, then the smaller answering time; still equal: a shared place (1, 1, 3) → [{ uid, rank, right, ms, tie: did the time decide its place }] */
export function ranking(game) {
  const l = Object.entries(scores(game)).map(([uid, s]) => ({ uid, ...s })).sort((a, b) => b.right - a.right || a.ms - b.ms || (a.uid < b.uid ? -1 : 1));
  l.forEach((p, i) => { const q = l[i - 1]; p.rank = q && q.right === p.right && q.ms === p.ms ? q.rank : i + 1; p.tie = l.some(o => o !== p && o.right === p.right && o.ms !== p.ms); }); return l;
}
export const finalRanks = game => ranking(game).map(({ uid, rank }) => ({ uid, rank }));

// ---- WHO: the squares
const letters = name => { const l = Array.from(String(name || '').toLocaleUpperCase('en')).filter(c => /[\p{L}\p{N}]/u.test(c)); return l.length ? l : ['?']; };
/** two letters each, the same for the whole match: the first two · two that begin alike: the first and the first one that differs (MIA = MA, MIKE = MK) · the same name twice: A1, A2. `people` = [{ uid, name }] in their order → { uid: 'MA' } */
export function shorts(people) {
  const L = people.map(p => letters(p.name)), code = L.map(l => l.slice(0, 2).join('')), out = {};
  const alike = i => L.map((_, j) => j).filter(j => j !== i && L[j].slice(0, 2).join('') === L[i].slice(0, 2).join(''));
  L.forEach((l, i) => { const others = alike(i); if (!others.length) return; const n = l.findIndex((c, x) => x > 0 && others.every(j => L[j][x] !== c)); if (n > 0) code[i] = l[0] + l[n]; });
  const taken = new Set(code.filter((c, i) => code.indexOf(c) === code.lastIndexOf(c)));      // (still two of a kind: numbered, in their order, past a name that is taken)
  code.forEach((c, i) => { if (taken.has(c)) { out[people[i].uid] = c; return; } let n = 1; while (taken.has(L[i][0] + n)) n++; const w = L[i][0] + n; taken.add(w); out[people[i].uid] = w; }); return out;
}
/** the players in the order they stand in: by their name, then their id (every phone the same; one's own is put first by the page) */
export const orderOf = game => Object.keys(game.participants || {}).sort((a, b) => { const x = String((game.names || {})[a] || ''), y = String((game.names || {})[b] || ''); return x < y ? -1 : x > y ? 1 : a < b ? -1 : 1; });
