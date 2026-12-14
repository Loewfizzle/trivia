// FR7 FIXES B — FR7-A C5's two WHOLE-TREE reads (/admin's STATS + the radio's openRooms read the WHOLE rooms node: every room ever left open, each
// whole — one fat room, or a pile of dead ones, slowed or broke both). Now ONE indexed, bounded query: the rooms active in the last hour
// (`meta/activeAt` — the rules' own .indexOn; every room has it since FR7 FIXES A's C3), at most LIVE_ROOMS_MAX, the newest kept.
// THE HARDENING PASS — B7 (THE SERVER REVIEW: "the owner's 30-second LIVE poll, STATS, the radio's rooms + WHO'S ON read up to 120 rooms WHOLE — one
// 1 MB room = 123 MB an hour while /admin is open"): the room LIST is a shallow read (keys only — fb.js#keysOf), each room's `meta/activeAt` a
// small leaf, and only for the live ones the small leaves its readers use — meta, players, presence, game/id, game/phase (never `game`, the
// chats, a game's nodes). keysOf unreachable → the old bounded query (logged).
import { fb, val, keysOf } from './fb.js';

export const LIVE_ROOMS_MAX = 120;
export const LIVE_WINDOW_MS = 3600e3;
/** → { [code]: { meta, players, presence, game: { id, phase } | null } } — the live rooms only (activeAt within the window), ≤ max, the newest kept */
export async function liveRoomsRead(now = Date.now(), { within = LIVE_WINDOW_MS, max = LIVE_ROOMS_MAX } = {}) {
  let codes;
  try { codes = await keysOf('rooms'); } catch (e) {
    console.warn('rooms-live: the shallow list failed — the bounded query', (e && e.message) || e);
    const snap = await fb().db.ref('rooms').orderByChild('meta/activeAt').startAt(now - within).limitToLast(max).once('value');
    return snap.val() || {};
  }
  const ats = await Promise.all(codes.filter(c => /^[A-Z]{4}$/.test(c)).map(async c => [c, await val(`rooms/${c}/meta/activeAt`)]));
  const live = ats.filter(([, a]) => typeof a === 'number' && a >= now - within).sort((x, y) => y[1] - x[1]).slice(0, max).map(([c]) => c);
  const out = {};
  await Promise.all(live.map(async c => {
    const R = `rooms/${c}`;
    const [meta, players, presence, id, phase] = await Promise.all([val(`${R}/meta`), val(`${R}/players`), val(`${R}/presence`), val(`${R}/game/id`), val(`${R}/game/phase`)]);
    if (meta) out[c] = { meta, players: players || {}, presence: presence || {}, game: id != null ? { id, phase } : null };
  }));
  return out;
}
