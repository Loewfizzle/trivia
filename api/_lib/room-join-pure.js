// THE LOCKDOWN PASS — A2: the server join's PURE half (api/_lib/room-join.js — its own module: the unit job installs nothing).
import { MAX_PLAYERS } from '../../js/config.js';
import { roomIdle } from '../../js/core/room-logic.js';

export const JOIN_LIMITS = Object.freeze({
  missAddr: { max: 20, windowMs: 10 * 60_000 },   // (798 words ÷ 20 a 10 min ≈ 6.6 h an address)
  missUid: { max: 10, windowMs: 10 * 60_000 },
  callUid: { max: 60, windowMs: 10 * 60_000 },
});

/** PURE: what the server answers for a room read as { meta, players, kicked } — the join screen's whole decision */
export function joinVerdict({ meta, players, kicked }, uid, now) {
  if (!meta || typeof meta !== 'object' || !meta.hostId || roomIdle(meta, now)) return { ok: false, code: 'no_room' };
  if (kicked) return { ok: false, code: 'kicked' };
  const P = players && typeof players === 'object' ? players : {};
  const seated = !!P[uid];
  if (!seated && meta.locked === true) return { ok: false, code: 'locked' };
  if (!seated && Object.keys(P).filter(u => u !== uid).length >= MAX_PLAYERS) return { ok: false, code: 'full' };
  return { ok: true, status: meta.status === 'playing' ? 'playing' : 'lobby', locked: meta.locked === true, seated, n: Object.keys(P).length };
}

