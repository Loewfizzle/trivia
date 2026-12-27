// BORDERLINE — THE POLISH, CHECKED ON THE PAGE (docs/games/passes/borderline-polish.md): the five states and their capitals, the 50's capitals, on the real stage in the lab's page, the clock moved by hand. No server.
//   node tests/integration/borderline-polish-checks.mjs "<chrome>" [--base http://localhost:5273] [--only capital,fifty,result,names] [--size 402x700] [--film <folder>: every frame of one turn, one light and one miss as pictures (capital, fifty)] [--shots <folder>: pictures (result, names)]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
import { STATES } from '../../js/games/borderline/states.js';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, BASE = opt('base', 'http://localhost:5273'), ONLY = opt('only', '').split(',').filter(Boolean), SIZES = opt('size', '402x700').split(',').map(s => s.split('x').map(Number)), FILM = opt('film', ''), SHOTS = opt('shots', ''), PARTS = {};
for (const d of [FILM, SHOTS]) if (d) mkdirSync(d, { recursive: true });
let n = 0, bad = 0; const ok = (c, what) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}`); }, near = (a, b, by = 0.004) => Math.abs(a - b) <= by;
const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'], protocolTimeout: 400_000 });
const mine = u => /^(data|blob|about):/.test(u) || (u.startsWith(BASE) && !/\/api\//.test(u) && new URL(u).pathname !== '/') || /^https:\/\/(cdn\.jsdelivr\.net\/npm\/three@|fonts\.(googleapis|gstatic)\.com\/)/.test(u);
async function page(qs, size, { look = null, dsf = 1 } = {}) {
  const c = await b.createBrowserContext(), p = await c.newPage(); p.on('pageerror', e => /^gone\b/.test(e.message) || ok(false, `page error: ${e.stack || e.message}`)); await p.setRequestInterception(true); p.on('request', r => { if (mine(r.url())) r.continue(); else r.abort(); }); await p.setViewport({ width: size[0], height: size[1], deviceScaleFactor: dsf, isMobile: true, hasTouch: true });
  await p.goto(`${BASE}/borderline-lab?sound=0&tier=0&${qs}${look ? `&look=${look}` : ''}`); await p.waitForFunction('document.body.dataset.ready === "1" && window.__bl.loaded()', { timeout: 90_000, polling: 100 }); return { p, ev: (f, ...a) => p.evaluate(f, ...a), close: () => c.close(), shot: path => p.screenshot({ path }) };
}
/** the five states' own round on the real stage (the daily's switches, no countries before it) · `five` = five keys · `put` = who the player puts where (the five's own keys: all right) */
const five = keys => keys.map((k, i) => { const s = STATES.find(q => q.key === k); return { key: s.key, id: s.id, name: s.name, capital: s.capital, find: s.find, cap: s.cap, ask: { choices: [...s.cities].slice(0, 4), right: 0 }, i }; });
async function mount(g, keys, own = {}) {
  await g.ev(async (states, own) => { const { createStage } = await import('/js/games/borderline/stage.js'); window.__bl.dispose(); document.querySelectorAll('.bl-lab').forEach(e => e.remove()); const app = document.getElementById('app'); app.replaceChildren(); const s = createStage(app, { part: 'america', round: () => ({ stops: [], states: structuredClone(states) }), seed: 'polish', tier: 0, wider: true, aside: true, fingers: true, endLine: E => `${E.right}`, onShare() {}, onHome() {}, ...own }); window.__bl = s; await s.ready; await document.fonts.ready; while (!s.loaded()) await new Promise(r => setTimeout(r, 20)); s.go(0); }, five(keys), own);
  ok(await g.ev(() => window.__bl.until('find')), `${keys}: the map is there`);
}
const place = (g, put) => g.ev(async put => { const s = window.__bl; put.forEach((k, i) => { if (!k) return; s.name(i); s.put(k); s.play(400); }); }, put);
export { page, mount, place, ok, near };

/** NO. 14: THE ASKED STATE FLOATS LOW — the five's own capitals: every frame of a light's run, a landing, an answer */
PARTS.capital = async size => {
  const g = await page('seed=a', size, { dsf: FILM ? 2 : 1 }), keys = ['CO', 'TX', 'GA', 'OH', 'MA']; await mount(g, keys); await place(g, keys); await g.ev(() => { window.__bl.lock(); window.__bl.until('hop'); });
  if (FILM) for (let i = 0; i < 2; i++) { let k = 0; for (;;) { const [ph, t] = await g.ev(() => { const s = window.__bl; s.play(33.4); return [s.run().phase, Math.round(s.clock() - s.run().at)]; }); if (ph === 'q' && t > 260 || k > 160) break; if (i || ph !== 'hop' || t > 1300) await g.shot(`${FILM}/turn${i}-${String(k).padStart(3, '0')}-${ph}-${t}.png`); k++; } await g.ev(() => { const s = window.__bl; s.answer((s.ask().right + 1) % 4); s.until('tell'); }); for (let j = 0; j < 24; j++) { await g.ev(() => window.__bl.play(33.4)); if (!i) await g.shot(`${FILM}/miss-${String(j).padStart(3, '0')}.png`); } await g.ev(() => window.__bl.until('hop')); }
  else {
    const F = await g.ev(keys => { const s = window.__bl, out = []; for (let i = 0; i < 6000 && s.run().phase !== 'home' && s.run().phase !== 'end'; i++) { const r = s.run(), goal = r.leg ? r.states[r.order[Math.min(r.j, 4)]].key : null; out.push({ j: r.j, p: r.phase, t: s.clock() - r.at, ok: r.ok, goal, up: Object.fromEntries(keys.map(k => [k, s.usa().stands(k)[0]])) }); if (r.phase === 'q' && s.clock() - r.at > 700) s.answer((s.ask().right + (r.j % 2)) % 4); s.play(16.7); } return out; }, keys), at = (p, j, f = () => true) => F.filter(q => q.p === p && q.j === j && f(q)), rest = q => Object.entries(q.up).filter(([k]) => k !== q.goal).map(([, v]) => v);
    for (let j = 0; j < 5; j++) {
      const Q = at('q', j, q => q.t > 100); ok(Q.length > 5 && Q.every(q => near(q.up[q.goal], 0.35)), `${j + 1}: the asked state stands at ${Q[0]?.up[Q[0].goal]?.toFixed(3)}`); ok(Q.every(q => Math.max(...rest(q)) <= 0.104), `${j + 1}: the other four at ${Math.max(...Q.flatMap(rest)).toFixed(3)} at the most`);
      const down = F.filter(q => q.j === j && ['ask', 'q'].includes(q.p)); ok(down.every((q, i) => q.up[q.goal] >= 0.35 - 0.002 && (!i || q.up[q.goal] <= down[i - 1].up[q.goal] + 0.002)), `${j + 1}: it comes down once, no dip and no second bounce`);
      const hop = at('hop', j), last = Math.max(...hop.filter(q => q.up[q.goal] < 0.12).map(q => q.t)), light = Math.max(...hop.filter(q => q.t > 300 && q.t < last).flatMap(rest)); ok(near(light, 0.25), `${j + 1}: the light lifts the ones it jumps over to ${light.toFixed(3)}`); ok(Math.max(...hop.map(q => q.up[q.goal])) > 0.9, `${j + 1}: the last jump still pops`);
      const T = at('tell', j).at(-1), want = T.ok ? 0.35 : 0.14; ok(near(T.up[T.goal], want), `${j + 1}: told ${T.ok ? 'right' : 'missed'}: ${T.up[T.goal].toFixed(3)}`);
    }
  } await g.close();
};
/** … and the same height in the round of the fifty and in its STUDY */
PARTS.fifty = async size => {
  for (const [say, qs] of [['the 50 states', 'solo=1&what=states&state=ohio'], ['STUDY', 'solo=1&study=1&what=states&won=0.5&state=ohio']]) {
    const g = await page(qs, size, { dsf: FILM ? 2 : 1 }); await g.ev(() => { const s = window.__bl; s.play(500); s.go(0); }); await g.ev(() => { const s = window.__bl; s.until('q', 0); s.answer(s.ask().right); s.until('tell'); s.skip(); });
    if (FILM) for (let k = 0; k < 60; k++) { await g.ev(() => { const s = window.__bl, r = s.run(); if (r.phase === 'q' && s.clock() - r.at > 300) s.answer((s.ask().right + 1) % 4); s.play(33.4); }); await g.shot(`${FILM}/${say === 'STUDY' ? 'study' : 'fifty'}-${String(k).padStart(3, '0')}.png`); }
    else { const F = await g.ev(() => { const s = window.__bl, out = []; for (let i = 0; i < 700; i++) { const r = s.run(), k = r.stops[r.i].key; if (k !== 'OH' || (r.phase === 'tell' && r.q && s.clock() - r.at > 900)) break; out.push({ p: r.phase, q: r.q, t: s.clock() - r.at, up: s.usa().stands('OH')[0] }); if (r.phase === 'q' && r.q && s.clock() - r.at > 500) s.answer((s.ask().right + 1) % 4); s.play(16.7); } return out; }), C = F.filter(q => q.q && q.p === 'q' && q.t > 100), D = F.filter(q => q.q || q.p === 'turn'); ok(C.length > 5 && C.every(q => near(q.up, 0.35)), `${say}: OHIO's capital, it stands at ${C[0]?.up.toFixed(3)}`); ok(near(F.at(-1).up, 0.14), `${say}: a miss, ${F.at(-1).up.toFixed(3)}`); ok(D.slice(1).every((q, i) => Math.abs(q.up - D[i].up) < 0.12), `${say}: never in one jump (${Math.max(...D.slice(1).map((q, i) => Math.abs(q.up - D[i].up))).toFixed(3)} a frame)`); }
    await g.close();
  }
};
const jobs = SIZES.flatMap(z => Object.keys(PARTS).filter(k => !ONLY.length || ONLY.includes(k)).map(k => [k, z])); await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const [k, z] = jobs.shift(), t = Date.now(); try { await PARTS[k](z); } catch (e) { ok(false, `${k}: ${String(e.stack || e).slice(0, 500)}`); } console.log(`     ${k} ${z.join('x')}: ${((Date.now() - t) / 1000).toFixed(0)} s`); } })); console.log(`${n - bad} of ${n} checks${bad ? `, ${bad} RED` : ', all green'}`); await b.close(); process.exit(bad ? 1 : 0);
