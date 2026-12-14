// THE DAILY MODULE in a room (DM1 — server side; DM2 draws the banner, the RESUME chip and the host's "N players are mid-daily"):
//   THE ROOM WINS: a daily PAUSE is accepted only when the player's room has REALLY started a game — read here from the room itself
//     (rooms/{CODE}/meta: status 'playing', or THE GAME START's stamp meta/go fresh — the walk inside before the status flips) and the player
//     really in it (players/{uid} — this device — or a player node carrying their profile id). The room = the call's `room` code, else the
//     profile's seat (seats/{pid} — ONE ACCOUNT, ONE ROOM). Anything else → refused (the clock keeps running).
//   MID-DAILY: which players of a room have a daily run in flight (a start, no result) — their uids ONLY: never which daily, never the run.
import { val, ref } from './fb.js';
import { isOnline } from '../../js/core/room-logic.js';
import { streakDay, dayNum, dayOf, countsOn } from '../../js/core/streak.js';

export const GO_FRESH_MS = 120_000;
/** THE ROOM WINS needs this many players in the room (DFIX2 — a room of one can't pause a daily) */
export const MIN_PARTY = 2;
const CODE = /^[A-Z]{4}$/;

/** has `code`'s room started a game, with this player in it? → the code, or null */
export async function roomStarted({ uid, pid, code, now = Date.now() }) {
  let c = typeof code === 'string' && CODE.test(code) ? code : null;
  if (!c && pid) { const seat = await val(`seats/${pid}`).catch(() => null); if (seat && CODE.test(String(seat.code || ''))) c = seat.code; }
  if (!c) return null;
  const [meta, players] = await Promise.all([val(`rooms/${c}/meta`), val(`rooms/${c}/players`)]);
  if (!meta || !players) return null;
  const inIt = !!players[uid] || (!!pid && Object.values(players).some(p => p && p.pid === pid));
  const go = meta.go && Number(meta.go.at);
  const started = meta.status === 'playing' || (!!go && now - go >= -5000 && now - go <= GO_FRESH_MS);
  // DFIX2 (FABLE REVIEW #2, finding 8 → Ben's decision 3): a room of ONE isn't a party — 2+ real players (distinct uids) dealt into the game
  const party = Object.keys(players).filter(u => players[u]).length >= MIN_PARTY;
  return inIt && started && party ? c : null;
}

/** HIGH RISE DAILY B (THE FRESH-EYES REVIEW — a room one player made alone paid 3 free holds): what a FREE HOLD needs beyond roomStarted —
 *  the game start's own identity + who else is really there → { key (the start's match id — ONE free hold a game start), at (its stamp, the
 *  server's time), others (OTHER players in it with their OWN profile old enough to count — THE THROWAWAY GATE: a same-day second account is
 *  not a party) } | null. (A client can write a room; it can't age a second profile or reuse one start for two holds.) */
// THE HARDENING PASS — D2 (THE SERVER REVIEW's dailies2/e36: "THE ROOM WINS' free hold is self-served — he hosts, his day-old second account sits,
// each meta/go he writes is a new game start, the room may still be in the lobby: 3 FREE holds"): the other COUNTED profile must be REALLY
// seated — ONLINE in the room (presence) and its OWN seat record naming this room (seats/{pid} — written by its own device); and the start id is
// the SERVER's: THE START REGISTRY (rooms/{CODE}/gsv/{id} = the server's time it first saw it — server-only, no rule) takes a NEW start id only
// START_GAP_MS after the room's last — a new one sooner answers `soon` (the cartridges' 'room_soon'). A real game runs longer than the gap.
export const START_GAP_MS = 90_000;
export async function roomGameProof({ uid, pid, code, now = Date.now() }) {
  if (typeof code !== 'string' || !CODE.test(code)) return null;
  const [meta, players, presence] = await Promise.all([val(`rooms/${code}/meta`), val(`rooms/${code}/players`), val(`rooms/${code}/presence`)]);
  const go = meta && meta.go, key = go && typeof go.m === 'string' && go.m ? go.m : null, at = go && Number(go.at);
  if (!key || !Number.isFinite(at) || !players) return null;
  const today = streakDay(now), PID = /^p[a-z2-9]{11}$/;
  const seatedOthers = Object.entries(players).filter(([u, p]) => u !== uid && p && PID.test(String(p.pid || '')) && p.pid !== pid && isOnline(presence || {}, u));
  const otherPids = [...new Set(seatedOthers.map(([, p]) => p.pid))];
  const [ages, seats] = await Promise.all([Promise.all(otherPids.map(p => val(`ppriv/${p}/at`).catch(() => null))), Promise.all(otherPids.map(p => val(`seats/${p}/code`).catch(() => null)))]);
  const others = otherPids.filter((p, i) => Number(ages[i]) > 0 && countsOn(ages[i], today) && seats[i] === code).length;
  // THE START REGISTRY (a transaction: two pauses at once see one registry)
  const t = await ref(`rooms/${code}/gsv`).transaction(cur => {
    const c = cur && typeof cur === 'object' ? cur : {};
    if (c[key] != null) return undefined;
    const last = Math.max(0, ...Object.values(c).map(Number).filter(Number.isFinite));
    if (now - last < START_GAP_MS) return undefined;
    return { ...Object.fromEntries(Object.entries(c).sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 4)), [key]: now };
  });
  const reg = t && t.snapshot ? (t.snapshot.val() || {})[key] : null;
  if (reg == null) return { key, at, others: 0, soon: 1 };
  return { key, at, others };
}

/** DAILY A — THE ROOM WINS for JAYWALK's tries: has this player JOINED `code`'s room with someone else in it (2+ players)? → the code | null
 *  (no game needed — joining a party ends the try; the room = the call's code, else the profile's seat) */
export async function roomJoined({ uid, pid, code }) {
  let c = typeof code === 'string' && CODE.test(code) ? code : null;
  if (!c && pid) { const seat = await val(`seats/${pid}`).catch(() => null); if (seat && CODE.test(String(seat.code || ''))) c = seat.code; }
  if (!c) return null;
  const players = await val(`rooms/${c}/players`);
  if (!players) return null;
  const inIt = !!players[uid] || (!!pid && Object.values(players).some(p => p && p.pid === pid));
  return inIt && Object.keys(players).filter(u => players[u]).length >= MIN_PARTY ? c : null;
}

/** the players of `code` with a daily in flight (today's start without a result, or yesterday's when today has none — the run a phone resumes) */
export async function midDaily({ uid, code, games, now = Date.now() }) {
  if (typeof code !== 'string' || !CODE.test(code)) return null;
  const players = await val(`rooms/${code}/players`);
  if (!players || !players[uid]) return null;                   // (only someone in the room may ask)
  const today = streakDay(now), prev = dayOf(dayNum(today) - 1);
  const mid = [];
  await Promise.all(Object.entries(players).map(async ([u, p]) => {
    const pid = p && p.pid;
    if (!pid || !/^p[a-z2-9]{11}$/.test(pid)) return;
    const flags = await Promise.all(games.map(async g => {
      const [s, r, s0, r0] = await Promise.all([val(`dly/${g}/${today}/s/${pid}`), val(`dly/${g}/${today}/r/${pid}`), val(`dly/${g}/${prev}/s/${pid}`), val(`dly/${g}/${prev}/r/${pid}`)]);
      return (s && r == null) || (!s && s0 && r0 == null);
    }));
    if (flags.some(Boolean)) mid.push(u);
  }));
  return mid.sort();
}
