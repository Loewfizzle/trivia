// THE LEGENDS PASS (Dec 10 — docs/progression.md "THE LEGENDS PASS") — THE TRUE RUN's PROOF: what the server's records PROVE a player played, read
// for a streak whose records were never looked up (`st.tg` below TRUE_PROOF — THE SMOKE FIX) at the player's next profile read (api/profile.js `me`). The owner: THE SMOKE TUBE is
// GRANDFATHERED "only as far as the server's records PROVE the days were unbroken". What can prove a day (core/streak.js#trueSeed takes the union):
//   · the streak's OWN day record — pstats.st.h, its last 15 days (h = 1 played · 2 frozen · 3 outage · 4 won back) — read by trueSeed itself;
//   · a COUNTED DAILY finish — dly/{game}/{day}/r/{pid} with no x/{pid} (a non-counting / held result) — kept forever (dly is DURABLE);
//   · a counted MATCH's key in pstats.m (the last 60) reported 6 h or more into its streak day (core/streak.js#matchDays).
// What CAN'T: a room-match-only day older than both (results/ has no index by player — a scan of every match ever is not a per-player read).
// The days looked up are only the ones that could matter (core/streak.js#trueSeedNeeds — the current run past the record's window; every day back
// to the first counted day for a best of 30+), ≤ 60, ten days at a time.
import { val } from './fb.js';
import { DAILIES } from '../../js/config.js';
import { trueSeedNeeds, matchDays } from '../../js/core/streak.js';

/** the first streak day anything was ever counted (PROGRESSION A went live Nov 2 2026) */
export const FIRST_DAY = 'd20261102';
/** the day keys the records prove `pid` played (beyond the streak's own record) */
export async function provenDays(pid, stats, outage = null) {
  const st = stats && stats.st, out = new Set(matchDays(stats && stats.m));
  // (THE SMOKE FIX: the owner's outage days are stepped over — never looked up; a read that FAILS throws — the caller writes nothing then)
  const need = trueSeedNeeds(st, FIRST_DAY, 60, outage).filter(d => !out.has(d));
  const games = DAILIES.map(d => d.id);
  for (let i = 0; i < need.length; i += 10) {
    await Promise.all(need.slice(i, i + 10).map(async day => {
      for (const g of games) {
        if ((await val(`dly/${g}/${day}/r/${pid}`)) == null) continue;
        if ((await val(`dly/${g}/${day}/x/${pid}`)) == null) { out.add(day); return; }
      }
    }));
  }
  return [...out];
}
