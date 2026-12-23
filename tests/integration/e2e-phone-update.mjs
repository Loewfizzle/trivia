// AN UPDATE IN THE MIDDLE (PHONE BEHAVIOUR — BUG HUNT, Dec 23 2026 — docs/games/passes/phone-bug-hunt.md): a deploy lands while a run is on — every daily and
// every solo game, on the REAL app with the worker in control (kit/line-proxy.mjs: production's headers + a build id; one line a phone):
//   a page on build A starts a run → build B is published, EVERY file of it new (and each says so when it loads) → the phone locked + woken in the run, to
//   its end: NO reload, no file missing, nothing that cannot link → THE SERVER counts the run → left, the phone put away + taken out again: ONE reload, on B
//   --worst: everything fetched after the deploy CANNOT link into the old page — the run counts all the same, its end has a way on
//   MIX = build B's modules that were loaded into the A page while the run was on (what the run still fetched after the deploy — a list to read, not a check)
//   node e2e-phone-update.mjs [--only jaywalk,solo-overclock,…] [--browser webkit] [--up http://localhost:5176] [--par 3]
//   the server: DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=sideways node scripts/serve.mjs 5176 --emu   (+ the emulators)
import { ocRig } from './kit/oc-solo-rig.mjs';
import { planned } from './kit/planned.mjs';
import { settle } from './kit/settle.mjs';
import { startLine } from './kit/line-proxy.mjs';
import { INIT, D, towerBot, tapOn, open, play, cardOf } from './kit/phone-dailies.mjs';
import { streakDay, dayOf, dayNum } from '../../js/core/streak.js';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const UP = opt('up', 'http://localhost:5176'), BROWSER = opt('browser', 'chromium'), ONLY = opt('only', '').split(',').filter(Boolean);
const t0 = Date.now(), results = [];
planned('e2e-phone-update', 73, () => results.length, { part: ONLY.length > 0 || BROWSER !== 'chromium' });
const A = 'aaaa1111', B = 'bbbb2222';
const { browser, sleep, dbGet, ok, phone, playRun, startSolo, waitOutcome, S, DRIVER } = await ocRig({ BASE: UP, BROWSER, results, t0 });
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
const day = () => streakDay(Date.now());
const put = (path, v) => fetch(`http://127.0.0.1:9000/${path}.json?ns=demo-arcade-default-rtdb`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) });
// BUILD B: every module says it came from B when it runs; every hash in its list is new (nothing is carried over from A)
const RULES = [{ re: '^/js/.*\\.js$', prepend: '(globalThis.__fromB ||= []).push(import.meta.url);\n' }, { re: '^/file-hashes\\.json$', from: '":"', to: '":"b' }];
const MIXED = /Importing binding name|does not provide an export|SyntaxError|Importing a module script failed|error loading dynamically imported module|Failed to fetch dynamically/i;
const SW = () => { if (navigator.serviceWorker) document.addEventListener('DOMContentLoaded', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); }); };
// THE WORST MIX (--worst): everything the run still fetches after the deploy cannot link into the old page (C2's shape: it wants an export the old
// build does not have) — the run counts all the same, and its end is on screen with a way out
const WORST = argv.includes('--worst'), NOLINK = [{ re: '^/js/.*\\.js$', prepend: "import { __onlyInB } from '/js/core/streak.js';\n" }, RULES[1]];
let port = 5210;

/** a phone on build A, the worker in control and the page booted under it */
async function onA(name, q = '') {
  const line = await startLine({ port: port++, to: UP, rtt: 10, mbps: 200, prod: true, build: A });
  const P = await phone(name, null, { q: `${q}&nobundle`, init: [INIT], base: `http://localhost:${line.port}` });
  await P.ctx.addInitScript(SW);
  P.air = line; P.navs = 0; P.cons = [];
  P.p.on('console', m => { if (m.type() !== 'log') P.cons.push(m.text()); }); P.p.on('pageerror', e => P.cons.push(`pageerror: ${e.message}`));
  const up = async what => { if (!await P.waitFor('!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && !!window.__arcade.state.uid', 60_000)) throw new Error(`the city never came up (${what})`); };
  P.up = up;
  await P.p.goto(P.url); await up('cold');
  if (!await P.waitFor('!!(navigator.serviceWorker && navigator.serviceWorker.controller)', 20_000)) throw new Error('the worker never took over');
  await P.p.goto(P.url); await up('A');
  await P.waitFor(`import('/js/ui/lazy-import.js').then(m => m.skewDebug().worker === '${A}')`, 15_000);
  P.p.on('domcontentloaded', () => { P.navs++; });   // (a page LOADED — an address changed in place is none)
  const uid = await P.ev(`${S}.uid`); P.pid = await settle(() => dbGet(`uids/${uid}`), v => !!v, 60_000, 250);
  await put(`ppriv/${P.pid}/at`, Date.now() - 30 * 86_400_000);
  return P;
}
const loads = P => P.ev("performance.getEntriesByType('resource').length").catch(() => 0);
/** the deploy, then a lock + a return in the run */
async function deploy(P) { await sleep(3200); P.air.set({ build: B, rules: WORST ? NOLINK : RULES }); P.navs = 0; P.c0 = P.cons.length; await P.ev('window.__vis(true)'); await sleep(1500); await P.ev('window.__vis(false)'); }
async function judge(P, T) {
  if (WORST) {
    const b = await P.ev("[...document.querySelectorAll('button')].filter(b => b.offsetHeight > 0 && !b.disabled).map(b => (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 24)).filter(Boolean)");
    log(`   ${T} could not link: ${[...new Set(P.cons.slice(P.c0).filter(c => MIXED.test(c)).map(c => c.slice(0, 120)))].join(' · ').slice(0, 900)}`);
    ok(P.navs === 0, `${T}: no reload while the run was on (${P.navs})`); ok(b.length > 0, `${T}: a way on from the end (${b.join(' | ').slice(0, 160)})`);
    if (process.env.SHOTS) await P.p.screenshot({ path: `${process.env.SHOTS}/worst-${T.replace(/ /g, '-').toLowerCase()}.png` }).catch(() => {});
    P.air.set({ rules: RULES }); return;
  }
  const mix = (await P.ev('globalThis.__fromB || []').catch(() => [])).map(u => new URL(u).pathname), bad = P.cons.slice(P.c0).filter(c => MIXED.test(c) || /404/.test(c));
  log(`   ${T} MIX (${mix.length}): ${mix.join(' ')}`);
  ok(P.navs === 0, `${T}: no reload while the run was on (${P.navs})`);
  ok(!bad.length, `${T}: nothing missing, nothing that could not link ${bad.join(' | ').slice(0, 300)}`);
}
async function after(P, T) {
  await sleep(1200); await P.ev('window.__vis(true)').catch(() => {}); await sleep(1200); await P.ev('window.__vis(false)').catch(() => {});
  const end = Date.now() + 15_000; while (!P.navs && Date.now() < end) await sleep(100);
  await P.up('B').catch(() => {}); await sleep(3000);
  // (a run that fetched nothing after the deploy has met nothing of it: the reload is owed only by a page that did — the next file it wants asks for it)
  const v = await P.ev("import('/js/ui/lazy-import.js').then(m => m.skewDebug())").catch(() => null), mixed = P.navs > 0;
  ok(P.navs <= 1, `${T}: at most one reload afterwards (${P.navs} · ${JSON.stringify(v).slice(0, 120)})`);
  if (mixed) ok(v && v.page === B, `${T}: … onto the new build (${v && v.page})`); else ok(v && !v.pending, `${T}: … none owed (${v && JSON.stringify(v.pending)})`);
}

const jobs = [], on = k => !ONLY.length || ONLY.includes(k), job = (k, f) => { if (on(k)) jobs.push([k, f]); };
for (const g of ['jaywalk', 'highrise', 'freefall', 'sideways']) job(g, async () => {
  const T = g.toUpperCase(), d = D[g], P = await onA(`u${g}`, d.q); await play(P, g); log(`${T}: a deploy in the run`);
  // (JAYWALK: any lock ends the try — the deploy alone, then its end)
  if (g === 'jaywalk') { await sleep(3200); P.air.set({ build: B, rules: WORST ? NOLINK : RULES }); P.navs = 0; P.c0 = P.cons.length; } else { const n = await P.ev(d.at); await deploy(P); ok(await P.waitFor(`${d.st} === 'live' && ${d.at} > ${n}`, 60_000), `${T}: the run goes on after the lock`); }
  await d.kill(P);
  const c = await settle(() => cardOf(P, g), v => !!v && v.v != null, 90_000, 300), r = await dbGet(`dly/${g}/${day()}/r/${P.pid}`);
  ok(!!c && c.v != null && r > 0, `${T}: the run is counted, its card shown (${r} · ${c && c.text.slice(0, 70)})`);
  await judge(P, T);
  await P.ev("import('/js/store.js').then(m => m.setState({ daily: null }))"); await after(P, T); return P;
});
const OTHERS = { password: '.dy-run .pw-screen, .dy-run [class*="pw-"]', coastclear: '.dy-run [class*="cc-"]', glow: '.dy-run .gl-host', breach: '.dy-run .br-daily' };
for (const [g, at] of Object.entries(OTHERS)) job(g, async () => {
  const T = g.toUpperCase(), P = await onA(`u${g}`); await open(P, g); await P.waitFor(`!!document.querySelector('${at}')`, 60_000);
  if (g === 'glow') { await P.waitFor("!!document.querySelector('.gl-ok, .gl-play')", 60_000); await sleep(500); await tapOn(P, '.gl-ok, .gl-play'); }
  await sleep(4000); log(`${T}: a deploy in the run`); await deploy(P); await sleep(8000);
  ok(await P.ev(`!!document.querySelector('${at}')`), `${T}: still in the run after the lock`);
  await judge(P, T);
  await P.ev("import('/js/store.js').then(m => m.setState({ daily: null }))"); await after(P, T); return P;
});
// how a solo run is started + played by its game's own hook, and left to end by itself
const SOLO = {
  prism: { up: 'window.__prism', start: async () => {}, on: 'true', play: P => P.ev('window.__prism.bot({ skill: 0.4, every: 200 })'), kill: P => P.ev('window.__prism.stopBot()') },
  jaywalk: { up: 'window.__jwGame', start: P => P.p.touchscreen.tap(195, 470), on: "window.__jwGame.state().mode === 'run'", play: P => P.ev('window.__jwGame.bot(true, { steady: true })'), kill: P => P.ev('window.__jwGame.bot(false)') },
  highrise: { up: "window.__hiStage && document.querySelector('.hi-play')", start: P => tapOn(P, '.hi-play'), on: 'window.__hiGame.state().go > 0', play: P => P.ev(towerBot, ['__hiStage', '.hi-play']), kill: P => P.ev('window.__hbot = false') },
  sideways: { up: 'window.__swGame', start: async () => {}, on: 'true', play: async () => {}, kill: P => P.ev('window.__swGame.stage.driver(null)') },
  freefall: { up: "window.__ffStage && document.querySelector('.ff-stage')", start: P => tapOn(P, '.ff-stage'), on: 'window.__ffGame.state().go > 0', play: P => P.ev("window.__ffStage.auto = 'play'"), kill: P => P.ev("window.__ffStage.auto = 'red'") },
};
for (const g of ['overclock', 'prism', 'jaywalk', 'highrise', 'freefall', 'sideways']) job(`solo-${g}`, async () => {
  const T = `SOLO ${g.toUpperCase()}`, P = await onA(`s${g}`, g === 'sideways' ? '&swbot=shaker' : '');
  const r = await startSolo(P, g === 'overclock' ? 'quick' : null, g); if (r !== 'true') throw new Error(`playSolo → ${r}`);
  await P.waitFor(`!!(${S}.game && /play|live|run/.test(${S}.game.phase))`, 60_000); await sleep(g === 'overclock' ? 3000 : 6000);
  const H = SOLO[g]; if (H) { await P.waitFor(`!!(${H.up})`, 60_000); await sleep(600); for (let i = 0; i < 6; i++) { await H.start(P).catch(() => {}); if (await P.waitFor(H.on, 4000)) break; } await H.play(P); await sleep(6000); }
  const [code, m] = await P.ev(`[${S}.code, ${S}.game.matchId]`); log(`${T}: a deploy in the run (${await P.ev(`${S}.game.phase`)})`);
  await P.ev(DRIVER); await deploy(P);
  if (H) await H.kill(P);
  if (g === 'overclock') await playRun(P); else if (!await P.waitFor(`!!(${S}.game && ${S}.game.phase === 'final')`, 240_000)) throw new Error(`the run never ended (${await P.ev(`${S}.game && ${S}.game.phase`)})`);
  const o = await waitOutcome(P, code, m); ok(!!o && !o.error, `${T}: the server answered for the run (${JSON.stringify(o).slice(0, 160)})`);
  await sleep(2500);
  await judge(P, T);
  if (process.env.SHOTS) await P.p.screenshot({ path: `${process.env.SHOTS}/update-${g}.png` }).catch(() => {});
  await P.ev("import('/js/room.js').then(m => m.leaveRoom())"); await P.waitFor(`!${S}.code`, 20_000); await after(P, T); return P;
});

for (const g of Object.keys({ ...D, ...OTHERS })) await put(`progress/dlive/${g}`, { from: dayOf(dayNum(day()) - 1), at: Date.now(), by: 'e2e-phone-update' });
await sleep(1000);
const PAR = Number(opt('par', '3'));
await Promise.all(Array.from({ length: PAR }, async () => { while (jobs.length) { const [k, f] = jobs.shift(); let P = null; try { P = await f(); } catch (e) { ok(false, `${k} stopped: ${e && e.message}`); } if (P) { await P.ctx.close().catch(() => {}); await P.air.close().catch(() => {}); } } }));
await browser.close();
const bad = results.filter(r => !r.ok).length;
console.log(`\n${results.length - bad} / ${results.length} OK`);
process.exit(bad ? 1 : 0);
