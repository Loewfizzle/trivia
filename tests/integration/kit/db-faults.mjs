// XP, LEVELS + ACCOUNTS — BUG HUNT (Dec 22 2026): the two things a real server does to a write that no test here could show — it DIES before it, or it is
// SLOW. One hook over the Admin SDK's `update` (every payer's profile + board write is one `ref('/').update(patch)`):
//   onUpdate(fn)   fn(patch, path) before the write: throw = the function died there · return a promise = the write waits for it · → off()
import { ref } from '../../../api/_lib/fb.js';
let hook = null, proto = null, real = null;
export function onUpdate(fn) {
  if (!proto) {
    proto = Object.getPrototypeOf(ref('/'));
    while (proto && !Object.prototype.hasOwnProperty.call(proto, 'update')) proto = Object.getPrototypeOf(proto);
    real = proto.update;
    proto.update = async function (patch, ...rest) { if (hook) await hook(patch || {}, this.toString()); return real.call(this, patch, ...rest); };
  }
  hook = fn;
  return () => { hook = null; };
}
/** the FIRST write that touches a path starting with `prefix` dies (once) → { off, hit() } */
export function dieOn(prefix) {
  let hit = 0;
  const off = onUpdate(p => { if (!hit && Object.keys(p).some(k => k.startsWith(prefix))) { hit++; throw new Error('the function died here'); } });
  return { off, hit: () => hit };
}
/** the FIRST write that touches `prefix` waits until open() → { off, open, reached } (reached: a promise — the write is standing there) */
export function holdOn(prefix) {
  let hit = 0, open, came;
  const gate = new Promise(r => { open = r; }), reached = new Promise(r => { came = r; });
  const off = onUpdate(async p => { if (!hit && Object.keys(p).some(k => k.startsWith(prefix))) { hit++; came(); await gate; } });
  return { off, open, reached };
}
