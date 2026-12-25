// THE PRIVATE TEST (BOT BLITZ P4D — docs/botblitz.md "THE PRIVATE TEST"), the PURE half: a hidden game is played by the owner + by the friends he sends one link to, nobody else.
// gtest/{game} = { s: the link's secret (gone = no link), k: the link's number, n: how many it let in, at, in: { pid: { at, k } } } — written by the server alone, SECRET for the backup.
// A tester is a tester of ONE game: no role, no admin, no radio, no other hidden game. When the game goes live none of this is needed any more.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/** the games that may have a test link at all */
export const TEST_GAMES = Object.freeze(['botblitz']);
/** one link lets in so many players at most */
export const LINK_MAX = 8;
/** wrong tries: per device + per address (the roomJoin pattern: the address holds, a fresh device is free) */
export const TRIES = Object.freeze({ uid: { max: 10, windowMs: 10 * 60_000 }, addr: { max: 40, windowMs: 60 * 60_000 } });
/** 192 random bits, 32 letters */
export const newSecret = () => randomBytes(24).toString('base64url');
const SECRET = /^[A-Za-z0-9_-]{32}$/;
/** the same time for every wrong one */
export function sameSecret(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !SECRET.test(a) || !SECRET.test(b)) return false;   // (never String(x) of what a phone sent: one that throws inside a transaction hangs the server for everybody)
  const h = x => createHash('sha256').update(x).digest(); return timingSafeEqual(h(a), h(b));
}
export const isIn = (cur, pid) => !!(pid && cur && cur.in && Object.prototype.hasOwnProperty.call(cur.in, pid) && cur.in[pid]);
/** MAKE LINK: a new secret, the old one is dead; who is in stays in */
export const makeStep = (cur, { secret, now }) => ({ ...(cur || {}), s: secret, k: (Number(cur && cur.k) || 0) + 1, n: 0, at: now });
/** TURN OFF: the link + every tester at once (the link's number goes on counting) */
export const offStep = (cur, { now }) => ({ k: Number(cur && cur.k) || 0, at: now });
/** REMOVE: one friend, and the link with him (he still has it: he would come back as a new player) */
export function removeStep(cur, { pid, now }) { if (!cur) return cur; const { s, in: all, ...rest } = cur, left = { ...(all || {}) }; void s; delete left[pid]; return { ...rest, ...(Object.keys(left).length ? { in: left } : {}), at: now }; }
/** does this link open the door just now? (off, wrong, old and full are one answer) */
export const opens = (cur, s) => !!cur && sameSecret(s, cur.s) && (Number(cur.n) || 0) < LINK_MAX;
/** JOIN: { ok, next } — `next` undefined = nothing to write (he is in already) */
export function joinStep(cur, { s, pid, now }) {
  if (isIn(cur, pid)) return { ok: true, next: undefined };
  if (!opens(cur, s)) return { ok: false, next: undefined };
  return { ok: true, next: { ...cur, n: (Number(cur.n) || 0) + 1, in: { ...(cur.in || {}), [pid]: { at: now, k: cur.k || 1 } } } };
}
