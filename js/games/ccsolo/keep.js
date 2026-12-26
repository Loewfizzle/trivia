// COAST CLEAR ANY TIME — WHAT THE PHONE KEEPS (docs/coastclear.md "ANY TIME"): the run that is on (a reload goes on with the same harbor, beacons and clock)
// and the account's bests as the server last told them (the pop-up's small lines, the hint). Never /api/daily, never the daily's own keys (cc:buoys:…).
import { LEVELS, clockOf } from './logic.js';
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const RUN = 'cca:run', BUOYS = 'cca:buoys:';
export const loadRun = key => { const r = ls.get(RUN); return r && r.key === key && r.seed && Array.isArray(r.mv) ? r : null; };
export const saveRun = r => ls.set(RUN, r);
/** the beacons' own key, by the match — and the ones of older matches go */
export const buoysKey = key => `${BUOYS}${key}`;
export function sweepBuoys(key) { try { for (const k of Object.keys(localStorage)) if (k.startsWith(BUOYS) && k !== buoysKey(key)) localStorage.removeItem(k); } catch { /* fine */ } }

const BEST = pid => `cca:best:${pid || ''}`;
export const bestsOf = pid => (pid && ls.get(BEST(pid))) || {};
export const keepBests = (pid, b) => { if (pid) ls.set(BEST(pid), b || {}); };
export const anyClear = b => Object.values(LEVELS).some(L => Number(b && b[L.k]) > 0);
/** a level's small line in the pop-up: "12 LIGHTS" · "12 LIGHTS · BEST 0:48" */
export const subLine = (lv, b) => `${LEVELS[lv].lights} LIGHTS${Number(b && b[LEVELS[lv].k]) > 0 ? ` · BEST ${clockOf(b[LEVELS[lv].k])}` : ''}`;
