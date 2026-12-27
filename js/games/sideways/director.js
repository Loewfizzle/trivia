// SIDEWAYS — THE DIRECTOR (P4A + P4B — docs/sideways.md "THE GAME" · "THE MATCH"; FREEFALL's director.js is the pattern). PURE.
//   SOLO: `play` at once (the tap writes GO: its seed + tick 0 are THE NODE's), `final` once the run's node has its end (`e`) — or the host
//         marked an UNPROVEN run ended (`game.x/{uid}`) — scored by THE JUDGE (proof.js — the host's podium; the server judges again).
//   MATCH (P4B, 2 – 8): `count` (3 · 2 · 1) → THE FIRST GO picks the seed + tick 0 for everyone → `play` → `final` when every run has ended
//         (its `e`, or a silence: match.js#endedFor) or at THE CAP + its grace; each row = the judge's replay of that player's OWN node on the
//         match's seed + clock; THE NODES ARE THE TRUTH (a late first GO moves the seed with it); a podium re-scored once when a silent
//         phone's end lands after it (FREEFALL FIX B — S1).
import { cleanSettings } from './meta.js';
import { modeOf, seedOf } from './logic.js';
import { judgeSolo, judgeMatch, RULES } from './proof.js';
import { onTime, firstGo } from '../../core/proof.js';
import { COUNT_MS, NO_GO_MS, END_GRACE_MS, UNPROVEN_MS, matchStart, startOf, capAt, endedFor, scoreCalls, goBeforeGiveUp } from './match.js';

// (FREEFALL FIX B — S1: the nodes whose END had landed when the podium was written — `_`: never an empty object, the database would drop it)
const endsOf = (ids, runs) => { const o = { _: 1 }; for (const u of ids) if (runs[u] && runs[u].e) o[u] = 1; return o; };

/** the match: `now` = the moment it begins; `look` = THE LOOK LOCK (a match: the host's AUTO / DAY / NIGHT, every phone's for the whole match) */
export function createGame({ matchId, settings, participants, now, seed, look = '' }) {
  const mode = modeOf(participants), solo = mode === 'solo';
  return {
    id: 'sideways', matchId, settings: cleanSettings(settings), participants, mode, seed: solo ? String(seed || '') : '',
    phase: solo ? 'play' : 'count', phaseStartAt: now, playAt: solo ? now : now + COUNT_MS,
    ...(!solo && (look === 'day' || look === 'night') ? { look } : {}),
  };
}
const NONE = Object.freeze({ c: 0, p: 0, t: 0, w: '', e: -1 });
/**
 * ONE SOLO proof node → its result row (THE JUDGE's): { c: corners, p: perfects, t: the out tick, w: the cause, d: metres, g: GEAR UPs, go,
 * s? (P4D — BEST STREAK: the end screen's line only; U1 — `gm` gems + `wk` cops wrecked, SOLO: SO CLOSE's — never a score, a verdict or a board; the server's own row never carries it),
 * h? (holds), cut?, bad? (why — a refused log: no run) }. No GO = no run. `mirror` = the host's own live mirror (proof.js).
 */
export function scoreNode(code, matchId, node, mirror = true) {
  if (!node || !(Number(node.go) > 0)) return { ...NONE };
  const v = judgeSolo({ code, matchId, node, mirror });
  if (!v.ok) return { ...NONE, go: Number(node.go), bad: String(v.why || 'refused').slice(0, 24) };
  return { c: v.corners, p: v.perfects, t: v.outTick, w: v.cause, e: v.outTick, d: v.distance, g: v.stage, go: Number(node.go), ...(v.streak > 0 ? { s: v.streak } : {}), ...(v.gems > 0 ? { gm: v.gems } : {}), ...(v.wrecks > 0 ? { wk: v.wrecks } : {}), ...(v.holds ? { h: v.holds } : {}), ...(v.cut ? { cut: 1, cw: String(v.cut.why || '').slice(0, 8) } : {}) };   // (FIX A — S7: `cw` = why it was cut: the end screen's line)
}
/** P4B — a MATCH's judged row (the host's podium + the server's count — the same shape): { c, p, t: THE TICK OF THE LAST CORNER (the
 *  tie-break), w: 'out' | 'cap', e: the end's tick, d, g, m: the input changes (FIX A — PLAYED: logic.js#swPlayed), cut?, bad? } */
export const matchRow = v => (v && v.ok
  ? { c: v.corners, p: v.perfects, t: v.cornerTick, w: v.cause, e: v.end, d: v.distance, g: v.stage, m: v.moves, ...(v.cut ? { cut: 1, cw: String(v.cut.why || '').slice(0, 8) } : {}) }
  : { ...NONE, bad: String((v && v.why) || 'refused').slice(0, 24) });
/** a MATCH's node: judged on THE FIRST GO's seed + clock + rule set; a GO later than THE FIRST GO's window = no run ('late go') */
export function scoreMatchNode(game, node) {
  if (!node || !(Number(node.go) > 0) || !game.seed) return { ...NONE };
  if (game.g0 > 0 && !onTime(node, game.g0)) return { ...NONE, bad: 'late go' };
  const v = judgeMatch({ seed: game.seed, node, playAt: game.playAt, mirror: true, rules: game.rs || null });
  // (P4D — the host's row adds BEST STREAK for the end screen; matchRow (the server's too) never carries it)
  return v && v.ok && v.streak > 0 ? { ...matchRow(v), s: v.streak } : matchRow(v);
}
export function finalPatch(game0, runs, now, code) {
  if (game0.mode === 'solo') {
    const results = {};
    for (const uid of Object.keys(game0.participants || {})) results[uid] = scoreNode(code, game0.matchId, runs[uid]);
    return { phase: 'final', phaseStartAt: now, endAt: now, results };
  }
  // (THE NODES ARE THE TRUTH: a match is scored on THE FIRST GO the nodes hold — the game's own seed only when there is none)
  // (THE FRESH-EYES REVIEW: `rs` too — the host fixed it at the count's end, before the first GO's `rs` landed: the server reads the nodes)
  const S = startOf(game0, runs, code), moved = !!S && (S.seed !== game0.seed || S.playAt !== game0.playAt || (S.rs || RULES) !== (game0.rs || RULES));
  const game = moved ? { ...game0, seed: S.seed, playAt: S.playAt, g0: S.g0, rs: S.rs } : game0;
  const results = {};
  for (const uid of Object.keys(game.participants || {})) results[uid] = game.unproven ? { ...NONE } : scoreMatchNode(game, runs[uid]);
  const patch = { phase: 'final', phaseStartAt: now, endAt: now, results, ends: endsOf(Object.keys(game.participants || {}), runs), ...(moved ? { seed: S.seed, playAt: S.playAt, g0: S.g0, rs: S.rs } : {}) };
  const calls = game.unproven ? {} : scoreCalls(game, runs, results);
  if (Object.keys(calls).length) patch.calls = calls;
  return patch;
}
/** THE EMPTY PODIUM (JAYWALK's, Dec 21 — docs/sideways.md): a phone's OWN re-score of the podium (one that waited on a live run / a late own end). A copy
 *  holding none, or a part, of the match's nodes keeps the HOST's podium: scored from nothing it took every run away ("A SHARED FIRST", all NO RUN) */
export function rescoredNow(g, runs, now, code) {
  const g0 = firstGo(runs), R = (g && g.results) || {};
  if (!g0 || (g.g0 > 0 && g0 > g.g0)) return g;
  if (Object.keys(g.ends || {}).some(u => u !== '_' && !(runs[u] && runs[u].e))) return g;   // (an end the host had: it lands after the last chunk — missing here = a log cut short, which can even score MORE: the car drives on)
  try {
    const { phaseStartAt, endAt, ...p } = finalPatch(g, runs, now, code); void phaseStartAt; void endAt;
    const less = u => { const h = R[u], m = p.results[u] || NONE; return !!h && (h.c > (m.c || 0) || (h.m || 0) > (m.m || 0) || (h.e >= 0 && !(m.e >= 0))); };
    return Object.keys(R).some(less) ? g : { ...g, ...p };
  } catch { return g; }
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
      const S = matchStart(code, game.matchId, runs);
      if (goBeforeGiveUp(game, S)) return { unproven: null, playAt: S.playAt, seed: S.seed, g0: S.g0, rs: S.rs };
      return now >= game.playAt + UNPROVEN_MS ? finalPatch(game, runs, now, code) : null;
    }
    const done = ids.length > 0 && ids.every(u => endedFor(game, runs[u], now, !online || !!online[u]));
    return done ? finalPatch(game, runs, now, code) : null;
  }
  const gone = u => !!game.x && !!game.x[u];   // (an UNPROVEN solo run's end: the host marked it — its node never had a GO)
  return ids.length > 0 && ids.every(u => (runs[u] && runs[u].e) || gone(u)) ? finalPatch(game, runs, now, code) : null;
}
/** FREEFALL FIX B — S1 A SILENT PHONE: an end that lands AFTER the podium (before the cap's grace is over) → scored again from the nodes */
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
/** PLAY AGAIN after a SOLO run (the console's INSTANT AGAIN — games/kit/again.js): the NEXT run, a match of its own */
export const nextRun = (game, { matchId, now }) => (game && game.phase === 'final' && game.mode === 'solo' && matchId
  ? createGame({ matchId, settings: game.settings, participants: game.participants, now, seed: `again:${game.matchId}` }) : null);
