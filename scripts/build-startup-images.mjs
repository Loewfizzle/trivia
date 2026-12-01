// THE BOOT CLEANUP (Dec 1 2026) — THE LAUNCH PICTURE: iOS opens a home-screen app on its <link rel="apple-touch-startup-image">; with none it shows its own
// blank launch screen (the owner's WHITE FLASH before the first frame that is ours). One picture a phone size (points × its pixel ratio — iOS wants the
// exact pixels): the boot screen's own gradient (index.html #boot), nothing else on it. Only the phone's own file is ever asked for.
//   node scripts/build-startup-images.mjs        → assets/launch/<w>x<h>@<r>.png + the <link> lines between index.html's LAUNCH PICTURE marks
import { deflateSync } from 'node:zlib';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** every iPhone's portrait screen (points, ratio): the SE … the 17 Pro Max + the Air */
export const PHONES = [[375, 667, 2], [414, 896, 2], [375, 812, 3], [414, 896, 3], [414, 736, 3], [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3], [420, 912, 3]];
const at = f => fileURLToPath(new URL(`../${f}`, import.meta.url));
const name = ([w, h, r]) => `assets/launch/${w}x${h}@${r}.png`;
// (#boot's background: linear-gradient(180deg, #03040b 0, #05061a 40%, #0b0b26 56%, #141236 66.5%, #0c0b22 66.6%, #030309 100%))
const STOPS = [[0, [3, 4, 11]], [0.4, [5, 6, 26]], [0.56, [11, 11, 38]], [0.665, [20, 18, 54]], [0.666, [12, 11, 34]], [1, [3, 3, 9]]];
function row(y, h) {
  const t = (y + 0.5) / h; let i = 0; while (i < STOPS.length - 2 && t > STOPS[i + 1][0]) i++;
  const [a, ca] = STOPS[i], [b, cb] = STOPS[i + 1], k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
}
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function chunk(type, data) {
  const b = Buffer.concat([Buffer.from(type), data]); let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
  const len = Buffer.alloc(4), crc = Buffer.alloc(4); len.writeUInt32BE(data.length); crc.writeUInt32BE((c ^ 0xffffffff) >>> 0);
  return Buffer.concat([len, b, crc]);
}
/** the gradient is the same across a row: each scanline = its first pixel, then "the pixel to the left" (filter 1) — a few KB a picture */
export function png(w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { const o = y * (w * 3 + 1), c = row(y, h); raw[o] = 1; raw[o + 1] = c[0]; raw[o + 2] = c[1]; raw[o + 3] = c[2]; }
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
export const linkLine = p => `  <link rel="apple-touch-startup-image" media="(device-width:${p[0]}px) and (device-height:${p[1]}px) and (-webkit-device-pixel-ratio:${p[2]}) and (orientation:portrait)" href="${name(p)}">`;
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync(at('assets/launch'), { recursive: true });
  let kb = 0;
  for (const p of PHONES) { const b = png(p[0] * p[2], p[1] * p[2]); kb += b.length / 1024; writeFileSync(at(name(p)), b); }
  const html = readFileSync(at('index.html'), 'utf8'), A = '  <!-- THE LAUNCH PICTURE', Z = '  <!-- /THE LAUNCH PICTURE -->';
  const i = html.indexOf(A), j = html.indexOf(Z);
  if (i < 0 || j < 0) throw new Error('index.html: no LAUNCH PICTURE marks');
  const head = html.slice(i, html.indexOf('\n', i) + 1);
  writeFileSync(at('index.html'), html.slice(0, i) + head + PHONES.map(linkLine).join('\n') + '\n' + html.slice(j));
  console.log(`${PHONES.length} launch pictures · ${kb.toFixed(0)} KB in all`);
}
