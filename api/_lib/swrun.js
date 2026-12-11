// SIDEWAYS v12 — KEEP CRASHED RUNS (the owner, Dec 11 — the invisible-car hotfix's OPEN FOR BEN: Bill's + Justin's runs could not be replayed:
// a room's proof tree is wiped at its next run, a solo run's seed needs a GO the result row never kept). api/report.js writes every judged
// SIDEWAYS run's record (solo + room — swrun-pure.js#runRecord) to swrun/{pid}/{key}: each player's last KEEP_N, KEEP_MS (7 days) — the
// player's own write prunes past them, THE DAY'S CLOSE (api/daily.js) sweeps the rest once a day; never the boards. SERVER-ONLY: the rules'
// root is closed (no client reads or writes swrun/). A LIVE node (api/_lib/backup-pure.js — a 7-day log, never restored). /admin → SIDEWAYS
// RUNS reads it (api/admin.js 'swRuns' · 'swRun' — owner-only): REPLAY = the run through the engine + a link that plays it on the lab.
import { ref, val } from './fb.js';
import { claimDay } from './due.js';
import { streakDay } from '../../js/core/streak.js';
import { KEEP_MS, toDrop, runKey, runRow } from './swrun-pure.js';

/** a judged report's records ({ uid: rec }) → swrun/{pid}/{key} (once each — a resend finds its row) + that player's prune · never throws */
export async function recordRuns({ key, runs, pidOf, now = Date.now() }) {
  const k = runKey(key);
  await Promise.all(Object.entries(runs || {}).map(async ([u, rec]) => {
    try {
      const pid = await pidOf(u);
      if (!pid || !rec) return;
      await ref(`swrun/${pid}/${k}`).transaction(cur => cur || { ...rec, at: now });
      const drop = toDrop((await val(`swrun/${pid}`)) || {}, now);
      if (drop.length) await ref().update(Object.fromEntries(drop.map(x => [`swrun/${pid}/${x}`, null])));
    } catch (e) { console.warn('swrun', key, u, (e && e.message) || e); }
  }));
}
/** THE DAY'S CLOSE: every record past KEEP_MS (+ past a player's last KEEP_N) goes — once a day across every function → { n } */
export async function sweepRuns({ now = Date.now() } = {}) {
  if (!(await claimDay('swrun', streakDay(now), now))) return { n: 0 };
  const all = (await val('swrun')) || {}, up = {};
  for (const [pid, recs] of Object.entries(all)) for (const k of toDrop(recs, now)) up[`swrun/${pid}/${k}`] = null;
  if (Object.keys(up).length) await ref().update(up);
  return { n: Object.keys(up).length };
}
/** the owner's list: newest first (≤ 200), no logs — the names read once a player; expired rows removed on the way */
export async function runList(now = Date.now()) {
  const all = (await val('swrun')) || {}, rows = [], up = {};
  for (const [pid, recs] of Object.entries(all)) {
    const drop = new Set(toDrop(recs, now));
    for (const [k, x] of Object.entries(recs || {})) { if (drop.has(k)) up[`swrun/${pid}/${k}`] = null; else if (x && typeof x === 'object') rows.push(runRow(pid, k, x)); }
  }
  if (Object.keys(up).length) await ref().update(up).catch(() => {});
  rows.sort((a, b) => b.at - a.at);
  const top = rows.slice(0, 200), names = {};
  await Promise.all([...new Set(top.map(x => x.pid))].map(async pid => { names[pid] = String((await val(`profiles/${pid}/n`).catch(() => null)) || '?').slice(0, 24); }));
  return { rows: top.map(x => ({ ...x, nm: names[x.pid] })), keep: { days: KEEP_MS / 86400000, n: 10 } };
}
/** ONE record, its log included (the REPLAY) · null when it is gone */
export async function runGet(pid, key) {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(String(pid || '')) || !/^[A-Za-z0-9_-]{1,80}$/.test(String(key || ''))) return null;
  return (await val(`swrun/${pid}/${key}`)) || null;
}
