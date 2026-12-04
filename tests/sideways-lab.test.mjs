// SIDEWAYS P1 + P2A — THE FEEL LAB, read as source (sideways-lab.html · css/sideways-lab.css · js/games/sideways/lab.js · view.js · car.js —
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
  assert.match(lab, /stage\.addEventListener\('pointerdown', e => \{ e\.preventDefault\(\); thumbDown\(e\); press\(e\);/);
  assert.match(lab, /stage\.addEventListener\('pointerup', lift, \{ passive: false \}\);/); assert.match(lab, /stage\.addEventListener\('pointercancel', lift, \{ passive: false \}\);/);
  assert.match(lab, /for \(const ev of \['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart'\]\) stage\.addEventListener\(ev, e => e\.preventDefault\(\), \{ passive: false \}\);/);
  assert.doesNotMatch(lab, /addEventListener\('click'/, 'never a click on a plain area (iOS sends none)');
  assert.match(lab, /window\.addEventListener\('blur', \(\) => \{ letGo\(\); \}\);/, 'a page that lost the screen lets go');
  assert.match(lab, /function letGo\(\) \{ PID\.fill\(-1\); newest = -1; keyInp = IN_NONE; \}/, '… every thumb + every key');
  for (const rule of ['touch-action: none', '-webkit-touch-callout: none', '-webkit-user-select: none', 'user-select: none']) {
    assert.ok(css.match(/\.sw-stage \{[^}]*\}/)[0].includes(rule), `.sw-stage: ${rule}`);
    assert.ok(css.match(/\.sw-lab-on \{[^}]*\}/g).join(' ').includes(rule), `the body: ${rule}`);
  }
  // the press counts at the NEXT tick; the picture = the latest tick + the part of the next already passed, with the thumb as it is NOW
  assert.match(lab, /const hNow = bot \? bot\.held\(R\) : inputNow\(\);\s*tick\(R, hNow\);/);
  assert.match(lab, /const a = N\[ACC\] \/ TICK_MS, hNow = bot \? K\.inp : inputOf\(T, inputNow\(\)\);/, 'the drawn car reads the thumb as the run\'s steering does');
  assert.match(lab, /copyCar\(S, K\); step\(S, R\.course, hNow\);/, 'the look ahead is THE ENGINE\'s own step on a spare car');
  assert.match(lab, /if \(N\[ACC\] >= TICK_MS\) N\[ACC\] = 0;/, 'a long stall drops its time — never a burst of ticks');
  // the starting thumb is not a drift; the OUT card ignores a thumb for 450 ms
  assert.match(lab, /state = 'run'; armed = false;/); assert.match(lab, /if \(state === 'out'\) \{ if \(performance\.now\(\) - N\[OUT_AT\] > 450\) start\(\); return; \}/);
});

test('THE REPLAY LINE + THE PANEL: after every run replay(seed, log) is compared with the live run; a difference is RED and opens the panel', () => {
  const lab = code(`${SW}lab.js`);
  assert.match(lab, /const r = resultOf\(R\), log = logOf\(R\), v = replay\(seed, log, T\);/, 'the run\'s own table');
  assert.match(lab, /const same = v\.ok && v\.corners === r\.corners && v\.outTick === r\.outTick && v\.hash === r\.hash && v\.distance === r\.distance && v\.stage === r\.stage;/);
  assert.match(lab, /\? `✓ REPLAY = LIVE —/); assert.match(lab, /: `✕ REPLAY ≠ LIVE —/);
  assert.match(lab, /if \(!same\) \{ panel\.hidden = false;/);
  assert.match(lab, /const panel = h\('div\.sw-panel', \{ id: 'sw-panel', hidden: true \}/, 'closed by default');
  for (const k of ['seed', 'look', 'steer', 'stage', 'from', 'car', 'paint', 'turn', 'grip', 'assist', 'speed', 'tier', 'bot', 'panel', 'dpr', 'aa']) assert.ok(read(`${SW}lab.js`).includes(`?${k}=`), `the header names ?${k}=`);
});

test('NO PILLS (P2A): the OUT card\'s button is the shell\'s end-screen BAR — a rounded rectangle, ONE pink main; no capsule anywhere on the page', () => {
  const lab = code(`${SW}lab.js`), css = read('css/sideways-lab.css'), shell = read('css/components.css');
  assert.match(lab, /const again = h\('button\.final-bar\.sw-again', \{ type: 'button' \}, h\('span\.final-bar-t', 'DRIVE AGAIN'\)\);/);
  assert.doesNotMatch(lab, /tubeButton|btn-primary/, 'the neon tube (a capsule) is gone from the page');
  assert.match(shell, /\.final-bar \{[\s\S]{0,400}border-radius: 12px;/, 'the bar: 12 px corners');
  assert.match(css, /\.sw-out \{ --fin: #ff4fd8; --fin-ink: #1c0519;/, 'in hot pink, dark ink');
  // no capsule: every radius on the page's own sheet is a few px (a pill = a radius of half the height or more)
  const radii = [...css.matchAll(/border-radius: ([^;]+);/g)].map(m => m[1]);
  assert.ok(radii.length >= 5 && radii.every(r => /^\d+px$/.test(r) && parseInt(r, 10) <= 12), `the page's radii: ${[...new Set(radii)].join(' · ')}`);
  assert.doesNotMatch(css, /^\.btn/m, 'no button style of its own');
});

test('THE STEERING on the page (P2A): ?steer=road|split|next is the run\'s table; SPLIT hears the HALF of the screen; its guide goes after the first presses', () => {
  const lab = code(`${SW}lab.js`), css = read('css/sideways-lab.css');
  assert.match(lab, /const steerName = STEERS\.includes\(q\.get\('steer'\)\) \? q\.get\('steer'\) : STEERS\[0\];\s*over\.steer = STEERS\.indexOf\(steerName\);/, 'road-ahead unless the link says otherwise');
  assert.match(lab, /PID\[s\] = e\.pointerId; PSIDE\[s\] = e\.clientX < stageW \/ 2 \? IN_LEFT : IN_RIGHT; newest = s;/, 'a thumb = its half of the stage (the width is the observer\'s — never a layout read in a frame)');
  assert.match(lab, /const inputNow = \(\) => \(!armed \? IN_NONE : newest >= 0 \? PSIDE\[newest\] : keyInp\);/, 'the newest thumb speaks');
  assert.match(lab, /const KEYS = new Map\(\[\[' ', IN_HOLD\], \['Enter', IN_HOLD\], \['ArrowUp', IN_HOLD\], \['ArrowDown', IN_HOLD\], \['ArrowLeft', IN_LEFT\], \['ArrowRight', IN_RIGHT\]\]\);/);
  assert.match(lab, /const splitEl = h\('div\.sw-split', \{ hidden: !SPLIT, 'aria-hidden': 'true' \}, h\('i\.sw-split-line'\), h\('span\.sw-split-a\.is-l', h\('b', '◀'\), 'LEFT'\), h\('span\.sw-split-a\.is-r', 'RIGHT', h\('b', '▶'\)\)\);/);
  assert.match(lab, /if \(SPLIT && splitN < 4 && \+\+splitN === 4\) \{ splitEl\.classList\.add\('is-gone'\);/, 'gone at the run\'s fourth press');
  assert.match(lab, /if \(SPLIT\) \{ splitN = 0; splitEl\.classList\.remove\('is-gone'\); \}/, '… back for the next run');
  assert.match(css, /\.sw-split \{ position: absolute; inset: 0; pointer-events: none; opacity: 1; transition: opacity 0\.6s ease; \}/, 'it never takes a touch; it fades (opacity only)');
  assert.match(css, /\.sw-split-a \{[^}]*font-size: 17px;/); assert.match(css, /\.sw-split-a b \{ font-size: 30px;/, 'readable at 390');
  for (const m of ['road', 'split', 'next']) assert.ok(lab.includes(`${m}:`), `the panel says what ${m} does`);
  assert.match(lab, /h\('span\.sw-sw-h', 'STEERING'\), link\('road-ahead', \{ steer: null \}\), link\('split', \{ steer: 'split' \}\), link\('next \(P1\)', \{ steer: 'next' \}\),/);
});

test('THE SKY (P2A): 8 stages at their REAL size, one backdrop band at full sharpness with mipmaps, a crossfade of two pictures; the water mirrors the sky; the clouds are below the deck', async () => {
  const { SKY, SKY_W, SKY_H, CLOUD_ATLAS } = await import('../js/games/sideways/sky-data.js');
  const view = code(`${SW}view.js`), lab = code(`${SW}lab.js`), build = read('scripts/build-sideways-assets.py');
  assert.deepEqual([SKY_W, SKY_H], [1280, 720]);
  assert.deepEqual(SKY.night.map(s => s.name), ['purple', 'magenta', 'teal', 'midnight']); assert.deepEqual(SKY.day.map(s => s.name), ['peach', 'rose', 'gold', 'mint']);
  for (const look of ['night', 'day']) for (const [i, s] of SKY[look].entries()) {
    assert.equal(s.file, `${look}-${i + 1}.webp`);
    const buf = readFileSync(new URL(`../assets/sideways/sky/${s.file}`, import.meta.url));
    // a WebP's own header: RIFF … WEBP VP8 (lossy) — its frame's size is in the first frame header (14 bits each)
    assert.equal(buf.toString('latin1', 0, 4), 'RIFF'); assert.equal(buf.toString('latin1', 8, 15), 'WEBPVP8');
    const at = buf.indexOf(Buffer.from([0x9d, 0x01, 0x2a]));
    assert.ok(at > 0 && at < 64); assert.deepEqual([buf.readUInt16LE(at + 3) & 0x3fff, buf.readUInt16LE(at + 5) & 0x3fff], [1280, 720], `${s.file} is the delivery's own 1280 × 720 — never upscaled`);
    assert.ok(buf.length > 60000 && buf.length < 220000, `${s.file}: ${buf.length} bytes`);
    assert.ok(Math.abs(s.horizon - SKY[look][0].horizon) <= 2, `${look} ${s.name}: its horizon (row ${s.horizon}) sits on its master's — a crossfade never ghosts`);
    for (const k of ['top', 'mid', 'hor', 'sun', 'sea']) assert.ok(Number.isInteger(s[k]) && s[k] >= 0 && s[k] <= 0xffffff, `${s.name}.${k}`);
    assert.ok(s.sunRow <= s.horizon && s.sunRow > s.horizon - 120, 'the sun sits on the horizon');
  }
  assert.ok(SKY.night[0].horizon > 520 && SKY.night[0].horizon < 580 && SKY.day[0].horizon > 550 && SKY.day[0].horizon < 600);
  // the build script: the owner's 8 files by name (the r2 gold, never the old one), read only, kept at their size, the banding check
  for (const f of ['look/sky/sky-N1-purple.png', 'look/sky/v2/sky-N2-magenta.png', 'look/sky/v2/sky-N3-teal.png', 'look/sky/v2/sky-N4-midnight.png', 'look/sky/sky-D1-peach.png', 'look/sky/v2/sky-D2-rose.png', 'look/sky/v2/sky-D3-gold-r2.png', 'look/sky/v2/sky-D4-mint.png', 'look/clouds/clouds-C1-puffs-alpha.png', 'look/clouds/clouds-C2-wisps-alpha.png'])
    assert.ok(build.includes(`'${f}'`), `the build reads ${f}`);
  assert.ok(!/sky-D3-gold\.png'/.test(build.replace(/"""[\s\S]*?"""/, '')), 'never the old gold');
  assert.match(build, /assert im\.size == \(W, H\)/); assert.match(build, /assert s1 <= s0 \+ STEP_MORE and t1 <= TREAD_MAX/, 'a sky that would band fails the build');
  assert.doesNotMatch(build, /\.resize\(\(W|upscal(?!ed)/, 'no resize of a sky');
  assert.match(read('assets/sideways/sky/CREDITS.md'), /made with Grok for this game/);
  assert.ok(lab.includes('THE SKIES + THE CLOUDS: made with Grok for this game.'), '… and on the page (a .md never ships)');
  // the clouds' atlas: 11 clouds (6 puffs + 5 wisps), each inside its cell
  assert.equal(CLOUD_ATLAS.cells.length, 11); assert.equal(CLOUD_ATLAS.cells.filter(c => c[2] === 0).length, 6); assert.equal(CLOUD_ATLAS.cells.filter(c => c[2] === 1).length, 5);
  assert.ok(CLOUD_ATLAS.cells.every(c => c[0] > 0.3 && c[0] < 1 && c[1] > 0.1 && c[1] < 1) && CLOUD_ATLAS.cols * CLOUD_ATLAS.rows >= 11);
  assert.ok(existsSync(new URL('../assets/sideways/sky/clouds.webp', import.meta.url)) && existsSync(new URL('../assets/freefall/fx/water-normal.webp', import.meta.url)), 'the atlas + FREEFALL\'s ripple map (reused, no copy)');
  // THE VIEW. ONE backdrop (never a wrap): a band across the top, sampled at full size, with mipmaps; never upscaled; a wide screen's edges washed
  assert.match(view, /const back = new THREE\.Mesh\(new THREE\.PlaneGeometry\(2, 2\), backM\);\s*back\.frustumCulled = false; back\.renderOrder = -100;/);
  assert.match(view, /const hRow = SKY\[look\]\[0\]\.horizon \/ SKY_H, scale = pxW \/ SKY_W, whole = hRow \* SKY_H \* scale, band = Math\.min\(whole, BAND_MAX \* pxH\);/, 'the picture across the screen; the band never taller than BAND_MAX of it');
  assert.match(view, /skyU\.uTop\.value = hRow \* \(1 - band \/ whole\);/, 'a wide window shows the picture\'s lower rows (the sun + the skyline)');
  assert.match(view, /t\.generateMipmaps = mips; t\.minFilter = mips \? THREE\.LinearMipmapLinearFilter : THREE\.LinearFilter;/);
  assert.match(view, /skyTex\[l\]\[i\] = upload\(im, true, false, true\);/, 'a sky: sRGB, clamped, mipmapped');
  assert.doesNotMatch(view, /SphereGeometry|EquirectangularReflectionMapping|CubeTexture|scene\.background =/, 'never a 360° wrap');
  // THE CROSSFADE: the two stages' pictures mixed by ONE number; the stage = the GEAR UPs behind the car, looping over 4
  assert.match(view, /return mix\(texture2D\(tA, c, soft\)\.rgb, texture2D\(tB, c, soft\)\.rgb, uFade\);/);
  assert.match(view, /const S = SKY\[look\], a = S\[\(\(\(stage - 1\) % 4\) \+ 4\) % 4\], b = S\[\(\(stage % 4\) \+ 4\) % 4\]/, 'N1 → N4 → N1 · D1 → D4 → D1');
  assert.match(lab, /const FADE_TICKS = 2 \* TICK_HZ;/, '≈ 2 s');
  assert.match(lab, /if \(pinStage < 0\) \{ D\[DRAWN\.stage\] = K\.stage \+ T\.from; D\[DRAWN\.fade\] = K\.gearTick < 0 \? 1 : Math\.min\(1, \(K\.t - K\.gearTick \+ a\) \/ FADE_TICKS\); \}/);
  assert.match(lab, /const pinStage = \/\^\[1-4\]\$\/\.test\(q\.get\('stage'\) \|\| ''\) \? Number\(q\.get\('stage'\)\) - 1 : -1;/, '?stage=1..4 pins one');
  // THE WATER: the SAME sky pictures, mirrored about the horizon line + rippled by FREEFALL's map — no second render of the scene
  assert.match(view, /const WATER_F = `\$\{SKY_FN\}/); assert.match(view, /const BACK_F = `\$\{SKY_FN\}/);
  assert.match(view, /const waterU = \{ \.\.\.skyU, tN:/, 'the water reads the sky\'s own uniforms: it follows the crossfade');
  assert.match(view, /WATER_URL = 'assets\/freefall\/fx\/water-normal\.webp'/);
  assert.match(view, /float lane = exp\(-pow\(\(sc\.x - 0\.5\) \/ \(0\.035 \+ 0\.11 \* t\), 2\.0\)\);/, 'the sun\'s glitter path');
  const frame = view.slice(view.indexOf('    frame(d, plain = false) {'), view.indexOf('    meter,\n'));
  assert.equal((frame.match(/renderer\.render\(scene, cam\)/g) || []).length, 1, 'a frame draws the world ONCE — never a mirrored copy of it for the water');
  assert.equal((frame.match(/renderer\.render\(soft, cam\)/g) || []).length, 1, '… + the soft pass: its own scene of two things (the water, the clouds)');
  // THE CLOUDS: three layers, every one BELOW the deck; ONE instanced draw; they wrap around the camera and fade at the wrap
  const layers = JSON.parse(view.match(/const CLOUD_LAYERS = (\[\[[^;]+\]\]);/)[1]);
  assert.ok(layers.length === 3 && layers.every(l => l[0] < -10) && layers[0][0] < layers[1][0] && layers[1][0] < layers[2][0], `three layers below the deck, the far one first (${layers.map(l => l[0]).join(' · ')} m)`);
  assert.match(view, /const cloudG = new THREE\.InstancedBufferGeometry\(\);/); assert.match(view, /vec2 e = 1\.0 - smoothstep\(0\.4, 0\.5, abs\(rel\) \/ uTile\);/);
  assert.match(view, /clouds\.frustumCulled = false; clouds\.renderOrder = -5; soft\.add\(clouds\);/); assert.match(view, /water\.frustumCulled = false; water\.renderOrder = -10; soft\.add\(water\);/);
  // FULL SHARPNESS: the canvas at the phone's own ratio; the soft pass at half; the bloom at CSS size
  assert.match(view, /softRT\.setSize\(Math\.max\(2, pxW >> 1\), Math\.max\(2, pxH >> 1\)\);/);
  assert.match(view, /const gd = Math\.min\(dpr, 2\);\s*bloom\.size\(Math\.round\(w \* gd\), Math\.round\(h \* gd\)\);/);
  assert.match(view, /const devDpr = Math\.min\(window\.devicePixelRatio \|\| 1, 3\);/); assert.match(lab, /const TIER_DPR = \[1\.5, 2, 3\];/);
  assert.match(lab, /import \{ createTiers \} from '\.\.\/kit\/tiers\.js';/); assert.match(lab, /quiet: \(\) => state !== 'run' \}\);/, 'a quality step never lands in a run');
  // the P1 skyline of blocks is gone (the far skyline is the painting's)
  assert.doesNotMatch(view, /BLOCK_V|MAX_BLOCKS|blocks\./);
});

test('THE STUTTERS (P2A): every frame over 20 ms is NAMED; everything is uploaded + drawn once BEFORE the first drive', () => {
  const lab = code(`${SW}lab.js`), view = code(`${SW}view.js`);
  assert.match(lab, /const WHY = \['frame', 'road', 'pic', 'shader', 'dom', 'gear', 'tier', 'look'\]/);
  assert.match(lab, /if \(dt > 20 && state === 'run' && K\.t > 20\) \{ meter\.spikes\+\+; meter\.runSpikes\+\+; stutterNow\(dt, now, prevWork\); \}/);
  assert.match(view, /WORK\[0\] = performance\.now\(\);\s*\}/, 'the road\'s rebuild stamps its clock'); assert.match(view, /renderer\.initTexture\(t\);\s*WORK\[1\] = performance\.now\(\);/, 'an upload stamps its clock');
  // behind the opening: the look, ITS pictures (decoded off the frame, uploaded), two warm frames of every pass — only then TAP TO DRIVE
  assert.match(view, /im\.decoding = 'async';/);
  const open = lab.slice(lab.indexOf('window.__sw.warmed = await view.warm(lookNow);'));
  assert.ok(open.indexOf('view.frame(D);') > 0 && open.indexOf('view.frame(D);') < open.lastIndexOf('view.frame(D);') && open.lastIndexOf('view.frame(D);') < open.indexOf("state = 'ready';"), 'warm → two frames → ready');
  assert.match(lab, /let state = 'load'/); assert.match(lab, /if \(state === 'load'\) return;/, 'a tap before it is ready starts nothing');
  // a look's pictures are in BEFORE the look is shown (a GAME LOOK change mid-run uploads first, then turns)
  assert.match(lab, /view\.warm\(l\)\.then\(\(\) => \{ if \(lookNow !== l\) return; document\.body\.dataset\.look = l; N\[LOOK_AT\] = performance\.now\(\); view\.setLook\(l\); \}\);/);
  assert.match(view, /renderer\.shadowMap\.autoUpdate = false;/, 'the sun\'s map is drawn once a frame, not once a pass');
  // THE PAGE IS NOT WRITTEN IN A RUN: the meter must not be the stutter — an open panel paints at OUT (?live=1 paints it live); the ONE
  // write a run makes (a corner cleared) lands in a box of its own
  assert.match(lab, /if \(!panel\.hidden && now - N\[PANEL_AT\] > 500 && \(LIVE \|\| state !== 'run'\)\) \{ N\[PANEL_AT\] = now; paintPanel\(\); \}/);
  assert.match(lab, /LIVE = q\.get\('live'\) === '1';/); assert.ok(read(`${SW}lab.js`).includes('?live=1'));
  assert.match(read('css/sideways-lab.css'), /\.sw-num \{[^}]*min-width: 3ch; height: 72px; text-align: center; contain: layout paint style; will-change: transform; \}/);
  assert.match(lab, /if \(K\.corners !== shown\) \{ shown = K\.corners; numEl\.textContent = String\(shown\); N\[DOM_AT\] = performance\.now\(\); \}/, '… and stamps the meter\'s clock (a stutter there is named `dom`)');
});

test('THE LOOK: the phone\'s GAME LOOK read live (kit/look.js), ?look= forces; DAY = the sun\'s shadow map, NIGHT = the glow layer\'s twins + the bloom', () => {
  const lab = code(`${SW}lab.js`), view = code(`${SW}view.js`);
  assert.match(lab, /import \{ currentLook, resolveLook, sunUpNow, LOOK_EVENT \} from '\.\.\/kit\/look\.js';/);
  assert.match(lab, /const wantLook = \(\) => forcedLook \|\| resolveLook\(currentLook\(\), sunUp\);/); assert.match(lab, /window\.addEventListener\(LOOK_EVENT, paintLook\);/);
  assert.match(view, /sun\.castShadow = !night;\s*renderer\.shadowMap\.enabled = !night;/);
  assert.match(view, /bloom\.prepare\(glowScene, cam\);/, 'the glow pass draws its own scene: the occluders + the twins');
  // THE GHOSTING (P2B): the glow's scene never works a matrix out — a twin carries its original's world matrix in BOTH its matrices
  // (three.js forces a child's world matrix whenever its parent was just updated: that was the ghost); the glow target has a depth buffer
  // and the OCCLUDERS (depth only, drawn first) hide a glow exactly where its tube is hidden
  assert.match(view, /if \(!GLOW_OLD\) \{ glowScene\.matrixAutoUpdate = false; glowScene\.matrixWorldAutoUpdate = false; \}/);
  assert.match(view, /for \(let i = 0; i < TW\.length; i\+\+\) \{ TW\[i\]\.matrixWorld\.copy\(TO\[i\]\.matrixWorld\); if \(!GLOW_OLD\) TW\[i\]\.matrix\.copy\(TO\[i\]\.matrixWorld\); \}/, 'every twin rides its original, this frame');
  assert.match(view, /ride\(topGlow, road, false\);/); assert.match(view, /lampGlow = ride\(new THREE\.Mesh\(car\.lamps\.geometry, lampGlowM\), car\.lamps, false\);/);
  assert.match(view, /const occM = new THREE\.MeshBasicMaterial\(\{ colorWrite: false, side: THREE\.DoubleSide, fog: false \}\);/, 'an occluder writes depth, never colour');
  assert.match(view, /ride\(new THREE\.Mesh\(surfG, occM\), road, true\); ride\(new THREE\.Mesh\(wallG, occM\), road, true\);/, 'the deck + the walls');
  assert.match(view, /partsOcc\.instanceMatrix = parts\.instanceMatrix;/, 'the towers (the parts\' own instance matrices, shared)');
  assert.match(view, /m\.renderOrder = occluder \? -1 : 0;/, 'the occluders first');
  assert.match(view, /const a = new THREE\.WebGLRenderTarget\(4, 4, \{ \.\.\.opt, depthBuffer: true \}\)/, 'the glow target has a depth buffer');
  assert.match(view, /if \(look === 'night' && !plain\) bloom\.composite\(\);/, 'the ghost test\'s second picture: the same frame without the glow');
  assert.match(view, /const topGlowM = new THREE\.MeshBasicMaterial/, 'THE BLOOM PASS DRAWS TWINS: the glow layer has its own materials');
  assert.match(view, /a\.setSize\(Math\.max\(2, w >> 1\), Math\.max\(2, h >> 1\)\); b\.setSize\(Math\.max\(2, w >> 2\)/, 'the bloom at half + quarter size');
  assert.match(view, /antialias: antialias == null \? devDpr < 2 : !!antialias/, 'NO MSAA ON A SHARP SCREEN');
});

test('ZERO GARBAGE IN PLAY (as source): the frame + the road\'s rebuild make no list, record, closure, spread or string', () => {
  const view = code(`${SW}view.js`), lab = code(`${SW}lab.js`);
  const body = (src, from, to) => src.slice(src.indexOf(from), src.indexOf(to, src.indexOf(from)));
  const frame = body(view, '    frame(d, plain = false) {', '    meter,\n').slice(29), rebuild = body(view, '  function rebuild(k0) {', '  const tgt = new THREE.Vector3()').slice(24), loop = body(lab, 'function frame(now) {', 'window.__sw = {').slice(20);
  for (const [name, src] of [['view.frame', frame], ['view.rebuild', rebuild], ['lab.frame', loop]]) {
    assert.ok(src.length > 800, `${name} found`);
    assert.doesNotMatch(src, /=>|\bfunction\b|\bnew \w|\[\s*\.\.\.|\{\s*\.\.\.|`|\.map\(|\.filter\(|\.slice\(|\.push\(|\.concat\(|Object\.\w+\(|JSON\./, `${name}: no closure, no new, no spread, no template, no list method`);
    assert.doesNotMatch(src.replace(/TINTS\[[^\]]*\]/g, ''), /=\s*\[[^\]]|=\s*\{[^}]/, `${name}: no list / record literal`);
  }
  assert.match(lab, /const N = new Float64Array\(9\)/, 'the clocks live in a typed array (a float in a closure\'s variable is a new box a write)');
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
