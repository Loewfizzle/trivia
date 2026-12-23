// THE DAILIES ON A PHONE (PHONE BEHAVIOUR — BUG HUNT, Dec 23 2026 — docs/games/passes/phone-bug-hunt.md): the five dailies nobody had tested in the middle of a
// run — JAYWALK · HIGH RISE · FREEFALL · SIDEWAYS · BREACH — on the REAL app, each phone with a line of its own (kit/oc-solo-rig.mjs — THE LINE):
//   END    the signal goes in the run's last seconds and stays away longer than the phone's own tries (45 s), then comes back — nobody touches the
//          phone: the end card shows THE SERVER's result by itself, the run counted once
//   AWAY   the phone is locked in the run with no pause left (JAYWALK: any lock) and the signal goes with it; woken while the line is still down:
//          the run's result still comes, by itself
//   BACK   locked 5 s in the run, woken with the signal still away for 14 s more (a phone's radio): the run GOES ON, one pause spent
//   LOST   the FINISH itself is lost twice while the socket is fine: asked again by itself · ANSWER the START's answer is lost: the same try, nothing spent
//   SLOW   a very slow line (1.3 s each way) on the way back · LATE every START's answer 4 s late: ONE pause spent, what is played after it counts
//   GONE   the phone throws the page away in the run; opened again: the ticket's run goes on where it stood
//   AWAKE  the screen is kept on from the run's start to its end, and let go when it is left (every daily)
//   node e2e-phone-dailies.mjs [--base http://localhost:5176] [--only end-jaywalk,back-freefall,…] [--browser webkit]
//   the server: DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=sideways node scripts/serve.mjs 5176 --emu   (+ the emulators)
import { ocRig } from './kit/oc-solo-rig.mjs';
import { planned } from './kit/planned.mjs';
import { settle } from './kit/settle.mjs';
import { streakDay, dayOf, dayNum } from '../../js/core/streak.js';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5176'), BROWSER = opt('browser', 'chromium'), ONLY = opt('only', '').split(',').filter(Boolean);
const t0 = Date.now(), results = [];
planned('e2e-phone-dailies', 66, () => results.length, { part: ONLY.length > 0 || BROWSER !== 'chromium' });
const { browser, sleep, dbGet, ok, phone } = await ocRig({ BASE, BROWSER, results, t0 });
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
const day = () => streakDay(Date.now());
const put = (path, v) => fetch(`http://127.0.0.1:9000/${path}.json?ns=demo-arcade-default-rtdb`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) });

/** the page's own code runs behind these: visibility the test sets, a wake lock the test can read */
const INIT = () => {
  let hid = false;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hid ? 'hidden' : 'visible') });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid });
  const W = window.__wl = { asks: 0, held: 0 };
  const lock = () => { const t = new EventTarget(); let on = true; W.held++; t.release = async () => { if (!on) return; on = false; W.held--; t.dispatchEvent(new Event('release')); }; W.cur = t; return t; };
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { W.asks++; if (hid) throw new Error('NotAllowedError'); return lock(); } } });
  window.__vis = h => { hid = h; if (h && W.cur) W.cur.release(); document.dispatchEvent(new Event('visibilitychange')); };
  try { localStorage.setItem('sw:dvisits', '9'); localStorage.setItem('gl:visits', '9'); localStorage.setItem('ns:wn:freefall', 'magma-b'); localStorage.setItem('na:settings', JSON.stringify({ muted: true })); } catch { /* fine */ }
};
const tapOn = (P, sel) => P.ev(q => { const e = document.querySelector(q), r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: 'touch', button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height * 0.55 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.click(); }, sel);

// HOW EACH ONE IS PLAYED: ready (its first screen) · start · live (well into the run) · kill (the run ends by itself soon) · over · card + its number · stored
const D = {
  jaywalk: { q: '', ready: 'window.__jwGame && window.__jwGame.state().waiting', start: P => P.p.touchscreen.tap(195, 470), live: "window.__jwGame.state().mode === 'run' && window.__jwGame.state().t > 240 && !window.__jwGame.state().over",
    after: P => P.ev('window.__jwGame.bot(true)'), kill: P => P.ev('window.__jwGame.bot(false)'), over: 'window.__jwGame.state().over', card: '.dy-run .dy-jw-end', num: 'lanes', node: "''" },
  highrise: { q: '', ready: "window.__hiDaily && document.querySelector('.dy-run .hi-play')", start: P => tapOn(P, '.dy-run .hi-play'), live: "window.__hiDailyRun.state() === 'live' && window.__hiDaily.state().floor >= 5", bot: true,
    after: P => P.ev(() => { window.__hbot = true; const L = window.__hiDaily, tap = () => { const e = document.querySelector('.dy-run .hi-play'); if (e) e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 })); }; let busy = false; setInterval(() => { if (!window.__hbot || busy || !window.__hiDailyRun || window.__hiDailyRun.state() !== 'live') return; const m = L.msToPerfect(); if (m == null || m > 14) return; busy = true; setTimeout(() => { tap(); setTimeout(() => { busy = false; }, 220); }, Math.max(0, m - 4)); }, 4); }),
    kill: P => P.ev('window.__hbot = false'), over: 'window.__hiDaily.state().over', card: '.dy-run .dy-hr-end', num: 'floors', st: 'window.__hiDailyRun.state()', leg: 'window.__hiDailyRun.leg()', at: 'window.__hiDaily.state().floor', holds: L => L.left },
  freefall: { q: '', ready: "window.__ffDaily && document.querySelector('.dy-run .ff-stage')", start: P => tapOn(P, '.dy-run .ff-stage'), live: "window.__ffDailyRun.state() === 'live' && window.__ffDaily.state().floor >= 5",
    after: P => P.ev("window.__ffDaily.auto = 'play'"), kill: P => P.ev("window.__ffDaily.auto = 'red'"), over: 'window.__ffDaily.state().over', card: '.dy-run .dy-ff-end', num: 'floors', st: 'window.__ffDailyRun.state()', leg: 'window.__ffDailyRun.leg()', at: 'window.__ffDaily.state().floor', holds: L => L.holds },
  sideways: { q: '&swbot=decent', ready: "window.__swDailyStage && window.__swDailyRun && document.querySelector('.dy-run .sw-game canvas')", start: P => P.ev("window.__swDailyStage.state() === 'ready' && window.__swDailyStage.start()"), live: "window.__swDailyRun.state() === 'live' && window.__swDailyStage.state() === 'run' && window.__swDailyStage.run().car.t > 420",
    after: async () => {}, kill: P => P.ev("window.__swDailyStage.driver(null)"), over: "!!window.__swDailyStage.result() || window.__swDailyStage.state() === 'over'", card: '.dy-run .dy-sw-end', num: 'corners', st: 'window.__swDailyRun.state()', leg: 'window.__swDailyRun.leg()', at: 'window.__swDailyStage.run().car.t', score: 'window.__swDailyStage.run().car.corners', holds: L => L.pl },
};
const rec = (g, pid) => dbGet(`dly/${g}/${day()}/r/${pid}`);
const open = (P, g) => P.ev(id => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id } })), g);
const pidOf = async P => { const uid = await P.ev('window.__arcade.state.uid'); return settle(() => dbGet(`uids/${uid}`), v => !!v, 60_000, 250); };
async function start(name, g, before = null) {
  const d = D[g], P = await phone(name, {}, { q: d.q, init: [INIT] });
  if (before) before(P);
  P.pid = await pidOf(P);
  await put(`ppriv/${P.pid}/at`, Date.now() - 30 * 86_400_000);   // (a member of a month: its day counts)
  await play(P, g);
  return P;
}
async function play(P, g) {
  const d = D[g];
  await open(P, g);
  if (!await P.waitFor(`!!(${d.ready})`, 90_000)) throw new Error(`${g}: its first screen never came`);
  await sleep(600);
  for (let i = 0; i < 6; i++) { await d.start(P).catch(() => {}); if (await P.waitFor(`(() => { const e = document.querySelector('.dy-run'); return !!e && !(${d.ready.includes('waiting') ? d.ready : 'false'}); })() && ${d.st ? `${d.st} !== 'idle'` : 'true'}`, 4000)) break; }
  await d.after(P);
  if (!await P.waitFor(d.live, 120_000)) throw new Error(`${g}: never well into the run (${await P.ev(d.st || "JSON.stringify(window.__jwGame && window.__jwGame.state()).slice(0, 300)").catch(e => e.message)})`);
}
const cardOf = (P, g) => P.ev(([q, n]) => { const c = document.querySelector(q); return c ? { v: c.dataset[n] == null ? null : Number(c.dataset[n]), text: c.innerText.replace(/\s+/g, ' ').trim(), btns: [...c.querySelectorAll('button')].filter(b => b.offsetHeight > 0).map(b => b.innerText.trim()) } : null; }, [D[g].card, D[g].num]).catch(() => null);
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
    await P.ev('window.__vis(true)'); await sleep(400); P.cut(); await sleep(5000);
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
await browser.close();
const bad = results.filter(r => !r.ok).length;
console.log(`\n${results.length - bad} / ${results.length} OK`);
process.exit(bad ? 1 : 0);
