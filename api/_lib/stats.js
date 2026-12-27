// Applying a verified match: career counters, records, XP, the level + its rewards, then the boards. Exactly once per player: each
// player's update is ONE transaction on pstats/{pid} running the PURE step (js/core/progress.js#matchStep — the same code the year sim
// runs) that also records the match key (m/{key}), so a retry, a second reporter or a crash halfway can never count a match twice.
import { ref, val } from './fb.js';
import { boardPaths, overallPaths, hiddenOf, rankOf, clearBoardCache, matchCount, minMatches, syncBoards, playCount } from './lb.js';
import { boardDef, toSort, GAME_BOARDS } from '../../js/core/boards.js';
import { matchStep, lastOf } from '../../js/core/progress.js';
import { levelOf, emblemRank, LEVEL_REWARDS } from '../../js/core/levels.js';
import { nextUnownedLevel } from '../../js/core/reset.js';
import { founderOpen } from './founder.js';
import { easternParts, weekKey } from '../../js/core/week.js';
import { holidayOf } from '../../js/core/sky.js';
import { inPartyWindow } from '../../js/core/party.js';
import { QUICK_SOLO } from '../../js/core/match-report.js';
import { bumpOwners } from './owners.js';
import { noteRecent } from './friends.js';
import { settlePublished } from './publish.js';

// one match per player per this long — a real match takes minutes; this stops a forged room from farming wins
export const MIN_MATCH_GAP_MS = Number(process.env.MATCH_GAP_MS ?? 45_000);
// (JAYWALK H3: a QUICK SOLO run — seconds long, restarted at once — is never held back by the gap: core/match-report.js#QUICK_SOLO)
export const gapFor = (gid, n) => (n === 1 && QUICK_SOLO[gid] ? 0 : MIN_MATCH_GAP_MS);
const step = (stats, key, gid, row, n, now, at, outage, ctx) => matchStep(stats, { key, gid, row, n, now, at, gap: gapFor(gid, n), outage, ctx });
// THE ONE DAY LINE's retry rules live in ./retry.js (PURE — the unit suite reads them without firebase-admin); re-exported here
export { RETRY_SKIPS, needsRetry, mergeOutcomes } from './retry.js';

/** The facts the achievements need that only the server knows (the room's meta, the clock, the other players). */
function factsFor(uid, ex, pids, now, room) {
  const E = easternParts(now), meta = (room && room.meta) || {};
  const hol = holidayOf(E.y, E.m, E.d);
  return {
    hosted: !!meta.hostId && meta.hostId === uid, roomKey: room && room.code ? `${room.code}_${meta.createdAt || 0}` : null,
    party: inPartyWindow(E), hourET: E.h, holiday: hol && hol.full ? hol.id : null,
    friends: Object.keys(ex.rows).filter(u => u !== uid && pids[u]).map(u => pids[u]),
  };
}

/** THE OUTAGE days the owner marked in /admin (streak/outage/{day}) — small; read once per report. */
export const outageDays = async () => (await val('streak/outage')) || {};

/**
 * ex: core/match-report.js#extractMatch output; pids: { uid: pid }. at = THE MATCH TIME (THE ONE DAY LINE — the server-stamped finish:
 * night.at / the dealer's end; clamped to ≤ now) — the streak day, the week, the ceiling + the boards' week are the match's, never the report's.
 * → { pid: outcome } where outcome = { gid, rank, win, xp{gain, parts, from, to}, rk{from, to}, pbs[], ranks[], skip?, so?{n, max} (a solo run) }
 */
export async function applyMatch(key, ex, pids, now = Date.now(), room = null, at = now, prev = null) {   // (prev = the outcomes an earlier try of this match already has: those players are done)
  at = Math.min(Number(at) || now, now);
  const outcomes = {};
  const outage = await outageDays().catch(() => ({}));
  const fOpen = await founderOpen(now).catch(() => false);
  await Promise.all(Object.entries(ex.rows).map(async ([uid, row]) => {
    const pid = pids[uid];
    if (!pid || (prev && prev[pid] && !prev[pid].skip)) return;
    let res = null;
    const tx = await ref(`pstats/${pid}`).transaction(cur => {
      res = step(cur, key, ex.gid, row, ex.n, now, at, outage, { ...factsFor(uid, ex, pids, at, room), founderOpen: fOpen, win: (room && room.win) || null });
      return res.skip ? undefined : res.next;
    });
    // (XP, LEVELS + ACCOUNTS — BUG HUNT, Dec 22: PAID by a call that died before anyone saw it — no answer kept in results/, the key in his stats: what
    //  everybody sees is put right from the stats, and he gets the answer his payment wrote down (progress.js#keepLast))
    if (res && res.skip === 'counted') {
      const s = await settlePublished(pid, null, { now, at }), o = lastOf(s, key);
      if (o) { outcomes[pid] = await toldAgain(pid, { gid: ex.gid, n: ex.n, row, s, o, at, now }); return; }
    }
    if (!tx.committed || !res || res.skip) {
      outcomes[pid] = { gid: ex.gid, rank: row.rank, win: row.win, skip: (res && res.skip) || 'busy', ...(row.nc ? { nc: row.nc } : {}) };   // (nc — OC SOLO, Dec 22: why a solo OVERCLOCK run is not counted)
      return;
    }
    const stats = tx.snapshot.val();
    const prof = (await val(`profiles/${pid}`)) || {};
    // BNAME → PD-3 Group 0: listed on the public boards only from the BOARD_MIN_MATCHES-th COUNTED PLAY (room matches + counted daily finishes —
    // + THE PROOF PASS: a SOLO run the server VERIFIED (JAYWALK / HIGH RISE — the row's `sv`); any other solo run never: core/progress.js#countedPlays)
    const played = playCount(stats);
    const listed = !prof.h && played >= minMatches();
    // ranks before the boards change (for "ENTERED THE TOP 10")
    const watch = [...res.pbs.map(p => p.b), `${ex.gid}-wins`, ...((GAME_BOARDS[ex.gid] && GAME_BOARDS[ex.gid].tab) || [])].filter((b, i, a) => a.indexOf(b) === i);   // (HOLD'EM IN THE CITY: + a game's tab board)
    const before = {};
    if (listed) {
      await Promise.all(watch.map(async b => {
        const def = boardDef(b);
        const old = boardPaths(pid, res.prevStats, { now: at, only: ex.gid });
        const oa = old[`lb/${b}/all/${pid}`], ow = old[`lb/${b}/${res.wk}/${pid}`];
        before[b] = { all: oa != null ? await rankOf(b, 'all', oa, at) : null, week: ow != null ? await rankOf(b, res.wk, ow, at) : null, def };
      }));
    }
    const r0 = emblemRank(res.from), r1 = emblemRank(stats.xp);
    const patch = { [`profiles/${pid}/x`]: stats.xp, [`profiles/${pid}/l`]: levelOf(stats.xp), [`profiles/${pid}/r`]: r1, [`profiles/${pid}/s`]: (stats.st && stats.st.n) || 1, [`profiles/${pid}/sd`]: (stats.st && stats.st.d) || null, [`profiles/${pid}/m`]: played, ...boardPaths(pid, stats, { hidden: !listed, now: at, only: ex.gid }), ...overallPaths(pid, stats, { hidden: hiddenOf(prof, stats), now: at }) };   // (BOARD 2.0 A: THE OVERALL BOARD in the same update as the XP)
    // (JT2 — THE BOARD's AVERAGE: beside the best on the PROFILE — the board's rows already read it (lb.js#topRows): no extra read a board)
    for (const [b, v] of Object.entries(res.av || {})) patch[`profiles/${pid}/av/${b}`] = v == null ? null : v;
    await ref('/').update(patch);
    await settlePublished(pid, stats, { hidden: prof.h, now, at });   // (another payment, or the switch, in the same moment: the newest numbers are the last ones written)
    // "X% OF PLAYERS HAVE THIS": the owners' counts (best effort — a count is display only)
    await bumpOwners(res.items, !matchCount(res.prevStats), res.ach).catch(e => console.warn('owners', e && e.message));
    if (stats.fd) await ref(`profiles/${pid}/fd`).set(true);
    // the match that crosses the floor puts every game's boards up at once (the earlier matches were held back)
    if (listed && playCount(res.prevStats) < minMatches()) await syncBoards(pid, { now });
    const ranks = [];
    if (listed) {
      const paths = boardPaths(pid, stats, { now: at, only: ex.gid });
      await Promise.all(watch.map(async b => {
        const va = paths[`lb/${b}/all/${pid}`], vw = paths[`lb/${b}/${res.wk}/${pid}`];
        if (va == null && vw == null) return;
        ranks.push({ b, all: { rank: await rankOf(b, 'all', va, at), prev: before[b] ? before[b].all : null },
          week: { rank: await rankOf(b, res.wk, vw, at), prev: before[b] ? before[b].week : null } });
      }));
    }
    outcomes[pid] = {
      gid: ex.gid, rank: row.rank, win: row.win, n: ex.n, ...(res.capped ? { cap: true } : {}),   // (FR7 FIXES A — THE DAILY CEILING: played, paid nothing)
      ...(res.sp ? { sp: res.sp } : {}),   // (J1 — SPLIT TIMES: { r, b, n } — this run's splits, the bests after it, the ones it beat: the end card's NEW BEST marks)
      ...(res.gb ? { gb: res.gb } : {}),   // (GLOW WORDS ANY TIME: this run + the private best after it)
      ...(res.cb ? { cb: res.cb } : {}),   // (COAST CLEAR ANY TIME: the level's private best after this run — core/level-best.js)
      ...(res.av ? { av: res.av } : {}),   // (JT2 — THE BOARD's AVERAGE after this run: { board: avg | null } — the end card's "AVG 225")
      ...(row.sc != null ? { sc: row.sc } : {}),   // (OC10 — THE SERVER GRADES OVERCLOCK SOLO: the score THE SERVER graded — the solo end screen shows it)
      ...(res.solo ? { so: res.solo } : {}),   // (PD-6 ADD-ON: a solo run's count today { n, max } — the solo podium's XP line reads it, never a guess)
      xp: { gain: res.xp.total, parts: res.xp.parts, from: res.from, to: stats.xp },
      rk: { from: r0, to: r1 }, lv: res.lv, items: res.items, ach: res.ach, pbs: res.pbs, ranks, hidden: !!prof.h, played, streak: (stats.st && stats.st.n) || 1, st: stats.st || null, sev: res.streak.ev,
      // (OC5 — the all-time best of each record this match counted for: a SOLO run that didn't beat it still shows "YOUR BEST" — victory.js)
      bests: Object.fromEntries(Object.keys(row.rec || {}).map(b => [b, stats.b && stats.b[b] ? stats.b[b].a : null]).filter(([, v]) => v != null)),
      // (THE SPEED PASS — after THE PROGRESS RESET a player re-climbs levels whose rewards they already own: the round-end card's "NEXT UNLOCK"
      //  names the next level with a reward they DON'T own — WHEN, never WHAT; null = nothing left to unlock by level)
      nx: nextUnownedLevel(LEVEL_REWARDS, levelOf(stats.xp || 0), stats.it || {}),
    };
  }));
  clearBoardCache();
  // FRIENDS A — RECENTLY PLAYED WITH: every credited player gets the others (a VERIFIED match only — this one; best effort)
  // (+ the ones an earlier try of this match credited: a player held back 47 s was never in the others' list)
  const fresh = Object.keys(outcomes).filter(p => !outcomes[p].skip), all = [...new Set([...fresh, ...Object.keys(prev || {}).filter(p => prev[p] && !prev[p].skip)])];
  if (fresh.length) await noteRecent(all, now).catch(e => console.warn('recent', e && e.message));
  return outcomes;
}

/** the answer of a payment whose first answer was lost (Dec 22): what the payment itself wrote down + where he stands now */
async function toldAgain(pid, { gid, n, row, s, o, at, now }) {
  const prof = (await val(`profiles/${pid}`)) || {}, wk = weekKey(at), to = o.from + ((o.xp && o.xp.total) || 0), ranks = [];
  if (!prof.h && playCount(s) >= minMatches()) {
    const paths = boardPaths(pid, s, { now: at, only: gid });
    for (const b of new Set([...(o.pbs || []).map(p => p.b), `${gid}-wins`, ...((GAME_BOARDS[gid] && GAME_BOARDS[gid].tab) || [])])) {
      const va = paths[`lb/${b}/all/${pid}`], vw = paths[`lb/${b}/${wk}/${pid}`];
      if (va != null || vw != null) ranks.push({ b, all: { rank: await rankOf(b, 'all', va, at), prev: null }, week: { rank: await rankOf(b, wk, vw, at), prev: null } });
    }
  }
  return { gid, rank: row.rank, win: row.win, n, ...(o.cap ? { cap: true } : {}), ...(o.sp ? { sp: o.sp } : {}), ...(o.av ? { av: o.av } : {}), ...(o.cb ? { cb: o.cb } : {}), ...(o.gb ? { gb: o.gb } : {}), ...(row.sc != null ? { sc: row.sc } : {}), ...(o.solo ? { so: o.solo } : {}),
    xp: { gain: (o.xp && o.xp.total) || 0, parts: (o.xp && o.xp.parts) || [], from: o.from, to }, rk: { from: emblemRank(o.from), to: emblemRank(to) }, lv: o.lv, items: o.items || [], ach: o.ach || [], pbs: o.pbs || [], ranks,
    hidden: !!prof.h, played: playCount(s), streak: (s.st && s.st.n) || 1, st: s.st || null, sev: o.ev,
    bests: Object.fromEntries(Object.keys(row.rec || {}).map(b => [b, s.b && s.b[b] ? s.b[b].a : null]).filter(([, v]) => v != null)), nx: nextUnownedLevel(LEVEL_REWARDS, levelOf(s.xp || 0), s.it || {}) };
}

/**
 * HIGH RISE S4A — THE SWITCH, OFF (api/_lib/highrise.js#HIGHRISE_COUNTS): what applyMatch WOULD do for ONE player — the SAME pure step
 * (core/progress.js#matchStep) on their stats as they are now. READS ONLY: no transaction is opened, NOTHING is written — not pstats,
 * not the profile, not a board, not an owner's count. → { skip } (empty · counted · overlap · too_soon) | { xp, streak, pbs, ach, items, solo }
 */
export async function wouldApply(key, ex, pids, uid, now = Date.now(), room = null, at = now) {
  const pid = pids[uid], row = ex.rows[uid];
  if (!pid || !row) return { skip: 'no profile' };
  at = Math.min(Number(at) || now, now);
  const [cur, outage] = await Promise.all([val(`pstats/${pid}`), outageDays().catch(() => ({}))]);
  const res = step(cur, key, ex.gid, row, ex.n, now, at, outage, { ...factsFor(uid, ex, pids, at, room), founderOpen: false, win: (room && room.win) || null });
  if (res.skip) return { skip: res.skip };
  return { xp: res.xp.total, streak: res.streak.n, pbs: res.pbs || [], ach: res.ach || [], items: res.items || [], solo: res.solo || null, ...(res.capped ? { capped: true } : {}) };   // (S4B: capped = past THE DAILY CEILING — the line says why it is +0)
}

export { toSort };
