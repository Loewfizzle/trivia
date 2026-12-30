// BORDERLINE — A TINY PAGE, CHECKED ON THE PAGE (docs/borderline.md "A TINY PAGE"): a phone turned on its side and back, and a page squeezed to a strip and back, in the lab, in seven places of the game. No error, a layout with every number in it, and afterwards the picture of a page that was
// never turned (the clock is moved by hand: both pages stand at the same moment). No server but serve.mjs.
//   node tests/integration/borderline-tiny-checks.mjs "<chrome>" [--base http://localhost:5273] [--only country,capital,five,state,end,podium,study,study50] [--turns 874x402,402x240] [--shots <folder>]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { STATES } from '../../js/games/borderline/states.js';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, BASE = opt('base', 'http://localhost:5273'), ONLY = opt('only', '').split(',').filter(Boolean), SHOTS = opt('shots', ''), UP = [402, 874], TURNS = opt('turns', '874x402,402x240').split(',').map(s => s.split('x').map(Number)); if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let n = 0, bad = 0; const ok = (c, what) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}`); }, sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'], protocolTimeout: 400_000 });
const mine = u => /^(data|blob|about):/.test(u) || (u.startsWith(BASE) && !/\/api\//.test(u) && new URL(u).pathname !== '/') || /^https:\/\/(cdn\.jsdelivr\.net\/npm\/three@|fonts\.(googleapis|gstatic)\.com\/)/.test(u);
const sized = (p, [w, h]) => p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
async function page(qs, rec = null, calm = false) {
  const c = await b.createBrowserContext(), p = await c.newPage(), errs = []; p.on('pageerror', e => /^gone\b/.test(e.message) || errs.push(String(e.stack || e))); await p.setRequestInterception(true); p.on('request', r => { if (mine(r.url())) r.continue(); else r.abort(); }); await sized(p, UP); if (calm) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); if (rec) await p.evaluateOnNewDocument(r => sessionStorage.setItem('bl:lab:study', r), rec);
  await p.goto(`${BASE}/borderline-lab?sound=0&tier=0&${qs}`); await p.waitForFunction('document.body.dataset.ready === "1" && window.__bl.loaded()', { timeout: 90_000, polling: 100 }); return { p, errs, ev: (f, ...a) => p.evaluate(f, ...a), close: () => c.close() };
}
/** the moment stands still, everything a page still owes it is done: the fades, the names (worked out in small pieces, a few a frame) */
const still = async g => { await sleep(350); await g.ev(async () => { const s = window.__bl; for (let i = 0; i < 90; i++) { s.play(16.667); await new Promise(requestAnimationFrame); } await Promise.all(document.getAnimations().filter(a => a.effect.getComputedTiming().endTime < 5000).map(a => a.finished.catch(() => {}))); for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame); }); };
/** how many pixels of two pictures differ (a channel by more than 24) */
const differ = (g, x, y) => g.ev(async (x, y) => { const px = async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), k = c.getContext('2d'); k.drawImage(i, 0, 0); return k.getImageData(0, 0, i.width, i.height); }, a = await px(x), b = await px(y); if (a.width !== b.width || a.height !== b.height) return -1; let d = 0; for (let i = 0; i < a.data.length; i += 4) if (Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2])) > 24) d++; return d; }, x, y);

const five = ['CO', 'TX', 'GA', 'OH', 'MA'].map((k, i) => { const s = STATES.find(q => q.key === k); return { key: s.key, id: s.id, name: s.name, capital: s.capital, find: s.find, cap: s.cap, ask: { choices: [...s.cities].slice(0, 4), right: 0 }, i }; });
const america = async g => { await g.ev(async states => { const { createStage } = await import('/js/games/borderline/stage.js'); window.__bl.dispose(); document.querySelectorAll('.bl-lab').forEach(e => e.remove()); const app = document.getElementById('app'); app.replaceChildren(); const s = createStage(app, { part: 'america', round: () => ({ stops: [], states: structuredClone(states) }), seed: 'tiny', tier: 0, wider: true, aside: true, fingers: true, endLine: E => `${E.right}`, onShare() {}, onHome() {} }); window.__bl = s; await s.ready; await document.fonts.ready; while (!s.loaded()) await new Promise(r => setTimeout(r, 20)); s.go(0); s.until('find'); }, five); };
const rec50 = (() => { const W = STATES.map(s => s.key).filter(k => k !== 'CO'); return JSON.stringify({ states: { v: 1, id: 'states', won: W, first: W.slice(0, 31), owed: {}, left: [], at: { key: 'CO', q: 0, name: null } } }); })();
/** on through every question to the phase `end` */
const through = g => g.ev(async () => { const s = window.__bl; for (let i = 0; i < 40000; i++) { const p = s.run().phase; if (p === 'end') return p; if (p === 'q') s.answer(s.ask().right); s.play(33); if (i % 60 === 0) await new Promise(r => setTimeout(r, 4)); while (!s.loaded() && i < 5) await new Promise(r => setTimeout(r, 20)); } return s.run().phase; });
const PLACES = {
  country: ['a country question', 'seed=tiny&part=world&country=peru', g => g.ev(() => { window.__bl.go(0); return window.__bl.until('q', 0); }), 'q'],
  capital: ['a capital', 'seed=tiny&part=world&country=peru', g => g.ev(() => { const s = window.__bl; s.go(0); s.until('q', 0); s.answer(s.ask().right); return s.until('q', 1); }), 'q'],
  five: ['the five states, two placed', 'seed=tiny', async g => { await america(g); return g.ev(() => { const s = window.__bl; ['CO', 'TX'].forEach((k, i) => { s.name(i); s.put(k); s.play(400); }); return s.run().phase === 'find' && s.run().find.put.filter(Boolean).length === 2; }); }, 'find'],
  state: ["a state's capital", 'seed=tiny', async g => { await america(g); return g.ev(() => { const s = window.__bl; ['CO', 'TX', 'GA', 'OH', 'MA'].forEach((k, i) => { s.name(i); s.put(k); s.play(400); }); s.lock(); return s.until('q'); }); }, 'q'],
  end: ["the full game's end page", 'seed=tiny&autoplay=right', async g => { await g.ev(() => window.__bl.go(0)); return await through(g) === 'end'; }, 'end'],
  podium: ["a match's podium", 'seed=tiny&room=4&at=final', g => g.ev(() => !!document.querySelector('.final-foot')), null],
  study: ["the finish of a continent's STUDY", 'seed=tiny&look=hologram&solo=1&study=1&what=africa&won=0.95', async g => { await g.ev(() => { window.__bl.play(500); window.__bl.go(0); }); return await through(g) === 'end'; }, 'end'],
  study50: ["the finish of STUDY ALL 50", 'seed=tiny&look=hologram&solo=1&study=1&what=states', async g => { await g.ev(() => { window.__bl.play(500); window.__bl.go(0); }); return await through(g) === 'end'; }, 'end', rec50],
};
for (const [key, [say, qs, reach, phase, rec]] of Object.entries(PLACES)) {
  if (ONLY.length && !ONLY.includes(key)) continue;
  const run = async turned => {
    const g = await page(qs, rec, ['end', 'podium'].includes(key));      // (the end's globe drifts by itself, and another size of page starts that anew: with reduced motion it stands)
    ok(await reach(g), `${say}: there`); await still(g); const views = [];
    for (const to of TURNS) for (const size of [to, UP]) { if (turned) { await sized(g.p, size); await g.p.waitForFunction(w => document.querySelector('.bl-stage, #app').clientWidth === w, { polling: 50 }, size[0]); } await sleep(turned ? 250 : 20); if (turned && size === to) { await g.ev(() => window.__bl.play(0)); if (SHOTS) await g.p.screenshot({ path: `${SHOTS}/${key}-${to.join('x')}.png` }); views.push(await g.ev(() => { const p = window.__bl.pose(); return ['dist', 'px', 'py', 'lon', 'lat', 'sy'].filter(k => k in p).every(k => Number.isFinite(p[k])); })); } }
    await still(g); await g.ev(() => { for (const e of document.querySelectorAll('#app *')) if (!e.children.length && /^\d:\d\d\.\d$/.test(e.textContent)) e.style.visibility = 'hidden'; });      // (the podium's own times: how long this browser took)
    await g.p.addStyleTag({ content: '* { will-change: auto !important; }' }); await g.ev(async () => { for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); });      // (a name's layer keeps the letters as they were first drawn, a fraction of a point beside: drawn anew)
    return { g, views, pose: await g.ev(() => window.__bl.pose()), phase: await g.ev(() => window.__bl.run() && window.__bl.run().phase), shot: await g.p.screenshot({ encoding: 'base64' }) };
  };
  const A1 = await run(false), A2 = await run(false), B = await run(true), noise = await differ(A1.g, A1.shot, A2.shot), d = await differ(A1.g, A1.shot, B.shot);
  if (SHOTS) for (const [w, r] of [['never', A1], ['turned', B]]) writeFileSync(`${SHOTS}/${key}-${w}.png`, Buffer.from(r.shot, 'base64'));
  ok(!A1.g.errs.length && !B.g.errs.length, `${say}: no error ${[...new Set([...A1.g.errs, ...B.g.errs])].join(' | ').slice(0, 260)} (${B.g.errs.length})`); ok(B.views.every(Boolean), `${say}: on its side + squeezed the camera has every number`); if (phase) ok(B.phase === phase, `${say}: still ${B.phase}`);
  const off = Math.max(...Object.keys(A1.pose).filter(k => typeof A1.pose[k] === 'number').map(k => Math.abs(A1.pose[k] - (B.pose[k] || 0)))); ok(off < 1e-4, `${say}: the camera is back (${off.toExponential(1)} off at the most)`); ok(noise >= 0 && noise < 40 && d >= 0 && d < 40, `${say}: the picture of a page never turned (${d} pixels differ, two pages never turned: ${noise})`); for (const r of [A1, A2, B]) await r.g.close();
}
console.log(`${n} checks, ${bad} red`); await b.close(); process.exit(bad ? 1 : 0);
