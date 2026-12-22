// THE SAY CHEESE PASS — GROUP 1 (the owner's /admin, Dec 14 9:37 AM: a Chromebook at game:freefall/final had its OWN presence write AND a
// hostBeat write refused at the same moment — two RULES REFUSED rows — + the quiet "writes from a phone that lost the host"). A FREEFALL room
// to its podium on two phones, then each suspect, on the LOCAL EMULATORS + scripts/serve.mjs --emu (NEVER THE LIVE SITE):
//   S1 THE SWEEP, BOTH PHONES AWAKE: the server's hourly sweep (core/room-logic.js#roomSweepPatch — the very patch) deletes the room under the
//      end screen. Since THE LOCKDOWN a room is readable only by its seats: a deleted room's listeners are CANCELLED (permission denied) —
//      never a null snapshot — so before this pass the phones never learned the room was gone: they stayed in it, the host kept beating
//      (refused), presence refused → RULES REFUSED. Now: every phone leaves for the city at once (ROOM CLOSED), its writes stop, no row.
//   S2 THE LID CLOSED (the Chromebook): the host's line drops + its page freezes; the sweep deletes the room; it wakes + comes back online →
//      the same: it leaves, writes stop, no row (its wake's refusals counted quietly)
//   S3 ONE ACCOUNT, ONE ROOM: another device of the host's profile takes the seat (seats/{pid}) while the end screen is up → the host walks
//      out (the leave + the hand-off), no row on either phone
//   S4 A HOST HANDOVER AT THE FINAL: the host's line drops > 10 s, the guest claims the host; the old host comes back → its refused beat is the
//      quiet 'not-host', no row; it stays in the room as a guest
//   node tests/integration/e2e-room-gone.mjs "<chromium>" [outDir] [--only=s1,s2,s3,s4]
import { planned } from './kit/planned.mjs';
planned('e2e-room-gone', 20, () => BOOK.length, { part: process.argv.some(a => a.startsWith('--only')) });   // (BUG HUNT, Dec 22: an early end is a failure)
if (process.env.GPU === 'off') delete process.env.GPU; else process.env.GPU = process.env.GPU || '1';
const { createHarness, NAMES } = await import('./kit/harness.mjs');
const { roomSweepPatch } = await import('../../js/core/room-logic.js');

const OUTDIR = process.argv.slice(3).find(a => !a.startsWith('--')) || './shots-roomgone';
const ONLY = ((process.argv.find(a => a.startsWith('--only=')) || '').slice(7) || 's1,s2,s3,s4').split(',');
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const dbPatch = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PATCH', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 30000, step = 150) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };

const BOOK = [];
let H = null, pages = [], uids = [], section = '';
const ok = (c, what) => { BOOK.push({ section, what, ok: !!c }); (H ? H.log : console.log)(c ? 'OK  ' : 'FAIL', `[${section}] ${what}`); return !!c; };
const note = (...a) => (H ? H.log : console.log)('    ·', ...a);
const all = fn => Promise.all(pages.map((p, i) => fn(p, i)));

/** what a phone says about itself: its room, its view, the alarms it rang (RULES REFUSED), the refusals it put down quietly + its quiet counts */
const look = p => p.evaluate(() => import('/js/firebase.js').then(F => {
  const s = window.__arcade.state, q = (window.__errlog && window.__errlog.quiet && window.__errlog.quiet()) || {};
  return { code: s.code || null, view: s.view, host: !!(s.meta && s.meta.hostId === s.uid), phase: s.game ? s.game.phase : null, alarm: F.refusals(), quiet: F.hostRefusals(), gone: F.goneRefusals(), q: { gone: q.gone || 0, 'not-host': q['not-host'] || 0, 'seat-lost': q['seat-lost'] || 0 } };
})).catch(e => ({ err: String(e && e.message) }));
/** the phone's socket: off / on (the raw switch — a dropped line) */
const line = (p, on) => p.evaluate(o => import('/js/firebase.js').then(F => (o ? F.goOnline() : F.goOffline())), on);
/** the page frozen / woken (a Chromebook's lid: the tab's timers + frames stop) */
async function freeze(p, frozen) { const c = await p.createCDPSession(); await c.send('Page.setWebLifecycleState', { state: frozen ? 'frozen' : 'active' }); await c.detach().catch(() => {}); }
/** THE SWEEP: the server's own plan for this room (its meta aged past the idle hour), applied with the admin's rights */
async function sweep(code) {
  const meta = await dbGet(`rooms/${code}/meta`);
  const plan = roomSweepPatch({ [code]: { meta: { ...(meta || {}), activeAt: 1 } } }, Date.now());
  ok(plan.codes.length === 1, `the sweep's plan names the room ${code} (${Object.keys(plan.patch).length} paths)`);
  await dbPatch('', plan.patch);
  return !(await dbGet(`rooms/${code}/meta`));
}

/** a room of two on FREEFALL, both runs ended on red → the podium on both phones */
async function podium(name) {
  H = await createHarness({ name, slot: `${name}${Date.now() % 10000}g`, hook: '__ffGame', sizes: [[390, 844]], out: OUTDIR, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'] });
  pages = H.pages; uids = H.uids;
  await dbPut('testFreefallCounts', null);
  const host = await H.joinAll(2);
  await until(() => host.evaluate("!document.getElementById('boot') && !!(window.__arcade && window.__arcade.state.ready && window.__arcade.state.meta)"), 60000);
  const started = await H.startGame(host, 'freefall', {});
  if (!started) throw new Error('FREEFALL did not start');
  await all(p => H.waitFor(p, s => s.game && s.game.phase === 'play', 'the match is on', 60000));
  // (the hand: straight onto red — both runs end in seconds)
  await until(async () => (await all(p => p.evaluate(() => { if (!window.__ffStage) return false; window.__ffStage.auto = 'red'; return true; }))).every(Boolean), 30000);
  await all((p, i) => H.waitFor(p, s => s.game && s.game.phase === 'final' && !!document.querySelector('.ff-final .final'), `${NAMES[i]}: the podium`, 120000));
  const L = await all(look);
  ok(L.every(x => x.phase === 'final' && x.code === H.code && !x.alarm.length), `the podium on both phones, no alarm yet (${H.code})`);
  return host;
}
async function close(fatal) {
  if (fatal) ok(false, `FATAL ${fatal.stack || fatal.message || fatal}`);
  await H.browser.close().catch(() => {});
}
/** after an end of a seat: every phone in `gone` out of the room (the city), the alarms none, and still none HOST_SETTLE + 4 s later */
async function leftClean(gone, what) {
  const out = await until(async () => (await Promise.all(gone.map(i => look(pages[i])))).every(x => !x.code), 12000);
  await sleep(7000);   // (firebase.js's settle is 2.5 s: any refusal of this moment has been judged by now)
  const L = await Promise.all(gone.map(i => look(pages[i])));
  ok(!!out && L.every(x => !x.code), `${what}: ${gone.map(i => NAMES[i]).join(' + ')} left the room for the city (${L.map(x => `${x.view}${x.code ? ' IN ' + x.code : ''}`).join(' · ')})`);
  ok(L.every(x => !x.alarm.length), `… no RULES REFUSED row (${L.map((x, j) => `${NAMES[gone[j]]}: ${x.alarm.join(' | ') || 'none'}; quiet ${JSON.stringify(x.q)}`).join(' · ')})`);
  return L;
}

try {
  // ---- S1 THE SWEEP, BOTH PHONES AWAKE
  if (ONLY.includes('s1')) {
    section = 'S1 the sweep, both awake';
    await podium('roomgone1');
    ok(await sweep(H.code), 'the room is gone from the database');
    const L = await leftClean([0, 1], 'the room swept under the end screen');
    const toast = await pages[1].evaluate(() => ((document.querySelector('.sh-msgs') || {}).innerText || '').replace(/\s+/g, ' ').trim()).catch(() => '');
    note('BOB\'s message:', toast || '(none)');
    ok(L.every(x => x.view === 'title'), `… both phones on the city (${L.map(x => x.view).join(' · ')})`);
    await close();
  }
  // ---- S2 THE LID CLOSED: the host's line drops + its page freezes; the sweep; it wakes
  if (ONLY.includes('s2')) {
    section = 'S2 the lid closed';
    await podium('roomgone2');
    await line(pages[0], false);
    await freeze(pages[0], true);
    ok(await sweep(H.code), 'the room is gone from the database while the host sleeps');
    await sleep(4000);
    await freeze(pages[0], false);
    await line(pages[0], true);
    await leftClean([0, 1], 'the host woke onto a swept room');
    await close();
  }
  // ---- S3 ONE ACCOUNT, ONE ROOM: another device of ALICE's profile takes the seat
  if (ONLY.includes('s3')) {
    section = 'S3 the seat moved';
    await podium('roomgone3');
    const pid = await until(() => dbGet(`uids/${uids[0]}`), 20000);
    ok(!!pid, `ALICE's profile ${pid}`);
    await dbPut(`seats/${pid}`, { code: 'ZZZZ', uid: 'another-device-uid', at: Date.now() });
    await leftClean([0], 'ALICE\'s seat taken by another device');
    const B = await until(async () => { const x = await look(pages[1]); return x.code === H.code && x.host ? x : null; }, 20000);
    ok(!!B && !B.alarm.length, `… BOB stays, the host now, no row (${B ? (B.alarm.join(' | ') || 'none') : 'not the host'})`);
    await close();
  }
  // ---- S4 A HOST HANDOVER AT THE FINAL
  if (ONLY.includes('s4')) {
    section = 'S4 the handover at the final';
    await podium('roomgone4');
    await line(pages[0], false);
    const B = await until(async () => { const x = await look(pages[1]); return x.host ? x : null; }, 40000);
    ok(!!B, 'BOB claims the host while ALICE\'s line is down');
    await line(pages[0], true);
    await sleep(9000);
    const A = await look(pages[0]), B2 = await look(pages[1]);
    ok(A.code === H.code && !A.host, `ALICE back: still in the room, a guest now (${A.code}, host ${A.host})`);
    ok(!A.alarm.length && !B2.alarm.length, `… no RULES REFUSED row (ALICE: ${A.alarm.join(' | ') || 'none'}, quiet ${A.quiet.join(' | ') || 'none'} ${JSON.stringify(A.q)}; BOB: ${B2.alarm.join(' | ') || 'none'})`);
    await close();
  }
} catch (e) {
  await close(e).catch(() => {});
}
const bad = BOOK.filter(x => !x.ok);
for (const x of bad) console.log(`FAIL [${x.section}] ${x.what}`);
console.log(`e2e-room-gone: ${BOOK.length - bad.length}/${BOOK.length} checks`);
process.exit(bad.length ? 1 : 0);
