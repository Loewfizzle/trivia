// THE HARDENING PASS — C13 THE OLD NODES (THE SERVER REVIEW: "still not swept — old lb/…/w<week>, dly/{game}/{day} day rows, wx/, radio/visits,
// here/, pkch/, audit/, gplay/ … a few hundred bytes a player a day"): ONCE A DAY (due.js#claimDay — from the log prune's hourly call), each by
// its KEYS (a shallow read) + small leaves only — never a node read whole:
//   lb/{board}/w<week>   past the newest LB_WEEKS weeks (THE BOARD shows this week; the champion + the backfill read last week)
//   dly/{game}/{day}     past DLY_DAYS days (THIS WEEK's backfill reads two weeks; a run's proof is pruned after 7 — daily-close.js)
//   gplay/{week}         past GPLAY_WEEKS weeks (`all` + `filled` stay)
//   radio/visits/{day} · radio/spotted/{day}   past 8 days (THE LEDGER's week — it pruned them only when opened)
//   here/{uid}           a hello older than a day (cityCount drops them only when it runs)
//   wx/{place}           a sky answer older than a day (SKY_TTL is 15 min)
//   pkch/{uid}           a passkey challenge a day past its expiry
//   audit/               past the newest AUDIT_KEEP entries (push ids — time-ordered)
//   hosting/{uid}        THE HOST TICKET a day old (B6 — its rule takes 10 minutes)
//   uidout/{uid}         a signed-out device's note after UIDOUT_DAYS (B14)
import { ref, val, keysOf } from './fb.js';
import { claimDay } from './due.js';
import { weekKey, dayKey } from '../../js/core/week.js';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';

export const LB_WEEKS = 12, DLY_DAYS = 90, GPLAY_WEEKS = 8, VISIT_DAYS = 8, DAY_MS = 864e5, AUDIT_KEEP = 2000, UIDOUT_DAYS = 30;
const WEEK = /^w\d{8}$/, DAY = /^d\d{8}$/;

/** PURE: which week keys (w<YYYYMMDD>) / day keys are older than the cut (string order = time order) */
export const olderThan = (keys, cut, re) => keys.filter(k => re.test(k) && k < cut);

export async function sweepOldNodes(now = Date.now()) {
  const patch = {}, n = {};
  const put = (kind, paths) => { for (const p of paths) patch[p] = null; n[kind] = (n[kind] || 0) + paths.length; };
  const wkCut = weekKey(now - LB_WEEKS * 7 * DAY_MS), gpCut = weekKey(now - GPLAY_WEEKS * 7 * DAY_MS);
  // THE BOARD's old weeks
  for (const [b, ks] of await Promise.all((await keysOf('lb')).map(async b => [b, await keysOf(`lb/${b}`)]))) put('lb', olderThan(ks, wkCut, WEEK).map(k => `lb/${b}/${k}`));
  // the dailies' old days
  const dCut = dayOf(dayNum(streakDay(now)) - DLY_DAYS);
  for (const [g, ks] of await Promise.all((await keysOf('dly')).map(async g => [g, await keysOf(`dly/${g}`)]))) put('dly', olderThan(ks, dCut, DAY).map(k => `dly/${g}/${k}`));
  // gplay's old weeks
  put('gplay', olderThan(await keysOf('gplay'), gpCut, WEEK).map(k => `gplay/${k}`));
  // THE LEDGER's days (YYYYMMDD keys)
  const vCut = dayKey(now - VISIT_DAYS * DAY_MS);
  for (const node of ['radio/visits', 'radio/spotted']) put(node, (await keysOf(node)).filter(k => k < vCut).map(k => `${node}/${k}`));
  // the stamped leaves: here/{uid}/at, wx/{place}/at, pkch/{uid}/{kind}/x, hosting/{uid}/at, uidout/{uid}/at
  const stale = async (node, leaf, cut) => (await Promise.all((await keysOf(node)).map(async k => [k, await val(`${node}/${k}/${leaf}`)])))
    .filter(([, t]) => !(Number(t) > cut)).map(([k]) => `${node}/${k}`);
  const [h, w, ho, uo] = await Promise.all([stale('here', 'at', now - DAY_MS), stale('wx', 'at', now - DAY_MS), stale('hosting', 'at', now - DAY_MS), stale('uidout', 'at', now - UIDOUT_DAYS * DAY_MS)]);
  put('here', h); put('wx', w); put('hosting', ho); put('uidout', uo);
  const ch = await Promise.all((await keysOf('pkch')).map(async u => Promise.all((await keysOf(`pkch/${u}`)).map(async kind => [`pkch/${u}/${kind}`, await val(`pkch/${u}/${kind}/x`)]))));
  put('pkch', ch.flat().filter(([, x]) => !(Number(x) > now - DAY_MS)).map(([p]) => p));
  // the owner's audit: the newest AUDIT_KEEP
  const au = (await keysOf('audit')).sort();
  if (au.length > AUDIT_KEEP) put('audit', au.slice(0, au.length - AUDIT_KEEP).map(k => `audit/${k}`));
  const keys = Object.keys(patch);
  for (let i = 0; i < keys.length; i += 500) await ref().update(Object.fromEntries(keys.slice(i, i + 500).map(k => [k, null])));
  return n;
}
/** once a day across every function (the log prune's hourly call asks) → the counts, or null when not due */
export async function sweepOldNodesIfDue(now = Date.now()) {
  if (!(await claimDay('oldnodes', streakDay(now), now))) return null;
  return sweepOldNodes(now);
}
