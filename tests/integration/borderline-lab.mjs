// BORDERLINE — THE LAB, LOOKED AT (docs/borderline.md "THE PROOF"): the real page in a real browser, its clock moved by hand (stage.js#play) so every picture is the same moment every
// time. No emulators, no server: scripts/serve.mjs alone.
//   node tests/integration/borderline-lab.mjs "<chrome>" [--base http://localhost:5273] [--out <folder>] [--only open,spin,chad,tells,wave,end,sizes,checks] [--size 402x874] [--dsf 3] [--part sizes,names,tags,covers,switch,skips,what,land,timeup,low,hidden,context,calm,finger,box,near,plates,taps,end,sound,study,late]
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
const BASE = opt('base', 'http://localhost:5273'), OUT = opt('out', ''), ONLY = opt('only', '').split(',').filter(Boolean), SIZE = opt('size', '402x874').split('x').map(Number), DSF = Number(opt('dsf', 3));
if (OUT) mkdirSync(OUT, { recursive: true });
const want = k => !ONLY.length || ONLY.includes(k);
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: [] });
let bad = 0, n = 0; const ok = (c, what) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${what}`); };
export async function open(qs, size = SIZE, more = {}) {
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage(), errs = [], asked = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); // THE DOOR: this page + its files, the fonts, three.js — nothing else ever leaves a test's browser (BACK on the opener goes to /: the site's own page would sign in to the real Firebase)
  const mine = u => /^(data|blob|about):/.test(u) || (u.startsWith(BASE) && !/\/api\//.test(u) && new URL(u).pathname !== '/') || /^https:\/\/(cdn\.jsdelivr\.net\/npm\/three@|fonts\.(googleapis|gstatic)\.com\/)/.test(u); let fails = more.fails || 0;
  await p.setRequestInterception(true); p.on('request', r => { const u = r.url(); asked.push(u); if (!mine(u) || (more.fail && fails > 0 && more.fail.test(u) && fails--)) r.abort(); else r.continue(); });
  await p.setViewport({ width: size[0], height: size[1], deviceScaleFactor: more.dsf || DSF, isMobile: true, hasTouch: true }); if (more.calm) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); if (more.hidden) await p.evaluateOnNewDocument(() => Object.defineProperty(document, 'hidden', { value: true, configurable: true }));
  await p.goto(`${BASE}/borderline-lab?${qs}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction("document.body.dataset.ready === '1'", { timeout: 25000 }); await p.evaluate('document.fonts.ready'); if (!more.fail) await p.waitForFunction('window.__bl.loaded()', { timeout: 25000 }); if (!more.fail) await p.waitForFunction("!document.querySelector('.bl-warm')", { timeout: 25000 });      // (the layer that draws every look once, unseen, stands for the page's first 1.5 s at 1.1 %: a picture taken before it goes is 2 of 255 off one taken after)
       // (the clock by hand never waits for a file: every map first)
  const go = { p, errs, asked, ev: js => p.evaluate(js), play: ms => p.evaluate(m => window.__bl.play(m), ms),
    /** play on until the step `phase` (question `q`) has begun, then `ms` more */
    async until(phase, q = null, ms = 0) { await p.evaluate((ph, q_) => { if (!window.__bl.until(ph, q_)) throw new Error(`never reached ${ph}, at ${window.__bl.run().phase}`); }, phase, q); if (ms) await go.play(ms); },
    start: () => p.evaluate(async () => { window.__bl.play(1); window.__bl.go(1); for (let i = 0; i < 300 && window.__bl.run().phase === 'open'; i++) { await new Promise(r => setTimeout(r, 20)); window.__bl.play(1); } }),
    pick: right => p.evaluate(w => { const s = window.__bl, a = s.ask(); return s.answer(w ? a.right : (a.right + 1) % 4); }, right),
    place: (miss = [], n = 5) => place(go, n, miss),
    /** a real pointer event on the picture · two of them that spread round (x, y) from `a` to `b` apart */
    finger: (type, id, x, y, first = false) => p.evaluate((t, i, X, Y, f) => { const e = document.elementFromPoint(Math.max(0, Math.min(innerWidth - 1, X)), Y) || document.querySelector('.bl-canvas'); e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: i, pointerType: 'touch', isPrimary: f, clientX: X, clientY: Y })); }, type, id, x, y, first),
    /** a real tap on a box of the end screen */
    async box(row, i, dx = 0, dy = 0) { const [x, y] = await p.evaluate((r, k) => { const b = document.querySelectorAll('.bl-hud .bl-row')[r].querySelectorAll('.bl-box')[k].getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, row, i); await go.finger('pointerdown', 1, x + dx, y + dy, true); await go.finger('pointerup', 1, x + dx, y + dy, true); },
    async pinch(x, y, a, b, lift = true) { await go.finger('pointerdown', 1, x - a / 2, y, true); await go.finger('pointerdown', 2, x + a / 2, y); for (let i = 1; i <= 6; i++) { const d = a + (b - a) * i / 6; await go.finger('pointermove', 1, x - d / 2, y, true); await go.finger('pointermove', 2, x + d / 2, y); await go.play(33); } if (lift) { await go.finger('pointerup', 2, x + b / 2, y); await go.finger('pointerup', 1, x - b / 2, y, true); } },
    async shot(name) { await new Promise(r => setTimeout(r, 700)); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => { window.__bl.draw(); r(); }))); if (OUT) await p.screenshot({ path: join(OUT, `${name}.png`) }); }, close: () => ctx.close() };
  return go;
}
/** AMERICA: the five names tapped onto the map (`miss`: which of them go to a wrong state) */
const place = (g, n = 5, miss = []) => g.p.evaluate((n_, m) => { const s = window.__bl, r = s.run(), all = Object.keys(s.usa().L && s.usaInfo().states), mine = r.states.map(q => q.key); for (let i = 0; i < n_; i++) { if (r.find.put[i]) continue; s.name(i); s.put(m.includes(i) ? all.filter(k => !mine.includes(k))[(i * 17 + 5) % 45] : mine[i]); } }, n, miss);
/** a whole run by hand, `right` of its twenty right (the misses spread over all four rows: the last of a row first) · one that is left empty, one that runs out of time where `late` says so */
export async function wholeRun(g, right = 16) {
  const order = [3, 9, 13, 18, 1, 7, 11, 16, 4, 6, 14, 19, 0, 8, 12, 17, 2, 5, 10, 15], miss = new Set(order.slice(0, 20 - right)), of = (row, i) => !miss.has(row * 5 + i); await g.start();
  for (let i = 0; i < 5; i++) for (const q of [0, 1]) { await g.until('q', q, 60); await g.pick(of(q, i)); await g.until('tell', q); }
  await g.until('find', null, 60); await g.place([0, 1, 2, 3, 4].filter(i => !of(2, i))); await g.ev('__bl.lock()'); for (let j = 0; j < 5; j++) { await g.until('q', 1, 60); await g.pick(of(3, await g.ev('__bl.run().order[__bl.run().j]'))); await g.until('tell', 1); }
}
const jobs = {
  async open() { const g = await open('country=chad&seed=a'); await g.shot('01-opener'); await g.close(); },
  async spin() { const g = await open('country=chad&seed=a'); await g.start(); await g.play(900); await g.shot('02-spin-whip'); await g.play(1250); await g.shot('03-spin-slowing'); await g.until('look', null, 450); await g.shot('04-the-look'); await g.until('drop', null, 950); await g.shot('05-the-drop'); await g.close(); },
  async look() { for (const c of ['qatar', 'japan', 'chile']) { const g = await open(`country=${c}&seed=a`); await g.start(); await g.until('look', null, 450); await g.shot(`04-the-look-${c}`); await g.close(); } },
  async tells() {
    for (const [c, a, b] of [['chad', true, true], ['chad', false, false], ['turkey', false, false], ['slovenia', false, false]]) { const g = await open(`country=${c}&part=world&stops=1&seed=a`), k = `${c}-${a ? 'right' : 'wrong'}`; await g.start(); await g.until('q', 0, 1200); await g.pick(a); await g.until('tell', 0, 1000); await g.shot(`20-tell-country-${k}`); await g.until('q', 1, 900); await g.pick(b); await g.until('tell', 1, 480); if (c === 'chad') await g.shot(`21-tell-capital-${k}-a-race`); await g.play(500); if (c === 'chad') await g.shot(`22-tell-capital-${k}-b`); await g.play(450); await g.shot(`23-tell-capital-${k}-c`); await g.close(); }
  },
  async push() { const g = await open('country=chad&part=world&stops=1&seed=a'); await g.start(); await g.until('q', 0, 1200); await g.pick(true); await g.until('turn'); for (let i = 0; i < 8; i++) { await g.shot(`30-push-in-${i + 1}`); await g.play(290); } await g.close(); },
  async fly() { const g = await open('country=chad&stops=1&seed=a&autoplay=right'); await g.until('fly', null, 200); for (let i = 0; i < 6; i++) { await g.shot(`40-arrival-${i + 1}`); await g.play(430); } await g.close(); },
  async map() { const g = await open('part=america&seed=a'); await g.start(); await g.until('find', null, 900); await g.shot('41-map-empty'); await place(g, 3, []); await g.play(700); await g.shot('42-map-3-placed'); await place(g, 5, [1]); await g.play(700); await g.shot('43-map-5-placed'); await g.close(); },
  async ne() { const g = await open('part=america&seed=a&state=rhodeisland'); await g.start(); await g.until('find', null, 900); await place(g, 5, []); await g.play(700); await g.shot('44-northeast'); await g.close(); },
  /** THE NORTHEAST'S BOX (--looks a,b): small · growing · open · a state lit under a finger · placed · its reveal, right (r) and wrong (w: Rhode Island picked for it) */
  async box() {
    const of = k => g => g.ev(`(async () => { const { project, onTable } = await import('/js/games/borderline/table.js'), s = __bl, L = s.usa().L; return project(L.open, onTable(L.put.ne, s.usaInfo().states.${k}.label)); })()`), key = opt('state', 'connecticut');
    await Promise.all(opt('looks', 'hologram').split(',').flatMap(l => [true, false].map(async right => {
      const g = await open(`look=${l}&part=america&seed=${opt('seed', 'a')}&state=${key}`), K = await g.ev(`__bl.run().states.find(q => q.name.toLowerCase().replace(/ /g, '') === '${key}').key`), n = await g.ev(`__bl.run().states.findIndex(q => q.key === '${K}')`), wrong = K === 'RI' ? 'CT' : 'RI', t = right ? K : wrong; await g.start(); await g.until('find', null, 900);
      if (right) { await g.shot(`${l}-1-small`); } await g.ev(`__bl.name(${n})`); const F = await g.ev('__bl.usa().L.frame'); await g.finger('pointerdown', 1, F.x + 40, F.y + 60, true); await g.finger('pointerup', 1, F.x + 40, F.y + 60, true); if (right) { await g.play(110); await g.shot(`${l}-2-growing`); await g.play(200); await g.shot(`${l}-3-open`); } else await g.play(300);
      const [x, y] = await of(t)(g); await g.finger('pointerdown', 1, x, y, true); await g.play(260); if (right) await g.shot(`${l}-4-lit`); await g.finger('pointerup', 1, x, y, true); await g.play(330); if (right) await g.shot(`${l}-5-placed`); await g.play(500); await place(g, 5, []); await g.play(600); if (right) await g.shot(`${l}-6-small-placed`);
      await g.ev('__bl.lock()'); await g.until('show'); await g.play(700 * n + 620); await g.shot(`${l}-7-reveal-${right ? 'right' : 'wrong'}`); if (!right) { await g.play(700 * 5 + 1500 - 700 * n - 620 + 100); await g.shot(`${l}-8-beat-wrong`); } await g.close();
    })));
  },
  async reveals() { const g = await open('part=america&seed=a&state=ohio'); await g.start(); await g.until('find', null, 900); await place(g, 5, [1, 3]); await g.play(500); await g.ev('window.__bl.lock()'); await g.until('show', null, 1700); await g.shot('45-reveals-1'); await g.play(2600); await g.shot('46-reveals-all'); await g.until('gold', null, 700); await g.shot('47-gold-wave'); await g.until('hop', null, 700); await g.shot('48-hop'); await g.close(); },
  /** the lens: opened by two fingers, then a finger that rests under it */
  async pinch() { const g = await open('part=america&seed=a&state=tennessee'); await g.start(); await g.until('find', null, 900); await place(g, 2, []); await g.pinch(205, 190, 60, 150); await g.play(900); await g.shot('52-pinched'); await g.finger('pointerdown', 1, 215, 235, true); await g.play(400); await g.shot('53-pinched-aiming'); await g.finger('pointerup', 1, 215, 235, true); await g.play(900); await g.shot('54-placed-and-back'); await g.finger('pointerdown', 1, 215, 235, true); await g.play(900); await g.shot('55-hold'); await g.close(); },
  async misses() { const g = await open('part=america&seed=a&state=ohio'); await g.start(); await g.until('find', null, 900); await place(g, 5, [1, 3]); await g.play(700); await g.shot('43-placed-pale'); await g.ev('window.__bl.lock()'); await g.until('show', null, 500); await g.shot('45-told-right'); await g.play(1000); await g.shot('45-told-miss'); await g.play(1200); await g.shot('45-told-after'); await g.play(2000); await g.shot('46-told-all'); await g.play(1400); await g.shot('46-beat'); await g.until('gold', null, 1500); await g.shot('47-gold'); await g.close(); },
  async statecap() { for (const right of [true, false]) { const g = await open('part=america&seed=a&state=illinois'); await g.start(); await g.until('find', null, 900); await place(g, 5, []); await g.ev('window.__bl.lock()'); await g.until('q', 1, 900); if (right) await g.shot('50-state-capital'); await g.pick(right); await g.until('tell', 1, 1350); await g.shot(`51-state-capital-${right ? 'right' : 'wrong'}`); await g.close(); } },
  /** EVERY LOOK, the same moments in each (--looks hologram,aurora … · --moments open,q,right,wrong,wave,cap,capright,capwrong,find,told,beat,gold,statecap,end): one sheet a look is made of them */
  async looks() {
    const list = opt('looks', 'hologram').split(','), M = opt('moments', '').split(',').filter(Boolean), on = k => !M.length || M.includes(k), C = opt('country', 'turkey');
    const world = async l => { const g = await open(`look=${l}&country=${C}&part=world&stops=1&seed=a`); if (on('open')) { await g.play(1600); await g.shot(`${l}-01-open`); } await g.start(); await g.until('spin', null, 1250); if (on('spin')) await g.shot(`${l}-02-spin`); await g.until('look', null, 450); if (on('look')) await g.shot(`${l}-02-look`); await g.until('q', 0, 1200); if (on('q')) await g.shot(`${l}-03-q`); await g.pick(true); await g.until('tell', 0, 1100); if (on('right')) await g.shot(`${l}-04-right`); await g.until('turn', null, 1080); if (on('wave')) await g.shot(`${l}-06-wave`); await g.until('q', 1, 900); if (on('cap')) await g.shot(`${l}-07-cap`); await g.pick(true); await g.until('tell', 1, 1350); if (on('capright')) await g.shot(`${l}-08-capright`); await g.close(); };
    const miss = async l => { const g = await open(`look=${l}&country=${C}&part=world&stops=1&seed=a`); await g.start(); await g.until('q', 0, 1200); await g.pick(false); await g.until('tell', 0, 110); if (on('flash')) await g.shot(`${l}-05-flash`); await g.until('tell', 0); await g.play(1300); if (on('wrong')) await g.shot(`${l}-05-wrong`); await g.until('q', 1, 900); await g.pick(false); await g.until('tell', 1, 1600); if (on('capwrong')) await g.shot(`${l}-08-capwrong`); await g.close(); };
    const usa = async l => { const g = await open(`look=${l}&part=america&seed=a&state=ohio`); await g.start(); await g.until('find', null, 900); await place(g, 5, [1, 3]); await g.play(700); if (on('find')) await g.shot(`${l}-09-find`); await g.ev('window.__bl.lock()'); await g.until('show', null, 1500); if (on('told')) await g.shot(`${l}-10-told`); await g.play(3900); if (on('beat')) await g.shot(`${l}-11-beat`); await g.until('gold', null, 800); if (on('gold')) await g.shot(`${l}-12-gold`); await g.until('q', 1, 900); await g.pick(true); await g.until('tell', 1, 1350); if (on('statecap')) await g.shot(`${l}-13-statecap`); await g.close(); };
    const last = async l => { const g = await open(`look=${l}&country=${C}&seed=a&autoplay=mix`); await g.until('end', null, 700); await g.shot(`${l}-14-end`); await g.close(); };
    const jobs_ = list.flatMap(l => [['open', 'spin', 'look', 'q', 'right', 'wave', 'cap', 'capright'].some(on) && world, ['flash', 'wrong', 'capwrong'].some(on) && miss, ['find', 'told', 'beat', 'gold', 'statecap'].some(on) && usa, on('end') && last].filter(Boolean).map(f => () => f(l)));
    await Promise.all(Array.from({ length: 5 }, async () => { while (jobs_.length) await jobs_.shift()(); }));
  },
  /** THE CASINO SPIN (--looks … · --kind first | hop | last): the storm, the slow-down, the jumps, the doubt, the landing */
  async casino() {
    const kind = opt('kind', 'first'), at = { first: [120, 700, 1500, 2050, 2620, 3250], hop: [120, 420, 800, 1150, 1450, 1750], last: [120, 700, 1200, 1700, 2100, 2600] }[kind];
    await Promise.all(opt('looks', 'hologram').split(',').map(async l => {
      const g = await open(`look=${l}&part=world&stops=3&seed=${opt('seed', 'a')}&autoplay=right`), k = { first: 0, hop: 1, last: 2 }[kind]; if (k) { await g.until('tell', 1); for (let i = 1; i < k; i++) { await g.until('spin'); await g.until('tell', 1); } } await g.until('spin');
      let t = 0; for (const [i, a] of at.entries()) { await g.play(a - t); t = a; await g.shot(`${l}-spin-${kind}-${i + 1}`); } await g.until('look', null, 60); await g.shot(`${l}-spin-${kind}-7`); await g.play(170); await g.shot(`${l}-spin-${kind}-8`); await g.close();
    }));
  },
  /** THE END SCREEN (--looks a,b · --sizes 402x700,390x844 · --rights 16,1,0,20 · --taps country,state): a whole run played to exactly that many right ones (--seed) */
  async ends() {
    const list = opt('looks', 'hologram').split(','), sizes = opt('sizes', '402x700,390x844').split(',').map(v => v.split('x').map(Number)), rights = opt('rights', '16').split(',').map(Number), taps = opt('taps', '').split(',').filter(Boolean), todo = [];
    for (const l of list) for (const s of sizes) for (const r of rights) todo.push(async () => {
      const g = await open(`look=${l}&seed=${opt('seed', 'b')}${opt('country', '') ? `&country=${opt('country')}` : ''}`, s), k = `end-${l}-${s.join('x')}-${r}`; await wholeRun(g, r); await g.until('end', null, 4000); await g.shot(k);
      if (opt('turn', '')) for (const [i, ms] of [8000, 12000, 14000, 14000].entries()) { await g.play(ms); await g.shot(`${k}-turn-${i + 1}`); }
      for (const t of taps) { const [row, i] = t === 'state' ? [2, 1] : t === 'capital' ? [1, 1] : [0, Number(t) || 0]; await g.box(row, i); await g.play(2600); await g.shot(`${k}-tap-${t}`); } ok(!g.errs.length, `${k} ${g.errs.slice(0, 2)}`); await g.close();
    });
    await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await todo.shift()(); }));
  },
  /** THE MISSED ONES at the end (--looks …): all countries but the first missed, then four of them tapped, one after the other, then the right one (--country, --seed say which) */
  async missed() {
    await Promise.all(opt('looks', 'blackout').split(',').map(async l => {
      const g = await open(`look=${l}&country=${opt('country', 'chile')}&seed=${opt('seed', 'a')}`); await g.start(); for (let i = 0; i < 5; i++) for (const q of [0, 1]) { await g.until('q', q, 60); await g.pick(i === 0); await g.until('tell', q); }
      await g.until('find', null, 60); await g.place([]); await g.ev('__bl.lock()'); for (let j = 0; j < 5; j++) { await g.until('q', 1, 60); await g.pick(true); await g.until('tell', 1); } await g.until('end', null, 1800); await g.shot(`${l}-missed-0`);
      for (const i of [1, 2, 3, 4, 0]) { await g.box(0, i); await g.play(1900); await g.shot(`${l}-missed-${i || 'right'}`); } await g.close();
    }));
  },
  /** THE FIRST REVEAL with its line ("Tap to go on"), right + missed · state capitals 2 and 3 as they stand after a miss and after a right one: nothing of the last reveal */
  async after() {
    const todo = opt('sizes', '402x700').split(',').flatMap(s => opt('looks', 'hologram').split(',').flatMap(l => [true, false].map(right => async () => {
      const v = s.split('x').map(Number), k = `${l}-${s}-${right ? 'right' : 'miss'}`, g = await open(`look=${l}&country=turkey&stops=1&seed=a`, v); await g.start(); await g.until('q', 0, 900); await g.pick(right); await g.until('tell', 0, 1300); await g.shot(`first-reveal-${k}`); await g.close();
      const u = await open(`look=${l}&part=america&seed=a`, v); await u.start(); await u.until('find', null, 900); await place(u, 5, []); await u.ev('__bl.lock()'); for (const n of [2, 3]) { await u.until('q', 1, 300); await u.pick(right); await u.until('tell', 1); await u.until('q', 1, 500); await u.shot(`state-capital-${n}-after-${k}`); } await u.close();
    }))); await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await todo.shift()(); }));
  },
  /** THE HOP from one capital to the next, a picture every 100 ms (--state: the one it goes to; --first 1: the first hop of all) */
  async hop() {
    const n = opt('state', 'newhampshire'), g = await open(`look=${opt('looks', 'hologram')}&part=america&seed=${opt('seed', 'a')}&state=${n}`); await g.start(); await g.until('find', null, 900); await place(g, 5, []); await g.ev('__bl.lock()'); if (opt('first', '') !== '1') { await g.until('q', 1, 60); while (await g.ev(`(r => r.states[r.order[Math.min(4, r.j + 1)]].name.toLowerCase().replace(/ /g, '') !== '${n}' && r.j < 3)(__bl.run())`)) { await g.pick(true); await g.until('tell', 1); await g.until('q', 1, 60); } await g.pick(true); await g.until('tell', 1); }
    await g.until('hop'); for (let i = 0; i < 12; i++) { await g.shot(`hop-${n}-${String(i).padStart(2, '0')}`); await g.play(100); } await g.close();
  },
  /** THE TITLE (--looks … · --sizes …), its own clock set by hand: at rest, the first draw half way, the pulse, the spark at a quarter, a half, three quarters; reduced motion */
  async title() {
    const { FROM, DRAWS, PULSE, RUNS, AGAIN } = await import('../../js/games/borderline/title.js'), second = FROM + DRAWS + AGAIN - RUNS, at = [['rest', FROM + DRAWS + PULSE + 500], ['draw', FROM + DRAWS / 2], ['pulse', FROM + DRAWS + PULSE * 0.4], ['quarter', second + RUNS / 4], ['half', second + RUNS / 2], ['threequarters', second + RUNS * 0.75], ['after', second + RUNS * 1.12]];
    const todo = opt('looks', 'hologram').split(',').flatMap(l => opt('sizes', '402x700').split(',').flatMap(s => [false, true].map(calm => async () => {
      const g = await open(`look=${l}&country=${opt('country', 'turkey')}&seed=a`, s.split('x').map(Number), { calm }); await g.play(400); if (calm) { await g.shot(`title-${l}-${s}-calm`); await g.close(); return; }
      await g.ev("(() => { const e = document.querySelector('.bl-stage'), t = document.querySelector('.bl-title'); e.classList.remove('is-seen'); t.offsetWidth; e.classList.add('is-seen'); window.__t = t.getAnimations({ subtree: true }); __t.forEach(a => a.pause()); })()");      // (all of them caught before the first one is over: an animation that has ended is in no list)
      for (const [k, t] of at) { await g.ev(`__t.forEach(a => { a.currentTime = ${t}; })`); await g.shot(`title-${l}-${s}-${k}`); } await g.close();
    }))); await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await todo.shift()(); }));
  },
  /** THE EIGHT SMALL STATES (--looks … · --sizes …): the open box with nothing placed, Maryland placed, zoomed by a finger that rests on it, zoomed by two */
  async small() {
    const todo = opt('looks', 'hologram').split(',').flatMap(l => opt('sizes', '402x700').split(',').map(s => async () => {
      const g = await open(`look=${l}&part=america&seed=a&state=maryland`, s.split('x').map(Number)), k = `small-${l}-${s}`, at = q => g.ev(`(async () => { const { project, onTable } = await import('/js/games/borderline/table.js'), s = __bl, L = s.usa().L; return project(s.usa().live, onTable(L.put.ne, s.usaInfo().states.${q}.label)); })()`);
      await g.start(); await g.until('find', null, 900); await g.shot(`${k}-0-map`); await g.ev('__bl.openBox(true)'); await g.play(400); await g.shot(`${k}-1-open`);
      const ri = await at('RI'); await g.finger('pointerdown', 1, ...ri, true); await g.play(700); await g.shot(`${k}-3-hold`); await g.finger('pointercancel', 1, ...ri, true); await g.play(600);
      await g.pinch(...await at('MD'), 50, 140); await g.play(600); await g.shot(`${k}-4-pinch`); await g.ev('__bl.fingers.shut()'); await g.play(700);
      await g.ev("(s => { s.name(s.run().states.findIndex(q => q.key === 'MD')); s.put('MD'); })(__bl)"); await g.play(700); await g.ev('__bl.openBox(true)'); await g.play(400); await g.shot(`${k}-2-placed`); await g.pinch(...await at('MD'), 50, 140); await g.play(600); await g.shot(`${k}-5-pinch-placed`); await g.close();
    })); await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await todo.shift()(); }));
  },
  /** EACH OF THE EIGHT SMALL ONES placed, its name in the open box */
  async eight() {
    const todo = opt('sizes', '402x700').split(',').flatMap(z => ['CT', 'RI', 'DE', 'NJ', 'MD', 'MA', 'VT', 'NH'].map(k => async () => {
      const g = await open(`look=${opt('looks', 'hologram')}&part=america&seed=a`, z.split('x').map(Number)); await g.start(); await g.until('find', null, 900); await g.ev(`(s => { s.name(0); s.put('${k}'); })(__bl)`); await g.play(700); await g.ev('__bl.openBox(true)'); await g.play(400); await g.shot(`eight-${z}-${k}`); await g.close();
    })); await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await todo.shift()(); }));
  },
  /** A STATE'S CAPITAL QUESTION (--states maryland,… · --looks … · --sizes …), after a right one */
  async caps() {
    const todo = opt('states', 'maryland,delaware,vermont,newhampshire').split(',').flatMap(n => opt('looks', 'hologram').split(',').flatMap(l => opt('sizes', '402x700').split(',').map(s => async () => {
      const g = await open(`look=${l}&part=america&seed=${opt('seed', 'a')}&state=${n}`, s.split('x').map(Number)); await g.start(); await g.until('find', null, 900); await place(g, 5, []); await g.ev('__bl.lock()');
      for (let j = 0; j < 5; j++) { await g.until('q', 1, 700); if (await g.ev(`(r => r.states[r.order[r.j]].name.toLowerCase().replace(/ /g, ''))(__bl.run())`) === n) { await g.shot(`caps-${n}-${l}-${s}`); break; } await g.pick(opt('miss', '') !== '1'); await g.until('tell', 1); } await g.close();
    }))); await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await todo.shift()(); }));
  },
  async end() { const g = await open('country=chad&seed=a&autoplay=mix'); await g.until('end', null, 600); await g.shot('60-the-end'); await g.close(); },
};
/** THE WORLD, LOOKED AT: every country's question + its capital, and both reveals (--sheet all | a,b,c · --shots q,wrong,right,cap,capwrong,capright) — one page visits many */
const sheet = opt('sheet', '');
if (sheet) {
  const { COUNTRIES } = await import('../../js/games/borderline/countries.js'), list = sheet === 'all' ? COUNTRIES.map(c => c.key) : sheet.split(','), shots = opt('shots', 'q,wrong,cap').split(','), took = [];
  await Promise.all(Array.from({ length: Math.min(6, list.length) }, async () => {
    const g = await open(`part=world&stops=1&seed=a&country=${list[0]}`), snap = async name => { await g.ev("new Promise(r => setTimeout(r, 40)).then(() => Promise.all(document.querySelector('.bl-hud').getAnimations({ subtree: true }).map(a => a.finished.catch(() => 0)))).then(() => 1)"); await g.p.evaluate(() => new Promise(r => requestAnimationFrame(() => { window.__bl.draw(); r(); }))); if (OUT) await g.p.screenshot({ path: join(OUT, `${name}.jpg`), type: 'jpeg', quality: 88 }); };
    while (list.length) {
      const c = list.shift();
      try {
        for (const w of [shots.some(x => ['wrong', 'cap', 'capwrong', 'q'].includes(x)) && 0, shots.some(x => ['right', 'capright'].includes(x)) && 1]) {
          if (w === false) continue; const right = w === 1, pick = Number(opt('pick', 1)); await g.ev(`window.__bl.visit('${c}')`); await g.start(); await g.until('q', 0, 900); if (!right && shots.includes('q')) await snap(`${c}-1-q`);
          await g.p.evaluate((r, k) => { const s = window.__bl, a = s.ask(); return s.answer(r ? a.right : (a.right + k) % 4); }, right, pick); await g.until('tell', 0, 1450); if (shots.includes(right ? 'right' : 'wrong')) await snap(`${c}-2-${right ? 'right' : 'wrong'}`);
          if (!shots.some(x => /^cap/.test(x))) continue; await g.until('q', 1, 900); if (!right && shots.includes('cap')) await snap(`${c}-3-cap`); if (!shots.includes(right ? 'capright' : 'capwrong')) continue; await g.pick(right); await g.until('tell', 1, right ? 1250 : 2600); await snap(`${c}-4-${right ? 'capright' : 'capwrong'}`);
        }
        const N = await g.ev('0'); took.push([c, N]);
      } catch (e) { ok(false, `${c}: ${e.message}`); }
    }
    ok(!g.errs.length, `no error on the page ${String(g.errs.slice(0, 2)).slice(0, 400)}`); await g.close();
  })); ok(took.length > 0, `${took.length} countries looked at`); await browser.close(); process.exit(bad ? 1 : 0);
}
const NAMED = Object.keys(jobs), run = ONLY.length ? NAMED.filter(want) : [];
// (four pages at a time: the clock is by hand, so a busy machine changes nothing in them)
const queue = [...run]; await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) { const k = queue.shift(); try { await jobs[k](); ok(true, k); } catch (e) { ok(false, `${k}: ${e.message}`); } } }));
if (!ONLY.length || ONLY.includes('checks')) await (await import('./borderline-checks.mjs')).checks({ open, ok, wholeRun, part: opt('part', '') ? opt('part').split(',') : null });
await browser.close(); console.log(`${n - bad} of ${n}`); process.exit(bad ? 1 : 0);
