// BOT BLITZ P4E — THE FIRST START, measured on the site as a friend sees it (docs/botblitz.md "THE FIRST START"; NEVER THE LIVE SITE): the emulators, the game's real card, Vercel's caching,
// brotli + HTTP/2 (kit/site-line.mjs), a browser that never saw the game, 390 × 844 at 3 ×, the processor and the line slowed. From the tap on PLAY NOW to the first moving frame, and where the seconds go.
//   node tests/integration/botblitz-first.mjs "<chromium>" [--nets 4g,slow] [--runs 3] [--cpu 4] [--read 2500] [--strip <dir>] [--again] [--play 90] [--json file]
//     --read    how long he reads the card before the tap (ms)          --strip   one picture every half second from the tap, into that folder
//     --again   a second start in the same browser (its cache is warm)  --play N  N seconds of the run after it: every frame over 20 ms, with what landed then
//   E2E_SITE = a serve.mjs --emu (http://localhost:5173) · E2E_DB_PORT / E2E_AUTH_PORT = the emulators' own ports. A timing run: it takes the machine for itself.
import puppeteer from './kit/puppeteer.mjs';
import { startSite, trust } from './kit/site-line.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true; };
const NETS = { '4g': { name: '4G (9 Mbit/s, 70 ms)', mbps: 9, rtt: 70 }, slow: { name: 'slow 4G (1.6 Mbit/s, 150 ms)', mbps: 1.6, rtt: 150 }, off: { name: 'no throttle', mbps: 0, rtt: 0 } };
const nets = String(opt('nets', '4g,slow')).split(','), RUNS = Number(opt('runs', 3)), CPU = Number(opt('cpu', 4)), READ = Number(opt('read', 2500)), STRIP = opt('strip', null), AGAIN = !!opt('again', false), PLAY = Number(opt('play', 0)), JSON_TO = opt('json', null);
const DBP = Number(process.env.E2E_DB_PORT) || 9000, AUP = Number(process.env.E2E_AUTH_PORT) || 9099, NS = 'ns=demo-arcade-default-rtdb', H = { Authorization: 'Bearer owner' }, sleep = ms => new Promise(r => setTimeout(r, ms));
const put = (p, v) => fetch(`http://127.0.0.1:${DBP}/${p}.json?${NS}`, { method: 'PUT', headers: H, body: JSON.stringify(v) }), get = p => fetch(`http://127.0.0.1:${DBP}/${p}.json?${NS}`, { headers: H }).then(r => r.json());
const site = await startSite({ port: 0, to: process.env.E2E_SITE || 'http://localhost:5173', db: DBP, auth: AUP });
if (STRIP) mkdirSync(STRIP, { recursive: true });

/** in the page, before anything of it: what happens when, on its own clock */
const WATCH = () => {
  const W = window.__first = { t0: 0, at: {}, tasks: [], frames: [], jobs: [], loaf: [] }, first = (k, t = performance.now()) => { if (W.t0 && !(k in W.at)) W.at[k] = t; };
  try { performance.setResourceTimingBufferSize(4000); new PerformanceObserver(l => { for (const e of l.getEntries()) W.tasks.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch { /* fine */ }
  // (whose code a long frame ran: the browser's own long-animation-frame, script by script)
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) W.loaf.push([e.startTime, e.duration, (e.scripts || []).filter(s => s.duration > 4).map(s => `${Math.round(s.duration)} ms ${s.invoker} · ${(s.sourceURL || '').replace(/^https?:\/\/[^/]+/, '').replace(/\?.*/, '')} ${s.sourceFunctionName}`), Math.round(e.startTime + e.duration - (e.styleAndLayoutStart || e.startTime + e.duration))]); }).observe({ type: 'long-animation-frame', buffered: true }); } catch { /* fine */ }
  window.__bbJobs = W.jobs;
  let last = 0; const tick = now => {
    requestAnimationFrame(tick); const g = document.querySelector.bind(document); if (!W.t0) return;
    if (g('.bb-app')) first('screen'); if (g('.bb-load, .bb-title')) first('picture'); if (g('.bb-load-in.is-on')) first('squad'); const s = g('.bb-stage'); if (s) first('stage'); if (s && s.classList.contains('is-ready')) { if (W.at.ready) first('moving', now); first('ready'); }
    const G = window.__bbGame; if (G && G.stage.state() !== 'open') first('run', now); if (W.at.moving && last) W.frames.push([now, now - last]); last = now;
  }; requestAnimationFrame(tick);
  new MutationObserver(l => { for (const m of l) if (m.target.classList && m.target.classList.contains('is-dry')) first('shaders'); }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
};
const kindOf = u => (/three\.module|\/vendor\/three/.test(u) ? 'three' : /assets\/botblitz\/sky/.test(u) ? 'sky' : /assets\/botblitz\/models\/(\w[\w-]*)/.test(u) ? RegExp.$1 : /assets\/botblitz\/sound/.test(u) ? 'sounds' : /js\/games\/(botblitz|kit)\//.test(u) ? 'code' : null);

const b = await puppeteer.launch({ executablePath: A[0], headless: true, protocolTimeout: 600000, timing: true, realCompositor: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', trust(), '--autoplay-policy=no-user-gesture-required'] });
/** --profile [mark]: what the page's own thread does from the tap to that mark (screen): the files + the functions it spends its time in */
function busiest(P) {
  const by = new Map(P.nodes.map(n => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const c of n.children || []) up.set(c, n.id); const F = new Map(), U = new Map(), T = new Map(); let all = 0;
  P.samples.forEach((id, i) => { const d = (P.timeDeltas[i] || 0) / 1000; let n = by.get(id); if (!n || /^\(idle\)/.test(n.callFrame.functionName)) return; all += d; const u = q => `${q.callFrame.functionName || '·'} ${q.callFrame.url.replace(/^https?:\/\/[^/]+/, '').replace(/\?.*/, '')}:${q.callFrame.lineNumber + 1}`; F.set(u(n), (F.get(u(n)) || 0) + d);
    const f = n.callFrame.url.replace(/^https?:\/\/[^/]+/, '').replace(/\?.*/, '') || n.callFrame.functionName; U.set(f, (U.get(f) || 0) + d); let top = n; for (let q = up.get(n.id); q != null; q = up.get(q)) { const m = by.get(q); if (m.callFrame.url) top = m; } T.set(u(top), (T.get(u(top)) || 0) + d); });
  const show = (t, M) => { console.log(`   ${t} (${Math.round(all)} ms busy)`); for (const [k, v] of [...M].sort((x, y) => y[1] - x[1]).slice(0, 22)) console.log(`     ${Math.round(v).toString().padStart(5)} ms  ${k}`); }; show('by who asked for it', T); show('by file', U); show('by function', F);
}
async function one(net, n) {
  const N = NETS[net], ctx = await b.createBrowserContext(), p = await noticeSeen(await ctx.newPage()), errs = [], slot = `q${net[0]}${n}${Math.random().toString(36).slice(2, 5)}`; p.on('pageerror', e => errs.push(e.message));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'BENNO', color: 'cyan', avatar: 'bolt' })); } catch { /* fine */ } }, slot); await p.evaluateOnNewDocument(WATCH);
  await p.goto(`${site.url}/?emu&slot=${slot}&city=2${PLAY ? '&bbauto=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.waitForFunction("!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade.state.uid", { timeout: 90000 });
  const uid = await p.evaluate('window.__arcade.state.uid'); let pid = null; for (let i = 0; i < 120 && !pid; i++) { pid = await get(`uids/${uid}`); if (!pid) await sleep(250); } await put(`gtest/botblitz/in/${pid}`, { at: Date.now(), k: 1 }); await put('gtest/botblitz/k', 1);
  await p.reload({ waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForFunction("!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade.state.uid", { timeout: 90000 });   // (he is let in: the page asks who he is as it loads)
  await p.waitForFunction("import('/js/config.js').then(c => c.isFriendTest('botblitz'))", { timeout: 30000 });
  await p.touchscreen.tap(195, 260); await sleep(400);
  const cdp = await p.target().createCDPSession(), out = [];
  for (let k = 0; k < (AGAIN ? 2 : 1); k++) {
    if (!k) { await sleep(2500); await cdp.send('Network.enable'); if (N.mbps) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: N.rtt, downloadThroughput: N.mbps * 125000, uploadThroughput: N.mbps * 62500 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
    else { await p.evaluate("import('/js/room.js').then(m => { m.leaveRoom(); return 1; })"); await p.waitForFunction("!window.__arcade.state.code && window.__arcade.state.view === 'title'", { timeout: 60000 }); await sleep(4000); }
    const card0 = await p.evaluate("(() => { window.__nsGameCard('botblitz'); return performance.now(); })()");
    await p.waitForFunction("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", { timeout: 60000 }); await sleep(READ);
    const at = await p.evaluate(() => { const c = document.querySelector('.nd-card-solo').getBoundingClientRect(); Object.assign(window.__first, { t0: 0, at: {}, frames: [] }); document.addEventListener('pointerup', () => { window.__first.t0 = performance.now(); }, { once: true, capture: true }); return [c.left + c.width / 2, c.top + c.height / 2]; });
    const prof = opt('profile', false); if (prof) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
    const wall = Date.now(); await p.touchscreen.tap(...at); let shots = null;
    if (STRIP && !k) { shots = []; for (let i = 0; i < 60; i++) { const due = wall + i * 500, w = due - Date.now(); if (w > 0) await sleep(w); const f = join(STRIP, `${net}-${n}-${String(i * 0.5).padStart(4, '0')}s.png`); await p.screenshot({ path: f }).then(() => shots.push([i * 0.5, (Date.now() - wall) / 1000])); if (await p.evaluate("!!window.__first.at.moving && performance.now() - window.__first.at.moving > 700")) break; } }
    if (prof) { await p.waitForFunction(`!!window.__first.at.${prof === true ? 'screen' : prof}`, { timeout: 120000, polling: 50 }); busiest((await cdp.send('Profiler.stop')).profile); }
    await p.waitForFunction("!!window.__first.at.moving", { timeout: 60000, polling: 100 }).catch(async e => { console.log('IT NEVER MOVED:', JSON.stringify(await p.evaluate(() => { const G = window.__bbGame, S = G && G.stage; return { at: window.__first.at, t0: window.__first.t0, now: performance.now(), vis: document.visibilityState, app: document.querySelectorAll('.bb-app').length, load: document.querySelectorAll('.bb-load').length, text: (document.querySelector('.bb-load') || {}).innerText, st: S && S.state(), wait: S && S.arrive && S.arrive.waiting(), body: document.body.className, top: document.elementFromPoint(195, 560).className, screen: document.body.innerText.slice(0, 300) }; })), errs); await p.screenshot({ path: 'never-moved.png' }).catch(() => {}); throw e; }); await sleep(600);
    const r = await p.evaluate(() => { const W = window.__first; return { ...W, t0: W.t0, res: performance.getEntriesByType('resource').map(e => [e.name, e.startTime, e.responseEnd, e.transferSize, e.encodedBodySize]), note: null }; });
    if (opt('net-log', false)) for (const [u, s, e, tr] of r.res.filter(x => x[2] > r.t0 - 3000 && x[3] > 300).sort((x, y) => x[1] - y[1])) console.log(`   net ${((s - r.t0) / 1000).toFixed(2)} → ${((e - r.t0) / 1000).toFixed(2)}  ${Math.round(tr / 1024)} KB  ${u.replace(site.url, '').slice(0, 90)}`);
    const rel = v => (v == null ? null : Math.round(v - r.t0)), files = {}; for (const [u, s, e, tr, sz] of r.res) { const q = kindOf(u); if (!q || s < card0 - 50) continue; const f = files[q] ||= { from: Infinity, to: 0, kb: 0, n: 0 }; f.from = Math.min(f.from, s); f.to = Math.max(f.to, e); f.kb += tr > 300 ? tr / 1024 : 0; f.n++; }
    const busy = (x, y) => Math.round(r.tasks.reduce((s, [q, d]) => s + Math.max(0, Math.min(y, q + d) - Math.max(x, q)), 0)), at1 = r.at;
    const L = r.tasks.filter(([s, d]) => at1.shaders && s <= at1.shaders && s + d >= at1.shaders - 5)[0];
    const res = { net, n: `${n}${k ? ' again' : ''}`, start: rel(at1.moving), at: Object.fromEntries(Object.entries(at1).map(([q, v]) => [q, rel(v)])), files: Object.fromEntries(Object.entries(files).map(([q, f]) => [q, { from: rel(f.from), to: rel(f.to), kb: Math.round(f.kb), n: f.n }])), warm: L ? Math.round(L[1]) : null, busyToScreen: busy(r.t0, at1.screen), busyLoad: busy(at1.screen, at1.ready), errs };
    if (PLAY && !k) {
      await p.touchscreen.tap(195, 560); await p.waitForFunction("window.__bbGame && window.__bbGame.stage.state() !== 'open'", { timeout: 30000 }); await p.evaluate('window.__first.frames.length = 0; 1'); const from = await p.evaluate('performance.now()'); await sleep(PLAY * 1000);
      const q = await p.evaluate(t => { const W = window.__first; return { frames: W.frames.filter(f => f[0] > t), tasks: W.tasks.filter(f => f[0] > t), loaf: W.loaf.filter(f => f[0] + f[1] > t), jobs: (window.__bbJobs || []).filter(j => j[1] > t - 100), res: performance.getEntriesByType('resource').filter(e => e.responseEnd > t).map(e => [e.name.split('/').pop().split('?')[0], e.responseEnd]), t: window.__bbGame.stage.run().t, end: window.__bbGame.stage.state() }; }, from), d = q.frames.map(f => f[1]).sort((x, y) => x - y);
      res.play = { frames: d.length, p50: d[d.length >> 1], p95: d[Math.floor(d.length * 0.95)], worst: d[d.length - 1], over: q.frames.filter(f => f[1] > 20).map(([t, ms]) => ({ s: +((t - from) / 1000).toFixed(2), ms: +ms.toFixed(1), task: Math.round(Math.max(0, ...q.tasks.filter(x => x[0] < t && x[0] + x[1] > t - ms - 20).map(x => x[1]))), job: q.jobs.filter(j => j[1] < t && j[2] > t - ms - 34).map(j => j[0]), code: q.loaf.filter(x => x[0] < t && x[0] + x[1] > t - ms - 34).flatMap(x => [...x[2], x[3] > 8 ? `${x[3]} ms style + layout` : '']).filter(Boolean), file: q.res.filter(x => x[1] < t && x[1] > t - ms - 50).map(x => x[0]) })), jobs: q.jobs.map(j => [j[0], +((j[1] - from) / 1000).toFixed(2), +(j[2] - j[1]).toFixed(1)]), t: q.t, end: q.end };
    }
    out.push(res);
  }
  await ctx.close(); return out;
}
const ALL = [], S = v => (v == null ? '  –  ' : (v / 1000).toFixed(2).padStart(5));
const print = r => { const a = r.at, f = r.files; console.log(`${r.net.padEnd(4)} ${String(r.n).padEnd(7)} START ${S(r.start)} s · the site: match + screen ${S(a.screen)} (busy ${S(r.busyToScreen)}) · stage ${S(a.stage)} · shaders done ${S(a.shaders)} (one block ${r.warm} ms) · end card ready ${S(a.ready)} · moving ${S(a.moving)}${a.squad ? ` · squad ${S(a.squad)}` : ''}`); console.log(`      files, seconds from the tap (minus = while he read): ${Object.entries(f).sort((x, y) => x[1].from - y[1].from).map(([k, v]) => `${k} ${S(v.from).trim()} → ${S(v.to).trim()} (${v.kb} KB${v.n > 1 ? `, ${v.n}` : ''})`).join(' · ')}`); if (r.errs.length) console.log('      PAGE ERRORS', r.errs.slice(0, 3)); if (r.play) { const q = r.play; console.log(`      THE RUN ${PLAY} s (tick ${q.t}, ${q.end}): ${q.frames} frames, p50 ${q.p50.toFixed(1)} p95 ${q.p95.toFixed(1)} worst ${q.worst.toFixed(1)}, over 20 ms: ${q.over.length}`); for (const o of q.over) console.log(`        ${o.s} s: ${o.ms} ms · task ${o.task} ms · ${o.job.join(', ') || 'no job'} · ${o.file.join(', ') || 'no file'}${o.code.length ? ` · ${o.code.join(' + ')}` : ''}`); if (q.jobs.length) console.log(`      jobs: ${q.jobs.map(j => `${j[0]} ${j[1]} s (${j[2]} ms)`).join(' · ')}`); } };
for (const net of nets) { for (let i = 1; i <= RUNS; i++) for (const r of await one(net, i)) { ALL.push(r); print(r); } for (const tail of ['', ' again']) { const v = ALL.filter(r => r.net === net && String(r.n).endsWith('again') === !!tail).map(r => r.start).sort((x, y) => x - y); if (v.length) console.log(`== ${NETS[net].name}${tail}: ${v.map(x => (x / 1000).toFixed(2)).join(' · ')} → the middle one ${(v[v.length >> 1] / 1000).toFixed(2)} s`); } }
if (JSON_TO) writeFileSync(JSON_TO, JSON.stringify(ALL, null, 1)); await b.close(); await site.close(); process.exit(0);
