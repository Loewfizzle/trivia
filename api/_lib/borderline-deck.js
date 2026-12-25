// BORDERLINE'S DAILY — THE DECK (docs/borderline.md "THE DAILY"): which five countries + five states a playing day gets, and the order of every question's choices. PURE (node:crypto only, through
// THE PASSWORD's keyed stream): the caller hands in THE DAILY SECRET, so a day can be worked out from neither its date nor this file. Never the lab's rng(): its state is 32 bits.
//   deck = { v, n: games dealt, r: [countries dealt since their group last started over], q: [the last REST games' countries], s: [the last nine games' states], day, set: that day's own }
// ONE COUNTRY OF EACH GROUP, none again before its group is used up; when the rules leave no such five (none touches another, none gives another away), as few early ones as possible, the longest
// ago first. A STATE never within ten games: ten to a group and one of each a game, so each group goes round in one fixed order, made on the first ten games.
import { keyedRng } from './pw-day.js';
import { NAMED } from './borderline-near.js';
import { GROUPS, TIERS, clash, shuffled, stopFor, stateFor } from '../../js/games/borderline/questions.js';

/** a new round never opens with a country of the last REST games · a state rests STATE_REST games */
export const REST = 10, STATE_REST = 10;
export const EMPTY = Object.freeze({ v: 1, n: 0, r: [], q: [], s: [], day: '', set: null });
const named = Object.fromEntries(Object.entries(NAMED).map(([k, v]) => [k, new Set(v.split(' '))]));
/** may `b` come after `a` in one run? (the lab's own rule, and: a's reveal does not write b's name on the map) */
export const follows = (a, b) => !clash(a, b) && !clash(b, a) && !(named[a.key] && named[a.key].has(b.key));

/** five countries, one of each group, easy to hard. A country costs 0 (free), 1 (free, but it was here in the last REST games), or 20 and more (its group is not used up: the longer ago, the less) */
function countries(deck, r, groups) {
  const used = new Set(deck.r), last = new Map(deck.q.map((k, i) => [k, i]));
  const rows = groups.map(g => {
    const open = g.filter(s => !used.has(s.key)), free = open.length ? open : g;
    return shuffled(g, r).map(s => ({ s, c: free.includes(s) ? (last.has(s.key) ? 1 + last.get(s.key) / 100 : 0) : 20 + (last.has(s.key) ? 20 + last.get(s.key) : deck.r.indexOf(s.key) / 100) })).sort((a, b) => a.c - b.c);
  });
  let best = null, most = Infinity;
  const go = (i, five, cost) => {
    if (cost >= most) return; if (i === rows.length) { best = five; most = cost; return; }
    for (const { s, c } of rows[i]) { if (cost + c >= most) break; if (five.every(a => follows(a, s))) go(i + 1, [...five, s], cost + c); if (most === 0) return; }
  };
  go(0, [], 0); return best;
}
/** the next playing day → { deck, set }. The same day asked again gets the same set: what is dealt is dealt */
export function dealDay(deck, day, secret, { groups = GROUPS, tiers = TIERS } = {}) {
  if (!secret) throw new Error('borderline-deck: the daily secret');
  const D = { ...EMPTY, ...(deck || {}) }; for (const k of ['r', 'q', 's']) D[k] = Array.isArray(D[k]) ? D[k] : []; if (D.set && D.day === day) return { deck: D, set: D.set };
  const r = keyedRng(secret, `borderline:${day}`), five = countries(D, r, groups), rest = new Set(D.s);
  const states = tiers.map(t => { const l = shuffled(t, r), free = l.filter(s => !rest.has(s.key)); return free[0] || l.sort((a, b) => D.s.lastIndexOf(a.key) - D.s.lastIndexOf(b.key))[0]; }).sort((a, b) => a.find - b.find || a.find + a.cap - b.find - b.cap);
  const set = { v: 1, w: five.map(s => stopFor(s, r)), s: states.map(s => stateFor(s, r)) };
  let gone = [...D.r];
  five.forEach((s, i) => { const g = new Set(groups[i].map(x => x.key)); if (groups[i].every(x => gone.includes(x.key))) gone = gone.filter(k => !g.has(k)); if (!gone.includes(s.key)) gone.push(s.key); });      // (its group was used up: a new round, and this one is its first)
  return { set, deck: { v: 1, n: D.n + 1, r: gone, q: [...D.q, ...five.map(s => s.key)].slice(-5 * REST), s: [...D.s, ...states.map(s => s.key)].slice(-5 * (STATE_REST - 1)), day, set } };
}
/** the order the states' capitals are asked in (the steps' own: js/games/borderline/stop.js#createRun) */
export const capitalOrder = states => states.map((_, i) => i).sort((a, b) => states[a].cap - states[b].cap || a - b);
