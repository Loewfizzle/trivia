// THE FIX PASS — S2: THE STALE-ROOM SWEEP ON THE SERVER. The phones swept stale rooms themselves (room.js#cleanupStaleRooms, on every HOST),
// which needed the rules to LIST rooms to any signed-in client — a stranger paged through every live room, its players' names + profile ids.
// Now the rules list nothing (rooms/.read false); the admin SDK sweeps AT MOST ONCE AN HOUR (due.js — a marker transaction), run from
// THE DAY'S CLOSE's `today` call and the log prune (api/log.js): the rooms idle past ROOM_IDLE_MS + 60 s (or with no meta) are deleted with
// their side nodes, their hush word resting as a phone's close does. The plan is pure: core/room-logic.js#roomSweepPatch.
// THE HARDENING PASS — B7 (THE SERVER REVIEW: "the hourly sweep's query returns each stale room COMPLETE, 25 at a time, inside a 5–10 s function; the
// hour is claimed first, so a sweep that times out deletes nothing and downloads the same rooms next hour" — 8 MB a stale room): the room LIST
// is a shallow read (keys only), each room's `meta` alone decides, a stale room goes AT ONCE (step by step, never a batch held back), all inside a
// time budget, from a random place in the list (a long list is covered over the hours). B12: + hrec/ + hole/ with their room
// (core/room-logic.js#SERVER_SIDE_NODES) and the orphans no room stands behind any more (sweepOrphans).
import { ref, fb, val, keysOf } from './fb.js';
import { claimDue } from './due.js';
import { roomSweepPatch, SERVER_SIDE_NODES } from '../../js/core/room-logic.js';
import { ROOM_IDLE_MS } from '../../js/config.js';

export const SWEEP_EVERY_MS = 3600_000;
export const SWEEP_BATCH = 25;
export const SWEEP_BUDGET_MS = 4000;
/** sweep now → { n: rooms deleted, codes, seen } */
export async function sweepStaleRooms({ now = Date.now(), budgetMs = SWEEP_BUDGET_MS, rand = Math.random } = {}) {
  const t0 = Date.now(), codes = [];
  let keys;
  try { keys = await keysOf('rooms'); } catch (e) {
    console.warn('room-sweep: the shallow list failed — the bounded query', (e && e.message) || e);
    const snap = await fb().db.ref('rooms').orderByChild('meta/activeAt').endAt(now - ROOM_IDLE_MS - 60_000).limitToFirst(SWEEP_BATCH).once('value');
    const plan = roomSweepPatch(snap.val() || {}, now);
    if (plan.codes.length) await ref().update(plan.patch);
    return { n: plan.codes.length, codes: plan.codes, seen: plan.codes.length };
  }
  const start = keys.length ? Math.floor(rand() * keys.length) : 0;
  let seen = 0;
  for (let i = 0; i < keys.length && Date.now() - t0 < budgetMs; i++) {
    const c = keys[(start + i) % keys.length];
    seen++;
    const meta = await val(`rooms/${c}/meta`);
    const plan = roomSweepPatch({ [c]: { meta } }, now);
    if (!plan.codes.length) continue;
    await ref().update(plan.patch);
    codes.push(c);
  }
  if (Date.now() - t0 < budgetMs) await sweepOrphans(keys).catch(e => console.warn('room-sweep: orphans', (e && e.message) || e));
  return { n: codes.length, codes, seen };
}
/** B12: hrec/{CODE} + hole/{CODE} with no room behind them (the room closed by a phone, or before this pass) — keys only, then gone */
export async function sweepOrphans(roomKeys = null) {
  const rooms = new Set(roomKeys || await keysOf('rooms')), patch = {};
  for (const n of SERVER_SIDE_NODES) for (const c of await keysOf(n)) if (!rooms.has(c)) patch[`${n}/${c}`] = null;
  if (Object.keys(patch).length) await ref().update(patch);
  return Object.keys(patch).length;
}
/** the hourly sweep (never waited on by a caller that answers a phone) → the result, or null when not due */
export async function sweepRoomsIfDue(now = Date.now()) {
  if (!(await claimDue('rooms', SWEEP_EVERY_MS, now))) return null;
  return sweepStaleRooms({ now });
}
