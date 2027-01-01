// BREACH P1 + P2 — THE LAB read as source (breach-lab.html · css/breach-lab.css · js/games/breach/*.js — docs/breach.md "THE LAB"):
// unlisted, linked from nowhere, ZERO server calls; ONE KEY LIT AT A TIME (the owner's half-lit keys); the screen, the status lines, the
// tones; the frames + their manifest; THE FIT at the four phones + desktop; NIGHT ONLY, NO PILLS, opacity + transform only; THE OWNER'S
// FIX (the etched signs on their strips) + P2's picture fixes as the rig's own numbers; THE PUBLIC REPO RULE (what a win shows is never
// written here). The engine: tests/breach-engine.test.mjs. The browser half: tests/integration/breach-lab.mjs + THE PAGES LOAD.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { FRAMES as F } from '../js/games/breach/frames.js';
import { fitOf, keyAt, underKeys } from '../js/games/breach/fit.js';
import { GROUPS, linesFor, groupOf, wrap, fitWidth, typing, typedAt, TYPE } from '../js/games/breach/status.js';
import { CONFIG } from '../js/games/breach/engine.js';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { known, SYM } from '../js/games/breach/font.js';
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

const MODULES = [...['days', 'engine', 'files', 'fit', 'font', 'frames', 'lab', 'panel', 'plasma', 'room', 'screen', 'sfx', 'sfx-set', 'status', 'tones', 'win'].map(m => `${BR}${m}.js`), 'js/core/week.js', 'js/core/alt-pairs.js'].sort();
test('ZERO SERVER CALLS: the lab is its own seventeen modules (P3b: + room.js · P3c: + plasma.js) + the site\'s day line (core/week.js · P4b: + core/alt-pairs.js — THE NEXT BREACH) — no database, no /api; the only fetch = its OWN sound files (sfx.js); this phone\'s storage only; sound only in tones.js + sfx.js', async () => {
  const seen = new Set(), todo = [`${BR}lab.js`];
  while (todo.length) {
    const f = todo.pop(); if (seen.has(f)) continue; seen.add(f);
    for (const m of code(f).matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+'(\.[^']+)'/gm)) todo.push(new URL(m[1], new URL(`../${f}`, import.meta.url)).href.slice(new URL('../', import.meta.url).href.length));
  }
  assert.deepEqual([...seen].sort(), MODULES);
  const all = [...seen].map(code).join('\n');
  assert.doesNotMatch(all, /firebase|\/api\/|XMLHttpRequest|sendBeacon|WebSocket|indexedDB|import\(/, 'no call out, no dynamic import');
  for (const f of MODULES.filter(f => !f.endsWith('sfx.js'))) assert.doesNotMatch(code(f), /fetch\(/, `${f}: no fetch (the sound set's own files are sfx.js's)`);
  assert.match(code(`${BR}sfx.js`), /fetch\(`\$\{f\.src\}\?v=\$\{SET\.v\}`\)/, 'sfx.js fetches ONLY the set\'s own addresses');
  assert.ok(Object.entries((await import('../js/games/breach/sfx-set.js')).SET).filter(([k]) => k !== 'v').every(([, f]) => /^assets\/breach\/sound\/[a-z-]+\.mp3$/.test(f.src)), 'every address is a static file of its own');
  for (const f of MODULES.filter(f => !f.endsWith('lab.js'))) assert.doesNotMatch(code(f), /localStorage|sessionStorage/, `${f}: storage is the page's (lab.js) only`);
  assert.deepEqual([...new Set(code(`${BR}lab.js`).match(/'breach-lab-[a-z]+'/g))].sort(), ["'breach-lab-cfg'", "'breach-lab-done'", "'breach-lab-file'", "'breach-lab-log'", "'breach-lab-mute'", "'breach-lab-run'"], 'six keys, all the lab\'s (+ P3: the saved result, the next FILE)');
  for (const f of MODULES.filter(f => !/(tones|sfx)\.js$/.test(f))) assert.doesNotMatch(code(f), /AudioContext|new Audio|\.play\(\)/, `${f}: no sound outside tones.js + sfx.js`);
  for (const f of MODULES.filter(f => !f.endsWith('lab.js'))) assert.doesNotMatch(code(f), /requestAnimationFrame|setInterval/, `${f}: ONE frame loop (lab.js)`);
  for (const f of [`${BR}lab.js`, `${BR}screen.js`, `${BR}win.js`]) assert.doesNotMatch(code(f), /getBoundingClientRect|clientWidth|offsetWidth|clientHeight|offsetHeight/, `${f}: no layout read (the fit reads the WINDOW at a resize)`);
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
  assert.match(lab, /let t = Math\.max\(s\.t, at\);\n\s*if \(k < 0 \|\| judgedAt\(s, t\) < 0\) \{ set\(advance\(s, t\), now\); return; \}/,'the run told the TOUCH\'s time FIRST (a tap a frame after the playback ends counts); a tap in the line / the playback / the breath does nothing — THE GRACE (the engine\'s judgedAt) aside');
  assert.match(lab, /stutter: warn \? [^\n]*cursor, play: s\.phase === 'play' \}/, 'YOUR TURN: the bar\'s frame + the cursor light up when the playback ends');
  assert.match(code(`${BR}screen.js`), /if \(m\.play \|\| m\.typing\) b\.fillStyle = DIM;/);
  assert.match(lab, /if \(next\.end === 'wrong'\) \{ wrongKey\(k\);/, 'a wrong key SHOWS which key was taken');
  // (THE FABLE REVIEW: THE JUDGE's FLOOR on the phone sits between the tap and its log line — tests/breach-review.test.mjs proves it)
  assert.match(lab, /let next = tap\(s, k, t\);\n[\s\S]{0,900}?\n\s*push\(\{ t: 'tap', k, at: t \}\);[\s\S]*?light\(k, true\); tones\.play\(k\);/,'the key lights + sinks + sounds in the touch\'s own handler');
  assert.match(lab, /all\('pictures', \[off, empty, \.\.\.lit, \.\.\.room\.images\]\)\.then\(\(\) => all\('sinks', sink\.map\(b => b\.firstChild\)\)\)/, 'PRELOADED: the master, the empty plate, all six light layers + (P3b) every picture of the room decoded before the stage answers');
  assert.match(lab, /document\.addEventListener\('visibilitychange'/); assert.match(lab, /addEventListener\('pagehide', gone\)/, 'a hidden page + a reload = a leave');
  assert.match(lab, /store\(SESSION, RUN_KEY, run\)/, 'ONE RETURN: the run (seed + events) kept in sessionStorage');
});

test('THE STATUS LINES: the owner\'s five groups on 15 layers (1–3 · 4–6 · 7–9 · 10–12 · 13–15); one line a layer, TYPED between rounds only, never twice in a run; glitched letters only deep', () => {
  assert.deepEqual(GROUPS.map(g => g.from), [1, 4, 7, 10, 13]);
  assert.deepEqual(GROUPS[0].lines, ['ESTABLISHING UPLINK', 'HANDSHAKE ACCEPTED', 'DECRYPTING SIGNAL', 'BYPASSING LOCK', 'ROUTING THROUGH PROXY', 'INJECTING PAYLOAD']);
  assert.deepEqual(GROUPS[3].lines, ['SIGNAL UNKNOWN', 'THE SIGNAL IS OLDER THAN THE MACHINE', 'DO NOT LOOK AT THE EYE', 'YOU WERE EXPECTED', 'STOP']);
  assert.deepEqual(GROUPS[4].lines, ['IT SEES YOU', 'WE SEE YOU', 'KEEP GOING', 'ALMOST']);
  for (const seed of [1, 2, 99, 123456789]) {
    const L = linesFor(seed, 15);
    assert.equal(L.length, 15); assert.equal(new Set(L.map(l => l.text)).size, 15, 'no line twice in a run');
    L.forEach((l, i) => { assert.ok(GROUPS[groupOf(i + 1)].lines.includes(l.text), `layer ${i + 1} from its own group`); assert.equal(l.stuck.length > 0, i + 1 >= 10, 'corrupted letters only from LAYER 10'); });
    assert.deepEqual(linesFor(seed, 15), L, 'the same run shows the same lines');
  }
  assert.equal(linesFor(5, 40).length, 40, 'a longer code (the tuning panel) still gets a line a layer');
  const lab = code(`${BR}lab.js`);
  // THE TYPING (the owner's order): the line types in the LINE phase only — right-aligned in time so it ends `tailMs` before the beat (the
  // "verified", then the playback); a short line waits behind the cursor, a long one types faster to fit; nothing types in play or input
  for (const g of GROUPS) for (const l of g.lines) {
    const ty = typing(l, CONFIG.lineMs);
    assert.equal(ty.at.length, l.length); assert.ok(ty.at[0] >= 0 && ty.end <= CONFIG.lineMs - TYPE.tailMs, `"${l}" types inside the line`);
    assert.ok(ty.verify + 90 + 160 <= CONFIG.lineMs + CONFIG.leadMs, '"verified" sounds out before the first key');
    assert.equal(typedAt(ty, ty.end), l.length); assert.equal(typedAt(ty, -1), 0);
  }
  assert.ok(typing('STOP', CONFIG.lineMs).at[0] > 900, 'a short line waits behind the cursor (right-aligned)');
  assert.match(lab, /if \(typing0\) \{[\s\S]*?text = line\.text\.slice\(0, n\);/, 'the screen shows the letters typed so far — in the LINE phase only');
  assert.match(lab, /if \(line\.glitch && n < line\.text\.length\) \{ glitch = line\.glitch;/, 'letters glitch only while a deep line types');
  assert.match(lab, /if \(s\.phase === 'line' && \(was\.phase !== 'line'[\s\S]*?tones\.k1\(ln\.text, ty\.at\.map\(v => v \+ s\.at - now\), ty\.verify \+ s\.at - now\);/, 'K1 is scheduled with the line itself (its blips, its "verified") — never in the playback or the taps');
  for (const g of GROUPS) for (const l of g.lines) for (const c of `> ${l}_`) assert.ok(known(c), `the dot font draws "${c}" (${l})`);
  for (const t of ['SYSTEM', 'LOCKED', 'READY', 'BREACHING', 'LAYER 0123456789', 'ACCESS DENIED GRANTED', 'LOCKED OUT', '· POINTS', 'NEXT BREACH 2D 04:12:33', 'FILE 1 / 6', 'COPIED', '00°00\'00"N 000°00\'00"W', ...SYM]) for (const c of t) assert.ok(known(c), c);
  // THE END SCREEN: LAYER + POINTS only — TAPS never reach the player's screen (taps + points together give the code's length away)
  const scr = code(`${BR}screen.js`);
  assert.match(scr, /`LAYER \$\{String\(m\.layer\)\.padStart\(2, '0'\)\} · \$\{m\.points\} POINTS`/);
  assert.doesNotMatch(scr, /TAPS|m\.taps/, 'no TAPS on the screen');
  assert.doesNotMatch(code(`${BR}lab.js`).match(/function paint[\s\S]*?\n}/)[0], /\btaps\b/, 'the screen\'s model carries no taps');
  assert.deepEqual(wrap('THE SIGNAL IS OLDER THAN THE MACHINE', 20), ['THE SIGNAL IS OLDER', 'THAN THE MACHINE']);
  // THE REVIEWER's LAYER 13: every line as drawn ("> " + it + the cursor, + the warning's stutter's 2 letters) fits TWO rows on the
  // glass — the font narrows (20 → at most 26 letters a row) rather than run off it
  for (const g of GROUPS) for (const l of g.lines) {
    const drawn = `> ${l}_`, w = fitWidth(drawn, 20, 26);
    assert.ok(wrap(drawn, w).length <= 2 && wrap(drawn, w).every(r => r.length <= w), `"${drawn}" fits two rows of ${w}`);
  }
  assert.equal(fitWidth('> THE SIGNAL IS OLDER THAN THE MACHINE_', 20, 26) > 20, true);
  assert.match(code(`${BR}screen.js`), /const width = fitWidth\(whole, STATUS_W, STATUS_W \+ 6\)/, 'the font of the WHOLE line, while it types too (the letters never change size)');
  assert.match(code(`${BR}screen.js`), /wrap\(s, width\)\.slice\(0, 2\)/, 'and a stuttered line is cut to the same two rows');
});

test('THE TONES: OPTION B (the owner\'s pick) — A HUNGARIAN MINOR, the spec\'s six notes on the keys, every two >= 2 semitones apart; the dark synth\'s patch; made in code — no sound file; the iPhone unlocked inside the touch', () => {
  // keys in order: bolt · alien · Bitcoin / skull · Saturn · pyramid  -> the spec's: bolt 523.25 · alien 311.13 · bitcoin 415.30 · skull 220 · saturn 349.23 · eye 261.63
  assert.deepEqual([...NOTES], [523.25, 311.13, 415.30, 220.00, 349.23, 261.63]);
  const semis = NOTES.map(f => Math.round(12 * Math.log2(f / 220))).sort((a, b) => a - b);
  assert.deepEqual(semis, [0, 3, 6, 8, 11, 15], 'A · C · D# · F · G# · C — A Hungarian minor');
  for (let i = 1; i < 6; i++) assert.ok(semis[i] - semis[i - 1] >= 2, 'every two keys at least a whole tone apart');
  const t = code(`${BR}tones.js`);
  assert.match(t, /const DETUNE = \[-6, 0, 6\];/); assert.match(t, /sub\.type = 'sine'; sub\.frequency\.value = f \/ 2; sg\.gain\.value = subGain\(f\);/, 'three saws -6 / 0 / +6 cents + a sine an octave down (0.6; 0.38 where it lands at 120–200 Hz: the phone line)');
  assert.match(t, /lp\.frequency\.setValueAtTime\(2600 \+ 1\.5 \* f, t\); lp\.frequency\.setTargetAtTime\(Math\.max\(300, 1\.5 \* f\), t, 0\.09\);/, 'the low-pass closes from 2600 + 1.5 f to max(300, 1.5 f), 90 ms');
  assert.match(t, /env\.gain\.linearRampToValueAtTime\(1, t \+ 0\.006\); env\.gain\.setTargetAtTime\(0, t \+ 0\.006, 0\.16\);/, 'a 6 ms attack, a 160 ms decay — no hold, no ring');
  assert.match(t, /Math\.tanh\(1\.5 \* 4 \* x\)/, 'gentle tanh saturation (drive 1.5)');
  assert.match(t, /Math\.round\(ctx\.sampleRate \* 0\.6\)[\s\S]*?Math\.exp\(-i \/ ctx\.sampleRate \/ 0\.13\)/, 'THE ECHO: 0.6 s, a 0.13 s decay');
  assert.match(t, /\[660, 990\]\.forEach/, 'K1\'s "verified": two notes up'); assert.match(t, /o\.frequency\.value = high \? 2200 : 1200;/, 'K1\'s blips');
  assert.match(t, /createOscillator/); assert.doesNotMatch(t, /\.mp3|\.ogg|\.wav|fetch|decodeAudioData/, 'no file');
  assert.match(t, /export function unlock\(\)[\s\S]*?ctx\.resume\(\)\.then\(\(\) => \{ awake = !document\.hidden;/); assert.match(code(`${BR}lab.js`), /e\.preventDefault\(\); tones\.unlock\(\);/, 'unlocked on the first touch');
  assert.match(t, /if \(!isUnlocked\(\) \|\| muted\) return;/, 'FULLY PLAYABLE MUTED: no audio (or asleep, or muted) = every call is nothing');
  assert.match(t, /comp\.connect\(master\); master\.connect\(ctx\.destination\);/, 'the ONE wire to the speakers is the master\'s');
});

test('THE FRAMES: the manifest matches the files (WebP only, ~3 MB in all); six light layers, each over its own key; the keys are the rig\'s', () => {
  const dir = new URL('../assets/breach/', import.meta.url), every = readdirSync(dir).sort(), files = every.filter(f => f !== 'CREDITS.md' && f !== 'sound' && f !== 'standin.webp' && f !== 'intro.mp4');   // (P4a: the photos are gone — the lab's stand-in file has its own line below · P4b: THE INTRO's clip — its own line in THE PER-GAME BUDGET)
  assert.ok(every.includes('CREDITS.md') && /CC0 1\.0/.test(read('assets/breach/CREDITS.md')) && /polyhaven\.com\/a\/rusty_metal_04/.test(read('assets/breach/CREDITS.md')), 'the scans + their licence are listed beside the pictures (the site\'s credits pattern)');
  const ROOM = ['cable-bottom.webp', 'cable-left.webp', 'cable-right.webp', 'cable-top.webp', 'dim.webp', 'eye-1.webp', 'eye-2.webp', 'eye-3.webp', 'eye-4.webp', 'eye-5.webp', 'eye-glow.webp', 'sign-band.webp', 'sign-chevrons.webp', 'sign-eye.webp', 'sign-hourglass.webp', 'sign-ring.webp', 'sign-sun.webp', 'sign-triangle.webp'];
  assert.deepEqual(files, [...ROOM, 'empty.webp', 'lit-0.webp', 'lit-1.webp', 'lit-2.webp', 'lit-3.webp', 'lit-4.webp', 'lit-5.webp', 'off.webp'].sort(), 'only the final web-sized pictures (RAW ART OFF GIT: no .blend, no scan, no full-size PNG; P2: the mock-up no longer shipped; P3b: + THE ROOM\'s light layers)');
  const bytes = files.reduce((n, f) => n + statSync(new URL(f, dir)).size, 0);
  assert.ok(bytes <= 3.4 * 1048576, `assets/breach is ${(bytes / 1048576).toFixed(2)} MB (the line: about 3 MB — the room's layers fit inside it)`);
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

test('THE FIT: the machine fills the width at 390 / 402 / 430, never cropped at 375 × 667, the master covers every phone; desktop comes free — P3c THE FRAMING: THE CARVED EYE whole (closed + open, a little air above it) in Safari WITH its bars + full screen + the home-screen app', () => {
  const MACH = { x0: -4.72, x1: 4.72, y0: -9.95, y1: 8.62, top: 8.38 };      // the body's outline + its plugs on top (y1); `top` = the body's own top edge — world units
  // THE CARVED EYE (master px — measured from the rendered frames: eye-1 … 5 change the picture from row 33 (the open lids) to 400;
  // eye-glow's faint amber from row 5): what must be whole on every phone, with air above it
  const EYE = { top: 33, bottom: 400 }, half = F.h / F.pxu / 2;
  assert.ok(F.room.eye.every(e => e.y === 0 && e.y + e.h >= EYE.bottom), 'the eye\'s box starts at the master\'s top');
  assert.ok(Math.abs(F.box.cy + F.box.h / 2 - half) < 0.01, 'THE BOX starts at the master\'s TOP: the eye + its air are inside it');
  assert.ok(F.box.cy - F.box.h / 2 <= MACH.y0 - 0.1, 'and ends under the machine\'s foot');
  const at = (vw, vh, inset) => {
    const f = fitOf(vw, vh, F, inset), u = f.k * F.pxu, cx = f.left + f.w / 2, cy = f.top + f.h / 2;
    return { f, u, l: cx + MACH.x0 * u, r: cx + MACH.x1 * u, t: cy - MACH.y1 * u, b: cy - MACH.y0 * u, body: cy - MACH.top * u, keys: cy + 9.03 * u, eye: f.top + EYE.top * f.k, eyeB: f.top + EYE.bottom * f.k };
  };
  const FULL = [[375, 667], [390, 844], [402, 874], [430, 932]], SAFARI = [[375, 548], [390, 650], [402, 690], [430, 746]];
  const APP = [[390, 844, 47, 34], [402, 874, 62, 34], [430, 932, 59, 34]];      // the home-screen app: the status bar + the home bar over the page
  for (const [vw, vh, t = 0, b = 0] of [...FULL, ...SAFARI, ...APP]) {
    const m = at(vw, vh, { top: t, bottom: b }), name = `${vw} × ${vh}${t ? ` (the app: ${t} / ${b} px under the bars)` : ''}`;
    assert.ok(m.l >= 0 && m.r <= vw && m.t >= t && m.b <= vh - b, `${name}: the machine is whole`);
    assert.ok(m.eye - t >= 6 && m.eyeB <= m.b, `${name}: THE CARVED EYE is whole, ${(m.eye - t).toFixed(1)} px of wall above its open lids`);
    assert.ok(m.f.top <= t + 0.5, `${name}: the wall over the eye reaches the visible top (no black band over it)`);
    assert.ok(F.keys.every(k => k.w * m.f.k >= 70 && k.h * m.f.k >= 100), `${name}: the keys stay big (${(F.keys[0].w * m.f.k).toFixed(0)} × ${(F.keys[0].h * m.f.k).toFixed(0)} px)`);
    assert.ok(m.f.left <= 0 && m.f.left + m.f.w >= vw, `${name}: the master covers the width`);
    assert.ok(m.f.k * 3 <= 1.0001, `${name}: at 3x the master is never stretched`);
  }
  for (const [vw, vh] of FULL.slice(1)) {
    const m = at(vw, vh);
    assert.ok((m.r - m.l) / vw >= 0.94, `${vw} × ${vh}: the machine fills the width (${((m.r - m.l) / vw * 100).toFixed(1)} %)`);
    assert.ok(m.f.top <= 0.5 && m.f.top + m.f.h >= vh - 0.5, `${vw} × ${vh}: the master covers the screen (no black band)`);
    assert.ok(m.body >= vh * 0.10 && vh - m.keys >= vh * 0.05, `${vw} × ${vh}: the top 10 % holds no part of the body (TUNE + NEW CODE sit there), the bottom 5 % no part of a key`);
  }
  for (const [vw, vh] of SAFARI) {
    const m = at(vw, vh), was = Math.min(vw / 9.93, vh / 19.2) / F.pxu;      // (P3b's box — 19.2 units from under the eye: the eye was cut by Safari's bars)
    assert.ok(m.f.k / was >= 0.9, `${vw} × ${vh}: the machine scaled down only slightly to show the eye (${(m.f.k / was * 100).toFixed(0)} % of P3b's size)`);
    assert.ok(m.f.top + m.f.h >= vh - 0.5, `${vw} × ${vh}: no black band under the machine`);
  }
  // NO BUTTON BAND (P3c): nothing is reserved; P4's hook = the dark area below the keys, read from the same fit
  for (const [vw, vh] of [...FULL, ...SAFARI]) {
    const f = fitOf(vw, vh, F), d = underKeys(f, F, vh);
    assert.ok(d.top >= f.top + Math.max(...F.keys.map(k => k.y + k.h)) * f.k && d.bottom === vh && d.h >= 12, `${vw} × ${vh}: under the keys ${d.h.toFixed(0)} px for P4's buttons`);
  }
  const d = at(1440, 900); assert.ok(d.l >= 0 && d.r <= 1440 && d.t >= 0 && d.b <= 900 && d.eye >= 6, '1440 × 900: the machine + the eye are whole (the master fades into the dark beside it)');
  // a tap on each key's middle is that key, at every size; the gap between two keys is no key
  for (const [vw, vh] of [...FULL, ...SAFARI, [1440, 900]]) {
    const f = fitOf(vw, vh, F);
    F.keys.forEach((b, i) => assert.equal(keyAt(f.left + (b.x + b.w / 2) * f.k, f.top + (b.y + b.h / 2) * f.k, f, F), i));
    assert.equal(keyAt(f.left + (F.keys[0].x + F.keys[0].w + (F.keys[1].x - F.keys[0].x - F.keys[0].w) / 2) * f.k, f.top + (F.keys[0].y + 10) * f.k, f, F), -1);
    assert.ok(F.keys.every(b => b.w * f.k >= 44 && b.h * f.k >= 44), `${vw} × ${vh}: every key is a 44 pt target and more`);
  }
  // the page reads the safe area at a resize (a computed style — never a layout read) and fits inside it; THE SLOT is gone
  const lab = code(`${BR}lab.js`);
  assert.match(lab, /const cs = getComputedStyle\(probe\);\s*\n\s*inset = \{ top: parseFloat\(cs\.paddingTop\) \|\| 0, bottom: parseFloat\(cs\.paddingBottom\) \|\| 0 \};\s*\n\s*fit = fitOf\(vw, vh, F, inset\);/);
  assert.doesNotMatch(lab + read('css/breach-lab.css'), /br-slot|SLOT_PX|THE DAILY BUTTONS'/, 'NO BUTTON BAND: the dashed placeholder is gone everywhere');
  assert.match(read('css/breach-lab.css'), /\.br-inset \{[^}]*padding: env\(safe-area-inset-top, 0px\) 0 env\(safe-area-inset-bottom, 0px\) 0; \}/);
});

test('THE SHEET: NIGHT ONLY, opacity + transform only, NO PILLS, 44 px targets, 16 px inputs, reduced motion; a cut key has NO fade', () => {
  const css = read('css/breach-lab.css'), bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of bare.matchAll(/border-radius:\s*([^;]+);/g)) assert.ok(/^[0-4]px( [0-4]px)*( 0)*$/.test(m[1].trim()), `a square corner, never a pill: ${m[1]}`);
  for (const m of bare.matchAll(/transition:\s*([^;]+);/g)) assert.ok(/^(opacity\b|transform\b|none)/.test(m[1].trim()), `opacity / transform only: ${m[1]}`);
  for (const m of bare.matchAll(/@keyframes [\w-]+ \{([^@]*?\})\s*\}/g)) for (const p of m[1].matchAll(/\{([^}]*)\}/g)) assert.match(p[1].trim(), /^((opacity: [\d.]+|transform: translate3d\([-\d.px, ]+\));\s*)+$/, `a keyframe moves opacity / transform only: ${p[1]}`);
  assert.doesNotMatch(bare, /box-shadow/, 'no shadow');
  assert.deepEqual([...bare.matchAll(/([^{}]+)\{[^}]*filter:/g)].map(m => m[1].trim()), ['.br-sink.is-wrong .br-sink-img'], 'ONE static filter: the WRONG key (one key, at the run\'s end — never animated)');
  // A WRONG KEY: clearly RED (its blaze turned grey + multiplied by a hard red — every key the same red, never the Bitcoin orange) + THE SHAKE
  assert.match(bare, /\.br-sink-red \{[^}]*background: #ff1208; mix-blend-mode: multiply; \}/);
  assert.match(bare, /\.br-quake\.is-shake \{ animation: br-shake/); assert.match(bare, /\.br-sink\.is-wrong \{ animation: br-flash/);
  assert.match(bare, /@media \(prefers-reduced-motion: reduce\) \{[^}]*\.br-zoom, \.br-quake\.is-shake, \.br-quake\.is-shake-b, \.br-sink\.is-wrong \{ transition: none; animation: none; \}/, 'reduced motion: no shake, no zoom, no flashing — the red stays');
  assert.match(bare, /\.br-again \{[^}]*height: 30px;/); assert.match(bare, /\.br-again::after \{ content: ''; position: absolute; inset: -7px -4px; \}/);
  assert.match(bare, /\.br-lit\.is-on \{ opacity: 1; transition-duration: 0s; \}/, 'a key lights AT ONCE (a tap never waits on a fade)');
  assert.match(bare, /\.br-lit\.is-cut \{ transition: none; \}/, 'a key another key takes over from goes out with NO fade (never a dark copy over a lit key)');
  assert.match(bare, /\.br-tune \{[^}]*height: 30px;/); assert.match(bare, /\.br-tune::after \{ content: ''; position: absolute; inset: -7px -4px; \}/, 'it looks 30 px tall, its tap area is 44');
  assert.match(bare, /\.br-p-btn \{[^}]*min-height: 44px;/); assert.match(bare, /\.br-p-num \{[^}]*font-size: 16px;/, 'inputs ≥ 16 px (no zoom on iOS)');
  assert.match(bare, /@media \(prefers-reduced-motion: reduce\)/); assert.match(bare, /@media \(hover: hover\) \{ \.br-tune:hover/, ':hover only where a pointer hovers');
  assert.doesNotMatch(bare, /data-look|prefers-color-scheme/, 'NIGHT ONLY: it ignores THE GAME LOOK');
  assert.match(bare, /\.br-lit \{[^}]*will-change: opacity;/, 'each light layer on its own layer: the first tap paints nothing new');
});

test('P2\'s PICTURE FIXES, as the rig\'s numbers: the dark keys up by ONE factor (P3b: again, by REST), the white key\'s fall-off, the signs worn in, the rust warm under the magenta lamp', () => {
  const scene = read('scripts/breach-render/br_scene.py');
  const up = Number(scene.match(/^DARK_UP = ([\d.]+)/m)[1]); assert.ok(up >= 1.2 && up <= 1.25, `DARK_UP ${up}`);
  assert.match(scene, /^DIM = +\[v \* DARK_UP \* REST for v in \(/m, 'every dark lamp by the same factors: they stay level');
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
  // (P4b: the REAL daily — daily-run.js's own BREACH graph: the game module (lab.js in its daily mode — its TUNE panel rides along, never shown), the
  //  daily's pure rules, the share card; + the site's day line + THE ALTERNATING PAIRS)
  const cart = [...['daily-run', 'daily', 'daily-share', 'lab', 'panel', 'engine', 'status', 'screen', 'font', 'tones', 'sfx', 'sfx-set', 'win', 'files', 'days', 'fit', 'frames', 'room', 'plasma'].map(m => `${BR}${m}.js`), 'js/core/week.js', 'js/core/alt-pairs.js'];
  const seen = new Set(), todo = [`${BR}daily-run.js`];
  while (todo.length) { const f = todo.pop(); if (seen.has(f) || !(f.startsWith(BR) || f === 'js/core/alt-pairs.js')) { seen.add(f); continue; } seen.add(f); for (const m of code(f).matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+'(\.[^']+)'/gm)) todo.push(new URL(m[1], new URL(`../${f}`, import.meta.url)).href.slice(new URL('../', import.meta.url).href.length)); }
  seen.add(`${BR}daily-share.js`);   // (the share card: its lazy chunk — loaded at the locked terminal, counted with the game)
  assert.deepEqual([...seen].filter(f => f.startsWith(BR) || /core\/(week|alt-pairs)\.js$/.test(f)).sort(), [...cart].sort(), 'the daily\'s BREACH graph = the list counted');
  const kb = cart.reduce((n, f) => n + statSync(new URL(`../${f}`, import.meta.url)).size, 0) / 1024;
  assert.ok(cart.length <= budget.modules && kb <= budget.kb, `the would-be cartridge: ${cart.length} modules / ${kb.toFixed(1)} KB (the line: ${budget.modules} / ${budget.kb})`);
  const dir = new URL('../assets/breach/', import.meta.url), sz = f => statSync(new URL(f, dir)).size / 1024;
  const wire = readdirSync(dir).filter(f => f.endsWith('.webp') && f !== 'standin.webp').reduce((n, f) => n + sz(f), 0);
  assert.ok(wire <= budget.assetsKb, `assets/breach (the machine): ${wire.toFixed(0)} KB (the line: ${budget.assetsKb})`);
  // (P4a — THE SECRET FILES: the six photos are served by the SERVER only, to a judged full crack — the site holds the lab's stand-in alone)
  const photos = readdirSync(dir).filter(f => /^file-|^standin\.webp$/.test(f)).reduce((n, f) => n + sz(f), 0);
  assert.ok(budget.filesKb > 0 && photos <= budget.filesKb, `THE FILES the site serves (the lab's stand-in only): ${photos.toFixed(0)} KB (the line: ${budget.filesKb})`);
  // (P4b — THE INTRO: one H.264 clip, faststart (its index before its data: it plays while it loads), loaded ONLY when it will play)
  const clip = readFileSync(new URL('intro.mp4', dir));
  assert.ok(budget.introKb > 0 && clip.length / 1024 <= budget.introKb, `THE INTRO: ${(clip.length / 1024).toFixed(0)} KB (the line: ${budget.introKb})`);
  assert.ok(clip.indexOf('moov') > 0 && clip.indexOf('moov') < clip.indexOf('mdat'), 'faststart: the moov atom before the media data');
  const sound = readdirSync(new URL('sound/', dir)).reduce((n, f) => n + sz(`sound/${f}`), 0);
  assert.ok(budget.soundKb > 0 && sound <= budget.soundKb, `THE SOUND SET: ${sound.toFixed(0)} KB (the line: ${budget.soundKb})`);
  const dims = f => { const b = readFileSync(new URL(f.slice('assets/breach/'.length), dir)), i = b.indexOf('VP8X'); return i > 0 ? (1 + b.readUIntLE(i + 12, 3)) * (1 + b.readUIntLE(i + 15, 3)) : 0; };   // (a WebP's own size: the room's half-size layers count as what they ARE)
  const roomPx = [...F.room.signs, ...F.room.cables, ...F.room.eye, F.room.eyeGlow].reduce((n, l) => n + (dims(l.src) || l.w * l.h), 0) + dims(F.room.dim);
  const px = F.w * F.h + F.empty.w * F.empty.h + F.lit.reduce((n, l) => n + l.w * l.h, 0) + roomPx, mb = px * 4 / 1048576;
  assert.ok(mb <= budget.decodedMb, `decoded: ${mb.toFixed(1)} MB (the line: ${budget.decodedMb}) — every frame is held decoded for the whole run`);
});

// THE PLACES' WORDS: each place's distinctive words + its region + its country / state — kept OUTSIDE the repo with the owner's
// delivery (a list of words in this public repo, even hashed, would name them: a plain hash of a common word is undone in seconds — the
// P3 reviewer). The check runs where the list is (the Beelink: BREACH_PLACE_WORDS or Downloads\grok\breach\place-words.txt); the cloud
// has no list and checks the coordinates + the photos' chunks alone.
const WORDS_AT = process.env.BREACH_PLACE_WORDS || join(homedir(), 'Downloads', 'grok', 'breach', 'place-words.txt');
test('THE PUBLIC REPO RULE + RAW ART OFF GIT: no coordinates (but the stand-in\'s, every digit 0), no place of the win anywhere in BREACH\'s files or the photos\' metadata; the rig reads its raw art outside the repo', () => {
  const docs = ['docs/breach.md', 'docs/games/passes/breach-p1.md', 'docs/games/passes/breach-p2.md', 'docs/games/passes/breach-p3.md', 'docs/games/passes/breach-p3b.md', 'docs/games/passes/breach-p3c.md', 'docs/games/passes/breach-p4a.md'].filter(f => existsSync(new URL(`../${f}`, import.meta.url)));
  const files = [...docs, 'scripts/breach-sim.mjs', 'scripts/build-breach-files.py', 'scripts/build-breach-sounds.py', 'tests/breach-engine.test.mjs', 'tests/breach-sound.test.mjs', 'tests/breach-room.test.mjs', 'tests/integration/breach-lab.mjs', 'tests/integration/breach-sound.mjs', 'scripts/build-breach-files.mjs', 'api/_lib/breach-daily.js', 'api/_lib/breach-files.js', 'api/_lib/breach-files-pure.js', 'tests/breach-daily.test.mjs', 'tests/breach-files.test.mjs', 'breach-lab.html', 'css/breach-lab.css', 'assets/breach/CREDITS.md', ...readdirSync(new URL(`../${BR}`, import.meta.url)).map(f => BR + f),
    ...readdirSync(new URL('../scripts/breach-render/', import.meta.url)).filter(f => /\.(py|sh|md)$/.test(f)).map(f => 'scripts/breach-render/' + f)].filter(f => existsSync(new URL(`../${f}`, import.meta.url)));
  const words = new Set(existsSync(WORDS_AT) ? readFileSync(WORDS_AT, 'utf8').toLowerCase().split(/\s+/).filter(Boolean) : []);
  for (const f of files) {
    const s = read(f);
    for (const m of s.matchAll(/\d{1,3}\s?°\s?\d{1,2}\s?['′’]?(?:\s?\d{1,2}(?:\.\d+)?\s?["″”]?)?/g)) assert.match(m[0].replace(/\s/g, ''), /^0+°0+['′’]?(0+["″”]?)?$/, `${f}: no coordinates — only the stand-in (every digit 0): ${m[0]}`);
    assert.doesNotMatch(s, /\b\d{1,3}\.\d{4,}\s*,\s*-?\d{1,3}\.\d{4,}\b/, `${f}: no decimal coordinate pair`);
    const hit = [...new Set(s.toLowerCase().match(/[a-z]{4,}/g) || [])].filter(w => words.has(w));
    assert.deepEqual(hit, [], `${f}: no place of the win`);
  }
  // THE FILES (P4a — THE SECRET FILES): NO photo of a place in the site any more (sealed behind the server: tests/breach-files.test.mjs) — the
  // lab's one stand-in (a plain green grain), WebP with NO metadata chunk
  const dir = new URL('../assets/breach/', import.meta.url);
  assert.deepEqual(readdirSync(dir).filter(f => /^file-/.test(f)), [], 'the six photos are not files the site serves');
  for (const f of ['standin.webp']) {
    const b = readFileSync(new URL(f, dir)), chunks = [];
    for (let i = 12; i + 8 <= b.length;) { const id = b.toString('latin1', i, i + 4), len = b.readUInt32LE(i + 4); chunks.push(id); i += 8 + len + (len & 1); }
    assert.ok(chunks.every(c => /^(VP8 |VP8L|VP8X|ALPH)$/.test(c)), `${f}: picture chunks only (${chunks.join(' ')})`);
    if (chunks.includes('VP8X')) assert.equal(b[20] & 0x0c, 0, `${f}: no EXIF / XMP flag`);
  }
  assert.match(rig, /_src = os\.environ\.get\('NS_ART_SRC'\) or r'C:\\Users\\benja\\Downloads\\NEON\\art-src'/, 'the scans, the maps, the .blend + the full-size frames live beside the other raw art');
  assert.ok(!readdirSync(new URL('../scripts/breach-render/', import.meta.url)).some(f => /\.(png|jpe?g|webp|blend|exr|npz|npy|ttf|zip)$/i.test(f)), 'scripts only in the rig\'s folder');
});
