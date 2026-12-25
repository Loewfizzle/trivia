// BOT BLITZ — A RUN ON THE WIRE (P4A — docs/botblitz.md "THE PROOF"). PURE: the phone packs with it, the server unpacks + checks with it. The log of a run is
// [tick, x] change events (engine.js#steer): x = where the army is asked to be, in thousandths. One entry = two small numbers: the ticks since the last one, and
// how much the MOVE itself changed (a thumb glides: mostly a digit) → about two letters a moving tick, ~40 KB for a long run.
/** letters a log may have (the server's own bound: 200 KB at most) · entries at most (one a tick of the longest run there is) */
export const LOG_MAX = 200_000, ENTRIES_MAX = 30 * 60 * 60;
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', AT = Object.freeze(Object.fromEntries([...ABC].map((c, i) => [c, i])));
const put = (out, n) => { while (n > 31) { out.push(ABC[32 + n % 32]); n = Math.floor(n / 32); } out.push(ABC[n]); };
const zig = n => (n < 0 ? -n * 2 - 1 : n * 2), zag = n => (n % 2 ? -(n + 1) / 2 : n / 2);

/** the log → its text */
export function packLog(log) {
  const out = []; let t = 0, x = 0, d = 0;
  for (const [t1, x1] of log) { const dt = t1 - t, d1 = x1 - x, z = zig(d1 - d); put(out, z * 2 + (dt === 1 ? 0 : 1)); if (dt !== 1) put(out, dt); t = t1; x = x1; d = d1; }
  return out.join('');
}
/** its text → the log, or null: not a log (a foreign letter, a half number, a tick that does not come after the one before it, a place off the road) */
export function unpackLog(text, { reach = 1e5 } = {}) {
  if (typeof text !== 'string' || text.length > LOG_MAX) return null;
  const log = []; let i = 0, t = 0, x = 0, d = 0;
  const get = () => { let n = 0, k = 1; for (let c = 0; c < 8; c++) { const v = AT[text[i++]]; if (v === undefined) return -1; n += (v & 31) * k; if (v < 32) return n; k *= 32; } return -1; };
  while (i < text.length) {
    const head = get(); if (head < 0) return null;
    let dt = 1; if (head % 2) { dt = get(); if (dt < 0 || dt === 1) return null; }
    d += zag(Math.floor(head / 2)); x += d; t += dt;
    if ((dt === 0 && log.length) || Math.abs(x) > reach || log.length >= ENTRIES_MAX) return null;
    log.push([t, x]);
  }
  return log;
}
/** one word for a run: its log + everything it ended with (engine.js#resultOf). A log changed by one step gives another word: the server refuses it */
export function sealOf(text, R) {
  let a = 0x811c9dc5, b = 0x9747b28c;
  const s = `${text}|${R.v}|${R.seed}|${R.ticks}|${R.score}|${R.count}|${R.peak}|${R.by}|${R.hash}`;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); b ^= b >>> 15; }
  return `${(a >>> 0).toString(16).padStart(8, '0')}${(b >>> 0).toString(16).padStart(8, '0')}`;
}
