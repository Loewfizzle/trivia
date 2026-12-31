// BOT BLITZ P4E — WHILE IT IS STILL LOADING (docs/botblitz.md "THE FIRST START" · "THE LOADING PICTURE"), on the lab page: PLAY AGAIN, lost graphics, a sound asked for that is not there, a file of the start that
// never comes (TRY AGAIN · BACK), a line that says nothing (SLOW CONNECTION), reduced motion.
//   node tests/integration/botblitz-loading.mjs "<chromium>" [outDir] [--base=http://localhost:5173] [--only=again,lost,sounds,fail,back,slow,calm]
import puppeteer from './kit/puppeteer.mjs';
import { planned } from './kit/planned.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null, flag = (k, d) => (argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=').slice(1).join('='), BASE = flag('base', process.env.E2E_SITE || 'http://localhost:5173'); if (OUT) mkdirSync(OUT, { recursive: true });
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(BASE)) throw new Error('this machine only');
const PLAN = { again: 4, lost: 5, sounds: 3, fail: 4, back: 2, slow: 4, calm: 2 }, only = flag('only', Object.keys(PLAN).join()).split(','), fails = []; let n = 0; const ok = (c, w) => { n++; if (!c) fails.push(w); console.log(c ? 'OK  ' : 'FAIL', w); };
planned('botblitz-loading', only.reduce((s, k) => s + PLAN[k], 0), () => n);
const open = () => puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 180000, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
/** `hold` = the files that hang until __free(), `kill` = the files that fail until __cure() */
async function page(qs, { hold = '', kill = '', calm = false, ready = true } = {}) {
  const b = await open(), p = await b.newPage(), errs = []; await p.setViewport({ width: 390, height: 844, deviceScaleFactor: OUT ? 3 : 1, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(e.message)); if (calm) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.evaluateOnNewDocument((H, K) => {
    const real = window.fetch.bind(window), w = []; let h = H && new RegExp(H), k = K && new RegExp(K); window.__asked = {}; window.__free = () => { h = null; w.splice(0).forEach(go => go()); }; window.__cure = () => { k = null; };
    window.fetch = (u, o) => { const s = String((u && u.url) || u), f = s.split('/').pop().split('?')[0]; window.__asked[f] = (window.__asked[f] || 0) + 1; if (k && k.test(s)) return Promise.reject(new TypeError('no such file')); return (h && h.test(s) ? new Promise(go => w.push(go)) : Promise.resolve()).then(() => real(u, o)); };
  }, hold, kill);
  await p.goto(`${BASE}/botblitz-lab.html${qs}`, { waitUntil: 'domcontentloaded' }); if (ready) await p.waitForFunction("document.body.dataset.ready==='1'", { timeout: 60000 });
  const wait = (js, ms = 20000) => p.waitForFunction(js, { timeout: ms, polling: 50 }).then(() => true, () => false);
  return { p, errs, wait, ev: js => p.evaluate(js), tap: t => p.evaluate(s => { const e = [...document.querySelectorAll('button')].find(x => x.offsetParent && x.textContent.trim() === s); if (e) e.click(); return !!e; }, t), shot: async f => { if (OUT) { await p.evaluate("document.querySelectorAll('.bb-tab,.bb-panel').forEach(e => e.style.display = 'none')"); await p.screenshot({ path: join(OUT, `loading-${f}.png`) }); } }, close: () => b.close() };
}
const FIVE = "['mothership', 'megabot', 'ufo', 'brute', 'giant', 'boss'].every(n => __bb.arrivals.here(n))", GLB = 'megabot|ufo|brute|giant|boss\\.glb|mothership';
const S = {
  async again() {
    const P = await page('?zone=3&count=3&open=0&auto=worst&sound=0', { hold: 'megabot|brute|boss\\.glb' }), prog = await P.ev('__bb.view.programs()'); await P.wait("(() => { __bb.skip(30); return __bb.state() === 'over'; })()", 60000); await P.wait('__bb.shown()');
    ok(!(await P.ev(FIVE)), 'the run is over and three models are still on their way'); await P.tap('PLAY AGAIN'); ok(await P.wait("__bb.state() === 'run' && __bb.run().t > 20", 15000), 'PLAY AGAIN: the next run is on at once'); await P.ev('__free()');
    // (P4H: the course is by chance, and a model lands only while its enemy is not on the road (view.js#idle). A run that ended with THE BRUTE in sight keeps him waiting for the next one: so the next one is played)
    ok(await P.wait(`(() => { if (${FIVE}) return true; if (__bb.state() === 'over' && __bb.shown()) { const e = [...document.querySelectorAll('button')].find(x => x.offsetParent && x.textContent.trim() === 'PLAY AGAIN'); if (e) e.click(); } return false; })()`, 30000), '… and they land in it, or in the next one if this one ends with their enemy on the road'); ok(await P.ev('__bb.view.programs()') === prog && !P.errs.length, `no new program, no error (${P.errs.slice(0, 2)})`); await P.close();
  },
  async lost() {
    const P = await page('?count=120&gun=rifle&seed=look-2&open=0&auto=1&sound=0', { hold: 'megabot|brute|boss\\.glb' }); await P.wait('__bb.run().t > 90 && __bb.arrivals.here("mothership")'); const t = await P.ev('(() => { __bb.drop(); return __bb.run().t; })()'); await P.wait('__bb.gl().down', 5000);
    ok(await P.wait('__bb.gl().back >= 1 && !__bb.gl().down', 40000), 'graphics lost while three models are on their way: the picture is back'); ok(await P.wait('__bb.arrivals.here("mothership")'), 'what was here is here again'); ok(await P.wait(`!__bb.paused() && __bb.run().t > ${t} + 10`, 15000), 'the run goes on'); await P.ev('__free()'); ok(await P.wait(FIVE, 30000), 'the others land in the new picture');
    const gl = await P.ev("(() => { const g = __bb.view.renderer.getContext(); return `${g.isContextLost() ? 'lost' : 'there'} ${g.getError()}`; })()"); ok(!P.errs.length && gl === 'there 0', `no error (${gl} ${P.errs.slice(0, 2)})`); await P.close();
  },
  async sounds() {
    const P = await page('?count=120&gun=rifle&seed=look-2&open=0&auto=1', { hold: '\\.mp3' }), names = await P.ev("import('/js/games/botblitz/sfx-set.js').then(m => Object.keys(m.SET))"); await P.wait('__bb.run().t > 60');
    ok(names.length === 67 && await P.ev(`(() => { for (const n of ${JSON.stringify(names)}) { try { __bb.sfx.play(n); } catch (e) { return n + e.message; } } return true; })()`) === true, 'each of the 65 sounds asked for before it is here: silence, no error'); ok(await P.wait(FIVE, 30000), 'the models come although no sound does'); await P.ev('__free()'); ok(await P.wait('__bb.arrivals.waiting().length === 0', 40000) && !P.errs.length, `the sounds come (${P.errs.slice(0, 2)})`); await P.close();
  },
  async fail() {
    const P = await page('?open=0&sound=0', { kill: 'hero-bot', ready: false }); ok(await P.wait("[...document.querySelectorAll('button')].some(b => b.offsetParent && b.textContent.trim() === 'TRY AGAIN')", 30000), 'the leader never comes: TRY AGAIN'); await new Promise(r => setTimeout(r, 300)); await P.shot('try-again');
    const asked = await P.ev("__asked['hero-bot.glb']"); ok(asked >= 3 && asked <= 4 && /DIDN.T LOAD/.test(await P.ev("document.querySelector('.bb-load').innerText")), `after three times (${asked}, the look ahead with them), in plain words`); await P.ev('__cure()'); await P.tap('TRY AGAIN'); ok(await P.wait("document.body.dataset.ready==='1' && __bb.view.info().calls > 5", 40000), 'TRY AGAIN: the game starts'); ok(!P.errs.length && await P.wait("!document.querySelector('.bb-load')", 5000), `the picture is gone, no error (${P.errs.slice(0, 2)})`); await P.close();
  },
  async back() { const P = await page('?open=0&sound=0', { kill: 'night\\.webp', ready: false }); ok(await P.wait("[...document.querySelectorAll('button')].some(b => b.offsetParent && b.textContent.trim() === 'BACK')", 30000), 'the sky never comes: BACK is there'); const at = await P.ev('performance.timeOrigin'); await P.tap('BACK'); ok(await P.wait(`performance.timeOrigin !== ${at}`, 15000), 'BACK leaves the picture (the lab: loaded again)'); await P.close(); },
  async slow() {
    const P = await page('?open=0&sound=0', { hold: 'night\\.webp', ready: false }), t0 = Date.now(); ok(await P.wait("document.querySelector('.bb-load-in.is-on')", 5000), 'THE SQUAD is there'); ok(!/SLOW/.test(await P.ev("document.querySelector('.bb-load').innerText")) && !(await P.ev("(() => { const h = document.querySelector('.bb-hint'); return !!h && getComputedStyle(h).opacity > 0.05 && !!h.offsetParent && !document.querySelector('.bb-load'); })()")), 'no SLOW yet, no DRAG while nothing can be dragged');
    ok(await P.wait("/SLOW CONNECTION/.test(document.querySelector('.bb-load').innerText)", 12000) && Date.now() - t0 > 5500, `SLOW CONNECTION · STILL LOADING after ${((Date.now() - t0) / 1000).toFixed(1)} s`); await new Promise(r => setTimeout(r, 300)); await P.shot('slow'); const N = Number((await P.ev("document.querySelector('.bb-load').innerText")).match(/(\d+)%/)[1]); await P.ev('__free()'); ok(N < 90 && await P.wait("document.body.dataset.ready==='1'", 40000) && !P.errs.length, `it stood at ${N} %, then it starts`); await P.close();
  },
  async calm() { const P = await page('?open=0&sound=0', { hold: 'night\\.webp', ready: false, calm: true }); await P.wait("document.querySelector('.bb-load-in.is-on')", 5000); await P.ev("(() => { window.__flare = 0; const w = setInterval(() => { const f = document.querySelector('.bb-load-t.is-flare.is-on'); if (f) window.__flare++; if (!document.querySelector('.bb-load')) clearInterval(w); }, 10); __free(); })()"); ok(await P.wait("document.body.dataset.ready==='1' && !document.querySelector('.bb-load')", 40000), 'reduced motion: it starts'); ok(await P.ev('__flare') === 0, '… without the flare'); await P.close(); },
};
const todo = [...only], LANES = 3; await Promise.all(Array.from({ length: LANES }, async () => { while (todo.length) { const k = todo.shift(); try { await S[k](); } catch (e) { fails.push(`${k}: ${e.message}`); console.log('FAIL', k, e.message); } } }));
console.log(fails.length ? `\n${fails.length} FAILED\n${fails.join('\n')}` : `\nALL ${n} OK`); process.exit(fails.length ? 1 : 0);
