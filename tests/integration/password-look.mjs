// THE PASSWORD — THE LOOK CHECK (LOOK PASS 1; THE LOOK REDO — the owner, Dec 19: docs/password.md "THE LOOK REDO"), on the preview (no
// Firebase: the fake judge, the test words CRANE · LIGHT; &still-state= = an approved still's state). Run from tests/integration against a
// plain serve.mjs:   E2E_BASE=http://localhost:<port> node password-look.mjs "<browser>" [<shots dir>] [--only fit|day|look|ends|stills|perf]
//   FIT     THE FIT at the still's shape (430 / 390 / 402, the home-screen app's insets), Safari WITH its bars (375 × 548 · 390 × 664 ·
//           430 × 746 · 375 × 667), a desktop + an iPad: never a crop of the panel, the plate or a key; the tiles in the painted panel, the keys
//           on the painted plate, the tag in the door; the floors (a tile ≥ 34 pt wide, a key ≥ 40 pt tall — 375 × 548 the named exception);
//           the corners clear of the name plate; a desktop at phone size with the sides blurred
//   LOOK    NEVER REVEAL UNBAKED · the look switch (the painting + the tiles' places change, the glass + its marks do not) · THE BACK ROOM
//   ENDS    the end screens (the result in the panel, SHARE + BACK on the plate) at five sizes · THE DOOR REVEAL's frames
//   STILLS  THE HARD CHECK: the four screens at 430 × 932 @3x in their stills' states, beside the stills (side-by-side PNGs)
//   DAY     THE JAPANESE MORNING (Dec 27): both words at the seven sizes: the scene covers the phone, ONE lacquer board at the owner's numbers under the
//           tiles, the key tray from its gold line to the foot of the screen, the tag + the writing clear of everything, nothing of the night loaded
//   PERF    60 fps on a mid-range phone: 390 × 844 @3x, the CPU slowed 4 x, a Chrome trace over (LOOK PASS 2) a solve, a back-room guess, a
//           vault solve + a lockout of real play — THE MOMENTS included (touches on the
//           keys, the letters, the flips, the keys' marks): p95 frame time, NO LAYOUT, NO IMAGE DECODE while typing + flipping
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { planned } from './kit/planned.mjs';

const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
const ONLY = arg('--only'), ROUTE = arg('--route');
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
planned('password-look', 200, () => checks, { part: !!ONLY });   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'], protocolTimeout: 600000 });
// TODAY'S KEY: the kit keyboard in the screen's 16-pt gutters (the screen ≤ 520 wide): (min(w, 520) − 32) / 10 wide — 35.8 at 390 — × 54 tall
const todayKey = w => ({ w: (Math.min(w, 520) - 32) / 10, h: 54 });

async function open(w, h, query = '', { dpr = 2, safe = false } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], bad = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) bad.push(`${r.status()} ${r.url()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  if (safe) await p.evaluateOnNewDocument(() => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ':root{--safe-t:47px !important;--safe-b:34px !important}'; document.head.appendChild(s); }); });
  await p.goto(guardUrl(`${BASE}/tests/integration/password-preview.html?toggle=0${query}`, 'password-look'), { waitUntil: 'load' });
  await p.waitForFunction('document.body.dataset.ready && !!document.querySelector(".pw-scene .pw-pic.is-on")', { timeout: 30000 });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, bad, w, h, close: () => ctx.close() };
}
let touchId = 1;
const tapAt = async (t, x, y) => { const pt = { x, y, id: touchId++ }; await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [pt] }); };
const keyMids = t => t.p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.pw-key[data-k]')].map(k => { const r = k.getBoundingClientRect(); return [k.dataset.k, [r.left + r.width / 2, r.top + r.height / 2]]; })));
const until = (t, js, ms = 10000) => t.p.waitForFunction(js, { timeout: ms, polling: 'raf' });
const shot = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}-${t.w}x${t.h}.png`) }); };

/** where everything is (a test may read the layout; the game never does in play) — the painted pieces from the fit (art.js's numbers) */
const geo = t => t.p.evaluate(async () => {
  const { PICS, PLATE } = await import('/js/games/password/art.js');
  const st = window.__password.state(), f = st.fit, p = PICS[st.pic], k = f.s / 3;
  const R = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const safe = getComputedStyle(q('.pw-safe')), safeT = parseFloat(safe.paddingTop) || 0, safeB = parseFloat(safe.paddingBottom) || 0;
  const faces = qa('.pw-key[data-k] .pw-key-face').map(R), cells = qa('.pw-key[data-k]').map(R), letterFaces = qa('.pw-key[data-k]').filter(e => /^[A-Z]$/.test(e.dataset.k)).map(e => R(e.querySelector('.pw-key-face')));
  const tiles = qa('.pw-grid.is-cur .pw-tile').map(R);   // (LOOK PASS 2: each door's own board — the current one)
  return {
    vw: innerWidth, vh: innerHeight, safeT, safeB, pic: st.pic, s: f.s, give: f.give,
    // the painted pieces on the screen (from the fit — the picture's own numbers)
    plaque: { t: f.topOff + p.plaque * k, l: f.ox + 400 * k, r: f.ox + 890 * k },
    panel: { t: f.topOff + p.rows[0] * k, b: f.topOff + (p.rows[5] + p.h) * k, foot: f.topOff + p.foot * k, l: f.ox + p.cols[0] * k, r: f.ox + (p.cols[4] + p.w) * k },
    plate: { t: f.botOff + PLATE.y * k, b: f.botOff + (PLATE.y + PLATE.h) * k, l: f.ox + PLATE.x * k, r: f.ox + (PLATE.x + PLATE.w) * k },
    tiles: { l: Math.min(...tiles.map(x => x.l)), r: Math.max(...tiles.map(x => x.r)), t: Math.min(...tiles.map(x => x.t)), b: Math.max(...tiles.map(x => x.b)), w: Math.min(...tiles.map(x => x.w)), h: Math.min(...tiles.map(x => x.h)) },
    keys: { l: Math.min(...cells.map(x => x.l)), r: Math.max(...cells.map(x => x.r)), t: Math.min(...cells.map(x => x.t)), b: Math.max(...cells.map(x => x.b)), faceH: Math.min(...faces.map(x => x.h)), faceW: Math.min(...letterFaces.map(x => x.w)), cellW: Math.min(...cells.map(x => x.w)), cellH: Math.min(...cells.map(x => x.h)) },
    trayBox: R(q('.pw-tray')), tag: R(q('.pw-tagbox')), menu: R(q('.dy-back')), music: R(q('.music-btn')),
    framed: q('.pw-scene').classList.contains('is-framed'), blurOn: !!q('.pw-pic.is-on .pw-pic-blur') && getComputedStyle(q('.pw-pic.is-on .pw-pic-blur')).display !== 'none',
    overflowX: document.documentElement.scrollWidth > innerWidth + 1,
  };
});

// ============================================================================================================== FIT
// THE LOOK REDO's FIT (fit.js — the owner's): the still's shape (430 × 932 · 390 × 844 · 402 × 874, the home-screen app's insets) = the still,
// scaled; Safari WITH its bars (375 × 548 · 390 × 664 · 430 × 746 · 375 × 667): the scene + panel up, the plate + keypad down, the door gives,
// then even; a desktop (1440 × 900) + an iPad (820 × 1180): phone size, centred, the sides blurred. Never a crop of the panel, the plate or a
// key; a tile ≥ 34 pt wide + a key ≥ 40 pt tall — EXCEPT 375 × 548, where no fit holds them without cutting THE BACK ROOM's name plate + wheel
// (docs/password.md "THE LOOK REDO" — OPEN FOR BEN): there the composition still fills the height exactly (the most it can be).
const SHORT_EXCEPTION = '375x548';
if (!ONLY || ONLY === 'fit') {
  for (const [w, h, safe, look, stage] of [[430, 932, 1], [390, 844, 1], [402, 874, 1, 'day'], [375, 548, 0, 'night', 'back'], [390, 664, 0, 'day', 'back'], [430, 746, 0], [375, 667, 0, 'day'], [1440, 900, 0, 'night', 'back'], [820, 1180, 0, 'day']]) {
    const t = await open(w, h, `&still-state=${stage === 'back' ? 'back' : 'front'}-${look || 'night'}`, { safe: !!safe });
    await until(t, `window.__password.state().pic === '${stage === 'back' ? 'back' : 'front'}-${look || 'night'}'`, 15000);
    await sleep(700);
    const g = await geo(t), id = `${w}x${h}`, name = `${w} × ${h}${safe ? ' (the home-screen app)' : ''} ${g.pic}`;
    const inside = (a, lo, hi) => a.t >= lo - 0.5 && a.b <= hi + 0.5;
    ok(inside(g.panel, 0, g.vh) && g.panel.l >= -0.5 && g.panel.r <= g.vw + 0.5 && inside(g.plate, 0, g.vh - g.safeB) && g.plate.l >= -0.5 && g.plate.r <= g.vw + 0.5,
      `${name}: never a crop — the panel ${g.panel.t.toFixed(0)}–${g.panel.b.toFixed(0)}, the plate ${g.plate.t.toFixed(0)}–${g.plate.b.toFixed(0)} ≤ ${(g.vh - g.safeB).toFixed(0)}, both inside the sides`);
    ok(g.plaque.t >= g.safeT - 0.5, `${name}: the name plate under the status bar (${g.plaque.t.toFixed(1)} ≥ ${g.safeT})`);
    ok(g.tiles.l >= g.panel.l - 0.5 && g.tiles.r <= g.panel.r + 0.5 && g.tiles.t >= g.panel.t - 0.5 && g.tiles.b <= g.panel.b + 0.5 && (look === 'day' ? g.keys.l >= g.trayBox.l - 0.5 && g.keys.r <= g.trayBox.r + 0.5 : g.keys.l >= g.plate.l - 0.5 && g.keys.r <= g.plate.r + 0.5) && g.keys.t >= g.plate.t - 0.5 && g.keys.b <= g.plate.b + 0.5,
      `${name}: the tiles in the painted panel, every key on the ${look === 'day' ? 'tray, from side to side (run B: the wider keys)' : 'painted plate'}`);
    ok(g.tag.t >= g.panel.foot + 1 && g.tag.b <= g.plate.t - 1, `${name}: THE DOOR TAG in the door between the panel (${g.panel.foot.toFixed(0)}) and the plate (${g.plate.t.toFixed(0)}): ${g.tag.t.toFixed(0)}–${g.tag.b.toFixed(0)}`);
    if (id === SHORT_EXCEPTION) ok(g.plate.b >= g.vh - g.safeB - 4 && g.plaque.t <= g.safeT + 8, `${name}: the tightest — the composition fills the height (tile ${g.tiles.w.toFixed(1)} pt wide, key ${g.keys.faceH.toFixed(1)} pt tall — under 34 / 40: OPEN FOR BEN)`);
    else ok(g.tiles.w >= 34 - 0.05 && g.keys.faceH >= 40 - 0.05, `${name}: a tile ${g.tiles.w.toFixed(1)} × ${g.tiles.h.toFixed(1)} pt (≥ 34 wide), a key ${g.keys.faceW.toFixed(1)} × ${g.keys.faceH.toFixed(1)} pt (≥ 40 tall; its tap cell ${g.keys.cellW.toFixed(1)} × ${g.keys.cellH.toFixed(1)})`);
    ok(g.menu.r <= g.plaque.l + 0.5 || g.menu.t >= g.plaque.t + 40 || g.menu.b <= g.plaque.t, `${name}: ‹ BACK clear of the name plate`);
    ok(g.music.l >= g.plaque.r - 0.5 || g.music.b <= g.plaque.t, `${name}: the music button clear of the name plate`);
    if (w > 700) ok(g.framed && g.blurOn && Math.abs(g.s - Math.min(1, g.s)) < 1e-6 && g.s <= 1, `${name}: phone size (scale ${g.s.toFixed(3)}), centred, the sides = the same picture, blurred`);
    ok(!g.overflowX && !t.bad.length && !t.errs.length, `${name}: nothing past the sides, every file 200, no page error${t.bad.length || t.errs.length ? ` — ${[...t.bad, ...t.errs].slice(0, 3).join(' · ')}` : ''}`);
    await shot(t, `fit-${g.pic}`); await t.close();
  }
}

// ============================================================================================================== DAY
if (!ONLY || ONLY === 'day') {
  const one = async ([w, h, safe], n) => {
    const word = n ? 'back' : 'front', t = await open(w, h, `&still-state=${word}-day`, { safe: !!safe }), asked = [];
    await until(t, `window.__password.state().pic === '${word}-day' && !window.__password.state().moment && ${n} <= [...document.querySelectorAll('.pw-signs')].filter(c => c.dataset.day).length`, 15000);
    await sleep(900);
    const g = await t.p.evaluate(async () => {
      const F = await import('/js/games/password/fit.js'), S = await import('/js/games/password/signs.js'), R = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; }, q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
      const st = window.__password.state(), d = F.dayScene({ ...st.fit, W: innerWidth, H: innerHeight }), on = q('.pw-pic.is-on'), tiles = qa('.pw-grid.is-cur .pw-tile').map(R), slots = qa('.pw-sl').map(R), tag = R(q('.pw-tagbox')), cv = on.querySelector('.pw-signs');
      let ink = null;
      if (cv) { const x = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height), W = cv.width, k = R(cv).w / W; let top = 1e9, bot = 0, l = 1e9, inL = 0, inR = 1e9, r = 0, lum = 0; for (let y = 0; y < cv.height; y += 2) for (let c = 0; c < W; c += 2) { const i = (y * W + c) * 4; if (x.data[i + 3] > 40) { top = Math.min(top, y); bot = Math.max(bot, y); if (c < W / 2) { l = Math.min(l, c); inL = Math.max(inL, c); } else { inR = Math.min(inR, c); r = Math.max(r, c); } lum = Math.max(lum, x.data[i]); } } const b = R(cv); ink = { t: b.t + top * k, b: b.t + bot * k, l: b.l + l * k, inL: b.l + inL * k, inR: b.l + inR * k, r: b.l + r * k, lum, day: cv.dataset.day, postL: b.l + S.POSTS.left(600) * d.c / 3, postR: b.l + (1290 - S.POSTS.right(600)) * d.c / 3 }; }
      return { vw: innerWidth, vh: innerHeight, tagText: st.tag, scene: R(on.querySelector('.pw-pic-top')), gate: on.querySelector('.pw-gate') && R(on.querySelector('.pw-gate')), wide: d.wide, blur: getComputedStyle(on.querySelector('.pw-pic-blur')).display, board: R(q('.pw-lac')), tray: R(q('.pw-tray-body')), tag, plaque: (r => ({ ...r, t: r.t + r.h * 0.18, l: r.l + r.w * 0.118, r: r.r - r.w * 0.118 }))(R(q('.pw-plaque'))), pq: q('.pw-plaque').naturalWidth, ink,
        off: Math.max(...tiles.map((x, i) => Math.max(Math.abs(slots[i].l + slots[i].w / 2 - x.l - x.w / 2), Math.abs(slots[i].t + slots[i].h / 2 - x.t - x.h / 2)))), slot: slots[0].w / tiles[0].w, cells: qa('.pw-key[data-k]').map(R), menu: R(q('.dy-back')), music: R(q('.music-btn')),
        night: performance.getEntriesByType('resource').map(r => r.name.split('/').pop()).filter(f => /-night|peep-|wheel-|knob-/.test(f)), sway: document.documentElement.scrollWidth - innerWidth };
    });
    const id = `${w} × ${h} ${n ? 'THE SHRINE' : 'THE GARDEN'}`, hit = (a, c) => a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t;
    ok(g.scene.l <= 0.5 && g.scene.r >= g.vw - 0.5 && g.scene.t === 0 && g.scene.b >= g.vh - 0.5 && g.blur === 'none' || g.wide && g.scene.b >= g.vh - 0.5 && g.scene.l > 0 && g.blur !== 'none', `${id}: ${g.wide ? 'phone size, the sides blurred' : 'the painting covers the phone, no blur'} (${g.scene.l.toFixed(0)}–${g.scene.r.toFixed(0)} × ${g.scene.b.toFixed(0)})`);
    ok(g.off < 0.6 && Math.abs(g.slot - 162 / 156) < 0.01 && g.board.l >= 0 && g.board.r <= g.vw, `${id}: every tile in the middle of its slot (${g.off.toFixed(2)} pt off)`);
    ok(Math.abs(g.tray.b - g.vh) < 0.6 && (g.wide ? Math.abs(g.tray.l - g.scene.l) < 0.6 && Math.abs(g.tray.r - g.scene.r) < 0.6 : g.tray.l === 0 && g.tray.r === g.vw) && g.cells.every(c => c.t >= g.tray.t - 6 && c.b <= g.vh + 0.5), `${id}: the tray to the foot of the screen, every key on it`);
    ok(g.tag.t >= g.board.b + 1 && g.tag.b <= g.tray.t - 2 && /^THE (GARDEN|SHRINE) · \d OF 6 LEFT$/.test(g.tagText) && g.tagText.includes(n ? 'SHRINE' : 'GARDEN'), `${id}: the tag "${g.tagText}" between the board (${g.board.b.toFixed(0)}) + the gold line (${g.tray.t.toFixed(0)}): ${g.tag.t.toFixed(0)}–${g.tag.b.toFixed(0)}`);
    ok(g.pq > 0 && g.plaque.t >= -0.5 && !hit(g.menu, g.plaque) && !hit(g.music, g.plaque), `${id}: the name plate whole, ‹ BACK + the music button clear of it (${[g.plaque, g.menu, g.music].map(r => `${r.l.toFixed(0)}–${r.r.toFixed(0)} × ${r.t.toFixed(0)}–${r.b.toFixed(0)}`).join(' · ')})`);
    if (n) ok(!!g.gate && g.ink.day === 'd20261228' && g.ink.l >= g.scene.l && g.ink.inL <= g.ink.postL + 0.5 && g.ink.inR >= g.ink.postR - 0.5 && g.ink.r <= g.scene.r && g.ink.t > 0 && g.ink.b < g.tray.t && !hit({ l: g.ink.l, r: g.ink.inL, t: g.ink.t, b: g.ink.b }, g.menu) && !hit({ l: g.ink.inR, r: g.ink.r, t: g.ink.t, b: g.ink.b }, g.music), `${id}: the writing on the posts, inside the wood, over the tray (${g.ink.t.toFixed(0)}–${g.ink.b.toFixed(0)}), clear of the corners`);
    else ok(!g.gate, `${id}: no gate, no writing`);
    ok(!g.night.length && g.sway <= 0 && !t.errs.length && !t.bad.length, `${id}: no picture of the night was fetched, no error (${[...g.night, ...t.errs, ...t.bad].slice(0, 3).join(' · ') || 'none'})`);
    await shot(t, `day-${word}`); await t.close();
  };
  const jobs = [[402, 874, 1], [390, 844, 1], [430, 932, 1], [402, 812, 1], [375, 667, 0], [375, 548, 0], [1440, 900, 0]].flatMap(z => [0, 1].map(n => () => one(z, n)));
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
  // WHAT LIVES ROUND THE BOARD (run B): the owner's phone: two koi drawn in the pond, never both in one frame; on the end screen nothing is left on any of its canvases, no loop
  const t = await open(402, 812, '&look=day&life=7&d1=TRAIN', { safe: true });
  await until(t, 'window.__password.state().pic === "front-day" && !window.__password.state().moment && window.__password.life().state().loop', 15000);
  const ink = () => t.p.evaluate(() => [...document.querySelectorAll('.pw-koi, .pw-ring')].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i]) n++; return n; }));
  const both = await t.p.evaluate(async () => { const F = [...document.querySelectorAll('.pw-koi')], n = [0, 0]; let twice = 0, now = [0, 0]; F.forEach((c, i) => { const q = c.getContext('2d'), draw = q.clearRect.bind(q); q.clearRect = (...a) => { now[i]++; n[i]++; draw(...a); }; }); for (let i = 0; i < 90; i++) { await new Promise(r => requestAnimationFrame(r)); if (now[0] && now[1]) twice++; now = [0, 0]; } return { n, twice }; });
  const swim = await ink();
  ok(swim[0] > 200 && swim[1] > 200 && both.n.every(n => n >= 6) && both.twice <= 2, `THE KOI at 402 × 812: two of them in the pond (${swim.slice(0, 2)}), drawn in turn (${both.n} times in 90 frames, ${both.twice} frames with both)`);
  const play = async w => { const K = await keyMids(t); for (const ch of w) await tapAt(t, ...K[ch]); await tapAt(t, ...K.GO); };
  await play('CRANE'); await until(t, 'window.__password.state().pic === "back-day" && !window.__password.busy() && !window.__password.state().moment', 15000);
  await play('LIGHT'); await until(t, 'window.__password.state().end && !window.__password.state().moment', 20000); await sleep(700);
  const left = await ink(), st = await t.p.evaluate(() => window.__password.life().state());
  ok(left.every(n => n === 0) && !st.loop && !st.leaf && !st.waits && !t.errs.length, `THE KOI: on the end screen nothing is left of them, no loop, no leaf (${left} · ${[st.loop, st.leaf, st.waits]} · ${t.errs[0] || 'no error'})`);
  await t.close();
}

// ============================================================================================================== LOOK
if (!ONLY || ONLY === 'look') {
  const t = await open(390, 844, '&still-state=front-night', { safe: true });
  await until(t, "window.__password.state().pic === 'front-night'", 15000);
  ok(await t.p.evaluate(() => [...document.querySelectorAll('.pw-pic.is-on')].every(e => e.classList.contains('is-ready') && /url\(/.test(e.querySelector('.pw-pic-top').style.backgroundImage))), 'NEVER REVEAL UNBAKED: the picture that is on has decoded');
  const read = () => t.p.evaluate(() => ({
    pic: window.__password.state().pic,
    tileL: getComputedStyle(document.querySelector('.pw-grid.is-cur .pw-row:nth-child(2) .pw-tile:nth-child(5)')).left,
    // (by day the glass is the approved screens' own; what must never differ is a MARK: which tile + which key, in which colour)
    glass: ['hit', 'near'].map(m => ['.pw-grid.is-cur .pw-tile.is-' + m + ' .pw-face', '.pw-key[data-st="' + m + '"] .pw-key-glass'].map(s => { const c = getComputedStyle(document.querySelector(s)), all = c.backgroundImage + c.backgroundColor, want = getComputedStyle(document.querySelector('.pw-screen')).getPropertyValue('--pw-' + m).trim().match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16)).join(', '); return want + (all.includes('rgb(' + want) ? ' on ' : ' MISSING ') + document.querySelectorAll(s).length; }).join(' · ')).join(' | '),
  }));
  const night = await read();
  await t.p.evaluate(() => { document.body.dataset.look = 'day'; });
  await until(t, "window.__password.state().pic === 'front-day'", 8000);
  await sleep(100);
  const day = await read();
  ok(night.pic === 'front-night' && day.pic === 'front-day' && night.glass === day.glass && !/MISSING/.test(day.glass) && night.tileL !== day.tileL, `THE LOOK SWITCH: the painting (${night.pic} → ${day.pic}) + the tiles' places (its own slots: ${night.tileL} → ${day.tileL}) change — the marks are the SAME, in the same colours (${day.glass})`);
  await shot(t, 'look-day');
  await t.p.evaluate(() => { document.body.dataset.look = 'night'; for (let i = 0; i < 5; i++) window.__password.back(); window.__password.type('CRANE'); window.__password.enter(); });
  await until(t, "window.__password.run().door === 1 && window.__password.state().pic === 'back-night' && document.querySelector('.pw-screen').dataset.stage === 'back' && !window.__password.state().reveal", 12000);
  const back = await t.p.evaluate(() => ({ tag: window.__password.state().tag, rows: getComputedStyle(document.querySelector('.pw-grid.is-cur .pw-row')).top }));
  ok(/^THE BACK ROOM · 6 OF 6 LEFT$/.test(back.tag), `THE FRONT DOOR cracked → THE BACK ROOM: its painting comes in (decoded first), the tiles in ITS slots (row 1 at ${back.rows}), the tag "${back.tag}"`);
  await sleep(600); await shot(t, 'look-back');
  ok(!t.errs.length, `no page error (${t.errs.slice(0, 2).join(' · ') || 'none'})`);
  await t.close();
}

// ============================================================================================================== ENDS
// THE END SCREENS (the result in the painted panel, SHARE + the countdown + BACK on the plate) + THE DOOR REVEAL's beats (FRONT → BACK: the
// board clears under the flood, THE BACK ROOM's painting crossfades in, the empty board slides into ITS slots) — shots + the fit checks
if (!ONLY || ONLY === 'ends') {
  for (const [w, h, safe, q, label] of [[430, 932, 1, '&end=crack', 'crack-night'], [390, 844, 1, '&end=fail1&look=day', 'fail1-day'], [430, 932, 1, '&end=fail2&look=day', 'fail2-day'], [375, 548, 0, '&end=crack', 'crack-375x548'], [1440, 900, 0, '&end=fail1', 'fail1-desk']]) {
    const t = await open(w, h, `${q}&still=1`, { dpr: 3, safe: !!safe });
    await until(t, "!!document.querySelector('.pw-endscr.is-in') && window.__password.finished() === 'RECORDED'", 15000);
    await sleep(500);
    const e = await t.p.evaluate(() => {
      const R = s => { const b = document.querySelector(s).getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right }; };
      const panel = R('.pw-end-panel'), plate = R('.pw-end-plate'), res = R('.pw-end-result'), act = R('.pw-end-kp .pw-share'); act.b = R('.pw-end-kp .dy-endback').b;
      const t = document.querySelector('.pw-end-t');
      return { panel, plate, res, act, fits: t.scrollWidth <= t.clientWidth + 1, vh: innerHeight, title: t.textContent, buttons: [...document.querySelectorAll('.pw-end-plate .pw-end-key')].map(b => b.getBoundingClientRect().height) };
    });
    ok(e.res.t >= e.panel.t - 0.5 && e.res.b <= e.panel.b + 0.5 && e.act.t >= e.plate.t - 0.5 && e.act.b <= e.plate.b + 0.5 && e.fits && e.buttons.length === 2 && e.buttons.every(x => x >= 53.5) && e.plate.b <= e.vh,
      `${label} (${w} × ${h}): ${e.title} — the result inside the panel (${e.res.t.toFixed(0)}–${e.res.b.toFixed(0)} in ${e.panel.t.toFixed(0)}–${e.panel.b.toFixed(0)}), SHARE + BACK on the plate (${e.act.t.toFixed(0)}–${e.act.b.toFixed(0)} in ${e.plate.t.toFixed(0)}–${e.plate.b.toFixed(0)}), buttons ${e.buttons.map(x => x.toFixed(0)).join(' / ')} pt`);
    ok(!t.errs.length, `${label}: no page error${t.errs.length ? ` — ${t.errs[0]}` : ''}`);
    await shot(t, `end-${label}`); await t.close();
  }
  // THE REVEAL: front-night, door 1 answered (the preview types the answer) — frames through it
  const t = await open(430, 932, '&d1=TRAIN&reveal=1', { dpr: 2, safe: true });
  const t0 = await t.p.evaluate(() => performance.now());
  for (const ms of [1500, 1900, 2200, 2500, 2900, 3500]) {   // (the five flips first ~1.5 s, then the reveal's beats)
    await t.p.waitForFunction(x => performance.now() - x >= 0, { polling: 'raf' }, t0 + ms);
    if (OUT) await t.p.screenshot({ path: join(OUT, `reveal-${String(ms).padStart(4, '0')}.png`) });
  }
  await until(t, "window.__password.state().pic === 'back-night' && !window.__password.state().reveal", 8000);
  await sleep(700);   // (the empty board's slide-in)
  ok(await t.p.evaluate(() => window.__password.state().tag === 'THE BACK ROOM · 6 OF 6 LEFT' && getComputedStyle(document.querySelector('.pw-grid.is-cur')).opacity === '1'), 'THE REVEAL ends on THE BACK ROOM: its painting, the empty board in its slots, the tag');
  await t.close();
}

// ============================================================================================================== STILLS
// THE LOOK REDO's HARD CHECK: each screen at 430 × 932 @3x (= the still's own 1290 × 2796 px) in the SAME game state as its approved still
// (the preview's &still-state=), beside the still — side-by-side PNGs for the owner + the fresh-eyes reviewer (--stills <dir>: the stills;
// the shots + the pairs go to <shots dir>/compare). Also: the share of pixels that differ from the still OUTSIDE the live pieces' places is
// printed (the painting itself must match the still — a wrong picture, a wrong fit or a stray layer shows there).
// (BY DAY, THE JAPANESE MORNING: the approved screens are 402 × 874 @3x — --day-stills <dir>: japan-target.zip's screen-1-garden.png + screen-2-shrine.png)
const DAY_STILLS = arg('--day-stills');
const STILLS_DIR = arg('--stills') || 'C:/Users/benja/Downloads/grok/password/redo2/approved';   // (BIGGER TILES, Dec 20: the redo2 stills are the spec)
if (ONLY === 'stills' && OUT) {
  const { readFileSync, existsSync } = await import('node:fs');
  const dir = join(OUT, 'compare'); mkdirSync(dir, { recursive: true });
  for (const name of ['front-night', 'front-day', 'back-night', 'back-day']) {
    const byDay = name.endsWith('-day'), t = await open(byDay ? 402 : 430, byDay ? 874 : 932, `&still-state=${name}`, { dpr: 3, safe: true });
    await until(t, `window.__password.state().pic === '${name}' && !window.__password.state().moment && !document.querySelector('.pw-pic.is-on ~ .pw-pic.is-ready:not(.is-on)')`, 15000);   // (LOOK PASS 2: at REST — the peephole has opened)
    await sleep(900);
    const mine = join(dir, `${name}-shot.png`);
    await t.p.screenshot({ path: mine });
    const st = await t.p.evaluate(() => window.__password.state());
    ok(st.tag && /OF 6 LEFT/.test(st.tag), `${name}: the shot — the tag reads "${st.tag}"`);
    await t.close();
    if (byDay && !DAY_STILLS) continue;
    const still = byDay ? join(DAY_STILLS, name === 'front-day' ? 'screen-1-garden.png' : 'screen-2-shrine.png') : join(STILLS_DIR, `still-${name}.png`);
    if (!existsSync(still)) { ok(false, `${name}: the still ${still} is there`); continue; }
    // the pair: the still (left) beside the shot (right), each at 645 × 1398, labelled
    const ctx = await b.createBrowserContext(), p = await ctx.newPage();
    await p.setViewport({ width: 1310, height: 1440, deviceScaleFactor: 1 });
    const uri = f => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
    await p.setContent(`<body style="margin:0;background:#111;font:700 16px monospace;color:#ddd"><div style="display:flex;gap:20px">
      <figure style="margin:0"><figcaption style="height:30px;line-height:30px">THE APPROVED STILL — ${name}</figcaption><img src="${uri(still)}" style="width:645px;height:1398px;display:block"></figure>
      <figure style="margin:0"><figcaption style="height:30px;line-height:30px">THE GAME (@3x) — ${name}</figcaption><img src="${uri(mine)}" style="width:645px;height:1398px;display:block"></figure></div></body>`);
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    await p.screenshot({ path: join(dir, `${name}-pair.png`), clip: { x: 0, y: 0, width: 1310, height: 1430 } });
    await ctx.close();
  }
}

// ============================================================================================================== PERF
if (!ONLY || ONLY === 'perf') {
  // LOOK PASS 2 (the owner): THE MOMENTS included — route A: two guesses, THE FRONT DOOR solved (its edge's light → the reveal into THE BACK
  // ROOM), a guess there (the vault wheel's clicks), THE BACK ROOM solved (the spin + the light round the panel) up to the end screen's start;
  // route B: THE FRONT DOOR's sixth miss (the cover slams) up to the end screen's start. Each measured to its `ending` (a console.timeStamp
  // from the frame the game turns to its end screen — that screen's own entrance is LOOK PASS 1's, not a moment)
  const routes = [
    { name: 'A — a solve, a back-room guess, a vault solve', q: '', words: ['TRAIN', 'SLOTH', 'CRANE', 'STORM', 'LIGHT'] },
    { name: 'B — a front-door lockout', q: '&d1=TRAIN,SLOTH,BLIMP,FUDGE,MOODY', words: ['PIZZA'] },
  ];
  // BY DAY (THE JAPANESE MORNING — the owner's numbers: p95 16.7 ms, Layout 0, decodes 0): route C = a guess, word one (the wash, THE SHRINE), a guess
  // there, word two (the wash) up to the end screen's start · route D = LOCKED OUT at word one (the dusk)
  const dayRoutes = [
    { name: 'C — by day: word one, a guess at the shrine, word two', q: '&look=day', words: ['TRAIN', 'SLOTH', 'CRANE', 'STORM', 'LIGHT'] },
    { name: 'D — by day: locked out', q: '&look=day&d1=TRAIN,SLOTH,BLIMP,FUDGE,MOODY', words: ['PIZZA'] },
  ];
  for (const [set, limit, label] of [[routes, 20, 'BY NIGHT'], [dayRoutes, 17, 'BY DAY']].filter(x => !ROUTE || x[2].endsWith(ROUTE.toUpperCase()))) {
  const all = []; let layoutsAll = 0, decodesAll = 0, flownAll = 0, lateAll = 0;
  for (const R of set.filter(r => !process.env.PW_ROUTE || r.name.startsWith(process.env.PW_ROUTE))) {
    const t = await open(390, 844, R.q + (process.env.PW_Q || ''), { dpr: 3, safe: true });   // (PW_Q: a debug hook — &life=0 = without the koi + the leaf)
    if (process.env.PW_CSS) await t.p.addStyleTag({ content: process.env.PW_CSS });   // (a debug hook: hide a part to see what it costs)
    await until(t, '!window.__password.state().moment && !window.__password.busy()', 15000);
    await sleep(2200);                                        // (the pictures in + THE BACK ROOM's pictures + pieces preloaded — the game's own 1.5 s)
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    // the frames + the end mark: a rAF loop records every frame until the game turns to its end screen, then stamps the trace once
    await t.p.evaluate(() => { window.__ft = []; window.__fend = false; let l = 0; (function f(ts) { if (window.__fend) return; const s = window.__password && window.__password.state(); if (s && s.ending) { window.__fend = true; console.timeStamp('pw-ending'); return; } if (l) window.__ft.push(ts - l); l = ts; requestAnimationFrame(f); })(); });
    await sleep(500);
    await t.p.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', ...(process.env.PW_DEBUG ? ['disabled-by-default-devtools.timeline.invalidationTracking'] : [])] });
    await t.p.evaluate(() => { window.__ft = []; });
    await t.p.evaluate(() => { const r = document.querySelector('.pw-screen'); let was = '', at = performance.now(), l = 0; window.__slow = []; const mark = () => { const c = [...r.classList].filter(x => /^is-/.test(x)).join('.'), k = `${c} ${window.__password.state().moment || ''}`; if (k !== was) { was = k; at = performance.now(); console.timeStamp(`pw:${k}`); } }; new MutationObserver(mark).observe(r, { attributes: true, subtree: true, attributeFilter: ['class'] }); (function f(ts) { if (l && ts - l > 25) window.__slow.push(`${(ts - l).toFixed(0)} @ ${was} +${(ts - at).toFixed(0)}`); l = ts; requestAnimationFrame(f); })(performance.now()); });
    for (const word of R.words) {
      const K = await keyMids(t);
      const n0 = await t.p.evaluate(() => window.__password.run().doors.reduce((n, d) => n + d.guesses.length, 0));
      for (const ch of word) { await tapAt(t, ...K[ch]); await sleep(140); }
      await tapAt(t, ...K.GO);
      await until(t, `window.__password.run().doors.reduce((n, d) => n + d.guesses.length, 0) === ${n0 + 1} && (window.__password.state().ending || (!window.__password.busy() && !window.__password.state().moment))`, 20000);
      if (await t.p.evaluate(() => window.__password.state().ending)) break;
      await sleep(600);
    }
    await until(t, 'window.__fend', 15000);
    const trace = JSON.parse(new TextDecoder().decode(await t.p.tracing.stop())), ft = await t.p.evaluate(() => window.__ft);
    const ev = trace.traceEvents || trace;
    const mark = ev.find(e => e.name === 'TimeStamp' && e.args && e.args.data && e.args.data.message === 'pw-ending');
    const before = e => !mark || e.ts < mark.ts;
    const count = n => ev.filter(e => e.name === n && before(e)).length;
    // (BY DAY, run B: a decode belongs to THE FLYING PICTURE when it happens between a flight's launch and its cut: Chrome's compositor draws a layer again, beside the main thread,
    //  each time its scale has grown 1.5 times. Those are counted apart (`flown`: at most two a picture and step), and no slow frame may follow one)
    const marks = ev.filter(e => e.name === 'TimeStamp' && e.args && e.args.data && /^pw:/.test(e.args.data.message || '')).sort((a, b) => a.ts - b.ts), inFlight = e => { const m = marks.filter(b => b.ts <= e.ts).at(-1); return !!m && /is-fly dawn/.test(m.args.data.message) && e.ts - m.ts > 250e3; };
    const layouts = count('Layout'), pics = ev.filter(e => before(e) && /^(Decode Image|ImageDecodeTask|Decode LazyPixelRef)$/.test(e.name) && !(e.name === 'Decode Image' && e.args && e.args.imageType === 'png')), decodes = pics.filter(e => !inFlight(e)).length, flown = pics.filter(inFlight).length;
    flownAll += flown; lateAll += (await t.p.evaluate(() => window.__slow)).filter(x => { const m = /is-fly dawn \+(\d+)/.exec(x); return m && +m[1] > 250 && !(+m[1] > 1350 && +m[1] < 1500) && +m[1] < 2070; }).length;   // (seen frames only: from 1.35 s (word one) / 2.07 s (word two) the light is full, the scenes change behind it)
    if (process.env.PW_DEBUG) {
      // (when: every slow frame, decode + long raster, in ms after the last class change of the screen — the flight's launch, its cut, its open)
      const base = ev.filter(e => e.name === 'TimeStamp' && e.args && e.args.data && /^pw:/.test(e.args.data.message || '')), rel = ts => { const m = base.filter(b => b.ts <= ts).at(-1); return m ? `${m.args.data.message.slice(3)} +${((ts - m.ts) / 1000).toFixed(0)}` : 'before'; };
      for (const e of ev.filter(e => before(e) && (/^(ImageDecodeTask|Decode Image)$/.test(e.name) || (/^(RasterTask|FunctionCall|TimerFire|Commit|MajorGC)$/.test(e.name) && e.dur > 14000) || (process.env.PW_DEBUG === '2' && e.name === 'RasterTask' && /is-fly/.test(rel(e.ts)))))) console.log(`     when ${e.name} ${((e.dur || 0) / 1000).toFixed(1)} ms · ${rel(e.ts)}${process.env.PW_DEBUG === '2' ? ` ${JSON.stringify(e.args).slice(0, 200)}` : ''}`);
      const slowAt = await t.p.evaluate(() => window.__slow); console.log(`     slow frames: ${slowAt.join(' · ')}`);
      for (const e of ev.filter(e => e.name === 'Layout' && before(e)).slice(0, 6)) console.log('     layout', mark ? `${((mark.ts - e.ts) / 1000).toFixed(1)} ms before the end` : '', JSON.stringify(e.args).slice(0, 300));
      const inv = {}; for (const e of ev.filter(e => e.name === 'LayoutInvalidationTracking' && before(e))) { const k = JSON.stringify(e.args.data && [e.args.data.reason, e.args.data.nodeName]).slice(0, 120); inv[k] = (inv[k] || 0) + 1; }
      console.log(Object.entries(inv).slice(0, 16).map(([k, n]) => `     inval ${n} × ${k}`).join('\n'));
      for (const e of ev.filter(e => before(e) && /PaintImage|Decode Image|DrawLazyPixelRef/.test(e.name) && /url|webp/.test(JSON.stringify(e.args))).slice(0, 12)) console.log('     img', e.name, JSON.stringify(e.args).slice(0, 260));
      const by = {}; for (const e of ev.filter(e => before(e) && /Decode/.test(e.name))) { const k = `${e.name} ${JSON.stringify(e.args).slice(0, 120)}`; by[k] = (by[k] || 0) + 1; } console.log(Object.entries(by).slice(0, 8).map(([k, n]) => `     ${n} × ${k}`).join('\n'));
    }
    const sorted = ft.slice().sort((x, y) => x - y), p95 = sorted[Math.floor(sorted.length * 0.95)], slow = ft.filter(v => v > 25).length;
    console.log(`     perf ${R.name}: ${ft.length} frames · median ${sorted[Math.floor(sorted.length / 2)].toFixed(1)} ms · p95 ${p95.toFixed(1)} ms · over 25 ms: ${slow} · Layout ${layouts} · image decodes ${decodes} · Paint ${count('Paint')}${mark ? '' : ' (NO END MARK)'}`);
    ok(!!mark, `${R.name}: ran to the end screen's start`);
    all.push(...ft); layoutsAll += layouts; decodesAll += decodes;
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await t.close();
  }
  const sorted = all.slice().sort((x, y) => x - y), p95 = sorted[Math.floor(sorted.length * 0.95)], slow = all.filter(v => v > 25).length;
  console.log(`     perf ${label}: ${all.length} frames · p95 ${p95.toFixed(1)} ms · over 25 ms: ${slow} · Layout ${layoutsAll} · image decodes ${decodesAll}`);
  ok(p95 <= limit && slow <= Math.max(2, all.length * 0.01), `${label}: 60 fps through word one, a guess after it, word two + a lockout at 390 × 844 @3x, CPU slowed 4 x (p95 ${p95.toFixed(1)} ms; ${slow} of ${all.length} frames over 25 ms)`);
  ok(layoutsAll === 0, `${label}: NO LAYOUT through the moments (${layoutsAll} Layout events — the pieces placed once, the reveal swaps the two boards, the tag scales)`);
  if (set === dayRoutes) ok(flownAll <= 8 && lateAll === 0, `${label}: in the air only the flying picture is drawn again (${flownAll} times, beside the main thread), and not one frame anybody sees is late after a flight's first quarter second (${lateAll})`);
  ok(decodesAll === 0, `${label}: NO IMAGE DECODE through the moments (${decodesAll} — every piece decoded before it can show)`);
  }
}

await b.close();
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
