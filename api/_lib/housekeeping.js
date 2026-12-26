// THE HOTFIX PASS (Dec 26) — THE QUIET WEEK: the log prune (prune.js) + the old nodes' sweep (old-nodes.js) ran only from api/log.js, once an error was KEPT — a week
// without errors cleaned nothing. The day's own call (api/daily.js `today` — every phone's first call of the day) asks too. WHAT goes and how often is theirs:
// each claims its window (one hour · one streak day) in the database, so two callers never both run. Never waited on, never thrown: the player's answer does not
// know about it. A warm function asks at most once in ASK_MS (no transaction on every call).
import { pruneLogsIfDue } from './prune.js';
import { sweepOldNodesIfDue } from './old-nodes.js';

export const ASK_MS = 10 * 60_000;
let asked = 0;
/** tests: a cold function */
export const forgetHousekeeping = () => { asked = 0; };
/** work that goes on once the answer is out: Vercel keeps the function awake for it (its request context's waitUntil — what @vercel/functions calls); elsewhere it just runs */
export function after(p) {
  try { const c = globalThis[Symbol.for('@vercel/request-context')]?.get?.(); if (c && typeof c.waitUntil === 'function') c.waitUntil(p); } catch { /* it runs beside the answer, as the other sweeps do */ }
  return p;
}
/** → a promise of [the prune's counts | null, the sweep's counts | null], or null when this function asked a moment ago (a caller that answers a phone never waits) */
export function housekeeping(now = Date.now(), jobs = [pruneLogsIfDue, sweepOldNodesIfDue]) {
  if (Math.abs(now - asked) < ASK_MS) return null;
  asked = now;
  return after(Promise.all(jobs.map(async job => { try { return await job(now); } catch (e) { console.warn('housekeeping', (e && e.message) || e); return null; } })));
}
