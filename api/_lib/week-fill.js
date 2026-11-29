// THIS WEEK — THE BACKFILL (/admin → THE DAILIES → THIS WEEK · PREVIEW; owner only — the admin gate; audited by api/admin.js): from the KEPT numbers —
// every player's daily points (pstats/{pid}/dp — its days, KEEP_DAYS of them) + the days' stored scores (dly/{game}/{day}/r, less x/; the finish times in
// t/, the extras in e/) — LAST week's and THIS week's RACE totals + weekly bests are built, and LAST week's champion is crowned. A PREVIEW first (nothing
// written), the run on a second tap. IDEMPOTENT + SAFE TWICE: each player's stats in ONE transaction (js/core/weekly.js#weekFill — a better stored best
// stays), the board's copy from them, the crown = the one transaction a Monday runs (an already crowned week is left alone).
// The report names what couldn't be recovered: a total with no known finish time (a tie then goes to the player whose time IS known), the days with no scores.
import { ref, val } from './fb.js';
import { noCountSet } from './nocount.js';
import { publicFaces } from './lb.js';
import { crownWeek, forgetWeek } from './week.js';
import { weekKey } from '../../js/core/week.js';
import { streakDay } from '../../js/core/streak.js';
import { POINT_DAILIES } from '../../js/core/daily-points.js';
import { weekBack, daysOfWeek, weekFill, weekPaths, raceRows, WEEK_FROM } from '../../js/core/weekly.js';

const isPid = p => /^p[a-z2-9]{11}$/.test(p);

/** one week's counted results off the days' nodes → { byPid: Map(pid → { [game]: { [day]: { s, at, e? } } }), missing: [game day…] } */
async function readWeek(wk, today) {
  const byPid = new Map(), missing = [], days = daysOfWeek(wk).filter(d => d <= today);
  await Promise.all(POINT_DAILIES.flatMap(g => days.map(async d => {
    const base = `dly/${g}/${d}`, [r, x, t, e] = await Promise.all(['r', 'x', 't', 'e'].map(k => val(`${base}/${k}`).catch(() => null)));
    const rows = Object.entries(r || {}).filter(([p, s]) => isPid(p) && s != null && !(x && x[p]));
    if (!rows.length) { missing.push(`${g} ${d}`); return; }
    const at = Object.fromEntries((Array.isArray(t && t.rows) ? t.rows : Object.values((t && t.rows) || {})).filter(q => q && q.k).map(q => [q.k, Number(q.at) || 0]));
    for (const [p, s] of rows) {
      if (!byPid.has(p)) byPid.set(p, {});
      ((byPid.get(p))[g] ||= {})[d] = { s: Number(s), ...(at[p] ? { at: at[p] } : {}), ...(e && e[p] ? { e: e[p] } : {}) };
    }
  })));
  return { byPid, missing };
}

/** → { preview: { weeks: [{ week, players, points, bests, unknown, missing, lead: [{ n, t }] }], champion }, done?, written? } */
export async function weekBackfill({ confirm = false, now = Date.now() } = {}) {
  const today = streakDay(now), cur = weekKey(now), out = { weeks: [] };
  const [nc, champ] = await Promise.all([noCountSet(now), val('progress/champion')]);
  let written = 0, gone = 0;
  for (const wk of [weekBack(cur), cur]) {
    const { byPid, missing } = await readWeek(wk, today), totals = {}, W = { week: wk, players: 0, points: 0, bests: 0, unknown: 0, missing: missing.length, lead: [] };
    for (const [pid, recs] of byPid) {
      const [dp, name] = await Promise.all([val(`pstats/${pid}/dp`), val(`profiles/${pid}/n`)]);
      if (!name) { gone++; continue; }   // (a removed profile gets nothing)
      const R = weekFill(dp, wk, recs);
      if (!(R.t > 0)) continue;
      W.players++; W.points += R.t; W.bests += Object.keys(recs).length; if (R.unknown) W.unknown++;
      totals[pid] = { t: R.t, at: ((R.dp || dp).w[wk] || {}).at || 0 };
      if (!confirm) continue;
      let after = null, changed = false;
      const tx = await ref(`pstats/${pid}/dp`).transaction(c => { changed = false; if (c == null) return null; const f = weekFill(c, wk, recs); changed = !!f.dp; after = f.dp || c; return f.dp || undefined; });
      if (tx.committed && changed) written++;
      const paths = weekPaths(pid, tx.snapshot.val() || after, wk);
      if (Object.keys(paths).length) await ref('/').update(paths);
    }
    if (confirm) await ref(`week/${wk}/full`).set(1);
    const top = raceRows(totals, { out: nc }).slice(0, 3), faces = await publicFaces(top.map(r => r.k));
    W.lead = top.map(r => ({ n: (faces[r.k] || {}).n || '—', t: r.t }));
    out.weeks.push(W);
  }
  // (what the crown will be: last week's first place — a week already crowned stays as it is)
  const last = weekBack(cur);
  out.champion = champ && champ.pub && champ.pub.week === last ? { week: last, already: true } : { week: last, ...(out.weeks[0].lead[0] || { none: true }) };
  out.from = WEEK_FROM;
  if (!confirm) return { preview: out, dryRun: true };
  forgetWeek();
  const crowned = await crownWeek({ now, retro: true });
  return { preview: out, done: true, written, gone, crowned: crowned && crowned.win ? { week: crowned.week, pts: crowned.win.pts } : null };
}
