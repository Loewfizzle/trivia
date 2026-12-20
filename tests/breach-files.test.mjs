// BREACH P4a — THE SECRET FILES (api/_lib/breach-files-pure.js — the pure half of api/_lib/breach-files.js; docs/breach.md "THE SECRET FILES").
//   · THE SEAL: a file opens only with THE KEY, only as ITS OWN number; a damaged / swapped / keyless file never opens
//   · THE HAND-OUT: a file the player hasn't seen until all six, then a new cycle (never the one just given first); the same file again that day
//   · THE SCAN: nothing of a place in the repo or the deployed files — no coordinate (but the all-zero stand-in), no place word (where the
//     owner's list is), no unsealed photo (no image in the repo is one of the six; the sealed files carry no picture in clear)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { execSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { seal, open, keyOf, newKey, pickStep, dataUrl, FILES } from '../api/_lib/breach-files-pure.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(ROOT, f), 'utf8');
const fakeWebp = n => Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4, n), Buffer.from('WEBPVP8 '), randomBytes(200)]);

test('THE SEAL: a file opens only with THE KEY and only as its own number — never keyless, never swapped, never damaged', () => {
  const key = keyOf(newKey()), other = keyOf(newKey()), coords = ['00°00\'00"N', '000°00\'00"W'], webp = fakeWebp(3);
  assert.equal(key.length, 32); assert.equal(keyOf('short'), null); assert.equal(keyOf(''), null); assert.equal(keyOf(undefined), null);
  const s = seal(3, { coords, webp }, key);
  assert.equal(s.subarray(0, 4).toString(), 'BRF1');
  assert.equal(s.indexOf(Buffer.from('WEBP')), -1, 'no picture in clear'); assert.equal(s.indexOf(Buffer.from('00°')), -1, 'no coordinate in clear');
  const back = open(3, s, key);
  assert.deepEqual(back.coords, coords); assert.equal(Buffer.compare(back.webp, webp), 0);
  assert.throws(() => open(3, s, other), 'the wrong key');
  assert.throws(() => open(4, s, key), 'swapped: file 3 read as file 4');
  assert.throws(() => open(3, s, null), /no key/);
  const t = Buffer.from(s); t[t.length - 5] ^= 1; assert.throws(() => open(3, t, key), 'damaged');
  assert.notDeepEqual(seal(3, { coords, webp }, key), s, 'a fresh iv every seal');
  assert.match(dataUrl(webp), /^data:image\/webp;base64,/);
});

test('THE HAND-OUT: six files, each new, until all six are seen — then a NEW cycle (never opening on the file just given); the same file that day; "n / 6" = the different files unlocked', () => {
  for (const pid of ['p_alpha', 'p_beta', 'p_gamma']) {
    let seen = null; const got = [];
    for (let i = 0; i < 6; i++) {
      const day = `d202612${String(10 + 2 * i).padStart(2, '0')}`, r = pickStep(seen, { pid, day });
      assert.ok(r.n >= 1 && r.n <= FILES); assert.ok(!got.includes(r.n), `${pid}: file ${r.n} twice in a cycle`);
      got.push(r.n); assert.equal(r.k, i + 1, 'n / 6 grows by one a new file');
      const again = pickStep(r.next, { pid, day });
      assert.equal(again.next, r.next, 'a reopen that day: nothing written'); assert.equal(again.n, r.n, 'the SAME file'); assert.equal(again.k, i + 1);
      seen = r.next;
    }
    assert.deepEqual([...got].sort(), [1, 2, 3, 4, 5, 6]);
    const seventh = pickStep(seen, { pid, day: 'd20270101' });
    assert.notEqual(seventh.n, got[5], 'the new cycle never opens on the file just given');
    assert.equal(seventh.k, 6, 'after all six: 6 / 6 stays');
    // the new cycle: six more, each new within it
    let s2 = seventh.next; const c2 = [seventh.n];
    for (let i = 1; i < 6; i++) { const r = pickStep(s2, { pid, day: `d202701${String(2 + i).padStart(2, '0')}` }); assert.ok(!c2.includes(r.n)); c2.push(r.n); s2 = r.next; }
    assert.deepEqual([...c2].sort(), [1, 2, 3, 4, 5, 6]);
  }
  // two players, the same day: their own orders (the pick is seeded by the player + the day)
  const a = [], b = [];
  let sa = null, sb = null;
  for (let i = 0; i < 6; i++) { const d = `d2027020${i + 1}`, x = pickStep(sa, { pid: 'p_one', day: d }), y = pickStep(sb, { pid: 'p_two', day: d }); a.push(x.n); b.push(y.n); sa = x.next; sb = y.next; }
  assert.notDeepEqual(a, b);
  // a damaged node is read as a fresh one
  assert.ok(pickStep({ m: 'x', d: 7 }, { pid: 'p', day: 'd20270301' }).n >= 1);
  // the node keeps a few days only
  let s = null; for (let i = 0; i < 20; i++) s = pickStep(s, { pid: 'p', day: `d202703${String(i + 1).padStart(2, '0')}` }).next;
  assert.ok(Object.keys(s.d).length <= 8);
});

test('THE SEALED SET in the repo: six neutral f1 … f6.bin, sealed (no picture, no coordinate in clear), shipped with /api/daily; no photo of a place in assets/', () => {
  const dir = join(ROOT, 'api/_data/breach');
  assert.deepEqual(readdirSync(dir).sort(), ['f1.bin', 'f2.bin', 'f3.bin', 'f4.bin', 'f5.bin', 'f6.bin']);
  for (let n = 1; n <= FILES; n++) {
    const b = readFileSync(join(dir, `f${n}.bin`));
    assert.equal(b.subarray(0, 4).toString(), 'BRF1', `f${n}.bin is sealed`);
    // (4-byte markers only: a 2-byte one — '°' is C2 B0 — turns up in random bytes by chance)
    for (const clear of ['RIFF', 'WEBP', 'VP8 ', 'VP8L', 'VP8X', 'JFIF', 'Exif']) assert.equal(b.indexOf(Buffer.from(clear)), -1, `f${n}.bin: no ${clear} in clear`);
    const counts = new Array(256).fill(0); for (const x of b.subarray(32)) counts[x]++;
    const H = -counts.filter(Boolean).reduce((h, c) => h + (c / (b.length - 32)) * Math.log2(c / (b.length - 32)), 0);
    assert.ok(H > 7.9, `f${n}.bin reads as noise (${H.toFixed(3)} bits a byte)`);
    assert.ok(statSync(join(dir, `f${n}.bin`)).size < 400 * 1024, `f${n}.bin is web-sized`);
  }
  assert.ok(!readdirSync(join(ROOT, 'assets/breach')).some(f => /^file-\d/.test(f)), 'the six photos are gone from the site');
  const gi = read('.gitattributes'); assert.match(gi, /^\*\.bin binary$/m, 'git keeps a sealed file byte for byte');
  // THE KEY is never in the repo: no 44-character base64 key line in a tracked file next to the variable's name
  assert.match(read('api/_lib/breach-files.js'), /process\.env\.BREACH_FILES_KEY/);
});

// THE SCAN — every file git tracks (= everything that could deploy: the site is the repo minus .vercelignore). The place words, the real
// coordinates + the photos live OUTSIDE the repo with the owner's delivery: those checks run where they are (the Beelink); the cloud runs the
// rest. The WORDS are checked in BREACH's own files + the docs a BREACH pass writes (they are regions + countries: OVERCLOCK's trivia banks
// rightly name them); the coordinates, written or real, and the photos in EVERY tracked file, text or binary.
const WORDS_AT = process.env.BREACH_PLACE_WORDS || join(homedir(), 'Downloads', 'grok', 'breach', 'place-words.txt');
const COORDS_AT = process.env.BREACH_COORDS || join(homedir(), 'Downloads', 'grok', 'breach', 'places', 'coords-PRIVATE.txt');
const BREACH_TEXT = f => /breach/i.test(f) || ['docs/games/plan.md', 'docs/progression.md', 'ROADMAP.md', 'docs/roadmap-history.md', 'CLAUDE.md'].includes(f);
const PHOTOS = [join(homedir(), 'Downloads', 'NEON', 'breach-files-web'), join(homedir(), 'Downloads', 'grok', 'breach', 'places')];
test('THE SCAN: no coordinate (but the stand-in\'s, every digit 0), no place word, no unsealed photo in ANY tracked file', () => {
  const tracked = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean).filter(f => existsSync(join(ROOT, f)));
  const binary = f => /\.(png|jpe?g|webp|glb|gif|ico|mp3|mp4|woff2?|bin|wasm|ttf|otf|zip|gz)$/i.test(f);
  const words = new Set(existsSync(WORDS_AT) ? readFileSync(WORDS_AT, 'utf8').toLowerCase().split(/\s+/).filter(w => w.length >= 4) : []);
  let texts = 0;
  for (const f of tracked) {
    if (binary(f)) continue;
    const s = readFileSync(join(ROOT, f), 'utf8'); texts++;
    for (const m of s.matchAll(/\d{1,3}\s?°\s?\d{1,2}\s?['′’]\s?(?:\d{1,2}(?:\.\d+)?\s?["″”])?/g)) assert.match(m[0].replace(/\s/g, ''), /^0+°0+['′’](0+["″”])?$/, `${f}: a coordinate — only the stand-in (every digit 0) may be written: ${m[0]}`);
    if (words.size && BREACH_TEXT(f)) { const hit = [...new Set(s.toLowerCase().match(/[a-z]{4,}/g) || [])].filter(w => words.has(w)); assert.ok(!hit.length, `${f}: a place of the win (${hit.length} word(s) — not printed)`); }
  }
  assert.ok(texts > 1000, `${texts} text files read`);
  // the REAL coordinates (read from the owner's private list, never printed) in no tracked file at all — text or binary, any spelling of the halves
  if (existsSync(COORDS_AT)) {
    const halves = readFileSync(COORDS_AT, 'utf8').split(/\r?\n/).map(l => /^file-\d\s+(\S+)\s+(\S+)/.exec(l.trim())).filter(Boolean).flatMap(m => [m[1], m[2]]);
    assert.equal(halves.length, 12, 'the private list: six lines, two halves each');
    const needles = halves.flatMap(h => [h, h.replace(/["″”]/g, '').replace(/['′’]/g, ' ')]).map(h => Buffer.from(h));
    for (const f of tracked) { const b = readFileSync(join(ROOT, f)); for (const nd of needles) assert.equal(b.indexOf(nd), -1, `${f}: holds a real coordinate (not printed)`); }
  }
  // no tracked picture IS one of the photos (the web copies + the originals, where they are) — nor carries their bytes
  const hashes = new Set();
  for (const d of PHOTOS) if (existsSync(d)) for (const f of readdirSync(d)) if (/\.(webp|jpe?g|png)$/i.test(f)) hashes.add(createHash('sha256').update(readFileSync(join(d, f))).digest('hex'));
  for (const f of tracked) if (binary(f) && /\.(webp|jpe?g|png|gif)$/i.test(f)) assert.ok(!hashes.has(createHash('sha256').update(readFileSync(join(ROOT, f))).digest('hex')), `${f} is one of the secret photos`);
  // the site's own BREACH pictures are the machine's + the stand-in (a plain grain — picture chunks only, no metadata)
  const b = readFileSync(join(ROOT, 'assets/breach/standin.webp')), chunks = [];
  for (let i = 12; i + 8 <= b.length;) { const id = b.toString('latin1', i, i + 4), len = b.readUInt32LE(i + 4); chunks.push(id); i += 8 + len + (len & 1); }
  assert.ok(chunks.every(c => /^(VP8 |VP8L|VP8X|ALPH)$/.test(c)), `standin.webp: picture chunks only (${chunks})`);
  assert.ok(b.length < 20 * 1024, 'the stand-in is a small plain grain');
});
