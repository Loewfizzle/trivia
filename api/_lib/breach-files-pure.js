// BREACH — THE SECRET FILES, the PURE half (P4a — docs/breach.md "THE SECRET FILES"; tests/breach-files.test.mjs). Server-only: Vercel never
// serves a file under /api, and nothing here holds a place — the six photos + their coordinates live in the repo ONLY SEALED (AES-256-GCM:
// api/_data/breach/f1.bin … f6.bin, made by scripts/build-breach-files.mjs), the key ONLY in the server's environment (BREACH_FILES_KEY —
// Vercel; never the repo, a log or a test). A sealed file is unreadable without the key; its number is bound to it (the AAD), so two files
// swapped on disk fail to open.
//   seal / open      { coords: [lat, lng], webp: Buffer } ⇄ the sealed bytes ('BRF1' · iv 12 · tag 16 · the ciphertext of: a 2-byte header
//                    length · the header JSON { c } · the WebP)
//   pickStep         THE HAND-OUT's rule on a player's SEEN node: a file they haven't seen until they've seen all six, then a new cycle (never
//                    the file just given first); the same file again for the same day; `n / 6` = how many DIFFERENT files they have unlocked
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'node:crypto';

export const FILES = 6;
const MAGIC = Buffer.from('BRF1');
const aad = n => Buffer.from(`breach-file-${n}`);
/** the key from its base64 text (32 bytes) — null when missing or the wrong size */
export function keyOf(b64) {
  if (typeof b64 !== 'string' || !b64.trim()) return null;
  const k = Buffer.from(b64.trim(), 'base64');
  return k.length === 32 ? k : null;
}
/** a new key, as base64 (the owner's: scripts/build-breach-files.mjs writes it OUTSIDE the repo) */
export const newKey = () => randomBytes(32).toString('base64');

/** file `n` (1 … 6) → its sealed bytes */
export function seal(n, { coords, webp }, key) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new Error('breach files: a 32-byte key');
  if (!Array.isArray(coords) || coords.length !== 2 || !coords.every(c => typeof c === 'string' && c)) throw new Error('breach files: two coordinate halves');
  const head = Buffer.from(JSON.stringify({ c: coords }));
  if (head.length > 0xffff) throw new Error('breach files: header too long');
  const len = Buffer.alloc(2); len.writeUInt16BE(head.length);
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv);
  c.setAAD(aad(n));
  const body = Buffer.concat([c.update(Buffer.concat([len, head, Buffer.from(webp)])), c.final()]);
  return Buffer.concat([MAGIC, iv, c.getAuthTag(), body]);
}
/** sealed bytes of file `n` → { coords, webp } (throws: no key, the wrong key, a damaged or swapped file) */
export function open(n, buf, key) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new Error('breach files: no key');
  if (!Buffer.isBuffer(buf) || buf.length < 36 || !buf.subarray(0, 4).equals(MAGIC)) throw new Error('breach files: not a sealed file');
  const d = createDecipheriv('aes-256-gcm', key, buf.subarray(4, 16));
  d.setAAD(aad(n)); d.setAuthTag(buf.subarray(16, 32));
  const p = Buffer.concat([d.update(buf.subarray(32)), d.final()]);
  const hl = p.readUInt16BE(0), head = JSON.parse(p.subarray(2, 2 + hl).toString('utf8'));
  return { coords: head.c, webp: p.subarray(2 + hl) };
}

const bits = m => { let c = 0; for (let x = m >>> 0; x; x &= x - 1) c++; return c; };
const ALL = (1 << FILES) - 1;
/**
 * THE HAND-OUT on a player's SEEN node (bseen/{pid} — server-only): { m: this cycle's files (a bit each), u: every file ever unlocked, l: the
 * last file given, d: { [day]: file } (a few days) } → { next (the node to store — the SAME object when the day already has its file), n (the
 * file, 1 … 6), k (how many DIFFERENT files: the "n / 6" the screen shows) }. `pid` + `day` seed the pick (a different order for every player).
 */
export function pickStep(seen0, { pid, day }) {
  const seen = seen0 && typeof seen0 === 'object' ? seen0 : {};
  const d = seen.d && typeof seen.d === 'object' ? seen.d : {};
  const had = Number(d[day]);
  if (Number.isInteger(had) && had >= 1 && had <= FILES) return { next: seen0, n: had, k: bits(Number(seen.u) & ALL) || 1 };
  let m = Number(seen.m) & ALL;
  if (m === ALL) m = 0;                                          // (all six seen: a NEW cycle)
  const last = Number(seen.l) || 0;
  let free = [];
  for (let i = 1; i <= FILES; i++) if (!(m & (1 << (i - 1)))) free.push(i);
  if (m === 0 && free.length > 1) free = free.filter(i => i !== last);   // (a new cycle never opens on the file just given)
  const h = createHash('sha256').update(`breach-pick:${pid}:${day}:${m}`).digest();
  const n = free[h.readUInt32BE(0) % free.length];
  const u = (Number(seen.u) & ALL) | (1 << (n - 1));
  const days = Object.keys(d).filter(k => /^d\d{8}$/.test(k)).sort().slice(-7);
  const nd = Object.fromEntries(days.map(k => [k, d[k]]));
  nd[day] = n;
  return { next: { ...(seen.r && typeof seen.r === 'object' ? { r: seen.r } : {}), m: m | (1 << (n - 1)), u, l: n, d: nd }, n, k: bits(u) };   // (P4b: `r` — the released days still to show — kept)
}
/** the photo as the phone gets it (a data URL — the server's answer, never a file a link can fetch) */
export const dataUrl = webp => `data:image/webp;base64,${Buffer.from(webp).toString('base64')}`;
