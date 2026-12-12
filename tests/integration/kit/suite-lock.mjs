// THE ONE-RUN LOCK for the emulator suites (THE SMALL FIXES PASS — kit/run-lock.mjs): ONE import at the top of every tests/integration/*.test.mjs
// (`import './kit/suite-lock.mjs';` — tests/run-lock.test.mjs checks each has it). This file's run leaves a SUITE mark for its life and WAITS
// while a timing run (a harbor run, a speed / frame script) holds the machine — so that run's timing checks are never measured beside it.
import { basename } from 'node:path';
import { takeRunLock } from './run-lock.mjs';
await takeRunLock({ kind: 'suite', label: `tests/integration/${basename(process.argv[1] || 'a suite')}` });
