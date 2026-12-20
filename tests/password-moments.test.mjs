// THE PASSWORD — LOOK PASS 2: THE MOMENTS + THE SOUNDS (the owner, Dec 19 — docs/password.md "THE MOMENTS + THE SOUNDS"). The parts a unit
// test can hold: THE SOUND SET (the owner's picks only, no ambience, web-sized mono files, ONE mix, the budget, the credit), the table the game
// plays it from, THE MOMENTS' pieces (cut from the paintings — art.js#MOMENTS, every file in the manifest), the motion rules (transform +
// opacity only, reduced motion = fades, the pieces placed once) and the view's wiring (each moment's sound, the order). The browser half:
// tests/integration/password-moments.mjs (each moment night + day: it runs, its sounds start, the screen at rest = the painting; the clips).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { SET, SET_BYTES } from '../js/games/password/sfx-set.js';
import { PW_SOUNDS, PW_FILES } from '../js/games/password/sfx.js';
import { MOMENTS, FILES, PICS, PIC_W, PIC_H, PLATE } from '../js/games/password/art.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const dir = new URL('../audio/sfx/password/', import.meta.url);
// THE PICKS (Downloads\grok\password\sounds\PICKS.md — Ben, Dec 19): the shipped name ← the delivered take
const PICKS = { 'key-1': 'pw-key-1', 'key-2': 'pw-key-2', 'key-3': 'pw-key-3', 'key-4': 'pw-key-4', delete: 'pw-delete-backup', enter: 'pw-enter', invalid: 'pw-invalid-backup',
  'flip-1': 'pw-flip-1', 'flip-2': 'pw-flip-2', 'flip-3': 'pw-flip-3', 'flip-4': 'pw-flip-4', hit: 'pw-hit', near: 'pw-near-v2-1', peephole: 'pw-peephole',
  'door-open': 'pw-door-open-backup', lockout: 'pw-lockout', 'vault-wheel': 'pw-vault-wheel', 'vault-open': 'pw-vault-open-backup', 'win-night': 'pw-win-night', 'win-day': 'pw-win-day' };
const SOUND_KB = 260;   // THE SOUND BUDGET (named): the twenty takes, 248 KB as built

test('THE SOUNDS: the owner\'s picks ONLY (PICKS.md), no ambience, no loop; the manifest = the files on disk; the old PW2 set gone', () => {
  assert.deepEqual(Object.keys(SET).sort(), Object.keys(PICKS).sort());
  assert.deepEqual(readdirSync(dir).sort(), Object.keys(PICKS).map(k => `${k}.mp3`).sort(), 'audio/sfx/password = the twenty takes, nothing else');
  const b = read('scripts/build-pw-sounds.py');
  for (const [k, src] of Object.entries(PICKS)) assert.match(b, new RegExp(`\\('${k}',\\s+'${src}\\.wav',`), `${k} ← ${src}.wav`);
  assert.doesNotMatch(b, /pw-amb-|'pw-near\.wav'|'pw-delete\.wav'|'pw-invalid\.wav'|'pw-door-open\.wav'|'pw-vault-open\.wav'/, 'no ambience, no unpicked take');
  assert.ok(!readdirSync(dir).some(f => /amb|loop|\.wav$/i.test(f)), 'no ambience / loop / WAV shipped');
  assert.throws(() => statSync('scripts/build-pw-sfx.py'), 'the PW2 set\'s builder is gone with its files');
  assert.deepEqual([...PW_FILES].sort(), Object.keys(PICKS).sort(), 'the game plays every take, and only these');
});

test('WEB-SIZED + ONE MIX: mono 44.1 kHz MP3s (no ID3), the gain baked in (every runtime gain 1), trimmed to the attack, ≤ the budget', () => {
  for (const k of Object.keys(SET)) {
    const buf = readFileSync(new URL(`${k}.mp3`, dir));
    assert.notEqual(buf.toString('latin1', 0, 3), 'ID3', `${k}: no ID3 tag`);
    let i = 0; while (i < buf.length - 4 && !(buf[i] === 0xff && (buf[i + 1] & 0xe0) === 0xe0)) i++;
    const h = buf.readUInt32BE(i);
    assert.equal((h >> 6) & 3, 3, `${k}: mono`); assert.equal([44100, 48000, 32000][(h >> 10) & 3], 44100, `${k}: 44.1 kHz`);
    assert.equal(statSync(new URL(`${k}.mp3`, dir)).size, SET[k].bytes, `${k}: the manifest's bytes`);
  }
  assert.ok(SET_BYTES / 1024 <= SOUND_KB, `THE SOUND BUDGET: ${(SET_BYTES / 1024).toFixed(0)} KB > ${SOUND_KB}`);
  for (const [, def] of Object.entries(PW_SOUNDS)) assert.equal(def[1], 1, 'the gain is in the file (THE MIX)');
  // THE MIX (scripts/build-pw-sounds.py — the loudest 100 ms through a phone speaker, dB): the typing quiet, the flips the quietest, the hit +
  // near quiet (five in a row), the moments on top; every take audible on a phone (≥ -40)
  const L = k => SET[k].phone;
  for (const k of Object.keys(SET)) assert.ok(L(k) >= -40 && L(k) <= -12, `${k}: ${L(k)} dB through a phone`);
  for (const f of ['flip-1', 'flip-2', 'flip-3', 'flip-4']) assert.ok(L(f) < L('hit') && L(f) < L('near') && L(f) < L('key-1'), `${f} under the hit, the near + a key`);
  for (const m of ['peephole', 'door-open', 'lockout', 'vault-wheel', 'vault-open', 'win-night', 'win-day']) assert.ok(L(m) > L('key-1') && L(m) > L('hit'), `${m} over the typing`);
  // ZERO LATENCY on a key: the take starts at its attack (the build cut 7–35 ms of silence off the keys' fronts); a key's take is short
  for (const k of ['key-1', 'key-2', 'key-3', 'key-4', 'delete', 'enter']) assert.ok(SET[k].dur < 0.45, `${k}: ${SET[k].dur} s`);
  assert.match(read('scripts/build-pw-sounds.py'), /def trim\(x\):[\s\S]*?-30 \/ 20[\s\S]*?0\.002 \* SR/, 'the trim: from the attack (30 dB under the peak, less 2 ms)');
  assert.match(read('scripts/build-pw-sounds.py'), /def limit\(x, ceiling=10 \*\* \(-1 \/ 20\), ahead=0\.005, release=0\.08\)/, 'the look-ahead limiter (BREACH\'s)');
});

test('THE TABLE: each moment\'s sound; the keys + the flips in turn; the sting by the look; decoded at the first-tap unlock (THE DAILIES\' ENGINE)', () => {
  assert.deepEqual(PW_SOUNDS.tap[0], ['key-1', 'key-2', 'key-3', 'key-4']); assert.deepEqual(PW_SOUNDS.flip[0], ['flip-1', 'flip-2', 'flip-3', 'flip-4']);
  const want = { back: 'delete', submit: 'enter', refuse: 'invalid', hit: 'hit', near: 'near', peephole: 'peephole', fail: 'lockout', open: 'door-open', wheel: 'vault-wheel', vault: 'vault-open', 'win-night': 'win-night', 'win-day': 'win-day' };
  for (const [n, f] of Object.entries(want)) assert.equal(PW_SOUNDS[n][0], f, n);
  assert.ok(!('miss' in PW_SOUNDS) && !('unlock' in PW_SOUNDS), 'a ruled-out tile lands silent; no separate unlock (the door\'s edge is the open)');
  const sfx = read('js/games/password/sfx.js'), eng = read('js/daily/sfx.js');
  assert.match(sfx, /name === 'win' \? \(globalThis\.document && document\.body\.dataset\.look === 'day' \? 'win-day' : 'win-night'\)/, 'the sting = the look\'s');
  assert.match(eng, /const takeOf = \(name, f\) => \(Array\.isArray\(f\) \? f\[\(turn\[name\] = \(\(turn\[name\] \?\? -1\) \+ 1\) % f\.length\)\] : f\);/, 'the takes in turn');
  assert.match(eng, /unlocked\(\) \{ if \(decodeOnUnlock\) for \(const f of files\) buffer\(f\);/, 'every take decoded the moment the audio unlocks');
  assert.match(read('js/ui/credits.js'), /THE PASSWORD’s sounds', by: 'Sound effects generated with ElevenLabs'/, 'the credit (a courtesy — the owner\'s paid plan)');
});

test('THE MOMENTS\' PIECES: cut from the paintings (moments.py), every file in the manifest, each inside its picture; the light needs no file', () => {
  assert.deepEqual(Object.keys(MOMENTS).sort(), ['back-day', 'back-night', 'front-day', 'front-night']);
  const files = [];
  const inPic = (x, y, w, h, what) => assert.ok(x >= 0 && y >= 0 && x + w <= PIC_W && y + h <= PIC_H, `${what} inside the picture`);
  for (const n of ['front-night', 'front-day']) {
    const P = MOMENTS[n].peep, [x, y, w, h] = P.box;
    inPic(x, y, w, h, `${n}: the slot`);
    assert.ok(y + h < PICS[n].rows[0] && y > PICS[n].plaque, `${n}: the slot between the name plate + the panel`);
    files.push(P.cover); if (P.knob) files.push(P.knob.src);
    // (BIGGER TILES: the redo2 panel is wider — the door's edge runs BEHIND its frame; the light is masked off over the frame's rows)
    const e = MOMENTS[n].edge; assert.ok(e > PICS[n].cols[3] + PICS[n].w && e > PICS[n].frame[0] && e < PICS[n].frame[2] && e < PIC_W, `${n}: the door's edge on the right, behind the panel's frame (${e})`);
  }
  for (const n of ['back-night', 'back-day']) {
    const W = MOMENTS[n].wheel, [x0, y0, S] = W.box, [cx, cy] = W.c;
    inPic(x0, y0, S, S, `${n}: the wheel's sprite`); inPic(...W.plateBox, `${n}: the plate`);
    assert.ok(Math.abs(cx - (x0 + S / 2)) <= 1 && Math.abs(cy - (y0 + S / 2)) <= 1, `${n}: the sprite turns about its own centre`);
    assert.ok(cy + S / 2 < PICS[n].rows[0] + 300 && cy < PICS[n].rows[0], `${n}: the wheel over the panel`);
    const [a, b, c, d] = MOMENTS[n].panel; assert.ok(a < PICS[n].cols[0] && c > PICS[n].cols[4] + PICS[n].w && b < PICS[n].rows[0] && d > PICS[n].rows[5] + PICS[n].h && d <= PLATE.y, `${n}: the panel's frame round its slots`);
    assert.deepEqual(MOMENTS[n].panel, PICS[n].frame, `${n}: the light round the panel = its frame (slots.json)`);
    assert.equal(W.clip, PICS[n].frame[1], `${n}: the turn clipped at the frame's top rail (it stands in front of the wheel)`);
    files.push(W.src, W.plate); if (W.shadow) files.push(W.shadow.src);
  }
  for (const f of files) { const name = f.split('/').pop(); assert.ok(name in FILES, `${name} in the manifest`); }
  const m = read('scripts/password-pack/moments.py');
  assert.match(m, /THE ONE RULE \(the owner\): NO new art — every moving piece is CUT FROM Grok's own/, 'the rule written where the pieces are made');
  assert.doesNotMatch(m, /ImageDraw|\.ellipse\(|\.rectangle\(|\.polygon\(/, 'nothing DRAWN into a piece — only the paintings\' own pixels (and their light)');
});

test('THE BUDGET with the moments: every picture ≤ 1,700 KB; one run in one look (its two paintings + their blurs + its pieces) ≤ 680 KB high / 420 KB low', () => {
  const kb = f => FILES[f] / 1024;
  const total = Object.keys(FILES).reduce((s, f) => s + kb(f), 0);
  assert.ok(total <= 1700, `all: ${total.toFixed(0)} KB`);
  for (const lk of ['night', 'day']) {
    const pieces = Object.keys(FILES).filter(f => new RegExp(`^(peep|knob)-front-${lk}|^wheel-back-${lk}`).test(f)).reduce((s, f) => s + kb(f), 0);
    const hi = ['front', 'back'].reduce((s, st) => s + kb(`${st}-${lk}.webp`) + kb(`${st}-${lk}-blur.webp`), 0) + pieces;
    const lo = ['front', 'back'].reduce((s, st) => s + kb(`${st}-${lk}-2x.webp`) + kb(`${st}-${lk}-blur.webp`), 0) + pieces;
    assert.ok(hi <= 680 && lo <= 420, `one ${lk} run with its moments: ${hi.toFixed(0)} KB (high) / ${lo.toFixed(0)} KB (low) — the pieces ${pieces.toFixed(0)} KB`);
  }
});

test('60 fps: the moments move transform + opacity only (the Web Animations API), placed once (never a layout read), reduced motion = fades', () => {
  const m = read('js/games/password/moments.js');
  const frames = [...m.matchAll(/\{ (?:(?:transform|opacity|offset|easing): [^{}]*?)\}/g)].map(x => x[0]);
  assert.ok(frames.length >= 8, 'the keyframes are found');
  for (const call of m.matchAll(/play\([^,]+, (\[[^\]]*\]|f)/g)) if (call[1] !== 'f') for (const k of call[1].matchAll(/([a-zA-Z]+): /g)) assert.ok(['transform', 'opacity', 'offset', 'easing'].includes(k[1]), `a moment animates ${k[1]}`);
  for (const k of m.matchAll(/f\.push\(([^;]*)\)/g)) for (const p of k[1].matchAll(/([a-zA-Z]+): /g)) assert.ok(['transform', 'offset', 'easing'].includes(p[1]), `the wheel animates ${p[1]}`);
  assert.doesNotMatch(m, /getBoundingClientRect|offsetWidth|offsetHeight|clientWidth|getComputedStyle/, 'no layout read');
  assert.match(m, /if \(reducedMotion\(\)\) await Promise\.all\(r\.mvs\.map\(m => play\(m, \[\{ opacity: 1, transform: 'translate3d\(0,0,0\)' \}, \{ opacity: 0,/, 'reduced motion: the cover fades');
  assert.match(m, /if \(!r \|\| !r\.ok \|\| reducedMotion\(\)\) return later\(W\.hold \+ W\.back\);/, 'reduced motion: the wheel never turns');
  assert.match(m, /decoded\(/, 'NEVER REVEAL UNBAKED: a piece shows only once decoded');
  const css = read('css/password.css');
  assert.match(css, /\.pw-mo-wheel \{ position: absolute; left: 0; top: 0; width: 1px; height: 1px; opacity: 0\.004; will-change: opacity; \}\n\.pw-mo-wheel\.is-on \{ opacity: 1; \}/, 'the wheel\'s layers OFF at rest (0.4 % — under one level of colour: the screen = the painting) yet painted, on their own layer');
  assert.match(css, /\.pw-grid:not\(\.is-cur\) \{ visibility: hidden; opacity: 0; \}/, 'TWO BOARDS: the reveal swaps them (no layout)');
});

test('THE VIEW\'s wiring: each moment in its place + its sound, in the owner\'s order', () => {
  const v = read('js/games/password/view.js');
  assert.match(v, /if \(pic\.startsWith\('front'\) && mo\.ready\(pic\)\) \{ pwSfx\('peephole'\); await mo\.peepOpen\(\); \}/, 'THE FRONT DOOR starts: the peephole opens');
  assert.match(v, /later\(\(\) => \{ if \(done\) return; pwSfx\('open'\); if \(mo\) mo\.edgeLight\(\); \}, REVEAL\.glow\);/, 'solved: the door\'s edge first …');
  assert.match(v, /root\.classList\.add\('is-flood'\); if \(mo\) mo\.edgeOff\(\); \}, REVEAL\.glow \+ D\);/, '… then the reveal');
  assert.match(v, /root\.classList\.add\('is-cut'\); els\.grid\.classList\.add\('is-out'\); setDoors\(run\); setStage\('back'\); if \(kb\) kb\.setKeyStates\(keyStates\(run\)\); \}, REVEAL\.glow \+ D \+ FLOOD\.swap\);/, 'THE REVIEW: the board, the tag, the painting + (BIGGER TILES\' review) the keys\' marks CUT at the flood\'s peak');
  assert.match(v, /if \(doorOf\(run\) === run\.doors\[1\] && mo\) \{ pwSfx\('wheel'\); mo\.wheelTry\(\); \}/, 'THE BACK ROOM: every guess sent tries the wheel');
  assert.match(v, /pwSfx\('vault'\); if \(mo\) mo\.wheelSpin\(\);[\s\S]*?mo\.panelLight\(\)/, 'THE BACK ROOM solved: the spin, then the light round the panel');
  assert.match(v, /if \(crack && !finished\) pwSfx\('win'\);/, 'then the sting');
  assert.match(v, /later\(\(\) => pwSfx\('fail'\), reducedMotion\(\) \? 0 : MO\.slam\.sound\);\n\s+await mo\.peepSlam\(\);/, 'LOCKED OUT at THE FRONT DOOR: the cover slams + the deadbolt');
  assert.match(v, /later\(\(\) => pwSfx\('flip'\), d\);/, 'each tile: its flip …');
  assert.match(v, /land\(t, c\); if \(marks\[c\] === HIT\) pwSfx\('hit'\); else if \(marks\[c\] === NEAR\) pwSfx\('near'\);/, '… then green / gold land (with its mark, edge-on)');
});

test('BIGGER TILES (Dec 20): the door\'s edge light is off over the panel\'s frame (the seam runs behind it); the wheel\'s turn is clipped at the frame\'s top', () => {
  const mo = read('js/games/password/moments.js'), css = read('css/password.css');
  assert.match(mo, /const F = PICS\[cur\] && PICS\[cur\]\.frame, m = F \? `linear-gradient\(180deg, #000 \$\{px\(fit\.topOff \+ F\[1\] \* K - top - 2\)\}, transparent \$\{px\(fit\.topOff \+ F\[1\] \* K - top \+ 1\)\}, transparent \$\{px\(fit\.topOff \+ F\[3\] \* K - top - 1\)\}, #000 \$\{px\(fit\.topOff \+ F\[3\] \* K - top \+ 2\)\}/, 'the edge masked off over the frame\'s rows (the feather across the frame\'s own edge — no dark gap under the rail)');
  assert.match(mo, /const rail = W\.rail \? img\('pw-mo-rail', W\.rail\.src\) : null;/, 'by day the rail under the lowest peg: its own clean patch');
  assert.match(css, /\.pw-mo-rail \{ opacity: 0\.004; will-change: opacity; \}/, '… off at rest (the painting), crossfaded in only while the wheel moves');
  const v = read('js/games/password/view.js');
  assert.match(v, /a1\.finished\.then\(touch, \(\) => \{\}\);/, 'THE FLIP: the mark lands when the first half of the turn ENDS (never a timer beside a CSS animation)');
  assert.doesNotMatch(css, /animation: pw-flip/, '… no CSS flip left to drift from it');
  assert.match(css, /@keyframes pw-bounce \{ 35% \{ transform: translateY\(calc\(var\(--u, 1\) \* -3\.5px\)\); \}/, 'the won row\'s lift inside the redo2 rows\' gap');
  assert.match(css, /\.pw-play\.is-out \{ opacity: 0; \}/, 'the end: a pure fade — nothing slides off its slot');
  assert.match(mo, /const clip = h\('div\.pw-mo-wclip', wheel\);/, 'the turning layers inside a clip');
  assert.match(mo, /box\(rec\.clip, 0, 0, PIC_W, W\.clip \|\| 1e4\);/, '… down to the frame\'s top');
  assert.match(css, /\.pw-mo-wclip \{ position: absolute; overflow: hidden; \}/, 'the clip holds');
  assert.match(read('scripts/password-pack/moments.py'), /OLD_DAY = os\.path\.join\('\.\.', 'redo', 'back-day\.png'\)/, 'by day the lowest handle\'s hidden tip is the Dec 19 painting\'s (the same wheel)');
});
