// BORDERLINE — DID THE DAILY MOVE? (docs/borderline.md "THE DAILY"): two folders of this repo, the code before a change and the code after it. Sixty playing days, dealt by both with the same test secret (byte for byte), played through by both (the time of
// every step), and shown by both on the real screen with the daily's own switches: the steps, the clock, the question, its four choices, the marks, the points, every box of the end. BOTH are dealt with the OLD list of names (one other day would change all
// the days after it; the new list has its own proof: tests/borderline-deck.test.mjs). `--view off`: the new code with the daily's switch off (daily-run.js#DAILY_VIEW): then the place, the size and the words of EVERY name at every reveal are the same too.
//   node tests/integration/borderline-daily-same.mjs "<chrome>" --old <folder> --old-base http://localhost:5274 --base http://localhost:5273 [--days 60] [--jobs 3] [--size 402x700] [--view off]     (no server: nothing is sent anywhere)
import puppeteer from './kit/puppeteer.mjs';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, DAYS = Number(opt('days', 60)), SIZE = opt('size', '402x700').split('x').map(Number), HERE = new URL('../../', import.meta.url).href, OLD = `${pathToFileURL(opt('old', '')).href}/`, SECRET = 'a test secret, never the real one';
const VIEW = opt('view', 'on') !== 'off'; registerHooks({ resolve: (s, c, next) => (s.endsWith('/borderline-near.js') ? next(`${OLD}api/_lib/borderline-near.js`, c) : next(s, c)) });
let bad = 0; const ok = (v, w) => { if (!v) bad++; console.log(v ? 'ok  ' : 'RED ', w); }, sum = v => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 12);
const dayOf = i => { const d = new Date(Date.UTC(2026, 11, 28) + i * 2 * 864e5); return `d${d.toISOString().slice(0, 10).replaceAll('-', '')}`; };
/** right or wrong at step k of day d, and after how long */
const how = (d, k) => ({ miss: (d * 7 + k * 5) % 3 === 0, ms: 600 + ((d * 131 + k * 977) % 6000) });
async function dealt(root) { const { dealDay } = await import(`${root}api/_lib/borderline-deck.js`); let deck = null; return Array.from({ length: DAYS }, (_, i) => { const r = dealDay(deck, dayOf(i), SECRET); deck = r.deck; return r.set; }); }
async function played(root, sets) {
  const T = await import(`${root}js/games/borderline/stop.js`); return sets.map((set, d) => {
    const r = T.createRun(structuredClone({ stops: set.w, states: set.s }), 0), log = []; let t = 0, k = 0, was = ''; T.start(r, t); for (; t < 600_000 && r.phase !== 'end'; t += 10) {
      T.step(r, t, () => true); if (r.phase !== was) { was = r.phase; log.push([r.phase, r.at, T.longOf(r) === Infinity ? -1 : T.longOf(r)]); if (r.phase === 'q') k = r.leg ? 11 + r.j : r.i * 2 + r.q; }
      if (r.phase === 'q' && t - r.at >= how(d, k).ms) { const a = T.askOf(r); T.answer(r, how(d, k).miss ? (a.right + 1) % 4 : a.right, t); } if (r.phase === 'find' && t - r.at >= 9000) { r.states.forEach((s, i) => { T.choose(r, i, t); T.tapState(r, r.states[how(d, 10).miss ? (i + 1) % 5 : i].key, t); }); T.lockIn(r, t); }
    } return [log, T.scoreOf(r)];
  });
}
const S0 = await dealt(OLD), S1 = await dealt(HERE), same = S0.filter((s, i) => JSON.stringify(s) === JSON.stringify(S1[i])).length; ok(same === DAYS && S0.length === DAYS, `dealt: ${same} of ${DAYS} days the same (${sum(S0)} / ${sum(S1)})`);
const P0 = await played(OLD, S0), P1 = await played(HERE, S0), psame = P0.filter((s, i) => JSON.stringify(s) === JSON.stringify(P1[i])).length; ok(psame === DAYS && P0.every(p => p[0].at(-1)[0] === 'end'), `played: the time of all ${P0.reduce((a, p) => a + p[0].length, 0)} steps, ${psame} of ${DAYS} days the same`);
/** in the page: one day from its start to its end → every reveal's names */
async function show(set, d, own, names) {
  const { createStage } = await import('/js/games/borderline/stage.js'); if (window.__bl) { window.__bl.dispose(); window.__bl = null; } document.querySelectorAll('.bl-lab').forEach(e => e.remove()); const app = document.getElementById('app'); app.replaceChildren();
  const s = createStage(app, { round: () => structuredClone({ stops: set.w, states: set.s }), seed: `day ${d}`, tier: 0, ...own, endLine: E => `${E.right}`, onShare() {}, onHome() {} }), out = [], how = k => (d * 7 + k * 5) % 3 === 0; window.__bl = s; await s.ready; await document.fonts.ready; while (!s.loaded()) await new Promise(r => setTimeout(r, 20));
  const note = k => { const g = s.hud().tags, r = s.run(), a = r.phase === 'tell' ? s.ask() : null; out.push([k, [r.phase, r.at - r.t0 || 0, JSON.stringify(r.marks), JSON.stringify(r.smarks), a && a.choices, a && a.right, s.hud().panel.querySelector('.bl-q h2').textContent, s.hud().panel.querySelector('.bl-num').textContent, /* (the real panel: the page's hidden warm-up copies come and go on real time) */ [...s.hud().panel.querySelectorAll('.bl-choice, .bl-name')].map(b => `${b.innerText} ${b.className}`)]]); if (names) out.push([k, Object.keys(g).filter(n => g[n].on).map(n => [n, g[n].el.style.transform, g[n].el.className, g[n].b.style.fontSize, g[n].el.innerText]), [...document.querySelectorAll('.bl-near.is-on b')].map(b => [b.textContent, b.style.transform, b.className])]); };
  s.go(0); let was = '', n = 0; for (let i = 0; i < 9000 && s.run().phase !== 'end'; i++) {
    const r = s.run(), k = r.leg ? 11 + r.j : r.i * 2 + r.q, N = s.names(); if (N && N.job) { while (!N.job.next().done); N.job = null; } if (r.phase === 'q' && s.clock() > r.at + 700) { const a = s.ask(); s.answer(how(k) ? (a.right + 1 + d % 3) % 4 : a.right); }
    if (r.phase === 'find') { const L = r.states.map(q => q.key); if (how(10)) L.push(L.shift()); L.forEach((key, j) => { s.name(j); s.put(key); }); s.lock(); } s.play(50); const p = s.run().phase; n = p === was ? n + 1 : 0; was = p; if (['tell', 'show'].includes(p) && n % 10 === 8) note(`${k} ${p} ${n}`); if (i % 80 === 79) await new Promise(q => setTimeout(q, 0));
  } s.play(400); out.push([s.run().phase, document.querySelector('.bl-sum').textContent, [...document.querySelectorAll('.bl-end .bl-box')].map(b => b.className).join('|'), document.querySelector('.bl-end').className]); return out;
}
const b = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'], protocolTimeout: 900_000 }), G = [[], []], jobs = [0, 1].flatMap(w => Array.from({ length: DAYS }, (_, d) => [w, d])).sort((x, y) => x[1] - y[1]);
await Promise.all(Array.from({ length: 2 * Number(opt('jobs', 3)) }, async (_, i) => {
  const w = i % 2, base = w ? opt('base', 'http://localhost:5273') : opt('old-base', 'http://localhost:5274'), p = await (await b.createBrowserContext()).newPage();      /* (a window each: a tab behind another one gets no frames and never gets ready) */ p.on('pageerror', e => ok(false, `page error: ${e.message}`)); await p.setViewport({ width: SIZE[0], height: SIZE[1], deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await p.goto(`${base}/borderline-lab?sound=0&tier=0&seed=a`); await p.waitForFunction('document.body.dataset.ready === "1"', { timeout: 90_000, polling: 100 });
  for (;;) { const at = jobs.findIndex(j => j[0] === w); if (at < 0) break; const [, d] = jobs.splice(at, 1)[0]; G[w][d] = await p.evaluate(show, S0[d], d, w ? { wider: VIEW, aside: VIEW } : {}, !VIEW); } await p.close();
})); await b.close();
const other = G[0].map((g, d) => (JSON.stringify(g) === JSON.stringify(G[1][d]) ? null : d)).filter(d => d != null), seen = G[0].reduce((a, g) => a + g.length - 1, 0), tags = G[0].reduce((a, g) => a + g.slice(0, -1).reduce((x, q) => x + q[1].length + (q[2] ? q[2].length : 0), 0), 0);
ok(!other.length && G[0].length === DAYS && G[0].every(g => g.at(-1)[0] === 'end') && tags > DAYS * 60, `shown${VIEW ? '' : ', the switch off'}: ${tags} ${VIEW ? 'things' : 'names and things'} at ${seen} looks at a reveal, ${DAYS - other.length} of ${DAYS} days the same`); for (const d of other.slice(0, 3)) { const i = G[0][d].findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(G[1][d][j])); console.log(dayOf(d), JSON.stringify(G[0][d][i]), '\n   ', JSON.stringify(G[1][d][i])); }
console.log(bad ? `${bad} RED` : 'THE DAILY DID NOT MOVE'); process.exit(bad ? 1 : 0);
