// SIDEWAYS P1 — THE FEEL LAB, read as source (sideways-lab.html · css/sideways-lab.css · js/games/sideways/lab.js · view.js · car.js —
// docs/sideways.md "THE LAB"): unlisted, linked from nowhere, ZERO server calls, not a registered game; the input's rules; the car + its
// credit; zero garbage as source. The browser half (real touches, Chromium + WebKit, the shots, 4× CPU): tests/integration/sideways-lab.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const SW = 'js/games/sideways/';
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('THE PAGE: noindex, linked from nowhere, mapped like Vercel\'s cleanUrls, in THE PAGES LOAD list, three.js 0.160 the READABLE build', () => {
  const html = read('sideways-lab.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /<script type="module" src="js\/games\/sideways\/lab\.js"/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/, 'no user-scalable=no');
  assert.match(html, /"three": "https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.js"/, 'the same version + build as JAYWALK');
  assert.doesNotMatch(html, /three\.module\.min/);
  assert.equal(html.match(/"three": "([^"]+)"/)[1], read('jaywalk-lab.html').match(/"three": "([^"]+)"/)[1], 'JAYWALK\'s three.js, to the letter');
  const urls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('https://fonts.'));
  assert.deepEqual(urls, ['assets/favicon-64.png', 'css/base.css', 'css/components.css', 'css/sideways-lab.css', 'js/games/sideways/lab.js'], 'its own files only');
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', 'daychart.html', 'jaywalk-lab.html', 'highrise-play.html', 'freefall-play.html', 'lightsout-lab.html', 'lightsout-models.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json'])
    assert.ok(!/sideways-lab|games\/sideways|sideways\.md/i.test(read(f)), `${f} does not name it (linked from nowhere)`);
  assert.match(read('scripts/serve.mjs'), /path === '\/sideways-lab'/);
  assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/sideways-lab', "!!document\.querySelector\('#app \.sw-stage'\)/);
  assert.ok(!read('.vercelignore').split('\n').some(l => /sideways/.test(l)), 'it ships');
});

test('NOT A GAME YET (P1 = the feel lab): no GAMES row, no meta, no cartridge — only the lab reaches it', () => {
  for (const f of ['js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'js/games/preload-graph.js', 'js/app.js'])
    assert.ok(!/games\/sideways|SIDEWAYS|sideways-lab/.test(read(f)), `${f} does not name it`);
  for (const f of ['index.js', 'meta.js', 'director.js', 'logic.js']) assert.ok(!existsSync(new URL(`../${SW}${f}`, import.meta.url)), `no ${f} yet`);
});

test('ZERO SERVER WRITES: the lab opens no database, calls no /api, sends nothing anywhere', () => {
  for (const f of ['lab.js', 'view.js', 'car.js']) {
    const src = code(`${SW}${f}`);
    assert.doesNotMatch(src, /initFirebase|firebase\.js|profile\/api|\/api\/|sendBeacon|XMLHttpRequest|WebSocket|reportError|errlog/, `${f}: no database, no /api, no report`);
    assert.doesNotMatch(src, /method:\s*'POST'/, `${f}: nothing posted`);
  }
  const fetches = ['lab.js', 'view.js', 'car.js'].flatMap(f => [...code(`${SW}${f}`).matchAll(/fetch\(([^)]*)\)/g)].map(m => m[1]));
  assert.deepEqual(fetches, ['`${url}?v=${CAR_REV}`'], 'ONE fetch: the car\'s own file');
  // what it keeps: this browser's best score, nothing else
  const keys = [...code(`${SW}lab.js`).matchAll(/localStorage\.(?:get|set)Item\('([^']+)'/g)].map(m => m[1]);
  assert.deepEqual([...new Set(keys)], ['sw:lab:best']);
});

test('THE INPUT: hold anywhere — pointerdown / up / cancel on the stage, non-passive + prevented; no callout, selection, zoom or scroll', () => {
  const lab = code(`${SW}lab.js`), css = read('css/sideways-lab.css');
  assert.match(lab, /stage\.addEventListener\('pointerdown', e => \{ e\.preventDefault\(\); downs\+\+; press\(e\);/);
  assert.match(lab, /stage\.addEventListener\('pointerup', lift, \{ passive: false \}\);/); assert.match(lab, /stage\.addEventListener\('pointercancel', lift, \{ passive: false \}\);/);
  assert.match(lab, /for \(const ev of \['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart'\]\) stage\.addEventListener\(ev, e => e\.preventDefault\(\), \{ passive: false \}\);/);
  assert.doesNotMatch(lab, /addEventListener\('click'/, 'never a click on a plain area (iOS sends none)');
  assert.match(lab, /window\.addEventListener\('blur', \(\) => \{ downs = 0; keyDown = false; \}\);/, 'a page that lost the screen lets go');
  for (const rule of ['touch-action: none', '-webkit-touch-callout: none', '-webkit-user-select: none', 'user-select: none']) {
    assert.ok(css.match(/\.sw-stage \{[^}]*\}/)[0].includes(rule), `.sw-stage: ${rule}`);
    assert.ok(css.match(/\.sw-lab-on \{[^}]*\}/g).join(' ').includes(rule), `the body: ${rule}`);
  }
  // the press counts at the NEXT tick; the picture = the latest tick + the part of the next already passed, with the thumb as it is NOW
  assert.match(lab, /const hNow = bot \? bot\.held\(R\) : \(held\(\) \? 1 : 0\);\s*tick\(R, hNow\);/);
  assert.match(lab, /copyCar\(S, K\); step\(S, R\.course, hNow\);/, 'the look ahead is THE ENGINE\'s own step on a spare car');
  assert.match(lab, /if \(N\[ACC\] >= TICK_MS\) N\[ACC\] = 0;/, 'a long stall drops its time — never a burst of ticks');
  // the starting thumb is not a drift; the OUT card ignores a thumb for 450 ms
  assert.match(lab, /state = 'run'; armed = false;/); assert.match(lab, /if \(state === 'out'\) \{ if \(performance\.now\(\) - N\[OUT_AT\] > 450\) start\(\); return; \}/);
});

test('THE REPLAY LINE + THE PANEL: after every run replay(seed, log) is compared with the live run; a difference is RED and opens the panel', () => {
  const lab = code(`${SW}lab.js`);
  assert.match(lab, /const r = resultOf\(R\), log = logOf\(R\), v = replay\(seed, log, T\);/, 'the run\'s own table');
  assert.match(lab, /const same = v\.ok && v\.corners === r\.corners && v\.outTick === r\.outTick && v\.hash === r\.hash && v\.distance === r\.distance;/);
  assert.match(lab, /\? `✓ REPLAY = LIVE —/); assert.match(lab, /: `✕ REPLAY ≠ LIVE —/);
  assert.match(lab, /if \(!same\) \{ panel\.hidden = false;/);
  assert.match(lab, /const panel = h\('div\.sw-panel', \{ id: 'sw-panel', hidden: true \}/, 'closed by default');
  for (const k of ['seed', 'look', 'car', 'paint', 'turn', 'grip', 'assist', 'speed', 'from', 'bot', 'panel', 'dpr', 'aa']) assert.ok(read(`${SW}lab.js`).includes(`?${k}=`), `the header names ?${k}=`);
  assert.match(lab, /tubeButton\('TAP TO DRIVE AGAIN', \{ kind: 'main'/, 'THE NEON TUBE: the one pink main');
  assert.equal((lab.match(/tubeButton\(/g) || []).length, 1);
  assert.doesNotMatch(read('css/sideways-lab.css'), /border-radius: (?:9999|999|100)px|border-radius: 50%/, 'NO PILLS');
  assert.doesNotMatch(read('css/sideways-lab.css'), /^\.btn/m, 'the tube is the shell\'s');
});

test('THE LOOK: the phone\'s GAME LOOK read live (kit/look.js), ?look= forces; DAY = the sun\'s shadow map, NIGHT = the glow layer\'s twins + the bloom', () => {
  const lab = code(`${SW}lab.js`), view = code(`${SW}view.js`);
  assert.match(lab, /import \{ currentLook, resolveLook, sunUpNow, LOOK_EVENT \} from '\.\.\/kit\/look\.js';/);
  assert.match(lab, /const l = forcedLook \|\| resolveLook\(currentLook\(\), sunUp\);/); assert.match(lab, /window\.addEventListener\(LOOK_EVENT, paintLook\);/);
  assert.match(view, /sun\.castShadow = !night;\s*renderer\.shadowMap\.enabled = !night;/);
  assert.match(view, /topGlow\.layers\.set\(LAYER_GLOW\)/); assert.match(view, /lampGlow\.layers\.set\(LAYER_GLOW\)/);
  assert.match(view, /const topGlowM = new THREE\.MeshBasicMaterial/, 'THE BLOOM PASS DRAWS TWINS: the glow layer has its own materials');
  assert.match(view, /a\.setSize\(Math\.max\(2, w >> 1\), Math\.max\(2, h >> 1\)\); b\.setSize\(Math\.max\(2, w >> 2\)/, 'the bloom at half + quarter size');
  assert.match(view, /antialias: antialias == null \? devDpr < 2 : !!antialias/, 'NO MSAA ON A SHARP SCREEN');
});

test('ZERO GARBAGE IN PLAY (as source): the frame + the road\'s rebuild make no list, record, closure, spread or string', () => {
  const view = code(`${SW}view.js`), lab = code(`${SW}lab.js`);
  const body = (src, from, to) => src.slice(src.indexOf(from), src.indexOf(to, src.indexOf(from)));
  const frame = body(view, '    frame(d) {', '    meter,\n').slice(12), rebuild = body(view, '  function rebuild(k0) {', '  const tgt = new THREE.Vector3()').slice(24), loop = body(lab, 'function frame(now) {', 'window.__sw = {').slice(20);
  for (const [name, src] of [['view.frame', frame], ['view.rebuild', rebuild], ['lab.frame', loop]]) {
    assert.ok(src.length > 800, `${name} found`);
    assert.doesNotMatch(src, /=>|\bfunction\b|\bnew \w|\[\s*\.\.\.|\{\s*\.\.\.|`|\.map\(|\.filter\(|\.slice\(|\.push\(|\.concat\(|Object\.\w+\(|JSON\./, `${name}: no closure, no new, no spread, no template, no list method`);
    assert.doesNotMatch(src.replace(/TINTS\[[^\]]*\]/g, ''), /=\s*\[[^\]]|=\s*\{[^}]/, `${name}: no list / record literal`);
  }
  assert.match(lab, /const N = new Float64Array\(5\)/, 'the clocks live in a typed array (a float in a closure\'s variable is a new box a write)');
  assert.match(lab, /const D = new Float64Array\(DRAWN\.n\)/, 'the drawn car = ONE typed record');
  assert.match(view, /const SM = new Float64Array\(4\), NUM = new Float64Array\(2\);/); assert.match(view, /const GV = new Float64Array\(9\);/);
});

test('THE CAR: the owner\'s file as it came + its exact credit; the Paint material is the colour; the wheels spin by the speed; ?car=box', () => {
  const at = new URL('../assets/sideways/models/car.glb', import.meta.url), buf = readFileSync(at);
  assert.equal(statSync(at).size, 316224, 'the file the owner delivered, byte for byte');
  assert.equal(buf.readUInt32LE(0), 0x46546c67, 'a GLB');
  const json = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString('utf8'));
  assert.deepEqual(json.nodes.filter(n => n.children).map(n => n.name).sort(), ['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'], 'the four wheel groups');
  assert.equal(json.materials.filter(m => m.name === 'Paint').length, 1, 'ONE Paint material');
  assert.ok(!json.images && !json.textures, 'no textures: nothing branded can ride in');
  assert.ok(json.nodes.every(n => !n.name || /^(group\d+|Wheel_(FL|FR|RL|RR))$/.test(n.name)), 'anonymous node names — no make, no badge');
  const credits = read('assets/sideways/models/CREDITS.md');
  assert.ok(credits.includes('"80s Car" by Nick Ladd, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), via Poly Pizza (https://poly.pizza/m/7tPSW5UYD20)'), 'the exact credit line');
  assert.match(credits, /Two changes were made to the file/, 'CC BY: the changes are said');
  // … and ON THE PAGE that serves the car: a .md never ships (.vercelignore), so the lab's panel carries the credit + both links
  assert.ok(read('.vercelignore').split(/\r?\n/).includes('*.md'));
  const page = read(`${SW}lab.js`);
  assert.ok(page.includes("ext('https://poly.pizza/m/7tPSW5UYD20', '“80s Car” by Nick Ladd'), ', licensed under ', ext('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0'), ', via Poly Pizza"), 'the credit line in the panel');
  const car = code(`${SW}car.js`), view = code(`${SW}view.js`), lab = code(`${SW}lab.js`);
  assert.match(car, /else if \(pr\.name === 'Paint'\) paintP\.add\(/); assert.match(car, /const paint = new THREE\.MeshLambertMaterial\(\{ color: 0xff2fa0 \}\);/, 'hot pink by default');
  assert.match(lab, /const paint = \/\^\[0-9a-f\]\{6\}\$\/i\.test\(q\.get\('paint'\) \|\| ''\) \? `#\$\{q\.get\('paint'\)\}` : '#ff2fa0';/);
  assert.match(view, /const roll = dspd \* dt \/ car\.radius;\s*for \(let i = 0; i < 4; i\+\+\) car\.wheels\[i\]\.rotation\.x -= roll;/, 'the wheels roll by the distance driven');
  assert.match(car, /const names = \['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'\];/);
  assert.match(lab, /car = q\.get\('car'\) === 'box' \? boxCar\(\) : await loadCar\(\);/); assert.match(lab, /catch \{ car = boxCar\(\); app\.dataset\.car = 'box'; \}/, 'a car that will not load = the box, never a dead page');
  // night: the lamps + their glows + the underglow; day: none of it, a real shadow
  assert.match(view, /glow\.visible = night;/); assert.match(view, /car\.paint\.emissive\.copy\(paintC\)\.multiplyScalar\(night \? 0\.42 : 0\)/);
  assert.match(car, /const mesh = new THREE\.Mesh\(g, m\); mesh\.castShadow = true;/, 'by day the car throws a real shadow');
  // the skid trails: from the rear wheels' real places
  assert.match(view, /const lx = car\.rear\[r\]\[0\], lz = car\.rear\[r\]\[1\], wx = cx \+ lx \* ch - lz \* shh, wz = cz \+ lx \* shh \+ lz \* ch;/);
  assert.match(car, /rear: \[\[hubs\[2\]\[0\] \* S, hubs\[2\]\[2\] \* S\], \[hubs\[3\]\[0\] \* S, hubs\[3\]\[2\] \* S\]\],/, 'Wheel_RL + Wheel_RR\'s hubs');
});
