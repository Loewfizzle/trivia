// SIDEWAYS — THE OLD BOARD BACK (Dec 18 — the owner: "keep the friends' scores"; docs/sideways.md "THE OLD BOARD BACK"; the pass log
// docs/games/passes/sideways-board-hud.md). v14's fresh board is UNDONE: v13 + v14 rank on ONE board again, `sideways-v13`
// (core/match-report.js#SW_BOARD). The rows a few hours of v14 wrote on `sideways-v14` are CARRIED IN, once, by the server itself — no live
// script, no owner step: the first read of the SIDEWAYS board (api/board.js), YOUR TABLE / a rank (api/profile.js) or a SIDEWAYS report
// (api/report.js) after the deploy runs it, every later call costs nothing (a memo, then ONE tiny marker read a cold function).
//   · WHO: every profile holding a `sideways-v14` record (pstats/{pid}/b/sideways-v14 — a shallow key list, then one small read each: a player
//     under the listing floor has no lb/ row, but still owns a best + an average);
//   · HOW: ONE transaction on pstats/{pid} through the PURE core/board-fill.js#carryBoard (ALL TIME + THIS WEEK = the better, THE AVERAGE's
//     runs added, the carried row marked `cr`), then the player's SIDEWAYS board rows from the stats (lb.js#boardPaths — the server's own path,
//     the listing floor + the hide as always), the profile's AVERAGE, and the carried week's row when that week is already over;
//   · SAFE TWICE: a carried row is marked in the SAME transaction — a second run (or two functions at once) changes nothing; the marker
//     rl/zz_swcarry14 (kept by the rl/ prune — `zz_`) only saves the reads. No row lost (`sideways-v14` stays, retired — never shown), none
//     doubled (a run counted in one box only).
import { ref, val, keysOf } from './fb.js';
import { boardPaths, hiddenOf, clearBoardCache } from './lb.js';
import { boardDef, toSort } from '../../js/core/boards.js';
import { carryBoard } from '../../js/core/board-fill.js';
import { SW_BOARD } from '../../js/core/match-report.js';
import { weekKey } from '../../js/core/week.js';

export const CARRY = Object.freeze({ from: 'sideways-v14', to: SW_BOARD, mark: 'rl/zz_swcarry14' });
const BATCH = 25;
let done = false, running = null;
export const forgetCarry = () => { done = false; running = null; };

/** ONE player: carry their `from` row into `to` → true (carried now) | false (nothing to carry / already carried) */
export async function carryOne(pid, now = Date.now()) {
  const def = boardDef(CARRY.to);
  let avg;
  const tx = await ref(`pstats/${pid}`).transaction(cur => {
    if (cur == null) return cur;   // (a cold cache's first pass may see null — never abort on it: the database retries with the real stats)
    const r = carryBoard(cur, CARRY.from, CARRY.to, def);
    if (!r) return undefined;
    avg = r.avg;
    return r.next;
  });
  if (!tx.committed || !tx.snapshot.exists()) return false;
  const s = tx.snapshot.val() || {};
  if (!(s.b && s.b[CARRY.from] && s.b[CARRY.from].cr)) return false;
  const prof = (await val(`profiles/${pid}`)) || {};
  const hidden = prof && prof.n ? hiddenOf(prof, s) : 'opt';
  const paths = boardPaths(pid, s, { hidden, now, only: 'sideways' });
  const b = s.b[CARRY.to] || {};
  // (the carried week when it is not this week: boardPaths writes this week's only — a week already over keeps its own row, the better)
  if (b.wk && b.wk !== weekKey(now) && b.w != null) paths[`lb/${CARRY.to}/${b.wk}/${pid}`] = hidden ? null : toSort(def, b.w);
  if (avg !== undefined && prof && prof.n) paths[`profiles/${pid}/av/${CARRY.to}`] = avg == null ? null : avg;
  if (Object.keys(paths).length) await ref('/').update(paths);
  return true;
}

/** EVERY player (the sweep) → { players, carried } */
export async function carryAll(now = Date.now()) {
  const pids = await keysOf('pstats');
  const have = [];
  for (let i = 0; i < pids.length; i += BATCH) {
    const part = pids.slice(i, i + BATCH);
    const rows = await Promise.all(part.map(pid => val(`pstats/${pid}/b/${CARRY.from}`)));
    part.forEach((pid, k) => { if (rows[k] && !rows[k].cr) have.push(pid); });
  }
  let carried = 0;
  for (let i = 0; i < have.length; i += BATCH) carried += (await Promise.all(have.slice(i, i + BATCH).map(pid => carryOne(pid, now)))).filter(Boolean).length;
  if (carried) clearBoardCache();
  return { players: have.length, carried };
}

/** THE ONE CALL every entry point makes (awaited — the board's first reader sees it whole): the sweep once, then nothing.
 *  A failure is logged and left for the next call (the board is still served). */
export function carryIfDue(now = Date.now()) {
  if (done) return Promise.resolve(null);
  if (!running) running = (async () => {
    if (await val(CARRY.mark)) { done = true; return null; }
    const r = await carryAll(now);
    await ref(CARRY.mark).set({ t: now, ...r });
    done = true;
    return r;
  })().catch(e => { console.warn('sw-carry', e && e.message); return null; }).finally(() => { running = null; });
  return running;
}
