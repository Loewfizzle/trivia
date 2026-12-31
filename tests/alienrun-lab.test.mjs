// THE ALIEN RUNNER — the thumb (controls.js) + the lab page read as source (alien-lab.html — docs/alienrun.md). The rules: tests/alienrun-engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { touchStory, SWIPE_PX } from '../js/games/alienrun/controls.js';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
/** a thumb along these corners, 6 px and 8 ms a step → what fired; [x, y, rest ms] */
function drag(...pts) { const [[x0, y0]] = pts, s = touchStory(x0, y0, 0); let x = x0, y = y0, t = 0, out = ''; for (const [X, Y, rest = 0] of pts.slice(1)) { t += rest; const n = Math.max(1, Math.ceil(Math.hypot(X - x, Y - y) / 6)), bx = x, by = y; for (let i = 1; i <= n; i++) { t += 8; x = bx + (X - bx) * i / n; y = by + (Y - by) * i / n; out += s.move(x, y, t); } } return out; }

test('THE THUMB: a swipe fires at 18 px, while it still moves; a long flick, a bent one = one; one touch can fire several', () => {
  assert.equal(SWIPE_PX, 18); const s = touchStory(100, 100); assert.equal(s.move(117, 100, 8), ''); assert.equal(s.move(118, 100, 16), 'r');
  assert.equal(drag([200, 500], [40, 500]), 'l'); assert.equal(drag([200, 500], [120, 470], [60, 420]), 'l'); assert.equal(drag([200, 500], [205, 300]), 'u'); assert.equal(drag([200, 500], [190, 505]), '');
  assert.equal(drag([200, 500], [140, 500], [140, 440]), 'lu'); assert.equal(drag([200, 500], [200, 430], [200, 500]), 'ud'); assert.equal(drag([200, 500], [140, 500], [200, 500], [140, 500]), 'lrl');
  assert.equal(drag([300, 500], [250, 500], [200, 500, 160]), 'll', 'a rest, then the same way again'); assert.equal(drag([200, 500], [200, 440], [260, 440], [260, 500]), 'urd');
});

test('THE PAGE: noindex, linked from nowhere, its own files only, no server, no pills, no name of the game on it', () => {
  const html = read('alien-lab.html'), files = readdirSync(new URL('../js/games/alienrun/', import.meta.url)).filter(f => f.endsWith('.js'));
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/); assert.match(html, /three@0\.160\.0\/build\/three\.module\.js/);
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', '404.html', 'sw.js', 'vercel.json', 'js/config.js', 'js/games/metas.js', 'js/games/registry.js']) assert.ok(!/alien-lab|alienrun/i.test(read(f)), f);
  assert.match(read('scripts/serve.mjs'), /path === '\/alien-lab'/); assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/alien-lab', /);
  for (const f of files) assert.ok(!/firebase|\/api\/(?!')|report\.js|room\.js/.test(read(`js/games/alienrun/${f}`).replace(/(^|[^:'"`])\/\/.*$/gm, '$1')), `${f} talks to no server`);
  assert.ok(/startsWith\('\/api\/'\)[\s\S]*Promise\.reject/.test(read('js/games/alienrun/lab.js')), 'the lab shuts the door on /api');
  for (const m of read('css/alienrun.css').matchAll(/border-radius:\s*([^;}]+)/g)) assert.ok(/^\d+px$/.test(m[1].trim()) && parseInt(m[1], 10) <= 12, m[1]);
  for (const f of ['alien-lab.html', 'css/alienrun.css', ...files.map(x => `js/games/alienrun/${x}`)]) assert.ok(!/\p{Extended_Pictographic}/u.test(read(f)), f);
  assert.ok(!/'[^'\n]*ALIEN RUNNER[^'\n]*'/.test(read('js/games/alienrun/lab.js')));
});
