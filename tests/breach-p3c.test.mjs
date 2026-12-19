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
  assert.match(p, /if \(!lit && now_\.drawn === key\) return false;/, 'dark (LAYER 01–02, a loss): no draw at all');
  assert.match(p, /gl\.uniform1f\(U\.uT, still \? 7\.3 : now_\.t\)/, 'reduced motion: one still colour gradient (no flow)');
  assert.match(p, /const sg = still \? 0 : surgeAt/, 'reduced motion: no surge');
  assert.match(lab, /room\.el\.classList\.toggle\('is-plasma', plasma\.build\(room\.signImages, SIGN_GROUPS, KEEP_OUT\)\);\n\s*stage\.classList\.add\('is-warm'\); plasma\.warm\(\);/, 'the masks + the GPU program before the warm-up — and one unseen draw in it');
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
