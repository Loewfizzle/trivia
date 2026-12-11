// THE RECOUNT (DAILY RUNS COUNT ON THE BOARDS — the owner, Dec 7; docs/games/plan.md + docs/progression.md "DAILY RUNS ON THE PER-RUN BOARDS"):
// ONE owner-only /admin action (api/admin.js `dailyRecount` — the build machine has no server key, so it runs here, on Vercel). For FREEFALL,
// JAYWALK and HIGH RISE it walks the stored daily days (today back RECOUNT_DAYS) and, for every CLOSED, COUNTED try WHOSE PROOF IS STILL STORED
// (the legs / nodes are pruned after PROOF_DAYS = 7 — daily-close.js#sweepRuns), RE-JUDGES it from that proof with the SAME judge + rule set (the
// cartridge's `rejudge` — never the stored score) and credits it on the game's per-run board through the ONE writer (daily-board.js#creditRun:
// the record only where it beats what's there, THE AVERAGE + the cards once a try). SKIPPED: a try whose proof is gone (never an un-replayed
// score) · a HELD try (it waits for /admin's RELEASE — a released one counts) · a refused one · a day that never counted (THE THROWAWAY GATE / THE
// RESET EPOCH). NEVER XP, the streak, daily points or any daily record. IDEMPOTENT (a credited try's key — pstats.dr — makes a second tap change
// nothing), CHUNKED (a time budget a call; the answer's `cursor` resumes where it stopped), every chunk AUDITED by its caller.
import { val } from './fb.js';
import { SERVER_CARTS } from './dailies.js';
import { creditRun, dayCounts } from './daily-board.js';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';

export const RECOUNT_GAMES = Object.freeze(['freefall', 'jaywalk', 'highrise', 'sideways']);   // (THE SIDEWAYS DAILY A: + SIDEWAYS — its tries' rejudge)
/** how far back the walk looks — every day whose proof may still be stored (PROOF_DAYS 7 + THE PRUNE's 3 days' slack) and a few more, reported as gone */
export const RECOUNT_DAYS = 14;
export const RECOUNT_BUDGET_MS = 9000;   // (api/admin.js's function has 15 s: a chunk stops starting new players after this)
const zero = () => ({ days: 0, judged: 0, credited: 0, raised: 0, gone: 0, held: 0, refused: 0, uncounted: 0 });

/** a cursor from a phone's echo (owner-only — still never trusted past its shape) → { g, k, p } */
export function cleanCursor(c) {
  const g = Math.max(0, Math.floor(Number(c && c.g) || 0)), k = Math.max(0, Math.floor(Number(c && c.k) || 0));
  const p = c && typeof c.p === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(c.p) ? c.p : null;
  return { g: Math.min(g, RECOUNT_GAMES.length), k: Math.min(k, RECOUNT_DAYS + 1), p };
}

/**
 * ONE CHUNK of THE RECOUNT from `cursor` ({ g: the game's index, k: days back from today, p: the last player done on that day }) →
 * { done, cursor (the next call's), counts: { [game]: { days, judged, credited, raised, gone, held, refused, uncounted } } } — this chunk's own counts
 */
export async function recountChunk({ cursor = null, now = Date.now(), budgetMs = RECOUNT_BUDGET_MS, clock = Date.now } = {}) {
  const t0 = clock(), today = streakDay(now), counts = {};
  let { g, k, p } = cleanCursor(cursor);
  for (; g < RECOUNT_GAMES.length; g++, k = 0, p = null) {
    const game = RECOUNT_GAMES[g], cart = SERVER_CARTS[game], C = (counts[game] ||= zero());
    if (!cart || typeof cart.rejudge !== 'function') continue;
    for (; k <= RECOUNT_DAYS; k++, p = null) {
      const day = dayOf(dayNum(today) - k), base = `dly/${game}/${day}`;
      const recs = (await val(`${base}/p`)) || {};
      const pids = Object.keys(recs).sort();
      if (!pids.length) continue;
      if (p == null) C.days++;
      const pruned = Number(await val(`${base}/pr`)) >= 1;
      for (const pid of pids) {
        if (p != null && pid <= p) continue;
        if (clock() - t0 > budgetMs) return { done: false, cursor: { g, k, p }, counts };
        await recountOne({ game, cart, day, pid, record: recs[pid], pruned, now, C });
        p = pid;
      }
    }
  }
  return { done: true, cursor: null, counts };
}

/** one player's day: each closed try re-judged + credited (or counted as skipped) */
async function recountOne({ game, cart, day, pid, record, pruned, now, C }) {
  const closed = (record && record.t ? Object.values(record.t).filter(t => t && Number.isFinite(t.e)) : record && record.e ? [record] : []);
  if (!closed.length) return;
  if (!(await dayCounts(pid, game, day))) { C.uncounted += closed.length; return; }
  if (pruned) { for (const t of closed) { if (t.hh) C.held++; else C.gone++; } return; }
  for (const x of await cart.rejudge({ day, record })) {
    if (x.hh) { C.held++; continue; }                                   // (stored HELD: it waits for /admin's RELEASE)
    if (x.gone) { C.gone++; continue; }                                 // (the proof is gone: never an un-replayed score)
    C.judged++;
    if (x.r.bad) { C.refused++; continue; }
    // (the re-judge finds it too perfect where the stored try was never held: held, conservatively — a RELEASED try is the owner's call, kept)
    if (x.r.hh && !x.rl) { C.held++; continue; }
    const { hh, ...r } = x.r;
    void hh;
    const c = await creditRun({ pid, game, day, i: x.i, run: r, now });
    if (!c.skip) { C.credited++; if (c.pbs && c.pbs.length) C.raised++; }
  }
}

/** the /admin line of a game's counts: "FREEFALL · 7 days · 41 tries re-judged · 3 bests raised · 12 skipped (no proof) …" */
export function recountLine(game, c) {
  const name = (SERVER_CARTS[game] && SERVER_CARTS[game].name) || game.toUpperCase();
  const n = (v, one, many = `${one}s`) => `${v} ${v === 1 ? one : many}`;
  return [name, n(c.days, 'day'), `${n(c.judged, 'try', 'tries')} re-judged`, `${c.credited} credited`, `${n(c.raised, 'best')} raised`,
    `${c.gone} skipped (no proof)`, ...(c.held ? [`${c.held} held`] : []), ...(c.refused ? [`${c.refused} refused`] : []), ...(c.uncounted ? [`${c.uncounted} not counted`] : [])].join(' · ');
}
/** two chunks' counts added (the page sums a run of chunks) */
export function addCounts(a = {}, b = {}) {
  const out = { ...a };
  for (const [g, c] of Object.entries(b)) { const s = (out[g] ||= zero()); out[g] = Object.fromEntries(Object.keys(zero()).map(k => [k, (s[k] || 0) + (c[k] || 0)])); }
  return out;
}
/** a page's running sum (owner-only — still only numbers, only the three games) */
export function cleanCounts(s) {
  const out = {};
  for (const g of RECOUNT_GAMES) { const c = s && s[g]; if (c && typeof c === 'object') out[g] = Object.fromEntries(Object.keys(zero()).map(k => [k, Math.max(0, Math.floor(Number(c[k]) || 0))])); }
  return out;
}
