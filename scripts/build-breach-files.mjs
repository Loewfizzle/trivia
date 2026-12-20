// BREACH — THE SECRET FILES, SEALED (P4a — docs/breach.md "THE SECRET FILES"): the six web-sized photos + their real coordinates →
// api/_data/breach/f1.bin … f6.bin, each AES-256-GCM sealed (api/_lib/breach-files-pure.js#seal). Run on the owner's machine only:
//   node scripts/build-breach-files.mjs [--check]
// It reads, all OUTSIDE the repo (THE PUBLIC REPO RULE — never a place, a coordinate or an unsealed photo in the repo, a log or a commit):
//   · THE KEY      Downloads\NEON\breach-files-key.txt (made here once if missing — base64, 32 bytes; the owner pastes it into Vercel as
//                  BREACH_FILES_KEY — docs/breach.md "THE SECRET FILES"); env BREACH_FILES_KEY_FILE names another file
//   · THE PHOTOS   Downloads\NEON\breach-files-web\file-1.webp … file-6.webp (scripts/build-breach-files.py makes them: ≤ 1170 px, no metadata)
//   · THE PLACES   Downloads\grok\breach\places\coords-PRIVATE.txt — lines `file-N  <lat> <lng>`
// It prints sizes and OK only — never a coordinate. --check opens every sealed file with the key and compares it with the photo + the line.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { seal, open, keyOf, newKey, FILES } from '../api/_lib/breach-files-pure.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NEON = join(homedir(), 'Downloads', 'NEON');
const KEY_FILE = process.env.BREACH_FILES_KEY_FILE || join(NEON, 'breach-files-key.txt');
const WEB = process.env.BREACH_FILES_WEB || join(NEON, 'breach-files-web');
const COORDS = process.env.BREACH_COORDS || join(homedir(), 'Downloads', 'grok', 'breach', 'places', 'coords-PRIVATE.txt');
const OUT = join(ROOT, 'api', '_data', 'breach');
const check = process.argv.includes('--check');

if (!existsSync(KEY_FILE)) { if (check) throw new Error('no key file'); writeFileSync(KEY_FILE, newKey() + '\n'); console.log('a NEW key written outside the repo:', KEY_FILE); }
const key = keyOf(readFileSync(KEY_FILE, 'utf8'));
if (!key) throw new Error('the key file does not hold a 32-byte base64 key');
const coords = {};
for (const line of readFileSync(COORDS, 'utf8').split(/\r?\n/)) {
  const m = /^file-(\d)\s+(\S+)\s+(\S+)\s*$/.exec(line.trim());
  if (m) coords[+m[1]] = [m[2], m[3]];
}
mkdirSync(OUT, { recursive: true });
for (let n = 1; n <= FILES; n++) {
  if (!coords[n]) throw new Error(`no coordinates for file ${n}`);
  const webp = readFileSync(join(WEB, `file-${n}.webp`));
  if (webp.subarray(0, 4).toString() !== 'RIFF' || webp.subarray(8, 12).toString() !== 'WEBP') throw new Error(`file ${n}: not a WebP`);
  const at = join(OUT, `f${n}.bin`);
  if (!check) writeFileSync(at, seal(n, { coords: coords[n], webp }, key));
  const back = open(n, readFileSync(at), key);
  const same = Buffer.compare(back.webp, webp) === 0 && back.coords[0] === coords[n][0] && back.coords[1] === coords[n][1];
  if (!same) throw new Error(`file ${n}: the sealed copy does not open to its photo + its line`);
  console.log(`f${n}.bin  ${Math.round(readFileSync(at).length / 1024)} KB  sealed + opened OK`);
}
