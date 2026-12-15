// DFIX5 — EVERYONE ON SCORES (the owner, Nov 14: "show everyone playing the dailies, friends or not" — docs/progression.md "EVERYONE ON SCORES").
// PURE (server + client + the unit tests): the day's TOP counting finishers of one daily, kept as ONE small node beside the day's data —
//   dly/{game}/{day}/t = { v: 1, tk?: TIE_V, rows: [{ k: pid, s: score, t?: the TIE TIME, at?: finish time, e?: the cartridge's extra (COAST CLEAR: { sp: spots }) }] }
// best first, at most TOP_KEEP rows; updated by ONE transaction at every COUNTING finish (api/daily.js#finishRun → _lib/every.js#addTop) —
// never a scan per request. A same-day profile (THE THROWAWAY GATE) and a run before the reset epoch never count, so never enter it.
// THE ORDER: the daily's own number + its `better` ('low' — COAST CLEAR's time, THE DROP's packed number per its row — or 'high'); a TIE →
// THE TIE TIME `t` where the daily has one (THE PASSWORD TIE-BREAK, the owner, Dec 15: the FASTER RUN — the server's own run time in ms, its
// start stamp → its finish stamp, never a phone's claim; api/_lib/pw.js#tie — lower first, a row without one AFTER one with one), then the
// EARLIER finish (a row from before DFIX5 — no `at` — after the timed ones), then the pid. ONE compare for every list that shows a place:
// cmpTie (the steps before the pid — 0 = a full tie) + cmpRows (cmpTie, then the pid) — js/core/tie-order.js; YOUR TABLE sorts with the same two.
// `tk` = the node's rows carry their tie times (api/_lib/every.js#ensureTop rebuilds a tie daily's node ONCE from the stored records — retieTop).
// Every rank is that row's place in the WHOLE kept list — distinct places (the ties are broken), so "4TH OF 12" is exact inside the top.

export const TOP_KEEP = 50;   // the kept rows (SHOW ALL lists up to these)
export const TOP_SHOW = 10;   // the rows a panel shows before SHOW ALL

/** the mark a node carries once its rows hold their tie times (a new tie rule = a new number: every kept node is rebuilt once more) */
export const TIE_V = 1;

// (THE ONE ORDER lives in its own small module — js/core/tie-order.js: YOUR TABLE's rules (today-logic.js, in the title's preload) import the
//  compare alone, never this whole file)
import { cmpTie, cmpRows, num } from './tie-order.js';
export { cmpTie, cmpRows };
/** a tie key as stored: { t?, at? } — a time is a whole, non-negative number of ms */
const tieOf = r => { const t = num(r && r.t), at = num(r && r.at); return { ...(t != null && t >= 0 ? { t } : {}), ...(at != null ? { at } : {}) }; };
const clean = r => {
  const s = num(r && r.s);
  if (!r || typeof r.k !== 'string' || !r.k || s == null) return null;
  return { k: r.k, s, ...tieOf(r), ...(r.e && typeof r.e === 'object' ? { e: r.e } : {}) };
};
/** the node's own marks, kept across a write (`tk` — the rows carry their tie times) */
const marks = node => (node && Number(node.tk) > 0 ? { tk: Number(node.tk) } : {});
/** a stored node → its rows, sorted + cut (a broken node reads as empty — never a throw) */
export function topRows(node, better = 'high', keep = TOP_KEEP) {
  const rows = (node && Array.isArray(node.rows) ? node.rows : node && node.rows && typeof node.rows === 'object' ? Object.values(node.rows) : []).map(clean).filter(Boolean);
  const seen = new Set();
  return rows.sort(cmpRows(better)).filter(r => (seen.has(r.k) ? false : (seen.add(r.k), true))).slice(0, keep);
}
/** ONE counting finish into the node (the transaction's body): the player's row replaced (a retried finish = the same node), sorted, cut */
export function insertTop(node, row, better = 'high', keep = TOP_KEEP) {
  const r = clean(row);
  const rows = topRows(node, better, Infinity).filter(x => !r || x.k !== r.k);
  if (r) rows.push(r);
  return { v: 1, ...marks(node), rows: rows.sort(cmpRows(better)).slice(0, keep) };
}
/** THE BACKFILL (a day that had finishers before DFIX5): the node built once from the day's scores (r/), less the non-counting ones (x/);
 *  `ties` = { pid: { t?, at? } } — a tie daily's verified times from its stored records (retieTop) */
export function buildTop(scores, notCounted, extras = {}, better = 'high', keep = TOP_KEEP, ties = null) {
  const rows = Object.entries(scores || {}).filter(([k, s]) => num(s) != null && !(notCounted && notCounted[k])).map(([k, s]) => ({ k, s: Number(s), ...(ties && ties[k] ? tieOf(ties[k]) : {}), ...(extras && extras[k] ? { e: extras[k] } : {}) }));
  return { v: 1, rows: rows.sort(cmpRows(better)).slice(0, keep) };
}
/**
 * THE PASSWORD TIE-BREAK — THE REBUILD (PURE, idempotent — run twice = the same node): a tie daily's kept rows built again from what the day
 * STORES — every counting score (r/ less x/) with its tie time from its own record (`ties`), sorted by THE ONE ORDER, cut, MARKED (`tk`).
 * A kept row's time / `at` / extra stay where the records give none; a row the node holds that the scores read doesn't (a finish that landed after
 * that read) stays as it is — nothing is ever dropped by a rebuild but a non-counting result.
 *   node = the stored node (or null) · src = { scores, notCounted, extras, ties }
 */
export function retieTop(node, { scores = {}, notCounted = {}, extras = {}, ties = {} } = {}, better = 'high', keep = TOP_KEEP) {
  const had = new Map(topRows(node, better, Infinity).map(r => [r.k, r]));
  const rows = buildTop(scores, notCounted, extras, better, Infinity, ties).rows.map(r => { const o = had.get(r.k) || {}; had.delete(r.k); return { ...r, ...(r.t == null && o.t != null ? { t: o.t } : {}), ...(r.at == null && o.at != null ? { at: o.at } : {}), ...(!r.e && o.e ? { e: o.e } : {}) }; });
  for (const o of had.values()) if (!(notCounted && notCounted[o.k])) rows.push(o);
  return { v: 1, tk: TIE_V, rows: rows.sort(cmpRows(better)).slice(0, keep) };
}
/** has this node its tie times? (a tie daily's node without the mark is rebuilt once — an older deploy's write drops the mark: rebuilt again) */
export const tied = node => !!node && Number(node.tk) === TIE_V;
/** CITY I — DON'T COUNT (PURE): the day's kept rows without the flagged accounts (the owner's /admin — api/_lib/nocount.js) — every place below
 *  them moves up; the viewer's OWN row stays when the viewer is the flagged one (it sees no change of its own) */
export const dropFlagged = (rows, flagged, viewer = null) => (!flagged || !flagged.size ? rows || [] : (rows || []).filter(r => r.k === viewer || !flagged.has(r.k)));
/** CITY I — DON'T COUNT (PURE): the N of "Nth OF N" less the flagged accounts that counted today (`finished` = those flagged pids with a counting
 *  finish), never below the viewer's own place */
export const countWithout = (n, finished, place = 0) => Math.max(0, (Number(n) || 0) - (finished || 0), place || 0);
/** a player's place in the kept list (1-based) | null (not in it) */
export const placeIn = (rows, pid) => { const i = (rows || []).findIndex(r => r.k === pid); return i < 0 ? null : i + 1; };
/** a TIE daily's ticket place for a counting finisher PAST the kept top (a day of more than TOP_KEEP): the finishers strictly better + 1 (the
 *  histogram — a score only), never above the kept rows: every one of them is ahead by THE ONE ORDER. Players past the kept top on the SAME
 *  score still share that place (the histogram holds no times).   better = strictly better · kept = the kept rows (the flagged ones out) */
export const placePast = (better, kept, flaggedAbove = 0) => Math.max((Number(better) || 0) + 1 - (flaggedAbove || 0), (Number(kept) || 0) + 1);

/**
 * THE EVERYONE VIEW one player gets (api/daily.js `every`): the first `limit` rows (+ the caller's own row when below them), each with its
 * PLACE; the scores only once the caller has finished that daily (the YOUR TABLE rule — "play it to see their scores"); friends marked; the
 * hidden profiles (the boards' opt-out) left out of the list (their places stay — the list never re-ranks around them).
 *   rows: the kept rows · { pid, friends: Set, played, hidden: Set, limit }
 *   → { list: [{ k, rank, s?, e?, t?, me?, f? }], mine: { rank, s?, e?, t? } | null, more }   (more = how many rows SHOW ALL would list; `t` = a tie
 *   daily's run time — THE PLAYERS' PASS: THE PASSWORD shows it on every row — only once the caller has played, as the score)
 */
export function everyView(rows, { pid = null, friends = new Set(), played = false, hidden = new Set(), limit = TOP_SHOW } = {}) {
  const all = (rows || []).map((r, i) => ({ r, rank: i + 1 })).filter(x => !hidden.has(x.r.k));
  const face = ({ r, rank }) => ({ k: r.k, rank, ...(played ? { s: r.s, ...(r.e ? { e: r.e } : {}), ...(r.t != null ? { t: r.t } : {}) } : {}), ...(r.k === pid ? { me: 1 } : {}), ...(friends.has(r.k) && r.k !== pid ? { f: 1 } : {}) });
  const list = all.slice(0, limit).map(face);
  const meAt = all.findIndex(x => x.r.k === pid);
  const mine = meAt >= limit ? face(all[meAt]) : null;
  return { list, mine, more: all.length };
}

/** TODAY's ticket line (the everyone place among the day's COUNTING finishers): "4TH OF 12 TODAY" */
export function everyPlaceLine(place, of, ordinal) {
  if (!(place > 0) || !(of > 0)) return '';
  return `${ordinal(place)} OF ${Math.max(of, place)} TODAY`;
}
