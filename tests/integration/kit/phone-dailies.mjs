// THE DAILIES ON A PHONE — THE KIT (PHONE BEHAVIOUR — BUG HUNT, Dec 23): the page's visibility + wake lock in the test's hands, and how each
// proof-game daily is played by its own hook — shared by e2e-phone-dailies.mjs + e2e-phone-update.mjs. Never shipped; local only.
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** the page's own code runs behind these: visibility the test sets, a wake lock the test can read */
export const INIT = () => {
  let hid = false;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hid ? 'hidden' : 'visible') });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid });
  const W = window.__wl = { asks: 0, held: 0 };
  const lock = () => { const t = new EventTarget(); let on = true; W.held++; t.release = async () => { if (!on) return; on = false; W.held--; t.dispatchEvent(new Event('release')); }; W.cur = t; return t; };
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { W.asks++; if (hid) throw new Error('NotAllowedError'); return lock(); } } });
  window.__vis = h => { hid = h; if (h && W.cur) W.cur.release(); document.dispatchEvent(new Event('visibilitychange')); };
  try { localStorage.setItem('sw:dvisits', '9'); localStorage.setItem('gl:visits', '9'); localStorage.setItem('ns:wn:freefall', 'magma-b'); localStorage.setItem('na:settings', JSON.stringify({ muted: true })); } catch { /* fine */ }
};
/** the page's REAL visibility (a real navigation hides + leaves the page itself), the same phone otherwise */
export const INIT_REAL = () => { try { localStorage.setItem('sw:dvisits', '9'); localStorage.setItem('gl:visits', '9'); localStorage.setItem('ns:wn:freefall', 'magma-b'); localStorage.setItem('na:settings', JSON.stringify({ muted: true })); } catch { /* fine */ } };
export const tapOn = (P, sel) => P.ev(q => { const e = document.querySelector(q), r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: 'touch', button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height * 0.55 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.click(); }, sel);

/** HIGH RISE's own bot, by its stage's hook: a drop on every perfect moment until window.__hbot is false */
// (a tap counts at its own touch time — stage.js FAIR TAPS — so the bot says WHEN it touched: a page at 5 fps plays as well as one at 60.
//  The game takes a touch time up to 1 s old: a page whose frames last longer than ~0.5 s handed the bot's over later than that, and the slab was missed — the cloud's fifth run, `SLOW_FRAME=700`
//  here. On such a page the bot HOLDS the thread until the perfect moment and touches then: no frame can come between.
//  `pre` = it is in BEFORE the start: handed over after it, a slow page's first slab had dropped by itself)
export const towerBot = ([stage, play]) => { const had = window.__hbotOn === stage; window.__hbotOn = stage; window.__hbot = true; if (had) return; const F = window.__frames = []; let l = performance.now(); const fr = () => { const n = performance.now(); F.push(n - l); l = n; requestAnimationFrame(fr); }; requestAnimationFrame(fr); const tap = at => { const e = document.querySelector(play), v = new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 }); Object.defineProperty(v, 'timeStamp', { value: Math.min(at, performance.now()) }); if (e) e.dispatchEvent(v); }; let busy = false, was = null, tick = performance.now(), slow = tick + 5000; setInterval(() => { const n = performance.now(); if (n - tick > 200) slow = n + 5000; tick = n; if (!window.__hbot || busy || (stage === '__hiDaily' && (!window.__hiDailyRun || window.__hiDailyRun.state() !== 'live'))) return; const m = window[stage].msToPerfect(); if (m == null || m === was) return; was = m; if (m > 1500) return; const at = performance.now() + m; if (performance.now() < slow) { while (performance.now() < at); tap(at); tick = performance.now(); return; } busy = true; setTimeout(() => { tap(at); setTimeout(() => { busy = false; }, 220); }, Math.max(0, m)); }, 4); };

// HOW EACH ONE IS PLAYED: ready (its first screen) · start · live (well into the run) · kill (the run ends by itself soon) · over · card + its number · stored
/** how slow this machine drew a HIGH RISE run: its middle + longest frame (a red run on a slow machine says so itself) */
export const framesOf = P => P.ev("(() => { const f = (window.__frames || []).slice().sort((a, b) => a - b); return f.length ? `${f.length} frames, the middle one ${Math.round(f[f.length >> 1])} ms, the longest ${Math.round(f[f.length - 1])} ms` : 'no frames'; })()").catch(() => 'no page');
export const D = {
  jaywalk: { q: '', ready: 'window.__jwGame && window.__jwGame.state().waiting', start: P => P.p.touchscreen.tap(195, 470), live: "window.__jwGame.state().mode === 'run' && window.__jwGame.state().t > 240 && !window.__jwGame.state().over",
    // (THE STEADY planner, as the solo runs below: the emulators make a NEW daily secret at every start, so the day's course is a random one — the greedy bot walked under a
    //  car at tick 203 on the course of cloud run 51520831727, twice: tests/jaywalk-jt2.test.mjs holds that course)
    after: P => P.ev('window.__jwGame.bot(true, { steady: true })'), kill: P => P.ev('window.__jwGame.bot(false)'), over: 'window.__jwGame.state().over', card: '.dy-run .dy-jw-end', num: 'lanes', node: "''" },
  highrise: { q: '', ready: "window.__hiDaily && document.querySelector('.dy-run .hi-play')", start: P => tapOn(P, '.dy-run .hi-play'), live: "window.__hiDailyRun.state() === 'live' && window.__hiDaily.state().floor >= 5", bot: true,
    pre: P => P.ev(towerBot, ['__hiDaily', '.dy-run .hi-play']), after: P => P.ev(towerBot, ['__hiDaily', '.dy-run .hi-play']),
    kill: P => P.ev('window.__hbot = false'), over: 'window.__hiDaily.state().over', card: '.dy-run .dy-hr-end', num: 'floors', st: 'window.__hiDailyRun.state()', leg: 'window.__hiDailyRun.leg()', at: 'window.__hiDaily.state().floor', holds: L => L.left },
  freefall: { q: '', ready: "window.__ffDaily && document.querySelector('.dy-run .ff-stage')", start: P => tapOn(P, '.dy-run .ff-stage'), live: "window.__ffDailyRun.state() === 'live' && window.__ffDaily.state().floor >= 5",
    after: P => P.ev("window.__ffDaily.auto = 'play'"), kill: P => P.ev("window.__ffDaily.auto = 'red'"), over: 'window.__ffDaily.state().over', card: '.dy-run .dy-ff-end', num: 'floors', st: 'window.__ffDailyRun.state()', leg: 'window.__ffDailyRun.leg()', at: 'window.__ffDaily.state().floor', holds: L => L.holds },
  sideways: { q: '&swbot=decent', ready: "window.__swDailyStage && window.__swDailyRun && document.querySelector('.dy-run .sw-game canvas')", start: P => P.ev("window.__swDailyStage.state() === 'ready' && window.__swDailyStage.start()"), live: "window.__swDailyRun.state() === 'live' && window.__swDailyStage.state() === 'run' && window.__swDailyStage.run().car.t > 420",
    after: async () => {}, kill: P => P.ev("window.__swDailyStage.driver(null)"), over: "!!window.__swDailyStage.result() || window.__swDailyStage.state() === 'over'", card: '.dy-run .dy-sw-end', num: 'corners', st: 'window.__swDailyRun.state()', leg: 'window.__swDailyRun.leg()', at: 'window.__swDailyStage.run().car.t', score: 'window.__swDailyStage.run().car.corners', holds: L => L.pl },
};
export const open = (P, g) => P.ev(id => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id } })), g);
/** open the daily + play until it is well into its run (`d.live`) */
export async function play(P, g) {
  const d = D[g];
  await open(P, g);
  if (!await P.waitFor(`!!(${d.ready})`, 90_000)) throw new Error(`${g}: its first screen never came`);
  await sleep(600); if (d.pre) await d.pre(P);
  for (let i = 0; i < 6; i++) { await d.start(P).catch(() => {}); if (await P.waitFor(`(() => { const e = document.querySelector('.dy-run'); return !!e && !(${d.ready.includes('waiting') ? d.ready : 'false'}); })() && ${d.st ? `${d.st} !== 'idle'` : 'true'}`, 4000)) break; }
  await d.after(P);
  const live = await P.waitFor(d.live, 120_000), fr = g === 'highrise' ? await framesOf(P) : ''; if (fr) console.log(`   ${P.name || ''} HIGH RISE: ${fr}`);
  if (!live) throw new Error(`${g}: never well into the run (${await P.ev(d.st || "JSON.stringify(window.__jwGame && window.__jwGame.state()).slice(0, 300)").catch(e => e.message)})`);
}
export const cardOf = (P, g) => P.ev(([q, n]) => { const c = document.querySelector(q); return c ? { v: c.dataset[n] == null ? null : Number(c.dataset[n]), text: c.innerText.replace(/\s+/g, ' ').trim(), btns: [...c.querySelectorAll('button')].filter(b => b.offsetHeight > 0).map(b => b.innerText.trim()) } : null; }, [D[g].card, D[g].num]).catch(() => null);

// how a solo run is started + played by its game's own hook, and left to end by itself
/** a JAYWALK solo run whose story needs it ON THE SERVER: a machine so slow that the game's own wait (4 s then, 9 s now) ran out before its GO was sent (the cloud's, twice) plays a run that is not
 *  counted — it says so (NOGO's check) — and PLAY AGAIN deals one that is */
export async function onServer(P) {
  const st = q => P.ev(`(() => { const s = window.__jwGame.state(); return ${q}; })()`), btn = "[...document.querySelectorAll('.jw-local button')].find(b => /PLAY AGAIN/.test(b.innerText))";
  for (let i = 0; i < 4 && !await st('s.proven'); i++) {
    const m = await st('s.matchId'); console.log(`   ${P.name || ''} JAYWALK: its GO never left (a slow machine) — PLAY AGAIN`);
    if (!await P.waitFor(`!!(${btn})`, 60_000)) throw new Error('an uncounted run never came to its end'); await P.ev(`${btn}.click(), 0`);
    if (!await P.waitFor(`window.__jwGame.state().matchId !== '${m}' && window.__jwGame.state().mode === 'run'`, 20_000)) throw new Error('PLAY AGAIN dealt no new run');
  }
  if (!await st('s.proven')) throw new Error('no run of four got its GO to the server');
}
export const SOLO = {
  prism: { up: 'window.__prism', start: async () => {}, on: 'true', live: '/SCORE RUSH · [1-9]/.test(document.body.innerText)', play: P => P.ev('window.__prism.bot({ skill: 0.4, every: 200 })'), kill: P => P.ev('window.__prism.stopBot()') },
  jaywalk: { up: 'window.__jwGame', start: P => P.p.touchscreen.tap(195, 470), on: "window.__jwGame.state().mode === 'run'", play: P => P.ev('window.__jwGame.bot(true, { steady: true })'), kill: P => P.ev('window.__jwGame.bot(false)') },
  highrise: { up: "window.__hiStage && document.querySelector('.hi-play')", start: P => tapOn(P, '.hi-play'), on: 'window.__hiGame.state().go > 0 || window.__hiStage.state().started', live: 'window.__hiStage.state().floor >= 2', pre: P => P.ev(towerBot, ['__hiStage', '.hi-play']), play: P => P.ev(towerBot, ['__hiStage', '.hi-play']), kill: P => P.ev('window.__hbot = false') },
  sideways: { up: 'window.__swGame', start: async () => {}, on: 'true', play: async () => {}, kill: P => P.ev('window.__swGame.stage.driver(null)') },
  freefall: { up: "window.__ffStage && document.querySelector('.ff-stage')", start: P => tapOn(P, '.ff-stage'), on: 'window.__ffGame.state().go > 0', play: P => P.ev("window.__ffStage.auto = 'play'"), kill: P => P.ev("window.__ffStage.auto = 'red'") },
};
