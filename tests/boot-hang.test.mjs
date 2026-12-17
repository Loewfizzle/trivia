// THE BOOT HANG PASS — GROUP 0 (the owner's /admin, Dec 13: "RULES REFUSED set dly/jaywalk/*/w/*/*/c/*" — an honest iPhone JAYWALK daily try).
// THE CAUSE (e2e-jaywalk-daily-clock.mjs, red on the old code): a try ENDED on the hide sent FINISH at once by a keepalive fetch while its last
// chunk + `e` waited on a frozen socket — the SERVER closed the try first (its node's `e`) and the chunk met `!e` (the try scored without its
// tail); and the writer puts a chunk on the socket a microtask later, so an `e` written at once went FIRST. THE FIX: the server is told only
// once the writer is SETTLED (kit/proof-writer.js#settled) — every daily's end + THE ROOM WINS. And a proof write in the air when the line
// dropped is the SDK's re-send (its first copy landed) — counted ('resent'), never the re-publish alarm.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createProofWriter } from '../js/games/kit/proof-writer.js';
import { QUIET_KINDS } from '../js/core/quiet-kinds.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

/** a fake socket: every write waits until `answer()` — the frozen line, then its return */
function fakeIo() {
  const air = [], log = [];
  let t = 0;
  const io = {
    now: () => t, timer: () => {},
    chunk: (i, s) => new Promise((res, rej) => { log.push(`c/${i}`); air.push({ res, rej }); }),
    end: () => new Promise((res, rej) => { log.push('e'); air.push({ res, rej }); }),
    read: () => Promise.resolve(null),
  };
  return { io, log, answer: async () => { while (air.length) { air.shift().res(); await new Promise(r => setTimeout(r, 0)); } }, tick: ms => { t += ms; } };
}
const flushQ = () => new Promise(r => setTimeout(r, 0));

test('settled(): resolves only once the last chunk AND the end are answered — never while the line is frozen', async () => {
  const F = fakeIo();
  let moves = 3;
  const W = createProofWriter({ count: () => moves, pack: (a, b) => 'U'.repeat(b - a), entriesOf: () => -1, chunkMax: 400, chunks: 10000, flushMs: () => 1000, io: F.io, pipe: true });
  W.flush(true);
  await flushQ();
  let done = false;
  W.settled().then(() => { done = true; });
  moves = 5; W.end({});
  await flushQ(); await flushQ();
  assert.deepEqual(F.log, ['c/0', 'c/1', 'e'], 'the chunks, then `e` behind them (one socket, in order)');
  assert.equal(done, false, 'the line frozen: nothing answered — not settled (a FINISH now would close the try under its tail)');
  await F.answer(); await flushQ();
  assert.equal(done, true, 'the line back: every write answered — settled');
  assert.equal(W.state().end, 3, 'the end is there');
});

test('settled(): at once when nothing is in the air; a dead / closed writer never holds the caller', async () => {
  const F = fakeIo();
  const W = createProofWriter({ count: () => 0, pack: () => '', entriesOf: () => -1, chunkMax: 400, chunks: 10000, flushMs: () => 1000, io: F.io, pipe: true });
  let a = false; await W.settled().then(() => { a = true; });
  assert.ok(a, 'nothing sent: settled at once');
  let moves = 1;
  const W2 = createProofWriter({ count: () => moves, pack: () => 'U', entriesOf: () => -1, chunkMax: 400, chunks: 10000, flushMs: () => 1000, io: F.io, pipe: true });
  W2.flush(true); await flushQ();
  let b = false; W2.settled().then(() => { b = true; });
  W2.close(); await flushQ();
  assert.ok(b, 'closed: the caller is let go');
});

test('every daily tells the SERVER only behind its own writes: the end (FINISH) and THE ROOM WINS (the screens\' call)', () => {
  const jw = read('js/games/jaywalk/daily-run.js');
  assert.match(jw, /function stopTry\(\) \{[\s\S]*?D\.stop\(\)[\s\S]*?Promise\.resolve\(last\)\.then\(\(\) => writeEnd\(path\)\)/, 'JAYWALK: `e` behind the last chunk\'s answer');
  assert.match(jw, /if \(why === 'gone'\) \{ fin\(\); owe\(ended\); \} else owe\(ended\.then\(fin\)\);/, 'JAYWALK: FINISH behind `e` (a page on its way out: at once — the server waits for `e`; THE LID PASS: the chain OWED)');
  assert.match(jw, /roomWon\(\) \{ return playing\(\) \? stopTry\(\) : null; \}/, 'JAYWALK: THE ROOM WINS hands back its end');
  assert.match(read('js/games/jaywalk/view.js'), /D\.stop = \(\) => \{[^\n]*return W \? W\.settled\(\) : null; \}/, 'the view\'s stop hands back the writer\'s settled()');
  for (const g of ['highrise', 'freefall', 'sideways']) {
    const s = read(`js/games/${g}/daily-run.js`);
    assert.ok(!/Promise\.race\(\[lastChunk[^\n]*\]\)[^\n]*\.then\(\(\) => (api\('daily', \{ action: 'finish'|ctx\.judge\.finish)/.test(s) && !/landed\(1000\)/.test(s), `${g}: no FINISH behind a fixed land-wait (the frozen line outlasts it)`);
    assert.ok((s.match(/W\.settled\(\)/g) || []).length >= 3, `${g}: the hide's end, the visible end and THE ROOM WINS behind settled()`);
  }
  assert.match(read('js/screens/daily.js'), /const ended = view && view\.roomWon \? view\.roomWon\(\) : null;[\s\S]*?Promise\.race\(\[Promise\.resolve\(ended\)/, 'the screens\' pause call waits for the run\'s writes (≤ ROOM_LAND_MS)');
  assert.match(read('api/_lib/jaywalk-daily.js'), /why === 'fin' && node && node\.e == null[^\n]*phoneEnd\(/, 'the server\'s FINISH waits a moment for the phone\'s own `e` (a page on its way out)');
});

test('a proof write in the air when the line DROPPED, refused after it = the quiet \'resent\' — every proof node, rooms + dailies; nothing else', () => {
  const fb = read('js/firebase.js');
  const src = fb.match(/const PROOF_W = (\/.*\/);/)[1];
  const PROOF_W = new Function(`return ${src}`)();
  for (const p of ['/dly/jaywalk/d20261213/w/u1/0/c/4', '/dly/jaywalk/d20261213/w/u1/0/e', '/dly/freefall/d1/w/u1/0/2/c/17', '/dly/glow/d1/w/u1/c/3', '/rooms/WORD/jw/m1/u1/c/12', '/rooms/WORD/sw/m1/u1/e'])
    assert.ok(PROOF_W.test(p), p);
  for (const p of ['/rooms/WORD/meta/hostId', '/rooms/WORD/jw/m1/u1/go', '/dly/jaywalk/d1/p/pid1', '/dly/jaywalk/d1/w/u1/0/go', '/chats/WORD/m/1'])
    assert.ok(!PROOF_W.test(p), `${p} is not a proof chunk / end`);
  assert.match(fb, /if \(connected\) everUp = true; else drops\+\+;/, 'a dropped line counted');
  assert.match(fb, /if \(d0 !== drops && PROOF_W\.test\([^\n]*\{ quietFor\(\{ kind: 'resent' \}\); return; \}/, 'only across a drop (a refusal with no drop between still rings the alarm)');
  assert.ok(QUIET_KINDS.includes('resent'), 'on THE ONE LIST (counted on /admin)');
});

// ---- GROUP 1 — THE BOOT HANGS
test('THE TIMER FRAMES (#1): a page on screen whose frame callbacks never come is drawn from a timer until one comes back; the BOOT HANG row names the loop', () => {
  const sc = read('js/screens/harbor/scene.js');
  assert.match(sc, /const TIMER_AFTER = 2000, TIMER_MS = 33;/);
  assert.match(sc, /if \(!timerFrame\) \{ rafCbAt = performance\.now\(\); rafCbN\+\+; \}/, 'a REAL callback is told apart from a timer frame');
  assert.match(sc, /since = Math\.max\(rafCbAt, visAt, runAt\);/, 'counted from the last callback / the show / a real start — never a stall restart (those come every second)');
  assert.match(sc, /const back = rafCbAt > timerOn;[\s\S]{0,400}cancelAnimationFrame\(raf\); timerFrame = true;/, 'a callback back takes over; one frame request in flight at a time');
  assert.match(sc, /wakeLoop\('watchdog'\); timerCheck\(\);/, 'looked at once a second');
  assert.match(sc, /const loopLine = \(\) => \{ try \{[\s\S]{0,120}frame callbacks/, 'THE BOOT HANG row names the loop (callbacks, drawn, failed, timer frames, restarts)');
  assert.match(read('js/app.js'), /then\(\(\) => frameOr\(\(\) => frameOr\(\(\) => bootOut\(el\)\)\)\)/, 'the boot screen lifts on two frames OR a timer — never on a callback alone');
});
test('THE SILENT PAGE (#2): the worker never refuses a file to a page that can\'t answer (a boot) — it gets the live files, as it would answer', () => {
  const sw = read('sw.js');
  assert.match(sw, /const t = setTimeout\(\(\) => r\(true\), ASK_MS\);/);
  assert.match(sw, /if \(c\) c\.postMessage\(\{ t: 'ns:build-gone', v, live \}\); else r\(true\);\s*\} catch \{ r\(true\); \}/);
  assert.match(read('js/ui/lazy-import.js'), /return \{ mix: true, reload: (false|true) \};[\s\S]*return \{ mix: true, reload: true \};/, 'the page itself always answers mix');
});
test('ONE DEPLOY WITHOUT A WORKER (#3): /js + /css asked again every time; a link error on the SAME deploy = a stale copy → the ONE reload, its files asked afresh', () => {
  const cfg = JSON.parse(read('vercel.json'));
  for (const d of ['js', 'css']) assert.equal(cfg.headers.find(x => x.source === `/${d}/(.*)`).headers.find(h => h.key === 'Cache-Control').value, 'public, max-age=0, must-revalidate');
  const li = read('js/ui/lazy-import.js');
  assert.match(li, /const v = v0 === 'same' && STALE\.test\([^\n]*\) && done !== live \? 'reload' : v0;/, 'the same deploy + a link error = reload once (the marker: never a loop)');
  assert.match(li, /performance\.getEntriesByType\('resource'\)[^\n]*\/\\\/\(js\|css\)\\\//, 'every module this page loaded asked afresh before the reload');
});

// THE CLOUD'S REDS (Dec 17 — harbor street › freeze's "Navigation timeout", Dec 14 + Dec 17): a city whose first frames ran before the layout
// settled (W × H 640 × 640) took the sign's word box as 0,1863 402×10055 and built an 892 × 22,600 px blurred halo sprite — 8.6 s in ONE frame.
// signHalo draws only a box that can be the sign on its own canvas (scene.js#haloFits)
test("THE HALO's BOX: a box from before the layout never builds a sprite (scene.js#haloFits)", () => {
  const src = readFileSync(new URL('../js/screens/harbor/scene.js', import.meta.url), 'utf8');
  const line = src.split('\n').find(l => l.startsWith('export function haloFits('));
  assert.ok(line, 'haloFits is a one-line pure function');
  const haloFits = new Function(`${line.replace(/^export /, '')}; return haloFits;`)();
  assert.equal(haloFits({ x: 0, y: 1863, w: 402, h: 10055 }, 640, 640), false, "the red's word box (10055 tall, below the canvas)");
  assert.equal(haloFits({ x: 28, y: 692, w: 346, h: 107 }, 640, 640), false, "the red's logo box (below a 640-tall canvas)");
  assert.equal(haloFits({ x: 59, y: 87, w: 283, h: 88 }, 402, 874), true, 'the phone: the logo');
  assert.equal(haloFits({ x: 108, y: 198, w: 207, h: 21 }, 402, 874), true, 'the phone: the word');
  assert.equal(haloFits({ x: 420, y: 60, w: 600, h: 140 }, 1440, 900), true, 'the desktop: the logo');
  assert.equal(haloFits(null, 402, 874), false);
  assert.equal(haloFits({ x: NaN, y: 0, w: 10, h: 10 }, 402, 874), false);
  assert.equal(haloFits({ x: 10, y: 10, w: 0, h: 10 }, 402, 874), false);
  assert.match(src, /if \(!haloFits\(nr, W, H\) \|\| !haloFits\(wr, W, H\)\) return;/, 'signHalo asks it before a sprite');
});
