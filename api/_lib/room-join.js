// THE LOCKDOWN PASS — A2 THE REAL CLOSE (THE SERVER REVIEW Dec 12: "798 words → every live room found, read, sat in, host taken"):
// a room is read ONLY by its seats. A phone that is not seated asks HERE (/api/profile { action: 'roomJoin', code } — no new function: the
// count stays 8): the server checks the word, and only when a room is behind it and this uid may sit down writes the GRANT
// rooms/{CODE}/grant/{uid} = now (server-only — the rules read it: the room's .read + a NEW seat's .write). No profile needed (a guest joins).
// THE ATTEMPT BUDGET (the word check): a MISS (no room behind the word) costs from two windows — the caller's ADDRESS (peppered hash, never the
// raw address) and its uid (a fresh anonymous uid is free — B9 — so the address is the one that holds): 798 words then take HOURS, not 0.2 s.
// Every call (hit or miss) also counts in a looser per-uid window. The answer tells the join screen what it used to read itself:
//   { ok: true, status, locked, seated, n }                 → the phone sits down as before (players/{uid}), then reads the room
//   { ok: false, code: 'no_room' | 'locked' | 'kicked' | 'full' | 'slow_down' (+ retryAfter) }
// A room that is IDLE (an hour with no game) is a 'no_room' (the hourly sweep removes it). Writes nothing else.
import { ref, val, fb } from './fb.js';
import { take } from './limit.js';
import { addrHash } from './seen-pure.js';

export { JOIN_LIMITS, joinVerdict } from './room-join-pure.js';
import { JOIN_LIMITS, joinVerdict } from './room-join-pure.js';
import { roomIdle, roomSweepPatch, isSoloMeta } from '../../js/core/room-logic.js';

const keyOf = s => String(s).replace(/[.#$[\]/]/g, '_');

/** an idle room closed by the server, ONCE: the word's rest is claimed first (a transaction — the second caller finds it taken and writes nothing),
 *  then the room + its side nodes go (core/room-logic.js#roomSweepPatch — the hourly sweep's own plan); a solo room rests no word */
async function closeIdle(code, meta, now) {
  if (!isSoloMeta(meta)) {
    const t = await ref(`hush/${code}`).transaction(cur => (cur && Number(cur.closedAt) >= Number(meta.createdAt || 0) ? undefined : { closedAt: now }));
    if (!t.committed) return false;
  }
  const plan = roomSweepPatch({ [code]: { meta } }, now, Math.max(0, now - Number(meta.activeAt || 0) - 60_000));
  if (!plan.codes.length) return false;
  await ref().update(plan.patch);
  return true;
}

export async function roomJoin(uid, body, ip = '', now = Date.now()) {
  const code = String((body && body.code) || '');
  if (!/^[A-Z]{4}$/.test(code)) return { ok: false, code: 'no_room' };
  const h = addrHash(ip, fb().pepper);
  if (!(await take(`rj_${keyOf(uid)}`, JOIN_LIMITS.callUid.max, JOIN_LIMITS.callUid.windowMs, now))) return { ok: false, code: 'slow_down', retryAfter: 60_000 };
  // (a caller already over its MISS budget is refused before the room is even looked at — the word check is what the budget buys)
  const [mu, ma] = await Promise.all([val(`rl/rjm_${keyOf(uid)}`), h ? val(`rl/rja_${h}`) : null]);
  const over = (r, L) => !!(r && now - r.t < L.windowMs && r.n >= L.max);
  if (over(mu, JOIN_LIMITS.missUid) || over(ma, JOIN_LIMITS.missAddr)) return { ok: false, code: 'slow_down', retryAfter: 60_000 };
  const [meta, players, kicked] = await Promise.all([val(`rooms/${code}/meta`), val(`rooms/${code}/players`), val(`rooms/${code}/kicked/${uid}`)]);
  // (an IDLE room — an hour with no game — is closed by whoever next types its word (CITY G / CITY I: e2e-close-twice): the phone can't any
  //  more (a stranger reads nothing), so the SERVER closes it here, ONCE — two phones at the same moment, one phone twice: one close, the word
  //  resting once (a transaction on hush/{WORD}); the answer is a 'no_room' as before)
  if (meta && typeof meta === 'object' && meta.hostId && roomIdle(meta, now)) await closeIdle(code, meta, now).catch(e => console.warn('idle close', code, (e && e.message) || e));
  const v = joinVerdict({ meta, players, kicked }, uid, now);
  if (!v.ok) {
    if (v.code === 'no_room') {
      await Promise.all([take(`rjm_${keyOf(uid)}`, JOIN_LIMITS.missUid.max, JOIN_LIMITS.missUid.windowMs, now), h ? take(`rja_${h}`, JOIN_LIMITS.missAddr.max, JOIN_LIMITS.missAddr.windowMs, now) : null]);
    }
    return v;
  }
  await ref(`rooms/${code}/grant/${uid}`).set(now);
  // (the room closed between the look and the grant: never leave a grant behind as an orphan room node)
  if ((await val(`rooms/${code}/meta/hostId`)) == null) { await ref(`rooms/${code}/grant/${uid}`).remove(); return { ok: false, code: 'no_room' }; }
  return v;
}
