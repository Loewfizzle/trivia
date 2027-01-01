// THE DAILIES ON A PHONE (PHONE BEHAVIOUR — BUG HUNT, Dec 23 2026 — docs/games/passes/phone-bug-hunt.md): the five dailies nobody had tested in the middle of a
// run — JAYWALK · HIGH RISE · FREEFALL · SIDEWAYS · BREACH — on the REAL app, each phone with a line of its own (kit/oc-solo-rig.mjs — THE LINE):
//   END    the signal goes in the run's last seconds and stays away longer than the phone's own tries (45 s), then comes back — nobody touches the
//          phone: the end card shows THE SERVER's result by itself, the run counted once
//   MID    the signal gone in the middle for 10 s, 1 min + 2 min (--gap s,…), the run played on through it: all of it counts (over 75 s = THE DROPPED SIGNAL's window: the card says where it ended)
//   AWAY   the phone is locked in the run with no pause left (JAYWALK: any lock) and the signal goes with it; woken while the line is still down:
//          the run's result still comes, by itself
//   BACK   locked 5 s (--lock s) in the run, woken with the signal still away for 14 s more (a phone's radio): the run GOES ON, one pause spent
//   LOST   the FINISH itself is lost twice while the socket is fine: asked again by itself · ANSWER the START's answer is lost: the same try, nothing spent
//   DEAF   … lost three times over: the card says COULDN'T START, the next tap is the same START · SECOND try 2 keeps the screen on too
//   SLOW   a very slow line (1.3 s each way) on the way back · LATE every START's answer 4 s late: ONE pause spent, what is played after it counts
//   LONG   SIDEWAYS: a pause over ten minutes = the try is over, and its card says so
//   GONE   the phone throws the page away in the run; opened again: the ticket's run goes on where it stood
//   AWAKE  the screen is kept on from the run's start to its end, and let go when it is left (every daily)
//   node e2e-phone-dailies.mjs [--base http://localhost:5176] [--only end-jaywalk,back-freefall,…] [--browser webkit] [--lock 60]
//   the server: DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=sideways,jaywalk node scripts/serve.mjs 5176 --emu   (+ the emulators)
import { ocRig } from './kit/oc-solo-rig.mjs';
import { planned } from './kit/planned.mjs';
import { settle } from './kit/settle.mjs';
import { INIT, D, tapOn, open, play, cardOf } from './kit/phone-dailies.mjs';
import { streakDay, dayOf, dayNum } from '../../js/core/streak.js';
import { FRAMES as F } from '../../js/games/breach/frames.js';
import { fitOf } from '../../js/games/breach/fit.js';
import { lengthOf } from '../../js/games/breach/engine.js';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5176'), BROWSER = opt('browser', 'chromium'), ONLY = opt('only', '').split(',').filter(Boolean), LOCK = Number(opt('lock', '5')) * 1000, GAPS = opt('gap', '10,60,120').split(',').map(Number);
const MINE = { jaywalk: 'window.__jwGame.state().best', highrise: 'window.__hiDaily.state().floor', freefall: 'window.__ffDaily.state().floor', sideways: 'window.__swDailyStage.run().car.corners' };
const t0 = Date.now(), results = [];
planned('e2e-phone-dailies', 174, () => results.length, { part: ONLY.length > 0 || BROWSER !== 'chromium' });
const { browser, sleep, dbGet, ok, phone, S } = await ocRig({ gl: true, BASE, BROWSER, results, t0 });
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
const day = () => streakDay(Date.now());
const put = (path, v) => fetch(`http://127.0.0.1:9000/${path}.json?ns=demo-arcade-default-rtdb`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) });

const rec = (g, pid) => dbGet(`dly/${g}/${day()}/r/${pid}`);
const pidOf = async P => { const uid = await P.ev('window.__arcade.state.uid'); return settle(() => dbGet(`uids/${uid}`), v => !!v, 60_000, 250); };
async function start(name, g, before = null) {
  const d = D[g], P = await phone(name, {}, { q: d.q, init: [INIT] });
  if (before) before(P);
  P.pid = await pidOf(P);
  await put(`ppriv/${P.pid}/at`, Date.now() - 30 * 86_400_000);   // (a member of a month: its day counts)
  await play(P, g);
  return P;
}
const shot = async (P, n) => { if (process.env.SHOTS) await P.p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }).catch(() => {}); };
/** the card with the server's number, by itself */
async function resultComes(P, g, tag, ms = 90_000) {
  const c = await settle(() => cardOf(P, g), v => !!v && v.v != null, ms, 300), r = await rec(g, P.pid);
  ok(!!c && c.v != null, `${tag}: the end card shows the server's result by itself (${c ? c.text.slice(0, 90) : 'no card at all'})`);
  ok(r != null && r > 0, `${tag}: the run is counted (${r})`);
}
const jobs = [];
const on = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(`${o}-`));
const job = (k, f) => { if (on(k)) jobs.push([k, f]); };

for (const g of ['jaywalk', 'highrise', 'freefall', 'sideways']) {
  const d = D[g], T = g.toUpperCase();
  job(`end-${g}`, async () => {
    const P = await start(`E${g}`, g);
    await d.kill(P); P.cut(); log(`${T} END: the signal goes`);
    if (!await P.waitFor(`!!(${d.over}) || !!document.querySelector('${d.card}')`, 120_000)) throw new Error('the run never ended');
    await sleep(45_000);
    const mid = await cardOf(P, g); log(`   ${T} END, the line down: ${JSON.stringify(mid)}`);
    ok(!!mid && !/undefined|null|NaN/.test(mid.text), `END ${T}: while there is no signal the card says so (${mid && mid.text.slice(0, 80)})`);
    await shot(P, `end-${g}-down`);
    await P.back(); log(`${T} END: the signal is back`);
    await resultComes(P, g, `END ${T}`);
    await shot(P, `end-${g}-back`);
    ok(!P.errs.length, `END ${T}: no page errors ${P.errs.join(' | ').slice(0, 200)}`);
    return P;
  });
  for (const gap of GAPS) job(`mid-${g}-${gap}`, async () => {
    const P = await start(`I${g}`, g), own = MINE[g];
    P.cut(); log(`${T} MID: the signal goes for ${gap} s, the run is played on`);
    let last = 0; const end = Date.now() + gap * 1000;
    while (Date.now() < end && !await P.ev(`!!(${d.over})`)) { last = await P.ev(own); await sleep(250); }
    await shot(P, `mid-${g}-${gap}-down`);
    const alive = !await P.ev(`!!(${d.over})`); await P.back(); log(`   ${T} MID: back after ${gap} s, ${alive ? 'still in play' : 'the run ended meanwhile'} at ${last}`);
    if (alive) { await sleep(5000); await d.kill(P); }
    if (!await P.waitFor(`!!(${d.over}) || !!document.querySelector('${d.card}')`, 120_000)) throw new Error('the run never ended');
    last = await P.ev(own);
    const c = await settle(() => cardOf(P, g), v => !!v && v.v != null, 90_000, 300);
    ok(!!c && (Number(c.v) === last || (gap > 75 && Number(c.v) < last && /ENDED WHERE THE SIGNAL DROPPED/.test(c.text))), `MID ${T} ${gap} s: everything played with no signal counts — or the card says why not (${last} on the phone, ${c && c.v} on the card: ${c ? c.text.slice(0, 80) : ''})`);
    ok((await rec(g, P.pid)) > 0 && !P.errs.length, `MID ${T} ${gap} s: counted, no page errors ${P.errs.join(' | ').slice(0, 200)}`);
    await shot(P, `mid-${g}-${gap}`); return P;
  });
  job(`away-${g}`, async () => {
    const P = await start(`A${g}`, g);
    // (every pause spent first: this lock ends the run)
    if (d.leg) await P.ev(([l]) => { const L = eval(l); void L; }, [d.leg]);
    for (let i = 0; d.leg && i < 4; i++) {
      const L = await P.ev(d.leg); if (!L || d.holds(L) <= 0) break;
      await P.ev('window.__vis(true)'); await sleep(700); await P.ev('window.__vis(false)');
      const n = await P.ev(d.at);
      if (!await P.waitFor(`${d.st} === 'live' && ${d.at} > ${n}`, 60_000)) throw new Error(`pause ${i + 1} never went on (${await P.ev(d.st)})`);
    }
    if (await P.ev(`!!(${d.over})`)) throw new Error('the run ended before the last lock');
    P.line.lose = { re: /"finish"/, n: 1 };   // (a phone's radio stops a moment after the lock: the finish it sends then never arrives)
    await P.ev('window.__vis(true)'); await sleep(1500); P.cut(); log(`${T} AWAY: locked, then the signal gone`);
    await sleep(15_000);
    await P.ev('window.__vis(false)'); await sleep(6000); await P.back(); log(`${T} AWAY: woken, then the signal`);
    await resultComes(P, g, `AWAY ${T}`);
    await shot(P, `away-${g}`);
    return P;
  });
  // the FINISH itself lost twice on the way (the socket is fine): asked again, by itself
  job(`lost-${g}`, async () => {
    const P = await start(`L${g}`, g);
    P.line.lose = { re: /"finish"/, n: 2 }; await d.kill(P); log(`${T} LOST: the finish will be lost twice`);
    await resultComes(P, g, `LOST ${T}`); ok(P.line.lose.n === 0, `LOST ${T}: both were lost`); ok(await P.waitFor('window.__wl.held === 0', 5000), `LOST ${T}: the screen may sleep at the end card`);
    return P;
  });
  // the START's ANSWER lost (the server opened the try): asked again at once, the same try, nothing spent
  job(`answer-${g}`, async () => {
    const P = await start(`N${g}`, g, P0 => { P0.line.lose = { re: /"start"/, n: 1, answer: true }; });
    const r = await dbGet(`dly/${g}/${day()}/p/${P.pid}`), tries = r && r.t ? Object.values(r.t) : null, legs = tries ? tries[tries.length - 1].l : r && r.l;
    ok(P.line.lose.n === 0 && !!r && (!tries || tries.length === 1) && (!legs || Object.keys(legs).length === 1), `ANSWER ${T}: the same try, nothing spent (${JSON.stringify(r).slice(0, 160)})`);
    return P;
  });
  // … lost three times over (the card says COULDN'T START): the next tap on START is the same START
  job(`deaf-${g}`, async () => {
    const P = await phone(`Q${g}`, {}, { q: d.q, init: [INIT] }); P.pid = await pidOf(P);
    P.line.lose = { re: /"start"/, n: 3, answer: true };
    await open(P, g); if (!await P.waitFor(`!!(${d.ready})`, 90_000)) throw new Error('its first screen never came');
    const said = () => P.ev("/COULDN.T START/.test((document.querySelector('.dy-run') || document.body).innerText)");
    for (let i = 0; i < 6 && !await said(); i++) { await d.start(P).catch(() => {}); await settle(said, v => v, 6000, 200); }
    ok(await said() && P.line.lose.n === 0, `DEAF ${T}: three answers lost, the card says so`);
    const r0 = await dbGet(`dly/${g}/${day()}/p/${P.pid}`); ok(!!r0 && !r0.e, `DEAF ${T}: the run is open on the server`);
    await P.ev("import('/js/store.js').then(m => m.setState({ daily: null }))"); await P.waitFor("!document.querySelector('.dy-run')", 15_000);
    await play(P, g);
    const r = await dbGet(`dly/${g}/${day()}/p/${P.pid}`), tries = r && r.t ? Object.values(r.t) : null, legs = tries ? tries[tries.length - 1].l : r && r.l;
    ok(!!r && (!tries || tries.length === 1) && (!legs || Object.keys(legs).length === 1), `DEAF ${T}: START again = the same run, nothing spent (${JSON.stringify(r).slice(0, 160)})`);
    return P;
  });
  // the SECOND try keeps the screen on too (its START answers the day's score so far)
  if (g !== 'highrise') job(`second-${g}`, async () => {
    const P = await start(`Y${g}`, g); await d.kill(P); await resultComes(P, g, `SECOND ${T}`);
    ok(await P.waitFor('window.__wl.held === 0', 5000), `SECOND ${T}: the screen may sleep at the first try's card`);
    await P.ev(q => { const b = [...document.querySelectorAll(`${q} button`)].find(x => /TRY AGAIN|PLAY AGAIN/.test(x.innerText)); b.scrollIntoView(); b.click(); }, [d.card]);
    for (let i = 0; i < 5; i++) { if (await P.waitFor('window.__wl.held === 1', 6000)) break; await d.start(P).catch(() => {}); }
    const r = await dbGet(`dly/${g}/${day()}/p/${P.pid}`);
    ok((await P.ev('window.__wl.held')) === 1 && Object.keys(r.t || {}).length === 2, `SECOND ${T}: the screen is kept on in the second try`);
    return P;
  });
  if (g !== 'jaywalk') job(`slow-${g}`, async () => {
    const P = await start(`S${g}`, g), h0 = d.holds(await P.ev(d.leg)), n = await P.ev(d.at);
    await P.ev('window.__vis(true)'); await sleep(1500); P.line.delay = 1300; await P.ev('window.__vis(false)'); log(`${T} SLOW: woken on a very slow line`);
    ok(await P.waitFor(`${d.st} === 'live' && ${d.at} > ${n}`, 60_000), `SLOW ${T}: the run goes on (${await P.ev(d.st)})`);
    const L = await P.ev(d.leg); ok(!!L && d.holds(L) === h0 - 1, `SLOW ${T}: one pause spent (${h0} → ${L && d.holds(L)})`);
    return P;
  });
  // every START's answer comes 4 s after the server gave it: one pause spent all the same, and what is played after it counts
  if (g !== 'jaywalk') job(`late-${g}`, async () => {
    const P = await start(`T${g}`, g), h0 = d.holds(await P.ev(d.leg)), n = await P.ev(d.at);
    await P.ev('window.__vis(true)'); await sleep(1500); P.line.late = { re: /"start"/, ms: 4000 }; await P.ev('window.__vis(false)'); log(`${T} LATE: woken, every answer 4 s late`);
    const went = await P.waitFor(`${d.st} === 'live' && ${d.at} > ${n}`, 60_000); await sleep(3000);
    ok(went && !(await P.ev(`!!(${d.over})`)), `LATE ${T}: the run goes on (${await P.ev(d.st)} · ${n} → ${await P.ev(d.at)})`);
    const L = await P.ev(d.leg); ok(!!L && d.holds(L) === h0 - 1, `LATE ${T}: one pause spent (${h0} → ${L && d.holds(L)})`);
    const m = await P.ev(d.score || d.at); await d.kill(P); await resultComes(P, g, `LATE ${T}`);
    const c = await cardOf(P, g); ok(!!c && c.v >= m, `LATE ${T}: what was played after the pause counts (${m} → ${c && c.v})`);
    return P;
  });
  if (g !== 'jaywalk') job(`back-${g}`, async () => {
    const P = await start(`B${g}`, g), h0 = d.holds(await P.ev(d.leg));
    await P.ev('window.__vis(true)'); await sleep(400); P.cut(); await sleep(LOCK);
    const n = await P.ev(d.at);
    await P.ev('window.__vis(false)'); log(`${T} BACK: woken, no signal yet`);
    await sleep(14_000); const said = await P.ev("(document.querySelector('.dy-run') || {}).innerText || ''"); await shot(P, `back-${g}-down`);
    log(`   ${T} says: ${said.replace(/\s+/g, ' ').slice(0, 200)}`);
    await P.back();
    ok(await P.waitFor(`${d.st} === 'live' && ${d.at} > ${n}`, 60_000), `BACK ${T}: the run goes on by itself (${await P.ev(d.st)} · ${n} → ${await P.ev(d.at).catch(() => '?')})`);
    ok(!(await P.ev("/STILL PAUSED|STILL HELD|CHECK YOUR SIGNAL/.test((document.querySelector('.dy-run') || {}).innerText || '')")), `BACK ${T}: nothing stands over the run any more`);
    const L = await P.ev(d.leg); ok(!!L && d.holds(L) === h0 - 1, `BACK ${T}: one pause spent (${h0} → ${L && d.holds(L)})`);
    await shot(P, `back-${g}`);
    return P;
  });
  // LONG   SIDEWAYS' own rule: a pause over ten minutes = the try is over, scored as it stood — its card says why. (The run's clock moved eleven minutes back.)
  if (g === 'sideways') job('long-sideways', async () => {
    const P = await start('Lsideways', g), T0 = `dly/sideways/${streakDay(Date.now())}`, ago = 11 * 60_000;
    await P.ev('window.__vis(true)');
    const uid = await P.ev(`${S}.uid`), W = `${T0}/w/${uid}/0`, tr = `${T0}/p/${P.pid}/t/0`;
    const n = await settle(() => dbGet(W), v => !!v && Object.values(v.c || {}).some(c => String(c.s).includes('!')), 15_000, 250);
    await put(W, { ...n, go: n.go - ago, z: n.z - ago, c: Object.fromEntries(Object.entries(n.c).map(([x, c]) => [x, { ...c, at: c.at - ago }])) });
    const r = await dbGet(tr); await put(tr, { ...r, go: r.go - ago, z: r.z - ago });
    await P.ev('window.__vis(false)');
    ok(await P.waitFor("/PAUSED OVER 10 MINUTES/.test((document.querySelector('.dy-run .dy-sw-end') || {}).innerText || '')", 30_000), `LONG SIDEWAYS: the card says why the try is over (${(await P.ev("(document.querySelector('.dy-run .dy-sw-end') || {}).innerText || ''")).replace(/\s+/g, ' ').slice(0, 120)})`);
    ok(await P.waitFor("/TRIES LEFT/.test((document.querySelector('.dy-run .dy-sw-end') || {}).innerText || '')", 5000), 'LONG SIDEWAYS: … and the next try is there');
    await shot(P, 'long-sideways'); return P;
  });
  job(`gone-${g}`, async () => {
    const P = await start(`G${g}`, g), n = d.at ? await P.ev(d.at) : 0;
    // (a phone hides the page first; it throws it away later, while nobody looks)
    await P.ev('window.__vis(true)'); await sleep(1500); await P.p.close({ runBeforeUnload: false }); log(`${T} GONE: the page thrown away`);
    P.p = await P.ctx.newPage(); P.p.on('pageerror', e => P.errs.push(e.message));
    P.ev = (js, arg) => P.p.evaluate(js, arg);
    P.waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await P.p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(100); } return false; };
    await sleep(3000); await P.p.goto(P.url);
    if (!await P.waitFor('!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && !!window.__arcade.state.uid', 60_000)) throw new Error('the page never came back');
    if (g === 'jaywalk') {
      const t = await settle(() => P.ev(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true })).then(t => (t.tries || {}).jaywalk || null)), v => !!v && v.used === 1 && !v.open, 60_000, 500);
      ok(!!t && t.used === 1 && !t.open && (await rec(g, P.pid)) > 0, `GONE JAYWALK: the try is scored as it stood (${JSON.stringify(t).slice(0, 120)})`);
    } else {
      await play(P, g).catch(e => log(`   ${e.message}`));
      ok(await P.waitFor(`${d.st} === 'live' && ${d.at} >= ${n}`, 30_000), `GONE ${T}: the run goes on where it stood (${n} → ${await P.ev(d.at).catch(() => '?')})`);
    }
    return P;
  });
}
// BREACH (one try, one free return — its log goes up at every cleared layer and at its end, over /api): the same line under its last seconds
{
  const H = 'window.__breachDaily.hook()', g = 'breach', T = 'BREACH';
  const st = P => P.ev(`(() => { const L = ${H}, s = L.state(); return { phase: s.phase, round: s.round, idx: s.idx, end: s.end, returns: s.returns, code: s.code.slice(), mode: L.mode(), saved: L.saved() }; })()`);
  const key = async (P, k) => { const f = fitOf(390, 844, F, { top: 0, bottom: 0 }), K = F.keys[k]; await P.p.touchscreen.tap(f.left + (K.x + K.w / 2) * f.k, f.top + (K.y + K.h / 2) * f.k); };
  const input = (P, round, ms = 40_000) => P.waitFor(`(() => { const s = ${H}.state(); return s.round === ${round} && s.phase === 'input'; })()`, ms);
  const layer = async (P, round) => { if (!await input(P, round)) throw new Error(`layer ${round + 1} never came (${JSON.stringify(await st(P)).slice(0, 200)})`); const s = await st(P); for (let i = 0; i < lengthOf(round); i++) { await key(P, s.code[i]); await sleep(330); } };
  const upTo = async (P, n) => {
    P.pid = await pidOf(P); await put(`ppriv/${P.pid}/at`, Date.now() - 30 * 86_400_000);
    await open(P, g);
    if (!await P.waitFor(`!!(window.__breachDaily && window.__breachDaily.hook && document.querySelector('.br-daily .br-stage.is-ready[data-load-step=ready]'))`, 90_000)) throw new Error('its terminal never came');
    await sleep(500); await P.p.touchscreen.tap(195, 420); await P.waitFor("!document.querySelector('.br-intro')", 15_000); await sleep(300);   // (THE INTRO: a tap skips it)
    await P.p.touchscreen.tap(195, 785);
    for (let r = 0; r < n; r++) await layer(P, r);
    if (!await input(P, n)) throw new Error('the last layer never came');
  };
  const reopen = async P => {
    await P.p.close({ runBeforeUnload: false }); P.line.dead = false;
    P.p = await P.ctx.newPage(); P.ev = (js, arg) => P.p.evaluate(js, arg);
    P.waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await P.p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(100); } return false; };
    await P.p.goto(P.url); await P.waitFor('!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && !!window.__arcade.state.uid', 60_000);
  };
  /** the locked screen with THE SERVER's numbers, by itself */
  const locked = async (P, tag, layerN) => {
    const s = await settle(() => st(P).catch(() => null), v => !!v && v.mode === 'locked' && !!v.saved && !v.saved.own, 90_000, 400), r = await rec(g, P.pid);
    ok(!!s && !!s.saved && !s.saved.own && s.saved.layer === layerN, `${tag}: the locked screen shows the server's result by itself (${s && JSON.stringify(s.saved).slice(0, 140)})`);
    ok(r != null && r > 0, `${tag}: the run is counted (${r})`);
  };
  job('end-breach', async () => {
    const P = await phone('Ebreach', {}, { init: [INIT] }); await upTo(P, 2);
    P.cut(); log(`${T} END: the signal goes, then a wrong key`); const s = await st(P); await key(P, (s.code[0] + 1) % 6);
    await sleep(45_000); const mid = await P.ev("(document.querySelector('.dy-run') || {}).innerText || ''"); await shot(P, 'end-breach-down');
    ok(/NO SIGNAL/.test(mid), `END ${T}: while there is no signal the screen says so (${mid.replace(/\s+/g, ' ').slice(0, 120)})`);
    await P.back(); log(`${T} END: the signal is back`); await locked(P, `END ${T}`, 3); await shot(P, 'end-breach-back');
    ok(!/NO SIGNAL/.test(await P.ev("(document.querySelector('.dy-run') || {}).innerText || ''")), `END ${T}: … and nothing says no signal any more`);
    return P;
  });
  job('left-breach', async () => {   // (the player goes back to the dailies while the line is down: the result still lands, by itself)
    const P = await phone('Fbreach', {}, { init: [INIT] }); await upTo(P, 2);
    P.cut(); const s = await st(P); await key(P, (s.code[0] + 1) % 6); await sleep(20_000);
    await P.ev("import('/js/store.js').then(m => m.setState({ daily: null }))"); log(`${T} LEFT: the run is over, the screen left, no signal`); await sleep(8000); await P.back();
    const r = await settle(() => rec(g, P.pid), v => v > 0, 60_000, 500), p = await dbGet(`dly/${g}/${day()}/p/${P.pid}`);
    ok(r > 0 && !!(p && p.e), `LEFT ${T}: the run is counted all the same (${r})`);
    return P;
  });
  job('gone-breach', async () => {   // (… and the phone throws the page away with the end still unsent: opened again, the SAME end — never a layer played twice)
    const P = await phone('Gbreach', {}, { init: [INIT] }); await upTo(P, 2);
    P.cut(); const s = await st(P); await key(P, (s.code[0] + 1) % 6); await sleep(6000);
    log(`${T} GONE: the page thrown away, its end unsent`); await reopen(P);
    await open(P, g); await locked(P, `GONE ${T}`, 3);
    return P;
  });
  // the page thrown away in the MIDDLE of a layer (hidden first, as a phone does it — its LEAVE heard, or lost with the signal): the round plays again, ONE return used
  for (const lost of [false, true]) job(`thrown-breach${lost ? '-lost' : ''}`, async () => {
    const P = await phone(lost ? 'Vbreach' : 'Tbreach', {}, { init: [INIT] }), tag = `THROWN ${T}${lost ? ' (no signal)' : ''}`; await upTo(P, 2);
    if (lost) P.cut();
    await P.ev('window.__vis(true)'); await sleep(1500); await reopen(P); await open(P, g);
    const up = await input(P, 2, 60_000), s = await st(P).catch(() => null);
    ok(up && s.returns === 1 && !s.end, `${tag}: the round plays again, its one return used (${s && JSON.stringify({ ...s, code: undefined }).slice(0, 200)} · ${JSON.stringify(await dbGet(`dly/${g}/${day()}/p/${P.pid}`)).slice(0, 300)})`);
    return P;
  });
  // locked BETWEEN two layers, the cleared one's checkpoint lost with the signal: woken with the signal back at once, or 4 s later — the next layer plays, ONE return used
  for (const late of [false, true]) job(`between-breach${late ? '-late' : ''}`, async () => {
    const P = await phone(late ? 'Mbreach' : 'Hbreach', {}, { init: [INIT] }), tag = `BETWEEN ${T}${late ? ' (the signal 4 s late)' : ''}`; await upTo(P, 1);
    const s0 = await st(P); for (let i = 0; i < lengthOf(1); i++) { if (i === lengthOf(1) - 1) P.cut(); await key(P, s0.code[i]); await sleep(i === lengthOf(1) - 1 ? 0 : 330); }
    if (!await P.waitFor(`${H}.state().phase === 'clear'`, 3000)) throw new Error('never between two layers');
    await P.ev('window.__vis(true)'); await sleep(9000); if (!late) await P.back(); await sleep(300); await P.ev('window.__vis(false)'); if (late) { await sleep(4000); await shot(P, 'between-breach'); await P.back(); }
    const up = await input(P, 2, 40_000), s = await st(P); ok(up && s.returns === 1 && !s.end, `${tag}: the next layer plays, one return used (${JSON.stringify({ ...s, code: undefined }).slice(0, 200)})`);
    return P;
  });
  job('away-breach', async () => {
    const P = await phone('Abreach', {}, { init: [INIT] }); await upTo(P, 2);
    await P.ev('window.__vis(true)'); await sleep(5000); await P.ev('window.__vis(false)'); log(`${T} AWAY: the free return`);
    if (!await input(P, 2)) throw new Error('the round never came back'); await sleep(1500);
    ok((await st(P)).returns === 1, `AWAY ${T}: locked 5 s — the round plays again, its one return used`);
    P.cut(); await P.ev('window.__vis(true)'); await sleep(20_000); await P.ev('window.__vis(false)'); await sleep(5000); await P.back(); log(`${T} AWAY: the second lock without a signal, woken, then the signal`);
    await locked(P, `AWAY ${T}`, 3);
    return P;
  });
}
for (const [id, at] of [['password', '.dy-run .pw-screen, .dy-run [class*="pw-"]'], ['coastclear', '.dy-run [class*="cc-"]'], ['glow', '.dy-run .gl-host'], ['breach', '.dy-run .br-daily'], ['jaywalk', '.dy-run .jw-game'], ['highrise', '.dy-run .hi-play'], ['freefall', '.dy-run .ff-stage'], ['sideways', '.dy-run .sw-game canvas']]) job(`awake-${id}`, async () => {
  const P = await phone(`W${id}`, null, { q: D[id] ? D[id].q : '', init: [INIT] }); await pidOf(P);
  ok((await P.ev('window.__wl.held')) === 0, `AWAKE ${id}: the city lets the screen sleep`);
  if (D[id]) await play(P, id); else { await open(P, id); await P.waitFor(`!!document.querySelector('${at}')`, 60_000); if (id === 'glow') { await P.waitFor("!!document.querySelector('.gl-ok, .gl-play')", 60_000); await sleep(500); await tapOn(P, '.gl-ok, .gl-play'); } }   // (from START on: at the welcome the screen may sleep)
  ok(await P.waitFor('window.__wl.held === 1', 8000), `AWAKE ${id}: the screen is kept on in the run`);
  await P.ev('window.__vis(true)'); await sleep(300); await P.ev('window.__vis(false)');
  ok(await P.waitFor('window.__wl.held === 1', 8000), `AWAKE ${id}: … and again after a lock`);
  await P.ev("import('/js/store.js').then(m => m.setState({ daily: null }))");
  ok(await P.waitFor('window.__wl.held === 0', 8000), `AWAKE ${id}: let go when the run is left`);
  return P;
});

// (every daily open on the emulators, by the owner's schedule path; the server reads it every 30 s)
{
  for (const g of ['jaywalk', 'highrise', 'freefall', 'sideways', 'breach', 'glow', 'coastclear', 'password']) await put(`progress/dlive/${g}`, { from: dayOf(dayNum(day()) - 1), at: Date.now(), by: 'e2e-phone-dailies' });
  const P = await phone('list'), want = ['jaywalk', 'highrise', 'freefall', 'sideways', 'breach', 'glow', 'coastclear', 'password'];
  const ids = await settle(() => P.ev(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'today' })).then(r => r.dailies.map(d => d.id))), v => want.every(g => v.includes(g)), 60_000, 1500);
  if (!want.every(g => ids.includes(g))) { console.log(`FATAL: not every daily is open here (${ids}) — start the server with DAILY_TEST=1 DAILY_TEST_PAIR=off`); process.exit(2); }
  await P.ctx.close();
}
const PAR = Number(opt('par', '4'));
await Promise.all(Array.from({ length: PAR }, async () => { while (jobs.length) { const [k, f] = jobs.shift(); let P = null; try { P = await f(); } catch (e) { ok(false, `${k} stopped: ${e && e.message}`); } if (P) await P.ctx.close().catch(() => {}); } }));
await put('progress/dlive', null);   // (another suite on these emulators finds the schedule as it ships)
await browser.close();
const bad = results.filter(r => !r.ok).length;
console.log(`\n${results.length - bad} / ${results.length} OK`);
process.exit(bad ? 1 : 0);
