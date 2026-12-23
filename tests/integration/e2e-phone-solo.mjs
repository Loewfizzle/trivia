// THE SOLO RUNS ON A PHONE (PHONE BEHAVIOUR — BUG HUNT, Dec 23 2026 — docs/games/passes/phone-bug-hunt.md): PRISM DROP · JAYWALK · HIGH RISE · FREEFALL ·
// SIDEWAYS alone (OVERCLOCK's = e2e-oc-lost.mjs), each phone with a line of its own (kit/oc-solo-rig.mjs — THE LINE):
//   END     the signal goes in the run's last seconds and comes back 45 s later: the end screen comes, THE SERVER counts the run, nobody touches the phone
//   LOCK    locked in the run (--lock s, 5 by default), woken with the signal still away for 6 s: the run goes on or ends by its own rule — and is counted
//   MID     the signal gone for 2 minutes in the middle, the run played on: all of it counts, or (over 75 s — THE DROPPED SIGNAL) the end screen says so
//   PODIUM  the signal goes the moment the end screen is up, for 20 s: counted all the same
//   GONE    the phone throws the page away in the run; opened again: back in the run, or its end — never a dead screen, never a run that hangs
//   node e2e-phone-solo.mjs [--base http://localhost:5176] [--only end-jaywalk,lock,…] [--browser webkit] [--lock 60]
import { ocRig } from './kit/oc-solo-rig.mjs';
import { planned } from './kit/planned.mjs';
import { settle } from './kit/settle.mjs';
import { framesOf, onServer, INIT, SOLO } from './kit/phone-dailies.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5176'), BROWSER = opt('browser', 'chromium'), ONLY = opt('only', '').split(',').filter(Boolean), LOCK = Number(opt('lock', '5')) * 1000;
const t0 = Date.now(), results = [];
planned('e2e-phone-solo', 60, () => results.length, { part: ONLY.length > 0 || BROWSER !== 'chromium' });
const { browser, sleep, ok, phone, startSolo, waitOutcome, S } = await ocRig({ gl: true, BASE, BROWSER, results, t0 });
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
const shot = async (P, n) => { if (process.env.SHOTS) await P.p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }).catch(() => {}); };
const jobs = [], on = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(`${o}-`)), job = (k, f) => { if (on(k)) jobs.push([k, f]); };
const FINAL = `!!(${S}.game && ${S}.game.phase === 'final')`, AGAIN = "!!document.querySelector('.final-again, .fin-again, [data-final] button') || [...document.querySelectorAll('button')].some(b => b.offsetHeight > 0 && /PLAY AGAIN/.test(b.innerText))";
const said = P => P.ev("document.body.innerText.replace(/\\s+/g, ' ').slice(0, 200)").catch(() => '?');

async function run(name, g) {
  const P = await phone(name, {}, { q: g === 'sideways' ? '&swbot=decent' : '', init: [INIT] }), H = SOLO[g];
  const r = await startSolo(P, null, g); if (r !== 'true') throw new Error(`playSolo → ${r}`);
  if (!await P.waitFor(`!!(${H.up})`, 60_000)) throw new Error('its first screen never came');
  await sleep(600); if (H.pre) await H.pre(P); for (let i = 0; i < 6; i++) { await H.start(P).catch(() => {}); if (await P.waitFor(H.on, 4000)) break; }
  if (g === 'jaywalk') await onServer(P);
  await H.play(P); if (H.live && !await P.waitFor(H.live, 60_000)) throw new Error(`it never scored${g === 'highrise' ? ` (${await framesOf(P)})` : ''}`); await sleep(g === 'highrise' ? 800 : 7000);
  [P.code, P.m] = await P.ev(`[${S}.code, ${S}.game && ${S}.game.matchId]`); P.H = H;
  if (await P.ev(FINAL)) throw new Error('the run ended before its story began');
  return P;
}
async function counted(P, tag, ms = 90_000) {
  const o = await waitOutcome(P, P.code, P.m, ms); ok(!!o && !o.error && o.n >= 1 && !o.skip, `${tag}: the server counted the run (${JSON.stringify(o).slice(0, 170)})`);
  ok(await P.waitFor(AGAIN, 15_000), `${tag}: the end screen is up, with PLAY AGAIN (${(await said(P)).slice(0, 110)})`);
}
const MINE = { jaywalk: 'window.__jwGame.state().best', highrise: 'window.__hiStage.state().floor', freefall: 'window.__ffStage.state().floor', sideways: 'window.__swGame.stage.run().car.corners' };
for (const g of ['jaywalk', 'highrise', 'freefall', 'sideways', 'prism']) {
  const T = g.toUpperCase();
  job(`end-${g}`, async () => {
    const P = await run(`E${g}`, g);
    if (g === 'prism') { await P.ev("setInterval(() => { const m = /SCORE RUSH · ([\\d,]+)/.exec(document.body.innerText); if (m) window.__own = Number(m[1].replace(/,/g, '')); }, 150), 0"); if (!await P.waitFor(`${S}.game.endAt - Date.now() < 15000`, 280_000)) throw new Error('the song never came to its last 15 s'); } else await P.H.kill(P);
    P.cut(); log(`${T} END: the signal goes`);
    await P.waitFor(FINAL, 60_000); await sleep(45_000);
    log(`   ${T} END, no signal: ${await said(P)}`); await shot(P, `solo-end-${g}-down`);
    await P.back(); log(`${T} END: the signal is back`); await counted(P, `END ${T}`);
    // PRISM: the rules take no board after the song + 4 s — what was scored with no signal is not on the server: the end screen says what counted
    if (g === 'prism') {
      const N = `(${S}.live && ${S}.live.boards && ${S}.live.boards[${S}.uid] || {}).sc`;
      ok(await P.waitFor(`${N} > 0 && (${N} === window.__own || document.body.innerText.includes(${N}.toLocaleString('en-US') + ' COUNTED'))`, 15_000), `END PRISM: the end screen says the score that counted (seen in play ${await P.ev('window.__own')}, on the server ${await P.ev(N)})`);
    }
    await shot(P, `solo-end-${g}`);
    ok(!P.errs.length, `END ${T}: no page errors ${P.errs.join(' | ').slice(0, 200)}`); return P;
  });
  if (MINE[g]) job(`mid-${g}`, async () => {
    const P = await run(`I${g}`, g), own = MINE[g]; P.cut(); log(`${T} MID: the signal goes for 2 minutes, the run is played on`);
    let last = 0; const end = Date.now() + 120_000; while (Date.now() < end && !await P.ev(FINAL)) { last = await P.ev(own).catch(() => last); await sleep(250); }
    await P.back(); await sleep(4000); last = Math.max(last, await P.ev(own).catch(() => 0)); await P.H.kill(P); await P.waitFor(FINAL, 90_000); await sleep(4000);
    const r = await P.ev(`JSON.stringify((${S}.game && ${S}.game.results) || null)`), text = await said(P); log(`   ${T} MID: ${last} on the phone · ${r.slice(0, 300)} · ${text}`); await shot(P, `solo-mid-${g}`);
    const n = Number(((JSON.parse(r) || {})[await P.ev(`${S}.uid`)] || {})[{ jaywalk: 'l', sideways: 'c' }[g] || 'f']);
    ok(n === last || /THE SIGNAL DROPPED|WHERE THE SIGNAL DROPPED/.test(text), `MID ${T}: everything played with no signal counts — or the end screen says where the signal dropped (${last} on the phone, ${n} counted)`); return P;
  });
  job(`lock-${g}`, async () => {
    const P = await run(`L${g}`, g);
    await P.ev('window.__vis(true)'); await sleep(400); P.cut(); await sleep(LOCK); await P.ev('window.__vis(false)'); await sleep(6000); log(`   ${T} LOCK, woken, no signal: ${await said(P)}`); await shot(P, `solo-lock-${g}-down`);
    await P.back(); await sleep(4000); log(`   ${T} LOCK, the signal back: ${await said(P)}`); await shot(P, `solo-lock-${g}`);
    ok(await P.ev(`!!${S}.code && !!${S}.game && ${S}.game.matchId === ${JSON.stringify(P.m)}`), `LOCK ${T}: still in its run, or at its end`);
    for (let i = 0; i < 8 && !await P.ev(FINAL); i++) { await P.H.start(P).catch(() => {}); await P.H.kill(P).catch(() => {}); if (await P.waitFor(FINAL, g === 'prism' ? 40_000 : 12_000)) break; }
    await counted(P, `LOCK ${T}`); return P;
  });
  job(`podium-${g}`, async () => {
    const P = await run(`P${g}`, g); await P.H.kill(P);
    if (!await P.waitFor(FINAL, g === 'prism' ? 280_000 : 60_000)) throw new Error('never at its end'); P.cut(); log(`${T} PODIUM: the signal gone at the end screen`); await sleep(20_000); await P.back();
    await counted(P, `PODIUM ${T}`); return P;
  });
  job(`gone-${g}`, async () => {
    const P = await run(`G${g}`, g);
    await P.ev('window.__vis(true)'); await sleep(1500); await P.p.close({ runBeforeUnload: false }); log(`${T} GONE: the page thrown away`); await sleep(3000);
    P.p = await P.ctx.newPage(); P.p.on('pageerror', e => P.errs.push(e.message)); P.ev = (js, arg) => P.p.evaluate(js, arg);
    P.waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await P.p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(100); } return false; };
    await P.p.goto(P.url); if (!await P.waitFor(`!!window.__arcade && !!${S}.uid && !!${S}.ready`, 60_000)) throw new Error('the page never came back');
    await sleep(12_000); const st = await P.ev(`({ code: ${S}.code || null, g: ${S}.game && { id: ${S}.game.id, m: ${S}.game.matchId, ph: ${S}.game.phase } })`); log(`   ${T} GONE, opened again: ${JSON.stringify(st)} · ${await said(P)}`); await shot(P, `solo-gone-${g}`);
    ok(st.code ? !!st.g && st.g.m === P.m : await P.ev("!!(window.__district && window.__district.harbor() && window.__district.harbor().shown)"), `GONE ${T}: opened again — in the run / at its end, or in the city (${JSON.stringify(st)})`);
    if (st.code) { for (let i = 0; i < 8 && !await P.ev(FINAL); i++) { await P.H.start(P).catch(() => {}); await P.H.kill(P).catch(() => {}); if (await P.waitFor(FINAL, g === 'prism' ? 40_000 : 12_000)) break; } }
    const o = await waitOutcome(P, P.code, P.m, 40_000); log(`   ${T} GONE outcome: ${JSON.stringify(o).slice(0, 200)}`);
    ok(st.code ? !!o && !o.error : true, `GONE ${T}: the run is answered for`);
    ok(!P.errs.length, `GONE ${T}: no page errors ${P.errs.join(' | ').slice(0, 200)}`); return P;
  });
}
void settle;
const PAR = Number(opt('par', '4'));
await Promise.all(Array.from({ length: PAR }, async () => { while (jobs.length) { const [k, f] = jobs.shift(); let P = null; try { P = await f(); } catch (e) { ok(false, `${k} stopped: ${e && e.message}`); } if (P) await P.ctx.close().catch(() => {}); } }));
await browser.close();
const bad = results.filter(r => !r.ok).length;
console.log(`\n${results.length - bad} / ${results.length} OK`);
process.exit(bad ? 1 : 0);
