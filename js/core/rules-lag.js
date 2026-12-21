// FR6 FIXES A (G6) — THE RULES-LAG, PURE: what a refused database write looks like + the path SHAPE it is reported under (js/firebase.js
// #write reports every refusal once per shape a page to /admin's errors). No ids leave the phone: a room code, a uid, a push id, a match id
// become *. docs/testing.md "THE RULES-LAG".
/** a Firebase error that is the rules saying no */
export const isRefusal = e => !!e && (e.code === 'PERMISSION_DENIED' || /permission[_ ]denied/i.test(String(e.message || e)));
/** PURE: a database path with its ids masked → rooms/(star)/meta/go (a room code, a uid, a push id, a match id: anything with a digit, any
 *  4-letter code, anything ≥ 12 chars) — the shape a refusal is reported under */
export function pathShape(path) {
  return String(path || '').replace(/^\/+|\/+$/g, '').split('/').map((seg, i, all) => (
    i > 0 && (/^[A-Z]{4}$/.test(seg) || /\d/.test(seg) || seg.length >= 12 || /^-/.test(seg) || (i === 1 && /^(rooms|chats|fleets|glsonar|spy|hsbet|rrp|seal|night|presence|players|uids|profiles)$/.test(all[0]))) ? '*' : seg)).join('/');
}
/** THE FREEFALL CITY PASS — THE LATE PROOF CHUNK (the owner's /admin, Nov 25 4:22 pm): a PROOF TREE's write (rooms/CODE/jw|hr|ff/MATCH/UID/c|e|h)
 *  → { code, mid } — null for any other path. Refused while this phone has left that room or that match is not live on it = the quiet 'late-proof' */
export const proofOfPath = path => { const m = /^\/?rooms\/([^/]+)\/(?:jw|hr|ff|ocs)\/([^/]+)\/[^/]+\/[ceh](?:\/|$)/.exec(String(path || '')); return m ? { code: m[1], mid: m[2] } : null; };   // (OC10: + OVERCLOCK's solo leaves — a leaf after its match moved on = 'late-proof')
/** THE BOOT CLEANUP — A LATE ROUND WRITE (/admin, Dec 1 10:59 am — a Chromebook that froze mid-OVERCLOCK; a RULES REFUSED row for an oc board, though the
 *  published rules were the code's): the phone answered after the round had closed and the phase gate refused it, rightly. OVERCLOCK's boards / marks / votes
 *  (rooms/CODE/oc|ocm|ocnext/MATCH/C/…) → { code, node, mid, c }, null for any other path
 *  CITY FIX PASS 1 (/admin Dec 18 — PRISM DROP's last stat write refused at the END): + PRISM DROP's per-match player nodes (prism · prismq ·
 *  prismcall — rooms/CODE/<node>/MATCH/UID…; `c` = the uid there). The other live games' player writes are proof trees ('late-proof') */
export const roundOfPath = path => { const m = /^\/?rooms\/([^/]+)\/(oc|ocm|ocnext|prism|prismq|prismcall)\/([^/]+)(?:\/([^/]+))?/.exec(String(path || '')); return m ? { code: m[1], node: m[2], mid: m[3], c: m[4] == null ? '' : m[4] } : null; };
/** PURE: has that write's round moved on (the room's game as this phone knows it after the settle)? A write the rules would still take = false: the alarm
 *  (CITY FIX PASS 1: the SAME match in its END phase — 'end' — counts too: the phone answered after the host had closed the match) */
export const END_PHASES = new Set(['end', 'final']);
export function roundMoved(r, game) {
  if (!r) return false;
  if (!game || game.matchId !== r.mid || END_PHASES.has(game.phase)) return true;
  return r.node === 'oc' && (game.phase !== 'play' || String(game.ck) !== r.c || !!(game.unseal && game.unseal.oc === r.c));
}
/** the room code a room / chat path is under (rooms/ABCD/… · chats/ABCD/…) — null for any other path */
export const roomOfPath = path => { const m = /^\/?(?:rooms|chats)\/([^/]+)/.exec(String(path || '')); return m ? m[1] : null; };
// THE CHAT FALSE ALARM (the owner's /admin errors, Nov 13): a room / chat write the rules refuse because this phone is NO LONGER IN THE ROOM (it
// left, was removed, the room closed — a typing ping or a send already on its way) is the leave's race, not a rules-lag. PURE: after the settle
// (firebase.js waits HOST_SETTLE_MS for the newest room state), a refused room / chat write → its QUIET label (a console line), or null = the
// alarm (/admin's errors: re-publish the rules). hostGone() = this phone lost the host moments ago; roomGone(code) = this phone isn't in that room.
export const QUIET_HOST = 'no longer the host', QUIET_ROOM = 'no longer in the room', QUIET_WOKE = 'a stalled phone just woke (its mirror was old)';
// THE LID PASS (docs/data-model.md "THE SEAT THAT ENDED"): THE FRESH CHECK's pure half
/** PURE: a HOST's write = one naming no uid of this phone (a player's own writes always do: players/uid, presence/uid, its proof node, its
 *  chat message's rate/uid, typing/uid) — `keys` = an update's child paths */
export const hostWriteOf = (path, keys = [], uid = '') => !!uid && ![path, ...(keys || [])].some(p => String(p || '').split('/').includes(uid));
/** PURE: the fresh check's answer → the quiet kind ('seat-lost' — room.js#seatLost counts it · 'not-host') or null (the alarm) */
export function freshVerdict({ seat, host, hostWrite }) {
  if (seat === 'gone') return 'seat-lost';
  if (seat === 'seated' && hostWrite && host === false) return 'not-host';
  return null;
}
/** PURE: a DAILY proof write's path (dly/{game}/{day}/w/{uid}/{try}[/{leg} — FREEFALL]/c/{i} · …/e) → { g, day, i, node } — null for any other */
export const dailyNodeOf = path => { const m = /^\/?(dly\/([a-z]+)\/([^/]+)\/w\/[^/]+\/(\d+)(?:\/\d+)?)\/(?:c\/\d+|e)$/.exec(String(path || '')); return m ? { g: m[2], day: m[3], i: Number(m[4]), node: m[1] } : null; };
export function quietRoomRefusal(path, { hostGone = () => false, roomGone = () => false, woke = () => false } = {}) {
  const code = roomOfPath(path);
  if (!code) return null;
  try { if (woke()) return QUIET_WOKE; } catch { /* fine */ }   // (CITY PART 1: a stalled phone just woke — its mirror was as old as the stall)
  try { if (hostGone()) return QUIET_HOST; } catch { /* fine */ }
  try { if (roomGone(code)) return QUIET_ROOM; } catch { /* fine */ }
  return null;
}
