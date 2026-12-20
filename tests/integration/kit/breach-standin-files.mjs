// BREACH P4b — THE STAND-IN FILES for a local browser run (the E2E + the shots): the lab's own stand-in picture (assets/breach/standin.webp — a
// plain generated green grain, no place) sealed SIX times with the stand-in coordinates and a THROWAWAY key, in a temp folder — never the real
// six (THE PUBLIC REPO RULE). Prints `BREACH_FILES_DIR=… BREACH_FILES_KEY=…` for the server's env (honoured ONLY under testingEnv — never Vercel).
//   node tests/integration/kit/breach-standin-files.mjs            → the two lines (a fresh folder + key each run)
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { seal, keyOf, newKey } from '../../../api/_lib/breach-files-pure.js';

export function standinFiles() {
  const KEY = newKey(), DIR = mkdtempSync(join(tmpdir(), 'breach-files-'));
  const webp = readFileSync(new URL('../../../assets/breach/standin.webp', import.meta.url));
  const coords = ['00°00\'00"N', '000°00\'00"W'];
  for (let n = 1; n <= 6; n++) writeFileSync(join(DIR, `f${n}.bin`), seal(n, { coords, webp }, keyOf(KEY)));
  return { DIR, KEY };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const { DIR, KEY } = standinFiles();
  console.log(`BREACH_FILES_DIR=${DIR.replace(/\\/g, "/")}`);   // (forward slashes: a shell that sources the line keeps them)
  console.log(`BREACH_FILES_KEY=${KEY}`);
}
