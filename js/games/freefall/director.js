// FREEFALL — THE DIRECTOR (F4A — docs/freefall.md "THE … director.js#1
import { cleanSettings } from './meta.js';
import { modeOf, seedOf } from './logic.js';
import { RULES_DEFAULT } from './tuning.js';
import { judgeSolo, judgeMatch } from './proof.js';
import { onTime, firstGo } from '../../core/proof.js';
import { COUNT_MS, NO_GO_MS, END_GRACE_MS, UNPROVEN_MS, matchStart, startOf, capAt, endedFor, scoreCalls, goBeforeGiveUp } from './match.js';

// FIX B — S1: the nodes whose END had landed when the podium … director.js#2
const endsOf = (ids, runs) => { const o = { _: 1 }; for (const u of ids) if (runs[u] && runs[u].e) o[u] = 1; return o; };   // director.js#12

/** the match (start() adds nothing else): `now` = the moment the MATCH begins (after the walk inside) */
export function createGame({ matchId, settings, participants, now, seed, look = '' }) {
  const mode = modeOf(participants), solo = mode === 'solo';
  return {
    id: 'freefall', matchId, settings: cleanSettings(settings), participants, mode,
    seed: solo ? String(seed) : '', // director#3
    phase: solo ? 'play' : 'count', phaseStartAt: now, playAt: solo ? now : now + COUNT_MS,
    ...(!solo && (look === 'day' || look === 'night') ? { look } : {}),   // director.js#13
  };
}

const NONE = Object.freeze({ f: 0, t: 0, w: '', e: -1 });
// ONE proof node → its result … director.js#9
const rowOf = (v, node, solo) => {
  if (!v.ok) return { ...NONE, ...(solo ? { go: Number(node.go) } : {}), bad: String(v.why || 'refused').slice(0, 24) };
  const ft = Object.keys(v.feats || {}).filter(k => v.feats[k]).join(' ');
  return { f: v.floor, t: v.tick, w: v.cause, e: v.end, b: v.bounces, bl: v.blazes, br: v.bestRun, ...(v.ods ? { od: v.ods } : {}), ...(v.slamBounces ? { sb: v.slamBounces } : {}), ...(solo ? { go: Number(node.go) } : {}), ...(v.holds ? { h: v.holds } : {}), ...(ft ? { ft } : {}), ...(v.cut ? { cut: 1, cw: String(v.cut.why || '').slice(0, 8) } : {}) };
};
export function scoreNode(code, matchId, node, mirror = true) {
  if (!node || !(Number(node.go) > 0)) return { ...NONE };
  return rowOf(judgeSolo({ code, matchId, node, mirror }), node, true);
}
// F4B — a MATCH's node: judged on THE FIRST GO's seed + clock … director.js#4
export function scoreMatchNode(game, node) {
  if (!node || !(Number(node.go) > 0) || !game.seed) return { ...NONE };
  // (THE PROOF PASS — the server's guard, on the host's podium … director.js#5
  if (game.g0 > 0 && !onTime(node, game.g0)) return { ...NONE, bad: 'late go' };
  return rowOf(judgeMatch({ seed: game.seed, node, playAt: game.playAt, mirror: true, rules: game.rs || null }), node, false);   // (FIX C — N7: the match's rule set)
}
/** THE EMPTY PODIUM (BUG HUNT, Dec 22 — docs/freefall.md): a phone's OWN re-score of the podium. A copy with none, or a PART, of the match's nodes (THE FIRST
 *  GO's missing · an end the host had missing = half a log · a run shallower than the host's) keeps the HOST's podium */
export function rescoredNow(g, runs, now, code) {
  const g0 = firstGo(runs), R = (g && g.results) || {};
  if (!g0 || (g.g0 > 0 && g0 > g.g0) || Object.keys(g.ends || {}).some(u => u !== '_' && !(runs[u] && runs[u].e))) return g;
  try {
    const { phaseStartAt, endAt, ...p } = finalPatch(g, runs, now, code); void phaseStartAt; void endAt;
    return Object.keys(R).some(u => R[u] && R[u].f > ((p.results[u] && p.results[u].f) || 0)) ? g : { ...g, ...p };
  } catch { return g; }
}
export function finalPatch(game0, runs, now, code) {
  if (game0.mode === 'solo') {
    const results = {};
    for (const uid of Object.keys(game0.participants || {})) results[uid] = scoreNode(code, game0.matchId, runs[uid]);
    return { phase: 'final', phaseStartAt: now, endAt: now, results };
  }
  // (THE NODES ARE THE TRUTH: a match is scored on THE FIRST … director.js#6
  // (SIDEWAYS P5 — the inbox: `rs` too — the host fixed it at the count's end, before the first GO's `rs` landed: the server reads the nodes)
  const S = startOf(game0, runs, code), moved = !!S && (S.seed !== game0.seed || S.playAt !== game0.playAt || (S.rs || RULES_DEFAULT) !== (game0.rs || RULES_DEFAULT));
  const game = moved ? { ...game0, seed: S.seed, playAt: S.playAt, g0: S.g0, rs: S.rs } : game0;
  const results = {};
  for (const uid of Object.keys(game.participants || {})) results[uid] = game.unproven ? { ...NONE } : scoreMatchNode(game, runs[uid]);
  const patch = { phase: 'final', phaseStartAt: now, endAt: now, results, ends: endsOf(Object.keys(game.participants || {}), runs), ...(moved ? { seed: S.seed, playAt: S.playAt, g0: S.g0, rs: S.rs } : {}) };
  const calls = game.unproven ? {} : scoreCalls(game, runs, results);
  if (Object.keys(calls).length) patch.calls = calls;
  return patch;
}

/** → a patch, or null */
export function nextStep(game, { now, live, code = '', online = null } = {}) {
  if (!game || !game.phase) return null;
  const runs = (live && live.runs) || {}, ids = Object.keys(game.participants || {});
  if (game.phase === 'count') {
    if (game.mode === 'solo') return now >= game.playAt ? { phase: 'play', phaseStartAt: game.playAt } : null;
    const S = matchStart(code, game.matchId, runs);
    if (S) return now >= S.playAt ? { phase: 'play', phaseStartAt: S.playAt, playAt: S.playAt, seed: S.seed, g0: S.g0, rs: S.rs } : null;
    return now >= game.playAt + NO_GO_MS ? { phase: 'play', phaseStartAt: now, playAt: now + 800, seed: seedOf(code, game.matchId, `u${now}`), unproven: 1 } : null;
  }
  if (game.phase === 'final') return rescore(game, runs, now, code);
  if (game.phase !== 'play') return null;
  if (game.mode !== 'solo') {
    if (now >= capAt(game) + END_GRACE_MS) return finalPatch(game, runs, now, code);
    if (game.unproven) {
      // (a FIRST GO the server stamped before this host gave up = a … director.js#7
      const S = matchStart(code, game.matchId, runs);
      if (goBeforeGiveUp(game, S)) return { unproven: null, playAt: S.playAt, seed: S.seed, g0: S.g0, rs: S.rs };
      return now >= game.playAt + UNPROVEN_MS ? finalPatch(game, runs, now, code) : null;
    }
    const done = ids.length > 0 && ids.every(u => endedFor(game, runs[u], now, !online || !!online[u]));
    return done ? finalPatch(game, runs, now, code) : null;
  }
  // (THE FRESH-EYES REVIEW — AN UNPROVEN RUN's MATCH ENDS TOO: … director.js#8
  const gone = u => game.mode === 'solo' && !!game.x && !!game.x[u];
  return ids.length > 0 && ids.every(u => (runs[u] && runs[u].e) || gone(u)) ? finalPatch(game, runs, now, code) : null;
}
// FIX B — S1 A SILENT … director.js#10
export function rescore(game, runs, now, code) {
  if (game.mode === 'solo' || game.unproven || !game.ends || !game.results || !(now < capAt(game) + END_GRACE_MS)) return null;
  const ids = Object.keys(game.participants || {}), fresh = ids.filter(u => runs[u] && runs[u].e && !game.ends[u]);
  if (!fresh.length) return null;
  const P = finalPatch({ ...game, phase: 'play' }, runs, now, code), ends = { ...game.ends };
  for (const u of fresh) ends[u] = 1;
  const same = ids.every(u => JSON.stringify(P.results[u] || null) === JSON.stringify(game.results[u] || null));
  if (same) return { ends };
  return { phase: 'final', results: P.results, ends, calls: P.calls || null, rescored: (Number(game.rescored) || 0) + 1 };
}
/** the run as it stands → the podium (the host's END GAME) */
export const endNow = (game, { now, live, code = '' } = {}) => (game && (game.phase === 'count' || game.phase === 'play') ? finalPatch(game, (live && live.runs) || {}, now, code) : null);

// PLAY AGAIN after a SOLO run … director.js#11
export const nextRun = (game, { matchId, now }) => (game && game.phase === 'final' && game.mode === 'solo' && matchId
  ? createGame({ matchId, settings: game.settings, participants: game.participants, now, seed: `again:${game.matchId}` }) : null);
