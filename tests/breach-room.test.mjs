// BREACH P3b — THE SCREEN FIXES + THE ROOM WAKES UP + THE PICTURE POLISH, read as source + as pure functions (docs/breach.md "THE LOSS",
// "THE LOCKED SCREEN", "THE ROOM WAKES UP"; the owner's decisions: docs/games/plan.md "BREACH — P3b"). The browser half:
// tests/integration/breach-lab.mjs (ENDINGS · ROOM · PERF). The lab's own rules (zero server calls, the sheet, the budget): breach-lab.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FRAMES as F } from '../js/games/breach/frames.js';
import { fitOf } from '../js/games/breach/fit.js';
import { SCREEN, fileLayout, countLayout, COORD_MIN } from '../js/games/breach/screen.js';
import { countdownClock, countdown, nextBreach } from '../js/games/breach/days.js';
import { turnAt } from '../js/core/week.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const BR = 'js/games/breach/';
const PHONES = [[390, 844], [402, 874], [430, 932]];
/** css px a master px on THE LOCKED SCREEN (P3c — NO BUTTON BAND: the machine stays where the game had it) */
const lockedK = (vw, vh) => fitOf(vw, vh, F).k;

test('THE LOSS IN TWO STAGES (the owner, Dec 19): ACCESS DENIED alone on the glass, flashing 2–3 times — then THE LOCKED SCREEN, three tiers only', () => {
  const lab = code(`${BR}lab.js`), scr = code(`${BR}screen.js`);
  const on = JSON.parse(lab.match(/const LOSS = Object\.freeze\(\{ on: (\[\[[\d, \[\]]+\]\])/)[1]), lock = Number(lab.match(/const LOSS = [^;]*lock: (\d+)/)[1]);
  assert.ok(on.length >= 2 && on.length <= 3, `${on.length} flashes`);
  on.forEach((w, i) => { assert.ok(w[1] > w[0] && (i === 0 || w[0] > on[i - 1][1]), 'each flash ON, then the glass dark before the next'); });
  assert.ok(lock > on[on.length - 1][1] && lock <= 3200, 'the locked screen only after the last flash has gone out — and soon');
  assert.match(lab, /stage: 1, on: still \|\| !!w, tear: !still && w &&/, 'stage 1: ACCESS DENIED on / off, torn as it comes on (reduced motion: it stays, untorn)');
  assert.match(lab, /window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)/);
  assert.match(lab, /else if \(s\.end !== 'granted' && now - endShownAt >= LOSS\.lock\) enterLocked\(\);/, 'stage 2 IS the locked screen (drawn from the saved result)');
  assert.match(lab, /m = \{ kind: 'end', end: saved\.end, stage: 2, layer: saved\.layer, points: saved\.points, count, flick \};/);
  // the glass: stage 1 draws ACCESS + DENIED and nothing else; stage 2 draws LOCKED OUT · the result · the label · the countdown and never ACCESS DENIED
  const raw = read(`${BR}screen.js`), one = raw.match(/\} else if \(m\.stage === 1\) \{[\s\S]*?\n      \} else \{/)[0].replace(/\/\/.*$/gm, ''), two = raw.match(/\/\/ STAGE 2[\s\S]*?\n      \}\n/)[0].replace(/\/\/.*$/gm, '');
  assert.match(one, /text\('ACCESS'/); assert.match(one, /text\('DENIED'/); assert.doesNotMatch(one, /LOCKED OUT|POINTS|NEXT BREACH/);
  assert.match(one, /const p = W \* 0\.90 \/ widthOf\(6, 1\)/, 'ACCESS DENIED as big as it fits: six letters across 90 % of the glass');
  assert.match(two, /mid\('LOCKED OUT', y, pl\);/); assert.match(two, /mid\('NEXT BREACH', C\.yt, C\.pt\);[^\n]*mid\(m\.count, C\.y, C\.p\);/); assert.doesNotMatch(two, /ACCESS|DENIED|TAPS/);
});

test('THE COUNTDOWN is the BIGGEST thing on the locked glass: always eight characters across it (days counted as hours), a tiny NEXT BREACH over it', () => {
  // a FIXED clock (never today's date): from every hour of a fortnight the text is HH:MM:SS, eight characters, counting down to a BREACH day's 4 am
  const t0 = turnAt('d20270102');                          // a BREACH day's open (P4b: the alternation from Mon Dec 21 — a Saturday)
  let most = 0;
  for (let h = 0; h < 14 * 24; h++) {
    const now = t0 + h * 3600000 + 1234, c = countdownClock(now, now), n = nextBreach(now).next;
    assert.match(c, /^\d\d:\d\d:\d\d$/, `${h} h in: ${c}`);
    const [H, M, S] = c.split(':').map(Number), left = H * 3600 + M * 60 + S;
    assert.equal(left, Math.ceil((n - now) / 1000), 'the same instant the long form counts to');
    most = Math.max(most, H);
  }
  assert.ok(most >= 24 && most <= 47, `a two-day gap reads in hours (the most: ${most}) — never a "2D" that would shrink the clock`);
  assert.match(countdown(t0 + 1000, t0 + 1000), /^\d+D \d\d:\d\d:\d\d$|^\d\d:\d\d:\d\d$/);
  const at = t0 + 3600000, reset = nextBreach(at).reset;
  assert.notEqual(countdownClock(reset - 1, at), ''); assert.equal(countdownClock(reset, at), '', 'gone at the next daily reset: the locked screen\'s day is over');
  assert.match(code(`${BR}lab.js`), /const count = countdownClock\(now, saved\.at\);/);
  for (const [vw, vh] of PHONES) {
    const k = lockedK(vw, vh), C = countLayout(SCREEN.w, SCREEN.h, 8), wide = (8 * 6 - 1) * C.p;
    assert.ok(wide >= SCREEN.w * 0.86 && wide <= SCREEN.w * 0.9, `${vw}: the countdown spans the glass (${(wide / SCREEN.w * 100).toFixed(0)} %)`);
    assert.ok(C.p * k * 7 >= 28, `${vw}: its digits are ${(C.p * k * 7).toFixed(1)} css px tall`);
    assert.ok(C.pt * k * 7 >= 9 && C.pt < C.p * 0.4, `${vw}: the label is tiny but read (${(C.pt * k * 7).toFixed(1)} px)`);
    // the loss's other tiers are smaller than the countdown, and bigger than the label
    const pl = SCREEN.w * 0.80 / 59, pr = Math.min(SCREEN.w * 0.88 / (20 * 6 - 1), pl * 0.62);
    assert.ok(C.p > pl && pl > pr && pr > C.pt && pr * k * 7 >= 11.5, `${vw}: LOCKED OUT ${(pl * k * 7).toFixed(1)} px · the result ${(pr * k * 7).toFixed(1)} px · the countdown ${(C.p * k * 7).toFixed(1)} px`);
  }
});

test('THE LOCKED WIN: the picture across most of the glass, ONE line under it, the countdown as on the loss — and the countdown WINS where the line could not be read', () => {
  for (const [vw, vh] of PHONES) {
    const k = lockedK(vw, vh), L = fileLayout(SCREEN.w, SCREEN.h, k, 22, true), P = L.photo;
    assert.ok(P.w >= SCREEN.w * 0.9 && P.w * P.h >= SCREEN.w * SCREEN.h * 0.48, `${vw}: the picture is ${(P.w * k).toFixed(0)} × ${(P.h * k).toFixed(0)} px — ${(P.w * P.h / SCREEN.w / SCREEN.h * 100).toFixed(0)} % of the glass`);
    assert.ok(L.line && L.line.p * k >= COORD_MIN, `${vw}: the coordinates' dots are ${(L.line.p * k).toFixed(2)} px (the line: ${COORD_MIN})`);
    assert.ok(P.y + P.h <= L.line.y && L.line.y + L.line.h <= L.count.yt && L.count.y + 7 * L.count.p <= SCREEN.h, `${vw}: picture · line · label · countdown, none over another`);
    assert.deepEqual(L.count, countLayout(SCREEN.w, SCREEN.h), `${vw}: the countdown is the loss's own`);
  }
  const small = fileLayout(SCREEN.w, SCREEN.h, lockedK(375, 667), 22, true), big = fileLayout(SCREEN.w, SCREEN.h, lockedK(390, 844), 22, true);
  assert.equal(small.line, null, '375 × 667: the line could not be read — left out'); assert.ok(small.count && small.photo.h > big.photo.h, 'the countdown stays, the picture takes the room');
  const scr = code(`${BR}screen.js`), lab = code(`${BR}lab.js`);
  assert.match(scr, /b\.save\(\); glassPath\(b, W, H\); b\.clip\(\); b\.drawImage\(photo, 0, sy, photo\.width, sh, P\.x, P\.y, P\.w, P\.h\); b\.restore\(\);/, 'the picture is cut to the tube\'s own shape');
  assert.doesNotMatch(read(`${BR}screen.js`).match(/THE LOCKED WIN: the file kept on the glass[\s\S]*?glow = p1 \* 1\.1;/)[0], /text\('100 POINTS'|POINTS`/, 'no points line on the win\'s glass (three things only)');
  assert.match(lab, /placeCopy\(\); gcopy\.hidden = r\.end !== 'granted' \|\| !r\.file \|\| !copyLine;/, 'the copy area sits on the line — and is gone with it');
  assert.match(lab, /const L = fileLayout\(SCREEN\.w, SCREEN\.h, k, c, true\)\.line/, 'laid out with the screen\'s own numbers');
});

test('CLOSE FILE (the owner, Dec 19): a small square-cornered control under the loaded file + a tap anywhere — both back to THE LOCKED WIN', () => {
  const win = code(`${BR}win.js`), lab = code(`${BR}lab.js`), css = read('css/breach-lab.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(win, /close\.className = 'br-close'; close\.textContent = 'CLOSE FILE'; close\.hidden = true;/);
  assert.match(win, /if \(close\.hidden && ms >= T\.done\) close\.hidden = false;/, 'only once the picture has loaded');
  assert.match(win, /close\.addEventListener\('click', \(\) => \{ if \(file && onClose\) onClose\(\); \}\);/);
  assert.match(lab, /onClose: \(\) => \{ if \(mode === 'win'\) closeFile\(\); \}/);
  assert.match(lab, /if \(mode === 'win'\) \{ const T = win\.timeline\(\); if \(T && win\.at\(now\) >= T\.done\) closeFile\(\); return; \}/, 'a tap anywhere (once it has loaded) closes it too');
  assert.match(lab, /function closeFile\(\) \{ win\.hide\(\); if \(unlocked\) \{[^\n]*\} enterLocked\(\); \}/, 'CLOSE FILE → THE LOCKED WIN (P4b: a released file\'s → back where the player was)');
  const rule = css.match(/\.br-close \{[^}]*\}/)[0];
  assert.match(rule, /height: 34px;/); assert.match(rule, /border-radius: 2px;/); assert.match(rule, /font-size: 14px;/); assert.match(rule, /color: #c4ffd9;/, 'the terminal\'s green — never gold');
  assert.match(css, /\.br-close::after \{ content: ''; position: absolute; inset: -5px -6px; \}/, 'it looks 34 px tall, its tap area is 44');
});

// ================================================================= THE ROOM WAKES UP (P3b GROUP 2) + THE PICTURE POLISH (GROUP 1)
import { existsSync, statSync } from 'node:fs';
import { STAGES, stageOf, signsAt, lookAt, SIGN_GROUPS, EYE_STEP } from '../js/games/breach/room.js';
import { CONFIG } from '../js/games/breach/engine.js';
import { GROUPS } from '../js/games/breach/status.js';
import { SET } from '../js/games/breach/sfx-set.js';
const css = () => read('css/breach-lab.css').replace(/\/\*[\s\S]*?\*\//g, '');

test('THE ROOM\'s STAGES on 15 layers (the owner\'s): 1–2 quiet · 3–6 the signs light + the cables pulse · 7–9 sparks + dust · 10–12 the lights fail + glitches · 13–15 the eye opens — each keeps the earlier ones', () => {
  assert.deepEqual(STAGES.map(s => [s.id, s.from]), [['quiet', 1], ['signs', 3], ['sparks', 7], ['fail', 10], ['eye', 13]]);
  assert.equal(CONFIG.layers, 15); assert.deepEqual(GROUPS.slice(2).map(g => g.from), [7, 10, 13], 'the status lines turn strange on the same layers (7 · 10 · 13)');
  const by = l => lookAt(l);
  for (let l = 1; l <= 15; l++) {
    const k = by(l);
    assert.equal(k.stage, l >= 13 ? 4 : l >= 10 ? 3 : l >= 7 ? 2 : l >= 3 ? 1 : 0, `LAYER ${l}`);
    assert.equal(k.cables, l >= 3); assert.equal(k.dust, l >= 7); assert.equal(k.sparks, l >= 7); assert.equal(k.dim, l >= 10); assert.equal(k.glitch, l >= 10); assert.equal(k.eye, l >= 13);
    if (l > 1) for (const f of ['signs', 'cables', 'dust', 'sparks', 'dim', 'glitch', 'eye']) assert.ok(Number(k[f]) >= Number(by(l - 1)[f]), `LAYER ${l} keeps LAYER ${l - 1}'s ${f}`);
  }
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 15].map(signsAt), [0, 0, 1, 2, 3, 4, 4, 4], 'one more group of signs a layer from 3');
  assert.ok(signsAt(6) === SIGN_GROUPS.length && 6 < CONFIG.layers - 5, 'EVERY sign is lit by LAYER 06 — long before the end: the signs never count down the code\'s length');
  assert.deepEqual(SIGN_GROUPS.flat().sort(), F.room.signs.map(s => s.id).sort(), 'the groups name the rendered layers (frames.js room.signs)');
  assert.deepEqual(SIGN_GROUPS.map(g => g.length), [2, 2, 2, 1], 'a pair beside the monitor each time (one left, one right), the band under it last');
  assert.equal(stageOf(0), 0); assert.equal(stageOf(99), 4, 'a longer code (the tuning panel) stays at the last stage');
});

test('FAIR: the room\'s BIG moves run only BETWEEN rounds (the LINE phase) — in play only the gentle loops stay; the eye opens ONCE; nothing of it is a frame loop or a layout read', () => {
  const room = code(`${BR}room.js`), lab = code(`${BR}lab.js`), sheet = css();
  assert.doesNotMatch(room, /requestAnimationFrame|setInterval|setTimeout|getBoundingClientRect|clientWidth|offsetWidth|localStorage|fetch\(/, 'classes only: every motion is the compositor\'s');
  assert.match(room, /root\.append\(\.\.\.eye, dim, \.\.\.signs, \.\.\.flow, \.\.\.cables, lampOff, lamp, glow, \.\.\.motes, \.\.\.falls, \.\.\.spk\);/, 'the paint\'s order: the eye\'s frames UNDER the shade + the cables\' glow; the signs (P3c: their plasma over them), the cables, THE RED LAMP + the eye\'s own light over the shade (the lights failing never make the lamp blink)');
  assert.match(room, /function still\(\) \{ between = false; tog\('is-between', false\); for \(const s of spk\) s\.classList\.remove\('is-go', 'is-late'\); if \(tube\) tube\.classList\.remove\('is-glitch'\); \}/);
  assert.match(room, /function settle\(\) \{ still\(\); \}/, 'the code plays: every burst class is OFF');
  assert.match(room, /function open\(now = true, msToPlay = Infinity\) \{\n\s*if \(eyeOpen\) return false;/, 'the eye opens once');
  assert.match(room, /if \(look\.eye && open\(false, msToPlay\)\) \{ did\.eye = true; sound\('eye-opens', 0, 1, msToPlay - DUCK_LEAD\); \}/, 'eye-opens sounds with the opening only — turned down BY the moment the code plays');
  assert.match(room, /if \(look\.sparks\) \{[^\n]*\n\s*const a = n % spk\.length; spk\[a\]\.classList\.add\('is-go'\); did\.sparks = a; sound\('sparks', 120\);/, 'sparks.wav with the sparks');
  // the page tells the room at the engine's own phase changes — never from a frame
  assert.match(lab, /if \(s\.phase === 'line' && \(was\.phase !== 'line'[\s\S]*?roomLog\.push\(room\.enter\(s\.round \+ 1, s\.at \+ cfg\.lineMs \+ cfg\.leadMs - now\)\);/, 'the big moves begin with the LINE');
  assert.match(lab, /if \(s\.phase === 'play' && was\.phase !== 'play'\) \{ tones\.hold\([^\n]*room\.settle\(\); \}/, 'and are over when the code plays');
  assert.match(lab, /sfx\.moment\('layer-clear'\); if \(room\.clear\(s\.round \+ 2,/, 'the eye alone may start in the breath before LAYER 13 (its sound is 3.4 s)');
  assert.match(lab, /sfx\.room\(true, 0\); room\.rest\(\);/, 'a loss: the room goes quiet'); assert.match(lab, /sfx\.room\(true, 0\); room\.full\(\);/, 'ACCESS GRANTED: the whole room lit');
  assert.match(lab, /function gone\(\) \{[\s\S]*?room\.settle\(\);/, 'a leave stops a burst');
  assert.ok(EYE_STEP * 4 + 320 <= CONFIG.lineMs + CONFIG.leadMs, 'the eye is fully open before the first key');
  assert.ok(SET['eye-opens'].dur * 1000 > CONFIG.lineMs + CONFIG.leadMs, '(its sound is longer than the pause: hence the duck)');
  const sfx = code(`${BR}sfx.js`);
  assert.match(room, /const DUCK_LEAD = 300;/); assert.match(sfx, /export const DUCK = 0\.25;/); assert.match(sfx, /if \(duckAt > 0 && duckAt < delay \+ b\.duration \* 1000\) \{[^\n]*linearRampToValueAtTime\(f\.gain \* gain \* DUCK, t \+ 0\.3\); \}/);
  // the sheet: every burst needs .is-between / .is-go / .is-glitch — classes settle() takes away
  for (const [sel, anim] of [['.br-rm.is-cables.is-between .br-rm-cable', 'br-rm-surge'], ['.br-rm.is-dim.is-between .br-rm-dim', 'br-rm-fail'], ['.br-rm.is-dust.is-between .br-rm-fall', 'br-rm-fall'], ['.br-rm-spk.is-go .br-rm-flash', 'br-rm-flash'], ['.br-tube.is-glitch', 'br-rm-glitch'], ['.br-tube.is-glitch .br-rm-tear', 'br-rm-tear']])
    assert.ok(sheet.includes(`${sel} { animation: ${anim} `), `${anim} only with ${sel}`);
  for (const a of ['br-rm-surge', 'br-rm-fail', 'br-rm-fall', 'br-rm-flash', 'br-rm-glitch', 'br-rm-tear', 'br-rm-sp1', 'br-rm-sp5']) {
    const uses = [...sheet.matchAll(new RegExp(`([^{}]+)\\{[^}]*animation: ${a} [^}]*\\}`, 'g'))].map(m => m[1].trim());
    assert.ok(uses.length >= 1 && uses.every(u => /\.is-between|\.is-go|\.is-glitch/.test(u)), `${a}: never without a between-rounds class (${uses.join(' | ')})`);
    assert.match(sheet, new RegExp(`animation: ${a} [^;]* 1( backwards)?;`), `${a} runs ONCE`);
  }
  // in play: the cables' slow pulse, the dust's drift, a STEADY shade — and that is all that loops
  const loops = [...sheet.matchAll(/animation: (br-rm-[\w-]+) [^;]*infinite;/g)].map(m => m[1]).sort();
  assert.deepEqual(loops, ['br-rm-drift-a', 'br-rm-drift-b', 'br-rm-drift-c', 'br-rm-lamp', 'br-rm-pulse'], '(P3c: + THE RED LAMP\'s breath — on its own 2.5 s clock, never the code\'s)');
  const pulse = sheet.match(/@keyframes br-rm-pulse \{([^@]*)\}\s*\}/)[1].match(/opacity: ([\d.]+)/g).map(v => Number(v.slice(9)));
  assert.ok(Math.max(...pulse) - Math.min(...pulse) <= 0.4 && Number(sheet.match(/animation: br-rm-pulse ([\d.]+)s/)[1]) >= 3, 'the pulse is slow + soft (a glow, never a flash)');
  assert.match(sheet, /\.br-rm\.is-dim \.br-rm-dim \{ opacity: 0\.42; \}/, 'the brown-out stands still in play');
  assert.match(sheet, /\.br-rm \{ position: absolute; inset: 0; z-index: 100000; pointer-events: none; \}/, 'over a lit key\'s own layer (a lit key never hides a lit sign), under the picture\'s edge fades');
});

test('READ AT PHONE SIZE + REDUCED MOTION + THE QUALITY STEP: big sparks, visible dust; no flicker / shake / particle for reduced motion; a weak phone drops the particles', () => {
  const sheet = css(), lab = code(`${BR}lab.js`);
  assert.match(sheet, /\.br-rm-flash \{ left: -76px; top: -76px; width: 152px; height: 152px;/, 'the spark\'s flash: 152 px across on any phone');
  assert.match(sheet, /\.br-rm-sp \{ left: -13px; top: -13px; width: 26px; height: 26px;/, 'a spark: a 26 px point of light');
  const room = read(`${BR}room.js`), motes = [...room.matchAll(/\[(\d+), ([\d.]+), ([\d.]+), '([abc])', ([\d.]+), (-?[\d.]+)\]/g)].map(m => [...m.slice(1, 4).map(Number), { a: 52, b: 42, c: 20 }[m[4]]]);
  assert.ok(motes.length >= 8 && motes.length <= 9, `${motes.length} motes (enough to be seen drifting; few enough to hold the frame between rounds on a slow phone — the PERF check's A / B)`);
  assert.match(room, /const SPARKS = 5;/);
  const k390 = fitOf(390, 844, F).k;
  for (const [x, y, w, down] of motes) {
    assert.ok(w / 100 * F.w * k390 >= 11, `a mote is ${(w / 100 * F.w * k390).toFixed(1)} css px across at 390 pt (no speck nobody sees)`);
    // never over a key's glass or the tube (its whole drift: 10 px sideways, 52 / 42 / 20 px down — its own keyframes')
    const box = { l: x / 100 * F.w - 10 / k390, r: (x + w) / 100 * F.w + 10 / k390, t: y / 100 * F.h - 8 / k390, b: y / 100 * F.h + (w / 100 * F.w) + down / k390 };
    for (const s of [...F.keys.map(k => ({ x: k.x + k.w * 0.085, y: k.y + k.h * 0.06, w: k.w * 0.83, h: k.h * 0.88 })), SCREEN]) assert.ok(box.r <= s.x || s.x + s.w <= box.l || box.b <= s.y || s.y + s.h <= box.t, `the mote at ${x} %, ${y} % never drifts over a key or the tube`);
  }
  assert.match(sheet, /@media \(prefers-reduced-motion: reduce\) \{ \.br-rm\.is-cables \.br-rm-cable,[^}]*\.br-rm\.is-dim\.is-between \.br-rm-dim, \.br-tube\.is-glitch, \.br-tube\.is-glitch \.br-rm-tear, \.br-rm\.is-dust \.br-rm-mote\.br-rm-mote, \.br-rm\.is-dust\.is-between \.br-rm-fall, \.br-rm \.br-rm-spk\.is-go i\.br-rm-flash, \.br-rm \.br-rm-spk\.is-go i\.br-rm-sp \{ animation: none; opacity: 0; \}/);
  assert.match(sheet, /\.br-rm-sign \{ opacity: 0; will-change: opacity; transition: opacity 0\.75s ease-out; \}/, '(the stages still come — as calm fades)');
  assert.match(sheet, /\.br-stage\[data-q="low"\] \.br-rm\.is-dust \.br-rm-mote\.br-rm-mote,[^{]*\{ animation: none; opacity: 0; \}/);
  assert.match(lab, /const QWIN = 180, QSLOW = 45;/); assert.match(lab, /if \(qSeen >= QWIN\) \{ if \(qSlow >= QSLOW\) quality = 'low'; qSeen = qSlow = 0; \}/); assert.match(lab, /if \(quality === 'low'\) \{ stage\.dataset\.q = 'low'; plasma\.quality\('low'\); \}\n\s*roomLog\.push\(room\.enter\(/, 'the step is LATCHED: the room changes only at the next line — never while a code plays');
  assert.match(lab, /function jumpTo\(n\) \{\n\s*fresh\(\); practice = true;/, 'TUNE\'s LAYER jump is a practice run: never logged, never kept');
  assert.match(code(`${BR}panel.js`), /for \(let n = 1; n <= most; n\+\+\) \{ const b2 = el\('button', 'br-p-btn is-file is-layer'/, 'TUNE: a button a layer (01 … 15)');
});

test('THE ROOM\'s PICTURES (frames.js room — GENERATED): seven signs, four cable pieces, the eye\'s five frames in ONE box, the shade, the spark plugs — all inside the master, none over a key', () => {
  const R = F.room, inside = b => b.x >= 0 && b.y >= 0 && b.x + b.w <= F.w && b.y + b.h <= F.h, hits = (a, b) => !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
  assert.equal(R.signs.length, 7); assert.equal(R.cables.length, 4); assert.equal(R.eye.length, 5); assert.equal(R.eyeGlow.src, 'assets/breach/eye-glow.webp'); assert.equal(R.dim, 'assets/breach/dim.webp'); assert.equal(R.sparks.length, 3);
  for (const l of [...R.signs, ...R.cables, ...R.eye, R.eyeGlow]) {
    assert.ok(inside(l), `${l.src} inside the master`); assert.ok(existsSync(new URL(`../${l.src}`, import.meta.url)), `${l.src} is shipped`);
    assert.ok(!F.keys.some(k => hits(l, { x: k.x + k.w * 0.085, y: k.y + k.h * 0.06, w: k.w * 0.83, h: k.h * 0.88 })), `${l.src} never lies on a key's glass`);
  }
  assert.ok(R.eye.every(e => e.x === R.eye[0].x && e.y === R.eye[0].y && e.w === R.eye[0].w && e.h === R.eye[0].h), 'the five frames share one box (they cross-fade in place)');
  assert.ok(R.eye[0].y + R.eye[0].h < SCREEN.y, 'the eye is over the terminal — clear of the tube');
  assert.ok(R.signs.filter(s => s.id !== 'band').every(s => s.x + s.w <= SCREEN.x || s.x >= SCREEN.x + SCREEN.w), 'the six side signs stand beside the tube, never on it');
  const band = R.signs.find(s => s.id === 'band'); assert.ok(band.y >= SCREEN.y + SCREEN.h && band.y + band.h <= F.keys[0].y + 40, 'the band lies between the tube and the keys');
  // a 390 pt phone shows the master's middle (9.93 of 16 units): the spark plugs are ON it, above / beside the tube
  const f = fitOf(390, 844, F);
  for (const p of R.sparks) {      // (a spark's whole arc: 84 px sideways, 62 up, 57 down — whole on the phone, clear of the tube under it)
    const x = f.left + p.x * f.k, y = f.top + p.y * f.k; assert.ok(x - 84 > 0 && x + 84 < 390 && y - 62 > 0 && y + 57 < f.top + SCREEN.y * f.k, `a spark plug at ${x.toFixed(0)}, ${y.toFixed(0)} px on a 390 pt phone`);
  }
  // the two sides of the cables are shipped at half size (they stand in the dark at the picture's edge)
  const kb = n => statSync(new URL(`../assets/breach/${n}`, import.meta.url)).size / 1024;
  assert.ok(kb('dim.webp') <= 12, `the shade is an alpha an eighth of the size: ${kb('dim.webp').toFixed(1)} KB`);
});

test('THE PICTURE POLISH, as the rig\'s numbers (P3b GROUP 1): the keys at rest much brighter + more saturated + a faint glow; lit = full + vivid, its light spilling; the skull\'s rims; no red smears; the room\'s states', () => {
  const scene = read('scripts/breach-render/br_scene.py'), post = read('scripts/breach-render/br_post.py'), maps = read('scripts/breach-render/br_maps.py'), common = read('scripts/breach-render/br_common.py'), pack = read('scripts/breach-render/br_pack.py'), render = read('scripts/breach-render/br_render.py');
  const num = (src, re) => Number(src.match(re)[1]);
  assert.ok(num(scene, /REST = float\(OPT\.get\('rest', ([\d.]+)\)\)/) >= 2, 'AT REST: the dark lamps at least doubled over P2\'s (the owner: +22 % was too timid)');
  assert.ok(num(scene, /REST_SAT = float\(OPT\.get\('sat', ([\d.]+)\)\)/) >= 0.6, 'the stone takes more of its key\'s colour');
  assert.match(scene, /GLOW = \[float\(OPT\.get\('glow', 1\)\) \* v for v in \(([\d., ]+)\)\]/); assert.match(scene, /L\(M\(nt, 'MULTIPLY', ramp\(nt, d, \.0, 1\.05,[^\n]*GLOW\[i\] \* BLAZE\[i\]\[0\]\), b\.inputs\['Emission Strength'\]\)/, 'a faint glow of its colour on the dark glass — a few % of its own blaze');
  for (const v of scene.match(/GLOW = \[[^\n]*\(([\d., ]+)\)\]/)[1].split(',').map(Number)) assert.ok(v >= 0.02 && v <= 0.1, `the rest glow is ${v * 100} % of the blaze: a lit key stays far brighter`);
  assert.ok(num(scene, /LIT_UP = float\(OPT\.get\('blaze', ([\d.]+)\)\)/) > 1 && num(scene, /SPILL_UP = float\(OPT\.get\('spill', ([\d.]+)\)\)/) >= 2, 'LIT: a stronger blaze, twice the spill on the metal');
  assert.match(scene, /if GLASS_SPILL and not on: GLASSES\.append\(gb\)/); assert.match(scene, /for o in METAL \+ GLASSES: SPILL_TO\.objects\.link\(o\)/, 'the neighbours\' glass catches the spill too (their edges — never their symbol)');
  // THE GRADE: AgX pales a bright colour — the saturation is put back on the finished pixels, the SAME rest grade on every dark key in every frame
  assert.match(post, /^REST_G = ([\d.]+)/m); assert.match(post, /^LIT_G = \[([\d., ]+)\]/m);
  const lg = post.match(/^LIT_G = \[([\d., ]+)\]/m)[1].split(',').map(Number);
  assert.ok(lg.length === 6 && lg[3] < 1.3 && [0, 1, 2, 4, 5].every(i => lg[i] >= 1.8), 'the five coloured keys vivid; the skull\'s bone white stays bone');
  assert.match(post, /if i == lit: a = sat\(a, keymask\(a\.shape, i, \.34, \.16\), LIT_G\[i\]\)\n\s*else: a = sat\(a, keymask\(a\.shape, i, -\.02, \.04\), REST_G\)/, 'the lit key + its collar; every other key the rest grade (a lit layer holds its neighbours dark: they match the master)');
  assert.match(post, /b = mx\[\.\.\., None\] - \(mx\[\.\.\., None\] - a\) \* f\[\.\.\., None\]/, 'a pixel keeps its brightest channel + its hue: its fall-off (the depth) is untouched, nothing clips');
  assert.match(render, /\(\['lit=' \+ s\[3:\]\] if s\.startswith\('lit'\) else \[\]\)/);
  // THE FIXES
  assert.ok(num(scene, /^PANE_UNDER = (\d+)/m) >= 2, 'the skull\'s socket rims: every pane reaches under its carving\'s cut edge (the drawn-on white line was a one-cell gap)');
  assert.match(scene, /for _ in range\(PANE_UNDER\): hin = hin \| np\.roll\(hin, 1, 0\)/);
  assert.match(maps, /save\('grime-norust\.png'/); assert.match(scene, /rm = M\(nt, 'MULTIPLY', rm, M\(nt, 'SUBTRACT', 1, mapimg\(nt, 'grime-norust\.png'\), clamp=True\)\)/, 'no rust in the strip under the monitor: the dark red smears are gone');
  assert.match(scene, /DIMCOL = \{2: \(1\.0, \.46, \.03\), 4: \(\.02, \.86, \.92\)\}/, 'Saturn at rest reads CYAN');
  // THE ROOM's states, from the same scene
  assert.match(common, /^ROOM = \['signs', 'cables'\] \+ \['eye%d' % i for i in range\(1, 6\)\]/m); assert.match(common, /^EYE_OPEN = \[0\.10, 0\.30, 0\.55, 0\.80, 1\.00\]/m);
  assert.match(scene, /assert STATE in C\.STATES \+ C\.ROOM \+ \['all'\], STATE/); assert.match(render, /states = opt\['only'\]\.split\(','\) if 'only' in opt else C\.STATES \+ C\.ROOM/);
  assert.match(scene, /if SIGNS:[^\n]*\n\s*b\.inputs\['Emission Color'\]\.default_value = GLOW_COL \+ \(1,\)/); assert.match(scene, /if glow and CABLES:/); assert.match(scene, /if EYE_T > 0: eyeball\(\)/);
  assert.match(scene, /Z = np\.where\(dy > 0, Z - \.32 \* dd - 2\.6 \* \(dd >= 1\), Z\)/, 'the eye OPENS in the wall itself (the lids part, a short bevel: they have a thickness)');
  assert.match(pack, /def light\(off, lit, box, scale=1\.0, floor=2\.5, edge=24\):/); assert.match(pack, /a = np\.clip\(\(d \/ np\.maximum\(1 - O, 2e-2\)\)\.max\(axis=2\), 0, 1\)/, 'a LIGHT layer: the least alpha that gives the lit frame back over the dark one');
});

test('THE SCREEN CATCHES A FAINT TINT of the lit key (the owner: its light spills … the screen catching a faint tint) — under the text, with its key\'s light', () => {
  const lab = code(`${BR}lab.js`), sheet = css();
  assert.match(lab, /const TINT = \['255, 214, 40', '70, 255, 90', '255, 140, 30', '255, 236, 200', '60, 210, 255', '168, 90, 255'\];/, 'yellow · green · orange · bone · cyan · purple');
  assert.match(lab, /pic\.append\(off, empty, \.\.\.lit, \.\.\.sink, \.\.\.tint, tube,/, 'UNDER the tube\'s text');
  assert.match(lab, /L\.classList\.add\('is-on'\); tint\[k\]\.classList\.add\('is-on'\);/); assert.match(lab, /function cut\(k\) \{[^}]*tint\[k\]\.classList\.remove\('is-on'\); \}/);
  assert.match(lab, /a = i < 3 \? 0\.36 : 0\.2;/, 'faint (the top row is nearer the tube: a little stronger)');
  assert.match(sheet, /\.br-tint \{ position: absolute; z-index: 1; opacity: 0; pointer-events: none; will-change: opacity; transition: opacity 0\.13s ease-out; \}/);
});
