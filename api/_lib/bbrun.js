// BOT BLITZ P4D — EVERY TEST RUN IS KEPT, the database half (docs/botblitz.md "THE KEPT RUNS"; what a row holds: bbrun-pure.js). While the game is hidden, for everybody who may play it.
//   bbrun/n/{pid} = { n: his runs so far, k: the key of the last one, at: his first one } · bbrun/x/{pid}/{key} = its GO (the small index) · bbrun/r/{pid}/{key} = the ROW · bbrun/l/{pid}/{key} = the steering LOG
// A row opens at GO and closes at END. Pruning + /admin read the index + the rows, never a log. SERVER ONLY (no database rule names it), a LIVE node (never restored from a backup).
// NOTHING HERE MAY COST A SCORE: every call is caught, the ones on a run's way have a time limit.
import { ref, val } from './fb.js';
import { claimDay } from './due.js';
import { isHidden } from './gtest.js';
import { streakDay } from '../../js/core/streak.js';
import { openRow, closeRow, isClosed, stateOf, toDrop, phoneOf, lineOfPlayer, OPEN_MS } from './bbrun-pure.js';

const commit = () => String(process.env.VERCEL_GIT_COMMIT_SHA || 'local').slice(0, 10);
const WAIT_MS = 2500;
/** a refused run's log is kept up to this many letters (a long honest one has about 40,000): junk does not fill the database */
export const REFUSED_LOG = 60_000;
/** a record that fails or hangs is a line in the log, never more */
const safe = (what, f) => { let t = null; return Promise.race([Promise.resolve().then(f), new Promise(r => { t = setTimeout(() => r(null), WAIT_MS); })]).catch(e => { console.warn('bbrun', what, (e && e.message) || e); return null; }).finally(() => clearTimeout(t)); };
const on = () => isHidden('botblitz');
/** the next number of this player · null = this run has its number already */
async function numberOf(pid, key, now) {
  let before = null, again = false; const t = await ref(`bbrun/n/${pid}`).transaction(cur => { again = !!(cur && cur.k === key); before = cur; return again ? undefined : { n: ((cur && cur.n) || 0) + 1, k: key, at: (cur && cur.at) || now }; });
  return again || !t.committed ? null : { num: ((before && before.n) || 0) + 1, last: (before && before.k) || '' };
}
async function prune(pid, now) { const drop = toDrop((await val(`bbrun/x/${pid}`)) || {}, now); if (drop.length) await ref().update(Object.fromEntries(drop.flatMap(k => ['x', 'r', 'l'].map(w => [`bbrun/${w}/${pid}/${k}`, null])))); return drop.length; }

/** GO: the row opens; the one before it, still open, is LEFT — `was` = [its match, the tick he was at], when the phone could still say it */
export const opened = ({ pid, key, go, sd, rs, was, now }) => (on() && pid ? safe('go', async () => {
  const N = await numberOf(pid, key, now); if (!N) return; const at = Array.isArray(was) && typeof was[0] === 'string' && typeof was[1] === 'number' && was[1] > 0 && N.last.includes(`_${was[0]}_`) ? Math.min(1e6, Math.floor(was[1])) : 0;   // (read BEFORE the transaction: what a phone sent may throw)
  await ref().update({ [`bbrun/x/${pid}/${key}`]: go, [`bbrun/r/${pid}/${key}`]: openRow({ num: N.num, go, sd, rs, commit: commit() }) });
  if (N.last) await ref(`bbrun/r/${pid}/${N.last}`).transaction(cur => (cur == null ? null : cur.st !== 'open' ? undefined : { ...cur, st: 'left', ...(at ? { lt: at } : {}) }));
  await prune(pid, now);
}) : null);
/** what the phone said about itself, with its END (a note) */
export const noted = ({ pid, key, ph }) => { let p = null; try { p = on() && pid ? phoneOf(ph) : null; } catch { /* nonsense: no note */ } return p ? safe('phone', () => ref(`bbrun/r/${pid}/${key}`).transaction(cur => (cur == null ? null : { ...cur, ph: p }))) : null; };
/** THE END: the judge's answer + what the watcher saw. Once: a closed row stays as it is */
export const closed = ({ pid, key, node, J, W, off = false, now }) => (on() && pid ? safe('end', async () => {
  const have = await val(`bbrun/r/${pid}/${key}`); if (isClosed(have)) return;
  const N = have ? null : await numberOf(pid, key, now), l = typeof node.l === 'string' && node.l.length <= (J && J.ok ? 200_000 : REFUSED_LOG) ? node.l : '';
  await ref().update({ [`bbrun/x/${pid}/${key}`]: (have && have.go) || Number(node.go) || now, [`bbrun/l/${pid}/${key}`]: l });
  await ref(`bbrun/r/${pid}/${key}`).transaction(cur => (isClosed(cur) ? undefined : closeRow(cur, { num: N ? N.num : 0, go: node.go, sd: node.sd, rs: node.rs, commit: commit(), J, W, l, off, now })));
}) : null);
/** its score is on the board: judged (or released by the owner) → counted · `st` 'shut' = THE DOOR was closed when it was to be counted · 'refused' = the owner said no */
export const settled = ({ pid, key, st = 'counted' }) => (on() && pid ? safe(st, () => ref(`bbrun/r/${pid}/${key}`).transaction(cur => (cur == null ? null : (st === 'counted' ? ['judged', 'held', 'off'] : ['judged', 'held', 'open', 'left', 'off']).includes(cur.st) ? { ...cur, st } : undefined))) : null);

/** THE DAY'S CLOSE (api/daily.js): past 30 days + past 200, for the players who no longer come. The index alone is read */
export async function sweepKept({ now = Date.now() } = {}) {
  if (!(await claimDay('bbrun', streakDay(now), now))) return { n: 0 }; const up = {}; let n = 0;
  for (const [pid, ix] of Object.entries((await val('bbrun/x')) || {})) for (const k of toDrop(ix, now)) { n++; for (const w of ['x', 'r', 'l']) up[`bbrun/${w}/${pid}/${k}`] = null; }
  if (n) await ref().update(up); return { n };
}

// ---- THE OWNER's (/admin alone)

/** who is who, in the order of their first run: { pid → { id: BEN | A | B …, nm } } */
async function names(owner) {
  const all = (await val('bbrun/n')) || {}, L = Object.entries(all).sort((a, b) => a[1].at - b[1].at || (a[0] < b[0] ? -1 : 1)); let i = 0; const M = new Map();
  for (const [pid] of L) { const me = pid === owner; M.set(pid, { id: me ? 'BEN' : i < 26 ? String.fromCharCode(65 + i++) : `P${i++}`, nm: String((await val(`profiles/${pid}/n`)) || '?').slice(0, 24) }); }
  return M;
}
/** the line per player */
export async function keptLines(owner, now = Date.now()) {
  const M = await names(owner), out = []; for (const [pid, who] of M) { const rows = Object.values((await val(`bbrun/r/${pid}`)) || {}); if (rows.length) out.push({ ...who, me: pid === owner ? 1 : 0, last: Math.max(...rows.map(r => r.go)), ...lineOfPlayer(rows, now) }); }
  return out;
}
/** one answer of the server is about 4.5 MB at most: a page is this many letters of rows + logs */
export const PAGE = 2_500_000;
/** SAVE TEST RUNS, page by page: every row with its log, oldest first · `at` = how many were handed out before. No pid, uid, secret, ticket, room or match in it */
export async function keptPage(owner, at = 0, now = Date.now(), page = PAGE) {
  const M = await names(owner), all = []; for (const [pid, who] of M) for (const [key, r] of Object.entries((await val(`bbrun/r/${pid}`)) || {})) all.push({ pid, key, who, r });
  all.sort((a, b) => a.r.go - b.r.go || (a.key < b.key ? -1 : 1)); const out = []; let size = 0, i = Math.max(0, Math.floor(Number(at) || 0));
  for (; i < all.length; i++) {
    const { pid, key, who, r } = all[i], cost = (Number(r.lb) || 0) + 1500; if (out.length && size + cost > page) break; size += cost;
    // (a run whose count went through while its row was not told: the record of the count says so)
    let st = stateOf(r, now); if (st === 'judged' && (await val(`results/${key}/st`).catch(() => null)) === 'done') st = 'counted';
    out.push({ who: who.id, nm: who.nm, ...r, st, l: r.lb ? (await val(`bbrun/l/${pid}/${key}`)) || '' : '' });
  }
  return { rows: out, next: i < all.length ? i : null, of: all.length };
}
export { OPEN_MS };
