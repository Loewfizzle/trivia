// SIDEWAYS — THE DIRECTOR (P4A — docs/sideways.md "THE GAME"; FREEFALL's director.js is the pattern). PURE: a SOLO run's match — `play`
// at once (the tap writes GO: its seed + tick 0 are THE NODE's), `final` once the run's node has its end (`e`) — or the host marked an
// UNPROVEN run ended (`game.x/{uid}`) — scored by THE JUDGE (proof.js — the host's podium; the server judges again on its own).
// THE MATCH (4B) is not built: a room of two can not start it (index.js#start).
import { cleanSettings } from './meta.js';
import { judgeSolo } from './proof.js';

export function createGame({ matchId, settings, participants, now, seed }) {
  return { id: 'sideways', matchId, settings: cleanSettings(settings), participants, mode: 'solo', seed: String(seed || ''), phase: 'play', phaseStartAt: now, playAt: now };
}
const NONE = Object.freeze({ c: 0, p: 0, t: 0, w: '', e: -1 });
/**
 * ONE proof node → its result row (THE JUDGE's): { c: corners, p: perfects, t: the out tick, w: the cause, d: metres, g: GEAR UPs, go,
 * h? (holds), cut?, bad? (why — a refused log: no run) }. No GO = no run. `mirror` = the host's own live mirror (proof.js).
 */
export function scoreNode(code, matchId, node, mirror = true) {
  if (!node || !(Number(node.go) > 0)) return { ...NONE };
  const v = judgeSolo({ code, matchId, node, mirror });
  if (!v.ok) return { ...NONE, go: Number(node.go), bad: String(v.why || 'refused').slice(0, 24) };
  return { c: v.corners, p: v.perfects, t: v.outTick, w: v.cause, e: v.outTick, d: v.distance, g: v.stage, go: Number(node.go), ...(v.holds ? { h: v.holds } : {}), ...(v.cut ? { cut: 1 } : {}) };
}
export function finalPatch(game, runs, now, code) {
  const results = {};
  for (const uid of Object.keys(game.participants || {})) results[uid] = scoreNode(code, game.matchId, runs[uid]);
  return { phase: 'final', phaseStartAt: now, endAt: now, results };
}
/** → a patch, or null */
export function nextStep(game, { now, live, code = '' } = {}) {
  if (!game || game.phase !== 'play') return null;
  const runs = (live && live.runs) || {}, ids = Object.keys(game.participants || {});
  const gone = u => !!game.x && !!game.x[u];   // (an UNPROVEN run's end: the host marked it — its node never had a GO)
  return ids.length > 0 && ids.every(u => (runs[u] && runs[u].e) || gone(u)) ? finalPatch(game, runs, now, code) : null;
}
/** the run as it stands → the podium (the host's END GAME) */
export const endNow = (game, { now, live, code = '' } = {}) => (game && game.phase === 'play' ? finalPatch(game, (live && live.runs) || {}, now, code) : null);
/** PLAY AGAIN after a SOLO run (the console's INSTANT AGAIN — games/kit/again.js): the NEXT run, a match of its own */
export const nextRun = (game, { matchId, now }) => (game && game.phase === 'final' && game.mode === 'solo' && matchId
  ? createGame({ matchId, settings: game.settings, participants: game.participants, now, seed: `again:${game.matchId}` }) : null);
