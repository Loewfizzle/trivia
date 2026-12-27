// GLOW WORDS ANY TIME — WHAT THE PHONE KEEPS (docs/glow.md "ANY TIME"): the round that is on (a reload or a locked phone goes on in it, its clock still running) and the account's
// best as the server last told it (the pop-up's small line). Never /api/daily, never the daily's own keys (gl:…) but one, read alone: how often this phone has seen the rules.
import { unpackChunk } from '../glow/rules.js';
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const ROUND = 'gwa:r:', mem = new Map();
/** a round: { w: [packed words], go, sent? } · alone also the board + its ticket: { grid, salt, fp, tk, end? } */
export const loadRound = (key, r) => mem.get(`${key}:${r}`) || ls.get(`${ROUND}${key}:${r}`);
export function saveRound(key, r, v) { mem.set(`${key}:${r}`, v); ls.set(`${ROUND}${key}:${r}`, v); }
/** the rounds of older matches go */
export function sweepRounds(key) { try { for (const k of Object.keys(localStorage)) if (k.startsWith(ROUND) && !k.startsWith(`${ROUND}${key}:`)) localStorage.removeItem(k); } catch { /* fine */ } }
/** packed words → Map(word → its path): what the screen shows as found */
export const foundOf = list => new Map((list || []).flatMap(s => unpackChunk(s) || []).map(x => [x.w, x.path]));

const BEST = pid => `gwa:best:${pid || ''}`;
export const bestOf = pid => { const b = pid ? ls.get(BEST(pid)) : null; return b && Number(b.p) > 0 ? b : null; };
export const keepBest = (pid, b) => { if (pid && b) ls.set(BEST(pid), { p: Number(b.p) || 0, n: Number(b.n) || 0 }); };
const some = (n, one) => `${n} ${n === 1 ? one : `${one}S`}`;
export const pointsLine = n => some(n, 'POINT'), wordsLine = n => some(n, 'WORD');
/** the pop-up's small line: "80 SECONDS" · "BEST 47 POINTS · 21 WORDS" */
export const subLine = b => (b ? `BEST ${pointsLine(b.p)} · ${wordsLine(b.n)}` : '');

/** THE RULES CARD opens by itself until this phone has seen it three times, the daily's visits counted (never in a match) */
const SEEN = 'gwa:visits', DAILY_SEEN = 'gl:visits';
const num = k => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } };
export const visits = () => num(SEEN) + num(DAILY_SEEN);
export function addVisit() { try { localStorage.setItem(SEEN, String(num(SEEN) + 1)); } catch { /* private mode: every visit shows it */ } }
