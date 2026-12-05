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
  // (SIDEWAYS P4A — a hidden cartridge now: its engine's integer dice ARE js/games/lightsout/rng.js (since P1), so the preload graph names
  //  exactly that ONE file of LIGHTS OUT — SIDEWAYS's dice, never LIGHTS OUT itself)
  const loNamed = f => (f === 'js/games/preload-graph.js' ? read(f).replace(/"js\/games\/lightsout\/rng\.js",?/g, '') : read(f));
  assert.deepEqual(read('js/games/preload-graph.js').match(/lightsout[^"]*/gi) || [], ['lightsout/rng.js'], 'the preload graph names ONE lightsout file: rng.js (SIDEWAYS\'s dice)');
  for (const f of ['js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'js/games/preload-graph.js', 'js/app.js'])
    assert.ok(!/lightsout/i.test(loNamed(f)), `${f} does not name it`);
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

test('P2 — NET FEEL in the lab: a bot is a whole client with the same rollback + switches; it tells the page when its own timer drifted', () => {
  const w = read(`${LO}lab-bot.worker.js`), lab = read(`${LO}lab.js`), net = read(`${LO}net.js`);
  assert.match(w, /botInput\(net\.L\.P, net\.stats\.me, mem, skill\)/, 'a bot reads the world of THE PICTURE, like a thumb');
  assert.match(w, /rollback, ownDelay: delay \|\| 0, spike, spikeSeed: 7919 \* id,/, 'the rollback window of the page, delay + spike switch — its own seed');
  assert.match(lab, /b\.w\.postMessage\(\{ cmd: 'boot', id: b\.id, emu: useEmulator, skill: OPT\.skill, rollback: OPT\.rollback, spike: OPT\.spike, profile: OPT\.botp \}\);/);
  assert.match(lab, /else if \(m\.name === 'late' && net\) net\.noteLate\(m\.data\.seat, m\.data\.from, m\.data\.to\);/, 'THROTTLED: the late timer of a bot reaches the wait classes of the page');
  assert.match(net, /say\('late', \{ seat: me, from: p0, to: prod - 1, ms: gap \}\);/);
  assert.match(lab, /createNet\(\{ db, match: m, uid, input, watch: OPT\.watch, onEvent, bendAt: OPT\.desync \? 200 : -1, rollback: OPT\.rollback, ownDelay: OPT\.ownDelay \? OPT\.delay : 0, spike: OPT\.spike, spikeSeed: 9001 \}\);/);
  assert.match(lab, /hostMatch\(db, m, uid, \{ seed, delay: roomDelay\(OPT\.delay\), lab: local \? OPT\.lab \|\| 0 : 0 \}\)/, 'the meta.d of the room stays what the rules take (2 … 8) — a lower delay is the own delay of each phone (P6: the seed carries THE LOOK — look.js#seedFor)');
  assert.match(lab, /lightsout-lab\?join=\$\{match\.toUpperCase\(\)\}/, 'A REAL SECOND DEVICE: the room shows its join link');
  // (the net + the lockstep import no view: feel.js + the bench are the lab's / the view's)
  for (const f of ['engine.js', 'lockstep.js', 'replay.js', 'net.js', 'bot.js', 'tuning.js', 'rng.js']) assert.ok(![...read(`${LO}${f}`).matchAll(/from '([^']+)'/g)].some(m => /feel|bench/.test(m[1])), `${f} imports no view math`);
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

test('P4 — THE REAL RUN in the lab: the gun pick + THE PICK travel as input bytes; PRACTICE is LOCAL (no database); a lab switch never leaves the phone; the view makes nothing in a frame', () => {
  const lab = read(`${LO}lab.js`), loc = read(`${LO}lab-local.js`), view = read(`${LO}lab-view.js`), css = read('css/lightsout-lab.css');
  // the starting gun + the pick ride on the byte until the world holds them (no side channel: the log is the only thing that travels)
  assert.match(lab, /if \(W\.ph === PH_OPEN\) \{ lockQ\.length = 0; if \(W\.tgun\[me\] !== gun\) half = gunHalf\(gun\); \}/);
  assert.match(lab, /if \(pickWant >= 0 && W\.tpk\[me\] < 0\) half = pickHalf\(pickWant\);/);
  assert.match(lab, /else if \(W\.won && \(W\.tvt\[me\] === 1\) !== voteWant\) half = voteWant \? VOTE_ON : VOTE_OFF;/, 'CALL IT A NIGHT: only once the overlord is beaten');
  // P7 — the tick's byte = what the thumb WALKED since the last one (the thumb's integral), the half riding on it
  assert.match(lab, /return liveThumb\(L, W, me\) \? thumb\.take\(performance\.now\(\), speedOf\(W, me\), half, \(net\.clock\(\) - \(tick - net\.stats\.delay\)\) \* TICK_MS\) : thumb\.plain\(half\);/);
  assert.match(lab, /store\('lo:gun', String\(i\)\)/, 'the gun is kept on this phone');
  // a switch (a jump to a wave, GOD) = a LOCAL run by force; only a local host writes `meta.lab`
  assert.match(lab, /local: P\.get\('local'\) === '1' \|\| P\.has\('wave'\) \|\| P\.get\('god'\) === '1',/);
  assert.match(lab, /local = createLocalDb\(\); db = local\.client\(\); uid = 'you';/);
  assert.match(lab, /if \(local\) server = 'not asked \(a local run: nothing left this phone\)';/);
  // lab-local.js: the same net over a tree in memory — no database, no network
  assert.deepEqual([...loc.replace(/\/\/.*$/gm, '').matchAll(/from '([^']+)'/g)].map(m => m[1]).sort(), ['./bot.js', './engine.js', './net.js']);
  assert.doesNotMatch(loc.replace(/\/\/.*$/gm, ''), /firebase|fetch\(|WebSocket|XMLHttpRequest|import\(/);
  assert.match(loc, /return q\[2\] === 'n' \? v === cur \+ 1 : read\(path\) === null && v === String\(cur\);/, 'a seat is taken with the counter: two bots never share one');
  // THE PICK's sheet is built once a pick, then only set in place (never re-rendered under a finger)
  assert.match(lab, /if \(!pickUi \|\| pickUi\.key !== key\) \{/); assert.match(lab, /hud\.bossFill\.style\.transform = `scaleX\(/, 'the bar of the overlord moves by transform only');
  // ZERO GARBAGE IN THE LIVE FRAME: the view's draw makes no object, array, closure or string
  const i = view.indexOf('    draw(S, o) {'), j = view.indexOf('    close() {', i), draw = view.slice(i, j).replace(/\/\/.*$/gm, '');
  assert.ok(i > 0 && j > i && draw.length > 6000);
  assert.doesNotMatch(draw, /\bnew \w|=>|\[\s*\]|\{\s*\}|\.\.\.|\.(map|filter|slice|concat|push|forEach|keys|entries|join)\(|`/, 'draw(): nothing is made in a frame');
  assert.doesNotMatch(draw, /getBoundingClientRect|clientWidth|offsetWidth/, 'no layout read in a frame');
  // every tap target of the new pieces is ≥ 44 pt; no capsule shapes (NO PILLS)
  for (const [cls, min] of [['lo-gun', 72], ['lo-card', 196], ['lo-vote', 48], ['lo-btn.lo-sm', 48]]) {   // (P5: THE CARD is a big card now)
    const at = css.indexOf(`.${cls} {`), rule = at >= 0 ? css.slice(at, css.indexOf('}', at)) : '';
    assert.ok(rule.includes(`min-height: ${min}px`), `.${cls}: a ${min} pt target`);
  }
  assert.doesNotMatch(css, /border-radius: (999|9999|50)px|border-radius: 100px/);
  // P5 — YOUR BUILD's button is a 44 pt target; its strip never takes a touch (it never covers the play: only between waves)
  for (const cls of ['lo-build-btn']) { const at = css.indexOf(`.${cls} {`), rule = css.slice(at, css.indexOf('}', at)); assert.ok(/min-height: 44px/.test(rule) && /min-width: (4[4-9]|[5-9]\d)px/.test(rule), `.${cls}: 44 pt`); }
  assert.match(css.slice(css.indexOf('.lo-build {'), css.indexOf('}', css.indexOf('.lo-build {'))), /pointer-events: none/);
  assert.match(lab, /const between = me >= 0 && !W\.over && \(W\.ph === PH_REST \|\| W\.ph === PH_OPEN\)/, 'the BUILD button only between waves');
});
