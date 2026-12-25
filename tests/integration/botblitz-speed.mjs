// BOT BLITZ — THE SPEED INSIDE THE SITE (docs/botblitz.md "THE SPEED"): the owner's phone plays from the city, music + sounds on, the next rival counting down in the place of SCORE, on
// the REAL compositor, 390 × 844 at 3 ×, the processor slowed. Every frame's length counted for `--secs`. The gate: p50 ≤ 17.5 ms, p95 ≤ 20 ms, ≤ 1 % over 20 ms.
//   node tests/integration/botblitz-speed.mjs "<chromium>" [--bots 40,300,500] [--cpu 4] [--secs 14]      (E2E_BASE · E2E_DB = other ports; a timing run: it takes the machine for itself)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { BOARD } from '../../js/games/botblitz/lines.js';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, CPU = Number(opt('cpu', 4)), SECS = Number(opt('secs', 14));
const BASE = process.env.E2E_BASE || 'http://localhost:5173', DB = process.env.E2E_DB || 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', sleep = ms => new Promise(r => setTimeout(r, ms));
const put = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) }), get = path => fetch(`${DB}/${path}.json?${NS}`, { headers: { Authorization: 'Bearer owner' } }).then(r => r.json());
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
const b = await puppeteer.launch({ executablePath: A[0], headless: true, protocolTimeout: 300000, timing: true, realCompositor: true, args: ['--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
// a ladder of names, one every 1,500 points: somebody is always near
await put(`lb/${BOARD}`, null); await Promise.all(Array.from({ length: 80 }, async (_, i) => { const pid = `pbbs${String.fromCharCode(97 + Math.floor(i / 20))}${'abcdefghjkmnpqrstuvw'[i % 20]}qqqqqq`; await put(`profiles/${pid}`, { n: `RIVAL${i + 1}`, a: 'bolt', c: 'cyan', m: 9 }); await put(`lb/${BOARD}/all/${pid}`, 1500 * (i + 1)); }));
for (const n of opt('bots', '40,300,500').split(',').map(Number)) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), slot = `sp${n}${Date.now() % 1000}`; await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'BENNO', color: 'cyan', avatar: 'bolt' })); } catch { /* fine */ } }, slot);
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2&bbauto=1&bbstress=${n}`, 'botblitz-speed.mjs'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction("!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade.state.uid", { timeout: 60000 }); const uid = await p.evaluate('window.__arcade.state.uid'); let pid = null; for (let i = 0; i < 80 && !pid; i++) { pid = await get(`uids/${uid}`); if (!pid) await sleep(250); }
  await put(`testAdmins/${pid}`, true); await p.touchscreen.tap(195, 300); await sleep(400);   // (a tap in the city: the sound is awake)
  await p.evaluate("import('/js/config.js').then(c => c.setOwnerPhone(true)).then(() => import('/js/host.js')).then(H => H.playSolo('botblitz'))"); await p.waitForFunction("window.__bbGame && window.__bbGame.stage.state() === 'open' && !document.querySelector('.gs-on')", { timeout: 60000 }); await sleep(1500);
  if (CPU > 1) await p.emulateCPUThrottling(CPU); for (let i = 0; i < 20; i++) { await p.touchscreen.tap(195, 560); await sleep(500); if (await p.evaluate("window.__bbGame.stage.state() !== 'open'")) break; } await sleep(1000);
  const r = await p.evaluate(secs => new Promise(res => { const out = [], G = window.__bbGame, t0 = performance.now(); let last = 0, near = 0, k = 0, runs = 0; const tick = t => { if (last && G.stage.state() === 'run') { out.push(t - last); runs++; } last = t; if (!(k++ % 30) && document.querySelector('.bb-app .is-rival')) near++; if (t - t0 < secs * 1000) requestAnimationFrame(tick); else { res({ out, near: near / Math.ceil(k / 30), bots: G.stage.run().count, t: G.stage.run().t,  }); } }; requestAnimationFrame(tick); }), SECS);
  const song = await p.evaluate("import('/js/audio/music.js').then(m => { const x = m.nowPlaying(); return x ? x.file || x.id || 'yes' : null; })"), a = r.out, over = 100 * a.filter(x => x > 20).length / a.length, ok = a.length > SECS * 45 && q(a, 0.5) <= 17.5 && q(a, 0.95) <= 20 && over <= 1 && !!song && r.near > 0.5; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'SLOW'} ${n} bots inside the site, cpu ${CPU}x: ${a.length} frames, ${(1000 * a.length / a.reduce((x, y) => x + y, 0)).toFixed(1)} fps, p50 ${q(a, 0.5).toFixed(1)}, p95 ${q(a, 0.95).toFixed(1)}, worst ${Math.max(...a).toFixed(1)}, over 20 ms ${over.toFixed(2)} % · the countdown on ${Math.round(100 * r.near)} % of the time · the song playing: ${song} · bots at the end ${r.bots}`);
  await ctx.close();
}
await b.close(); process.exitCode = bad ? 1 : 0;
