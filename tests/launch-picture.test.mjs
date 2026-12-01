// THE BOOT CLEANUP (Dec 1 2026) — THE LAUNCH PICTURE: iOS opens a home-screen app on its startup image (none = its own blank screen, the white flash);
// index.html's generated lines ↔ scripts/build-startup-images.mjs ↔ the files, each at its phone's exact pixels and as dark as the boot screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { PHONES, linkLine, png } from '../scripts/build-startup-images.mjs';

const at = f => new URL(`../${f}`, import.meta.url);
test('every phone size has its line in index.html and its picture on disk, exactly', () => {
  const html = readFileSync(at('index.html'), 'utf8');
  for (const p of PHONES) {
    assert.ok(html.includes(linkLine(p)), `index.html lacks ${p.join('×')} — node scripts/build-startup-images.mjs`);
    const b = readFileSync(at(`assets/launch/${p[0]}x${p[1]}@${p[2]}.png`));
    assert.equal(b.readUInt32BE(16), p[0] * p[2]); assert.equal(b.readUInt32BE(20), p[1] * p[2]);
    assert.ok(b.length < 40 * 1024, `${p.join('×')} is ${b.length} bytes`);
  }
  assert.equal((html.match(/rel="apple-touch-startup-image"/g) || []).length, PHONES.length);
  assert.match(html, /apple-mobile-web-app-capable" content="yes"/);
});
test('the picture is the boot screen’s dark — no light row in it', () => {
  const w = 402, h = 874, b = png(w, h); let o = 8, z = null;
  while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8); if (t === 'IDAT') z = b.subarray(o + 8, o + 8 + n); o += 12 + n; }
  const raw = inflateSync(z); let max = 0;
  for (let y = 0; y < h; y++) { const k = y * (w * 3 + 1); assert.equal(raw[k], 1); max = Math.max(max, raw[k + 1], raw[k + 2], raw[k + 3]); }
  assert.ok(max <= 60, `the lightest row ${max}`);
});
test('the page is dark from its first bytes: html’s background before anything else in the head, and the manifest’s', () => {
  const html = readFileSync(at('index.html'), 'utf8');
  assert.ok(html.indexOf('html { background: #03040b; }') > 0 && html.indexOf('html { background: #03040b; }') < 200, 'html’s dark within the first 200 bytes');
  assert.equal(JSON.parse(readFileSync(at('manifest.webmanifest'), 'utf8')).background_color, '#03040b');
});
