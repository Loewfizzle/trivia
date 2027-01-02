// PINBALL — THE LAB IN A REAL BROWSER (/pinball-lab — docs/pinball.md): a plain `node scripts/serve.mjs <port>`, no emulators.
//   node tests/integration/pinball-lab.mjs "<chromium>" --base http://localhost:5301 [--touch] [--wk] [--hash] [--shots <folder>] [--speed [--secs 20] [--cpu 4]]
//   --touch  real fingers: the start, the plunger, both flippers, quick taps, a picture that takes too long, away + 3 2 1, the end, PLAY AGAIN, the panel, practice
//   --wk     (--wkonly = without Chromium) the same in Playwright's WebKit as an iPhone (skipped, and said so, where it isn't installed)
//   --hash   the 10 golden games replayed in the page's own engine: the same state as in Node (WebKit too with --wk)
//   --shots  every moment at 390 × 844 and 390 × 664, × 3
//   --speed  390 × 844 × 3, the processor slowed, the aimer at the flippers: every frame counted (a timing run: it waits for a quiet machine)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { wkTouch } from './kit/wk-touch.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const A = process.argv.slice(2), has = k => A.includes(`--${k}`), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 || !A[i + 1] || A[i + 1].startsWith('--') ? d : A[i + 1]; }, BASE = opt('base', 'http://localhost:5173'), sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0, seen = 0; const ok = (c, s) => { seen++; if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', s); }, errs = [], calls = [];
const speed = has('speed'), b = await puppeteer.launch({ executablePath: A[0], headless: true, protocolTimeout: 170000, ...(speed ? { timing: true, realCompositor: true } : {}), args: ['--autoplay-policy=no-user-gesture-required'] });
const listen = p => { p.on('pageerror', e => errs.push(String(e.message || e))); p.on('request', r => { const u = typeof r.url === 'function' ? r.url() : r.url; if (/\/api\/|firebase/i.test(u)) calls.push(u); }); };
async function chrome(query, { w = 390, h = 844, dpr = 2 } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: true, hasTouch: true }); listen(p);
  await p.goto(guardUrl(`${BASE}/pinball-lab${query}`, 'pinball-lab.mjs')); await p.waitForFunction("document.body.dataset.loaded === '1' && !!window.__pn", { timeout: 30000 });
  const c = await p.createCDPSession(), on = new Map(), ids = new Map(); let n = 0;
  /** the fingers on the glass: down(name, x, y) · move · up(name) */
  const send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), all = () => [...on.values()];
  const T = { down(k, x, y) { ids.set(k, n++ % 10); on.set(k, { x, y, id: ids.get(k) }); return send('touchStart', all()); }, move(k, x, y) { on.set(k, { x, y, id: ids.get(k) }); return send('touchMove', all()); }, up(k) { const f = on.get(k); on.delete(k); return send('touchEnd', [f]); } };   // (a touchEnd names the LIFTED finger)
  return { name: 'Chromium', p, T, tap: async (x, y) => { await T.down('tap', x, y); await T.up('tap'); }, ev: js => p.evaluate(js), wait: (js, ms = 8000) => p.waitForFunction(js, { timeout: ms }), close: () => ctx.close(), shot: f => p.screenshot({ path: f }), c };
}
let W = null; async function webkit(query) {
  const { page, close } = await W.phone(`${BASE}/pinball-lab${query}`); listen(page); const on = new Map(); let n = 1; const wait = (js, ms = 20000) => page.waitForFunction(js, null, { timeout: ms }); await wait("document.body.dataset.loaded === '1' && !!window.__pn", 40000);
  const T = { down(k, x, y) { const f = { id: n++, x, y }; on.set(k, f); return W.touch(page, 'touchStart', [f]); }, move(k, x, y) { const f = on.get(k); f.x = x; f.y = y; return W.touch(page, 'touchMove', [f]); }, up(k) { const f = on.get(k); on.delete(k); return W.touch(page, 'touchEnd', [f]); } };
  return { name: 'WebKit', p: page, T, tap: (x, y) => page.touchscreen.tap(x, y), alone: true, ev: js => page.evaluate(js), wait, close, shot: f => page.screenshot({ path: f }) };
}
const mid = async (P, sel) => P.ev(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`), codes = P => P.ev("__pn.game().log.map(e => e[1]).join('')"), F = 15360;
/** the ball laid down somewhere, in play */
const lay = (P, x, y, more = '') => P.ev(`(() => { const g = __pn.game(), b = g.balls[0]; g.phase = 2; b.lane = 0; b.x = ${Math.round(x * 4570)} * ${F}; b.y = ${Math.round(y * 11200)} * ${F}; b.vx = b.vy = 0; ${more} })()`);

async function fingers(P) {
  console.log(`\n${P.name}`); const say = s => `${P.name}: ${s}`, H = await P.ev('innerHeight'), low = H - 120, { T } = P;
  await T.down('a', 195, low - 100); await T.up('a'); await P.wait("__pn.mode() === 'run'"); ok(await P.ev('__pn.game().phase === 0 && __pn.game().log.length === 0'), say('one tap starts it; the ball lies on the plunger, nothing has flipped'));
  ok(await P.ev("!document.querySelector('.pn-pull').hidden && document.querySelector('.pn-pull p').textContent === 'HOLD, THEN LET GO'"), say('the plunger says what to do'));
  await T.down('a', 300, low); await P.wait('__pn.game().phase === 1'); await P.wait('__pn.game().t - __pn.game().pull > 240'); await T.up('a'); await P.wait('__pn.game().phase === 2'); ok(await codes(P) === 'Pp', say("hold, let go: the ball is thrown, the plunger's finger never flips"));
  await P.wait('!__pn.game().balls[0].lane || __pn.game().phase !== 2', 15000);
  // both sides, a finger keeps its side, a side falls with its LAST finger
  await P.ev('__pn.game().log.length = 0'); await T.down('a', 60, low); await P.wait('__pn.game().flip[0].a === __pn.game().flip[0].a && __pn.game().flip[0].on === 1'); await T.down('b', 330, low); await P.wait('__pn.game().flip[1].on === 1'); ok(await P.ev('__pn.game().flip[0].on === 1'), say('both flippers at once'));
  await T.move('a', 330, low - 40); await sleep(60); ok(await P.ev('__pn.game().flip[0].on === 1'), say('a finger that slides over keeps the side it started on')); 
  // (Playwright's WebKit can't lift one finger and leave another on the glass: its touchend always says the glass is empty. That case runs in Chromium and in the unit test)
  if (P.alone) console.log('skip  WebKit: one of two fingers lifted (its test protocol has no such event)'); else { await T.down('c', 100, low - 200); await sleep(50); await T.up('a'); await sleep(80); ok(await P.ev('__pn.game().flip[0].on === 1'), say('two fingers on one side: it stays up when one lifts')); await T.up('c'); await P.wait('__pn.game().flip[0].on === 0'); await T.up('b'); } if (P.alone) await T.up('a'); await P.wait('__pn.game().flip[1].on === 0 && __pn.game().flip[0].on === 0'); ok(/^LR(lr|rl)$/.test(await codes(P)), say(`every press came in once, in order (${await codes(P)})`));
  // quick taps, one after the other, without waiting for a picture
  await P.ev('__pn.game().log.length = 0'); for (let i = 0; i < 12; i++) { await T.down('q', i % 2 ? 330 : 60, low); await T.up('q'); } await sleep(300); const qs = await codes(P); ok(qs.replace(/[lr]/g, '') === 'LRLRLRLRLRLR' && qs.length === 24, say(`twelve quick taps, left and right in turn: twelve presses (${qs})`));
  // the page stands still for 150 ms in the middle of taps: each keeps its own time
  await P.ev("(() => { __pn.game().log.length = 0; window.__when = []; addEventListener('pointerdown', e => __when.push(e.timeStamp), true); const t = performance.now(); setTimeout(() => { const s = performance.now(); while (performance.now() - s < 150); }, 30); })()"); const tasks = []; for (let i = 0; i < 4; i++) { tasks.push(T.down('q', 60, low)); tasks.push(T.up('q')); await sleep(28); } await Promise.all(tasks); await sleep(400);
  const late = await P.ev("({ log: __pn.game().log.filter(e => e[1] === 'L').map(e => e[0]), when: __when })"); ok(late.log.length === 4, say(`a picture of 150 ms: none of the four taps is lost (${late.log.length})`)); const off = late.log.slice(1).map((t, i) => Math.abs((t - late.log[i]) / 480 * 1000 - (late.when[i + 1] - late.when[i]))); ok(Math.max(...off) < 45, say(`… and each counts from its own touch time (their distances are off by ${Math.max(...off).toFixed(0)} ms at most)`));
  // away and back
  await lay(P, 40, 20); await P.ev("(() => { const g = __pn.game(); g.saveTo = 0; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); window.__t = __pn.game().t; })()"); await sleep(400); ok(await P.ev("__pn.mode() === 'held' && __pn.game().t === window.__t"), say('the phone locks: the game stands still'));
  await P.ev("(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); })()"); await P.wait("__pn.mode() === 'count' && document.querySelector('.pn-count').textContent === '3'"); ok(await P.ev('__pn.game().t === window.__t'), say('back: 3 2 1, not one step lost')); await P.wait("__pn.mode() === 'run'"); ok(await P.ev('__pn.game().t - window.__t < 60'), say('… and it goes on from there'));
  // the last ball: the end card, PLAY AGAIN, the panel
  await lay(P, 46.5, 92, 'g.ball = 3; g.saveTo = 0; g.score = 12340; b.vy = 900000;'); await P.wait("!document.querySelector('.pn-card.is-end').hidden", 15000); ok(await P.ev("document.querySelector('.pn-sum').textContent === '12,340' && document.querySelector('.pn-best').textContent === 'NEW BEST' && /^TIME \\d+:\\d\\d$/.test(document.querySelector('.pn-time').textContent)"), say('GAME OVER: score, best, time'));
  await P.shotEnd?.(); await sleep(600); let [x, y] = await mid(P, '.pn-lab'); await P.tap(x, y); await P.wait("!document.querySelector('.pn-panel').hidden"); ok(await P.ev("document.querySelectorAll('.pn-runs tr').length === 2 && /12,340/.test(document.querySelector('.pn-runs').textContent) && __pn.runsText().split('\\n').length === 2"), say('the panel: the game with its score, its time, how the balls were lost')); await P.tap(x, y); await P.wait("document.querySelector('.pn-panel').hidden");
  [x, y] = await mid(P, '.pn-main'); await P.tap(x, y); await P.wait("__pn.mode() === 'run' && __pn.game().score === 0 && __pn.game().phase === 0"); ok(await P.ev("document.querySelector('.pn-lab').hidden"), say('PLAY AGAIN: a new game at once; no LAB button during play'));
  // practice
  await lay(P, 46.5, 92, 'g.ball = 3; g.saveTo = 0; b.vy = 900000;'); await P.wait("!document.querySelector('.pn-card.is-end').hidden", 15000); [x, y] = await mid(P, '.pn-card.is-end .pn-second'); await sleep(300); await P.tap(x, y); await P.wait("__pn.mode() === 'run' && __pn.game().practice"); await lay(P, 46.5, 92, 'g.ball = 7; g.saveTo = 0; b.vy = 900000;'); await P.wait('__pn.game().ball === 8', 15000); ok(true, say('PRACTICE: the eighth ball comes too'));
  [x, y] = await mid(P, '.pn-stop'); await P.tap(x, y); await P.wait("__pn.mode() === 'open'"); ok(await P.ev('__pn.runsText().split("\\n").length === 3'), say('STOP: back to the start; practice is not in the list'));
}
const gold = () => JSON.parse(readFileSync(new URL('../fixtures/pinball-golden.json', import.meta.url), 'utf8')).runs;
async function hashes(P) { const G = gold(), got = await P.p.evaluate(async runs => { const { replay, stateHash } = await import('/js/games/pinball/engine.js'); return runs.map(r => stateHash(replay({ seed: r.seed, bounce: r.bounce, log: r.log.split(' ').map(s => [parseInt(s, 10), s.slice(-1)]) }))); }, G); ok(got.length === 10 && got.every((h, i) => h === G[i].hash), `${P.name}: ONE RESULT: ${got.filter((h, i) => h === G[i].hash).length} of 10 games end in the same state as in Node`); }

const phones = []; if (has('touch') || has('hash')) { if (!has('wkonly')) phones.push(() => chrome('?seed=touch')); if (has('wk') || has('wkonly')) { W = await wkTouch(); if (W) phones.push(() => webkit('?seed=touch')); else console.log('skip  WebKit is not installed here'); } }
for (const make of phones) { const P = await make(); if (has('hash')) await hashes(P); if (has('touch')) await fingers(P); await P.close(); }

if (has('shots')) {
  const dir = opt('shots', 'shots'); mkdirSync(dir, { recursive: true });
  for (const [h, tag] of [[844, ''], [664, '-bars']]) {
    const P = await chrome('?seed=shots', { h, dpr: 3 }), shot = async n => { await sleep(160); await P.shot(join(dir, `${n}${tag}.png`)); }, still = () => P.ev('__pn.hold(true)'), go = () => P.ev('__pn.hold(false)'); await shot('01-start');
    await P.ev('__pn.start(false)'); await shot('02-plunger'); await P.ev("(() => { const g = __pn.game(); g.phase = 1; g.pull = g.t - 300; })()"); await still(); await shot('03-plunger-pulled'); await P.ev('__pn.game().phase = 0');
    const at = async (n, x, y, more = '') => { await still(); await lay(P, x, y, `b.lay = 0; g.saveTo = g.t + 4000; ${more.replace(/__pn\.view\.hear[^;]*;/, '')}; __pn.view.draw(g, 1); ${(more.match(/__pn\.view\.hear[^;]*;/) || [''])[0]}`); await shot(n); };
    await at('04-top-lanes', 28, 12); await at('05-bumpers', 29, 26.5, '__pn.view.hear([[5, 0]]);'); await at('06-open-floor', 52, 62); await at('07-at-the-flippers', 37, 86.1); await at('08-flippers-up', 33.5, 84.7, 'g.flip[0].a = g.flip[1].a = 22528;'); await P.ev('__pn.game().flip[0].a = __pn.game().flip[1].a = -30720');
    await at('09-left-ramp', 19, 41, 'b.lay = 1;'); await P.ev('__pn.game().lit = 1'); await at('10-right-loop-lit', 87, 30); await at('11-right-loop-entering', 87, 44); await P.ev('__pn.game().lit = 2'); await at('12-left-loop-lit', 46, 70); await P.ev('__pn.game().lit = 3'); await at('13-rail', 0, 0, 'b.lay = 3; b.side = 1; b.s = 480 * 330000; b.x = 90.5 * 4570 * 15360; b.y = 52 * 11200 * 15360;'); await at('14-right-ramp-lit', 64, 55);
    await at('15-slingshot', 30, 74, 'b.lay = 0; __pn.view.hear([[4, 0]]);'); await at('16-right-outlane', 87.5, 80); await at('17-last-ball', 46, 50, 'g.ball = 3; g.score = 128450; g.kickback = 0; g.saveTo = 0;');
    await go(); await lay(P, 46.5, 92, 'g.ball = 3; g.t = 480 * 134; g.saveTo = 0; b.vy = 900000;'); await P.wait("!document.querySelector('.pn-card.is-end').hidden", 15000); await shot('18-game-over'); await P.tap(...await mid(P, '.pn-lab')); await shot('19-panel'); await P.close();
  } console.log(`the pictures are in ${dir}`);
}

if (speed) {
  const secs = Number(opt('secs', 20)), cpu = Number(opt('cpu', 4)), P = await chrome('?seed=speed', { dpr: 3 });
  // (the aimer's game is played in Node first, only its presses here: a bot that thinks costs more than the whole game, and no player brings one)
  const { playOut, createAimer } = await import('../../js/games/pinball/bot.js'), log = playOut('speed', createAimer('speed')).log;
  await P.p.evaluate(async L => { const { press, plunge } = await import('/js/games/pinball/engine.js'); let i = 0; __pn.start(false); __pn.drive({ act(g) { while (i < L.length && L[i][0] === g.t) { const c = L[i++][1]; if (c === 'P' || c === 'p') plunge(g, c === 'P' ? 1 : 0); else press(g, c.toLowerCase(), c < 'a' ? 1 : 0); } } }); }, log); await P.c.send('Emulation.setCPUThrottlingRate', { rate: cpu }); await sleep(1500);
  const r = await P.p.evaluate(ms => new Promise(done => { const out = []; let last = 0; const t0 = performance.now(), f = t => { if (last) out.push(t - last); last = t; if (performance.now() - t0 < ms) requestAnimationFrame(f); else { window.__late = out.map((v, i) => [i, Math.round(v)]).filter(e => e[1] > 25); const I = __pn.view.renderer.info.render; done({ out, draws: I.calls, tris: I.triangles, steps: __pn.game().t, late: window.__late.slice(0, 12).map(e => e.join(':')).join(' ') }); } }; requestAnimationFrame(f); }), secs * 1000);
  const s = [...r.out].sort((x, y) => x - y), fps = 1000 * s.length / s.reduce((x, y) => x + y, 0), slow = s.filter(x => x > 25).length; console.log(`     ${fps.toFixed(1)} fps over ${secs} s at ${cpu} x slower, the slowest frame ${s[s.length - 1].toFixed(1)} ms, ${slow} of ${s.length} over 25 ms, ${r.draws} draws, ${r.tris} triangles, ${r.steps} steps${r.late ? `, late (picture:ms) ${r.late}` : ''}`); ok(fps >= 59 && slow <= 2, 'the speed: 60 frames a second'); await P.close();
}
ok(!errs.length, `no page error ${errs.slice(0, 3).join(' | ')}`); ok(!calls.length, `no call to a server ${calls.slice(0, 3).join(' | ')}`); await b.close(); if (W) await W.close(); console.log(bad ? `${bad} of ${seen} FAILED` : `all ${seen} ok`); process.exit(bad ? 1 : 0);
