// BREACH — THE SECRET FILES, the server's half (P4a — docs/breach.md "THE SECRET FILES"): THE HAND-OUT. ONLY for a player whose run the server
// JUDGED a full crack (api/_lib/breach-daily.js#endView — TODAY's run, read back through api/daily.js `ended`; never another day, never the lab
// or /breach-test: they make no server call): the player's SEEN node picks a file they haven't seen (breach-files-pure.js#pickStep — ONE
// transaction: two reopens at once keep one pick), records it, then the sealed file is opened with THE KEY and handed back:
//   { n (how many DIFFERENT files they have unlocked — "FILE n / 6"), of: 6, coords: [lat, lng], img: a data URL }
// The same file on every reopen that day (the locked win, the ticket). A HELD run (THE HOLD) gets nothing until /admin's RELEASE.
//   bseen/{pid} = { m, u, l, d: { day: file } }   server-only (the rules' default deny; api/_lib/backup.js: DURABLE)
//   THE KEY = BREACH_FILES_KEY (Vercel's environment — base64, 32 bytes). No key → no file (the numbers still show): nothing breaks.
//   THE TESTS (testingEnv only — never on Vercel): BREACH_FILES_DIR points at a STAND-IN set sealed with a throwaway key.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ref } from './fb.js';
import { testingEnv } from './dailies.js';
import { FILES, keyOf, open, pickStep, dataUrl } from './breach-files-pure.js';

const HERE = fileURLToPath(new URL('../_data/breach/', import.meta.url));
export const SEEN = 'bseen';
const dirOf = () => (testingEnv() && process.env.BREACH_FILES_DIR ? process.env.BREACH_FILES_DIR : HERE);
const CACHE = new Map();   // file → { coords, img } (a warm function opens each at most once)
const OPENS = new Map();   // a key → do all six open with it (allOpen)
/** file `n`, opened (throws without the key) */
export function readFileN(n, key = keyOf(process.env.BREACH_FILES_KEY)) {
  if (!key) { const e = new Error('no_key'); e.code = 'no_key'; throw e; }
  const at = join(dirOf(), `f${n}.bin`), k = `${at}|${key.toString('base64').slice(0, 6)}`;
  if (!CACHE.has(k)) {
    const f = open(n, readFileSync(at), key);
    CACHE.set(k, { coords: f.coords, img: dataUrl(f.webp) });
    for (const x of [...CACHE.keys()].slice(0, -FILES)) CACHE.delete(x);
  }
  return CACHE.get(k);
}
export const forgetFiles = () => { CACHE.clear(); OPENS.clear(); };
/** the key is set (the hand-out records a pick only when it can also open the file) */
export const hasKey = () => !!keyOf(process.env.BREACH_FILES_KEY);

/** every sealed file opens with the key in force (checked once a warm function a key) — a pick is recorded only when it can be handed (the
 *  review: a wrong / rotated key or a missing file used up a pick the player never saw) */
export function allOpen() {
  const key = keyOf(process.env.BREACH_FILES_KEY);
  if (!key) return false;
  const k = `${dirOf()}|${key.toString('base64').slice(0, 6)}`;
  if (!OPENS.has(k)) { let ok = true; try { for (let n = 1; n <= FILES; n++) readFileN(n, key); } catch (e) { ok = false; console.warn('breach files: a sealed file does not open', e && e.code || ''); } OPENS.set(k, ok); }
  return OPENS.get(k);
}
/** THE HAND-OUT for a judged full crack of `day` (the caller checks the crack + the day) → { n, of, coords, img } | null (no key / a file that won't open) */
export async function fileForRun({ pid, day }) {
  if (!pid || !/^d\d{8}$/.test(String(day || ''))) return null;
  if (!hasKey() || !allOpen()) return null;
  let pick = null;
  await ref(`${SEEN}/${pid}`).transaction(cur => { const r = pickStep(cur, { pid, day }); pick = r; return r.next === cur ? undefined : r.next; });
  if (!pick) return null;
  const f = readFileN(pick.n);
  return { n: pick.k, of: FILES, coords: f.coords.slice(), img: f.img };
}
