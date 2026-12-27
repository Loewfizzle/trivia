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
/** THE FIVE STATES, THE RESULT (the rest of no. 6): one button has the frame while its state is told, no state's name stands on the map twice; all told: five buttons as they are */
PARTS.result = async size => {
  const keys = ['CO', 'TX', 'GA', 'OH', 'MA'], put = ['CO', 'GA', 'TX', 'OH', 'CT'], NAME = Object.fromEntries(STATES.map(s => [s.key, s.name.toUpperCase()])), up = k => NAME[k];
  const see = g => g.ev(async () => { await new Promise(r => setTimeout(r, 420)); const s = window.__bl, T = s.hud().tags; return { p: s.run().phase, b: [...s.hud().panel.querySelectorAll('.bl-name')].map(q => [Number(getComputedStyle(q).opacity), Number(getComputedStyle(q, '::after').opacity) || 0, /is-right/.test(q.className) ? 'right' : /is-miss/.test(q.className) ? 'miss' : '']), tags: Object.keys(T).filter(k => T[k].on && T[k].x != null && getComputedStyle(T[k].el).opacity > 0.05).map(k => [k, T[k].b.textContent.replace(/\s+/g, ' ')]) }; }), whole = v => v.b.every(q => q[0] === 1 && q[1] === 0);
  for (const how of ['told', 'skip', 'back']) {
    const g = await page('seed=a', size, { dsf: SHOTS ? 2 : 1 }); await mount(g, keys); await place(g, put); await g.ev(() => { window.__bl.lock(); window.__bl.until('show'); });
    if (how === 'skip') { await g.ev(() => { const s = window.__bl; s.play(1000); s.skip(); s.play(50); }); const v = await see(g); ok(v.p === 'show' && whole(v) && v.b.map(q => q[2]).join() === 'right,miss,miss,right,miss', `a tap past them: all five stand there as they are (${v.b.map(q => q.join('/')).join(' ')})`); await g.close(); continue; }
    if (how === 'back') { await g.ev(async () => { const s = window.__bl, r = s.run(); s.until('gold'); s.play(300); }); const v = await see(g); ok(whole(v), 'on to the capitals: nothing of it is left on the buttons'); await g.close(); continue; }
    for (let i = 0; i < 5; i++) {
      await g.ev(i => { const s = window.__bl; for (let k = 0; k < 900 && !(s.run().phase === 'show' && ([...s.hud().panel.querySelectorAll('.bl-name')].filter(b => /is-(right|miss)/.test(b.className)).length) >= i + 1); k++) s.play(16.7); s.play(500); }, i); const v = await see(g); if (SHOTS) await g.shot(`${SHOTS}/result-${i + 1}-${size.join('x')}.png`);
      ok(v.b.every((q, k) => near(q[0], k === i ? 1 : 0.45, 0.02) && q[1] === (k === i ? 1 : 0)), `state ${i + 1} is told: its button has the frame, the others step back (${v.b.map(q => q.slice(0, 2).join('/')).join(' ')})`); const said = v.tags.map(t => t[1]); ok(new Set(said).size === said.length, `no name twice: ${said.join(', ')}`);
      const may = [...keys.slice(0, i + 1), ...(put[i] !== keys[i] ? [put[i]] : [])].map(up); ok(said.every(n => may.includes(n)) && said.includes(up(keys[i])), `only what has been told is named (${said.join(', ')})`);
    }
    let v = null; for (let k = 0; k < 30; k++) { v = await see(g); if ((whole(v) && v.tags.length === 5) || v.p !== 'show') break; await g.ev(() => window.__bl.play(120)); } ok(v.p === 'show' && whole(v) && v.b.map(q => q[2]).join() === 'right,miss,miss,right,miss', `all told: five buttons as they are (${v.p}: ${v.b.map(q => q.join('/')).join(' ')})`); if (SHOTS) await g.shot(`${SHOTS}/result-all-${size.join('x')}.png`); ok(v.tags.length === 5, `and the five names (${v.tags.map(t => t[1]).join(', ')})`); await g.close();
  }
};
/** THE FIVE STATES, THE NAMES (no. 7): every one of the fifty with its own name, five at a time; then with wrong ones. Read off the page: where the letters stand */
const FIVES = 'WA FL ME KS DE,OR LA MD NE GA,CA MS CT CO WI,NV TN NJ MN SC,ID KY RI TX MI,MT WV MA OK AL,WY VA NH MO AZ,UT IN VT ND NC,NM OH NY IA AR,AK HI PA SD IL'.split(',').map(l => l.split(' ')), NAMES = Object.fromEntries(STATES.map(s => [s.key, s.name]));
const seen = g => g.ev(async () => {
  const s = window.__bl, T = await import('/js/games/borderline/table.js'), us = s.usa(), info = s.usaInfo().states, V = s.view(), r = s.run(), e = us.open, out = [], F = us.L.frame, H = T.HIGH * (e ? 1 - T.LOWER : 1);
  const who = (X, Y, box, z) => { const Q = e ? us.L.open : us.L; for (const sheet of box ? ['ne'] : ['main', 'ak', 'hi']) { let p = T.unproject(Q, X, Y); if (z) { const q = T.project(Q, p, z); p = T.unproject(Q, 2 * X - q[0], 2 * Y - q[1]); } p = T.offTable(us.L.put[sheet], p); const o = us.lines[sheet].find(l => T.inside(l, p[0], p[1])); if (o) return o.key; } return null; };
  await document.fonts.ready; await new Promise(q => setTimeout(q, 500)); r.find.put.forEach((key, i) => { const t = s.hud().tags[`s${i}`]; if (!key) return; const box = !!info[key].ne || !!e, el = t.el.querySelector('span'), B = el.getBoundingClientRect(), px = parseFloat(getComputedStyle(el).fontSize), on = t.on && t.x != null && B.left > -500; if (!on) { out.push({ key, name: r.states[i].name, on: false }); return; } const cy = (B.top + B.bottom) / 2, tops = {}, feet = {}; let n = 0; for (let a = 0; a <= 20; a++) for (const c of [-0.34, 0, 0.34]) { const X = B.left + 1 + (B.width - 2) * a / 20, Y = cy + c * px, k = who(X, Y, box, H), f = who(X, Y, box, 0); n++; if (k) tops[k] = (tops[k] || 0) + 1; if (f) feet[f] = (feet[f] || 0) + 1; } out.push({ key, name: r.states[i].name, on: true, px: Math.round(px * 10) / 10, x: Math.round(t.x * 10) / 10, y: Math.round(t.y * 10) / 10, b: [B.left, B.top, B.right, B.bottom], own: (tops[key] || 0) / n, tops, feet, n, frame: box ? (e ? us.L.open.frame : F) : null }); });
  return { out, V: { w: V.w, top: V.top, bottom: V.bottom }, F };
});
const judged = (v, say) => {
  const bad_ = [], kind = {}; for (const q of v.out) {
    if (!q.on) { bad_.push(`${q.name} on ${q.key}: no name`); continue; } const [a, b_, c, d] = q.b, F = q.frame || { x: 0, y: v.V.top - 4, w: v.V.w, h: v.V.bottom - v.V.top + 6 }; if (a < F.x || c > F.x + F.w || b_ < F.y || d > F.y + F.h + 1) bad_.push(`${q.name}: off the page`); if (q.px < 13) bad_.push(`${q.name}: ${q.px} pt`);
    const placed = v.out.map(o => o.key).filter(k => k !== q.key), on = placed.filter(k => (q.tops[k] || 0) > 0 || (q.feet[k] || 0) > 0); if (on.length) bad_.push(`${q.name} (${q.key}) on ${on}, placed too`); for (const o of v.out) if (o !== q && o.on && !!o.frame === !!q.frame && a < o.b[2] - 1 && o.b[0] < c - 1 && b_ < o.b[3] - 1 && o.b[1] < d - 1) bad_.push(`${q.name} meets ${o.name}`);
    if (!q.frame && c > v.F.x && d > v.F.y) bad_.push(`${q.name}: on the Northeast's box`); q.how = q.own > 0.88 ? 'own' : Object.keys(q.feet).filter(k => k !== q.key).length ? 'land' : 'sea'; kind[q.how] = (kind[q.how] || 0) + 1; if (q.how !== 'own' && q.own > 0.3) bad_.push(`${q.name}: half on, half off (${q.own.toFixed(2)})`);
  } ok(!bad_.length, `${say}: ${v.out.map(q => `${q.key} ${q.how || '-'}${q.px ? ` ${q.px}` : ''}`).join(', ')}${bad_.length ? ` — ${bad_.join(' · ')}` : ''}`); return kind;
};
const settle = g => g.ev(() => { window.__bl.play(2600); });
PARTS.names = async size => {
  const g = await page('seed=a', size, { dsf: SHOTS ? 2 : 1 }), z = size.join('x'), all = {}, add = k => { for (const q in k) all[q] = (all[q] || 0) + k[q]; };
  for (const [n, keys] of FIVES.entries()) {
    await mount(g, keys); await place(g, keys); await settle(g); add(judged(await seen(g), `${z} each on its own`)); if (SHOTS) await g.shot(`${SHOTS}/names-${n + 1}-${z}.png`); if (n % 3 === 0) { await g.ev(() => { const s = window.__bl; s.openBox(true); s.play(900); }); const v = await seen(g); v.out = v.out.filter(q => q.on); judged(v, `${z} the box open`); if (SHOTS) await g.shot(`${SHOTS}/names-${n + 1}-open-${z}.png`); }
  } console.log(`     ${z}: ${JSON.stringify(all)}`);
  // THE SAME STATES PLACED, OTHERS ASKED: the same places (a name's place never says who is asked)
  const say = v => v.out.map(q => `${q.key} ${q.x} ${q.y} ${q.px}`).sort().join(' | '), A_ = ['LA', 'KY', 'WV', 'MA', 'KS'], put = ['LA', 'KY', 'WV']; const three = []; for (const more of [['MA', 'KS'], ['TN', 'VA'], ['RI', 'MS'], ['OH', 'AR']]) { await mount(g, [...put, ...more]); await place(g, put); await settle(g); three.push(say(await seen(g))); } ok(new Set(three).size === 1, `${z} the same three placed, other two asked: the same places (${three[0]})`);
  await mount(g, A_); await place(g, ['LA', 'KY', 'WV', 'MA', 'KS']); await settle(g); const one = say(await seen(g)); await mount(g, A_); await g.ev(() => { const s = window.__bl; for (const i of [3, 0, 4, 2, 1]) { s.name(i); s.put(['LA', 'KY', 'WV', 'MA', 'KS'][i]); s.play(900); } }); await settle(g); ok(one === say(await seen(g)), `${z} placed in another order: the same places`);
  // a state placed where a name stands: it makes room · taken away: the first place again
  await mount(g, ['WV', 'VA', 'OH', 'KY', 'PA']); await place(g, ['WV']); await settle(g); const first = say(await seen(g)); await place(g, [null, 'VA', 'OH', 'KY', 'PA']); await settle(g); judged(await seen(g), `${z} its neighbours placed round it`); if (SHOTS) await g.shot(`${SHOTS}/names-crowd-${z}.png`);
  await g.ev(() => { const s = window.__bl; for (const k of ['VA', 'OH', 'KY', 'PA']) { s.put(k); s.play(300); } }); await settle(g); const back = await seen(g); if (back.out.length === 1) ok(say(back) === first, `${z} taken away again: the first place`); await g.close();
};
const jobs = SIZES.flatMap(z => Object.keys(PARTS).filter(k => !ONLY.length || ONLY.includes(k)).map(k => [k, z])); await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const [k, z] = jobs.shift(), t = Date.now(); try { await PARTS[k](z); } catch (e) { ok(false, `${k}: ${String(e.stack || e).slice(0, 500)}`); } console.log(`     ${k} ${z.join('x')}: ${((Date.now() - t) / 1000).toFixed(0)} s`); } })); console.log(`${n - bad} of ${n} checks${bad ? `, ${bad} RED` : ', all green'}`); await b.close(); process.exit(bad ? 1 : 0);
