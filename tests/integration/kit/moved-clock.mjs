// A MOVED CLOCK FOR A TEST SERVER (BORDERLINE DAILY B — docs/testing.md "THE MOVED CLOCK"): node --import ./tests/integration/kit/moved-clock.mjs scripts/serve.mjs <port> --emu
// Every Date in this process runs CLOCK_FILE's number of ms ahead (a file the test writes, read again as it changes); packages (firebase-admin: a sign-in's own dates) keep the real one.
// Emulators only: it refuses to run on Vercel or without --emu.
import { readFileSync } from 'node:fs';
if (process.env.VERCEL || process.env.VERCEL_ENV || !process.argv.includes('--emu')) throw new Error('moved-clock: a test server on the emulators only');
const RealDate = Date, real = RealDate.now.bind(RealDate); let shift = 0;
const read = () => { try { shift = Number(readFileSync(process.env.CLOCK_FILE, 'utf8')) || 0; } catch { /* being written: the last one */ } }; read(); setInterval(read, 40).unref();
const now = () => (/node_modules/.test(new Error().stack) ? real() : real() + shift);
globalThis.Date = class Date extends RealDate { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } };
