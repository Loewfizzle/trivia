// THE PLACE BONUS — the server half (the owner, Dec 18–19 — docs/games/plan.md "THE DAILIES — PLACE BONUS + NO CAP"; the pure rule:
// js/core/daily-points.js#placesOf + #placeStep; docs/progression.md "THE PLACE BONUS"). Each daily, each day from PLACE_FROM: 1st +15 · 2nd +10 ·
// 3rd +5 in the daily's OWN board order (the day's kept top — api/_lib/every.js#ensureTop: THE ONE ORDER, every tie-break in it), COUNTED results
// only (the top holds no same-day / held / pre-reset run; DON'T COUNT out at the settle), 1st from 2 players · 2nd from 3 · 3rd from 4.
// SETTLED ONCE THE DAY IS OVER — no cron: the first /api/daily `start` / `today` / `week` after 4 am New York (after THE DAY'S CLOSE + the sweep of the
// runs that can't come back, BEFORE the weekly crowning) settles every unsettled day of the last LOOK_BACK days, each ONCE:
//   dly/{game}/{day}/pl = { at, st: 'busy' | 'done', tok, w: { pid: place }, n, rq? }   ← the settle marker (server-only — the rules' default deny)
// A RE-SETTLE (`force`): THE RELEASE of a held day, a counting finish that lands on a day already over (THE ONE DAY LINE), the owner's DON'T COUNT —
// the places of THAT day decided again from its board as it is now: every player's place SET (never added — placeStep), the ones who lost a place
// taken off, so a settle twice = the same numbers. A settle running when another is asked for leaves `rq` → it runs once more before it lets go.
// THE RACE's copy (week/{wk}/r/{pid} — weekly.js#weekPaths) re-written for every player whose place moved. The crown already given NEVER moves (the
// crowning decides a week once — crownStep). The places live in the player's own stats: pstats/{pid}/dp/d/{day}/pb/{game} = { n, p }.
import { settlePublished } from './publish.js';
import { ref, val } from './fb.js';
import { noCountSet } from './nocount.js';
import { ensureTop } from './every.js';
import { dailyOf } from '../../js/core/daily.js';
import { dropFlagged } from '../../js/core/every.js';
import { placesOf, placeStep, weekOfDay, PLACE_FROM } from '../../js/core/daily-points.js';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';

export const LOOK_BACK = 7;
export const STALE_MS = 10 * 60_000;
const SETTLED = new Set();
export const forgetSettled = () => SETTLED.clear();
const forgetWeek = () => import('./week.js').then(m => m.forgetWeek()).catch(() => {});

/** every unsettled, OVER day among `games`' last LOOK_BACK days settled (side by side — each claims its own marker) → [{ game, day, w, n }] settled by THIS call */
export async function settleDays({ games, now = Date.now() }) {
  const today = streakDay(now), jobs = [];
  for (const game of games || []) {
    for (let back = 1; back <= LOOK_BACK; back++) {
      const day = dayOf(dayNum(today) - back), key = `${game}|${day}`;
      if (day < PLACE_FROM || SETTLED.has(key)) continue;
      jobs.push(settleDay({ game, day, now }).then(r => { if (r && r.done) SETTLED.add(key); return r && r.settled ? r : null; }, () => null));
    }
  }
  return (await Promise.all(jobs)).filter(Boolean);
}

/**
 * ONE day of one daily: its places decided from its board, every player's place SET, the marker written → { game, day, settled, done, w, n }.
 * `force` = a RE-SETTLE (the day already settled): decided again from the board as it is now. Never an open day (today or later), never before PLACE_FROM.
 */
export async function settleDay({ game, day, now = Date.now(), force = false }) {
  if (typeof day !== 'string' || day < PLACE_FROM || day >= streakDay(now)) return { game, day, settled: false, done: false };
  const cart = dailyOf(game), base = `dly/${game}/${day}`;
  if (!cart) return { game, day, settled: false, done: true };
  let ask = force, out = { game, day, settled: false, done: false };
  for (let round = 0; round < 3; round++) {
    const tok = `${now}-${Math.random().toString(36).slice(2, 10)}`;
    let was = null;
    // (the claim: a 'done' day only when asked again · a running settle (busy, fresh) is left to finish — asked again, it notes `rq` and runs once more)
    const tx = await ref(`${base}/pl`).transaction(c => {
      was = c;
      const busy = c && c.st === 'busy' && now - Number(c.at || 0) < STALE_MS && Number(c.at || 0) <= now;
      if (busy) return ask && !c.rq ? { ...c, rq: now } : undefined;
      if (c && c.st === 'done' && !ask) return undefined;
      return { at: now, st: 'busy', tok, ...(c && c.w ? { w: c.w } : {}) };
    });
    const mine = tx.committed && tx.snapshot.val() && tx.snapshot.val().tok === tok && tx.snapshot.val().st === 'busy';
    if (!mine) { out.done = !!(tx.snapshot.val() && (tx.snapshot.val().st === 'done' || tx.snapshot.val().rq)); return out; }
    const had = (was && was.w && typeof was.w === 'object') ? was.w : {};
    const [rows, nc, out0] = await Promise.all([ensureTop(cart, base, { day, now }), noCountSet(now), val(`${base}/x`)]);
    // (THE BUG HUNT, Dec 21: a non-counting run never takes a place — the top can hold one: built from the day's scores in the instant between that
    //  run's score and its x mark)
    const counted = dropFlagged(rows, nc).filter(r => !(out0 && out0[r.k] != null));
    const places = placesOf(counted, day);
    const w = Object.fromEntries(Object.entries(places).map(([pid, x]) => [pid, x.n]));
    // (every player who has a place now or had one: SET — a place that moved, a place taken away; one stats transaction each)
    let moved = 0;
    for (const pid of new Set([...Object.keys(had), ...Object.keys(places)])) {
      let next = null;
      await ref(`pstats/${pid}/dp`).transaction(cur => {
        next = null;
        if (cur == null) return null;   // (a cold first pass sees null: written back as null — the database retries on the real value)
        next = placeStep(cur, { game, day, pl: places[pid] || null });
        return next || undefined;
      });
      if (next) {
        moved++;
        // (a week the stats no longer keep (older than the two newest) is no longer on THE RACE: no copy)
        // (XP, LEVELS + ACCOUNTS — BUG HUNT, Dec 22: THE ONE PUBLISH — THE BOARD's daily rows too (they kept the total from before the place until his next
        //  daily), and never older numbers over a finish of his that landed meanwhile)
        await settlePublished(pid, null, { now, wks: [weekOfDay(day)] }).catch(e => console.warn('place copy', e && e.message));
      }
    }
    if (moved) await forgetWeek();
    let again = false;
    await ref(`${base}/pl`).transaction(c => {
      again = false;
      if (c && c.tok !== tok) return c;   // (taken over by a newer settle — it writes its own. Handed back, never an abort: a second call's UNCONFIRMED claim seen in this function's cache left the day busy for good — the database retries on the real value)
      again = !!(c && c.rq);
      return { at: now, st: 'done', tok, n: counted.length, ...(Object.keys(w).length ? { w } : {}) };
    });
    out = { game, day, settled: true, done: true, w, n: counted.length, moved };
    if (!again) return out;
    ask = true;
  }
  return out;
}

/** THE BUG HUNT (Dec 21) — is another call still writing week `wk`'s places? (two phones opening at once on Monday: two function instances — the second
 *  one's settleDays leaves a running settle alone, so its week would be crowned without Sunday's places). week.js#crownWeek waits for it. A settle that
 *  died is stale after STALE_MS: the next call takes it over. */
export async function settling({ games, wk, now = Date.now() }) {
  const today = streakDay(now), jobs = [];
  for (let back = 1; back <= 2 * LOOK_BACK; back++) {
    const day = dayOf(dayNum(today) - back);
    if (day < PLACE_FROM || weekOfDay(day) !== wk) continue;
    for (const game of games || []) jobs.push(val(`dly/${game}/${day}/pl`).then(m => !!(m && m.st === 'busy' && now - Number(m.at || 0) < STALE_MS)));
  }
  return (await Promise.all(jobs)).some(Boolean);
}

/** THE RE-SETTLE of a day already over (a release, a late counting finish, DON'T COUNT) — never throws into its caller */
export const resettleDay = ({ game, day, now = Date.now() }) => settleDay({ game, day, now, force: true }).catch(e => { console.warn('place resettle', game, day, e && e.message); return null; });

/** DON'T COUNT (the owner flagged / un-flagged an account — /admin): every SETTLED day of the running week decided again (its places move up / back) */
export async function resettleWeek({ games, now = Date.now() }) {
  const today = streakDay(now), jobs = [];
  for (const game of games || []) {
    for (let back = 1; back <= LOOK_BACK; back++) {
      const day = dayOf(dayNum(today) - back);
      if (day < PLACE_FROM || weekOfDay(day) !== weekOfDay(today)) continue;
      jobs.push(val(`dly/${game}/${day}/pl`).then(m => (m ? resettleDay({ game, day, now }) : null), () => null));
    }
  }
  return (await Promise.all(jobs)).filter(Boolean);
}
