// THE HOTFIX PASS (Dec 26) — THE CAP NEVER EATS THE BOOT: sw.js#trim keeps 700 copies and let the OLDEST go — the boot files. What it may never let go now:
// the files index.html names + the ones the site asked for as it opened. The pure steps here; the real worker: tests/integration/sw-cache.mjs (WebKit).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preloadList } from '../scripts/build-boot-preload.mjs';

const SW = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const cut = name => { const i = SW.search(new RegExp(`^(const|function|async function) ${name}\\b`, 'm')); assert.ok(i >= 0, name); const end = SW.startsWith('const', i) ? SW.indexOf('\n', i) : SW.indexOf('\n}\n', i) + 2; return SW.slice(i, end); };
const { bootNext, pageNeeds, trimPick } = new Function(`const BOOT_MAX = 5;\n${['bootNext', 'pageNeeds', 'trimPick'].map(cut).join('\n')}\nreturn { bootNext, pageNeeds, trimPick };`)();

test('the page names every boot module, its sheets and the bundle', () => {
  const need = pageNeeds(readFileSync(new URL('../index.html', import.meta.url), 'utf8'));
  for (const f of ['js/app.js', ...preloadList(), 'css/base.css', 'css/title.css', 'boot-bundle.json']) assert.ok(need.has(`/${f}`), `/${f} is named`);
  assert.ok(need.has('/'), 'the page itself');
});
test('the oldest of the OTHERS go; a needed file never does, even when nothing else is left', () => {
  const need = new Set(['/a.js', '/b.js']);
  assert.deepEqual(trimPick(['/a.js', '/x.webp', '/b.js', '/y.webp', '/z.webp'], 2, need), ['/x.webp', '/y.webp']);
  assert.deepEqual(trimPick(['/a.js', '/b.js'], 2, need), []);
  assert.deepEqual(trimPick(['/x.webp'], 0, need), []);
});
test('an opening is noted once, the newest last, never more than the cap', () => {
  const one = bootNext([], new Set(['/1', '/2', '/3']));
  assert.deepEqual(one, ['/1', '/2', '/3']);
  assert.equal(bootNext(one, new Set(['/2'])), one, 'nothing new = the same list (nothing written)');
  assert.deepEqual(bootNext(one, new Set(['/1', '/4', '/5', '/6'])), ['/3', '/1', '/4', '/5', '/6']);
});
