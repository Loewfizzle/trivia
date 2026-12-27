// GLOW WORDS ANY TIME — THE RULES of its own (docs/glow.md "ANY TIME"), PURE: the phone, the host and the server run this same file. The board, a word's
// points and the 80 seconds are the daily's (../glow/rules.js); here are the rounds, the times between them, who stands where, and what counts as a run.
import { RUN_MS, ptsFor } from '../glow/rules.js';
export { RUN_MS };

export const GAME_ID = 'glowany';
/** a match = three boards, one player alone = one */
export const ROUNDS = 3;
export const roundsOf = game => (Object.keys((game && game.participants) || {}).length === 1 ? 1 : ROUNDS);
/** the server opens a board this long before its GO (the 3 · 2 · 1 runs in its last 3 s) */
export const LEAD_MS = 4000;
/** the words of a round may land this long after its 80 s: then the points stand, whoever is missing */
export const CLOSE_MS = 4000;
/** … and the host waits this much longer: what the server took in the last moment has reached him by then */
export const HEAR_MS = 800;
/** the standings are up this long, counted from the moment they show · the host asks for the next board LEAD_MS − 3 s before they are over */
export const STAND_MS = 10_000;
export const ASK_AT_MS = STAND_MS - (LEAD_MS - 3000);
/** any other phone asks once it has waited this long for the board the host should have asked for */
export const OTHERS_ASK_MS = 2000;
/** the server deals the next board no sooner than this after the round before was closed (a phone that asks early never cuts the standings short) */
export const DEAL_AFTER_MS = 7500;
/** no board at all for this long: the match ends with the rounds it has (none: back to the room) */
export const NO_BOARD_MS = 45_000;
/** a run needs this many good words to be paid (alone: "too short to count"; in a match: over all its rounds) */
export const WORTH = 3;

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
export const endAt = board => num(board && board.go) + RUN_MS;
export const closeAt = board => endAt(board) + CLOSE_MS;
/** the server closed the round itself (everyone here is judged) → when, else 0 · `words` = rooms/{CODE}/gw/{match} */
export const closedBy = (words, r) => num(words && words.x && words.x[r]);
/** are a round's points final? — for the host's phone (HEAR_MS on top) */
export const isClosed = (board, words, r, now) => !!board && (closedBy(words, r) > 0 || now >= closeAt(board) + HEAR_MS);

/** one player's round as the server judged it, or null (nothing sent, or sent after the round was closed: `lt`) */
export function roundOf(words, uid, r) {
  const v = words && words[uid] && words[uid].r && words[uid].r[r];
  return v && typeof v === 'object' && !v.lt ? { p: num(v.p), n: num(v.n), lg: num(v.lg) } : null;
}
/** the words of a judged round (counted or late) → ['PLANTER', …] in the order they were found */
export const wordsOf = (words, uid, r) => { const v = words && words[uid] && words[uid].r && words[uid].r[r]; return v && typeof v.w === 'string' && v.w ? v.w.split(' ') : []; };

/** THE PLACES: more points, then more words, then the longer longest word, then a shared place → [{ uid, rank, p, n, lg }] best first */
export function ranked(rows) {
  const by = (a, b) => b.p - a.p || b.n - a.n || b.lg - a.lg, all = rows.slice().sort((a, b) => by(a, b) || (a.uid < b.uid ? -1 : 1));
  return all.map(x => ({ ...x, rank: 1 + all.filter(y => by(y, x) < 0).length }));
}
/** a player's rounds added up (`rounds` = how many are told: all of them without it) */
export function totalOf(res, uid, rounds = ROUNDS) {
  const out = { uid, p: 0, n: 0, lg: 0 };
  for (let r = 0; r < rounds; r++) { const v = res && res[r] && res[r][uid]; if (v) { out.p += num(v.p); out.n += num(v.n); out.lg = Math.max(out.lg, num(v.lg)); } }
  return out;
}
/** THE STANDINGS after `rounds` rounds */
export const standingsAfter = (game, rounds) => ranked(Object.keys((game && game.participants) || {}).map(u => totalOf(game.res, u, rounds)));

// ---- WHO: the squares' letters (live.js)
const letters = name => { const l = Array.from(String(name || '').toLocaleUpperCase('en')).filter(c => /[\p{L}\p{N}]/u.test(c)); return l.length ? l : ['?']; };
/** two letters each, the same for the whole match (BORDERLINE's rule): the first two · two that begin alike: the first and the first one that differs · the same name twice: A1, A2. people = [{ uid, name }] → { uid: 'MA' } */
export function shorts(people) {
  const L = people.map(p => letters(p.name)), code = L.map(l => l.slice(0, 2).join('')), out = {}, first = code.slice();
  L.forEach((l, i) => { const others = first.map((_, j) => j).filter(j => j !== i && first[j] === first[i]); if (!others.length) return; const n = l.findIndex((c, x) => x > 0 && others.every(j => L[j][x] !== c)); if (n > 0) code[i] = l[0] + l[n]; });
  const taken = new Set(code.filter((c, i) => code.indexOf(c) === code.lastIndexOf(c)));
  code.forEach((c, i) => { if (taken.has(c)) { out[people[i].uid] = c; return; } let n = 1; while (taken.has(L[i][0] + n)) n++; const w = L[i][0] + n; taken.add(w); out[people[i].uid] = w; });
  return out;
}

/** THE BEST WORD of a round: the most points, then the longest, then the alphabet → { w, p, by: [uid, …] } | null. A word two players found is both of theirs */
export function bestWord(words, uids, r) {
  let best = '';
  for (const u of uids) if (roundOf(words, u, r)) for (const w of wordsOf(words, u, r)) if (!best || w.length > best.length || (w.length === best.length && w < best)) best = w;
  return best ? { w: best, p: ptsFor(best.length), by: uids.filter(u => roundOf(words, u, r) && wordsOf(words, u, r).includes(best)) } : null;
}
/** the names under it: "ANNA" · "ANNA AND 2 MORE" (never "+2": that reads as points) */
export const byLine = (by, nameOf) => (by && by.length ? `${nameOf(by[0])}${by.length > 1 ? ` AND ${by.length - 1} MORE` : ''}` : '');
/** NEXT ROUND IN n: the whole seconds until the next 3 · 2 · 1: the length of the standings, and once the next board is there its own GO minus 3 s. It never counts up (`was` = what it said last) */
export const nextIn = ({ now, at, go = 0, was = Infinity }) => Math.max(0, Math.min(was, Math.ceil(((num(go) > 0 ? num(go) - 3000 : num(at) + STAND_MS) - now) / 1000)));
export const nextLine = n => (n > 0 ? `NEXT ROUND IN ${n}` : 'GET READY');

/** the end of a match, one row a player: { p, n, lg } (the shape the report and the podium read) */
export const resultsOf = game => Object.fromEntries(Object.keys((game && game.participants) || {}).map(u => { const { p, n, lg } = totalOf(game.res, u); return [u, { p, n, lg }]; }));
/** … → the places, for the night's points, the podium and the server's report */
export const gameStandings = game => ranked(Object.keys((game && game.participants) || {}).map(u => { const r = ((game.results || {})[u]) || {}; return { uid: u, p: num(r.p), n: num(r.n), lg: num(r.lg) }; })).map(r => ({ uid: r.uid, rank: r.rank, score: r.p }));
/** is it a run? (three good words) */
export const gwPlayed = r => !!r && !r.bad && num(r.n) >= WORTH;

/** THE PRIVATE BEST (one player alone): the points, then the words → is `a` better than `b`? */
export const beats = (a, b) => !b || a.p > b.p || (a.p === b.p && a.n > b.n);
