// BREACH P1 + P2 — THE LAB read as source (breach-lab.html · css/breach-lab.css · js/games/breach/*.js — docs/breach.md "THE LAB"):
// unlisted, linked from nowhere, ZERO server calls; ONE KEY LIT AT A TIME (the owner's half-lit keys); the screen, the status lines, the
// tones; the frames + their manifest; THE FIT at the four phones + desktop; NIGHT ONLY, NO PILLS, opacity + transform only; THE OWNER'S
// FIX (the etched signs on their strips) + P2's picture fixes as the rig's own numbers; THE PUBLIC REPO RULE (what a win shows is never
// written here). The engine: tests/breach-engine.test.mjs. The browser half: tests/integration/breach-lab.mjs + THE PAGES LOAD.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { FRAMES as F } from '../js/games/breach/frames.js';
import { fitOf, keyAt } from '../js/games/breach/fit.js';
import { GROUPS, linesFor, groupOf, wrap, fitWidth } from '../js/games/breach/status.js';
import { known } from '../js/games/breach/font.js';
import { NOTES } from '../js/games/breach/tones.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const BR = 'js/games/breach/';
/** a number the rig keeps in ONE place (scripts/breach-render/br_common.py) */
const rig = read('scripts/breach-render/br_common.py');
const num = name => { const m = rig.match(new RegExp(`^${name}\\s*=\\s*([-\\d.]+)`, 'm')); assert.ok(m, `br_common.py: ${name}`); return Number(m[1]); };
const pair = name => { const m = rig.match(new RegExp(`^${name}\\s*=\\s*\\(?\\s*([-\\d.]+)\\s*,\\s*([-\\d.]+)`, 'm')); assert.ok(m, `br_common.py: ${name}`); return [Number(m[1]), Number(m[2])]; };
const list = name => { const m = rig.match(new RegExp(`^${name}\\s*=\\s*\\[([^\\]]+)\\]`, 'm')); assert.ok(m, `br_common.py: ${name}`); return m[1].split(',').map(Number); };

test('THE PAGE: noindex, linked from nowhere, mapped like Vercel\'s cleanUrls, in THE PAGES LOAD list; its own files only', () => {
  const html = read('breach-lab.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /<script type="module" src="js\/games\/breach\/lab\.js"/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/, 'no user-scalable=no');
  const urls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(urls, ['assets/favicon-64.png', 'css/breach-lab.css', 'js/games/breach/lab.js'], 'its own files only: no font, no base sheet, no library');
  // linked from nowhere + NOT a game yet (no GAMES / DAILIES row, no meta): no shipped page or boot file names the lab or its folder.
  // (the frozen game CIPHER BREACH is another thing: `cipher-breach` — only `breach-lab` / `games/breach` / `assets/breach` are looked for)
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', 'daychart.html', 'jaywalk-lab.html', 'highrise-play.html', 'freefall-play.html', 'lightsout-lab.html', 'lightsout-models.html', 'sideways-lab.html', 'sideways-play.html', 'bouncer-lab.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json', 'js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'js/app.js'])
    assert.ok(!/breach-lab|games\/breach|assets\/breach/.test(read(f)), `${f} does not name it`);
  assert.ok(!existsSync(new URL(`../${BR}meta.js`, import.meta.url)) && !existsSync(new URL(`../${BR}index.js`, import.meta.url)), 'no cartridge yet: P2 plays on the lab only (the daily is P4)');
  assert.match(read('scripts/serve.mjs'), /path === '\/breach-lab'/);
  assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/breach-lab', "!!document\.querySelector\('#app \.br-stage\.is-ready img\.br-off'\)"\]/);
  assert.ok(!read('.vercelignore').split('\n').some(l => /breach-lab|games\/breach|assets\/breach|breach\//.test(l)), 'it ships');
  assert.match(read('CLAUDE.md'), /breach-lab\.html/); assert.match(read('CLAUDE.md'), /docs\/breach\.md/);
});

const MODULES = ['engine', 'fit', 'font', 'frames', 'lab', 'panel', 'screen', 'status', 'tones'].map(m => `${BR}${m}.js`);
test('ZERO SERVER CALLS: the lab is its own nine modules — no database, no /api, no fetch; this phone\'s storage only (the run + THE RUN LOG); sound only in tones.js', () => {
  const seen = new Set(), todo = [`${BR}lab.js`];
  while (todo.length) {
    const f = todo.pop(); if (seen.has(f)) continue; seen.add(f);
    for (const m of code(f).matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+'(\.[^']+)'/gm)) todo.push(new URL(m[1], new URL(`../${f}`, import.meta.url)).href.slice(new URL('../', import.meta.url).href.length));
  }
  assert.deepEqual([...seen].sort(), MODULES);
  const all = [...seen].map(code).join('\n');
  assert.doesNotMatch(all, /firebase|\/api\/|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|indexedDB|import\(/, 'no call out, no dynamic import');
  for (const f of MODULES.filter(f => !f.endsWith('lab.js'))) assert.doesNotMatch(code(f), /localStorage|sessionStorage/, `${f}: storage is the page's (lab.js) only`);
  assert.deepEqual([...new Set(code(`${BR}lab.js`).match(/'breach-lab-[a-z]+'/g))].sort(), ["'breach-lab-cfg'", "'breach-lab-log'", "'breach-lab-mute'", "'breach-lab-run'"], 'four keys, all the lab\'s');
  for (const f of MODULES.filter(f => !f.endsWith('tones.js'))) assert.doesNotMatch(code(f), /AudioContext|new Audio|\.play\(\)/, `${f}: no sound outside tones.js`);
  for (const f of MODULES.filter(f => !f.endsWith('lab.js'))) assert.doesNotMatch(code(f), /requestAnimationFrame|setInterval/, `${f}: ONE frame loop (lab.js)`);
  for (const f of [`${BR}lab.js`, `${BR}screen.js`]) assert.doesNotMatch(code(f), /getBoundingClientRect|clientWidth|offsetWidth|clientHeight|offsetHeight/, `${f}: no layout read (the fit reads the WINDOW at a resize)`);
  assert.doesNotMatch(code(`${BR}screen.js`), /engine|totalTaps|roundsOf|cfg\.max|\bm\.max\b/, 'THE CODE\'S LENGTH IS NEVER SHOWN: the screen knows only this round');
  assert.doesNotMatch(code(`${BR}lab.js`).match(/function paint[\s\S]*?\n}/)[0], /cfg\.max|totalTaps|roundsOf/, 'the screen\'s model carries no total');
});

test('ONE KEY LIT AT A TIME (the owner\'s half-lit keys, fixed at the cause): a new key cuts EVERY other layer at once, the newest on top; a tap acts on its press, at its own time', () => {
  const lab = code(`${BR}lab.js`);
  assert.match(lab, /function light\(k, press\) \{[\s\S]*?for \(let j = 0; j < lit\.length; j\+\+\) if \(j !== k\) cut\(j\);[\s\S]*?L\.style\.zIndex = String\(\+\+top\);/, 'every other layer cut (lit or still fading), the new one on top');
  assert.match(lab, /function cut\(k\) \{ lit\[k\]\.classList\.add\('is-cut'\); lit\[k\]\.classList\.remove\('is-on'\);/);
  assert.match(lab, /const outTimer = F\.keys\.map\(\(\) => 0\);/, 'each key its own lift timer');
  for (const ev of ['pointerdown', 'pointerup', 'pointercancel', 'lostpointercapture']) assert.match(lab, new RegExp(`stage\\.addEventListener\\('${ev}'`), ev);
  assert.doesNotMatch(lab, /stage\.addEventListener\('click'/, 'iOS sends no click to a plain area');
  assert.match(lab, /const at = timeOf\(e\)/, 'a tap is timed by the TOUCH\'s own time, never a frame\'s');
  assert.match(lab, /s = advance\(s, t\);[^\n]*\n\s*if \(k < 0 \|\| s\.phase !== 'input'\) return;/, 'the run told the TOUCH\'s time FIRST (a tap a frame after the playback ends counts); a tap during the playback (or the breath) does nothing');
  assert.match(lab, /cursor: clear \? blink : s\.phase === 'input', play: s\.phase === 'play'/, 'YOUR TURN: the bar\'s frame + the cursor light up when the playback ends');
  assert.match(code(`${BR}screen.js`), /if \(m\.play\) b\.fillStyle = DIM;/);
  assert.match(lab, /wrongKey\(k\); ended\(\);/, 'a wrong key SHOWS which key was taken');
  assert.match(lab, /s = tap\(s, k, t\); push\(\{ t: 'tap', k, at: t \}\);[\s\S]*?light\(k, true\); tones\.play\(k\);/, 'the key lights + sinks + sounds in the touch\'s own handler');
  assert.match(lab, /Promise\.all\(\[off, empty, \.\.\.lit\]\.map\(loaded\)\)/, 'PRELOADED: the master, the empty plate + all six light layers decoded before the stage answers');
  assert.match(lab, /document\.addEventListener\('visibilitychange'/); assert.match(lab, /addEventListener\('pagehide', gone\)/, 'a hidden page + a reload = a leave');
  assert.match(lab, /store\(sessionStorage, RUN_KEY, run\)/, 'ONE RETURN: the run (seed + events) kept in sessionStorage');
});

test('THE STATUS LINES: the owner\'s five groups; one line a layer, changed BETWEEN rounds only, never twice in a run; glitched letters only deep', () => {
  assert.deepEqual(GROUPS.map(g => g.from), [1, 5, 9, 13, 17]);
  assert.deepEqual(GROUPS[0].lines, ['ESTABLISHING UPLINK', 'HANDSHAKE ACCEPTED', 'DECRYPTING SIGNAL', 'BYPASSING LOCK', 'ROUTING THROUGH PROXY', 'INJECTING PAYLOAD']);
  assert.deepEqual(GROUPS[3].lines, ['SIGNAL UNKNOWN', 'THE SIGNAL IS OLDER THAN THE MACHINE', 'DO NOT LOOK AT THE EYE', 'YOU WERE EXPECTED', 'STOP']);
  assert.deepEqual(GROUPS[4].lines, ['IT SEES YOU', 'WE SEE YOU', 'KEEP GOING', 'ALMOST']);
  for (const seed of [1, 2, 99, 123456789]) {
    const L = linesFor(seed, 20);
    assert.equal(L.length, 20); assert.equal(new Set(L.map(l => l.text)).size, 20, 'no line twice in a run');
    L.forEach((l, i) => { assert.ok(GROUPS[groupOf(i + 1)].lines.includes(l.text), `layer ${i + 1} from its own group`); assert.equal(l.stuck.length > 0, i + 1 >= 13, 'corrupted letters only from LAYER 13'); });
    assert.deepEqual(linesFor(seed, 20), L, 'the same run shows the same lines');
  }
  assert.equal(linesFor(5, 40).length, 40, 'a longer code (the tuning panel) still gets a line a layer');
  const lab = code(`${BR}lab.js`);
  assert.match(lab, /line = lines\[Math\.min\(lines\.length - 1, s\.round \+ \(clear \? 1 : 0\)\)\]/, 'the line is the ROUND\'s: it changes as a round is cleared, never during the playback or the taps');
  assert.match(lab, /glitch: clear \? line\.glitch : 0/, 'letters glitch only in the breath between rounds');
  for (const g of GROUPS) for (const l of g.lines) for (const c of `> ${l}_`) assert.ok(known(c), `the dot font draws "${c}" (${l})`);
  for (const t of ['SYSTEM', 'LOCKED', 'READY', 'BREACHING', 'LAYER 0123456789', 'ACCESS DENIED GRANTED', 'LOCKED OUT', 'TAPS · POINTS', 'TOUCH FOR A NEW CODE']) for (const c of t) assert.ok(known(c), c);
  assert.deepEqual(wrap('THE SIGNAL IS OLDER THAN THE MACHINE', 20), ['THE SIGNAL IS OLDER', 'THAN THE MACHINE']);
  // THE REVIEWER's LAYER 13: every line as drawn ("> " + it + the cursor, + the warning's stutter's 2 letters) fits TWO rows on the
  // glass — the font narrows (20 → at most 26 letters a row) rather than run off it
  for (const g of GROUPS) for (const l of g.lines) {
    const drawn = `> ${l}_`, w = fitWidth(drawn, 20, 26);
    assert.ok(wrap(drawn, w).length <= 2 && wrap(drawn, w).every(r => r.length <= w), `"${drawn}" fits two rows of ${w}`);
  }
  assert.equal(fitWidth('> THE SIGNAL IS OLDER THAN THE MACHINE_', 20, 26) > 20, true);
  assert.match(code(`${BR}screen.js`), /const width = fitWidth\(line, STATUS_W, STATUS_W \+ 6\)/);
  assert.match(code(`${BR}screen.js`), /wrap\(s, width\)\.slice\(0, 2\)/, 'and a stuttered line is cut to the same two rows');
});

test('THE TONES: the six notes of the WHOLE-TONE scale (eerie, no semitone anywhere), two at least a major third apart; made in code — no sound file; the iPhone unlocked inside the touch', () => {
  assert.equal(NOTES.length, 6); assert.equal(new Set(NOTES).size, 6);
  const semis = NOTES.map(f => Math.round(12 * Math.log2(f / 261.6256)));
  assert.deepEqual([...new Set(semis.map(n => ((n % 12) + 12) % 12))].sort((a, b) => a - b), [0, 2, 4, 6, 8, 10], 'C D E F# G# A# — one of each');
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) assert.ok(Math.abs(semis[a] - semis[b]) >= 4, `keys ${a} + ${b} sound well apart (the reviewer: semitone pairs were weak as a memory aid)`);
  const t = code(`${BR}tones.js`);
  assert.match(t, /createOscillator/); assert.doesNotMatch(t, /\.mp3|\.ogg|\.wav|fetch|decodeAudioData/, 'no file');
  assert.match(t, /export function unlock\(\)[\s\S]*?ctx\.resume\(\)\.then\(\(\) => \{ awake = !document\.hidden; \}/); assert.match(code(`${BR}lab.js`), /e\.preventDefault\(\); tones\.unlock\(\);/, 'unlocked on the first touch');
  assert.match(t, /if \(!isUnlocked\(\) \|\| muted\) return;/, 'FULLY PLAYABLE MUTED: no audio (or asleep, or muted) = every call is nothing');
  assert.match(t, /comp\.connect\(master\); master\.connect\(ctx\.destination\);/, 'the ONE wire to the speakers is the master\'s');
});

test('THE FRAMES: the manifest matches the files (WebP only, ~3 MB in all); six light layers, each over its own key; the keys are the rig\'s', () => {
  const dir = new URL('../assets/breach/', import.meta.url), every = readdirSync(dir).sort(), files = every.filter(f => f !== 'CREDITS.md');
  assert.ok(every.includes('CREDITS.md') && /CC0 1\.0/.test(read('assets/breach/CREDITS.md')) && /polyhaven\.com\/a\/rusty_metal_04/.test(read('assets/breach/CREDITS.md')), 'the scans + their licence are listed beside the pictures (the site\'s credits pattern)');
  assert.deepEqual(files, ['empty.webp', 'lit-0.webp', 'lit-1.webp', 'lit-2.webp', 'lit-3.webp', 'lit-4.webp', 'lit-5.webp', 'off.webp'], 'only the final web-sized pictures (RAW ART OFF GIT: no .blend, no scan, no full-size PNG; P2: the mock-up no longer shipped)');
  const bytes = files.reduce((n, f) => n + statSync(new URL(f, dir)).size, 0);
  assert.ok(bytes <= 3.4 * 1048576, `assets/breach is ${(bytes / 1048576).toFixed(2)} MB (the line: about 3 MB)`);
  for (const f of files) { const b = readFileSync(new URL(f, dir)); assert.equal(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12), 'RIFFWEBP', `${f} is a WebP`); }
  const VIEW_W = num('VIEW_W'), VIEW_H = num('VIEW_H'), PX_U = num('PX_U'), CAM_Z = num('CAM_Z'), KX = list('KX'), KY = list('KY'), [KW, KH] = pair('KW, KH');
  assert.equal(F.w, VIEW_W * PX_U); assert.equal(F.pxu, PX_U); assert.ok(Math.abs(F.h - VIEW_H * PX_U) <= 2);
  assert.ok(PX_U * 10 >= 430 * 3, 'SHARP AT 3x: the mock-up\'s 10-unit window is 1,290 px wide — a 430 pt phone at 3x');
  assert.equal(F.off, 'assets/breach/off.webp'); assert.equal(F.lit.length, 6); assert.equal(F.keys.length, 6);
  assert.deepEqual(F.lit.map(l => l.key), ['bolt', 'alien', 'bitcoin', 'skull', 'saturn', 'pyramid'], 'row 1: bolt · alien · Bitcoin / row 2: skull · Saturn · the eye in the pyramid');
  const inside = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
  const master = { x: 0, y: 0, w: F.w, h: F.h }, k = CAM_Z / (CAM_Z - 0.98);
  F.lit.forEach((l, i) => {
    assert.equal(l.src, `assets/breach/lit-${i}.webp`); assert.ok(inside(l, master), `lit ${i} inside the master`);
    const key = F.keys[i]; assert.ok(inside(key, l), `key ${i}'s light layer covers its whole key (and its spill beyond it)`);
    // the tap area = the collar's outer edge as the camera sees it
    const x = (KX[i % 3] * k / VIEW_W + 0.5) * F.w, y = (0.5 - KY[Math.floor(i / 3)] * k / VIEW_H) * F.h;
    assert.ok(Math.abs(key.x + key.w / 2 - x) <= 1.5 && Math.abs(key.y + key.h / 2 - y) <= 1.5, `key ${i} centred on the rig's key`);
    assert.ok(Math.abs(key.w - 2 * KW * k / VIEW_W * F.w) <= 2 && Math.abs(key.h - 2 * KH * k / VIEW_H * F.h) <= 2, `key ${i}: the collar's size`);
  });
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) { const A = F.keys[a], B = F.keys[b]; assert.ok(A.x + A.w <= B.x || B.x + B.w <= A.x || A.y + A.h <= B.y || B.y + B.h <= A.y, `keys ${a} + ${b} never share a pixel: a tap is ONE key`); }
  assert.ok(inside(F.empty, master)); assert.ok(!('mock' in F), 'P2: the flip to the mock-up is gone (the owner approved the picture)');
  assert.match(F.v, /^[0-9a-f]{10}$/); assert.match(read(`${BR}frames.js`), /GENERATED by scripts\/breach-render\/br_pack\.py/);
});

test('THE FIT: the machine fills the width at 390 / 402 / 430, is never cropped at 375 × 667, the master covers every phone; desktop comes free', () => {
  const MACH = { x0: -4.72, x1: 4.72, y0: -9.95, y1: 8.62, top: 8.38 };      // the body's outline + its plugs on top (y1); `top` = the body's own top edge — world units
  const at = (vw, vh) => {
    const f = fitOf(vw, vh, F), u = f.k * F.pxu, cx = f.left + f.w / 2, cy = f.top + f.h / 2;
    return { f, u, l: cx + MACH.x0 * u, r: cx + MACH.x1 * u, t: cy - MACH.y1 * u, b: cy - MACH.y0 * u, body: cy - MACH.top * u, keys: cy + 9.03 * u };
  };
  for (const [vw, vh] of [[390, 844], [402, 874], [430, 932]]) {
    const m = at(vw, vh);
    assert.ok(m.l >= 0 && m.r <= vw && m.t >= 0 && m.b <= vh, `${vw} × ${vh}: the machine is whole`);
    assert.ok((m.r - m.l) / vw >= 0.94, `${vw} × ${vh}: the machine fills the width (${((m.r - m.l) / vw * 100).toFixed(1)} %)`);
    assert.ok(m.f.left <= 0 && m.f.top <= 0.5 && m.f.left + m.f.w >= vw && m.f.top + m.f.h >= vh - 0.5, `${vw} × ${vh}: the master covers the screen (no black band)`);
    assert.ok(m.body >= vh * 0.10 && vh - m.keys >= vh * 0.05, `${vw} × ${vh}: the top 10 % holds no part of the body, the bottom 5 % no part of a key`);
    assert.ok(m.f.k * 3 <= 1.0001, `${vw} × ${vh}: at 3x the master is never stretched`);
  }
  const s = at(375, 667);
  assert.ok(s.l >= 0 && s.r <= 375 && s.t >= 0 && s.b <= 667, '375 × 667: never cropped');
  assert.ok(s.f.left <= 0 && s.f.left + s.f.w >= 375 && s.f.top <= 0.5 && s.f.top + s.f.h >= 666.5, '375 × 667: the room left + right is rendered (no black band)');
  assert.ok(667 - s.keys >= 6 + 30, '375 × 667: the flip button (30 px, 6 px up) sits under the keys');
  const d = at(1440, 900); assert.ok(d.l >= 0 && d.r <= 1440 && d.t >= 0 && d.b <= 900, '1440 × 900: the machine is whole (the master fades into the dark beside it)');
  // a tap on each key's middle is that key, at every size; the gap between two keys is no key
  for (const [vw, vh] of [[375, 667], [390, 844], [402, 874], [430, 932], [1440, 900]]) {
    const f = fitOf(vw, vh, F);
    F.keys.forEach((b, i) => assert.equal(keyAt(f.left + (b.x + b.w / 2) * f.k, f.top + (b.y + b.h / 2) * f.k, f, F), i));
    assert.equal(keyAt(f.left + (F.keys[0].x + F.keys[0].w + (F.keys[1].x - F.keys[0].x - F.keys[0].w) / 2) * f.k, f.top + (F.keys[0].y + 10) * f.k, f, F), -1);
    assert.ok(F.keys.every(b => b.w * f.k >= 44 && b.h * f.k >= 44), `${vw} × ${vh}: every key is a 44 pt target and more`);
  }
});

test('THE SHEET: NIGHT ONLY, opacity + transform only, NO PILLS, 44 px targets, 16 px inputs, reduced motion; a cut key has NO fade', () => {
  const css = read('css/breach-lab.css'), bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of bare.matchAll(/border-radius:\s*([^;]+);/g)) assert.ok(/^[0-4]px( [0-4]px)*( 0)*$/.test(m[1].trim()), `a square corner, never a pill: ${m[1]}`);
  for (const m of bare.matchAll(/transition:\s*([^;]+);/g)) assert.ok(/^(opacity\b|none)/.test(m[1].trim()), `opacity only: ${m[1]}`);
  for (const m of bare.matchAll(/@keyframes [\w-]+ \{([^@]*?\})\s*\}/g)) for (const p of m[1].matchAll(/\{([^}]*)\}/g)) assert.match(p[1].trim(), /^(opacity: [\d.]+;\s*)+$/, `a keyframe moves opacity only: ${p[1]}`);
  assert.doesNotMatch(bare, /filter:|box-shadow/, 'no filter, no shadow');
  assert.match(bare, /\.br-lit\.is-on \{ opacity: 1; transition-duration: 0s; \}/, 'a key lights AT ONCE (a tap never waits on a fade)');
  assert.match(bare, /\.br-lit\.is-cut \{ transition: none; \}/, 'a key another key takes over from goes out with NO fade (never a dark copy over a lit key)');
  assert.match(bare, /\.br-tune \{[^}]*height: 30px;/); assert.match(bare, /\.br-tune::after \{ content: ''; position: absolute; inset: -7px -4px; \}/, 'it looks 30 px tall, its tap area is 44');
  assert.match(bare, /\.br-p-btn \{[^}]*min-height: 44px;/); assert.match(bare, /\.br-p-num \{[^}]*font-size: 16px;/, 'inputs ≥ 16 px (no zoom on iOS)');
  assert.match(bare, /@media \(prefers-reduced-motion: reduce\)/); assert.match(bare, /@media \(hover: hover\) \{ \.br-tune:hover/, ':hover only where a pointer hovers');
  assert.doesNotMatch(bare, /data-look|prefers-color-scheme/, 'NIGHT ONLY: it ignores THE GAME LOOK');
  assert.match(bare, /\.br-lit \{[^}]*will-change: opacity;/, 'each light layer on its own layer: the first tap paints nothing new');
});

test('P2\'s PICTURE FIXES, as the rig\'s numbers: the dark keys 20–25 % up (all six by ONE factor), the white key\'s fall-off, the signs worn in, the rust warm under the magenta lamp', () => {
  const scene = read('scripts/breach-render/br_scene.py');
  const up = Number(scene.match(/^DARK_UP = ([\d.]+)/m)[1]); assert.ok(up >= 1.2 && up <= 1.25, `DARK_UP ${up}`);
  assert.match(scene, /^DIM = +\[v \* DARK_UP for v in \(/m, 'every dark lamp by the same factor: they stay level');
  assert.match(scene, /DARK_UP \* \(\.008 \+ \.020 \* v\)/, 'and the dark glass behind them');
  assert.match(scene, /^EDGE = \{3: /m, 'the lit WHITE key: its own deeper edge (its depth is in its fall-off)');
  assert.match(scene, /mapimg\(nt, 'etch-lip\.png'\)/); assert.match(scene, /mapimg\(nt, 'etch-dirt\.png'\)/);
  assert.match(read('scripts/breach-render/br_maps.py'), /save\('etch-lip\.png'/, 'the signs WORN IN: a rubbed lip + dirt in the groove, drawn by the maps');
  assert.match(scene, /wl\.light_linking\.receiver_collection = SPILL_TO/, 'a warm breath from the low right, on the metal only');
});

test('THE OWNER\'S FIX, as the rig\'s numbers: an etched sign beside the monitor is drawn inside its strip, clear of the monitor block AND the body\'s edge', () => {
  const HW = pair('HW, HH')[0], BODY_X = num('BODY_X'), X = num('STRIP_X'), R = num('STRIP_R');
  assert.ok(Math.abs(X - (HW + BODY_X) / 2) < 0.005, 'the strip\'s middle is the middle between the monitor block and the body\'s edge');
  assert.ok(X - R - HW >= 0.15 && BODY_X - (X + R) >= 0.15, 'a clear margin both sides (the body\'s + the block\'s rounded edges are 0.09 each)');
  const maps = read('scripts/breach-render/br_maps.py');
  assert.match(maps, /assert x0 >= lo - 1e-6 and x1 <= hi \+ 1e-6/, 'br_maps.py REFUSES to finish if a sign leaves its strip');
  assert.equal((maps.match(/^\s*sign\('/gm) || []).length, 6, 'all six side signs go through the check: triangle · sun · chevrons / ring · hourglass · eye');
  const fit = pair('SYM_FIT'), GLASS_IN = num('GLASS_IN'), [KW, KH] = pair('KW, KH');
  assert.ok(KW - GLASS_IN - fit[0] >= 0.2 && KH - GLASS_IN - fit[1] >= 0.2, 'EVERY SYMBOL SITS CLEAR INSIDE ITS KEY: dark space all round, inside the glass');
});

test('THE PER-GAME BUDGET (game-budget.json → breach): the would-be cartridge\'s graph, the pictures on the wire, and DECODED (what bites on a phone)', () => {
  const budget = JSON.parse(read('tests/integration/game-budget.json')).games.breach;
  assert.ok(budget && budget.modules > 0 && budget.kb > 0 && budget.assetsKb > 0 && budget.decodedMb > 0, 'the breach lines: modules · kb · assetsKb · decodedMb');
  const cart = ['engine', 'status', 'screen', 'font', 'tones', 'fit', 'frames'].map(m => `${BR}${m}.js`);       // (lab.js + panel.js are the lab's, never the game's)
  const kb = cart.reduce((n, f) => n + statSync(new URL(`../${f}`, import.meta.url)).size, 0) / 1024;
  assert.ok(cart.length <= budget.modules && kb <= budget.kb, `the would-be cartridge: ${cart.length} modules / ${kb.toFixed(1)} KB (the line: ${budget.modules} / ${budget.kb})`);
  const dir = new URL('../assets/breach/', import.meta.url), wire = readdirSync(dir).filter(f => f.endsWith('.webp')).reduce((n, f) => n + statSync(new URL(f, dir)).size, 0) / 1024;
  assert.ok(wire <= budget.assetsKb, `assets/breach: ${wire.toFixed(0)} KB (the line: ${budget.assetsKb})`);
  const px = F.w * F.h + F.empty.w * F.empty.h + F.lit.reduce((n, l) => n + l.w * l.h, 0), mb = px * 4 / 1048576;
  assert.ok(mb <= budget.decodedMb, `decoded: ${mb.toFixed(1)} MB (the line: ${budget.decodedMb}) — every frame is held decoded for the whole run`);
});

test('THE PUBLIC REPO RULE + RAW ART OFF GIT: no coordinates, no place of the win anywhere in BREACH\'s files; the rig reads its raw art outside the repo', () => {
  const files = ['docs/breach.md', 'docs/games/passes/breach-p1.md', ...(existsSync(new URL('../docs/games/passes/breach-p2.md', import.meta.url)) ? ['docs/games/passes/breach-p2.md'] : []), 'scripts/breach-sim.mjs', 'tests/breach-engine.test.mjs', 'breach-lab.html', 'css/breach-lab.css', ...readdirSync(new URL(`../${BR}`, import.meta.url)).map(f => BR + f),
    ...readdirSync(new URL('../scripts/breach-render/', import.meta.url)).filter(f => /\.(py|sh|md)$/.test(f)).map(f => 'scripts/breach-render/' + f)];
  for (const f of files) {
    const s = read(f);
    assert.doesNotMatch(s, /\d{1,3}\s?°\s?\d{1,2}\s?['′’]/, `${f}: no coordinates`);
    assert.doesNotMatch(s, /\b\d{1,3}\.\d{4,}\s*,\s*-?\d{1,3}\.\d{4,}\b/, `${f}: no decimal coordinate pair`);
  }
  assert.match(rig, /_src = os\.environ\.get\('NS_ART_SRC'\) or r'C:\\Users\\benja\\Downloads\\NEON\\art-src'/, 'the scans, the maps, the .blend + the full-size frames live beside the other raw art');
  assert.ok(!readdirSync(new URL('../scripts/breach-render/', import.meta.url)).some(f => /\.(png|jpe?g|webp|blend|exr|npz|npy|ttf|zip)$/i.test(f)), 'scripts only in the rig\'s folder');
});
