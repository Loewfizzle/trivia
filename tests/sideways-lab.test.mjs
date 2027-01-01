// SIDEWAYS P1 + P2A + P2B — THE FEEL LAB, read as source (sideways-lab.html · css/sideways-lab.css · js/games/sideways/lab.js · stage.js · view.js ·
// car.js — docs/sideways.md "THE LAB"): unlisted, linked from nowhere, ZERO server calls (P4A: SIDEWAYS becomes a game — the lab stays off
// the server); the input's rules; the car + its credit; zero garbage as source. (P4A: the run loop moved WHOLE from lab.js into the shared
// stage.js — the lab's checks read the two together.) The browser half (real touches, Chromium + WebKit, the shots, 4× CPU): tests/integration/sideways-lab.mjs.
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

test('THE LAB STAYS OFF THE SERVER (P4A — SIDEWAYS becomes a game; the lab is still the feel lab): its whole module graph makes ZERO server calls — no database, no /api, no room, no host', () => {
  // the lab's static module graph (lab.js → stage.js → …): walked here, so a new file in it is checked the day it is imported
  const seen = new Set(), todo = [`${SW}lab.js`];
  while (todo.length) {
    const f = todo.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    for (const m of read(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+'(\.[^']+)'/gm))
      todo.push(new URL(m[1], new URL(`../${f}`, import.meta.url)).href.slice(new URL('../', import.meta.url).href.length));
  }
  for (const f of ['js/games/sideways/stage.js', 'js/games/sideways/view.js', 'js/games/sideways/engine.js', 'js/games/sideways/ranges.js']) assert.ok(seen.has(f), `the lab runs ${f}`);
  for (const f of ['js/firebase.js', 'js/firebase-config.js', 'js/games/registry.js', 'js/host.js', 'js/room.js', 'js/store.js', 'js/app.js', 'js/errlog.js', 'js/games/kit/proof-writer.js', 'js/games/kit/proof-io.js'])
    assert.ok(!seen.has(f), `the lab never loads ${f}`);
  // every SIDEWAYS file the lab loads: no database, no /api, no report (lab.js's ONE /api/: THE DOOR that stops them — the next test)
  const door = /const toApi = [^\n]*\n[^\n]*pageBeacon[^\n]*\n[^\n]*window\.fetch = [^\n]*\n[^\n]*navigator\.sendBeacon = [^\n]*\n/;
  for (const f of [...seen].filter(x => x.startsWith(SW))) {
    const src = f === `${SW}lab.js` ? code(f).replace(door, '') : code(f);
    assert.doesNotMatch(src, /initFirebase|firebase\.js|profile\/api|\/api\/|sendBeacon|XMLHttpRequest|WebSocket|EventSource|reportError|errlog/, `${f}: no database, no /api, no report`);
    assert.doesNotMatch(src, /method:\s*'POST'/, `${f}: nothing posted`);
  }
  // the lab page itself: its own script only (the first test holds its list); the stage it runs is told it is the lab's (no GO, no proof)
  const lab = code(`${SW}lab.js`);
  assert.match(lab, /const S = createStage\(app, \{ q, lab: true, hook: '__sw', best, music: 'own',/);
  assert.doesNotMatch(lab, /\bgo:|onOut:|onEnd:|holds:|resume:/, 'the lab hands the stage no GO, no proof, no end screen — the lab\'s run is gone with the tab');
});

test('ZERO SERVER WRITES: the lab opens no database, calls no /api, sends nothing anywhere', () => {
  // (P3B — THE SOUND: the page runs the site's SHARED audio engine now — a shared module may call the server from wherever it runs
  //  (the engine counts a leave: one beacon to /api/log). So the lab holds THE DOOR — HIGH RISE's + FREEFALL's test pages' — and
  //  every request to /api/ stops on the page; the door is the ONE place lab.js names /api/ or a beacon.)
  const FILES = ['lab.js', 'stage.js', 'view.js', 'car.js', 'props.js', 'fx.js', 'ranges.js', 'sfx.js', 'sounds.js', 'sound-data.js'];
  for (const f of FILES) {
    const src = f === 'lab.js' ? code(`${SW}${f}`).replace(/const toApi = [^\n]*\n[^\n]*pageBeacon[^\n]*\n[^\n]*window\.fetch = [^\n]*\n[^\n]*navigator\.sendBeacon = [^\n]*\n/, '') : code(`${SW}${f}`);
    assert.doesNotMatch(src, /initFirebase|firebase\.js|profile\/api|\/api\/|sendBeacon|XMLHttpRequest|WebSocket|reportError|errlog/, `${f}: no database, no /api, no report`);
    assert.doesNotMatch(src, /method:\s*'POST'/, `${f}: nothing posted`);
  }
  const lab0 = (code(`${SW}lab.js`) + code(`${SW}stage.js`));
  assert.match(lab0, /const toApi = u => \{ try \{ return new URL\(String\(\(u && u\.url\) \|\| u\), location\.href\)\.pathname\.startsWith\('\/api\/'\); \} catch \{ return false; \} \};/, 'THE DOOR');
  assert.match(lab0, /window\.fetch = \(u, o\) => \(toApi\(u\) \? Promise\.reject\(new TypeError\('this page never calls the server'\)\) : pageFetch\(u, o\)\);/);
  assert.match(lab0, /if \(pageBeacon\) navigator\.sendBeacon = \(u, d\) => \(toApi\(u\) \? true : pageBeacon\(u, d\)\);/);
  assert.ok(lab0.indexOf('window.fetch = (u, o)') < lab0.indexOf('import(') , 'the door stands before any shared module is asked for');
  assert.match(lab0, /if \(q\.has\('debug'\)\) \{ try \{ q\.delete\('debug'\);/, 'the engine reports a cut only on a ?debug=1 link: the flag is dropped first');
  const fetches = FILES.flatMap(f => [...code(`${SW}${f}`).matchAll(/[^a-zA-Z.]fetch\(([^)]*)\)/g)].map(m => m[1]));
  assert.deepEqual(fetches, ['`${CAR_E_URL}?v=${CAR_E_REV}`', '`${url}?v=${PROP_REV}`', 'urlOf(s'], 'THREE fetches: the car\'s own file · the roadside\'s two models · the sounds\' own files (U4: both sets + the storm\'s two late ones through one door) — the site\'s own, every one');
  // what it keeps: this browser's best score + (P3A) its best DISTANCE (YOUR BEST's gold line) — nothing else (the steering choice is gone)
  const labSrc = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), keys = [...labSrc.matchAll(/localStorage\.(?:get|set)Item\(([^,)]+)/g)].map(m => m[1].trim());
  assert.deepEqual([...new Set(keys)].sort(), ["'sw:lab:best'", 'BEST_KEY', 'WN_KEY'], '(THE CARDS PASS: WN_KEY = WHAT\'S NEW\'s memory — the cartridge\'s only: the lab never asks for it, its ?whatsnew=1 marks nothing)');
  assert.match(code(`${SW}stage.js`), /const WN = q\.get\('whatsnew'\) === '1' \? \{ seen: \(\) => false, mark\(\) \{\} \} : o\.whatsNew \? wnStore\(\) : null;/, 'the lab: only ?whatsnew=1 — a memory that never writes');
  assert.match(labSrc, /BEST_KEY = 'sw:lab:bestm'/); assert.doesNotMatch(labSrc, /sw:lab:steer/);
});

test('THE INPUT: TWO THUMBS — pointerdown / up / cancel on the stage, non-passive + prevented; no callout, selection, zoom or scroll', () => {
  const lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), css = read('css/sideways-lab.css');
  assert.match(lab, /stage\.addEventListener\('pointerdown', e => \{ e\.preventDefault\(\); if \(state === 'run'\) IQS\.press\+\+; thumbDown\(e\); press\(e\); noteIn\(\);/);
  // THE QUICK-TAPS HOTFIX (Dec 11) — THE PRESS QUEUE: every input change queued IN ORDER as its event lands (every handler calls noteIn); each
  // tick (the lab's loop + the clocked catch-up) takes the HEAD and lets it go only once the ENGINE took it — the cap waits, never drops; never
  // the glass read once a frame again
  assert.match(lab, /const hNow = bot \? bot\.held\(R\) : nextIn\(\);\n\s+tick\(R, hNow\); if \(!bot\) tookIn\(hNow\);/, 'the lab loop: a press a tick, from the queue');
  assert.match(lab, /const v = bot \? bot\.held\(R\) : nextIn\(\); tick\(R, v\); if \(!bot\) tookIn\(v\);/, 'the clocked catch-up: a press a tick, from the queue');
  assert.doesNotMatch(lab, /tick\(R, (bot \? bot\.held\(R\) : )?inputNow\(\)\)/, 'no tick reads the glass directly');
  assert.match(lab, /function tookIn\(v\) \{ if \(!iqN\) return; if \(K\.inp === v \|\| K\.st !== ST_RUN\) \{ iqH = \(iqH \+ 1\) & 63; iqN--; iqW = 0; \} else \{ IQS\.wait\+\+;/, 'the head goes only once the engine took it');
  assert.match(lab, /const lift = e => \{[^\n]*thumbUp\(e\);[^\n]*noteIn\(\); \};/); assert.match(lab, /pickNewest\(\);\n    if \(newest < 0 && state === 'run'\) armed = true;\n    noteIn\(\);\n  \}/, 'THE EMPTY GLASS queues its lift');
  assert.match(lab, /function letGo\(\) \{[^\n]*iqH = 0; iqN = 0; iqLast = IN_NONE; \}/, 'letGo empties the queue');
  assert.match(lab, /stage\.addEventListener\('pointerup', lift, \{ passive: false, signal: sig\.signal \}\);/); assert.match(lab, /stage\.addEventListener\('pointercancel', lift, \{ passive: false, signal: sig\.signal \}\);/);
  assert.match(lab, /for \(const n of \['touchmove', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart'\]\) stage\.addEventListener\(n, e => e\.preventDefault\(\), \{ passive: false, signal: sig\.signal \}\);/);
  // 7A — THE GHOST THUMB + THE STEERING HOTFIX (Dec 10): the touch events stay prevented; ONLY an EMPTY glass (touchend / touchcancel with
  // e.touches.length 0) lets the touch thumbs go — never by position, never on a touchstart; a lost capture lifts a mouse / pen, never a finger
  assert.match(lab, /stage\.addEventListener\('touchstart', e => \{ if \(e\.cancelable\) e\.preventDefault\(\); \}, \{ passive: false, signal: sig\.signal \}\);/);
  assert.match(lab, /for \(const n of \['touchend', 'touchcancel'\]\) stage\.addEventListener\(n, e => \{ if \(e\.cancelable\) e\.preventDefault\(\); glass\(e\); \}, \{ passive: false, signal: sig\.signal \}\);/);
  assert.match(lab, /function glass\(e\) \{\n    if \(!e\.touches \|\| e\.touches\.length !== 0\) return;/, 'THE EMPTY GLASS only');
  assert.match(lab, /stage\.addEventListener\('lostpointercapture', e => \{ if \(e\.pointerType === 'touch'\) return; thumbUp\(e\);/, 'THE STEERING HOTFIX: a finger\'s lost capture is no lift (iOS)');
  assert.doesNotMatch(lab, /PTID|changedTouches\[|clientX - t\.clientX/, 'THE STEERING HOTFIX: no touch-to-thumb pairing by position / identifier');
  assert.match(lab, /const sig = new AbortController\(\), ev = \{ signal: sig\.signal \};/, 'P4A: every listener the stage adds goes with it (destroy → sig.abort())');   assert.match(lab, /gone = true; cancelAnimationFrame\(raf\); wakeOn\(false\); clearInterval\(sunT\); clearInterval\(pingT\); sig\.abort\(\); if \(offPad\)/);
  assert.doesNotMatch(lab, /addEventListener\('click'/, 'never a click on a plain area (iOS sends none)');
  assert.match(lab, /window\.addEventListener\('blur', \(\) => \{ letGo\(\); \}, ev\);/, 'a page that lost the screen lets go');
  assert.match(lab, /function letGo\(\) \{ PID\.fill\(-1\); PTOUCH\.fill\(0\); newest = -1; keyInp = IN_NONE; padInp = IN_NONE; iqH = 0; iqN = 0; iqLast = IN_NONE; \}/, '… every thumb + every key (P4B: + the pad)');
  assert.match(lab, /const setState = s => \{ state = s; el\.dataset\.state = s; if \(s !== 'run' && inputOn\) letGo\(\); if \(ilog\) ilog\.show\(s === 'out' \|\| s === 'end'\); el\.classList\.toggle\('sw-noscore', scoreOff\(\)\); \};/, '7A: every state that is not a driven run lets every thumb go');
  assert.match(lab, /function begin\(\) \{\n    letGo\(\);/, '7A: a run starts with nothing held');
  for (const rule of ['touch-action: none', '-webkit-touch-callout: none', '-webkit-user-select: none', 'user-select: none']) {
    assert.ok(css.match(/\.sw-stage \{[^}]*\}/)[0].includes(rule), `.sw-stage: ${rule}`);
    assert.ok(css.match(/\.sw-lab-on \{[^}]*\}/g).join(' ').includes(rule), `the body: ${rule}`);
  }
  // the press counts at the NEXT tick; the picture = the latest tick + the part of the next already passed, with the thumb as it is NOW
  assert.match(lab, /const hNow = bot \? bot\.held\(R\) : nextIn\(\);\s*tick\(R, hNow\);/);   // (THE QUICK-TAPS HOTFIX: the queue's head — every press a tick)
  assert.match(lab, /a = N\[ACC\] \/ TICK_MS;/); assert.match(lab, /const hNow = state === 'held' \? IN_NONE : bot \? K\.inp : iqN \? IQ\[iqH\] : inputOf\(inputNow\(\)\);/, 'the drawn car reads the thumb as the engine does (a side, or nothing — the queue\'s head first)');
  assert.match(lab, /copyCar\(S, K\); step\(S, R\.course, hNow\);/, 'the look ahead is THE ENGINE\'s own step on a spare car');
  assert.match(lab, /if \(N\[ACC\] >= TICK_MS\) N\[ACC\] = 0;/, 'a long stall drops its time — never a burst of ticks');
  // the starting thumb is not a drift; a tap in THE CRASH skips to the card (P3A); the OUT card ignores a thumb for its first 450 ms
  assert.match(lab, /letGo\(\); setState\('run'\); armed = false;/);
  assert.match(lab, /if \(state === 'crash'\) \{ if \(performance\.now\(\) - N\[OUT_AT\] > 250\) showCard\(\); return; \}/);
  assert.match(lab, /const again0 = \(\) => \{ if \(state === 'out' && performance\.now\(\) - N\[CARD_AT\] > 450\) start\(\); \};/); assert.match(lab, /if \(state === 'out'\) \{ again0\(\); return; \}/);
});

test('THE REPLAY LINE + THE PANEL: after every run replay(seed, log) is compared with the live run; a difference is RED and opens the panel', () => {
  const lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`));
  assert.match(lab, /const run = \{ seed, T: T_RUN \|\| T, cap: capped \? MATCH_CAP_TICKS : 0 \}; let seen = null;\s*const check = \(\) => seen \|\| \(seen = replay\(run\.seed, log, run\.T, undefined, run\.cap\)\);/, 'the run\'s own table (P4B: a match\'s rule set + THE CAP)');
  assert.match(lab, /const isSame = \(\) => \{ const v = check\(\); return v\.ok && v\.corners === r\.corners && v\.outTick === r\.outTick && v\.hash === r\.hash && v\.distance === r\.distance && v\.stage === r\.stage && v\.perfects === r\.perfects;/, 'P3A: the perfects too');
  assert.match(lab, /\? `✓ REPLAY = LIVE —/); assert.match(lab, /: `✕ REPLAY ≠ LIVE —/);
  assert.match(lab, /result = \{ \.\.\.r, from: T\.from, seed, log, get same\(\) \{ return isSame\(\); \}, get replay\(\) \{ return check\(\); \},/, 'the stage hands the check to its host — U5: worked out when it is read, never in THE CRASH\'s own frame'); assert.match(lab, /const r = S\.state\(\) === 'out' \? owed : null;/, 'the panel reads it with the OUT card'); assert.match(lab, /onPaint: r => paint\(r\)/);
  assert.match(lab, /mReplay\.textContent = r\.same\s*\?/); assert.match(lab, /mReplay\.classList\.toggle\('is-same', r\.same\); mReplay\.classList\.toggle\('is-diff', !r\.same\);\s*if \(!r\.same\) toggle\(true\);/, 'a difference opens the panel');
  assert.match(lab, /const panel = h\('div\.sw-panel', \{ id: 'sw-panel', hidden: true \}/, 'closed by default');
  for (const k of ['seed', 'look', 'cam', 'glow', 'stage', 'from', 'car', 'paint', 'turn', 'grip', 'assist', 'speed', 'tier', 'bot', 'panel', 'dpr', 'aa', 'world', 'neon', 'gear', 'fx', 'chase']) assert.ok((read(`${SW}lab.js`) + read(`${SW}stage.js`)).includes(`?${k}=`), `the header names ?${k}=`);
});

test('NO PILLS (P2A): the OUT card\'s button is the shell\'s end-screen BAR — a rounded rectangle, ONE main (P3A: in the game\'s ELECTRIC VIOLET); no capsule anywhere on the page', () => {
  const lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), css = read('css/sideways-lab.css'), shell = read('css/components.css');
  assert.match(lab, /const again = h\('button\.final-bar\.sw-again', \{ type: 'button' \}, h\('span\.final-bar-t', 'DRIVE AGAIN'\)\);/);
  assert.doesNotMatch(lab, /tubeButton|btn-primary/, 'the neon tube (a capsule) is gone from the page');
  assert.match(shell, /\.final-bar \{[\s\S]{0,400}border-radius: 12px;/, 'the bar: 12 px corners');
  assert.match(css, /\.sw-out \{ --fin: var\(--sw-violet\); --fin-ink: var\(--sw-violet-ink\);/, 'in SIDEWAYS\'s ELECTRIC VIOLET, white ink (tests/sideways-world.test.mjs holds the colour)');
  // no capsule: every radius on the page's own sheet is a few px (a pill = a radius of half the height or more)
  const radii = [...css.matchAll(/border-radius: ([^;]+);/g)].map(m => m[1]);
  assert.ok(radii.length >= 5 && radii.every(r => /^\d+px$/.test(r) && parseInt(r, 10) <= 12), `the page's radii: ${[...new Set(radii)].join(' · ')}`);
  assert.doesNotMatch(css, /^\.btn/m, 'no button style of its own');
});

test('THE STEERING on the page (P3A — the owner\'s decision): TWO THUMBS, the only one — no setting, no ?steer=; the guide shows and goes', () => {
  const lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), css = read('css/sideways-lab.css');
  // the run's table is the switches' alone — no steering in it, none on the device, none in the link
  assert.match(lab, /const T = o\.tune && !CLOCKED && !LAB \? o\.tune\(tuneOf\(over\)\) : tuneOf\(over\);/);
  assert.doesNotMatch(lab, /STEERS|STEER_|steerName|setSteer|steerCtl|sw-steer|linkSteer|savedSteer|q\.get\('steer'\)/, 'the setting is gone from the page');
  assert.doesNotMatch(css, /sw-steer/, '… and from its sheet');
  // TWO THUMBS hears the HALF of the screen; its guide (the centre line + LEFT / RIGHT) goes after the first presses
  assert.match(lab, /PID\[s\] = e\.pointerId; PSIDE\[s\] = e\.clientX < stageW \/ 2 \? IN_LEFT : IN_RIGHT; PAGE\[s\] = \+\+age; newest = s;/, 'a thumb = its half of the stage (the width is the observer\'s — never a layout read in a frame)');
  assert.match(lab, /const inputNow = \(\) => \(!armed \? IN_NONE : newest >= 0 \? PSIDE\[newest\] : padInp !== IN_NONE \? padInp : keyInp\);/, 'the newest thumb speaks (P4B: else THE CONTROLLER, else a key)');
  assert.match(lab, /const KEYS = new Map\(\[\[' ', IN_NONE\], \['Enter', IN_NONE\], \['ArrowLeft', IN_LEFT\], \['ArrowRight', IN_RIGHT\], \['a', IN_LEFT\], \['d', IN_RIGHT\]\]\);/, 'a keyboard: the arrows (A + D) hold their side; space / enter only start');
  assert.match(lab, /const splitEl = h\('div\.sw-split', \{ 'aria-hidden': 'true' \}, h\('i\.sw-split-line'\), h\('span\.sw-split-a\.is-l', h\('small', 'HOLD'\), h\('span', h\('b', '◀'\), 'LEFT'\)\), h\('span\.sw-split-a\.is-r', h\('small', 'HOLD'\), h\('span', 'RIGHT', h\('b', '▶'\)\)\)\);/, '7A: HOLD over ◀ LEFT · RIGHT ▶ — a guide');
  assert.match(lab, /if \(splitN < 4 && \+\+splitN === 4\) \{ if \(HUD_GL\) HM\[SPLIT_AT\] = N\[CLOCK\]; else \{ splitEl\.classList\.add\('is-gone'\);/, 'gone at the run\'s fourth press (P4B: the GL HUD fades it — no page write)');
  assert.match(lab, /splitN = 0; shownPf = 0; shownGear = 0; HM\.fill\(-1\);\n    if \(!HUD_GL\) \{ splitEl\.classList\.remove\('is-gone'\);/, '… back for the next run (P4B: the GL HUD\'s moments reset; the page only with `?hud=dom`)');
  assert.match(css, /\.sw-split \{ position: absolute; inset: 0; pointer-events: none; opacity: 1; transition: opacity 0\.6s ease; \}/, 'it never takes a touch; it fades (opacity only)');
  assert.match(css, /\.sw-split-a \{[^}]*font-size: 20px;/); assert.match(css, /\.sw-split-a b \{ font-size: 32px;/, 'readable at 390 (7A: bigger — a guide, not a bug)');
  // the title says how: two lines
  assert.match(lab, /h\('b', 'HOLD TO DRIFT'\), h\('span', 'HOLD THE SIDE YOU TURN TO'\)/);
  assert.match(lab, /STEERING: TWO THUMBS — the left half turns left, the right half right/, 'the panel says what the steering is');
});

test('THE SKY (P2A · U7 · U8): two stages by night, two by day at their REAL size, one backdrop band at full sharpness with mipmaps, a crossfade of two pictures; the water mirrors the sky; the clouds are below the deck', async () => {
  const { SKY, SKY_W, SKY_H, CLOUD_ATLAS } = await import('../js/games/sideways/sky-data.js');
  const view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), build = read('scripts/build-sideways-assets.py');
  assert.deepEqual([SKY_W, SKY_H], [1280, 720]);
  assert.deepEqual(SKY.night.map(s => s.name), ['purple', 'indigo']); assert.deepEqual(SKY.day.map(s => s.name), ['gold', 'coral'], 'U7 — THE SUNSET: the clear zone is two stages; fog, snow + storm bring their own');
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
  // the build script: the owner's files by name, read only, kept at their size, the banding check (U8: the night's = the starry ones, tests/sideways-starry.test.mjs)
  for (const f of ['starry-1', 'starry-2', 'sky/sunset/sunset-1-gold-v2.png', 'sky/sunset/sunset-2-coral.png', 'look/clouds/clouds-C1-puffs-alpha.png', 'look/clouds/clouds-C2-wisps-alpha.png'])
    assert.ok(build.includes(`'${f}'`), `the build reads ${f}`);
  assert.ok(!/sky-D\d/.test(build.replace(/"""[\s\S]*?"""/, '')), 'never the old pastel days');
  for (const f of ['day-3', 'day-4', 'night-3', 'night-4']) assert.ok(!existsSync(new URL(`../assets/sideways/sky/${f}.webp`, import.meta.url)), `${f}: gone with them`);
  assert.match(build, /assert im\.size == \(W, H\)/); assert.match(build, /assert s1 <= s0 \+ STEP_MORE and t1 <= TREAD_MAX/, 'a sky that would band fails the build');
  assert.match(build, /if day:\s+assert im\.size == \(W \* 2, H \* 2\), f'\{rel\}: \{im\.size\}'\s+a = np\.asarray\(im\.resize\(\(W, H\), Image\.LANCZOS\)\)\.copy\(\)/, 'U7: the day\'s paintings come at exactly twice the size and are halved');
  assert.equal((build.match(/\.resize\(\(W/g) || []).length, 1, '… the one resize of a sky'); assert.doesNotMatch(build, /upscal(?!ed)/);
  assert.match(read('assets/sideways/sky/CREDITS.md'), /made with Grok for this game/);
  assert.ok(lab.includes('THE SKIES + THE CLOUDS: made with Grok for this game.'), '… and on the page (a .md never ships)');
  // the clouds' atlas: 11 clouds (6 puffs + 5 wisps), each inside its cell
  assert.equal(CLOUD_ATLAS.cells.length, 11); assert.equal(CLOUD_ATLAS.cells.filter(c => c[2] === 0).length, 6); assert.equal(CLOUD_ATLAS.cells.filter(c => c[2] === 1).length, 5);
  assert.ok(CLOUD_ATLAS.cells.every(c => c[0] > 0.3 && c[0] < 1 && c[1] > 0.1 && c[1] < 1) && CLOUD_ATLAS.cols * CLOUD_ATLAS.rows >= 11);
  assert.ok(existsSync(new URL('../assets/sideways/sky/clouds.webp', import.meta.url)) && existsSync(new URL('../assets/freefall/fx/water-normal.webp', import.meta.url)), 'the atlas + FREEFALL\'s ripple map (reused, no copy)');
  // THE VIEW. ONE backdrop (never a wrap): a band across the top, sampled at full size, with mipmaps; never upscaled; a wide screen's edges washed
  // (P3B — THE STUTTERS: the backdrop is drawn LAST of the solid things, behind them by its depth — never shaded under the road; `?gpu=p3a` = first)
  assert.match(view, /const back = new THREE\.Mesh\(new THREE\.PlaneGeometry\(2, 2\), backM\);\s*back\.frustumCulled = false; back\.renderOrder = GPU_OLD \? -100 : 100;/);
  assert.match(view, /depthTest: !GPU_OLD, depthFunc: THREE\.LessEqualDepth, depthWrite: false, fog: false, defines: SKY_DEF,/);
  assert.match(view, /gl_Position = vec4\(position\.xy, 1\.0, 1\.0\);/, 'it sits ON the far plane');
  assert.match(view, /const hRow = SKY\[look\]\[0\]\.horizon \/ SKY_H, scale = pxW \/ SKY_W, whole = hRow \* SKY_H \* scale, band = Math\.min\(whole, BAND_MAX \* pxH\);/, 'the picture across the screen; the band never taller than BAND_MAX of it');
  assert.match(view, /skyU\.uTop\.value = hRow \* \(1 - band \/ whole\);/, 'a wide window shows the picture\'s lower rows (the sun + the skyline)');
  assert.match(view, /t\.generateMipmaps = mips; t\.minFilter = mips \? THREE\.LinearMipmapLinearFilter : THREE\.LinearFilter;/);
  assert.match(view, /skyTex\[l\]\[i\] = upload\(im, true, false, true\);/, 'a sky: sRGB, clamped, mipmapped');
  assert.doesNotMatch(view, /SphereGeometry|EquirectangularReflectionMapping|CubeTexture|scene\.background =/, 'never a 360° wrap');
  // THE CROSSFADE: the two stages' pictures mixed by ONE number; the stage = the GEAR UPs behind the car, looping over the look's own
  assert.match(view, /return mix\(texture2D\(tA, c, soft\)\.rgb, texture2D\(tB, c, soft\)\.rgb, uFade\);/);
  assert.match(view, /const A0 = DV\.sky\(look, stage - 1\), a = A0\.rec, ta = A0\.tex, ha = A0\.haze, B0 = DV\.sky\(look, stage\), b = B0\.rec, tb = B0\.tex, hb = B0\.haze/, 'N1 → N2 → N1 · D1 → D2 → D1, the zones\' own between');
  assert.match(lab, /const FADE_TICKS = 2 \* TICK_HZ;/, '≈ 2 s');
  assert.match(lab, /if \(pinStage < 0\) \{ D\[DRAWN\.stage\] = K\.stage \+ T\.from; D\[DRAWN\.fade\] = K\.gearTick < 0 \? 1 : Math\.min\(1, \(K\.t - K\.gearTick \+ a\) \/ FADE_TICKS\); \}/);
  assert.match(lab, /const pinStage = LAB && \/\^\[1-4\]\$\/\.test\(q\.get\('stage'\) \|\| ''\) \? Number\(q\.get\('stage'\)\) - 1 : -1;/, '?stage=1..4 pins one (the lab\'s)');
  // THE WATER: the SAME sky pictures, mirrored about the horizon line + rippled by FREEFALL's map — no second render of the scene
  assert.match(view, /const WATER_F = `\$\{SKY_FN\}/); assert.match(view, /const BACK_F = `\$\{SKY_FN\}/);
  assert.match(view, /const waterU = \{ \.\.\.skyU, \.\.\.liveU, uWet: wetU, tN:/, 'the water reads the sky\'s own uniforms: it follows the crossfade');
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
  assert.match(view, /else \{ const k = Math\.min\(dpr, 2\) \/ 2 \* SOFT\[l\]\[0\]; SOFT_RT\[l\]\.setSize\(Math\.max\(2, Math\.round\(w \* k\)\), Math\.max\(2, Math\.round\(h \* k\)\)\); \}/);
  assert.match(view, /const gd = Math\.min\(dpr, 2\);\s*bloom\.size\(Math\.round\(w \* gd\), Math\.round\(h \* gd\), GPU_OLD\);/);
  assert.match(view, /const devDpr = Math\.min\(window\.devicePixelRatio \|\| 1, 3\);/); assert.match(lab, /const TIER_DPR = \[1\.5, 2, 3\];/);
  assert.match(lab, /import \{ createTiers \} from '\.\.\/kit\/tiers\.js';/); assert.match(lab, /quiet: \(\) => state !== 'run' \}\);/, 'a quality step never lands in a run');
  // the P1 skyline of blocks is gone (the far skyline is the painting's)
  assert.doesNotMatch(view, /BLOCK_V|MAX_BLOCKS|blocks\./);
});

test('THE STUTTERS (P2A): every frame over 20 ms is NAMED; everything is uploaded + drawn once BEFORE the first drive', () => {
  const lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), view = code(`${SW}view.js`);
  assert.match(lab, /const WHY = \['frame', 'road', 'pic', 'shader', 'dom', 'gear', 'tier', 'look'\]/);
  assert.match(lab, /if \(state === 'run' && K\.t > 20\) \{\s*stut\.frames\+\+;\s*if \(dt > 20\) \{ meter\.spikes\+\+; meter\.runSpikes\+\+; stutterNow\(dt, now, prevWork\); \}/, 'a long frame is named — and the run\'s frames are counted (P3B: "40 of 3,382")');
  assert.match(lab, /STUTTERS \(frames over 20 ms, named\) \$\{stut\.n\} of \$\{stut\.frames\.toLocaleString\('en-US'\)\} this run/);
  assert.match(view, /if \(late > 1\) \{ WORK\[0\] = performance\.now\(\); WORK\[5\]\+\+; \}/, 'a window built WHOLE in one frame stamps its clock + is counted');
  assert.match(lab, /vw\[0\] >= from \|\| vw\[3\] >= ROAD_MS \? W_ROAD :/, 'a long frame is the road\'s when a window was built whole just before it, or the road\'s own slice / swap took over ROAD_MS'); assert.match(view, /renderer\.initTexture\(t\);\s*WORK\[1\] = performance\.now\(\);/, 'an upload stamps its clock');
  // behind the opening: the look, ITS pictures (decoded off the frame, uploaded), two warm frames of every pass — only then TAP TO DRIVE
  assert.match(view, /im\.decoding = 'async';/);
  const open = lab.slice(lab.indexOf('api.warmed = await view.warm(lookNow);'));
  assert.ok(lab.indexOf('api.warmed = await view.warm(lookNow);') > 0 && open.indexOf('view.frame(D);') > 0 && open.indexOf('view.frame(D);') < open.lastIndexOf('view.frame(D);') && open.lastIndexOf('view.frame(D);') < open.indexOf("setState('ready');"), 'warm → two frames → ready');
  assert.match(lab, /let state = 'load'/); assert.match(lab, /if \(state === 'load' \|\| state === 'go' \|\| state === 'end' \|\| state === 'held'\) return;/, 'a tap before it is ready starts nothing');
  // a look's pictures are in BEFORE the look is shown (a GAME LOOK change mid-run uploads first, then turns)
  assert.match(lab, /view\.warm\(l\)\.then\(\(\) => \{ if \(lookNow !== l \|\| gone\) return; if \(OWN_LOOK\) document\.body\.dataset\.look = l; N\[LOOK_AT\] = performance\.now\(\); view\.setLook\(l\); el\.dataset\.look = l; hudDirty = true; \}\);/);
  assert.match(view, /renderer\.shadowMap\.autoUpdate = false;/, 'the sun\'s map is drawn once a frame, not once a pass');
  // THE PAGE IS NOT WRITTEN IN A RUN: the meter must not be the stutter — an open panel paints at OUT (?live=1 paints it live); the ONE
  // write a run makes (a corner cleared) lands in a box of its own
  assert.match(lab, /if \(o\.onTick && now - N\[PANEL_AT\] > 500 && \(LIVE \|\| state !== 'run'\)\) \{ N\[PANEL_AT\] = now; o\.onTick\(\); \}/); assert.match(lab, /onTick: \(\) => \{ if \(!panel\.hidden\) paintPanel\(\); \}/);
  assert.match(lab, /LIVE = LAB && q\.get\('live'\) === '1';/); assert.match(lab, /const LIVE = q\.get\('live'\) === '1',/); assert.ok((read(`${SW}lab.js`) + read(`${SW}stage.js`)).includes('?live=1'));
  assert.match(read('css/sideways-lab.css'), /\.sw-num \{[^}]*min-width: 3ch; height: 37px; text-align: right; contain: layout paint style; will-change: transform; \}/);
  assert.match(lab, /if \(K\.corners !== shown\) \{ shown = K\.corners; if \(HUD_DOM\) \{ numEl\.textContent = String\(shown\); N\[DOM_AT\] = performance\.now\(\); \} \}/, '… and stamps the meter\'s clock (a stutter there is named `dom`) — P4B: only with `?hud=dom`; the GL HUD writes no page');
});

test('THE LOOK: the phone\'s GAME LOOK read live (kit/look.js), ?look= forces; DAY = the sun\'s shadow map, NIGHT = the glow layer\'s twins + the bloom', () => {
  const lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), view = code(`${SW}view.js`);
  assert.match(lab, /import \{ currentLook, resolveLook, sunUpNow, LOOK_EVENT \} from '\.\.\/kit\/look\.js';/);
  assert.match(lab, /const wantLook = \(\) => forcedLook \|\| \(OWN_LOOK \? resolveLook\(currentLook\(\), sunUp\) : \(o\.look\(\) === 'day' \? 'day' : 'night'\)\);/); assert.match(lab, /window\.addEventListener\(LOOK_EVENT, paintLook, ev\);/);
  assert.match(view, /sun\.castShadow = !night;\s*renderer\.shadowMap\.enabled = !night;/);
  assert.match(view, /bloom\.prepare\(glowScene, cam\);/, 'the glow pass draws its own scene: the occluders + the twins');
  // THE GHOSTING (P2B): the glow's scene never works a matrix out — a twin carries its original's world matrix in BOTH its matrices
  // (three.js forces a child's world matrix whenever its parent was just updated: that was the ghost); the glow target has a depth buffer
  // and the OCCLUDERS (depth only, drawn first) hide a glow exactly where its tube is hidden
  assert.match(view, /if \(!GLOW_OLD\) \{ glowScene\.matrixAutoUpdate = false; glowScene\.matrixWorldAutoUpdate = false; \}/);
  assert.match(view, /for \(let i = 0; i < TW\.length; i\+\+\) \{ TW\[i\]\.matrixWorld\.copy\(TO\[i\]\.matrixWorld\); if \(!GLOW_OLD\) TW\[i\]\.matrix\.copy\(TO\[i\]\.matrixWorld\); \}/, 'every twin rides its original, this frame');
  assert.match(view, /ride\(topGlow, road, false\);/); assert.match(view, /lampGlow = ride\(new THREE\.Mesh\(car\.lamps\.geometry, lampGlowM\), car\.lamps, false\);/);
  assert.match(view, /const occM = new THREE\.MeshBasicMaterial\(\{ colorWrite: false, side: THREE\.DoubleSide, fog: false \}\);/, 'an occluder writes depth, never colour');
  assert.match(view, /const occSurf = ride\(new THREE\.Mesh\(surfG, occM\), road, true\), occWall = ride\(new THREE\.Mesh\(wallG, occM\), road, true\);/, 'the deck + the walls');
  // (P2C: the placeholder's towers are gone — the piers stand under the deck and hide no tube; the real bridge's twin is its own occluder)
  assert.doesNotMatch(view, /partsOcc/); assert.match(view, /const bridgeGlow = ride\(bridgeB\.mesh\(new THREE\.ShaderMaterial\(\{ vertexShader: DECO_V, fragmentShader: DECO_GLOW_F, uniforms: bridgeU \}\)\), bridge, false\);/, 'the bridge\'s twin rides the bridge');
  assert.match(view, /m\.renderOrder = occluder \? -1 : 0;/, 'the occluders first');
  assert.match(view, /const SETS = SOFT\.map\(\(\) => \[new THREE\.WebGLRenderTarget\(4, 4, \{ \.\.\.opt, depthBuffer: true \}\), new THREE\.WebGLRenderTarget\(4, 4, opt\), new THREE\.WebGLRenderTarget\(4, 4, opt\)\]\);/, 'the glow target has a depth buffer (P3B: a set of three A SOFT LEVEL, all made at a size change)');
  assert.match(view, /if \(look === 'night' && !plain\) bloom\.composite\(\);/, 'the ghost test\'s second picture: the same frame without the glow');
  // (the neon palettes: the tubes are a shader of their own — the pair's two colours are uniforms; the twin still has ITS OWN material)
  assert.match(view, /const topGlowM = new THREE\.ShaderMaterial\(\{ vertexShader: TUBE_V, fragmentShader: TUBE_F, uniforms: tubeU, fog: false \}\);/, 'THE BLOOM PASS DRAWS TWINS: the glow layer has its own materials');
  assert.match(view, /const topNightM = new THREE\.ShaderMaterial\(\{ vertexShader: TUBE_V, fragmentShader: TUBE_F, uniforms: tubeU, fog: false \}\);/);
  assert.match(view, /S\[0\]\.setSize\(Math\.max\(2, W >> 1\), Math\.max\(2, H >> 1\)\); S\[1\]\.setSize\(Math\.max\(2, W >> 2\)/, 'the bloom at half + quarter size (of its level\'s share)');
  assert.match(view, /antialias: antialias == null \? devDpr < 2 : !!antialias/, 'NO MSAA ON A SHARP SCREEN');
});

test('ZERO GARBAGE IN PLAY (as source): the frame + the road\'s rebuild make no list, record, closure, spread or string', () => {
  const view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`));
  const body = (src, from, to) => src.slice(src.indexOf(from), src.indexOf(to, src.indexOf(from)));
  const frame = body(view, '    frame(d, plain = false) {', '    meter,\n').slice(29), rebuild = body(view, '  function build(k0, s0, s1) {', '  function commit() {').slice(29), swap = body(view, '  function commit() {', '  function roadTo(k0) {').slice(21), sky = body(view, '  function laySky(k0, ox, oz) {', '  const SK = new Int32Array(5)').slice(31), city = body(view, '  function layCity(k0, ox, oz) {', '  function skyUp() {').slice(32), swapT = body(view, '  function skyUp() {', '  function noBridge()').slice(21), loop = body(lab, 'function frame(now) {', 'const api = {').slice(20);
  // (P3B — THE ROAD IN SLICES: the build of a slice, the swap, the towers' lay — the road's whole work in a run)
  for (const [name, src] of [['view.frame', frame], ['view.build (a slice of the road)', rebuild], ['view.commit (the swap)', swap], ['view.laySky', sky], ['view.layCity (U10)', city + swapT], ['lab.frame', loop]]) {
    assert.ok(src.length > 800, `${name} found`);
    assert.doesNotMatch(src, /=>|\bfunction\b|\bnew \w|\[\s*\.\.\.|\{\s*\.\.\.|`|\.map\(|\.filter\(|\.slice\(|\.push\(|\.concat\(|Object\.\w+\(|JSON\./, `${name}: no closure, no new, no spread, no template, no list method`);
    assert.doesNotMatch(src.replace(/TINTS\[[^\]]*\]/g, ''), /=\s*\[[^\]]|=\s*\{[^}]/, `${name}: no list / record literal`);
  }
  assert.match(lab, /const N = new Float64Array\(21\), MUS_AT = 20/, 'the clocks live in a typed array (a float in a closure\'s variable is a new box a write)');
  assert.match(lab, /const D = new Float64Array\(DRAWN\.n\)/, 'the drawn car = ONE typed record');
  assert.match(view, /const SM = new Float64Array\(4\), NUM = new Float64Array\(3\);/); assert.match(view, /const GV = new Float64Array\(9\);/);
});

test('THE ROAD (P2B): real asphalt + concrete from the owner\'s delivery, THE PAINT drawn by the shader at the rule\'s edge, NIGHT GLOSS with no second render, lamps + chevrons instanced, the credits on the page', async () => {
  const view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), props = code(`${SW}props.js`), build = read('scripts/build-sideways-assets.py');
  // the pictures: the build's own files (each a WebP at its built size), the two models byte for byte
  const dim = f => { const b = readFileSync(new URL(`../assets/sideways/road/${f}`, import.meta.url)); assert.equal(b.toString('latin1', 0, 4), 'RIFF'); return b.length; };
  const sizes = ['asphalt.webp', 'asphalt-normal.webp', 'concrete.webp', 'concrete-normal.webp'].map(dim);
  assert.ok(sizes.reduce((a, b) => a + b, 0) < 260 * 1024, `the road's four pictures: ${Math.round(sizes.reduce((a, b) => a + b, 0) / 1024)} KB`);
  assert.equal(statSync(new URL('../assets/sideways/models/lamp.glb', import.meta.url)).size, 9492, 'the lamp: the delivery\'s file, byte for byte');
  assert.equal(statSync(new URL('../assets/sideways/models/sign.glb', import.meta.url)).size, 13968, 'the sign: the delivery\'s file, byte for byte');
  for (const f of ['textures/road-asphalt023s-1k-color.jpg', 'textures/road-asphalt023s-1k-roughness.jpg', 'textures/road-asphalt023s-1k-normalGL.jpg', 'textures/concrete-034-1k-color.jpg', 'textures/concrete-034-1k-normalGL.jpg', 'models/street-lamp-kenney-light-curved.glb', 'models/sign-gantry-kenney-sign-highway-wide.glb'])
    assert.ok(build.includes(`'${f}'`), `the build reads ${f}`);
  assert.match(build, /shutil\.copyfile\(src, os\.path\.join\(MODELS, name\)\)/, 'the models are COPIED (the delivery is only read)');
  assert.doesNotMatch(build, /os\.remove|os\.rename|shutil\.move|open\(src, 'w/, 'the build never edits, moves or deletes the delivery');
  // the credits: CC0 — courtesy lines in the repo AND on the page (a .md never ships)
  const cr = read('assets/sideways/road/CREDITS.md'), cm = read('assets/sideways/models/CREDITS.md');
  assert.match(cr, /Asphalt 023 S by ambientCG\.com \(CC0\)/); assert.match(cr, /Concrete 034 by ambientCG\.com \(CC0\)/); assert.match(cm, /Kenney \(www\.kenney\.nl\), CC0/); assert.match(cm, /"80s Car" by Nick Ladd/);
  assert.ok((read(`${SW}lab.js`) + read(`${SW}stage.js`)).includes('THE ROAD: Asphalt 023 S + Concrete 034 by ambientCG.com (CC0). THE LAMPS + THE SIGNS’ FRAMES: Kenney (www.kenney.nl), CC0'), 'the same lines on the lab\'s panel');
  // THE SURFACE: three.js's own Lambert (the sun, the shadow map) + the asphalt's maps; THE PAINT + NIGHT GLOSS added to its shader
  assert.match(view, /const surfM = new THREE\.MeshLambertMaterial\(\{ map: grey1, normalMap: flat1 \}\);/, 'the asphalt: colour (+ roughness in its alpha) + normal map — a stand-in until the pictures are in (the SAME program)');
  assert.match(view, /surfM\.onBeforeCompile = sh => \{/); assert.match(view, /one\('asphalt\.webp', true, t => \{ surfM\.map = t; \}\), one\('asphalt-normal\.webp', false, t => \{ surfM\.normalMap = t; \}\), one\('concrete\.webp', true, t => \{ wallM\.map = t; partU\.tConc\.value = t; bridgeU\.tConc\.value = t; skyDecoU\.tConc\.value = t; \}\), one\('concrete-normal\.webp', false, t => \{ wallM\.normalMap = t; \}\)/, 'the pictures are uploaded in the warm-up');
  assert.match(view, /su\[slot \* 4\] = \(sx - rx \* e\) \/ TILE_A;/, 'the asphalt tiles in the WORLD (a real-world scale: TILE_A metres a tile)'); assert.match(view, /const TILE_A = 5, TILE_C = 3;/);
  assert.match(view, /float edge = 1\.0 - smoothstep\(0\.21 - aa, 0\.21 \+ aa, abs\(ad - hw\)\);/, 'THE EDGE LINES sit ON the rule\'s edge (the sample\'s own half width), at any width');
  assert.match(view, /sl\[i\] = -e; sl\[i \+ 1\] = SM\[3\]; sl\[i \+ 2\] = k \* STEP_M;/, '… from the road\'s own numbers: metres from the centre line · the rule\'s half width · metres along');
  assert.match(view, /float dash = \(1\.0 - smoothstep\(0\.125 - aa, 0\.125 \+ aa, abs\(ad - hw \/ 3\.0\)\)\) \* step\(fract\(vLane\.z \/ 8\.0\), 0\.5\);/, 'the lane dashes: 4 m on, 4 m off');
  assert.match(view, /diffuseColor\.rgb = mix\(diffuseColor\.rgb, uNight < 0\.5 \? vec3\(\$\{DAY_ROAD\.line\.join\(', '\)\}\) : diffuse, swPaint\);/, 'the paint goes on top of the asphalt (U7: a warm cream by day)');
  assert.match(view, /swRough = sampledDiffuseColor\.a;/, 'the roughness rides in the colour picture\'s alpha');
  assert.match(view, /if \(uNight > 0\.5\) \{/); assert.match(view, /vec3 g = mix\(uNA1, uNA0, old\) \* 0\.5 \* exp\(-\(vLane\.x \+ foot\) \/ 2\.3\) \+ mix\(uNB1, uNB0, old\) \* 0\.5 \* exp\(-\(foot - vLane\.x\) \/ 2\.3\);/, 'NIGHT GLOSS: the tubes\' colours along the road\'s edges (the neon pair\'s — the new one behind the wave)');
  assert.doesNotMatch(view, /float head = |roadU\.uHead/, '… no soft streak ahead of the car (U2: THE COMIC BEAMS are the light on the road)'); assert.match(view, /totalEmissiveRadiance \+= g \* wet \* uGloss \* \(1\.0 - 0\.6 \* swPaint\);/);
  const frame = view.slice(view.indexOf('    frame(d, plain = false) {'), view.indexOf('    meter,\n'));
  assert.equal((frame.match(/renderer\.render\(/g) || []).length, 3, 'NO SECOND RENDER for the gloss: a frame still draws the soft pass + the world, nothing more (+ the glow\'s own pass by night; P3A: + the title\'s one quad, only while the title shows)');
  assert.match(frame, /if \(titleQ\.visible\) \{ const auto = renderer\.autoClear; renderer\.autoClear = false; renderer\.render\(titleScene, cam\);/, '… the third is the title\'s — never in a run');
  // the concrete: the barriers + flanks (the walls' material) + the piers + towers (the parts' shader)
  assert.match(view, /const wallM = new THREE\.MeshLambertMaterial\(\{ side: THREE\.DoubleSide, map: conc1, normalMap: flat2 \}\);/); assert.match(view, /float conc = 0\.4 \+ 0\.85 \* texture2D\(tConc, vCu\)\.g;/);
  // THE LAMPS + THE SIGNS: instanced, placed by the rebuild from the course's samples; the glow's twins share their matrices
  assert.match(view, /const lamps = new THREE\.InstancedMesh\(props\.lamp, propM, MAX_LAMPS\), signs = new THREE\.InstancedMesh\(props\.sign, propM, MAX_SIGNS\);/, 'ONE instanced mesh each');
  assert.match(view, /const pt = C\.pt\[k & MASK\];\s*if \(pt !== 0 && ng < MAX_SIGNS\) \{/, 'THE CHEVRONS come from the course\'s own `pt` samples');
  assert.match(view, /const d = \(o - 0\.6 \+ SIGN_HALF\) \* \(pt > 0 \? -1 : 1\)/, '… on the OUTSIDE of the corner (a right bend: the left of the road)');
  assert.match(view, /sSignDir\[ng\] = pt;/); assert.match(view, /float u = aDir < 0\.0 \? 1\.0 - uv\.x : uv\.x;/, 'the arrows point the way the corner bends (a left bend mirrors the picture)');
  assert.match(view, /const lm = k % LAMP_EVERY;\s*if \(!onBridge && !tw && !\(k < DV\.tunnelFrom\(\) && k > DV\.tunnelFrom\(\) - 100\) && \(lm === 0 \|\| lm === LAMP_EVERY \/ 2\) && nl < MAX_LAMPS\) \{/, 'a lamp a side every 48 m, the two sides staggered, none on a bridge, none in TUNNEL CITY or right before its mouth');
  assert.match(view, /lampsGlow\.instanceMatrix = lamps\.instanceMatrix;/); assert.match(view, /facesGlow\.instanceMatrix = signs\.instanceMatrix;/); assert.match(view, /signsOcc\.instanceMatrix = signs\.instanceMatrix;/);
  assert.doesNotMatch(view, /POOL_F|\bpools\b/, 'U3: the lamps\' pools are gone (a smudge at 390)'); assert.doesNotMatch(view, /PointLight|SpotLight|RectAreaLight/);
  assert.match(view, /lamps\.castShadow = true; signs\.castShadow = true;/, 'by day: real shadows');
  // the models: the car's own reader, their pieces named by the palette cell; stand-ins if they will not load
  assert.match(props, /import \{ reader \} from '\.\/car\.js';/); assert.match(props, /lamp: build\(lamp, LAMP_SCALE, u => \(u > 0\.5 \? 1 : 0\)\),/); assert.match(lab, /try \{ props = await loadProps\(\); \} catch \{ props = boxProps\(\); el\.dataset\.props = 'box'; \}/);
  // the chevrons' picture: four faces, two bold arrows each
  assert.match(view, /cell\(0, 0, '#ffd21f', '#0c0c10', '#0c0c10'\); cell\(CW, 0, '#e3242f', '#ffffff', '#ffffff'\);/, 'by day: black on yellow · a hairpin\'s white on red');
  assert.match(view, /cell\(0, CH, '#0b0a14', '#ffffff', '#3a3348'\); cell\(CW, CH, '#0b0a14', '#ff3355', '#2a2238'\);/, 'by night: a sharp corner\'s arrows drawn WHITE (the shader gives them the neon pair\'s first colour) · a hairpin\'s hot red, always');
  assert.match(view, /gl_FragColor = vec4\(texture2D\(tSign, vUv\)\.rgb \* uK \* mix\(vec3\(1\.0\), uInk, vInk\), swFade\(\)\);/); assert.match(view, /vInk = uNight \* \(1\.0 - step\(1\.5, abs\(aDir\)\)\);/);
});

test('THE CALM CAMERA (P2B — ?cam=calm): half the sideways lead, eased in, no shake, no body roll — the normal camera unchanged', () => {
  const view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`));
  assert.match(lab, /const CALM = LAB && q\.get\('cam'\) === 'calm';/); assert.match(lab, /link\('normal', \{ cam: null \}\), link\('calm', \{ cam: 'calm' \}\),/);
  assert.match(view, /const CALM = !!calm, LEAD_K = CALM \? 0\.36 : 0\.62, LEAD_MAX = CALM \? 5\.5 : 11, LEAD_EASE = 4\.5;/, 'the lead: × 0.36 ± 5.5 m (normal: × 0.62 ± 11 m — P2A\'s numbers, unchanged)');
  assert.match(view, /if \(CALM\) NUM\[1\] = tgtSet \? NUM\[1\] \+ \(leadNow - NUM\[1\]\) \* \(1 - Math\.exp\(-dt \* LEAD_EASE\)\) : leadNow;/, 'the lead eases in');
  // (P3A: every shake is asked for by THE FIRE — the crash, a big backfire — and the calm camera is asked for none)
  assert.match(read(`${SW}fx.js`), /N\[FXN\.kick\] = calm \|\| reduced \? 0 : F\[23\];/, 'no shake at OUT, none at a backfire'); assert.match(view, /if \(FN\[FXN\.kick\] > NUM\[0\]\) NUM\[0\] = FN\[FXN\.kick\];/);
  assert.match(view, /leanTo\(dh - dv, CALM \|\| REDUCED\)/, 'no body roll (U6: THE LEAN — tests/sideways-light.test.mjs)'); assert.match(view, /FN\[FXN\.roll\] \+ LN\[1\]\);/);
  assert.match(view, /else \{ const k = 1 - Math\.exp\(-dt \* \(5\.5 \+ 6 \* crk\)\); tgt\.x \+= \(want\.x - tgt\.x\) \* k; tgt\.z \+= \(want\.z - tgt\.z\) \* \(1 - Math\.exp\(-dt \* 14\)\); \}/, 'the camera\'s own follow is P2A\'s, in both (5.5 a second sideways, 14 up the screen — `crk` is 0 in a run: only THE CRASH quickens it)');
});

test('THE CAR: the pop-up headlights\' exact credit; the paint is the colour; ?car=box in the lab', () => {
  const credits = read('assets/sideways/models/CREDITS.md');
  assert.ok(credits.includes('"80s Car" by Nick Ladd, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), via Poly Pizza (https://poly.pizza/m/7tPSW5UYD20)'), 'the exact credit line');
  assert.match(credits, /Two changes were made to the file/, 'CC BY: the changes are said');
  // … and ON THE PAGE that serves the car: a .md never ships (.vercelignore), so the lab's panel carries the credit + both links
  assert.ok(read('.vercelignore').split(/\r?\n/).includes('*.md'));
  const page = (read(`${SW}lab.js`) + read(`${SW}stage.js`));
  assert.ok(page.includes("ext('https://poly.pizza/m/7tPSW5UYD20', '“80s Car” by Nick Ladd'), ', licensed under ', ext('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0'), ', via Poly Pizza"), 'the credit line in the panel');
  const car = code(`${SW}car.js`), view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`));
  assert.match(car, /const paint = new THREE\.MeshLambertMaterial\(\{ color: 0xff2fa0 \}\);/, 'hot pink by default');
  assert.match(lab, /const paint = LAB && \/\^\[0-9a-f\]\{6\}\$\/i\.test\(q\.get\('paint'\) \|\| ''\) \? `#\$\{q\.get\('paint'\)\}` : '#ff2fa0';/);
  assert.match(lab, /car = CAR === 'box' \? boxCar\(\) : await loadCar\(\);/); assert.match(lab, /catch \{ car = boxCar\(\); el\.dataset\.car = 'box'; \}/, 'a car that will not load = the box, never a dead page');
  // night: the lamps + their glows + the underglow; day: none of it, a real shadow
  assert.match(view, /glow\.visible = night;/); assert.match(view, /car\.paint\.emissive\.copy\(paintC\)\.multiplyScalar\(night \? 0\.42 : 0\)/);
  assert.match(car, /const mesh = new THREE\.Mesh\(g, m\); mesh\.frustumCulled = false;/); assert.match(view, /float carShade\(vec3 p\)/, 'U6: day and night the car\'s shadow is the road\'s own shader (tests/sideways-light.test.mjs)');
  // the skid trails (P3A: THE FIRE's ribbons — fx.js): from the rear wheels' real places
  assert.match(read(`${SW}fx.js`), /const lx = car\.rear\[r\]\[0\], lz = car\.rear\[r\]\[1\], wx = P\[0\] \+ lx \* ch - lz \* sh, wz = P\[1\] \+ lx \* sh \+ lz \* ch;/);
  assert.match(car, /rear: \[\[hubs\[2\]\[0\] \* S, hubs\[2\]\[2\] \* S\], \[hubs\[3\]\[0\] \* S, hubs\[3\]\[2\] \* S\]\],/, 'Wheel_RL + Wheel_RR\'s hubs');
});

// ---- P3B — THE STUTTERS (docs/sideways.md "THE STUTTERS"): the owner's iPhone, a 56 s day run — 40 frames over 20 ms, "road" 9 · "frame" 31
test('THE ROAD IN SLICES (P3B, as source): the NEXT window is built ahead, a slice a frame, into THE OTHER SET of buffers — the frame that needs it only swaps; never a whole window in a run\'s frame', () => {
  const view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`));
  // a slice = a third of the window: three frames of ribbon, then the towers in a frame of their own
  assert.match(view, /const BACK = 96, FRONT = 448, NS_WIN = BACK \+ FRONT, CHUNK = 8;/); assert.match(view, /const NS = STATIC \? NS_STATIC : NS_WIN, SLICE = Math\.ceil\(NS \/ 3\);/); assert.match(view, /const RS_NONE = -\(1 << 30\);/);
  assert.match(view, /function stageStep\(\) \{\s*if \(RS\[1\] < NS\) \{ const s1 = RS\[1\] \+ SLICE < NS \? RS\[1\] \+ SLICE : NS; build\(RS\[0\], RS\[1\], s1\); if \(!WHOLE\) sliceUp\(RG\[RS\[9\]\], RS\[1\], s1\); RS\[1\] = s1; \}\s*else if \(RS\[6\] === 0\) \{ laySky\(RS\[0\], RF\[0\], RF\[1\]\); RS\[6\] = 2; \}\s*\}/, 'ONE slice a call: SLICE samples of ribbon (P4A: uploaded as it is built) — or, the ribbon whole, the towers');
  // a frame: the swap when the car reaches the window — else ONE slice of the next (two at half rate); its own cost is timed
  assert.match(view, /if \(k0 !== base && !\(STATIC && base > -1e8\)\) roadTo\(k0\);\s*else if \(!WHOLE && !staged\(\)\) \{ stageStep\(\); if \(dt > 0\.025 && !staged\(\)\) stageStep\(\); \}\s*if \(PRE && WORLD && NUMI\[0\] < 0 && !SHOT\[0\] && C\) bridgeAhead\(\);[^\n]*\s*WORK\[3\] = performance\.now\(\) - r0; if \(WORK\[3\] > WORK\[4\]\) WORK\[4\] = WORK\[3\];/);
  // the window after the one on screen begins the moment that one is swapped in; a window needed before it is whole is finished — and COUNTED
  assert.match(view, /function roadTo\(k0\) \{\s*if \(RS\[0\] !== k0\) stageBegin\(k0\);\s*let late = 0;\s*while \(!staged\(\)\) \{ stageStep\(\); late\+\+; \}\s*if \(late > 1\) \{ WORK\[0\] = performance\.now\(\); WORK\[5\]\+\+; \}\s*commit\(\); base = k0;\s*if \(!WHOLE\) stageBegin\(k0 \+ CHUNK\); else RS\[0\] = RS_NONE;\s*\}/);
  // THE OTHER SET: the build never writes the set on screen; the swap hands the staged set to the meshes (the picture + the glow's occluders + the tubes)
  assert.match(view, /RS\[9\] = WHOLE \? 0 : 1 - RS\[10\];/, 'a window is built into the set that is NOT on screen');
  assert.match(view, /const ox = RF\[0\], oz = RF\[1\], G = RG\[RS\[9\]\];/);
  assert.match(view, /if \(RS\[9\] !== RS\[10\]\) \{ RS\[10\] = RS\[9\]; surf\.geometry = G\.surf; occSurf\.geometry = G\.surf; wall\.geometry = G\.wall; occWall\.geometry = G\.wall; topDay\.geometry = G\.top; topNight\.geometry = G\.top; topGlow\.geometry = G\.top; \}/);
  assert.match(view, /const RG = \[\{ surf: surfG, wall: wallG, top: topG \}, WHOLE \? null : \{ surf: twinG\(surfG, \['normal'\]\), wall: twinG\(wallG, \[\]\), top: twinG\(topG, \['normal', 'color'\]\) \}\];/, 'two sets; what never changes is shared (the indices, the tops\' sides, the flat normals)');
  assert.match(view, /t\.setIndex\(g\.index\); t\.boundingSphere = g\.boundingSphere;/);
  // the small lists are staged too: the build never touches what is being drawn
  const build = view.slice(view.indexOf('  function build(k0, s0, s1) {'), view.indexOf('  function commit() {'));
  assert.doesNotMatch(build, /\.setMatrixAt\(|needsUpdate|lamps\.count|skyB\.|\bLP\[|\blampSide\[|\bsignDir\[|\bpartKind\[/, 'a slice writes only the stage');
  assert.match(build, /M4\.toArray\(sSign, ng \* 16\);/); assert.match(build, /M4\.toArray\(sPart, np \* 16\);/);
  // the towers read their own road built first: the same towers whenever they are laid
  assert.match(view, /function stageBegin\(k0\) \{\s*ensure\(C, k0 \+ NS - 1 \+ REACH \+ 1\);/);
  // both sets + every soft level's targets are drawn into behind the opening; the runs' own warm-up builds the slices too
  assert.match(view, /flip\(\) \{ if \(!WHOLE && base > -1e8\) \{ RS\[0\] = RS_NONE; roadTo\(base\); WORK\[4\] = 0; WORK\[5\] = 0; \} \}/);
  assert.match(lab, /view\.flip\(\); view\.frame\(D\);/); assert.match(lab, /for \(let l = 0; l < 3; l\+\+\) \{ view\.warmSoft\(D, l\); if \(await nextFrame\(\)\) return false; \}/);   // (THE RED CLOUD JOB FIX: the frame wait asks gone)
  assert.ok(lab.indexOf('view.flip(); view.frame(D);') > 0 && lab.indexOf('view.flip(); view.frame(D);') < lab.lastIndexOf("setState('ready');"));
  assert.match(view, /for \(let i = 0; i < times && !WHOLE; i\+\+\) \{ SETK\[1 - RS\[10\]\] = RS_NONE; stageBegin\(k0 \+ CHUNK\); while \(!staged\(\)\) stageStep\(\); \}/);
  // the A/B: ?road=whole = P3A's way; (P4A) ?road=static = ONE window laid at the start, never moved (THE HITCH HUNT: the road's share)
  assert.match(view, /const STATIC = roadMode === 'static', WHOLE = roadMode === 'whole' \|\| STATIC, GPU_OLD = gpuMode === 'p3a';/);
  assert.match(lab, /ROAD = q\.get\('road'\) === 'whole' \|\| q\.get\('road'\) === 'static' \? q\.get\('road'\) : '';/);
});

test('THE GPU\'s COST A FRAME (P3B, as source): the day\'s shadows FOUR reads a pixel (three.js\'s soft filter: sixteen), the soft pass at the CSS size, the backdrop LAST, ONE sky picture — the canvas untouched; THE SOFT LEVELS + THE SOFT RULE step first', () => {
  const view = code(`${SW}view.js`), lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), raw = read(`${SW}view.js`);
  // the shadow: the soft branch of three.js's own chunk replaced by a 2 × 2 box with the texel's weights — and put back for ?gpu=p3a
  const s4 = raw.slice(raw.indexOf('const SHADOW_4 = `'), raw.indexOf('const SHADOW_RE'));
  assert.equal((s4.match(/texture2DCompare\(/g) || []).length, 4, 'FOUR reads of the shadow map');
  assert.match(view, /const SHADOW_RE = \/#elif defined\\\( SHADOWMAP_TYPE_PCF_SOFT \\\)\[\\s\\S\]\*\?\(\?=#elif defined\\\( SHADOWMAP_TYPE_VSM \\\)\)\/;/);
  assert.match(view, /THREE\.ShaderChunk\.shadowmap_pars_fragment = GPU_OLD \|\| !SHADOW_RE\.test\(SHADOW_SOFT\) \? SHADOW_SOFT : SHADOW_SOFT\.replace\(SHADOW_RE, SHADOW_4\);/, 'three.js\'s own chunk is kept: another three.js, or ?gpu=p3a, draws its soft shadows');
  assert.match(view, /renderer\.shadowMap\.type = THREE\.PCFSoftShadowMap;/);
  // THE SOFT PASS + the glow: a share of the CSS size a level — never the canvas's own
  assert.match(view, /export const SOFT = Object\.freeze\(\[Object\.freeze\(\[0\.62, 0\.5\]\), Object\.freeze\(\[0\.8, 0\.75\]\), Object\.freeze\(\[1, 1\]\)\]\);/);
  assert.match(view, /if \(GPU_OLD\) SOFT_RT\[l\]\.setSize\(Math\.max\(2, pxW >> 1\), Math\.max\(2, pxH >> 1\)\);/, 'P3A: half the canvas');
  assert.match(view, /renderer\.setPixelRatio\(dpr\); renderer\.setSize\(w, h, false\);/, 'the canvas: the phone\'s own ratio — the soft levels never touch it');
  // a step = a texture swap (every level's targets exist + were drawn into behind the opening)
  assert.match(view, /softRT = SOFT_RT\[softL\]; backM\.uniforms\.tSoft\.value = softRT\.texture; waterU\.uRes\.value\.set\(softRT\.width, softRT\.height\);\s*bloom\.level\(softL\); layoutSky\(\);/);
  const soft = view.slice(view.indexOf('    soft(l) {'), view.indexOf('    warmSoft(d, l)'));
  assert.doesNotMatch(soft, /\bnew \w|setSize|dispose/, 'a step allocates nothing');
  assert.match(view, /level\(l\) \{ const S = SETS\[l\]; a = S\[0\]; b = S\[1\]; c = S\[2\]; \}/);
  // the sky: ONE picture between GEAR UPs
  assert.match(raw, /#ifdef SW_ONE_SKY\n  if \(uFade >= 0\.999\) return texture2D\(tB, c, soft\)\.rgb;\n  #endif/); assert.match(view, /const SKY_DEF = GPU_OLD \? \{\} : \{ SW_ONE_SKY: 1 \};/);
  // THE SOFT RULE: GPU-side long frames (the phone's own cadence, little of OUR work) → the level steps, at once; the tiers only at level 0
  assert.match(lab, /const SOFT_N = 4, SOFT_SPAN = 5000, SOFT_HOLD = 5000, GPU_JS = 5,/);
  assert.match(lab, /if \(dt <= 20 \|\| dt <= N\[CAD\] \* 1\.5 \|\| prevWork >= GPU_JS\) return;/, 'a 30 Hz cap counts none; a frame full of our own work is not the GPU\'s');
  assert.match(lab, /if \(softAuto && softI\[0\] >= SOFT_N && now - gAt\[softI\[0\] % SOFT_N\] <= SOFT_SPAN && now - N\[SOFT_AT\] > SOFT_HOLD && view\.soft\(\) > 0\) \{ view\.soft\(view\.soft\(\) - 1\); N\[SOFT_AT\] = now; softI\[1\]\+\+; \}/);
  assert.match(lab, /if \(pinTier < 0 && !pinDpr\) \{ tiers\.sample\(now, N\[WORK\]\); if \(!softAuto \|\| view\.soft\(\) === 0\) tiers\.tick\(now\); \}/, 'THE SOFT LEVEL FIRST: the canvas\'s sharpness is judged only at the lowest level');
  const gl = lab.slice(lab.indexOf('function gpuLate(dt, now, prevWork) {'), lab.indexOf('function stutterNow('));
  assert.doesNotMatch(gl, /=>|\bnew \w|`|\.push\(|=\s*\[[^\]]|=\s*\{[^}]/, 'the rule makes nothing (it runs in the frame)');
  assert.match(lab, /const softAuto = pinSoft < 0 && !GPU_OLD;/); assert.match(lab, /pinSoft = LAB && \/\^\[0-2\]\$\/\.test\(q\.get\('soft'\) \|\| ''\) \? Number\(q\.get\('soft'\)\) : -1, GPU_OLD = LAB && q\.get\('gpu'\) === 'p3a'/);
});

// ---- P4A — THE HITCH HUNT (docs/sideways.md "THE HITCH HUNT"): a buffer that changes a little a frame hands the GPU ONLY what changed
test('THE UPLOAD RANGES (P4A — ranges.js, pure): neighbours merge, past `max` ONE range over them all, whole() = the whole buffer; the list is made once (zero garbage)', async () => {
  const { ranged, uploadMeter, uploadLine } = await import('../js/games/sideways/ranges.js');
  assert.doesNotMatch(read(`${SW}ranges.js`), /^import /m, 'no three.js (nothing imported): the unit tests read it');
  const attr = {}, r = ranged(attr, 3);
  assert.equal(attr.updateRanges, r.list, 'the renderer reads the attribute\'s own list'); assert.equal(r.list.length, 0);
  const recs = [r.list[0], r.list[1], r.list[2]];
  r.add(0, 12); assert.equal(attr.needsUpdate, true);
  r.add(12, 12);
  assert.equal(r.list.length, 1, 'a neighbour merges'); assert.deepEqual([r.list[0].start, r.list[0].count], [0, 24]);
  attr.needsUpdate = false; r.add(40, 0); r.add(40, -3); assert.equal(r.list.length, 1); assert.equal(attr.needsUpdate, false, 'nothing changed: nothing goes up');
  r.add(100, 4); r.add(50, 2);
  assert.equal(r.list.length, 3); assert.deepEqual([1, 2].map(i => [r.list[i].start, r.list[i].count]), [[100, 4], [50, 2]]);
  r.add(200, 8);
  assert.equal(r.list.length, 1, 'past max: ONE range'); assert.deepEqual([r.list[0].start, r.list[0].count], [0, 208], '… over them all (the lowest start to the highest end)');
  r.add(300, 4); assert.equal(r.list.length, 2);
  attr.clearUpdateRanges(); assert.equal(r.list.length, 0, 'the renderer\'s clear only sets the length');
  // (U11 — THE FLASH ON THE START SCREEN: whole() was an EMPTY list, the first spark's add() before the upload made it "only me", and the warm-up's sprites stayed on the chip)
  attr.array = new Float32Array(1000); const all = () => assert.deepEqual([r.list.length, r.list[0].start, r.list[0].count], [1, 0, 1000]);
  r.add(8, 8); r.whole(); all(); assert.equal(attr.needsUpdate, true);
  attr.needsUpdate = false; r.add(40, 12); all(); assert.equal(attr.needsUpdate, true, 'an add() behind whole(): still ONE range over the whole buffer'); r.add(0, 4); r.add(990, 10); r.add(500, 1); all();
  attr.onUploadCallback(); assert.equal(r.list.length, 0, 'the buffer made on the chip (three.js clears nothing there): nothing owed any more');
  r.whole(); attr.clearUpdateRanges(); r.add(40, 12); assert.deepEqual([r.list.length, r.list[0].start, r.list[0].count], [1, 40, 12], 'sent: the next add() is small again');
  for (let i = 0; i < 500; i++) r.add((i * 37) % 900, 3);
  assert.ok([0, 1, 2].every(i => r.list[i] === recs[i]), 'the same three records for ever: nothing made after the first call');
  const src = code(`${SW}ranges.js`), add = src.slice(src.indexOf('    add(start, count) {'), src.indexOf('    whole() {'));
  assert.ok(add.length > 300); assert.doesNotMatch(add, /=>|\bnew \w|`|\.push\(|\.splice\(|=\s*\[[^\]]|=\s*\{[^}]/, 'add(): no list, record, closure or string');
  // THE UPLOAD METER (`?fps=2`): the bytes + calls handed to the GPU a frame — a bufferSubData counts only the elements it sends
  const gl = { bufferData() {}, bufferSubData() {}, texImage2D() {} }, m = uploadMeter(gl);
  gl.bufferSubData(0, 0, new Float32Array(100), 10, 20); gl.bufferSubData(0, 0, new Float32Array(100), 10); m.frame(true);
  gl.bufferData(0, new Float32Array(1000)); m.frame(false);
  gl.texImage2D(0, 0, { width: 2, height: 2 }); m.frame(true);
  const u = m.read();
  assert.deepEqual([u.frames, u.bytesPerFrame, u.callsPerFrame, u.maxBytes, u.maxCalls, u.big], [2, (80 + 360 + 16) / 2, 1.5, 440, 2, 0], 'counted only in a run');
  assert.match(uploadLine(u), /^UPLOADS 0\.2 KB · 1\.5 calls a frame \(the most 0 KB · 2 calls; 0 frames over 64 KB\) · 2 frames$/);
  m.reset(); assert.equal(m.read().frames, 0);
});

test('THE RANGED UPLOADS (P4A, as source): the sprites, the ribbons, the blocks and the road\'s slices hand the GPU only what changed — never a whole buffer a frame', () => {
  const fx = code(`${SW}fx.js`), view = code(`${SW}view.js`), world = code(`${SW}world.js`), lab = code(`${SW}stage.js`);
  for (const [f, src] of [['fx.js', fx], ['view.js', view], ['world.js', world]]) assert.match(src, /import \{ ranged \} from '\.\/ranges\.js';/, `${f} uses the ranges`);
  // THE FIRE: a sprite born = its own STRIDE floats (P3A: `ib.needsUpdate = true` — the whole pool, 45 KB, every frame of a slide)
  assert.match(fx, /const IBR = ranged\(ib, 4\);/); assert.match(fx, /IBR\.add\(o, STRIDE\);/);
  assert.doesNotMatch(fx, /\bib\.needsUpdate = true/, 'never the whole pool for one sprite');
  // the drift ribbons (U3): a frame's new pair only
  assert.match(fx, /const RPR = ranged\(ribG\.attributes\.position, 6\), RTR = ranged\(ribG\.attributes\.aT, 6\);/);
  assert.equal((fx.match(/RPR\.add\(/g) || []).length, 1); assert.match(fx, /if \(going && dt > 0\) \{ RPR\.add\(q0 \* 12, 24\); RTR\.add\(q0 \* 8, 16\); I\[1\]\+\+; \}/, 'a piece a wheel');
  assert.doesNotMatch(fx, /ribG\.attributes\.\w+\.needsUpdate = true/, 'never the whole ribbon mesh a frame');
  assert.match(fx, /IBR\.whole\(\); rT\.fill\(-100\); RTR\.whole\(\);/, 'a new run: the whole buffers, once');
  assert.match(fx, /F\.fill\(0\); F\[25\] = 1;/); assert.match(fx, /ribbons\.visible = F\[25\] > 0 \|\| now < F\[15\] \+ RIBBON\.life; F\[25\] = 0;/, '… the trail in the reset\'s own first frame (U11: never with the first slide)');
  // the blocks (the bridge, the towers): only the blocks a layout uses
  assert.match(world, /const RM = ranged\(aM\), RC = ranged\(aCol\), RG = ranged\(aGlow\), RI = ranged\(aInfo\);/);
  assert.match(world, /flush\(n = max\) \{ const k = n < 1 \? 1 : n > max \? max : n; RM\.add\(0, k \* NM\); RC\.add\(0, k \* 3\); RG\.add\(0, k \* 3\); RI\.add\(0, k \* 4\); \}/);
  assert.doesNotMatch(world, /aM\.needsUpdate = true|aCol\.needsUpdate = true/);
  assert.match(view, /bridgeB\.flush\(T\.n\);/); assert.match(view, /skyB\.flush\(n\);/);
  // THE ROAD: a slice goes up in the frame it is built (an UPLOADER mesh of the staged set that draws nothing); the swap uploads nothing
  assert.match(view, /const RANGED = \['position', 'normal', 'uv', 'aLane', 'aCh'\];/);
  assert.match(view, /g\.rr\[a\] = ranged\(g\.attributes\[a\]\);/);
  assert.match(view, /const uplM = new THREE\.MeshBasicMaterial\(\{ visible: false \}\);/);
  assert.match(view, /if \(upl\) \{ const G = RG\[RS\[9\]\]; upl\[0\]\.geometry = G\.surf; upl\[1\]\.geometry = G\.wall; upl\[2\]\.geometry = G\.top; \}/, 'the uploader follows the set being built');
  // (each set's ranged attributes in ONE flat list made once — [ranged, floats a sample, …] — walked by index in a run's frame)
  assert.match(view, /G\.ups = \[\]; G\.geos = \[G\.surf, G\.wall, G\.top\];/); assert.match(view, /G\.ups\.push\(g\.rr\[a\], g\.attributes\[a\]\.array\.length \/ NS\);/);
  assert.match(view, /for \(let i = 0; i < U\.length; i \+= 2\) \{ const per = U\[i \+ 1\]; U\[i\]\.add\(sa \* per, n1 \* per\); if \(n > n1\) U\[i\]\.add\(0, \(n - n1\) \* per\); \}/, 'a slice\'s samples (wrapped round the ring: two ranges)');
  const commit = view.slice(view.indexOf('  function commit() {'), view.indexOf('  function roadTo(k0) {')), build = view.slice(view.indexOf('  function build(k0, s0, s1) {'), view.indexOf('  function commit() {'));
  assert.doesNotMatch(commit + build, /attributes\.(position|normal|uv|aLane|aCh)\.needsUpdate|surfG\.attributes|wallG\.attributes|topG\.attributes/, 'the ribbon is never handed up whole in a run');
  assert.match(commit, /if \(WHOLE\) \{ for \(let i = 0; i < G\.ups\.length; i \+= 2\) G\.ups\[i\]\.whole\(\); \}/, '`?road=whole` / `static`: P3A\'s whole upload at the swap');
  // ZERO GARBAGE IN PLAY: the slice's upload + the swap make no list, iterator or closure (P4A's first cut walked `['surf', 'wall', 'top']` + a for…in)
  const slice = view.slice(view.indexOf('  function sliceUp(G, s0, s1) {'), view.indexOf('  const partG = new THREE.BoxGeometry'));
  assert.ok(slice.length > 200 && slice.length < 800, 'sliceUp found');
  for (const [name, src] of [['sliceUp', slice.slice(30)], ['commit', commit.slice(21)]]) {
    assert.doesNotMatch(src, /=>|\bfunction\b|\bnew \w|`|\.map\(|\.push\(|\bof \[|\bconst \w+ in\b|\blet \w+ in\b|=\s*\[[^\]]|=\s*\{[^}]/, `${name}: no list, no iterator, no for…in, no closure`);
  }
  // THE RING: sample k lives in slot k mod NS; the index rows laid TWICE over — a window = ONE draw range; only the new samples are written
  assert.match(view, /const idx = new Uint32Array\(\(2 \* NS - 1\) \* \(verts \/ 2\) \* 6\);/);
  assert.match(view, /const a = \(j % NS\) \* verts \+ p, b = a \+ 1, c = \(\(j \+ 1\) % NS\) \* verts \+ p, d = c \+ 1;/);
  assert.match(build, /const slot = WHOLE \? s : \(\(k % NS\) \+ NS\) % NS;/); assert.match(build, /if \(k >= RS\[11\]\) \{/, 'a sample the set already holds is not written again');
  assert.match(view, /if \(!WHOLE\) \{ const sk = SETK\[RS\[9\]\]; RS\[11\] = sk !== RS_NONE && k0 >= sk && k0 - sk < NS \? sk \+ NS : k0; SETK\[RS\[9\]\] = RS_NONE; \} else RS\[11\] = k0;/);
  assert.match(commit, /SETK\[RS\[9\]\] = k0; const s0 = \(\(k0 % NS\) \+ NS\) % NS; for \(let i = 0; i < 3; i\+\+\) \{ const g = G\.geos\[i\]; g\.setDrawRange\(s0 \* g\.rowIdx, \(NS - 1\) \* g\.rowIdx\); \}/);
  assert.match(view, /const RS = new Int32Array\(13\), RF = new Float64Array\(2\), SETK = new Int32Array\(\[RS_NONE, RS_NONE\]\), RFI = new Int32Array\(1\);/);
  // … the ring's own arithmetic (the view's formulas, on a small ring): every window's ONE range joins sample k to k + 1, k0 … k0 + NS − 1
  for (const NS of [8, 13]) {
    const rows = [];
    for (let j = 0; j < 2 * NS - 1; j++) rows.push([j % NS, (j + 1) % NS]);
    for (let k0 = -3 * NS; k0 < 3 * NS; k0++) {
      const s0 = ((k0 % NS) + NS) % NS, win = rows.slice(s0, s0 + NS - 1);
      assert.equal(win.length, NS - 1, `NS ${NS}, window ${k0}: inside the laid rows`);
      win.forEach(([a, b], i) => { const k = k0 + i; assert.deepEqual([a, b], [((k % NS) + NS) % NS, (((k + 1) % NS) + NS) % NS]); });
    }
  }
  // THE UPLOAD METER on the view's own context (`?fps=2`); the frame's submit is stamped (THE BREAKDOWN)
  assert.match(view, /gl: \(\) => renderer\.getContext\(\),/); assert.match(lab, /if \(BRK \|\| o\.uploads\) \{ try \{ UP = uploadMeter\(view\.gl\(\)\); \} catch \{ UP = null; \} \}/);
  assert.match(view, /const WORK = new Float64Array\(7\);/); assert.match(view, /WORK\[6\] = performance\.now\(\);/);
});

test('THE A/B SWITCHES (P4A — THE HITCH HUNT): each turns ONE moving system off — `?fx=0` is now the SPRITES alone, THE FIRE whole is `?fire=0`; `?fps=1|2`', () => {
  const lab = code(`${SW}stage.js`), view = code(`${SW}view.js`), fx = code(`${SW}fx.js`), head = read(`${SW}lab.js`);
  assert.match(lab, /const AB = Object\.freeze\(\{ road: ROAD, skid: !off\('skid'\), parts: !off\('fx'\), fire: !off\('fire'\), chase: !off\('chase'\), clouds: !off\('clouds'\), water: !off\('water'\), hud: !HUD0, hudMode: HUD0 \? 'off' : HUD_DOM \? 'dom' : 'gl' \}\);/);
  assert.match(lab, /const FPS = q\.get\('fps'\) === '2' \? 2 : q\.get\('fps'\) === '1' \? 1 : 0, BRK = FPS === 2, HUD0 = off\('hud'\);/);
  assert.match(lab, /if \(HUD0\) el\.classList\.add\('sw-nohud'\);/);
  assert.match(lab, /fx: AB\.fire, chase: AB\.chase,/, 'THE FIRE whole = `?fire=0` (P3A\'s `?fx=0`)'); assert.match(lab, /parts: AB\.parts, skid: AB\.skid, clouds: AB\.clouds, water: AB\.water, cardBurst: q\.get\('cardburst'\) !== '0', bridgeAhead: q\.get\('bridge'\) !== 'old' \}\);/);
  assert.match(fx, /const PARTS = parts !== false, SKIDS = skid !== false;/);
  assert.match(view, /water\.visible = waterOn !== false;/); assert.match(view, /if \(cloudsOn === false\) \{ clouds\.visible = false; cloudsNear\.visible = false; \}/);
  assert.match(view, /const fx = createFx\(THREE, \{[^}]*parts: partsOn, skid, jump: JUMP_LOOK \}\)/);
  // the `?fps=` line names the switches that are on (a screenshot says which were) — and the lab's header + panel name each
  assert.match(lab, /return s\.length \? `AB \$\{s\.join\(' · '\)\} — ` : 'AB all on — ';/);
  for (const k of ['?fps=1|2', '?road=static', '?skid=0', '?fx=0 (the sprites)', '?fire=0', '?clouds=0', '?water=0', '?hud=0', '?gear=soft', '?gearvol=<dB>', '?enginevol=<dB>']) assert.ok(head.includes(k), `the lab's header names ${k}`);
  assert.match(head, /link\('fx 0 \(the sprites\)', \{ fx: 0 \}\), link\('fire 0 \(THE FIRE whole\)', \{ fire: 0 \}\)/);
  assert.match(head, /h\('span\.sw-sw-h', 'THE FIRE \(the effects\)'\), link\('on', \{ fire: null \}\), link\('off \(P2C’s picture\)', \{ fire: 0 \}\)/, 'THE FIRE\'s own switch is `?fire=` now');
});

// THE RED CLOUD JOB FIX (Dec 8 — docs/games/passes/sideways-redjob-fix.md): a stage destroyed DURING its warm-up (a game ended in the count:
// the host's END, a slow phone or the cloud's software GL still warming) drew its next warm frame on the disposed view — three.js compiled a
// program on the LOST context (getProgramInfoLog = null → "Cannot read properties of null (reading 'trim')") and `ready` rejected unhandled
// (the cloud smoke's HOSTY pageerror). Every frame wait of the warm-up asks `gone` (nextFrame resolves it) and a destroyed stage stops.
test('THE RED CLOUD JOB FIX — the warm-up never draws on a destroyed stage: every frame wait asks gone', () => {
  const src = code(`${SW}stage.js`);
  assert.match(src, /const nextFrame = \(\) => new Promise\(r => requestAnimationFrame\(\(\) => r\(gone\)\)\);/, 'the frame wait answers gone');
  const a = src.indexOf('api.warmed = await view.warm(lookNow);'), b = src.indexOf('progs = view.programs();', a);
  assert.ok(a > 0 && b > a, 'the warm-up found');
  const warm = src.slice(a, b);
  assert.ok(!/await new Promise\(r => requestAnimationFrame\(r\)\)/.test(warm), 'no bare frame wait in the warm-up (each one is `if (await nextFrame()) return false;`)');
  assert.ok((warm.match(/if \(await nextFrame\(\)\) return false;/g) || []).length >= 8, 'every warm frame wait stops a destroyed stage');
  assert.match(warm, /setTimeout\(r, 1500\)\)\]\); \} catch \{\s*\} \}\s*if \(gone\) return false;\s*hudBake\(\);/, 'the fonts wait too: no bake on a destroyed stage');
});
