// BOT BLITZ P4D — YOUR FRIENDS, what needs no browser: the saved file played again (scripts/botblitz-real.mjs), the graphics lost + brought back (read as source; by force: tests/integration/botblitz-lost.mjs), the first
// start, the secret's ways, the icon's own light line. The door + the kept runs: botblitz-kept.test.mjs, tests/integration/botblitz-test.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { again, differs, bot, table } from '../scripts/botblitz-real.mjs';
import { createRun, step, steer, press, isOver, resultOf } from '../js/games/botblitz/engine.js';
import { packLog } from '../js/games/botblitz/runlog.js';
import { createHuman, createPress } from '../js/games/botblitz/bot.js';
import { SKY_URL, HERO_URL, modelUrl } from '../js/games/botblitz/needs.js';
import { MARKS } from '../js/core/marks.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), code = p => read(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('THE SAVED FILE: a run played again ends as it was stored, whatever order the database gives its keys; one changed number is seen', () => {
  const sd = 'friends-1', run = createRun({ seed: sd }), h = createHuman({ who: '' }), thumb = createPress('crowd');
  while (!isOver(run)) { steer(run, h(run)); if (thumb(run)) press(run); step(run); }   // (with his presses since P4I: nearly every run has a RAMPAGE now)
  const a = again({ sd, l: packLog(run.log, run.presses) }), R = resultOf(run); assert.deepEqual([a.sc, a.t, a.pk], [R.score, R.ticks, R.peak]);
  const turned = v => (Array.isArray(v) ? v.map(turned) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).reverse().map(([k, x]) => [k, turned(x)])) : v);
  assert.deepEqual(differs(turned(a), a), []); assert.deepEqual(differs({ ...a, saves: a.saves + 1 }, a), ['saves']); assert.equal(again({ sd, l: '!' }).why, 'no log');
  const L = [bot(sd, {}, ''), a]; assert.equal(differs(L[0], a).length, 0, 'the same test player, the same course: the same run'); assert.match(table('A, from run 4', L, 1).join('\n'), /^A, from run 4 +2 runs \+ 1 left early · median [\s\S]*ended by [\s\S]*THE BOSS: /); assert.match(table('B', [], 2)[0], /no finished run · 2 left early/);
});

test('LOST GRAPHICS: held, a new canvas, the warning hooked up again, the same run; eight times, then a line + BACK', () => {
  const s = code('js/games/botblitz/stage.js'), re = s.slice(s.indexOf('async function rebuild'), s.indexOf('function restand'));
  for (const w of ['view.dispose()', 'canvas.replaceWith(next)', 'view = picture()', 'view.watch(ears.danger)', 'view.tier(tiers.get())', 'setZone(z)', 'view.warm()']) assert.ok(re.includes(w), w);
  assert.match(re, /document\.hidden\) return/, 'never rebuilt in the background'); assert.match(s, /RETRY_MS = 1500, TRIES = 8/); assert.match(s, /goOn\(\) \{\s*if \(!paused \|\| GL\.down\) return;/, 'no count-in without a picture');
  assert.match(s, /if \(GL\.down\) rebuild\(\)/, 'the return brings it back'); const stand = s.slice(s.indexOf('function restand'), s.indexOf('function broke')); assert.doesNotMatch(stand, /createRun|run =|steer\(/, 'the run itself is never touched');
  assert.match(code('js/games/botblitz/screen.js'), /function broke\(\)[\s\S]{0,300}__nsGameCard\('botblitz'\)/);
});

test('THE FIRST START: what the first zone needs is asked for with the card, without three.js, under the very addresses the game reads', () => {
  assert.doesNotMatch(code('js/games/botblitz/needs.js'), /\bfrom '/); for (const u of [SKY_URL('night.webp'), HERO_URL, modelUrl('ufo'), modelUrl('brute')]) assert.ok(statSync(new URL(u.split('?')[0])).size > 1000, u);
  for (const f of ['feed.js', 'model.js']) assert.match(read(`js/games/botblitz/${f}`), /from '\.\/needs\.js'/); for (const f of ['feed.js', 'loading.js', 'title.js', 'arrive.js', 'mesh.js', 'mesh-worker.js']) assert.doesNotMatch(code(`js/games/botblitz/${f}`), /'three'/, `${f}: no three.js`); assert.match(code('js/screens/title-taps.js'), /if \(m\.only \|\| m\.line\) \{ lazyImport\(import\('\.\.\/games\/preload\.js'\)[\s\S]{0,140}G\.ahead\(\)/);
});

test('THE SECRET: off the address before anything else runs, no key of it in the page’s code, never on /admin’s page; a stranger’s boot loads none of it', () => {
  const html = read('index.html'); const first = html.slice(html.indexOf('<script>'), html.indexOf('</script>')); assert.match(first, /history\.replaceState\([^)]*location\.pathname \+ location\.search\)/, 'the page’s very first script');
  assert.doesNotMatch(html, /(href|src)="[^"]*test-link|['"]profile\/test-link['"]/, 'not in the boot'); const ad = code('js/admin/bb-test.js'); assert.equal((ad.match(/t\.link|\blink\b/g) || []).length > 0, true); assert.doesNotMatch(ad, /h\([^)]*\$\{[^}]*link\}/, 'only the clipboard gets it');
  const walk = d => readdirSync(new URL(`../${d}`, import.meta.url), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  for (const f of [...walk('api'), ...walk('js/profile'), ...walk('js/admin')].filter(x => x.endsWith('.js'))) assert.doesNotMatch(read(f), /#?test=[A-Za-z0-9_-]{22,}/, f);
});

test('THE ICON: THE SQUAD, its light line is this mark’s own option', () => {
  const cored = m => m.tubes.filter(t => t.core), m = MARKS.botblitz; assert.equal(m.w, 5.4); assert.deepEqual([...new Set(cored(m).map(t => `${t.col} ${t.core}`))].sort(), ['#22d3f5 1.8', '#2e8bff 1.8'], 'the blue + the cyan tubes'); assert.equal(m.tubes.length, 9);
  for (const [id, x] of Object.entries(MARKS)) if (id !== 'botblitz' && x.tubes) assert.equal(cored(x).length, 0, id);
});
