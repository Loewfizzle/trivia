// THE LID PASS (Dec 16 — the owner's /admin: three RULES REFUSED rows from ONE Chromebook that sleeps (its lid) mid-game, THE SAY CHEESE PASS's
// seatLost live). The browser proof is tests/integration/e2e-lid.mjs (THE LID TEST — red before on each row's exact shape); this pins the pieces.
//   G1 + G3: a woken host's refused write (its beat, its chat's system line) is judged by ONE fresh check — its seat (a write the cache can't
//            answer): gone = room.js#seatLost; still seated + another phone the host = the quiet 'not-host'; never a row. The chat's host lines
//            go through THE ONE HOST-WRITE GATE (host.js#hostWriteOk — the hub). A room swept under a held run lets the exit go at the first
//            refused proof write (nothing of a deleted room can be written).
//   G2:      a daily try is never closed under its own phone's queued chunks (`today`'s `open` = the run on screen OR a run whose writes are still
//            owed; a `tries` / `held` daily honours it as THE DROP did); a chunk for a try that truly ended = the quiet 'late-daily', never a row.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hostWriteOf, freshVerdict, dailyNodeOf } from '../js/core/rules-lag.js';
import { QUIET_KINDS } from '../js/core/quiet-kinds.js';
import { createProofWriter } from '../js/games/kit/proof-writer.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('THE LID PASS — a host write is one that names no uid of this phone (its own writes always do)', () => {
  const me = 'uAAAA1111bbbb2222';
  assert.equal(hostWriteOf('/rooms/MILE/meta', ['hostBeat'], me), true, 'the beat');
  assert.equal(hostWriteOf('/chats/MILE/m/-Nabc', [], me), true, "the chat's system line (a set on m/{key})");
  assert.equal(hostWriteOf('/rooms/MILE/game', [], me), true);
  assert.equal(hostWriteOf(`/rooms/MILE/presence/${me}`, ['online', 'lastSeen'], me), false, 'its own presence');
  assert.equal(hostWriteOf('/chats/MILE', ['m/-Nabc', `rate/${me}`], me), false, "a player's own message (+ its rate stamp)");
  assert.equal(hostWriteOf(`/rooms/MILE/ff/m1/${me}/c/3`, [], me), false, 'its own proof chunk');
  assert.equal(hostWriteOf('/rooms/MILE/meta', [], ''), false, 'no uid known: never called a host write');
});

test('THE LID PASS — the fresh check decides: seat gone → seatLost · seated, not the host, a host write → not-host · else the alarm', () => {
  assert.equal(freshVerdict({ seat: 'gone', host: false, hostWrite: true }), 'seat-lost');
  assert.equal(freshVerdict({ seat: 'seated', host: false, hostWrite: true }), 'not-host');
  assert.equal(freshVerdict({ seat: 'seated', host: true, hostWrite: true }), null, 'the host itself refused: a real rules lag — the row');
  assert.equal(freshVerdict({ seat: 'seated', host: false, hostWrite: false }), null, "a seated player's own write refused: the row");
  assert.equal(freshVerdict({ seat: 'unknown', host: false, hostWrite: true }), null, 'no answer: never assumed quiet');
});

test('THE LID PASS — a daily proof path → its game, day, try', () => {
  assert.deepEqual(dailyNodeOf('/dly/jaywalk/d20261215/w/uX/1/c/12'), { g: 'jaywalk', day: 'd20261215', i: 1, node: 'dly/jaywalk/d20261215/w/uX/1' });
  assert.deepEqual(dailyNodeOf('dly/freefall/d20261215/w/uX/0/e'), { g: 'freefall', day: 'd20261215', i: 0, node: 'dly/freefall/d20261215/w/uX/0' });
  assert.deepEqual(dailyNodeOf('/dly/freefall/d20261215/w/uX/2/1/c/4'), { g: 'freefall', day: 'd20261215', i: 2, node: 'dly/freefall/d20261215/w/uX/2/1' }, "FREEFALL's leg node");
  assert.equal(dailyNodeOf('/rooms/MILE/jw/m1/uX/c/1'), null);
});

test('THE LID PASS — the pieces are wired (firebase.js · room.js · host.js · chat.js · today.js · api/daily.js)', () => {
  const fb = read('js/firebase.js'), room = read('js/room.js'), host = read('js/host.js'), chat = read('js/chat/chat.js'), today = read('js/daily/today.js'), daily = read('api/daily.js');
  assert.match(fb, /roomCheck\(/, 'a room / chat refusal asks the fresh check before any row');
  assert.match(fb, /quietFor\(\{ kind: 'late-daily' \}\)/, "a stale daily chunk = the quiet 'late-daily'");
  assert.match(room, /setRoomCheck\(/);
  assert.match(room, /lastSeen: serverTimestamp\(\)/, 'the fresh check is a WRITE the cache cannot answer');
  assert.match(room, /setProofRefused\(/, 'a refused proof write lets a held exit of a lost room go');
  assert.match(host, /globalThis\.__nsHostWriteOk = hostWriteOk/, 'THE ONE HOST-WRITE GATE as a hub (the chat is a lazy chunk)');
  for (const fn of ['export function system(', 'export async function systemOnce(', 'async function prune(', 'export async function clearChat(']) {
    const at = chat.indexOf(fn); assert.ok(at >= 0, fn);
    assert.match(chat.slice(at, at + 700), /hostOk\(\)/, `${fn} goes through THE ONE HOST-WRITE GATE`);
  }
  assert.match(chat, /\.finally\(\(\) => \{ inAir = false; lastWrite = Date\.now\(\); pump\(\); \}\)/, 'ONE MESSAGE IN THE AIR: the next waits CLIENT_GAP_MS from the last ANSWER (the server\'s rate is its arrival)');
  assert.match(room, /!heldGone\(code\)/, 'a proof refusal seen before the held exit still lets it go');
  assert.match(today, /globalThis\.__nsDailyOwe = /, 'a run whose writes are owed registers itself');
  assert.match(today, /owedRun\(\)/, "… and `today` says it is OPEN on this phone");
  assert.match(daily, /settleRun\(\{ pid, cart: dailyOf\(g\), day, now, today, open: g === openId \}\)/, 'the tries branch passes `open`');
  const settle = daily.slice(daily.indexOf('export async function settleRun('));
  const tries = settle.slice(settle.indexOf('if (cart.tries) {'), settle.indexOf('if (cart.tries) {') + 300);
  assert.match(tries, /if \(open && !force\) return null;/, 'a `tries` daily honours it');
  const held = settle.slice(settle.indexOf('if (cart.held) {'), settle.indexOf('if (cart.held) {') + 300);
  assert.match(held, /if \(open && !force\) return null;/, 'a `held` daily honours it');
});

test("THE LID PASS — the quiet kind 'late-daily' is on THE ONE LIST + /admin counts it", () => {
  assert.ok(QUIET_KINDS.includes('late-daily'));
  assert.match(read('js/admin/admin.js'), /q\['late-daily'\]/);
});

test('THE LID PASS — a try STOPPED by a hide (a lid) has its end card wait for its `e` — the card\'s FINISH never beats the queued chunk', () => {
  const jw = read('js/games/jaywalk/daily-run.js');
  assert.match(jw, /return \(cur\.stopP = Promise\.resolve\(last\)\.then\(\(\) => writeEnd\(path\)\)\);/, 'stopTry keeps its chain');
  assert.match(jw, /: \(cur && cur\.stopP\) \|\| Promise\.resolve\(\);/, 'the end card waits on it');
  assert.match(jw, /liveNode\(run\.path, run\.z\);/, 'THE LIVE NODE named at START (its window end too)');
  for (const g of ['highrise', 'freefall', 'sideways']) {
    const src = read(`js/games/${g}/daily-run.js`);
    assert.match(src, /liveNode\(run\.path, run\.z\);/, `${g}: THE LIVE NODE`);
    assert.ok((src.match(/owe\(/g) || []).length >= 2, `${g}: its FINISH chains are OWED`);
  }
});

test('THE LID PASS — SAVE YOUR KEY steps aside for a daily run that opens under it (e2e-jaywalk-daily-run TRY 3: every tap hit the sheet)', () => {
  const kp = read('js/profile/keypop.js'), daily = read('js/screens/daily.js');
  assert.match(kp, /export function keyPopAside\(\) \{ if \(!open\) return false; open\.aside = true; open\.close\(\); return true; \}/);
  assert.match(kp, /globalThis\.__nsKeyPopAside = keyPopAside;/, 'the hub (daily.js is a lazy chunk)');
  assert.match(kp, /if \(aside\) \{ setNotes\(\{ kp: kp0 \}\);[^\n]*maybeKeyPop\(\{ why, busy \}\)/, 'no choice recorded — asked again once nothing covers');
  assert.match(daily.slice(daily.indexOf('function openRun('), daily.indexOf('function openRun(') + 300), /__nsKeyPopAside/, 'a run opening makes it step aside');
});
