// BREACH P3c — POLISH + THE PLAYTEST LINK, read as source + as pure functions (docs/breach.md "THE RED LAMP", "THE PLASMA", "THE PLAYTEST";
// the owner's decisions: docs/games/plan.md "BREACH — P3c"). THE FRAMING's numbers: breach-lab.test.mjs "THE FIT". The browser half:
// tests/integration/breach-lab.mjs (PLASMA · SIZES · PERF) + tests/integration/breach-test.mjs (the playtest page).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FRAMES as F } from '../js/games/breach/frames.js';
import { CONFIG } from '../js/games/breach/engine.js';
import { SCREEN } from '../js/games/breach/screen.js';
import { LAMP, STAGES, SIGN_GROUPS, lookAt } from '../js/games/breach/room.js';
import { COLOURS, STAGE_GAIN, STAGE_SPEED, FULL_GAIN, PLAY_DIM, SURGE, surgeAt, surgeLen, ease, plasmaBox } from '../js/games/breach/plasma.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const BR = 'js/games/breach/';
const css = () => read('css/breach-lab.css').replace(/\/\*[\s\S]*?\*\//g, '');

test('THE RED LAMP BREATHES (the owner): a slow eased fade, fully dark <-> full glow, ~2.5 s — never a blink; over the shade; reduced motion = a steady soft glow', () => {
  const sheet = css(), room = code(`${BR}room.js`);
  assert.match(sheet, /\.br-rm-lamp \{ opacity: 0; will-change: opacity; animation: br-rm-lamp 2\.5s ease-in-out infinite;/, 'one breath = 2.5 s, eased (a sine-like swell — no hard step)');
  const keys = sheet.match(/@keyframes br-rm-lamp \{([^@]*)\}\s*\}/)[1];
  assert.deepEqual([...keys.matchAll(/(\d+)% \{ opacity: ([\d.]+);/g)].map(m => [Number(m[1]), Number(m[2])]), [[0, 0], [50, 1], [100, 0]], 'fully dark -> full glow -> fully dark');
  assert.doesNotMatch(sheet.match(/\.br-rm-lamp \{[^}]*\}/)[0], /steps\(/, 'never a step (a blink)');
  assert.equal(LAMP.breathS, 2.5);
  // the glow lies on the metal ROUND the lamp too (its box ≫ the dome) and the dark dome covers the rendered lit one
  assert.match(room, /const lampOff = place\(el\('i', 'br-rm-lamp-off'\), \{ x: LAMP\.x - LAMP\.r \* 1\.22, y: LAMP\.y - LAMP\.r \* 1\.22, w: LAMP\.r \* 2\.44, h: LAMP\.r \* 2\.44 \}\);/);
  assert.match(room, /const lamp = place\(el\('i', 'br-rm-lamp'\), \{ x: LAMP\.x - LAMP\.r \* 3\.7, y: LAMP\.y - LAMP\.r \* 3\.7, w: LAMP\.r \* 7\.4, h: LAMP\.r \* 7\.4 \}\);/);
  assert.match(room, /root\.append\(\.\.\.eye, dim, [^)]*lampOff, lamp, glow,/, 'over the shade: the lights failing never make it flicker');
  // the lamp is the one at the top right of the terminal: right of the tube, above it, clear of every key and of the eye's box
  assert.ok(LAMP.x > SCREEN.x + SCREEN.w * 0.8 && LAMP.y < SCREEN.y && LAMP.y > F.room.eye[0].y + F.room.eye[0].h - 40, `the lamp at ${LAMP.x}, ${LAMP.y}`);
  assert.ok(F.keys.every(k => LAMP.y + LAMP.r * 3.7 < k.y), 'its glow never reaches a key');
  assert.match(sheet, /@media \(prefers-reduced-motion: reduce\) \{ \.br-rm-lamp \{ animation: none; opacity: 0\.6; \} \}/, 'reduced motion: a steady soft glow');
  assert.doesNotMatch(sheet, /br-rm-lamp[^{]*\{[^}]*border-radius/, 'a round light by its gradient — no rounded corners (NO PILLS)');
});

test('THE PLASMA — the owner\'s colours + stages: yellow · orange · hot pink · purple · electric blue; off at 01–02, waking at 03, brighter + faster deeper, a SURGE when the eye opens (over before the code plays)', () => {
  assert.equal(COLOURS.length, 5);
  const hue = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
  const H = COLOURS.map(hue);
  assert.ok(H[0] >= 45 && H[0] <= 60, `yellow (${H[0].toFixed(0)}°)`); assert.ok(H[1] >= 20 && H[1] < 40, `orange (${H[1].toFixed(0)}°)`);
  assert.ok(H[2] >= 310 && H[2] <= 335, `hot pink (${H[2].toFixed(0)}°)`); assert.ok(H[3] >= 260 && H[3] <= 285, `purple (${H[3].toFixed(0)}°)`); assert.ok(H[4] >= 205 && H[4] <= 220, `electric blue (${H[4].toFixed(0)}°)`);
  assert.ok(COLOURS.every(c => Math.max(...c) === 1), 'every colour at its full brightness (the groove\'s core)');
  // the stages are the room's: nothing at stage 0 (LAYER 01–02), then brighter AND faster at every stage
  assert.equal(STAGE_GAIN.length, STAGES.length); assert.equal(STAGE_SPEED.length, STAGES.length);
  assert.equal(STAGE_GAIN[0], 0); assert.equal(STAGE_SPEED[0], 0);
  for (let i = 2; i < STAGES.length; i++) assert.ok(STAGE_GAIN[i] > STAGE_GAIN[i - 1] && STAGE_SPEED[i] > STAGE_SPEED[i - 1], `stage ${i}: brighter + faster`);
  assert.deepEqual([1, 2, 3].map(l => lookAt(l).signs), [0, 0, 1], 'it wakes with the signs at LAYER 03 (a pair at a time — room.js)');
  // A LIT KEY IS ALWAYS THE BRIGHTEST (measured at 390 pt, docs/games/passes/breach-p3c.md): a groove's core peaks at the gain (the
  // bloom only fills round it) — the deepest stage at 0.7 left every sign under a pressed key's glass; in the playback × PLAY_DIM
  assert.ok(Math.max(...STAGE_GAIN) <= 0.7 && FULL_GAIN <= 0.9, 'the cores stay under a lit key (ACCESS GRANTED — no key to read — a little more)');
  assert.match(read(`${BR}plasma.js`), /\* core \+ cb \* bloom \* 0\.5 \* \(1\.0 - core\)\) \* uGain;/, 'the bloom fills ROUND the core, never stacks on it');
  // THE SURGE: swells in, peaks, gone — and over BEFORE the code plays, whichever way the eye opened (the breath: 2.5 s; the line: 1.8 s)
  for (const msToPlay of [CONFIG.clearMs + CONFIG.lineMs + CONFIG.leadMs, CONFIG.lineMs + CONFIG.leadMs]) {
    const len = surgeLen(msToPlay);
    assert.ok(len <= msToPlay - SURGE.clear, `a surge ${len} ms long, the code playing at ${msToPlay}`);
    assert.equal(surgeAt(-1, len), 0); assert.equal(surgeAt(len, len), 0); assert.equal(surgeAt(msToPlay, len), 0, 'nothing of it when the code plays');
    let peak = 0, last = 0, rising = true;
    for (let ms = 0; ms < len; ms += 10) { const v = surgeAt(ms, len); assert.ok(v >= 0 && v <= 1); if (ms > 0 && rising && v < last) rising = false; if (!rising) assert.ok(v <= last + 1e-9, 'once falling it only falls (one swell — never a pulse)'); peak = Math.max(peak, v); last = v; }
    assert.ok(peak > 0.99, 'it reaches its peak');
  }
  // FAIR: while the code plays the plasma DIMS a little (never off: it never pulses with the code) — the lit key is always the brightest
  assert.ok(PLAY_DIM >= 0.5 && PLAY_DIM <= 0.8, `dimmed to ${PLAY_DIM} in the playback`);
  // the easing never overshoots + never jumps
  assert.equal(ease(0, 1, 0, 300), 0); assert.ok(ease(0, 1, 300, 300) > 0.6 && ease(0, 1, 300, 300) < 0.65); assert.ok(ease(0, 1, 1e6, 300) <= 1);
});

test('THE PLASMA — FAIR + 60 fps as source: a flow on its own clock (integrated speed), drawn by the page\'s ONE loop at reduced resolution; masks built + the program compiled BEFORE the stage answers; nothing over a key or the tube; reduced motion static; no WebGL = the green signs', () => {
  const p = code(`${BR}plasma.js`), lab = code(`${BR}lab.js`), room = code(`${BR}room.js`), sheet = css();
  assert.doesNotMatch(p, /requestAnimationFrame|setInterval|setTimeout|getBoundingClientRect|clientWidth|offsetWidth|fetch\(|localStorage|sessionStorage|Date\.now/, 'no loop, no timer, no layout, no fetch, no clock of its own');
  assert.match(lab, /plasma\.frame\(now, mode === 'run' && s\.phase === 'play'\);/, 'ONE step a frame from the page\'s loop — dimmed while the code plays');
  assert.match(p, /now_\.t \+= dt \/ 1000 \* \(now_\.speed \+ sg \* SURGE\.speed\);/, 'time runs at the eased speed (integrated: a faster stage never jumps the colours)');
  assert.match(p, /now_\.dim = ease\(now_\.dim, play \? PLAY_DIM : 1, dt, EASE\.dim\);/, 'the playback\'s dim is a fade, not a step');
  assert.match(p, /const RES = 0\.62;/); assert.match(p, /const r = Math\.min\(2, dpr\) \* RES \* \(lowQ \? 0\.5 : 1\)/, 'THE GLOW AT REDUCED RESOLUTION (capped at 2x; a weak phone halves it)');
  assert.match(p, /if \(key && now_\.drawn === key\) return false;/, 'dark (LAYER 01–02, a loss) or still + unchanged (reduced motion): no draw at all');
  assert.match(p, /gl_FragColor = vec4\(rgb, max\(rgb\.r, max\(rgb\.g, rgb\.b\)\)\);/, 'valid premultiplied output (alpha >= every channel)');
  assert.match(p, /#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;/, 'the flow\'s clock in highp where the phone has it (mediump = 16 bits on an iPhone: a long session would judder)');
  assert.match(p, /gl\.uniform1f\(U\.uT, still \? 7\.3 : now_\.t\)/, 'reduced motion: one still colour gradient (no flow)');
  assert.match(p, /const sg = still \? 0 : surgeAt/, 'reduced motion: no surge');
  assert.match(lab, /room\.el\.classList\.toggle\('is-plasma', plasma\.build\(room\.signImages, SIGN_GROUPS, KEEP_OUT\)\); \} catch[^\n]*\n[^\n]*\n\s*return warmUp\(\);/, 'the masks + the GPU program before the warm-up');
  assert.match(lab, /stage\.classList\.add\('is-warm'\); stepTo\('warm frames'\);\n\s*try \{ plasma\.warm\(\); \}/, '… and one unseen draw in it');
  assert.match(lab, /const KEEP_OUT = \[SCREEN, \.\.\.F\.keys\.map\(k => \(\{ x: k\.x \+ k\.w \* GLASS\.x, y: k\.y \+ k\.h \* GLASS\.y, w: k\.w \* \(1 - 2 \* GLASS\.x\), h: k\.h \* \(1 - 2 \* GLASS\.y\) \}\)\)\];/, 'nothing over the tube\'s glass or a key\'s');
  assert.match(lab, /onLost: lost => room\.el\.classList\.toggle\('is-plasma', !lost\)/, 'a lost context: the rendered green signs come back');
  assert.match(sheet, /\.br-rm\.is-plasma \.br-rm-sign\.is-on \{ opacity: 0; \}/); assert.match(sheet, /\.br-rm:not\(\.is-plasma\) \.br-rm-plasma \{ display: none; \}/);
  assert.match(room, /if \(plasma\) plasma\.look\(\{ on: look\.signs, stage: look\.stage, full: !!look\.full \}\);/, 'the room\'s own look drives it (its stages, a pair at a time)');
  assert.match(room, /if \(!now && plasma\) plasma\.surge\(msToPlay\);/, 'the surge only with the eye OPENING (between rounds) — a reload\'s open eye never surges');
  // its box: the signs' union (+ the bloom's room) — the signs only, over the side columns + the band; the masks cut out every glass
  const B = plasmaBox(F);
  assert.ok(F.room.signs.every(s => s.x >= B.x && s.y >= B.y && s.x + s.w <= B.x + B.w && s.y + s.h <= B.y + B.h), 'every sign inside it');
  assert.ok(B.y + B.h < F.keys[0].y + F.keys[0].h * 0.06, 'it ends above the keys\' glass');
  assert.deepEqual(SIGN_GROUPS.length, 4, 'a channel a group (RGBA)');
});

test('THE PLAYTEST LINK (/breach-test): its own page — noindex, linked from nowhere, in THE PAGES LOAD list; THE ONE FLAG turns it off (a plain CLOSED, nothing of the game loaded) — P4 flips it at go-live', () => {
  const html = read('breach-test.html');
  assert.match(html, /<html lang="en" class="br-lab-html" data-page="test">/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/);
  assert.deepEqual([...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]), ['assets/favicon-64.png', 'css/breach-lab.css', 'js/games/breach/playtest.js'], 'its own files only: the gate module');
  for (const f of ['index.html', 'board.html', 'admin.html', 'lab.html', 'breach-lab.html', '404.html', 'manifest.webmanifest', 'sw.js', 'vercel.json', 'js/config.js', 'js/games/metas.js', 'js/games/registry.js', 'js/app.js'])
    assert.ok(!/breach-test/.test(read(f)), `${f} does not name it (linked from nowhere)`);
  assert.match(read('scripts/serve.mjs'), /path === '\/breach-test'/);
  assert.match(read('tests/integration/kit/page-loads.mjs'), /\['\/breach-test', "!!document\.querySelector\('#app \.br-stage\.is-ready\.is-test img\.br-off'\) \|\| \(document\.body\.dataset\.closed === '1'/);
  const gate = code(`${BR}playtest.js`);
  assert.equal((read(`${BR}playtest.js`).match(/export const PLAYTEST_OPEN = !BREACH_SWITCH \|\| Date\.now\(\) < turnAt\(BREACH_SWITCH\);/g) || []).length, 1, 'THE ONE FLAG (P4b: closed from BREACH\'s go-live, by itself)');
  assert.match(gate, /if \(!PLAYTEST_OPEN\) \{[\s\S]*?p\.textContent = 'CLOSED';/, 'off = a plain CLOSED screen');
  assert.match(gate, /s\.src = new URL\('\.\/lab\.js', import\.meta\.url\)\.href;/, 'on = the game itself (lab.js), loaded only while the flag is open');
  assert.doesNotMatch(gate, /fetch\(|import\(|localStorage|sessionStorage|\/api\//);
  assert.match(read('docs/breach.md'), /P4 flips (it|`?PLAYTEST_OPEN`?)[^.]*go-live/i, 'docs/breach.md: P4 turns it off at go-live');
});

test('THE PLAYTEST = THE GAME (the same code + rules), with nothing of the lab\'s: no TUNE / NEW CODE / WIN NOW / file picker; NOTHING SAVED (no localStorage at all — the run\'s own sessionStorage for THE RETURN); never a file', () => {
  const lab = code(`${BR}lab.js`);
  assert.match(lab, /const PAGE_TEST = document\.documentElement\.dataset\.page === 'test';/); assert.match(lab, /const TEST = !DAILY && PAGE_TEST;/, 'P4b: the daily inside the site is never the playtest');
  assert.match(lab, /const LOCAL = TEST \? null : /, 'the playtest keeps NOTHING lasting');
  assert.doesNotMatch(lab.replace(/const LOCAL = [^\n]*/, ''), /localStorage/, 'every lasting read + write goes through LOCAL');
  assert.match(lab, /const store = \(s, k, v\) => \{ if \(!s\) return null;/); assert.match(lab, /const drop = \(s, k\) => \{ if \(!s\) return;/);
  assert.match(lab, /const RUN_KEY = TEST \? 'breach-test-run' : 'breach-lab-run'/, 'THE RETURN\'s run, in this tab only');
  assert.match(lab, /const panel = TEST \|\| DAILY \? \{ isOpen: \(\) => false, refresh\(\) \{\} \} : createPanel\(/, 'no TUNE panel (no WIN NOW, no NEW CODE, no file picker)');
  assert.match(lab, /tune\.hidden = TEST;/); assert.match(lab, /again\.hidden = TEST;/);
  assert.match(lab, /jump: TEST \|\| DAILY \? null : n => jumpTo\(n\)/, 'no shortcut to a layer (P4b: the daily neither)');
  assert.match(lab, /cfg = safeCfg\(over\);/); assert.match(lab, /let over = store\(LOCAL, CFG_KEY\) \|\| \{\};/, 'the playtest\'s numbers = the engine\'s CONFIG (no TUNE kept)');
  // a full crack: ACCESS GRANTED, then the result — no file asked for, no file screen
  const crack = lab.match(/else if \(s\.end === 'granted' && TEST\) \{[\s\S]*?\} else if \(s\.end === 'granted'\) \{/)[0];
  assert.doesNotMatch(crack, /fileFor|nextFile|openFile|file/, 'never a file');
  assert.match(lab, /if \(s\.end === 'granted' && now >= winAt\) \{ if \(TEST\) enterLocked\(\);/);
  assert.match(lab, /if \(mode === 'locked' && saved && TEST\) m = \{ kind: 'test', end: saved\.end, layer: saved\.layer, points: saved\.points \};/, 'the result on the glass: no countdown');
  assert.match(lab, /if \(mode === 'locked' && TEST\) return;/, 'the keys are dead on the result');
  assert.match(lab, /playBtn\.addEventListener\('click', \(\) => \{ if \(TEST\) fresh\(\); \}\);/, 'PLAY AGAIN = a new run (unlimited)');
  assert.match(lab, /if \(practice \|\| TEST \|\| DAILY\) return;/, 'no run log (P4b: the daily neither)');
});

test('THE PLAYTEST RESULT on the glass reads in a screenshot at every phone (375 × 548 Safari the smallest): LAYER NN · NN POINTS big, the PLAYTEST mark, PLAY AGAIN under them; a full crack: ACCESS GRANTED · 100 POINTS · A FILE WOULD UNLOCK HERE', async () => {
  const { testLayout, TEST_BUTTON, SCREEN: S } = await import('../js/games/breach/screen.js');
  const { fitOf } = await import('../js/games/breach/fit.js');
  for (const [vw, vh] of [[375, 548], [390, 650], [390, 844], [430, 932]]) {
    const k = fitOf(vw, vh, F).k;
    for (const m of [{ end: 'wrong', layer: 7, points: 48 }, { end: 'clock', layer: 15, points: 99 }, { end: 'left', layer: 1, points: 10 }, { end: 'granted', layer: 15, points: 100 }]) {
      const L = testLayout(S.w, S.h, m), px = p => p * k * 7;
      assert.deepEqual(L.rows.map(r => r.text), m.end === 'granted' ? ['ACCESS GRANTED', '100 POINTS', 'A FILE WOULD', 'UNLOCK HERE'] : [`LAYER ${String(m.layer).padStart(2, '0')}`, `${m.points} POINTS`]);
      assert.ok(px(L.mark.p) >= 8, `${vw} × ${vh}: the PLAYTEST mark's letters ${px(L.mark.p).toFixed(1)} px`);
      const big = m.end === 'granted' ? L.rows[1] : L.rows[0];
      assert.ok(px(big.p) >= (vw === 375 ? 14 : 16), `${vw} × ${vh} (${m.end}): the big row's letters ${px(big.p).toFixed(1)} px`);
      assert.ok(L.rows.every(r => px(r.p) >= 8.5 && r.x >= S.w * 0.05 && r.x + (r.text.length * 6 - 1) * r.p <= S.w * 0.95), `${vw} × ${vh} (${m.end}): every row read + inside the glass`);
      let y = L.mark.y + 7 * L.mark.p;
      for (const r of L.rows) { assert.ok(r.y >= y, `${m.end}: "${r.text}" under the row above`); y = r.y + 7 * r.p; }
      assert.ok(y <= S.h * TEST_BUTTON.y, 'the whole result above PLAY AGAIN\'s band');
    }
  }
  assert.ok(TEST_BUTTON.y + TEST_BUTTON.h <= 0.95, 'PLAY AGAIN inside the glass');
  const sheet = css();
  assert.match(sheet, /\.br-replay::after \{ content: ''; position: absolute; left: -6px; right: -6px; top: 50%; height: 48px; margin-top: -24px; \}/, 'its tap area 48 px tall');
  assert.match(sheet, /\.br-replay \{[^}]*white-space: nowrap;/, 'one line at every phone');
  assert.doesNotMatch(sheet.match(/\.br-replay \{[^}]*\}/)[0], /overflow: hidden/, 'nothing clips its 48 px tap area (the review: overflow hidden cut it to the button)');
  assert.doesNotMatch(sheet.match(/\.br-replay \{[^}]*\}/)[0] + sheet.match(/\.br-mark \{[^}]*\}/)[0], /gold|#f[0-9a-f]c[0-9a-f]{3}|#ffd700/i, 'never gold');
});
