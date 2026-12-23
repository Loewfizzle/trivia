// XP, LEVELS + ACCOUNTS — BUG HUNT (Dec 22 2026): THE ONE PUBLISH. A payment is one transaction on pstats/{pid}; what everybody SEES of it — the profile's
// XP + level + streak, THE BOARD's rows, THE RACE's copy — is a second write. Two things went wrong between them (tests/integration/accounts.test.mjs):
//   · two payments at once (a match + a daily, two devices): each wrote ITS numbers, and the slower one's OLDER numbers could be the last ones written;
//   · the function died between the two: the pay was safe, the profile + THE BOARD kept the old numbers until the next game.
// So: write, then read the stats again — newer than what was written (or the profile was hidden meanwhile) → written again from the newest, until they are the
// same. Whoever writes last has read last. Never pays, never changes the stats.
import { ref, val } from './fb.js';
import { boardPaths, overallPaths, hiddenOf, playCount, clearBoardCache } from './lb.js';
import { boardDef } from '../../js/core/boards.js';
import { avgOf } from '../../js/core/board-avg.js';
import { weekPaths } from '../../js/core/weekly.js';
import { weekKey } from '../../js/core/week.js';
import { levelOf, emblemRank } from '../../js/core/levels.js';

const ROUNDS = 6;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** the profile's own copy of the stats (PURE): XP, level, emblem rank, the streak, the counted plays */
export function profilePaths(pid, stats) {
  const s = stats || {}, x = s.xp || 0, P = `profiles/${pid}`;
  return { [`${P}/x`]: x, [`${P}/l`]: levelOf(x), [`${P}/r`]: emblemRank(x), ...(s.st && s.st.d ? { [`${P}/s`]: s.st.n || 1, [`${P}/sd`]: s.st.d } : {}), [`${P}/m`]: playCount(s) };
}
/** everything shown of a player, from their stats: the profile, every board, THE RACE (this week's + `wks`), each AVERAGE */
export function allPaths(pid, stats, prof, { now = Date.now(), at = now, wks = [] } = {}) {
  const hidden = hiddenOf(prof, stats), out = { ...profilePaths(pid, stats) };
  for (const t of new Set([Math.min(at, now), now])) Object.assign(out, boardPaths(pid, stats, { hidden: !!hidden, now: t }), overallPaths(pid, stats, { hidden, now: t }));
  for (const wk of new Set([weekKey(now), ...wks])) Object.assign(out, weekPaths(pid, stats && stats.dp, wk));
  for (const [b, box] of Object.entries((stats && stats.av) || {})) { const def = boardDef(b); if (def && def.avg) out[`profiles/${pid}/av/${b}`] = avgOf(box, def.avg.min).avg ?? null; }
  return out;
}

/**
 * wrote = the stats (as the DATABASE gave them — a transaction's snapshot) the caller just published, hidden = the profile's `h` it published with; null = it
 * published nothing (a retry after a function died): everything is written once from the newest. → the stats everybody sees now
 */
export async function settlePublished(pid, wrote = null, { hidden = null, now = Date.now(), at = now, wks = [] } = {}) {
  let have = wrote, h = !!hidden;
  for (let i = 0; i < ROUNDS; i++) {
    const [stats, prof] = await Promise.all([val(`pstats/${pid}`), val(`profiles/${pid}`)]);
    if (!stats || !prof) return stats;
    if (have && same(stats, have) && !!prof.h === h) return stats;
    await ref('/').update(allPaths(pid, stats, prof, { now, at, wks }));
    clearBoardCache();
    have = stats; h = !!prof.h;
  }
  return have;
}
