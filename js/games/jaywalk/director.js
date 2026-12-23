// JAYWALK — THE DIRECTOR (H1 + H4 — docs/jaywalk.md "THE MATCH"): the PURE host step. count (3 · 2 · 1) → play → final. THE GAME FRAME:
// The long notes: docs/games/jaywalk-notes.md
import { cleanSettings, modeOf, capAt, scoreRuns, scoreCalls, matchStart, startOf, seedOf, goBeforeGiveUp, replayOver, prefixSeen, nodeVersion, matchVersion, COUNT_MS, END_GRACE_MS, NO_GO_MS, DROP_WAIT_MS } from './logic.js';
import { firstGo, liveGoers, onTime, GO_WINDOW_MS } from '../../core/proof.js';

/** a kid nobody moves is out within this (the blackout: 8 lanes behind at the start + its 3 s wait — ≈ 16 s; ≤ 9 s later on) */
export const IDLE_OUT_MS = 18000;
/** an UNPROVEN match (no proof can be written — nobody's end can be signalled) simply ends after this */
export const UNPROVEN_MS = 90000;

/** the match (start() adds nothing else): `now` = the moment the MATCH begins (after the walk inside) */
export function createGame({ matchId, settings, participants, now, seed }) {
  const n = Object.keys(participants || {}).length, mode = modeOf(participants), solo = mode === 'solo';
  return {
    id: 'jaywalk', matchId, settings: cleanSettings(settings, n), participants, mode,
    seed: solo ? String(seed) : '',
    phase: solo ? 'play' : 'count', phaseStartAt: now, playAt: solo ? now : now + COUNT_MS,
  };
}

/** S1: the nodes whose END had landed when the podium was written (`game.ends`); `_`: never an empty object … */
const endsOf = (ids, runs) => { const o = { _: 1 }; for (const u of ids) if (runs[u] && runs[u].e) o[u] = 1; return o; };

export function finalPatch(game0, runs, now, code) {
  // (H4B — THE NODES ARE THE TRUTH: a match is scored on THE FIRST GO's course + clock, as the server's own count is; if the game ever …
  const S = game0.mode !== 'solo' ? startOf(game0, runs, code) : null, moved = !!S && (S.seed !== game0.seed || S.playAt !== game0.playAt);
  const game = moved ? { ...game0, seed: S.seed, playAt: S.playAt, g0: S.g0 } : game0;
  const results = scoreRuns(game, runs, now, code), patch = { phase: 'final', phaseStartAt: now, endAt: now, results, ...(moved ? { seed: S.seed, playAt: S.playAt, g0: S.g0 } : {}) };
  if (game.mode !== 'solo') { const calls = scoreCalls(game, runs, results); if (Object.keys(calls).length) patch.calls = calls; patch.ends = endsOf(Object.keys(game.participants || {}), runs); }
  return patch;
}

/** JAYWALK FIXES + MATCH — S1 A SILENT PHONE (FREEFALL FIX B's, the owner's call: keep the idle rule + RE-SCORE): the podium was written … */
export function rescore(game, runs, now, code) {
  if (!game || game.mode === 'solo' || game.unproven || !game.ends || !game.results) return null;
  const cap = capAt(game);
  if (cap == null || !(now < cap + END_GRACE_MS)) return null;
  const ids = Object.keys(game.participants || {}), fresh = ids.filter(u => runs[u] && runs[u].e && !game.ends[u]);
  if (!fresh.length) return null;
  const P = finalPatch({ ...game, phase: 'play' }, runs, now, code), ends = { ...game.ends };
  for (const u of fresh) ends[u] = 1;
  const same = ids.every(u => JSON.stringify(P.results[u] || null) === JSON.stringify(game.results[u] || null));
  if (same) return { ends };
  return { phase: 'final', results: P.results, ends, calls: P.calls || null, rescored: (Number(game.rescored) || 0) + 1 };
}

/** THE EMPTY PODIUM (docs/jaywalk.md): a phone's OWN re-score of the podium; a mirror with none / a part of the nodes keeps the HOST's … */
export function rescoredNow(g, runs, now, code) {
  const g0 = firstGo(runs), R = (g && g.results) || {};
  if (!g0 || (g.g0 > 0 && g0 > g.g0)) return g;
  try {
    const { phaseStartAt, endAt, ...p } = finalPatch(g, runs, now, code); void phaseStartAt; void endAt;
    return Object.keys(R).some(u => R[u] && R[u].l > ((p.results[u] && p.results[u].l) || 0)) ? g : { ...g, ...p };
  } catch { return g; }
}

/** when a player's proof last moved (ms, a server time): their newest chunk's arrival, else their GO, else the match's tick 0 */
export const lastSeen = (game, node) => prefixSeen(node, game.playAt);   // (THE LOCKDOWN, C4)
/** H4: has this player's run ended, as far as the room can tell? their own `e` — or a silence long enough that the kid is out AND (offline) … */
export const endedFor = (game, node, now, online) => !!(node && node.e) || noRunFor(game, node, now) || now >= lastSeen(game, node) + IDLE_OUT_MS + (online ? 0 : DROP_WAIT_MS);
/** S6 (b): a phone with NO ON-TIME GO is waited for only NO_GO_END_MS past THE FIRST GO's window … */
export const NO_GO_END_MS = 3000;
export const noRunFor = (game, node, now) => game.g0 > 0 && !onTime(node, game.g0) && now >= game.g0 + GO_WINDOW_MS + NO_GO_END_MS;

/** … */
export function liveOf({ code, matchId, tree, now, online = null }) {
  const S = tree ? matchStart(code, matchId, tree) : null;
  if (!S) return { uids: [], until: 0 };
  // (THE LOCKDOWN, C4: + THE REPLAY — a run it says is over is never live)
  const ended = (u, node) => replayOver({ seed: S.seed, node, t0: S.playAt, from: S.g0, cv: nodeVersion(node, matchVersion(S)) });
  return liveGoers(tree, { now, online, playAt: S.playAt, capAt: capAt({ mode: 'match', playAt: S.playAt }), idleMs: IDLE_OUT_MS, dropMs: DROP_WAIT_MS, graceMs: END_GRACE_MS, ended, seenAt: prefixSeen });
}
/** C4 — the host's side: each run's replay looked at again only when its log moved, at most once a REPLAY_LOOK_MS, from where it stood */
export const REPLAY_LOOK_MS = 1000;
const WATCH = new Map(), LOOK = new Map();
export function replayEndedFor(game, node, uid, now) {
  if (!game || !node || !(game.g0 > 0) || !game.seed) return false;
  const key = `${game.matchId}/${uid}`, c = node.c, n = c && typeof c === 'object' ? Object.keys(c).length : 0, sig = `${n}`;
  const was = LOOK.get(key);
  if (was && (was.over || (was.sig === sig) || now - was.at < REPLAY_LOOK_MS)) return was.over;
  if (LOOK.size > 64) for (const k of [...LOOK.keys()]) if (!k.startsWith(`${game.matchId}/`)) { LOOK.delete(k); WATCH.delete(k); }
  const over = replayOver({ seed: game.seed, node, t0: game.playAt, from: game.g0, cv: nodeVersion(node, matchVersion({ g0: game.g0, playAt: game.playAt })), key }, WATCH);
  LOOK.set(key, { sig, at: now, over });
  return over;
}

/** → a patch, or null */
export function nextStep(game, { now, live, code = '', online = null } = {}) {
  if (!game || !game.phase) return null;
  const runs = (live && live.runs) || {}, ids = Object.keys(game.participants || {});
  if (game.phase === 'count') {
    if (game.mode === 'solo') return now >= game.playAt ? { phase: 'play', phaseStartAt: game.playAt } : null;
    const S = matchStart(code, game.matchId, runs);
    if (S) return now >= S.playAt ? { phase: 'play', phaseStartAt: S.playAt, playAt: S.playAt, seed: S.seed, g0: S.g0 } : null;
    return now >= game.playAt + NO_GO_MS ? { phase: 'play', phaseStartAt: now, playAt: now + 800, seed: seedOf(code, game.matchId, `u${now}`), unproven: 1 } : null;
  }
  if (game.phase === 'final') return rescore(game, runs, now, code);
  if (game.phase !== 'play') return null;
  // (`x`: an UNPROVEN run's match, ended by PLAY AGAIN — fresh.js)
  if (game.mode === 'solo') return ids.length > 0 && ids.every(u => (runs[u] && runs[u].e) || (game.x && game.x[u] && !(runs[u] && runs[u].c))) ? finalPatch(game, runs, now, code) : null;
  const cap = capAt(game);
  if (cap != null && now >= cap + END_GRACE_MS) return finalPatch(game, runs, now, code);
  if (game.unproven) {
    // (THE PROOF PASS — A HOST HICCUP AT GO (HIGH RISE's REVIEW FIX A, SHOULD 1, ported): a FIRST GO the server stamped before this host …
    const S = matchStart(code, game.matchId, runs);
    if (goBeforeGiveUp(game, S)) return { phase: 'play', phaseStartAt: S.playAt, playAt: S.playAt, seed: S.seed, g0: S.g0, unproven: null };
    return now >= game.playAt + UNPROVEN_MS ? finalPatch(game, runs, now, code) : null;
  }
  // (THE LOCKDOWN, C4: … or THE REPLAY says it is over)
  const done = ids.length > 0 && ids.every(u => endedFor(game, runs[u], now, !online || !!online[u]) || replayEndedFor(game, runs[u], u, now));
  return done ? finalPatch(game, runs, now, code) : null;
}

/** the runs as they stand → the podium (the host's END GAME through the cartridge's `endGame` — today the console's own END GAME goes back to the room) */
export const endNow = (game, { now, live, code = '' } = {}) => (game && (game.phase === 'count' || game.phase === 'play') ? finalPatch(game, (live && live.runs) || {}, now, code) : null);

/** Call the Winner's game-night points (the console adds them to the night's total — never a win): { uid: bonus } */
export function nightBonus(game) {
  const out = {};
  for (const [uid, c] of Object.entries((game && game.calls) || {})) if (c && c.bonus > 0) out[uid] = c.bonus;
  return out;
}

/** H3 — PLAY AGAIN after a SOLO run (PURE — the console's INSTANT AGAIN: games/kit/again.js): the NEXT solo run of a finished one — a new … */
export const nextRun = (game, { matchId, now }) => (game && game.phase === 'final' && game.mode === 'solo' && matchId
  ? createGame({ matchId, settings: game.settings, participants: game.participants, now, seed: `again:${game.matchId}` }) : null);
