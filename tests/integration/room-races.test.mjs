// ROOM RACES (ROOMS & MATCHES — BUG HUNT, Dec 22 — docs/testing.md "THE ROOM RIG"): each scene of room-races/ in its own process — the REAL js/room.js + js/host.js
// on the REAL Firebase SDK over an in-process database. No emulator, no browser. Each failed on the code before the pass
// (ROOM_SRC=<a checkout of 91f56842>) — but five-rematches (a proof) and solo-timer's JOIN, host-twice, live-twice: slips of the pass itself, found by its cold review.
//   node --test room-races.test.mjs      (from tests/integration; ≈ 1 min)
import './kit/suite-lock.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCENES = [
  ['doors leave-guest', 'LEAVE with no signal: out at once; its node goes when the line is back'],
  ['doors leave-host', 'the HOST leaves with no signal: out at once; the room is handed on'],
  ['doors join-silent', 'JOIN on a line that never answers: "network" after 20 s, no ghost guest later'],
  ['doors last-seat', 'two people take the 8th seat: 8 in the room, one told it is full'],
  ['doors old-seat', 'JOIN elsewhere: no ghost left in the room this phone still remembered'],
  ['doors overtaken', 'a room opened too late never takes this phone out of the one it joined'],
  ['doors solo-timer', 'PLAY NOW, left, then a JOIN 20 s after the first tap: it lands; no old invite in the address bar'],
  ['doors two-tabs', 'the old tab, put out, never forgets the room the new tab sits in'],
  ['doors host-twice', 'HOST again after one that hung: a room, once'],
  ['doors late-ghost', 'a JOIN given up on writes nothing more: no ghost guest'],
  ['doors join-hang', 'the signal dies at the seat check: "network" after 20 s'],
  ['doors live-twice', 'two listeners taken away at once: the match is heard once'],
  ['claim-unsealed', 'OVERCLOCK: the host dies between his unseal and the results: the next host goes on'],
  ['rush-host-gap 2000 7000', 'SCORE RUSH: the host\'s signal gone over the end: the podium = everybody\'s own last board'],
  ['rush-host-gap 9000 9000', '… a gap that is over at the end'],
  ['rematch-left leave', 'REMATCH, then the host leaves while its report is out: nothing starts'],
  ['rematch-left other', '… and joins another room: nothing starts there'],
  ['first-card 80 200', 'REMATCH IN PLACE: every phone\'s never-met list survives the start'],
  ['first-card 300 40', '… with the host on a slow line'],
  ['five-rematches', 'six matches in a row: a guest leaves, one joins, the host leaves, a line dies — each match dealt, ended and counted once'],
  ['holdem-draw', 'HOLD\'EM: END GAME with equal stacks crowns nobody'],
];
const run = args => new Promise(done => {
  const [file, ...rest] = args.split(' '), p = spawn(process.execPath, [fileURLToPath(new URL(`./room-races/${file}.mjs`, import.meta.url)), ...rest], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
  const t = setTimeout(() => { out += '\nTIMED OUT (90 s)'; p.kill(); }, 90_000);
  p.on('close', code => { clearTimeout(t); done({ code, out }); });
});
test('ROOM RACES', { concurrency: 3 }, async t => {
  await Promise.all(SCENES.map(([args, what]) => t.test(`${args} — ${what}`, async () => { const r = await run(args); assert.equal(r.code, 0, r.out.split('\n').slice(-12).join('\n')); })));
});
