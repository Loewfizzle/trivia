// GLOW WORDS ANY TIME — THE SERVER HALF (docs/glow.md "ANY TIME"). PURE: it never imports fb.js (THE UNIT JOB INSTALLS NOTHING); the database half is
// api/report.js#gwStart + #gwEnd. The boards are the daily's own kind (glow.js#buildDay: clean, 60 words or more, one of six letters) but never a day's:
// they come from HMAC(KEY_PEPPER, room | match | n), so nothing secret is stored and a board that is not open yet stands nowhere. Two nodes under the room,
// named by no database rule: no phone can write them, the host neither.
//   gwb/{match}/{r} = { grid, salt, fp (the findable words as salted fingerprints, joined), go }   + p: { uid: 1 } = who plays
//   gw/{match}/{uid} = { go, r: { [r]: { p, n, lg, w: 'ORBIT PLANTER …', at, lt? (after the round was closed), hh?, ms? } } }   + x: { [r]: closed at }
import { createHmac, timingSafeEqual } from 'node:crypto';
import { buildDay, solve } from './glow.js';
import { judgeWords, holdOf, WORDS_MAX } from './glow-run.js';
import { isEasy } from './glow-easy.js';
import { normalizePresence } from '../../js/core/room-logic.js';
import { CHUNK_MAX, CHUNK_RE, RUN_MS, fingerprint } from '../../js/games/glow/rules.js';
import { CLOSE_MS, DEAL_AFTER_MS, GAME_ID, LEAD_MS, ROUNDS, closedBy, closeAt, endAt, gameStandings, roundOf, WORTH } from '../../js/games/glowany/logic.js';

/** the matches a room keeps: the one being played + the ones whose report may still be on its way */
export const KEEP = 4;
/** at most this many missed words on the end screen, each this long or longer */
export const MISSED = Object.freeze({ most: 3, len: 5 });

const mac = (secret, text) => createHmac('sha256', String(secret)).update(text).digest('hex');
/** `go` = the GO of the match's first round, on the SERVER's clock: a room, a match id and a number are all the host's own to choose, and a board he had seen under them once would come again */
/** THE BOARDS of a match, from the fewest possible points to the most (one player: one board) → [{ grid, salt, pp }] */
export function boardsOf(secret, { code, m, go, rounds = ROUNDS }) {
  if (!(Number(go) > 0)) throw new Error('boardsOf: the first GO');
  const all = [];
  for (let n = 0; n < rounds; n++) {
    const seed = mac(secret, `glowany-board:${code}|${m}|${go}|${n}`), D = buildDay(`any-${seed}`);
    all.push({ grid: D.g, salt: mac(secret, `glowany-salt:${code}|${m}|${go}|${n}`).slice(0, 12), pp: D.pp });
  }
  return all.sort((a, b) => a.pp - b.pp);
}
export const fingerprintsOf = ({ grid, salt }) => [...solve(grid).keys()].map(w => fingerprint(salt, w)).sort().join('');

const goOf = all => Math.max(0, ...Object.values(all || {}).map(b => Number(b && b.go) || 0));
/** `gwb` or `gw` with only the newest matches left (`now0`: the one that has just been opened) */
function pruned(tree, m, when) { const keys = Object.keys(tree).filter(k => k !== m).sort((a, b) => when(tree[b]) - when(tree[a])).slice(KEEP - 1); for (const k of keys) delete tree[k]; return tree; }

/**
 * A BOARD (PURE): `cur` = rooms/{CODE}/gwb → { next (undefined: nothing to write), node, again } | { no: why, wait? (ms) }. Once: the first asking stands, whoever asked.
 * Never before the round before is closed and its standings have been up (`words` = rooms/{CODE}/gw/{match})
 */
export function dealStep(cur, { m, r, uids, board, words, now }) {
  const M = (cur && cur[m]) || {};
  if (M.p && Object.keys(M.p).sort().join() !== uids.slice().sort().join()) return { no: 'no_match' };   // (a match id used before, by others)
  if (M[r]) return { next: undefined, node: M[r], again: true };
  if (r > 0) {
    if (!M[r - 1]) return { no: 'no_round' };
    const from = (closedBy(words, r - 1) || closeAt(M[r - 1])) + DEAL_AFTER_MS;
    if (now < from) return { no: 'too_soon', wait: from - now };
  }
  const node = { ...board, go: now + LEAD_MS };
  return { next: pruned({ ...(cur || {}), [m]: { ...M, [r]: node, ...(M.p ? {} : { p: Object.fromEntries(uids.map(u => [u, 1])) }) } }, m, goOf), node, again: false };
}

/** what a phone sent at the end of a round → the words in order, cut into the daily's chunks | null (not one) · `l` = "WORD.PATH.T,…" ('' = none found) */
export function listOf(l) {
  if (l === '') return [];
  if (typeof l !== 'string' || l.length > WORDS_MAX * 40) return null;
  const all = l.split(','); if (all.length > WORDS_MAX) return null;
  const out = []; for (let i = 0; i < all.length; i += CHUNK_MAX) out.push(all.slice(i, i + CHUNK_MAX).join(','));
  return out.every(s => CHUNK_RE.test(s)) ? out : null;
}
/** THE JUDGE, one round: the daily's own (glow-run.js) with no end of its window (`z: null`: words that come late with the signal are judged like the others; WHEN a word was
 *  found is in the word) → { p, n, lg, w, hh? } */
export function judgeRound({ grid, go, chunks, now }) {
  const node = { c: Object.fromEntries(chunks.map((s, k) => [k, { s, at: now }])) }, { ok } = judgeWords({ grid, go, z: null, node });
  return { p: ok.reduce((a, x) => a + x.p, 0), n: ok.length, lg: ok.reduce((a, x) => Math.max(a, x.w.length), 0), w: ok.map(x => x.w).join(' '), ...(holdOf(ok).hh ? { hh: 1 } : {}) };
}
/** the longest everyday words a player did not find (alone, on the end screen) → ['PLANTER', …] */
export function missedOf(grid, found, most = MISSED.most) {
  const have = new Set(found); return [...solve(grid).keys()].filter(w => w.length >= MISSED.len && !have.has(w) && isEasy(w)).sort((a, b) => b.length - a.length || (a < b ? -1 : 1)).slice(0, most);
}

/**
 * THE END OF A ROUND (PURE): `cur` = rooms/{CODE}/gw/{match} → { next (undefined: nothing to write), row, again }. The first list stands. `here` = the players the round still
 * waits for (`go0`: the match's own GO, the same on every node: report.js pays by it): once every one of them is judged the round is CLOSED (`x`), and what comes later is kept (it shows he played) but is not in the match any more (`lt`)
 */
export function endStep(cur, { uid, r, row, board, go0 = 0, here, now, solo = false }) {
  const T = cur || {}, mine = T[uid] || {}, have = mine.r && mine.r[r];
  if (have) return { next: undefined, row: have, again: true };
  const late = !solo && (closedBy(T, r) > 0 || now > closeAt(board)), mark = { ...row, at: now, ...(late ? { lt: 1 } : {}) };
  const next = { ...T, [uid]: { go: go0, ...mine, r: { ...(mine.r || {}), [r]: mark } } };
  if (!closedBy(T, r) && !late && here.every(u => next[u] && next[u].r && next[u].r[r])) next.x = { ...(T.x || {}), [r]: now };
  return { next, row: mark, again: false };
}

const bad = why => ({ p: 0, n: 0, lg: 0, bad: String(why).slice(0, 24) });
/** THE SERVER'S OWN RESULT, one player alone → { game, v } (`v.wait`: his words are still on their way: the room's end can be reported before the phone that was locked has sent them) */
export function glowanySolo({ matchId, uid, node }) {
  const j = node && node.r && node.r[0], v = !j || !(Number(node.go) > 0) ? { ok: false, why: 'no words', wait: true } : { ok: true };
  const row = v.ok ? { p: j.p, n: j.n, lg: j.lg, ...(j.hh ? { hh: 1 } : {}) } : bad(v.why);
  return { game: { id: GAME_ID, matchId, phase: 'final', mode: 'solo', sv: 1, participants: { [uid]: true }, settings: {}, results: { [uid]: row } }, v };
}
/** … and a match: every player's rounds that were judged in time, added up. `played` = who is paid (WORTH good words, late ones too), `gave` = who counts as a player of it (one good word) */
export function glowanyMatch({ matchId, uids, nodes }) {
  const T = nodes || {}, go = Math.min(...uids.map(u => Number(T[u] && T[u].go) || Infinity));
  if (!Number.isFinite(go)) return { game: null, why: 'no words' };
  const results = {}, played = [], gave = [];
  for (const u of uids) {
    const o = { p: 0, n: 0, lg: 0 }; let all = 0;
    for (let r = 0; r < ROUNDS; r++) { const v = roundOf(T, u, r), any = T[u] && T[u].r && T[u].r[r]; all += Number(any && any.n) || 0; if (v) { o.p += v.p; o.n += v.n; o.lg = Math.max(o.lg, v.lg); } }
    results[u] = o; if (all >= 1) gave.push(u); if (all >= WORTH) played.push(u);
  }
  return { game: { id: GAME_ID, matchId, phase: 'final', mode: 'match', sv: 1, participants: Object.fromEntries(uids.map(u => [u, true])), settings: {}, results, playAt: go }, played, gave };
}
export { gameStandings };

/** THE TICKET (one player alone): the board's GO, signed, for a run whose room is gone when the signal comes back. The label keeps it apart from every other use of the secret */
export const ticketOf = (secret, { code, m, uid, go }) => mac(secret, `glowany-go:${code}|${m}|${uid}|${go}`).slice(0, 40);
export function ticketOk(secret, tk, what) { const a = Buffer.from(ticketOf(secret, what)), b = Buffer.from(String(tk || '')); return a.length === b.length && timingSafeEqual(a, b); }
/** whom a round waits for before it closes ahead of its 4 s: everybody with a seat but who has been gone for longer than AWAY_MS (a phone that is just changing its line, or loading the page again, has its 4 s) */
export const AWAY_MS = 12_000;
export const waitedFor = ({ uids, uid, players, pres, now }) => { const P = normalizePresence(pres); return uids.filter(u => u === uid || (players && players[u] && P[u] && (P[u].online || now - P[u].lastSeen < AWAY_MS))); };
/** may a round be handed in? → 0, or how long it still runs (ms) */
export const tooEarly = (board, now) => Math.max(0, endAt(board) - now);
export { ROUNDS, RUN_MS, CLOSE_MS, LEAD_MS };
