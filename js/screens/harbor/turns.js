// THE SCHOOL-BOOK FIX — ONE THING AT A TIME (the owner, Dec 8; docs/harbor.md "NEVER REVEAL UNBAKED"): the city's late pieces — the Christmas modules,
// the holiday props, the sign arts, the meteors, the settings panel — load + build ONE per idle slot (≤ 120 ms of waiting for one): the next only after the last one's module evaluated,
// its build ran and a frame was painted. A school Chromebook's STALL (Dec 8 1:59 pm) had them all in the same seconds as the reveal: xmas-wire.js 2.6 s,
// four sign arts, the meteors, the settings panel, 32 clouds → a 1.9 s gap. Each piece still waits behind its own ready gate (NOTHING STARTS COLD).
// A first-in-line job (the roof board's picked face — it holds the reveal) jumps the line. The line lives on globalThis (`__nsTurn`): a boot module
// (title-dock.js) reaches it without importing this lazy file (THE STALE-MODULE RULE); with no city loaded a job simply runs.
// (serial: the scene's call — the lowest tier or a weak device (scene.js#turnsSerial); any other phone starts every piece AT ONCE, as before the line:
//  on a strong phone nothing visible changes)
import { longTask } from '../../ui/long-tasks.js';   // (THE iPHONE FIX PASS: a piece's own time — a stall's row names the longest)
const H = globalThis.__nsTurns || (globalThis.__nsTurns = { q: [], busy: false, log: [], n: 0, serial: false });
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
// (an idle moment — or 120 ms: a city animating every frame is never idle, and a 1.5 s wait a piece put the Christmas tree 15 s late on a FAST phone;
//  the line's point is each piece in a task of its own between two painted frames, never a long wait)
const idle = cb => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => cb(), { timeout: 120 }) : setTimeout(cb, 50));
// (a painted frame between two pieces — or 120 ms, whichever first: a page with no frames (a background tab, a page iOS hid) never stalls the line)
const painted = cb => { let done = false; const go = () => { if (!done) { done = true; cb(); } }; if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 120); };

function next() {
  if (H.busy || !H.q.length) return;
  H.busy = true;
  const it = H.q.shift();
  idle(() => {
    const t0 = now();
    let p;
    try { p = Promise.resolve(it.job()); } catch (e) { p = Promise.reject(e); }
    longTask(`turn: ${it.name}`, t0, now() - t0);
    p.then(it.res, it.rej).finally(() => {
      H.log.push(`${it.name} ${Math.round(now() - t0)} ms (waited ${Math.round(t0 - it.at)})`); if (H.log.length > 30) H.log.shift();
      painted(() => { H.busy = false; next(); });
    });
  });
}

/** run job() (→ a value or a promise) in the city's NEXT idle slot, after every piece queued before it; → its promise. first: to the front of the line */
export function turn(name, job, { first = false } = {}) {
  if (!H.serial) return Promise.resolve().then(() => { const t0 = now(); try { return job(); } finally { longTask(`turn: ${name}`, t0, now() - t0); } }).finally(() => { H.log.push(`${name} at once`); if (H.log.length > 30) H.log.shift(); });
  return new Promise((res, rej) => {
    const it = { name, job, res, rej, at: now(), n: ++H.n };
    if (first) H.q.unshift(it); else H.q.push(it);
    next();
  });
}
export const turnsDebug = () => ({ serial: H.serial, busy: H.busy, waiting: H.q.map(x => x.name), log: H.log.slice() });
/** one at a time (true) or every piece at once (false) — from the next piece on */
export function turnsSerial(v) { H.serial = !!v; }
globalThis.__nsTurn = turn;
