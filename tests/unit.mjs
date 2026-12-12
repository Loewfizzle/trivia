// THE UNIT SUITE BEHIND THE ONE-RUN LOCK (THE SMALL FIXES PASS — tests/integration/kit/run-lock.mjs): `node tests/unit.mjs [node --test flags]`
// = `node --test tests/*.test.mjs` that first WAITS while a timing run (a harbor run, a speed / frame script) holds this machine, and keeps
// its SUITE mark for the whole run (a timing run never starts beside it). Name test files to run only those: `node tests/unit.mjs tests/x.test.mjs`.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { takeRunLock } from './integration/kit/run-lock.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
await takeRunLock({ kind: 'suite', label: 'the unit suite (tests/unit.mjs)' });
const files = args.some(a => !a.startsWith('-')) ? [] : ['tests/*.test.mjs'];
const ch = spawn(process.execPath, ['--test', ...args, ...files], { cwd: root, stdio: 'inherit', env: process.env });
ch.on('exit', (code, sig) => process.exit(code ?? (sig ? 1 : 0)));
