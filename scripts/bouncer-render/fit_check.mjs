// THE BOUNCER — THE AUTOMATIC CHECK, by hand (B2a-FIX 1 — docs/bouncer.md "THE AUTOMATIC CHECK"):
//   node scripts/bouncer-render/fit_check.mjs [<guests.json>] [--all] [--no-bans]
// Every prop's solid box against its body's own part (measured without hair) — tests/bouncer-fit.mjs, the same function the unit
// test runs on assets/bouncer/guests.json. `--all` = banned pairs too (an old pack); `--no-bans` = do not hold the pack to THE BAN TABLE.
import { readFileSync } from 'node:fs';
import { checkFit } from '../../tests/bouncer-fit.mjs';

const args = process.argv.slice(2), file = args.find(a => !a.startsWith('--')) || new URL('../../assets/bouncer/guests.json', import.meta.url);
const man = JSON.parse(readFileSync(file, 'utf8'));
const { fails, n } = checkFit(man, { all: args.includes('--all'), bans: !args.includes('--no-bans') });
for (const f of fails) console.log('✕', f);
console.log(`${fails.length ? '✕' : '✓'} THE AUTOMATIC CHECK: ${n} body × prop pairs checked, ${fails.length} wrong`);
process.exit(fails.length ? 1 : 0);
