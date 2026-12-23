// THE DAILIES — ASKED AGAIN (PHONE BEHAVIOUR — BUG HUNT, Dec 23 — docs/games/passes/phone-bug-hunt.md): a START, a way back or a FINISH that did not get
// through is asked again for as long as its screen is up — never one try and a dead end. LAZY (the daily runs' own chunk — THE STALE-MODULE RULE).
import { retryable } from './retry.js';

const KEY = 'daily:start';   // (js/daily/today.js reads it: a run whose START is still unanswered is OPEN — this phone's own `today` never closes it)
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
let mem = null;
/** a START still unanswered on this phone keeps its key as long as this (js/daily/today.js reads the same line) */
const KEPT_MS = 12 * 3_600_000;
const held = (game, now) => {
  const v = read() || mem;
  if (v && v.g === game && now - v.at < KEPT_MS) return { ...v, n: Number(v.n) || 0 };
  const a = new Uint32Array(3);
  try { crypto.getRandomValues(a); } catch { for (let i = 0; i < 3; i++) a[i] = Math.random() * 2 ** 32; }
  return { g: game, k: `k${[...a].map(x => x.toString(36).padStart(7, '0')).join('')}`, n: 0, at: now };
};
const ask = v => { v.n += 1; mem = { ...v }; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* private mode: this page alone keeps it */ } return `${v.k}.${v.n}`; };
/** THE START KEY (api/_lib/start-key.js) of the NEXT ask: the same key for every ask of ONE start until it is answered — also after a reload — and which ask
 *  this is (an older one that lands late moves nothing) */
export const startKey = (game, now = Date.now()) => ask(held(game, now));
/** ONE way back's key, kept by its caller for as long as that way back stands (SIDEWAYS: an answer that came too late for the count is asked anew) → ask() */
export function wayKey(game, now = Date.now()) { const v = held(game, now); return () => ask(v); }
/** a refusal that says nothing about the START itself: no signal, the server's own trouble, two asks that met */
const unanswered = e => retryable(e) || (e.status === 409 && (e.code === 'busy' || e.code === 'refused'));
/** the START was answered (a run, an end, a refusal): its key never goes out again. `e` = it was NOT, when that is a signal still lost: the key stays — the
 *  next tap on START is the same START */
export function startHeard(e = null) { if (e && unanswered(e)) return; mem = null; try { localStorage.removeItem(KEY); } catch { /* fine */ } }

const hidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';
/** `ms`, cut short by the line coming back; a hidden page waits for its return (its timers stop anyway) */
function pause(ms) {
  return new Promise(res => {
    let t = 0;
    const done = () => { if (hidden()) { t = 0; return; } clearTimeout(t); removeEventListener('online', done); document.removeEventListener('visibilitychange', done); res(); };
    t = setTimeout(done, ms);
    addEventListener('online', done);
    document.addEventListener('visibilitychange', done);
  });
}
/**
 * `call()` until it is answered: a lost signal / the server's own trouble (retry.js#retryable) or ONE MOMENT (409 busy / refused — two asks met) is asked
 * again after 0.7, 1.4, 2.1 … 3 s; any other refusal is thrown at once. `onFail(e, n)` = say so on the screen. → the answer | null (`alive()` said no)
 */
export async function again(call, { alive = () => true, onFail = null, tries = Infinity } = {}) {
  for (let n = 1; alive(); n++) {
    try { return await call(); } catch (e) {
      if (n >= tries || !unanswered(e)) throw e;
      if (onFail && alive()) { try { onFail(e, n); } catch { /* the screen's own */ } }
      await pause(Math.min(3000, 700 * n));
    }
  }
  return null;
}
