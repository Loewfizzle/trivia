// THE CALL BUDGET (DM1 / DFIX3 — api/daily.js's, made ONE helper by THE FIX PASS for /api/report too — S3 b): a per-instance window counter
// decides AT ONCE (never a wait on the request's path); the shared count (rl/<prefix>_{uid} — every warm instance) is written BEHIND it, and
// its refusal lifts the local count, so a flood spread across instances still stops within one round trip. rl/ is pruned (api/_lib/prune.js).
// THE HARDENING PASS — B9 (THE SERVER REVIEW: "every call budget is per uid only — a fresh anonymous uid is a fresh budget"): + a second key, the
// caller's ADDRESS (a peppered hash — never the address itself), ADDR_X × the uid's allowance (a party's phones share one router).
import { take } from './limit.js';
import { addrHash, isLoopbackAddr } from './seen-pure.js';
import { fb } from './fb.js';

export const ADDR_X = 8;
/** → budget(uid, now, ip?) — true = go on, false = over `max` calls in `windowMs` for this uid, or over max × ADDR_X for its address (+ .forget()) */
export function callBudget(prefix, { max, windowMs }, { addrX = ADDR_X } = {}) {
  const BUDGET = new Map();
  const one = (key, cap, now) => {
    let b = BUDGET.get(key);
    if (!b || now - b.t >= windowMs || now < b.t) {
      b = { n: 0, t: now };
      BUDGET.set(key, b);
      if (BUDGET.size > 4000) for (const k of [...BUDGET.keys()].slice(0, 1000)) BUDGET.delete(k);
    }
    if (b.n >= cap) return false;
    b.n++;
    take(`${prefix}_${key}`, cap, windowMs, now).then(ok => { if (!ok) b.n = Math.max(b.n, cap); }).catch(() => {});
    return true;
  };
  const budget = (uid, now, ip = '') => {
    if (uid != null && !one(String(uid).replace(/[.#$[\]/]/g, '_'), max, now)) return false;   // (uid null = an ADDRESS-only budget: the dealer's)
    const h = ip && !isLoopbackAddr(ip) ? addrHash(ip, fb().pepper) : '';   // (the machine itself: never an address budget — seen-pure.js#isLoopbackAddr)
    return !h || one(`a_${h}`, max * addrX, now);
  };
  budget.forget = () => BUDGET.clear();
  return budget;
}
