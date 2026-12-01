// THE BOOT CLEANUP (Dec 1 2026) — THE LIGHT FRAME: every frame the browser PRESENTS from a load's first paint through the reveal (+ 2.5 s), each one's
// mean brightness + its brightest block (a 12 × 26 grid — a small lit sign is a point, a flash is a block), and which frames are LIGHTER than the boot's
// dark while the boot screen is up, or far lighter than the city they come to after it (the owner's iPhone: "a WHITE FLASH at the start of a load").
//   node load-cast.mjs "<chromium>" [--engine cr|wk] [--looks night,day] [--cases cold,warm,reload,hide,slowhtml,slowcss,standalone] [--cpu 4] [--size 402x874]
//                      [--out <dir>] (the frames as jpg) [--base http://localhost:5173] [--qs "&force=…"]
// Chromium: the compositor's own frames (CDP's screencast, over the navigations too). WebKit: Playwright's video of the page (25 fps), read back frame by frame.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { lightFrames, READ } from './kit/light-frames.mjs';
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const argv = process.argv.slice(2), BROWSER = argv[0];
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const BASE = String(opt('base', process.env.E2E_BASE || 'http://localhost:5173')), ENGINE = String(opt('engine', 'cr'));
const [W, H] = String(opt('size', '402x874')).split('x').map(Number), CPU = Number(opt('cpu', 0)) || 0, OUT = opt('out', '') || '', QS = String(opt('qs', ''));
const LOOKS = { day: 'when=2026-12-01T13:00&wx=clear', night: 'when=2026-12-01T20:30&wx=clear', dawn: 'when=2026-12-01T07:28&wx=clear' };
const GR = '&tz=America/Detroit&at=42.96,-85.67';
const AFTER = Number(opt('after', 2500)) || 2500;   // (how long past the boot screen — THE DAYTIME POP-INS look at 15 s)
const looks = String(opt('looks', 'night,day')).split(','), cases = String(opt('cases', 'cold,warm,reload,hide')).split(',');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const urlOf = look => guardUrl(`${BASE}/?emu&slot=lc&${LOOKS[look] || LOOKS.night}${GR}&city=2${QS}`, 'load-cast.mjs');
const SHOWN = '(() => { try { const p = window.__district && window.__district.loadProbe && window.__district.loadProbe(); return !!(p && p.shown); } catch { return false; } })()';
const GONE = `(() => ${SHOWN} && !document.getElementById('boot'))()`;
// (in the page, before anything: when the city showed + when the boot screen left, in the WALL clock — the frames carry the same)
const INIT = `(() => { try { if (!${!!opt('fresh', false)}) localStorage.setItem('nd:entered', '1'); } catch {} window.__lc = { shown: 0, gone: 0 }; const tick = () => { try { const p = window.__district && window.__district.loadProbe && window.__district.loadProbe(); if (p && p.shown && !__lc.shown) __lc.shown = Date.now(); if (__lc.shown && !__lc.gone) { const b = document.getElementById('boot'); if (!b) __lc.gone = Date.now(); } } catch {} if (!__lc.gone) requestAnimationFrame(tick); }; requestAnimationFrame(tick); })()`;
const reader = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const rows = [];
async function until(p, js, ms = 40000) { const e = Date.now() + ms; while (Date.now() < e) { if (await p.evaluate(js).catch(() => false)) return true; await sleep(30); } return false; }

async function report(name, frames, marks) {
  const pg = await reader.newPage();
  const vals = [];
  for (let i = 0; i < frames.length; i += 30) vals.push(...await pg.evaluate(READ, frames.slice(i, i + 30).map(f => f.data)));
  await pg.close();
  let list = frames.map((f, i) => ({ t: Math.round(f.t - marks.t0), ...vals[i] }));
  if (/reload/.test(name)) { const k = list.findIndex(f => f.mean < 20); if (k > 0) list = list.slice(k); }   // (the old page still up until the new one's first paint)
  const r = lightFrames(list, { shown: marks.shown ? marks.shown - marks.t0 : null });
  console.log(`${name.padEnd(26)} ${String(list.length).padStart(4)} frames · the reveal ${marks.shown ? marks.shown - marks.t0 : '?'} ms · the boot's dark ${r.dark.toFixed(1)} (block ≤ ${r.darkMax.toFixed(0)}) · the city ${r.city.toFixed(1)} · ${r.light.length ? `✗ ${r.light.length} LIGHT: ${r.light.slice(0, 8).map(f => `${f.t} ms ${f.mean.toFixed(0)}/${f.max.toFixed(0)} ${f.why}`).join(' · ')}` : '✓ none'}`);
  if (OUT) { const d = join(OUT, name); mkdirSync(d, { recursive: true }); frames.forEach((f, i) => writeFileSync(join(d, `${String(i).padStart(3, '0')}-${Math.round(f.t - marks.t0)}ms-${vals[i].mean.toFixed(0)}.jpg`), Buffer.from(f.data, 'base64'))); writeFileSync(join(d, 'frames.json'), JSON.stringify({ marks, list })); }
  rows.push({ name, ...r, n: list.length });
}

if (ENGINE === 'cr') {
  for (const look of looks) for (const kase of cases) {
    const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const p = await b.newPage(), cdp = await p.target().createCDPSession();
    await p.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(INIT);
    if (kase === 'standalone') await p.evaluateOnNewDocument("Object.defineProperty(navigator, 'standalone', { get: () => true }); const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode: *standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q);");
    if (CPU) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    if (kase === 'slowcss' || kase === 'slowhtml') {
      await p.setRequestInterception(true);
      p.on('request', r => { const u = r.url(), hold = kase === 'slowcss' ? /\/css\/(base|title|components|screens)\.css/.test(u) : r.isNavigationRequest(); if (hold) setTimeout(() => r.continue().catch(() => {}), 1500); else r.continue().catch(() => {}); });
    }
    const url = urlOf(look);
    if (kase === 'warm' || kase === 'reload' || kase === 'hide') { await p.goto(url, { waitUntil: 'commit', timeout: 60000 }).catch(() => p.goto(url, { waitUntil: 'domcontentloaded' })); await until(p, GONE); await sleep(1500); if (kase === 'warm') await p.goto('about:blank'); }
    // (a page that is not ours is white by itself — about:blank made as dark as the launch picture, so the first frame that is OURS is the one judged)
    if (!['reload', 'hide'].includes(kase)) { await p.evaluate("document.documentElement.style.background = '#03040b'"); await sleep(80); }
    const frames = [];
    cdp.on('Page.screencastFrame', f => { frames.push({ t: (f.metadata.timestamp || Date.now() / 1000) * 1000, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, everyNthFrame: 1, maxWidth: W, maxHeight: H });
    const t0 = Date.now();
    if (kase === 'hide') {
      // (a return from hiding: the page hidden — its own visibility — then shown)
      await p.evaluate("Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__vis || 'visible' }); window.__vis = 'hidden'; document.dispatchEvent(new Event('visibilitychange'));");
      await sleep(2500);
      await p.evaluate("window.__vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));");
      await sleep(3000);
    } else {
      if (kase === 'reload') p.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {}); else p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
      await sleep(250);
      await until(p, GONE); await sleep(AFTER);
    }
    await cdp.send('Page.stopScreencast').catch(() => {});
    const m = await p.evaluate('window.__lc').catch(() => ({}));
    await report(`cr-${look}-${kase}${CPU ? `-${CPU}x` : ''}`, frames, { t0, shown: kase === 'hide' ? 0 : m && m.shown });
    await b.close();
  }
} else {
  const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
  for (const look of looks) for (const kase of cases) {
    const dir = join(tmpdir(), `load-cast-${process.pid}`); mkdirSync(dir, { recursive: true });
    const b = await webkit.launch();
    const state = { viewport: { width: W, height: H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, recordVideo: { dir, size: { width: W, height: H } } };
    const ctx = await b.newContext(state);
    await ctx.addInitScript(INIT);
    if (kase === 'standalone') await ctx.addInitScript("try { Object.defineProperty(navigator, 'standalone', { get: () => true }); } catch {}");
    if (kase === 'slowcss') await ctx.route(/\/css\/(base|title|components|screens)\.css/, r => setTimeout(() => r.continue().catch(() => {}), 1500));
    if (kase === 'slowhtml') await ctx.route(u => u.pathname === '/', r => setTimeout(() => r.continue().catch(() => {}), 1500));
    const p = await ctx.newPage(), tv = Date.now();
    const url = urlOf(look);
    if (kase === 'warm' || kase === 'reload' || kase === 'hide') { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); await until(p, GONE); await sleep(1500); }
    if (!['reload', 'hide'].includes(kase)) { if (kase === 'warm') await p.goto('about:blank'); await p.evaluate("document.documentElement.style.background = '#03040b'").catch(() => {}); await sleep(400); }
    const t0 = Date.now();
    if (kase === 'hide') {
      await p.evaluate("(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__vis || 'visible' }); window.__vis = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); })()");
      await sleep(2500);
      await p.evaluate("(() => { window.__vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); })()");
      await sleep(3000);
    } else { if (kase === 'reload') p.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {}); else p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {}); await sleep(250); await until(p, GONE); await sleep(AFTER); }
    const m = await p.evaluate('window.__lc').catch(() => ({}));
    const video = p.video(); await ctx.close(); const file = await video.path(); await b.close();
    const pg = await reader.newPage(), b64 = readFileSync(file).toString('base64');
    const frames = await pg.evaluate(async b64x => {
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.src = URL.createObjectURL(await (await fetch(`data:video/webm;base64,${b64x}`)).blob());
      await new Promise((r, x) => { v.onloadeddata = r; v.onerror = () => x(new Error('the video')); });
      const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight; const cx = cv.getContext('2d'), out = [];
      const grab = t => { cx.drawImage(v, 0, 0); out.push({ t, data: cv.toDataURL('image/jpeg', 0.75).split(',')[1] }); };
      await new Promise(done => { let last = -1; const cb = (n, m) => { if (m.mediaTime !== last) { last = m.mediaTime; grab(m.mediaTime * 1000); } v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); v.onended = done; v.playbackRate = 0.5; v.play(); });
      return out;
    }, b64);
    await pg.close(); rmSync(dir, { recursive: true, force: true });
    const end = frames.length ? frames[frames.length - 1].t : 0, endWall = Date.now();   // (the video's clock starts at the page's creation)
    void end; void endWall;
    const fr = frames.map(f => ({ t: tv + f.t, data: f.data })).filter(f => f.t >= t0 - 250);
    await report(`wk-${look}-${kase}`, fr, { t0, shown: kase === 'hide' ? 0 : m && m.shown });
  }
}
await reader.close();
const bad = rows.filter(r => r.light.length);
console.log(`\n${rows.length} loads · ${bad.length} with a light frame`);
process.exit(bad.length ? 1 : 0);
