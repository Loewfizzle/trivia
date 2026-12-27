// BOT BLITZ P4D — THE PRIVATE TEST + THE KEPT RUNS on the emulators (/api, no browser; docs/botblitz.md "THE PRIVATE TEST" · "THE KEPT RUNS"): THE DOOR — a stranger, a wrong secret, an old one, a tester, a removed one
//   with the link still in his hand, all turned off, the ninth on one link, 30 wrong tries, a run that began before TURN OFF, a held one released after it, a tester's guest, a tester who tries for more — and every
//   run kept: once, counted / held / refused / left, a failing record costs no score, nobody but the owner reads them, 30 days + 200, never a log read by the pruning.
//   cd tests/integration && node --test botblitz-test.test.mjs        (the emulators running)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.MATCH_GAP_MS = '20000';
process.env.ADMIN_PIDS = '';
import './kit/suite-lock.mjs';
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { processReport, bbStart, bbEnd, reportableGame } from '../../api/report.js';
import { profileAction } from '../../api/profile.js';
import { adminAction } from '../../api/admin.js';
import { sweepKept } from '../../api/_lib/bbrun.js';
import { KEEP_MS, KEEP_N, OPEN_MS } from '../../api/_lib/bbrun-pure.js';
import { LINK_MAX, TRIES } from '../../api/_lib/gtest-pure.js';
import { heldList } from '../../api/_lib/held.js';
import { createRun, steer, step, isOver, resultOf, replay } from '../../js/games/botblitz/engine.js';
import { autopilot } from '../../js/games/botblitz/bot.js';
import { RULES } from '../../js/games/botblitz/tuning.js';
import { BOARD } from '../../js/games/botblitz/lines.js';
import { packLog, unpackLog, sealOf } from '../../js/games/botblitz/runlog.js';
import { lengthMs, STARTS } from '../../api/_lib/botblitz.js';

const NODES = ['profiles', 'uids', 'pstats', 'ppriv', 'pkeys', 'tags', 'rl', 'lb', 'results', 'audit', 'rooms', 'progress', 'seats', 'ffheld', 'switches', 'testAdmins', 'testBotblitzCounts', 'testReportAll', 'testHostTrustOff', 'pfr', 'gtest', 'bbrun'];
let clock = Date.UTC(2026, 11, 25, 18, 0, 0), codeN = 0; const tick = (ms = 60_000) => (clock += Math.round(ms));
let ben = '', link = '';
const admin = (action, o = {}) => adminAction('t-ben', { action, ...o }, clock), join = (uid, s, act = 'testJoin', ip = '') => profileAction(uid, { action: act, s }, ip, clock);
async function player(uid, name) { await profileAction(uid, { action: 'ensure', name, avatar: 'bolt', color: 'cyan' }, '', clock); return val(`uids/${uid}`); }
before(async () => { await ref('/').update(Object.fromEntries(NODES.map(n => [n, null]))); ben = await player('t-ben', 'BENNO'); process.env.ADMIN_PIDS = ben; });
after(async () => { await deleteApp(fb().app); });

async function room(uid, m, more = []) {
  const code = `T${String.fromCharCode(65 + Math.floor(codeN / 26) % 26)}${String.fromCharCode(65 + codeN % 26)}Z`; codeN++; const all = [uid, ...more];
  await ref(`rooms/${code}`).set({ meta: { hostId: uid, status: 'playing', createdAt: clock, activeAt: clock }, players: Object.fromEntries(all.map((u, i) => [u, { name: u.toUpperCase().slice(0, 11), color: 'cyan', avatar: 'bolt', joinedAt: i }])), game: { id: 'botblitz', matchId: m, mode: 'solo', phase: 'play', settings: {}, participants: { [uid]: true } } });
  return { code, m, uid };
}
function play(seed, wrong = 700) { const r = createRun({ seed }); while (!isOver(r)) { steer(r, autopilot(r, { from: r.cx, rate: 90, worst: r.t > wrong })); step(r); } return r; }
const parcel = (R, G, run, o = {}) => { const l = packLog(run.log), res = resultOf(run); return { bbEnd: R.m, code: R.code, l, t: res.ticks, w: sealOf(l, res), go: G.go, sd: G.seed, rs: G.rs, tk: G.tk, ...o }; };
const podium = R => ref(`rooms/${R.code}`).update({ 'game/phase': 'final', 'game/phaseStartAt': clock, [`game/results/${R.uid}`]: { s: 99, t: 5, p: 5, z: 1 }, [`night/${R.m}`]: { g: 'botblitz', at: clock, p: { [R.uid]: 0 }, n: { [R.uid]: 'X' } } });
const go = (R, o = {}) => bbStart(R.uid, { bbGo: R.m, code: R.code, rs: RULES, ...o }, clock), report = R => processReport(R.uid, { code: R.code, matchId: R.m }, clock).catch(e => ({ err: e.code || e.message }));
let mN = 0; const match = () => `tm${mN++}`;
/** GO → a run → END → the report; `mid` = what happens while it is still going, `late` ms after its end */
async function whole(uid, { mid = null, late = 700, end = {}, gone = false, wrong = 700, was = undefined } = {}) {
  const R = await room(uid, match()), G = await go(R, was ? { was } : {}); if (!G.ok) return { R, G }; const run = play(G.seed, wrong); if (mid) await mid(R, G); tick(lengthMs(run.t) + late); if (gone) await ref(`rooms/${R.code}`).remove();
  const e = await bbEnd(uid, parcel(R, G, run, end), clock); if (!gone) await podium(R); const rep = await report(R); tick(120_000); return { R, G, run, res: resultOf(run), e, rep, key: `${R.code}_${R.m}_bb` };
}
const row = (pid, W) => val(`bbrun/r/${pid}/${W.key || `${W.R.code}_${W.R.m}_bb`}`), best = async pid => ((await val(`pstats/${pid}/b/${BOARD}`)) || {}).a || 0;

test('THE LINK: the owner alone makes it; wrong, old, missing + off are one answer; a stranger is told nothing + his run is never counted', async () => {
  const bill = await player('t-bill', 'BILL'); assert.equal((await go(await room('t-bill', match()))).code, 'not_reportable', 'before the link: a stranger');
  await assert.rejects(adminAction('t-bill', { action: 'bbTestMake' }, clock), e => e.status === 403); await assert.rejects(adminAction('t-bill', { action: 'bbKept' }, clock), e => e.status === 403);
  const no = { ok: false, code: 'off' }; for (const s of [undefined, '', 'x', 'A'.repeat(32)]) { assert.deepEqual(await join('t-bill', s), no); assert.deepEqual(await join('t-bill', s, 'testLook'), no); }
  await ref('rl').remove(); const T = (await admin('bbTestMake')).test; link = T.link; assert.match(link, /^[A-Za-z0-9_-]{32}$/); assert.equal(T.left, LINK_MAX); assert.deepEqual(T.friends, []);
  assert.deepEqual(await join('t-bill', link.replace(/.$/, c => (c === 'A' ? 'B' : 'A'))), no); assert.equal((await profileAction('t-bill', { action: 'me' }, '', clock)).tests, undefined, 'not in: his phone hears nothing');
  assert.deepEqual(await profileAction('t-nobody', { action: 'testLook', s: link }, '', clock), { ok: true, g: 'botblitz' }, 'nobody yet: the link is on'); await assert.rejects(join('t-nobody', link), e => e.code === 'no_profile', 'JOIN needs a player');
  assert.deepEqual(await join('t-bill', link), { ok: true, g: 'botblitz', tests: ['botblitz'] }); assert.deepEqual((await profileAction('t-bill', { action: 'me' }, '', clock)).tests, ['botblitz']); assert.deepEqual(await join('t-bill', link), { ok: true, g: 'botblitz', tests: ['botblitz'] }, 'opened again: simply in');
  assert.deepEqual(await join('t-bill', 'A'.repeat(32)), { ok: true, g: 'botblitz', tests: ['botblitz'] }, 'in is in'); const S = (await admin('bbTest')).test; assert.deepEqual(S.friends.map(f => f.nm), ['BILL']); assert.equal(S.left, LINK_MAX - 1); assert.equal(S.friends[0].pid, bill);
  // (the owner opens his own link: nothing is written, no place is taken)
  assert.equal((await join('t-ben', link)).ok, true); assert.equal((await admin('bbTest')).test.friends.length, 1);
  const audit = JSON.stringify((await val('audit')) || {}); assert.ok(audit.includes('bbTestMake')); assert.ok(!audit.includes(link), 'the secret is in no audit line');
});

test('A TESTER is a tester of ONE game: his run counts on the same board; no admin, no radio, no other hidden game; a guest of his room stays outside', async () => {
  const bill = await val('uids/t-bill'), W = await whole('t-bill'); assert.equal(W.rep.status, 'counted', JSON.stringify(W.rep)); assert.equal(await best(bill), W.res.score);
  for (const a of ['stats', 'bbTest', 'bbKept', 'heldList', 'search']) await assert.rejects(adminAction('t-bill', { action: a }, clock), e => e.status === 403, a);
  const who = await adminAction('t-bill', { action: 'radioWho' }, clock).catch(e => ({ code: e.code })); assert.ok(!['owner', 'crew'].includes(who.role), JSON.stringify(who)); assert.equal((await adminAction('t-bill', { action: 'whoami' }, clock)).admin, false);
  const { GAMES } = await import('../../js/config.js'); for (const g of GAMES.filter(x => !x.playable && x.id !== 'botblitz')) assert.equal(await reportableGame(g.id, 't-bill'), false, g.id);
  await player('t-guest', 'GUEST'); const R = await room('t-bill', match(), ['t-guest']), G = await go(R); assert.equal(G.ok, true); assert.equal((await bbStart('t-guest', { bbGo: R.m, code: R.code, rs: RULES }, clock)).code, 'not_reportable'); assert.equal(await reportableGame('botblitz', 't-guest', { code: R.code, matchId: R.m }), false, 'the tester’s own run in the room opens nothing for a guest'); tick(STARTS.keepMs);
});

test('REMOVE: one friend goes + the link dies with him, the others stay; a new link lets the old one in no more; NINE on one link: the ninth hears “off”', async () => {
  await ref('rl').remove(); await player('t-kim', 'KIM'); assert.equal((await join('t-kim', link)).ok, true); const kim = await val('uids/t-kim'), S = (await admin('bbTestRemove', { pid: kim })).test; assert.equal(S.link, null); assert.deepEqual(S.friends.map(f => f.nm), ['BILL']);
  assert.deepEqual(await join('t-kim', link), { ok: false, code: 'off' }, 'the link is still in his hand'); assert.equal((await go(await room('t-kim', match()))).code, 'not_reportable'); assert.equal((await profileAction('t-kim', { action: 'me' }, '', clock)).tests, undefined);
  await player('t-kim2', 'KIMTWO'); assert.equal((await join('t-kim2', link)).ok, false, 'as a new player: no');
  const old = link; link = (await admin('bbTestMake')).test.link; assert.notEqual(link, old); await ref('rl').remove(); assert.equal((await join('t-kim', old)).ok, false); assert.equal((await go(await room('t-bill', match()))).ok, true, 'who is in stays in'); tick(STARTS.keepMs);
  for (let i = 0; i < LINK_MAX; i++) { await player(`t-f${i}`, `FRIEND${i}`); assert.equal((await join(`t-f${i}`, link)).ok, true, `friend ${i + 1}`); } await player('t-nine', 'NINTH'); assert.deepEqual(await join('t-nine', link, 'testLook'), { ok: false, code: 'off' }); assert.deepEqual(await join('t-nine', link), { ok: false, code: 'off' }, 'the ninth'); assert.equal((await go(await room('t-nine', match()))).code, 'not_reportable');
});

test('30 WRONG TRIES: after ten it is “slow down”, for the right one too; a fresh device at the same address is held as well', async () => {
  await ref('rl').remove(); await player('t-try', 'GUESSER'); const said = []; for (let i = 0; i < 30; i++) said.push((await join('t-try', `${'B'.repeat(30)}${String(i).padStart(2, '0')}`)).code); assert.equal(said.filter(c => c === 'off').length, TRIES.uid.max); assert.equal(said[29], 'slow_down'); assert.equal((await join('t-try', link)).code, 'slow_down');
  const ip = '203.0.113.9'; let n = 0; for (let i = 0; i < 60; i++) if ((await profileAction(`t-dev${i}`, { action: 'testLook', s: 'C'.repeat(32) }, ip, clock)).code === 'off') n++; assert.equal(n, TRIES.addr.max, 'one address, sixty devices'); await ref('rl').remove();
});

test('TURN OFF: everybody at once — a run that was still going, a log in the retry, a held one released after it: none is counted; what was there stays', async () => {
  const bill = await val('uids/t-bill'), was = await best(bill); await ref(`pstats/${bill}/b/${BOARD}/a`).set(1); const again = async () => { link = (await admin('bbTestMake')).test.link; await ref('rl').remove(); assert.equal((await join('t-bill', link)).ok, true); };
  const A = await whole('t-bill', { mid: () => admin('bbTestOff') }); assert.equal(A.rep.err, 'not_reportable', JSON.stringify(A.rep)); assert.equal((await row(bill, A)).st, 'shut'); assert.equal((await admin('bbTest')).test.friends.length, 0); assert.equal((await go(await room('t-bill', match()))).code, 'not_reportable');
  await again(); { const R = await room('t-bill', match()), G = await go(R), run = play(G.seed); tick(lengthMs(run.t) + 700); await ref(`rooms/${R.code}`).remove(); assert.equal((await bbEnd('t-bill', parcel(R, G, run), clock)).ok, true); await admin('bbTestOff'); const r = await report(R); assert.equal(r.status, 'would_count'); assert.equal((await row(bill, { R })).st, 'shut'); tick(120_000); }
  await again(); { const W = await whole('t-bill', { late: 7 * 60_000 }); assert.equal(W.rep.outcome.hd, 1, JSON.stringify(W.rep)); const k = await row(bill, W); assert.equal(k.st, 'held'); assert.equal(k.why, 'late'); const h = (await heldList()).find(x => x.pid === bill); assert.ok(h); await admin('bbTestOff'); await assert.rejects(adminAction('t-ben', { action: 'heldRelease', id: h.id }, clock), e => e.code === 'not_reportable'); assert.equal(await best(bill), 1);
    await again(); await adminAction('t-ben', { action: 'heldRelease', id: h.id }, clock); assert.equal(await best(bill), W.res.score, 'in again: the owner may release it'); assert.equal((await row(bill, W)).st, 'counted'); }
  assert.ok(was > 1); assert.ok(Object.keys((await val(`bbrun/r/${bill}`)) || {}).length >= 4, 'his kept runs stay');
});

test('THE SECOND REVIEW: nonsense instead of a secret or a match hangs nobody; six starts under one player, the best sent in under another = no run; a run is never paid to somebody who was not let in', async () => {
  const bad = { toString: 1, valueOf: 1 }; link = (await admin('bbTestMake')).test.link; await ref('rl').remove(); await player('t-bad', 'NOBODY'); for (const act of ['testLook', 'testJoin']) for (const s of [bad, [link], 7, null]) assert.deepEqual(await join('t-bad', s, act), { ok: false, code: 'off' }, act); await ref('rl').remove(); assert.equal((await join('t-bill', link)).ok, true);
  const quick = () => Promise.race([val('gtest/botblitz/k'), new Promise(r => { const t = setTimeout(() => r('hung'), 4000); t.unref(); })]); assert.equal(typeof await quick(), 'number', 'the next one is answered'); const Z = await whole('t-bill', { was: [bad, 5] }); assert.equal(Z.rep.status, 'counted'); assert.equal(typeof await quick(), 'number');
  tick(STARTS.keepMs); await ref('rl').remove(); const wear = async (uid, name) => { const pid = await val(`uids/${name}`); await ref(`uids/${uid}`).set(pid); return pid; }; await player('t-two', 'TWO'); assert.equal((await join('t-two', link)).ok, true); await player('t-hand', 'HAND');
  { const two = await wear('t-hand', 't-two'), R = await room('t-hand', match()), G = await go(R), R2 = await room('t-hand', match()); tick(1000); assert.equal((await go(R2)).ok, true, 'a second start'); const bill = await wear('t-hand', 't-bill'), run = play(G.seed), had = await best(bill); tick(lengthMs(run.t) + 700); await bbEnd('t-hand', parcel(R, G, run), clock); await podium(R); await report(R); const k = (await row(bill, { R })) || (await row(two, { R })); assert.equal(k.st, 'refused'); assert.equal(k.why, 'two at once'); assert.equal(await best(bill), had); tick(STARTS.keepMs); }
  const pal = await player('t-pal', 'PAL'); await ref(`pstats/${pal}/xp`).set(500);
  for (const gone of [false, true]) { const { payeeOf } = await import('../../api/_lib/profiles.js'); const bill = await wear('t-hand', 't-bill'), R = await room('t-hand', match()), G = await go(R), run = play(G.seed); assert.equal(G.ok, true); tick(lengthMs(run.t) + 700); if (gone) await ref(`rooms/${R.code}`).remove();
    // (the phone wore PAL's card as the run ended, and BILL's again as it asks: profiles.js#payeeOf pays PAL)
    await ref().update({ [`ppriv/${pal}/uids/t-hand`]: clock - 60_000, [`ppriv/${bill}/uids/t-hand`]: clock + 5000, [`ppriv/${bill}/was/t-hand`]: { pid: pal, at: clock + 5000 } }); assert.equal(await payeeOf('t-hand', clock - 1000), pal, 'the rig'); const e = await bbEnd('t-hand', parcel(R, G, run), clock); if (!gone) { await podium(R); const r = await report(R); assert.equal(r.err, 'not_reportable', JSON.stringify(r)); } else assert.equal(e.code, 'not_reportable'); assert.equal(await best(pal), 0); assert.ok(!Object.values((await val(`bbrun/r/${pal}`)) || {}).some(x => x.st === 'counted')); await ref(`ppriv/${bill}/was/t-hand`).remove(); tick(STARTS.keepMs); }
  { const R = await room('t-bill', match()), G = await go(R); tick(60_000); await bbEnd('t-bill', parcel(R, G, play(G.seed), { l: 'A'.repeat(150_000) }), clock); await podium(R); await report(R); const bill = await val('uids/t-bill'), k = await row(bill, { R }); assert.equal(k.st, 'refused'); assert.equal(k.lb, 0, 'a junk log is not kept'); tick(STARTS.keepMs); }
});

test('EVERY RUN IS KEPT, once: the row opens at GO, closes at END; counted, refused, left (with the second he was at); the saved file replays to the same scores', async () => {
  await ref('bbrun').remove(); await ref('rl').remove(); tick(STARTS.keepMs); const bill = await val('uids/t-bill');
  const R = await room('t-bill', match()), G = await go(R); { const o = await row(bill, { R }); assert.deepEqual([o.st, o.n, o.go, o.sd, o.rs, o.cm], ['open', 1, clock, G.seed, RULES, 'local']); } assert.equal((await go(R)).ok, true, 'asked again at once'); assert.equal(Object.keys(await val(`bbrun/r/${bill}`)).length, 1, 'one row');
  tick(STARTS.keepMs); const W = await whole('t-bill', { was: [R.m, 1234], wrong: 5000, end: { ph: { k: 'iPhone 18.7', w: 390, h: 844, q: 2, f: 16.7, m: 42.123, s: 3210, lo: 1, ba: 1, evil: 'x'.repeat(900) } } }); assert.equal(W.rep.status, 'counted'); { const o = await row(bill, { R }); assert.equal(o.st, 'left'); assert.equal(o.lt, 1234); }
  const k = await row(bill, W); assert.equal(k.st, 'counted'); assert.equal(k.n, 2); assert.deepEqual([k.sc, k.t, k.pk], [W.res.score, W.res.ticks, W.res.peak]); assert.equal(k.army.length, Math.floor(W.res.ticks / 3600)); assert.ok(k.gates > 0 && k.right <= k.gates); assert.ok(k.end.what); assert.equal(k.end.by, W.res.by); assert.deepEqual(k.ph, { k: 'iPhone 18.7', w: 390, h: 844, q: 2, f: 16.7, m: 42.1, s: 3210, lo: 1, ba: 1 }); assert.equal(k.l, undefined, 'the row holds no log');
  await report(W.R); assert.deepEqual(await row(bill, W), k, 'the report again: nothing moves'); assert.equal(await val(`bbrun/l/${bill}/${W.key}`), packLog(W.run.log));
  const B = await whole('t-bill', { late: -3500 }); { const o = await row(bill, B); assert.equal(o.st, 'refused'); assert.equal(o.why, 'too fast'); } const off = await whole('t-bill', { gone: true }); assert.equal((await row(bill, off)).st, 'counted', 'no signal at the end: the ticket');
  // (a late END still closes a LEFT one)
  { const Q = await room('t-bill', match()), H = await go(Q), run = play(H.seed); tick(lengthMs(run.t) + 500); await go(await room('t-bill', match())); assert.equal((await row(bill, { R: Q })).st, 'left'); await bbEnd('t-bill', parcel(Q, H, run), clock); await podium(Q); await report(Q); assert.equal((await row(bill, { R: Q })).st, 'counted'); }
  tick(OPEN_MS + 1000); await ref('testAdmins').remove(); const T = (await admin('bbTest')).test, L = T.lines.find(x => x.nm === 'BILL'); assert.equal(L.id, 'A'); assert.equal(L.left, 2, 'the last one never ended: LEFT after 30 minutes'); assert.equal(L.runs, 3); assert.ok(L.typ > 0 && L.best >= L.typ && L.top >= W.res.score && L.ends);
  const P = (await admin('bbKept')).kept; assert.equal(P.next, null); assert.equal(P.of, 6); assert.equal(P.rows.length, 6); const text = JSON.stringify(P); for (const bad of [bill, ben, 't-bill', link, W.G.tk, W.R.code, W.R.m]) assert.ok(!text.includes(bad), `in the saved file: ${bad}`);
  for (const r of P.rows.filter(x => x.sc)) { const again = resultOf(replay({ seed: r.sd, log: unpackLog(r.l), until: r.t })); assert.deepEqual([again.score, again.ticks, again.by], [r.sc, r.t, r.end.by]); }
  // (in pages: the same rows, each once · a row costs 1500 letters + its log, and how long the logs are is chance: six rows need at least two pages of 6000 and three of 3000, whatever they hold)
  const { keptPage } = await import('../../api/_lib/bbrun.js');
  for (const [page, least] of [[6000, 2], [3000, 3]]) { const all = []; let at = 0, pages = 0; do { const q = await keptPage(ben, at, clock, page); all.push(...q.rows); at = q.next; pages++; } while (at != null); assert.ok(pages >= least, `${pages} pages of ${page}`); assert.deepEqual(all, P.rows); }
});

test('A FAILING RECORD NEVER COSTS A SCORE · 30 days, 200 a player, and the pruning never reads a log', async () => {
  const bill = await val('uids/t-bill'), db = fb().db, real = db.ref; tick(STARTS.keepMs); await ref(`pstats/${bill}/b`).remove();
  db.ref = function (p) { if (String(p || '').startsWith('bbrun')) throw new Error('the record is broken'); return real.call(this, p); }; let W; const warn = console.warn; console.warn = () => {}; try { W = await whole('t-bill'); } finally { db.ref = real; console.warn = warn; } assert.equal(W.rep.status, 'counted'); assert.equal(await best(bill), W.res.score); assert.equal(await row(bill, W), null);
  await ref('bbrun').remove(); const x = {}, r = {}, l = {}; for (let i = 0; i < KEEP_N + 5; i++) { x[`k${i}`] = clock - i * 1000; r[`k${i}`] = { st: 'counted', go: clock - i * 1000 }; l[`k${i}`] = 'AAAA'; } await ref('bbrun').set({ x: { [bill]: x, p22222222222: { old: clock - KEEP_MS - 1, fresh: clock } }, r: { [bill]: r, p22222222222: { old: { st: 'left' }, fresh: { st: 'open' } } }, l: { [bill]: l, p22222222222: { old: 'A' } }, n: { [bill]: { n: 300, k: 'k0', at: 1 } } });
  const read = []; db.ref = function (p) { const R = real.call(this, p); if (/^bbrun\/l/.test(String(p || ''))) read.push(p); return R; }; let gone; try { gone = await sweepKept({ now: clock }); } finally { db.ref = real; } assert.deepEqual(read, [], 'no log was read'); assert.equal(gone.n, 6);
  for (const w of ['x', 'r', 'l']) { assert.equal(Object.keys(await val(`bbrun/${w}/${bill}`)).length, KEEP_N); assert.equal(await val(`bbrun/${w}/p22222222222/old`), null); } assert.equal(await val(`bbrun/r/${bill}/k${KEEP_N}`), null); assert.ok(await val('bbrun/x/p22222222222/fresh')); assert.equal((await sweepKept({ now: clock })).n, 0, 'once a day');
});
