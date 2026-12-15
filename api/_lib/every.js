// DFIX5 — EVERYONE ON SCORES, the server half (js/core/every.js = the pure rules; docs/progression.md "EVERYONE ON SCORES"):
//   dly/{game}/{day}/t   the day's top counting finishers (≤ TOP_KEEP — one small node, ONE transaction per counting finish)
//   dly/{game}/{day}/e/{pid}   a cartridge's EXTRA for a finished run, from the SERVER's own record (COAST CLEAR: { sp: spots } — the spot icons;
//                              never the phone's claim) — written at the finish, for every finish (counted or not)
//   ensureTop(cart, base)   the node, built ONCE from r/ − x/ for a day that had finishers before DFIX5 (the deploy day) — else as stored
//                           (a TIE DAILY's: rebuilt once with its times — below)
//   addTop(cart, base, …)   a counting finish → its row in (a retried finish = the same node)
//   extraOf(cart, …)        a run's extra (stored; a run finished before DFIX5 → computed from its record once + stored)
// THE PASSWORD TIE-BREAK (the owner, Dec 15 — docs/password.md "THE TIE-BREAK"): a cartridge with a `tie({ record, startedAt })` hook (THE
// PASSWORD: the verified run time) is a TIE DAILY — its rows carry `t`; its node is REBUILT ONCE from the day's stored records the first time
// this code reads it (the deploy day's rows had no times, and were cut by the old order): every counting score + its own record's time, marked
// `tk`. Idempotent (a second run = the same node); an older deploy's write drops the mark → rebuilt again; a finish that lands meanwhile stays.
//   tiesOf(cart, starts, records)   { pid: { t, at } } from the day's s/ + p/ (PURE but for the hook)
// Server-only nodes (the rules' default deny). Never throws into a finish: the caller catches.
import { ref, val } from './fb.js';
import { topRows, insertTop, buildTop, retieTop, tied, TOP_KEEP } from '../../js/core/every.js';

/** a run's tie key from the cartridge's own hook — never a throw (a record it can't read = no time: the row sorts after the timed ones) */
export function tieKey(cart, record, startedAt, data = null) {
  if (!cart || typeof cart.tie !== 'function' || !record) return null;
  try { const k = cart.tie({ record, startedAt, data }); return k && Number.isFinite(Number(k.t)) ? { t: Number(k.t), ...(Number.isFinite(Number(k.at)) ? { at: Number(k.at) } : {}) } : null; } catch { return null; }
}
/** the day's tie keys: every record that has one (s/ = the starts, p/ = the records) */
/** a tie daily whose hook needs the day's data (`tieData` — COAST CLEAR's board: its replay) → that data, else null (THE PASSWORD's needs none) */
export const tieDataOf = (cart, day) => (cart && cart.tieData && typeof cart.load === 'function' && day ? Promise.resolve(cart.load(day)).catch(() => null) : Promise.resolve(null));
/** THE PLAYERS' PASS — a tie key where only the day is at hand (`today`: yours + your friends'): the data loaded first when the hook needs it */
export async function tieKeyOn(cart, record, startedAt, day) { return tieKey(cart, record, startedAt, await tieDataOf(cart, day)); }
export function tiesOf(cart, starts, records, data = null) {
  const out = {};
  for (const [pid, rec] of Object.entries(records || {})) { const k = tieKey(cart, rec, starts && starts[pid], data); if (k) out[pid] = k; }
  return out;
}

/** a run's extra (COAST CLEAR's spots) from the stored node — or, for a run finished before DFIX5, from its record (computed once, stored) */
export async function extraOf(cart, base, pid, { day, now = Date.now() } = {}) {
  if (!cart || typeof cart.extra !== 'function') return null;
  const got = await val(`${base}/e/${pid}`);
  if (got != null) return got;
  const [record, startedAt] = await Promise.all([val(`${base}/p/${pid}`), val(`${base}/s/${pid}`)]);
  if (!record) return null;
  const data = cart.load ? await cart.load(day, now) : null;
  const e = cart.extra({ record, data, startedAt, day });
  if (e) await ref(`${base}/e/${pid}`).set(e);
  return e || null;
}

/** the day's kept top (sorted rows) — built once from the day's scores when the node is missing but the day has counting finishers */
export async function ensureTop(cart, base, { day, now = Date.now() } = {}) {
  const t = await val(`${base}/t`);
  const tie = typeof cart.tie === 'function';
  if (t && (!tie || tied(t))) return topRows(t, cart.better);
  const n = Number(await val(`${base}/n`)) || 0;
  if (!n && !t) return [];
  // (THE FRESH-EYES REVIEW #4: a hook that needs the day's data (COAST CLEAR's board) and could not get it never MARKS a node — the rows stay as they
  //  are (or are built untimed, unmarked) and the next read tries the rebuild again)
  const data = tie && cart.tieData ? await tieDataOf(cart, day) : null;
  if (tie && !(cart.tieData && !data)) {
    // (THE REBUILD: the day's scores + every record's own time — two whole-node reads ONCE a day a tie daily (its first counting finish; the
    //  deploy day: its first read), never again while the mark stands. The transaction builds from the node AS IT IS THEN: a row a finish put
    //  in since the reads is kept)
    const [r, x, e, s, p] = await Promise.all([val(`${base}/r`), val(`${base}/x`), val(`${base}/e`), val(`${base}/s`), val(`${base}/p`)]);
    const src = { scores: r || {}, notCounted: x || {}, extras: e || {}, ties: tiesOf(cart, s || {}, p || {}, data) };
    const tx = await ref(`${base}/t`).transaction(cur => (tied(cur) ? undefined : retieTop(cur, src, cart.better, TOP_KEEP)));
    return topRows(tx.snapshot.val() || retieTop(t, src, cart.better, TOP_KEEP), cart.better);
  }
  if (t) return topRows(t, cart.better);   // (a tie daily whose data was missing: as stored, unmarked — rebuilt at the next read)
  const [r, x, e] = await Promise.all([val(`${base}/r`), val(`${base}/x`), val(`${base}/e`)]);
  const built = buildTop(r || {}, x || {}, e || {}, cart.better, TOP_KEEP);
  // (the runs of the kept rows finished before DFIX5: their extra from their records, once)
  if (typeof cart.extra === 'function') {
    for (const row of built.rows) if (!row.e) { const ex = await extraOf(cart, base, row.k, { day, now }).catch(() => null); if (ex) row.e = ex; }
  }
  const tx = await ref(`${base}/t`).transaction(cur => (cur ? undefined : built));
  return topRows(tx.snapshot.val() || built, cart.better);
}

/** a COUNTING finish → its row in the day's top (ONE transaction; the backfill first, so no earlier finisher is lost) */
export async function addTop(cart, base, { pid, score, at, t = null, e = null, day, now = Date.now() }) {
  await ensureTop(cart, base, { day, now });
  await ref(`${base}/t`).transaction(cur => insertTop(cur, { k: pid, s: score, at, ...(t != null ? { t } : {}), ...(e ? { e } : {}) }, cart.better, TOP_KEEP));
}
