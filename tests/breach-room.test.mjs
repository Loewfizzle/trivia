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
const SLOT = 76, PHONES = [[390, 844], [402, 874], [430, 932]];
/** css px a master px on THE LOCKED SCREEN (the machine moved up over THE SLOT) */
const lockedK = (vw, vh) => fitOf(vw, vh - SLOT, F).k;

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
  const t0 = turnAt('d20270103');                          // a BREACH day's open (a Sunday)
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
  assert.match(lab, /function closeFile\(\) \{ win\.hide\(\); enterLocked\(\); \}/);
  const rule = css.match(/\.br-close \{[^}]*\}/)[0];
  assert.match(rule, /height: 34px;/); assert.match(rule, /border-radius: 2px;/); assert.match(rule, /font-size: 14px;/); assert.match(rule, /color: #c4ffd9;/, 'the terminal\'s green — never gold');
  assert.match(css, /\.br-close::after \{ content: ''; position: absolute; inset: -5px -6px; \}/, 'it looks 34 px tall, its tap area is 44');
});
