// SIDEWAYS P5B — THE BLANK SCORE, PROVEN (docs/sideways.md "THE LOST CONTEXT"): the owner's iPhone — after a few REMATCHES the CORNERS count
// at the top went BLANK. On the LOCAL EMULATORS (NEVER THE LIVE SITE), the real cartridge, 15 rematches:
//   S  SOLO — PLAY NOW, then 10 × PLAY AGAIN (the stage kept warm — the INSTANT AGAIN), the page's height flipped between runs (Safari's
//      toolbar: a re-bake of the GL HUD each time): after EVERY run's start the score's own pixels are read off the picture (the same frame
//      drawn with the HUD and without it); the GPU's texture + geometry counts and the live WebGL contexts stay FLAT · run 5: a LOST CONTEXT
//      mid-run (WEBGL_lose_context, never given back) → the rebuild → the score still draws, the run goes on
//   M  A MATCH of two — the start + 5 × REMATCH (each a NEW stage: the old one's context given back — forceContextLoss): the score draws
//      on both phones in every match; the live contexts stay FLAT on both
//   node tests/integration/e2e-sideways-rematch.mjs "<chromium>" [outDir]      (ONLY=solo | ONLY=match)
import { planned } from './kit/planned.mjs';
planned('e2e-sideways-rematch', 26, () => n, { part: !!process.env.ONLY });   // (BUG HUNT, Dec 22: an early end is a failure)
if (process.env.GPU === 'off') delete process.env.GPU; else process.env.GPU = process.env.GPU || '1';
const { mkdirSync } = await import('node:fs');
const { join } = await import('node:path');
const { default: puppeteer } = await import('./kit/puppeteer.mjs');
const { guardUrl } = await import('./kit/live-guard.mjs');
const { createHarness } = await import('./kit/harness.mjs');

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = (argv[1] || 'C:/Users/benja/Downloads/NEON/sideways-p5b/rematch').replace(/\\/g, '/');
mkdirSync(OUT, { recursive: true });
guardUrl(BASE, 'e2e-sideways-rematch.mjs');
const ONLY = process.env.ONLY || '';
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [];
let n = 0;
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); return !!c; };
const S = 'window.__arcade.state', G = 'window.__swGame', ST = 'window.__swStage';
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && window.__arcade.state.ready && !!window.__arcade.state.uid';

/** every WebGL context the page makes, from its first line (the live ones = not lost) */
const COUNT_GL = () => {
  const all = window.__glAll = [];
  const og = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (k, o) { const c = og.call(this, k, o); if (c && /webgl/.test(k) && !all.includes(c)) all.push(c); return c; };
};
/** THE SCORE's OWN PIXELS: the stage's frame drawn without the HUD, then with it — the pixels it changes in the number's box.
 *  (BUG HUNT, Dec 22 — red since THE FADE, Dec 18: it counted near-white pixels, and the number is drawn at 45 % while the road is behind it) */
const HUD_PX = `(() => {
  const s = window.__swStage; if (!s || !s.view || !s.hud) return null;
  const v = s.view, gl = v.renderer.getContext(), i = v.info(), r = s.el.querySelector('.sw-num').getBoundingClientRect(), c = v.canvas.getBoundingClientRect();
  const x0 = Math.max(0, Math.floor((r.left - c.left) * i.dpr)), w = Math.ceil(r.width * i.dpr), h = Math.ceil(r.height * i.dpr), y0 = Math.max(0, Math.round(i.pxH - (r.bottom - c.top) * i.dpr));
  const A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4);
  const drawn = (P, Q) => { let n = 0; for (let k = 0; k < P.length; k += 4) if (Math.abs(P[k] - Q[k]) + Math.abs(P[k + 1] - Q[k + 1]) + Math.abs(P[k + 2] - Q[k + 2]) > 90) n++; return n; };
  v.frame(s.D); gl.readPixels(x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, B);
  v.frame(s.D); s.hud.frame(s.hudRec, new Float64Array(64), 0, c.width, c.height); gl.readPixels(x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, A);
  const all = window.__glAll || [];
  return { own: drawn(A, B), num: s.hud.info().num, corners: s.R.car.corners, on: s.hudRec[0], mem: { ...v.renderer.info.memory }, bakes: s.hud.info().baked, gl: s.gl ? s.gl() : null, made: all.length, live: all.filter(x => !x.isContextLost()).length };
})()`;
const SEEN = 60;   // (the digits' own pixels at 390 @2; a blank HUD reads 0)

// ============================================================================================ S — SOLO: PLAY NOW + 10 × PLAY AGAIN
async function solo() {
  const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  const slot = `swr${Date.now() % 100000}`;
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'REMATCH', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true, sfxOff: true })); localStorage.setItem('ns:look', 'night'); } catch { /* fine */ } }, slot);
  await p.evaluateOnNewDocument(COUNT_GL);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(60); } return false; };
  const tap = async sel => { const r = await p.evaluate(q => { const el = document.querySelector(q); if (!el) return null; const x = el.getBoundingClientRect(); return [x.left + x.width / 2, x.top + x.height / 2]; }, sel); if (r) await p.touchscreen.tap(r[0], r[1]); return r; };
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2&when=2026-11-10T20:30&swbot=novice`, 'e2e-sideways-rematch.mjs'), { waitUntil: 'domcontentloaded' });
  if (!await waitFor(UP, 60000)) throw new Error('the city never came up');
  await tap('.nd-tab-play');
  await waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row[data-game=\"sideways\"]')", 8000); await sleep(450);
  await tap('.nd-shelf-row[data-game="sideways"]');
  await waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game=\"sideways\"] .nd-card-solo')", 8000); await sleep(450);
  await tap('.nd-card-solo');
  ok(await waitFor(`${S}.game && ${S}.game.id === 'sideways' && !!${ST} && !!${G}`, 40000), 'SOLO: PLAY NOW → the stage');
  const rows = [];
  for (let k = 0; k <= 10; k++) {
    const m0 = await p.evaluate(`${S}.game.matchId`);
    if (k > 0) {
      // PLAY AGAIN (the console's INSTANT AGAIN — the stage kept warm), the page's height flipped first (Safari's toolbar: a re-bake)
      await p.setViewport({ width: 390, height: k % 2 ? 760 : 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await sleep(300);
      await p.evaluate("(() => { const b = document.querySelector('.sw-final .final-bar') || [...document.querySelectorAll('.sw-final button')].find(x => /PLAY AGAIN/.test(x.textContent)); b.click(); })()");
      if (!await waitFor(`${S}.game && ${S}.game.matchId !== '${m0}' && ${S}.game.phase === 'play' && ${ST} && ${ST}.state() === 'ready'`, 30000)) { ok(false, `SOLO ${k}: PLAY AGAIN never came back to the title`); break; }
      await p.evaluate(`${ST}.start()`);
    }
    if (!await waitFor(`${ST}.state() === 'run' && ${ST}.R.car.t > 30`, 40000)) { ok(false, `SOLO ${k}: the run never started`); break; }
    if (k === 5) {
      // A LOST CONTEXT mid-run (never given back): the rebuild a moment later — the run goes on
      const t0 = await p.evaluate(`${ST}.R.car.t`);
      await p.evaluate(`${ST}.view.renderer.getContext().getExtension('WEBGL_lose_context').loseContext()`);
      const back = await waitFor(`${ST}.gl().rebuilds >= 1 && !${ST}.gl().lost`, 15000);
      const t1 = await p.evaluate(`${ST}.R.car.t`);
      ok(back && t1 > t0, `SOLO ${k}: a LOST CONTEXT mid-run → rebuilt (${JSON.stringify(await p.evaluate(`${ST}.gl()`))}); the run ticked on (${t0} → ${t1})`);
      await waitFor(`${ST}.state() !== 'run' || ${ST}.R.car.t > ${t1 + 10}`, 5000);
    }
    const r = await p.evaluate(HUD_PX);
    rows.push(r);
    ok(r && r.own >= SEEN && r.num === r.corners, `SOLO ${k ? `PLAY AGAIN ${k}` : 'the first run'}: THE SCORE DRAWS — ${r ? r.own : '?'} pixels of its own (the number ${r && r.num}) · textures ${r && r.mem.textures} · geometries ${r && r.mem.geometries} · bakes ${r && r.bakes} · contexts ${r && r.live} live of ${r && r.made}`);
    if (k === 0 || k === 10) await p.screenshot({ path: join(OUT, `solo-run-${k}.png`) });
    if (!await waitFor(`${S}.game && ${S}.game.phase === 'final' && !!document.querySelector('.sw-final .sw-fin .sw-ec-n')`, 120000)) { ok(false, `SOLO ${k}: no podium`); break; }
  }
  if (rows.length >= 11) {
    const a = rows[1], z = rows[10], mx = k => Math.max(...rows.slice(1).map(r => r.mem[k]));
    ok(z.mem.textures <= a.mem.textures + 2 && mx('textures') <= a.mem.textures + 4, `SOLO: the GPU's TEXTURES stay flat over 10 PLAY AGAINs + ${z.bakes - a.bakes} re-bakes (${rows.map(r => r.mem.textures).join(' → ')})`);
    ok(z.mem.geometries <= a.mem.geometries + 4, `SOLO: the GEOMETRIES stay flat (${rows.map(r => r.mem.geometries).join(' → ')})`);
    ok(rows.every(r => r.live === rows[0].live) && rows[0].live <= 2, `SOLO: the LIVE WebGL contexts stay flat (${rows.map(r => r.live).join(' · ')} live; ${z.made} made — the lost one's rebuild among them)`);
  }
  ok(!errs.length, `SOLO: no page error (${errs.slice(0, 2).join(' | ')})`);
  await b.close();
}

// ============================================================================================ M — A MATCH of two + 5 × REMATCH
async function match() {
  const H = await createHarness({ name: 'swr', slot: `swr${Date.now() % 10000}m`, hook: '__swGame', sizes: [[390, 844]], out: `${OUT}/match/`, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: async p => { await p.evaluateOnNewDocument(COUNT_GL); await p.evaluateOnNewDocument(() => { try { localStorage.setItem('ns:look', 'night'); } catch { /* */ } }); } });
  const pages = H.pages;
  await dbPut('testSidewaysCounts', null);
  const host = await H.joinAll(2);
  for (const p of pages) {
    await p.evaluate(() => { const u = new URL(location.href); u.searchParams.set('swbot', 'novice'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); });
    // (THE BOT-START GUARD, e2e-sideways-match's: a new stage's test ghost never taps a SOLO start in a match — the match's adopt starts the run)
    await p.evaluate(() => { if (window.__swGuard) return; window.__swGuard = setInterval(() => { const X = window.__swStage; if (X && !X.__guarded) { X.__guarded = true; X.hooks({ go: () => { const d = document.querySelector('.sw-dip'); if (d) d.classList.remove('is-on'); return new Promise(() => {}); } }); } }, 4); });
  }
  const until = async (fn, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(150); } return null; };
  const rows = [];
  for (let k = 0; k <= 5; k++) {
    const m0 = await host.evaluate(`(${S}.game || {}).matchId || ''`);
    if (k === 0) await H.startGame(host, 'sideways', {});
    else if (!await host.evaluate(() => { const b = document.querySelector('.sw-final .final-rematch'); if (!b) return false; b.click(); return true; })) { ok(false, `MATCH ${k}: no REMATCH on the host's podium`); break; }
    const driving = await until(async () => (await Promise.all(pages.map(p => p.evaluate(`!!(${S}.game && ${S}.game.matchId !== '${m0}' && window.__swStage && window.__swStage.state() === 'run' && window.__swStage.R.car.t > 30)`)))).every(Boolean), 60000);
    if (!driving) { ok(false, `MATCH ${k}: the two phones never drove`); break; }
    const r = await Promise.all(pages.map(p => p.evaluate(HUD_PX)));
    rows.push(r);
    ok(r.every(x => x && x.own >= SEEN && x.num === x.corners), `MATCH ${k ? `REMATCH ${k}` : 'the start'}: THE SCORE DRAWS on both phones — ${r.map(x => x && `${x.own} px (the number ${x.num}) · ${x.live} live of ${x.made} contexts · textures ${x.mem.textures}`).join(' | ')}`);
    if (k === 5) await host.screenshot({ path: join(OUT, 'match-rematch-5.png') });
    const pod = await until(async () => (await Promise.all(pages.map(p => p.evaluate(`!!(${S}.game && ${S}.game.phase === 'final' && document.querySelector('.sw-final .final'))`)))).every(Boolean), 180000);
    if (!pod) { ok(false, `MATCH ${k}: no podium`); break; }
    await sleep(1500);
  }
  if (rows.length >= 6) {
    ok(rows.every(r => r.every((x, i) => x.live === rows[0][i].live)) && rows[0].every(x => x.live <= 2), `MATCH: the LIVE WebGL contexts stay FLAT over 5 REMATCHES (${rows.map(r => r.map(x => x.live).join('/')).join(' · ')}; made ${rows[5].map(x => x.made).join(' / ')} — each rematch's old one given back)`);
    ok(rows.every(r => r.every((x, i) => x.mem.textures <= rows[0][i].mem.textures + 2)), `MATCH: each new stage's GPU counts = the first's (textures ${rows.map(r => r.map(x => x.mem.textures).join('/')).join(' · ')})`);
  }
  ok(!H.errors.filter(e => !/check failed/.test(e)).length, `MATCH: no page error (${H.errors.filter(e => !/check failed/.test(e)).slice(0, 2).join(' | ')})`);
  await H.browser.close();
}

try {
  if (ONLY !== 'match') await solo();
  if (ONLY !== 'solo') await match();
} catch (e) { ok(false, `the run threw: ${(e && e.stack) || e}`); }
await dbPut('testSidewaysCounts', null).catch(() => {});
console.log(`\n${n - fails.length} / ${n} checks passed${fails.length ? ` — ${fails.length} FAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
