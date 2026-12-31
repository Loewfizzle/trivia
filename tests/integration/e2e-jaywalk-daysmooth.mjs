// JAYWALK — DAY SMOOTH (Dec 31 2026 — docs/games/passes/jaywalk-daysmooth.md): the REAL game (a solo run from a room) on the LOCAL EMULATORS + scripts/serve.mjs
// --emu, NEVER THE LIVE SITE. Two phones, one after the other: the page as it is · the page with every old side asked for (&jwclock=old&daygpu=old&sky=old).
//   · the switches in the address reach the run · how EVENLY the movers advance against the frame's own timestamps (the new clock: exactly; the old: not) under
//     a busy page · New Year's Eve by day: the fireworks + the snow in their own band (old: under the tinted band) · the run ends, REPLAY = LIVE, counted once
//   node tests/integration/e2e-jaywalk-daysmooth.mjs "<chromium>" [outDir]   (E2E_BASE)
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
const { createHarness } = await import('./kit/harness.mjs');
const { guardUrl } = await import('./kit/live-guard.mjs');
const { planned } = await import('./kit/planned.mjs');
const { verifyNode, setAntiCheat } = await import('../../api/_lib/jaywalk.js');
setAntiCheat(false);
guardUrl(process.env.E2E_BASE || 'http://localhost:5173', 'e2e-jaywalk-daysmooth.mjs');
const OUTDIR = process.argv.slice(3).find(a => !a.startsWith('--')) || './shots-jaywalk-daysmooth';
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
await fetch(`${DB}/testJwAntiCheat.json?${NS}`, { method: 'PUT', headers: AUTH, body: 'false' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 30000, step = 150) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };
const BOOK = [];
planned('e2e-jaywalk-daysmooth', 16, () => BOOK.length);
const ok = (c, what) => { BOOK.push({ what, ok: !!c }); console.log(c ? 'OK  ' : 'FAIL', what); return !!c; };
const G = 'window.__jwGame';

async function phone(who, qs, want) {
  const H = await createHarness({ name: `jwds-${who}`, slot: `jwds${who}${Date.now() % 10000}x`, out: OUTDIR, hook: '__jwGame', sizes: [[390, 844]], extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], query: `&jwday=2026-12-31${qs}` });
  try {
    const p = await H.joinAll(1), code = H.code, uid = H.uids[0];
    await p.evaluate("import('/js/games/kit/look.js').then(m => m.saveLook('day'))");
    await H.startGame(p, 'jaywalk', {});
    await until(() => p.evaluate(`!!${G} && ${G}.state().waiting`), 60000);
    await until(() => p.evaluate(`(() => { const s = ${G}.state(); return s.info.look === 'day' && s.season && s.season.sp && s.season.sp.fw; })()`), 30000);
    const sw = await p.evaluate(`${G}.sw()`);
    ok(JSON.stringify(sw) === JSON.stringify(want), `${who}: the address reaches the run (${JSON.stringify(sw)}; ${await p.evaluate('location.search')})`);
    for (let k = 0; k < 6 && await p.evaluate(`${G}.state().waiting`); k++) { await p.touchscreen.tap(195, 520); await sleep(600); }
    ok(!!(await until(() => p.evaluate(`${G}.state().mode === 'run' && ${G}.state().proven`), 30000)), `${who}: the run is on, on its proof node`);
    await p.evaluate(`${G}.bot(true, { steady: true })`);
    // a busy page: 0 – 9 ms of work before the game's own code in every frame, a different one each time — what a phone does
    await p.evaluate(() => { let i = 0, at = 0; const R = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => R(t => { if (t !== at) { at = t; const e = performance.now() + (i++ * 7919) % 9; while (performance.now() < e); } cb(t); }); });
    await sleep(1500); await p.evaluate(`${G}.clearFrames()`); await sleep(6000);
    const ev = await p.evaluate(`${G}.even()`), off = [];
    for (let i = 1; i < ev.length; i++) { const dt = ev[i][0] - ev[i - 1][0]; if (dt > 0 && dt < 40) off.push(Math.abs((ev[i][1] - ev[i - 1][1]) * 1000 / 60 - dt)); }
    off.sort((a, b) => a - b);
    const p50 = off[off.length >> 1], p95 = off[Math.floor(off.length * 0.95)];
    if (want.clock === 'frame') ok(off.length > 100 && p95 < 0.05, `${who}: EVEN — a frame's movement = its own time, to ${p95.toFixed(3)} ms (p95; median ${p50.toFixed(3)}, ${off.length} frames)`);
    else ok(off.length > 100 && p95 > 1, `${who}: the clock before — a frame's movement is off its own time by ${p50.toFixed(2)} ms (median), ${p95.toFixed(2)} ms (p95)`);
    const dom = await p.evaluate(() => { const at = s => { const e = document.querySelector(s); return !e ? 'none' : e.closest('.jw-skytop') ? 'own' : e.closest('.jw-skyline') ? 'band' : '?'; }, t = document.querySelector('.jw-skytop'), k = document.querySelector('.jw-skyline'), w = document.querySelector('.jw-seawall'); return { fw: at('.jw-fw'), snow: at('.jw-sky-snow'), slide: t ? t.firstChild.style.transform === document.querySelector('.jw-skyline-img').style.transform : null, foot: t ? Math.abs(t.getBoundingClientRect().bottom - w.getBoundingClientRect().top) : null, top: t ? Math.abs(t.getBoundingClientRect().top - k.getBoundingClientRect().top) : null }; });
    ok(want.sky ? dom.fw === 'band' && dom.foot === null : dom.fw === 'own' && dom.slide && dom.foot < 0.6 && dom.top < 0.6, `${who}: New Year's Eve by day — the fireworks ${want.sky ? 'under the band\'s tint, as before' : 'in their own band, its foot on the sea wall, sliding with the picture'} (${JSON.stringify(dom)})`);
    ok(dom.snow === 'none' || dom.snow === (want.sky ? 'band' : 'own'), `${who}: … the snow with them (${dom.snow})`);
    await p.screenshot({ path: `${OUTDIR}/${who}.png` });
    await p.evaluate(`${G}.bot(false)`);
    const end = await until(async () => { const s = await p.evaluate(`${G}.state()`); return s.over ? s : null; }, 75000);
    const node = await until(async () => { const n = await dbGet(`rooms/${code}/jw/${end.matchId}/${uid}`); return n && n.e ? n : null; }, 20000), v = verifyNode({ code, matchId: end.matchId, node });
    ok(v.ok && !v.cut && v.result.lanes === end.best, `${who}: REPLAY = LIVE — the server's judge ${v.ok ? v.result.lanes : v.why} = the phone's ${end.best} lanes`);
    ok(!!(await until(async () => { const r = await dbGet(`results/${code}_${end.matchId}`); return r && r.st === 'done'; }, 40000, 300)), `${who}: the result is COUNTED`);
    const E = H.errors.filter(x => !/^check failed/.test(x)); ok(!E.length, `${who}: no page errors${E.length ? ` — ${E.slice(0, 3).join(' | ')}` : ''}`);
  } catch (e) { ok(false, `${who} FATAL ${e.stack || e.message}`); } finally { await H.browser.close().catch(() => {}); }
}
await phone('new', '', { clock: 'frame', daygpu: '', sky: '' });
await phone('old', '&jwclock=old&daygpu=old&sky=old', { clock: 'old', daygpu: 'old', sky: 'old' });
const bad = BOOK.filter(x => !x.ok);
console.log(`\n${BOOK.length - bad.length} / ${BOOK.length}`);
process.exit(bad.length ? 1 : 0);
