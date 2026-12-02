// LIGHTS OUT P1 — THE LAB PAGE, read as source (lightsout-lab.html · js/games/lightsout/lab*.js · wsmeter.js — docs/lightsout.md "THE LAB"):
// unlisted, linked from nowhere, not a registered game yet; a bot = its own account + connection; the alarm reports. The browser half
// (real sockets on the emulators, 390 × 844): tests/integration/lightsout-lab.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const LO = 'js/games/lightsout/';

test('THE PAGE: noindex, linked from nowhere, mapped like Vercel\'s cleanUrls, in THE PAGES LOAD list', () => {
  const html = read('lightsout-lab.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /<script type="module" src="js\/games\/lightsout\/lab\.js"/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/, 'no user-scalable=no');
  const urls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('https://fonts.'));
  assert.deepEqual(urls, ['assets/favicon-64.png', 'css/base.css', 'css/lightsout-lab.css', 'js/games/lightsout/lab.js'], 'its own files only — no three.js, no art');
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', 'daychart.html', 'jaywalk-lab.html', 'highrise-play.html', 'freefall-play.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json'])
    assert.ok(!/lightsout/i.test(read(f)), `${f} does not name it (linked from nowhere)`);
  assert.match(read('scripts/serve.mjs'), /path === '\/lightsout-lab'/);
  assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/lightsout-lab', "!!document\.querySelector\('#app \.lo-lobby'\)"\]/);
  assert.ok(!read('.vercelignore').split('\n').some(l => /lightsout/.test(l)), 'it ships');
});

test('NOT A GAME YET (P1 = the spike): no GAMES row, no meta, no cartridge — only the lab reaches it', () => {
  for (const f of ['js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'js/games/preload-graph.js', 'js/app.js'])
    assert.ok(!/lightsout/i.test(read(f)), `${f} does not name it`);
  for (const f of ['index.js', 'meta.js', 'view.js', 'director.js']) assert.ok(!existsSync(new URL(`../${LO}${f}`, import.meta.url)), `no ${f} yet (P3+)`);
});

test('A BOT = ITS OWN PLAYER: its own app, its own anonymous sign-in kept in memory, its own socket — in a module worker', () => {
  const w = read(`${LO}lab-bot.worker.js`), lab = read(`${LO}lab.js`);
  assert.match(w, /sdk\.initializeApp\(emu \? EMU_CONFIG : firebaseConfig, `lo-bot-\$\{id\}`\)/);
  assert.match(w, /sdk\.initializeAuth\(app, \{ persistence: sdk\.inMemoryPersistence \}\)/, 'never the page\'s account (IndexedDB is shared by an origin\'s workers)');
  assert.match(w, /uid = \(await sdk\.signInAnonymously\(auth\)\)\.user\.uid;/);
  assert.match(w, /const meter = installWsMeter\(self\);/); assert.ok(w.indexOf('installWsMeter(self)') < w.indexOf('firebase-app.js`)'), 'the meter is in before the SDK loads');
  assert.match(w, /createNet\(\{ db, match, uid, input:/, 'the same net as a phone');
  assert.doesNotMatch(w, /from '\.\.\/\.\.\/firebase\.js'/, 'never through the page\'s connection');
  assert.match(lab, /new Worker\(new URL\('\.\/lab-bot\.worker\.js', import\.meta\.url\), \{ type: 'module' \}\)/);
  assert.match(lab, /const meter = installWsMeter\(\);/);
});

test('THE LAB: the page\'s writes go through firebase.js; the alarm is loud + reported; the switches are there', () => {
  const dbs = read(`${LO}lab-db-page.js`) + read(`${LO}lab-db.js`), lab = read(`${LO}lab.js`), fb = read('js/firebase.js');
  assert.match(fb, /export const onChildAdded = call\('onChildAdded'\);/);
  assert.ok(read(`${LO}lab-db-page.js`).includes("import * as F from '../../firebase.js';") && !/firebase\.js'/.test(read(`${LO}lab-db.js`).replace(/^\/\/.*$/gm, '')), 'the adapter of the page is its own file — the worker of a bot never pulls firebase.js in');
  for (const op of ['F.set(ref(path), v)', 'F.update(ref(path), patch)', 'F.remove(ref(path))', 'F.runTransaction(ref(path)']) assert.ok(dbs.includes(op), `the page's ${op.split('(')[0]} is firebase.js's (THE RULES-LAG's one write path)`);
  assert.match(dbs, /\{ applyLocally: false \}/, 'the stamp + the idle marker: a transaction never applied locally (the proof writer\'s pattern)');
  assert.match(lab, /reportError\(new Error\(`LIGHTS OUT DESYNC — tick \$\{d\.tick\}: \$\{d\.mine\} ≠ \$\{d\.theirs\}/, 'a desync goes to /admin with the tick + both hashes');
  assert.match(lab, /hud\.alarmEl\.hidden = false;/);
  for (const q of ["num('bots', 0)", "num('delay', NET.delay)", "P.get('desync') === '1'", "P.get('drop')", "P.get('watch') === '1'", "num('mins', 0)"]) assert.ok(lab.includes(q), q);
  assert.match(lab, /api\('report', \{ lo: m \}/, 'the server\'s verdict through the EXISTING function');
  assert.match(lab, /want\('lightsout-lab'\);/, 'THE PARKED DATABASE: the lab asks for the line by name');
  // (the meter + the lab's files stay the lab's: the engine, the lockstep and the net never import them)
  for (const f of ['engine.js', 'lockstep.js', 'replay.js', 'net.js', 'bot.js', 'tuning.js', 'rng.js']) assert.ok(![...read(`${LO}${f}`).matchAll(/from '([^']+)'/g)].some(m => /wsmeter|lab-|firebase/.test(m[1])), `${f} imports no lab file, no database`);
});

test('THE VIEW: the colour rules + no layout read in a frame', () => {
  const v = read(`${LO}lab-view.js`);
  assert.match(v, /SEAT_COLORS = Object\.freeze\(\['#35e0ff', '#4d7dff', '#b06bff', '#ffffff'\]\)/, 'CYAN · BLUE · VIOLET · WHITE');
  assert.match(v, /SEAT_NAMES = Object\.freeze\(\['CYAN', 'BLUE', 'VIOLET', 'WHITE'\]\)/);
  const src = v.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
  assert.ok(!/gold|#ffd700|#ffc/i.test(src), 'no gold');
  assert.ok(!/getBoundingClientRect|clientWidth|clientHeight|offsetWidth/.test(src), 'sizes come from the ResizeObserver');
  assert.match(v, /new ResizeObserver/);
  const css = read('css/lightsout-lab.css');
  assert.ok([...css.matchAll(/^\.([a-z-]+)/gm)].every(m => m[1].startsWith('lo-')), 'every class is lo-');
  assert.match(css, /\.lo-net-btn \{[^}]*min-width: 56px; min-height: 44px;/); assert.match(css, /\.lo-btn \{ min-height: 52px;/); assert.match(css, /\.lo-code-in \{[^}]*font-size: 22px;/, 'inputs ≥ 16 px');
});
