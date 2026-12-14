// THE HARDENING PASS — D2's FIXTURE: the daily suites' rooms as a REAL party leaves them — every player with a profile ONLINE (presence) and its
// OWN seat record naming the room (seats/{pid}), as THE ROOM WINS' free hold now asks (api/_lib/daily-room.js#roomGameProof). `fresh` (the
// default) also empties the room's START REGISTRY (rooms/{CODE}/gsv) so a suite's own start ids are new to it — the registry's 90-second gap
// has its own test (server.test.mjs "THE HARDENING PASS — D2").
import { ref, val } from '../../../api/_lib/fb.js';

export async function party(code, { fresh = true } = {}) {
  if (typeof code !== 'string' || !/^[A-Z]{4}$/.test(code)) return;
  const players = (await val(`rooms/${code}/players`)) || {}, patch = {};
  for (const [uid, p] of Object.entries(players)) {
    if (!p) continue;
    patch[`rooms/${code}/presence/${uid}`] = { online: true, lastSeen: Date.now(), v: 2, c: { fixture: true } };
    if (p.pid) patch[`seats/${p.pid}`] = { code, uid, at: Date.now() };
  }
  if (fresh) patch[`rooms/${code}/gsv`] = null;
  if (Object.keys(patch).length) await ref('/').update(patch);
}
/** a daily call helper's wrapper: a `pause { room }` meets a real party first */
export const withParty = call => async (uid, body, ...rest) => { if (body && body.action === 'pause' && body.room) await party(body.room); return call(uid, body, ...rest); };
