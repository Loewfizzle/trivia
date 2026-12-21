// THE DAY'S CLOSE (DFIX2 — FABLE REVIEW #2, finding 2 → Ben's decision 2): PENTHOUSE is decided ONCE a day is OVER, against the day's FINAL
// counting finishers — never at finish time (the day's best early finisher could never win it; whoever was rank 1 the moment n reached 50 kept
// it). No cron: the first /api/daily `start` / `today` after 4 am Eastern closes every unclosed day it finds (yesterday back to LOOK_BACK days —
// a week with no traffic closes its days on the next call), each ONCE:
//   dly/{game}/{day}/c = { at, st: 'busy' | 'done', n?, w?: [pid…] }   ← the close marker (a transaction claims it; a 'busy' older than STALE_MS
//                                                                        is retaken — a closer that died mid-way); server-only (the rules' default deny)
//   the winners (core/daily.js#penthouseWinners — rank ≤ max(1, ⌊n / 100⌋) of n ≥ 50 counting finishers, ties at the cutoff all win) each get
//   progress.js#penthouseStep inside ONE pstats transaction (idempotent by m/ph_<game>_<day>: two racing closers → one grant), then bumpOwners.
//   The player sees it on their next visit — the card-earned moment the `me` call already plays for a reward found waiting.
// Cost: a memo per warm function (CLOSED) — the first call of a day on an instance reads LOOK_BACK markers per live daily; nothing after.
import { noCountSet } from './nocount.js';
import { ref, val } from './fb.js';
import { bumpOwners } from './owners.js';
import { founderOpen } from './founder.js';
import { dailyOf, penthouseWinners } from '../../js/core/daily.js';
import { penthouseStep } from '../../js/core/progress.js';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';

export const LOOK_BACK = 7;
export const STALE_MS = 10 * 60_000;
const CLOSED = new Set();
export const forgetClosed = () => CLOSED.clear();

/** every unclosed day among `games`' last LOOK_BACK days (yesterday first) closed → [{ game, day, n, winners }] for the days THIS call closed */
export async function closeDays({ games, now = Date.now() }) {
  const today = streakDay(now), jobs = [];
  // (CITY D — SCORES SHOWS INSTANTLY: the (game, day) closes are independent — each claims its own dly/{g}/{day}/c — so they run SIDE BY SIDE;
  //  one after another they were ~21 serial database trips on a fresh function, the bulk of a cold `today`)
  for (const game of games || []) {
    for (let back = 1; back <= LOOK_BACK; back++) {
      const day = dayOf(dayNum(today) - back), key = `${game}|${day}`;
      if (CLOSED.has(key)) continue;
      jobs.push(closeDay({ game, day, now }).catch(() => null).then(r => {
        if (r === null) return null;                              // (a read failed: try again on the next call)
        CLOSED.add(key);
        return r.closed ? r : null;
      }));
    }
  }
  return (await Promise.all(jobs)).filter(Boolean);
}

/**
 * THE DROP A — THE SWEEP of runs left in flight (a cartridge with `abandon` — THE DROP): yesterday's (once, at its close: only the runs that can
 * never come back) and the day before's (its run window — DFIX1's "until 4 am the day after" — is over: every unfinished run) are scored at
 * their last checkpoint through `settle` (api/daily.js#settleRun — the finish's own path). A memo per warm function; the starters' keys read
 * once a day (cheap at this size — dly/ cleanup before ~500 a day: the BEFORE-PUBLIC list).
 */
const SWEPT = new Map();   // key → its sweep (THE BUG HUNT, Dec 21: a second call WAITS for a sweep still running — it settled the places + crowned the week without those runs)
export const forgetSwept = () => SWEPT.clear();
export async function sweepRuns({ games, now = Date.now(), settle }) {
  const today = streakDay(now), out = [];
  // (CITY D: each daily's sweep + its two days + its prune days side by side — independent nodes; a day's own runs still settle one by one)
  await Promise.all((games || []).map(async game => {
    const cart = dailyOf(game);
    if (!cart || !(cart.abandon || cart.judged) || typeof settle !== 'function') return;
    await Promise.all([1, 2].map(async back => {
      const day = dayOf(dayNum(today) - back), key = `${game}|${day}|${back}`;
      if (SWEPT.has(key)) { await SWEPT.get(key); return; }
      let over = null;
      SWEPT.set(key, new Promise(r => { over = r; }));
      try {
        const [starts, scores] = await Promise.all([val(`dly/${game}/${day}/s`), val(`dly/${game}/${day}/r`)]);
        for (const pid of Object.keys(starts || {})) {
          if (scores && scores[pid] != null && !cart.tries) continue;   // (DAILY A: a `tries` cartridge's later try may still be open)
          // (yesterday: settleRun scores only a run that can't come back; the day before: its window is over — the next run can't resume it)
          const r = await settle({ pid, cart, day, now, today, force: back === 2 }).catch(() => null);
          if (r) out.push({ game, day, pid, score: r.score });
        }
      } catch { SWEPT.delete(key); } finally { over(); }
    }));
    // THE PRUNE (THE DROP A's add-on — the cost check): once a day's board is final (2 days on: its run window over, every run swept above) the
    // cartridge keeps only what the boards + the anti-cheat need — its own `pr` marker makes each step once; a memo per warm function
    if (cart.prune) {
      const days = [];
      for (let back = 2; back <= (cart.pruneDays || 9); back++) days.push(back);
      await Promise.all(days.map(async back => {
        const day = dayOf(dayNum(today) - back), key = `${game}|${day}|prune`;
        if (SWEPT.has(key)) return;
        SWEPT.set(key, null);
        await cart.prune({ day, back, now }).catch(() => { SWEPT.delete(key); });
      }));
    }
  }));
  return out;
}

/**
 * THE ONE DAY LINE (FR7 FIXES C — S2): a COUNTING finish that lands on a day ALREADY CLOSED (a run started before 4 am, finished after — the
 * close ran on the first call after the turn and left it out) RE-RANKS that day ONCE more: penthouseStep is idempotent (m/ph_<game>_<day>), so
 * this can only ADD a PENTHOUSE (the late 50th finisher opening the day, a late better score), never take one away — the marker's winners are
 * the UNION. A day not closed yet is left to its close. → { game, day, reranked, n, winners (all of them), added } | null (not closed)
 */
export async function recloseDay({ game, day, now = Date.now() }) {
  const base = `dly/${game}/${day}`;
  const cur = await val(`${base}/c`);
  if (!cur || cur.st !== 'done') return null;
  const [scores, gated] = await Promise.all([val(`${base}/r`), val(`${base}/x`)]);
  const counting = {};
  const nc = await noCountSet(now);   // (CITY I — DON'T COUNT: a flagged account is not in THE PENTHOUSE's count, nor its winners — api/_lib/nocount.js)
  for (const [pid, v] of Object.entries(scores || {})) if (!(gated && gated[pid]) && !nc.has(pid)) counting[pid] = v;
  const cart = dailyOf(game);
  const now1 = penthouseWinners(counting, (cart && cart.better) || 'high');
  const had = new Set(Array.isArray(cur.w) ? cur.w : []);
  const added = now1.filter(pid => !had.has(pid));
  if (added.length) {
    const fOpen = await founderOpen(now).catch(() => false);
    for (const pid of added) {
      let got = null;
      await ref(`pstats/${pid}`).transaction(s => { got = penthouseStep(s, { game, day, now, founderOpen: fOpen }); return got.skip ? undefined : got.next; });
      if (got && !got.skip) await bumpOwners(got.items, false, got.ach).catch(() => {});
    }
  }
  const w = [...had, ...added], n = Object.keys(counting).length;
  await ref(`${base}/c`).update({ n, ...(w.length ? { w } : {}), ra: now });
  return { game, day, reranked: true, n, winners: w, added };
}

/** one day of one daily: claim its marker, rank its counting finishers, grant the winners → { game, day, closed, n, winners } */
export async function closeDay({ game, day, now = Date.now() }) {
  const base = `dly/${game}/${day}`;
  const cur = await val(`${base}/c`);
  if (cur && (cur.st === 'done' || (cur.st === 'busy' && now - Number(cur.at || 0) < STALE_MS))) return { game, day, closed: false };
  const tx = await ref(`${base}/c`).transaction(c => (c && (c.st === 'done' || (c.st === 'busy' && now - Number(c.at || 0) < STALE_MS)) ? undefined : { at: now, st: 'busy' }));
  if (!tx.committed) return { game, day, closed: false };
  const [scores, gated] = await Promise.all([val(`${base}/r`), val(`${base}/x`)]);
  const counting = {};
  const nc = await noCountSet(now);   // (CITY I — DON'T COUNT: a flagged account is not in THE PENTHOUSE's count, nor its winners — api/_lib/nocount.js)
  for (const [pid, v] of Object.entries(scores || {})) if (!(gated && gated[pid]) && !nc.has(pid)) counting[pid] = v;
  const cart = dailyOf(game);
  const winners = penthouseWinners(counting, (cart && cart.better) || 'high');
  const n = Object.keys(counting).length;
  if (winners.length) {
    const fOpen = await founderOpen(now).catch(() => false);
    for (const pid of winners) {
      let got = null;
      await ref(`pstats/${pid}`).transaction(s => { got = penthouseStep(s, { game, day, now, founderOpen: fOpen }); return got.skip ? undefined : got.next; });
      if (got && !got.skip) await bumpOwners(got.items, false, got.ach).catch(() => {});
    }
  }
  await ref(`${base}/c`).set({ at: now, st: 'done', n, ...(winners.length ? { w: winners } : {}) });
  return { game, day, closed: true, n, winners };
}
