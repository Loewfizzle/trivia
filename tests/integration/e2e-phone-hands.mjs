// WHAT HANDS DO TO A PHONE (PHONE BEHAVIOUR — BUG HUNT, Dec 23 2026 — docs/games/passes/phone-bug-hunt.md), each phone with a line of its own:
//   NOSIG  a daily's START tapped with no signal for a minute: the screen says so, nothing is spent; the signal back → it starts and all its pauses are there
//   NOGO   a solo run whose GO never got through (the signal gone at that very moment): it plays, and never says it will count
//   SLOW   JAYWALK on a line with a 2 s round trip: the start + PLAY AGAIN count, the wait says CONNECTING…
//   SWIPE  the back swipe in the middle of a run, then forward again: a daily goes on where it stood (JAYWALK: its try is scored) · a solo run is answered for
//   TURN   the phone turned sideways for 5 s in a run and back: the run goes on, the game fills the same place as before, nothing breaks
//   TAPS   after a lock, ONE touch is ONE action (never dead, never doubled) · AGAIN  PLAY AGAIN touched once after a lock on the end screen: ONE new run
//   node e2e-phone-hands.mjs [--base http://localhost:5176] [--only swipe,turn-daily-highrise,…] [--browser webkit]
//   the server: DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=sideways,jaywalk node scripts/serve.mjs 5176 --emu   (+ the emulators)
import { ocRig } from './kit/oc-solo-rig.mjs';
import { planned } from './kit/planned.mjs';
import { settle } from './kit/settle.mjs';
import { framesOf, INIT, INIT_REAL, D, SOLO, open, play, tapOn } from './kit/phone-dailies.mjs';
import { streakDay } from '../../js/core/streak.js';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5176'), BROWSER = opt('browser', 'chromium'), ONLY = opt('only', '').split(',').filter(Boolean), t0 = Date.now(), results = [];
planned('e2e-phone-hands', 68, () => results.length, { part: ONLY.length > 0 || BROWSER !== 'chromium' });
const { browser, sleep, dbGet, ok, phone, startSolo, waitOutcome, S } = await ocRig({ gl: true, BASE, BROWSER, results, t0 });
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
const DAILY = ['jaywalk', 'highrise', 'freefall', 'sideways'], RUNS = ['jaywalk', 'highrise', 'freefall', 'sideways', 'prism'];
const shot = async (P, n) => { if (process.env.SHOTS) await P.p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }).catch(() => {}); };
const said = (P, sel = 'body') => P.ev(q => ((document.querySelector(q) || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 400), sel).catch(() => '?');
const rec = (g, pid) => dbGet(`dly/${g}/${streakDay(Date.now())}/r/${pid}`);
const jobs = [], on = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(`${o}-`)), job = (k, f) => { if (on(k)) jobs.push([k, f]); };
const q = g => (g === 'sideways' ? '&swbot=decent' : '');
// (real: a real navigation — the page's own visibility + its own socket: the test's line lives in the page and dies with it, its last words unsaid)
async function member(name, g, real = false) {
  const P = await phone(name, real ? null : {}, { q: q(g), init: [real ? INIT_REAL : INIT] });
  P.pid = await settle(async () => dbGet(`uids/${await P.ev(`${S}.uid`)}`), v => !!v, 60_000, 250);
  return P;
}
async function solo(name, g, trap = null, real = false) {
  const P = await phone(name, real ? null : {}, { q: q(g), init: [real ? INIT_REAL : INIT] }), H = SOLO[g]; P.line.trap = trap;
  await startSolo(P, null, g); if (!await P.waitFor(`!!(${H.up})`, 60_000)) throw new Error('its first screen never came');
  await sleep(600); if (H.pre) await H.pre(P); for (let i = 0; i < 6; i++) { await H.start(P).catch(() => {}); if (await P.waitFor(H.on, 4000)) break; }
  await H.play(P); if (H.live && !await P.waitFor(H.live, 60_000)) throw new Error(`it never scored${g === 'highrise' ? ` (${await framesOf(P)})` : ''}`);
  [P.code, P.m] = await P.ev(`[${S}.code, ${S}.game && ${S}.game.matchId]`); P.H = H; return P;
}
const FINAL = `!!(${S}.game && ${S}.game.phase === 'final')`;
const CITY = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && !!window.__arcade.state.uid';

for (const g of DAILY) {
  const d = D[g], T = g.toUpperCase();
  job(`nosig-${g}`, async () => {
    const P = await member(`N${g}`, g); await open(P, g); if (!await P.waitFor(`!!(${d.ready})`, 90_000)) throw new Error('its first screen never came'); await sleep(800);
    P.cut(); log(`${T} NOSIG: the signal gone, START tapped`); await d.start(P); await sleep(15_000); const a = await said(P, '.dy-run'); await shot(P, `nosig-${g}`); await sleep(45_000); const b = await said(P, '.dy-run');
    ok(/SIGNAL|CONNECT/i.test(`${a} ${b}`), `NOSIG ${T}: the screen says there is no signal (${a.slice(-150)} → ${b.slice(-60)})`);
    await P.back(); log(`${T} NOSIG: the signal back`); await sleep(6000);
    // (it goes on by itself, or by the way back it offers: closed + opened again)
    let live = await P.waitFor(d.st ? `${d.st} === 'live'` : "window.__jwGame && window.__jwGame.state().mode === 'run'", 8000);
    if (!live) { await P.ev("import('/js/store.js').then(m => m.setState({ daily: { v: 'list' } }))"); await sleep(1500); await play(P, g); live = true; }
    const L = d.leg ? await P.ev(d.leg) : null, t = await P.ev(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true })).then(x => JSON.stringify([(x.tries || {}), (x.done || {})]).slice(0, 200))).catch(() => '');
    ok(live && (!d.leg || d.holds(L) === 3), `NOSIG ${T}: it starts, nothing spent (${d.leg ? `pauses ${L && d.holds(L)}` : t})`);
    return P;
  });
  job(`swipe-daily-${g}`, async () => {
    const P = await member(`W${g}`, g, true); await play(P, g); const n = d.at ? await P.ev(d.at) : 0;
    await P.p.goBack().catch(() => {}); await sleep(4000); log(`${T} SWIPE: back → ${P.p.url().slice(0, 40)}`); await P.p.goForward().catch(() => {});
    if (!await P.waitFor(CITY, 60_000)) throw new Error('the page never came back');
    if (g === 'jaywalk') { const r = await settle(() => rec(g, P.pid), v => v > 0, 60_000, 500); ok(r > 0, `SWIPE ${T}: the try is scored as it stood (${r})`); } else {
      if (!await P.waitFor(`!!(${d.st})`, 3000)) await play(P, g).catch(e => log(`   ${e.message}`)); log(`   ${T} SWIPE, opened again: ${await P.ev(`JSON.stringify([${d.st}, ${d.leg}, ${d.at}])`).catch(e => e.message)}`.slice(0, 300)); await shot(P, `swipe-${g}`);
      ok(await P.waitFor(`${d.st} === 'live' && ${d.at} >= ${n}`, 40_000), `SWIPE ${T}: the run goes on where it stood (${n} → ${await P.ev(d.at).catch(() => '?')})`);
    }
    ok(!P.errs.length, `SWIPE ${T}: no page errors ${P.errs.join(' | ').slice(0, 200)}`); return P;
  });
}
for (const g of DAILY) job(`nogo-${g}`, async () => {
  const T = g.toUpperCase(), P = await solo(`O${g}`, g, /\/(sw|ff|hr|jw)\/[^"]+\/go"/); await sleep(9000);
  if (g === 'sideways') { await P.ev('window.__vis(true)'); await sleep(8000); await P.ev('window.__vis(false)'); await sleep(6000); }   // (locked on the way: the phone's host writes wait for the line now — the match can't end by itself)
  // (a slow machine: the run's own wait can run out before its GO is even sent — the same truth, no GO on the server; the signal goes now)
  const sent = P.line.dead; if (!sent) P.cut();
  await P.H.kill(P).catch(() => {}); log(`${T} NOGO: ${sent ? 'the signal went with its GO' : 'its GO was never sent: the signal goes now'} · ${await said(P)}`);
  const lies = [], end = Date.now() + 75_000; let last = '';
  while (Date.now() < end) { const t = await P.ev("[...document.querySelectorAll('body *')].filter(e => !e.children.length && e.getClientRects().length && /COUNT/.test(e.textContent)).map(e => e.textContent.trim()).join(' | ')").catch(() => ''); if (t !== last) { last = t; log(`   ${T} NOGO says: ${t.slice(0, 160)}`); } if (/COUNTS WHEN/.test(t)) lies.push(t); await sleep(500); }
  await shot(P, `nogo-${g}`); const node = `rooms/${P.code}/${{ jaywalk: 'jw', highrise: 'hr', freefall: 'ff', sideways: 'sw' }[g]}/${P.m}/${await P.ev(`${S}.uid`)}`, go = await dbGet(`${node}/go`);
  ok(!go && !lies.length && /NOT COUNTED/.test(last), `NOGO ${T}: the run says it is not counted, never that it will be (${(lies[0] || last).slice(0, 120)})`);
  await P.back(); await sleep(9000); ok(await P.waitFor("[...document.querySelectorAll('button')].some(b => b.getClientRects().length && /PLAY AGAIN/.test(b.innerText))", 20_000), `NOGO ${T}: the signal back, PLAY AGAIN is there (${await said(P)})`);
  // (the signal is back: the next run counts again — JAYWALK's never did, however often it was touched, until the player left)
  const at = await P.ev("(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /PLAY AGAIN/.test(b.innerText)); b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()");
  await P.p.touchscreen.tap(...at); if (!await P.waitFor(`${S}.game && ${S}.game.matchId !== '${P.m}'`, 10_000)) log(`   ${T} NOGO: PLAY AGAIN dealt no new match`);
  await sleep(1500); if (g === 'sideways') await tapOn(P, '.sw-drive'); else await P.H.start(P).catch(() => {});
  const tree = node.split('/').slice(0, 3).join('/'), next = await settle(async () => Object.entries(await dbGet(tree) || {}).find(([m, t]) => m !== P.m && Object.values(t).some(n => n && n.go > 0)), v => !!v, 25_000, 500);
  ok(!!next, `NOGO ${T}: PLAY AGAIN = a run of its own, its GO on the server (${next ? next[0] : 'none'})`); return P;
});
// (JAYWALK's 9 SECONDS, Ben, Dec 23: every message a second late each way — a round trip of 2 s: 4 s was over before its GO was sent, 9 s is not)
job('slow-jaywalk', async () => {
  const P = await phone('Sjaywalk', {}, { q: '', init: [INIT] }), H = SOLO.jaywalk, st = q => P.ev(`(() => { const s = window.__jwGame.state(); return ${q}; })()`), SLOW = 1010;
  await startSolo(P, null, 'jaywalk'); if (!await P.waitFor(`!!(${H.up})`, 60_000)) throw new Error('its first screen never came');
  const says = () => P.ev("[...document.querySelectorAll('.jw-start-l, .jw-local button')].filter(e => e.getClientRects().length).map(e => e.innerText).join(' | ')").catch(() => '');
  const goOf = async m => { const t = await dbGet(`rooms/${await P.ev(`${S}.code`)}/jw/${m}`); return Object.values(t || {}).some(n => n && n.go > 0); };
  const watch = async (name, on) => { let seen = '', t = Date.now(); while (Date.now() - t < 20_000 && !await on()) { if (/CONNECTING/.test(await says()) && !seen) { seen = `after ${Date.now() - t} ms`; await shot(P, name); } await sleep(100); } return { seen, ms: Date.now() - t }; };
  await sleep(1500); P.line.delay = SLOW; await H.start(P);
  const A = await watch('slow-jaywalk-start', () => st("s.mode === 'run'")), m1 = await st('s.matchId');
  ok(await st('s.proven') && await goOf(m1), `SLOW JAYWALK: a 2 s round trip, the run starts and counts (after ${A.ms} ms)`);
  ok(!!A.seen && !/CONNECTING/.test(await says()), `SLOW JAYWALK: the wait says CONNECTING…, gone with the start (${A.seen || 'never'})`);
  await P.back(); P.line.delay = 0; await H.kill(P); if (!await P.waitFor(FINAL, 90_000)) throw new Error('the first run never ended');
  // no signal at all as the next run starts: NOT COUNTED, as ever — and PLAY AGAIN on the slow line gets its fair chance
  P.line.trap = /\/jw\/[^"]+\/(go|t0)"|"pt\/n"|\/pt\/n"/; await sleep(1000);
  const again = "[...document.querySelectorAll('button')].find(b => b.getClientRects().length && /PLAY AGAIN/.test(b.innerText))";
  const tap = async () => { const at = await P.ev(`(() => { const b = ${again}; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); await P.p.touchscreen.tap(...at); };
  await tap(); const B = await watch('slow-jaywalk-dead', () => st(`s.mode === 'run' && s.matchId !== '${m1}'`)), m2 = await st('s.matchId');
  if (!P.line.dead) P.cut();
  ok(!await st('s.proven'), `SLOW JAYWALK: no signal at its GO → it plays, not counted (after ${B.ms} ms, CONNECTING… ${B.seen || 'never'})`);
  if (!await P.waitFor(`!!(${again}) && /NOT COUNTED/.test(document.body.innerText)`, 60_000)) throw new Error('no NOT COUNTED at its end');
  await P.back(); await sleep(4000); P.line.delay = SLOW; await sleep(1000);
  await tap(); const C = await watch('slow-jaywalk-again', () => st(`s.mode === 'run' && s.matchId !== '${m2}'`)), m3 = await st('s.matchId');
  ok(m3 !== m2 && await st('s.proven') && await goOf(m3), `SLOW JAYWALK: PLAY AGAIN on the slow line counts (after ${C.ms} ms)`);
  ok(!!C.seen, `SLOW JAYWALK: … and says CONNECTING… while it waits (${C.seen || 'never'})`); ok(!P.errs.length, `SLOW JAYWALK: no page errors ${P.errs.join(' | ').slice(0, 200)}`); return P;
});
const box = P => P.ev("(() => { const c = [...document.querySelectorAll('canvas')].filter(c => c.offsetWidth > 100).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0], r = c && c.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map(Math.round).join(' ') : 'none'; })()");
async function turn(P, T, alive, k) {
  const b0 = await box(P); await P.p.setViewportSize({ width: 844, height: 390 }); await sleep(5000); await shot(P, `turn-${k}`); const over = await P.ev('document.documentElement.scrollWidth - innerWidth').catch(() => 0);
  await P.p.setViewportSize({ width: 390, height: 844 }); await sleep(1500); const b1 = await box(P);
  ok(await alive() && b0 === b1, `TURN ${T}: the run goes on, in the same place (${b0} → ${b1}${over > 0 ? ` · sideways it was ${over} px too wide` : ''})`);
  ok(!P.errs.length, `TURN ${T}: no page errors ${P.errs.join(' | ').slice(0, 200)}`); return P;
}
for (const g of DAILY) job(`turn-daily-${g}`, async () => { const P = await member(`R${g}`, g), d = D[g]; await play(P, g); return turn(P, `DAILY ${g.toUpperCase()}`, () => P.ev(`!!document.querySelector('.dy-run') && !!(${d.st ? `${d.st} === 'live' || ${d.over}` : 'window.__jwGame.state().mode'})`), `daily-${g}`); });
for (const g of RUNS) {
  const T = g.toUpperCase();
  job(`turn-solo-${g}`, async () => { const P = await solo(`T${g}`, g); return turn(P, T, () => P.ev(`${S}.game && ${S}.game.matchId === '${P.m}'`), `solo-${g}`); });
  job(`swipe-solo-${g}`, async () => {
    const P = await solo(`Y${g}`, g, null, true); await sleep(8000); await P.p.goBack().catch(() => {}); await sleep(4000); await P.p.goForward().catch(() => {});
    if (!await P.waitFor(`!!window.__arcade && !!${S}.uid && !!${S}.ready`, 60_000)) throw new Error('the page never came back'); await sleep(8000);
    const st = await P.ev(`({ m: ${S}.game && ${S}.game.matchId, ph: ${S}.game && ${S}.game.phase })`); if (g === 'prism') ok(st.m === P.m, `SWIPE ${T}: back in the run (${JSON.stringify(st)})`);
    else { const o = await waitOutcome(P, P.code, P.m, 60_000); ok(!!o && !o.error && o.n >= 1, `SWIPE ${T}: the run is counted as it stood (${JSON.stringify(o).slice(0, 120)})`); }
    ok(!P.errs.length, `SWIPE ${T}: no page errors ${P.errs.join(' | ').slice(0, 200)}`); return P;
  });
  if (g !== 'prism') job(`again-${g}`, async () => {
    const P = await solo(`A${g}`, g); await sleep(3000); await P.H.kill(P); if (!await P.waitFor(FINAL, 60_000)) throw new Error('never at its end');
    await waitOutcome(P, P.code, P.m); await sleep(1500);
    // (the rewards over the end screen put away, the way a player does — before the lock, and what came up after it)
    const away = async () => {for (let i = 0; i < 14; i++) { const up = await P.ev("(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetHeight > 0 && b.innerText.trim() === 'CONTINUE'); if (b) { b.click(); return 1; } return /TAP TO CONTINUE|TAP TO REVEAL/.test(document.body.innerText) ? 2 : 0; })()"); if (!up && i > 2) break; if (up === 2) await P.p.touchscreen.tap(195, 760); await sleep(900); } };
    await away();
    await P.ev('window.__vis(true)'); await sleep(5000); await P.ev('window.__vis(false)'); await sleep(1200); await away();
    await P.ev(`window.__ms = []; import('/js/store.js').then(m => m.subscribe(s => { const id = s.game && s.game.matchId; if (id && id !== '${P.m}' && !window.__ms.includes(id)) window.__ms.push(id); })), 0`);
    const at = await P.ev("(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetHeight > 0 && /PLAY AGAIN/.test(b.innerText)), r = b && b.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    await shot(P, `again-${g}`); if (!at) throw new Error(`no PLAY AGAIN (${await said(P)})`); await P.p.touchscreen.tap(at.x, at.y);
    await P.waitFor('window.__ms.length > 0', 20_000); await sleep(8000); const ms = await P.ev('window.__ms');
    ok(ms.length === 1, `AGAIN ${T}: one touch after the lock, one new run (${JSON.stringify(ms)}${ms.length ? '' : ` · on top: ${await P.ev(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName}.${e.className} ${e.innerText || ''}`.slice(0, 90) : 'nothing'; }, [at.x, at.y])}`})`); return P;
  });
}
// ONE touch = ONE action after a return — the three whose run goes on after a lock, by their own counters
job('taps-highrise', async () => {
  const P = await member('Khigh', 'highrise'), d = D.highrise; await play(P, 'highrise');
  await P.ev('window.__vis(true)'); await P.ev('window.__hbot = false'); await sleep(5000); await P.ev('window.__vis(false)'); if (!await P.waitFor(`${d.st} === 'live'`, 20_000)) throw new Error('never on again');
  const n = await P.ev('window.__hiDaily.state().taps'); await P.p.touchscreen.tap(195, 470); await P.waitFor(`window.__hiDaily.state().taps > ${n}`, 15_000);
  const f = await P.ev('window.__frames.length'); await P.waitFor(`window.__frames.length > ${f + 5}`, 20_000); await sleep(500); const m = await P.ev('window.__hiDaily.state().taps'); ok(m === n + 1, `TAPS HIGH RISE: one touch after the lock, one slab (${n} → ${m})`); return P;
});
job('taps-prism', async () => {
  const P = await solo('Kprism', 'prism'); await P.H.kill(P); await P.ev('window.__vis(true)'); await sleep(5000); await P.ev('window.__vis(false)'); await sleep(7000);
  const R = () => P.ev("(() => { const e = window.__prism.engine(); return e && e.cur ? [e.cur.t, e.cur.r].join() : null; })()"), a = await R(); await P.p.touchscreen.tap(195, 330); await sleep(250); const b = await R();
  const turned = a && b && a.split(',')[0] === b.split(',')[0] ? (Number(b.split(',')[1]) - Number(a.split(',')[1]) + 4) % 4 : null; ok(turned === 1, `TAPS PRISM DROP: one touch after the lock, one turn (${a} → ${b})`); return P;
});
await Promise.all(Array.from({ length: Number(opt('par', '4')) }, async () => { while (jobs.length) { const [k, f] = jobs.shift(); let P = null; try { P = await f(); } catch (e) { ok(false, `${k} stopped: ${e && e.message}`); } if (P) await P.ctx.close().catch(() => {}); } }));
void tapOn;
await browser.close();
const bad = results.filter(r => !r.ok).length;
console.log(`\n${results.length - bad} / ${results.length} OK`);
process.exit(bad ? 1 : 0);
