// SIDEWAYS — THE WEATHER ZONES on a real page (Dec 17 — docs/sideways.md "THE WEATHER ZONES"; THE DISTRICTS' harness, Dec 16, redone; the
// lab's switch `?district=` + a ghost that drives):
//   node tests/integration/sideways-weather.mjs "<chromium>" [<shots folder>] [--only=play,out,look,fair,moment,tunnel,sound,lights,shots,speed,change] [--sizes=390x844,430x932] [--secs=14]
//   play     GROUP 0 — the TEST PAGE hands its switches on: /sideways-play?district=tunnel starts in THE TUNNEL CITY (+ the old words)
//   out      GROUP 4 — the lab's OUT card's stat line inside the card at 360 · 390 · 430
//   look     every zone, day + night: its sky on the GPU before the first drive, its weights, ITS OWN weather and no other's, no page
//            error; the asphalt beside the car reads alike in every zone
//   fair     THE FAIRNESS RULE off the picture: the fog's mist over the road band never passes a third + is exactly 0 on every car;
//            the snow over the lane ahead is thin (its flakes' share of the strip against the rest of the screen)
//   moment   a GEAR UP that enters a zone: the name shows, the whole atmosphere crossfades, no long frame
//   tunnel   THE TUNNEL CITY: the portal — THE WEATHER STOPS DEAD at it —, the walls + rings (a ring twice as often by day), a window to
//            the city, nothing strobes (the strips' breath is slow + smooth)
//   sound    THE STORM's rain + thunder (the late sounds — never fetched in CLEAR), THE TUNNEL ECHO's send
//   lights   THE SOFT LIGHTS: every lamp quad fades to nothing at its edges (the picture's own pixels round a chasing cop + a traffic car)
//   shots    every zone — its first frame, its bridge moment, mid-zone, a TIGHT TURN — night + day at 390 + 430 (LOOK at them)
//   speed    (`--seed=` the road — v13: a seed whose smart traffic lands inside the measure) the fps matrix: every zone × both looks × every tier × 1× + 4× CPU, NUCLEAR + a chase pinned on
// The page is the LAB (never the live site: kit/live-guard.mjs). Needs `node scripts/serve.mjs` (E2E_BASE, default :5173).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DISTRICTS as ZONE_TABLE } from '../../js/games/sideways/districts.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const arg = (n, d) => { const a = argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const ONLY = arg('only', '').split(',').filter(Boolean), SECS = Number(arg('secs', 14));
const SIZES = arg('sizes', '390x844,430x932').split(',').map(s => s.split('x').map(Number));
const want = n => !ONLY.length || ONLY.includes(n);
if (OUT) mkdirSync(OUT, { recursive: true });
// (the fps matrix is a TIMING run: it takes the machine's one-run lock — kit/run-lock.mjs — and measures on a quiet machine)
const launch = () => puppeteer.launch({ timing: ONLY.includes('speed') || ONLY.includes('change'), executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
let b = await launch();
// (THE BEELINK's HEADLESS CHROMIUM STALLS ONCE ≈ 2 MIN INTO ITS LIFE, whatever the page does — one frame of 250 – 700 ms (sideways-lab.mjs's
//  stutters names it; the districts' first matrix met it in its tenth cell, 120 s in: one 667 ms frame, p99 17.1 ms). A timing section
//  therefore measures in browsers that never reach that age: a fresh one every few cells — the number is the page's, never the browser's.)
const fresh = async () => { await b.close(); b = await launch(); };
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 40000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(40); } return false; };
const READY = "!!window.__sw && !!window.__sw.view && window.__sw.state() !== 'load' && window.__sw.view.meter.calls > 0";
const DISTRICTS = ['clear', 'fog', 'snow', 'storm', 'tunnel'], FROM = Object.fromEntries(ZONE_TABLE.map(z => [z.id, z.from]));   // (THE ONE TABLE — never a stage number of its own here)
/** a zone's last stage, its densest road (the tunnel: stage 26, the traffic's floor) */
const LAST = { clear: FROM.fog - 1, fog: FROM.snow - 1, snow: FROM.storm - 1, storm: FROM.tunnel - 1, tunnel: 25 };
const ZONES = arg('zones', '').split(',').filter(Boolean), LOOKS = arg('looks', 'night,day').split(',').filter(Boolean);
/** a TIGHT TURN is on screen: chevron signs stand along the road just ahead of the car (the course's own `pt`) */
const TURN = '(() => { const s = window.__sw, C = s.R.course, k = s.R.car.idx; let n = 0; for (let i = -10; i < 70; i++) if (C.pt[(k + i) & 4095]) n++; return n >= 3; })()';

async function open(q, { w = 390, h = 844, dpr = 2, throttle = 1, page = 'sideways-lab' } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], logs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/${page}?${q}`, page), { waitUntil: 'load' });
  const cdp = await p.createCDPSession();
  if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  return { p, ctx, cdp, errs, logs, close: () => ctx.close() };
}
const tap = async t => { await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 600, id: 1 }] }); await sleep(60); await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
const noErrors = (t, name) => ok(!t.errs.length && !t.logs.some(l => /^error/.test(l) && !/favicon/.test(l)), `${name}: no page error (${[...t.errs, ...t.logs.filter(l => /^error/.test(l))].slice(0, 2).join(' | ') || 'clean'})`);
const snap = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };
const info = p => p.evaluate(() => { const s = window.__sw, v = s.view; return { state: s.state(), stage: s.D[9], fade: s.D[10], idx: s.D[4], d: v.districtInfo(), i: v.info(), corners: s.R.car.corners, k: s.R.car.stage, t: s.R.car.t }; });
const qOf = (dist, look, more = '') => `seed=7&look=${look}&bot=ace${dist === 'clear' ? '' : `&district=${dist}`}${more ? `&${more}` : ''}`;
/** the picture's own pixels: the mean colour of a w × h box of CSS px round (x, y) → [r, g, b] (a screenshot's clip — what the player sees) */
async function pixels(t, x, y, w, h) {
  const png = await t.p.screenshot({ clip: { x, y, width: w, height: h }, encoding: 'base64' });
  return t.p.evaluate(async b64 => { const im = new Image(); im.src = `data:image/png;base64,${b64}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let r = 0, gg = 0, bb = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; } const n = d.length / 4; return [r / n, gg / n, bb / n]; }, png);
}

if (want('play')) {
  // GROUP 0 — THE TEST PAGE's SWITCHES (play-keys.js): /sideways-play hands `district` (+ `from`, `rain`, `thunder` …) on to the stage —
  // /sideways-play?district=tunnel STARTS IN THE TUNNEL CITY (until Dec 17 the page dropped the key: every such link was a plain run)
  const PREADY = "!!window.__swPlay && !!window.__swPlay.view && window.__swPlay.state() !== 'load' && window.__swPlay.view.meter.calls > 0";
  const pinfo = p => p.evaluate(() => { const s = window.__swPlay, v = s.view; return { state: s.state(), stage: s.D[9], from: s.R.course.T.from, d: v.districtInfo() }; });
  for (const [q, from, zone, name] of [['district=tunnel&look=night&seed=7', FROM.tunnel, 4, 'THE TUNNEL CITY'], ['district=tunnel&look=day&seed=7', FROM.tunnel, 4, 'THE TUNNEL CITY (day)'], ['district=storm&seed=7&rain=b&thunder=b', FROM.storm, 3, 'THE STORM (the backup takes)'],
    ['district=fog&seed=7', FROM.fog, 1, 'NEON FOG'], ['district=snow&seed=7', FROM.snow, 2, 'SNOW'], ['district=docks&seed=7', FROM.fog, 1, 'the old word docks = NEON FOG'], ['district=desert&seed=7', FROM.snow, 2, 'the old word desert = SNOW'],
    ['from=3&seed=7', 3, 1, 'from=3 (the jumps — in NEON FOG since U1)'], ['seed=7', 0, 0, 'a plain link']]) {
    const t = await open(q, { page: 'sideways-play' });
    ok(await waitFor(t.p, PREADY), `PLAY ?${q}: the test page is up`);
    const s = await pinfo(t.p);
    ok(s.from === from && s.stage === from && s.d.district === zone, `PLAY ?${q}: the run starts in ${name} (from ${s.from}, stage ${s.stage + 1}, zone ${s.d.district})`);
    if (zone === 4) ok(s.d.inside > 0.99 && s.d.walls, `PLAY ?${q}: inside the tunnel — its walls drawn (inside ${s.d.inside.toFixed(2)})`);
    noErrors(t, `PLAY ?${q}`);
    await t.close();
  }
}

if (want('out')) {
  // GROUP 4 — THE LAB's OUT CARD: "3 CORNERS · 2 PERFECTS · BEST STREAK 3" ran off both edges at 390 — its stat is two lines now, each
  // inside the card (a real OUT, then the longest words a run can write: three-digit counts + a three-digit streak)
  for (const [w, h] of [[360, 780], [390, 844], [430, 932]]) {
    const t = await open('seed=7&look=night&bot=novice', { w, h, dpr: 2 });
    ok(await waitFor(t.p, READY), `OUT ${w}: the lab is up`); await tap(t);
    ok(await waitFor(t.p, "window.__sw.state() === 'out' && !document.querySelector('.sw-out').hidden", 90000), `OUT ${w}: the ghost goes out — the card is up`);
    await sleep(700);
    const fit = () => t.p.evaluate(() => { const c = document.querySelector('.sw-out').getBoundingClientRect(), L = [...document.querySelectorAll('.sw-out-cap > span')].filter(e => e.textContent).map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return [e.textContent, Math.round(b.left - c.left), Math.round(c.right - b.right), Math.round(b.width)]; }); return { card: Math.round(c.width), L, vw: innerWidth, cl: Math.round(c.left), cr: Math.round(innerWidth - c.right) }; });
    const a = await fit();
    ok(a.L.length >= 1 && a.L.every(l => l[1] >= 8 && l[2] >= 8) && a.cl >= 0 && a.cr >= 0, `OUT ${w}: the real card's stat lies inside it — ${a.L.map(l => `"${l[0]}" ${l[1]} px · ${l[2]} px to its edges`).join(' | ')} (the card ${a.card} px)`);
    await t.p.evaluate(() => { const s2 = document.querySelectorAll('.sw-out-cap > span'); s2[0].textContent = '3 CORNERS · 2 PERFECTS'; s2[1].textContent = 'BEST STREAK 3'; });
    const b2 = await fit();
    ok(b2.L.length === 2 && b2.L.every(l => l[1] >= 8 && l[2] >= 8), `OUT ${w}: the brief's own line, on two — ${b2.L.map(l => `"${l[0]}" ${l[1]} · ${l[2]} px`).join(' | ')}`);
    await snap(t, `out-card-${w}`);
    await t.p.evaluate(() => { const s2 = document.querySelectorAll('.sw-out-cap > span'); s2[0].textContent = '388 CORNERS · 288 PERFECTS'; s2[1].textContent = 'BEST STREAK 188'; });
    const c2 = await fit();
    ok(c2.L.every(l => l[1] >= 2 && l[2] >= 2), `OUT ${w}: the longest a run can write still inside — ${c2.L.map(l => `"${l[0]}" ${l[1]} · ${l[2]} px`).join(' | ')}`);
    noErrors(t, `OUT ${w}`); await t.close();
  }
}

if (want('look')) {
  for (const look of ['night', 'day']) {
    const road = {};
    for (const dist of DISTRICTS) {
      const t = await open(qOf(dist, look));
      ok(await waitFor(t.p, READY), `LOOK ${dist} ${look}: the lab is up`);
      let s = await info(t.p);
      const d = DISTRICTS.indexOf(dist);
      ok(s.stage === FROM[dist] && s.d.district === d && Math.abs(s.d.weights[d] - 1) < 1e-6, `LOOK ${dist} ${look}: the run STARTS in its zone (stage ${s.stage + 1}, district ${s.d.district}, weights ${s.d.weights.map(x => x.toFixed(2)).join(' ')})`);
      ok(s.d.skies[look] === 3 && s.d.skyB && s.i.sky === (look === 'day' ? 2 : 4), `LOOK ${dist} ${look}: EVERY sky of the look is on the GPU BEFORE the first drive — its own ${s.i.sky} + the three zones' (${s.d.skies[look]}): nothing loads in a run`);
      await tap(t); await sleep(Math.min(SECS, 6) * 1000);
      s = await info(t.p);
      ok(s.state === 'run' && s.t > 200, `LOOK ${dist} ${look}: the ghost drives (${s.corners} corners)`);
      ok(dist !== 'storm' || (s.d.rain > 0 && s.d.flash >= 0), `LOOK ${dist} ${look}: ${dist === 'storm' ? `rain — ${s.d.rain} streaks` : 'no rain'}`);
      ok((dist === 'storm') === (s.d.rain > 0), `LOOK ${dist} ${look}: rain only in THE STORM (${s.d.rain})`);
      ok((dist === 'snow') === (s.d.snow > 0 && s.d.ground > 0.5), `LOOK ${dist} ${look}: the flakes + the snowfield only in SNOW (${s.d.snow} flakes, the ground ${s.d.ground.toFixed(2)})`);
      ok((dist === 'fog') === (s.d.fog > 0.5 && s.d.mist && s.d.bank), `LOOK ${dist} ${look}: the bank + the mist only in NEON FOG (fog ${s.d.fog.toFixed(2)}, mist ${s.d.mist}, bank ${s.d.bank})`);
      ok(dist === 'fog' ? s.d.mistRoad[1] <= 1 / 3 + 1e-6 : true, `LOOK ${dist} ${look}: the mist's ceiling over the road ${s.d.mistRoad.map(x => x.toFixed(2)).join(' … ')}`);
      ok((dist === 'tunnel') === (s.d.inside > 0.99 && s.d.walls), `LOOK ${dist} ${look}: the tunnel's walls only in THE TUNNEL CITY (inside ${s.d.inside.toFixed(2)}, walls ${s.d.walls}, rings ${s.d.rings})`);
      // THE FAIRNESS RULE off the picture: the asphalt just ahead of the car (the lane it drives in)
      // (the road's centre line 30 m up the road — clear of the lane dashes, the edges' gloss + the car's own lamps; the median of seven
      //  readings a moment apart: a ramp, a gap or a skid under one of them is left out)
      // (THE ROAD's OWN picture: in NEON FOG the mist that rolls OVER it is left out of this reading — how much the mist may add is
      //  FAIR's own measure: a third at the very most, wisps with clear road between, nothing on a car)
      if (dist === 'fog') await t.p.evaluate(() => { window.__sw.view.weather.mist.material.colorWrite = false; });
      const reads = [];
      for (let i = 0; i < 7; i++) {
        const pt = await t.p.evaluate(() => { const s = window.__sw, C = s.R.course, k = (s.R.car.idx + 60) & 4095, q = s.view.project(C.px[k] / 1024, C.py[k] / 1024); return [q.x, q.y]; });
        if (pt[0] > 8 && pt[0] < 382 && pt[1] > 60 && pt[1] < 800) reads.push(await pixels(t, Math.round(pt[0] - 4), Math.round(pt[1] - 4), 8, 8));
        await sleep(450);
      }
      const L = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      reads.sort((a, b2) => L(a) - L(b2)); road[dist] = reads[reads.length >> 1] || [0, 0, 0];
      if (dist === 'fog') await t.p.evaluate(() => { window.__sw.view.weather.mist.material.colorWrite = true; });
      await snap(t, `look-${dist}-${look}-390`);
      noErrors(t, `LOOK ${dist} ${look}`);
      await t.close();
    }
    // (the road's own colour beside the car: lit the same in every district — the day deck takes a tint of its sky, as DOWNTOWN's four always did)
    const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], base = lum(road.clear);
    const worst = Math.max(...DISTRICTS.map(k => Math.abs(lum(road[k]) - base)));
    ok(worst < 20, `FAIRNESS ${look}: the road's own asphalt ahead of the car reads alike in every zone (the fog's mist over it: FAIR) — luminance ${DISTRICTS.map(k => `${k} ${lum(road[k]).toFixed(0)}`).join(' · ')} (the most it moves: ${worst.toFixed(0)} of 255)`);
  }
}

if (want('fair')) {
  // THE FAIRNESS RULE off the picture — the same frame drawn twice (no time between: the lights' way), once with a weather mesh's colour
  // off: the difference is THAT weather alone. FOG: over the road band (the course's own centre line + the lanes, 10 … 60 m up the road)
  // the mist never changes a pixel by more than a third of the range, and on a CAR's own pixels by nothing at all. SNOW: the flakes'
  // share of the lane strip ahead of the car against their share of the rest of the screen (the strip keeps a third of them).
  const diffOf = (t, which, pts) => t.p.evaluate((which2, pts2) => {
    const s = window.__sw, v = s.view, gl = v.renderer.getContext(), i = v.info(), W = i.pxW, H = i.pxH, D = s.D, keep = D[8], mesh = v.weather[which2];
    const A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4);
    D[8] = 0;
    mesh.material.colorWrite = false; v.frame(D, true); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, B);
    mesh.material.colorWrite = true; v.frame(D, true); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, A);
    D[8] = keep;
    const at = (x, y) => { const px = Math.round(x * i.dpr), py = H - 1 - Math.round(y * i.dpr); if (px < 2 || py < 2 || px >= W - 2 || py >= H - 2) return -1; const o = (py * W + px) * 4; return Math.abs(0.2126 * (A[o] - B[o]) + 0.7152 * (A[o + 1] - B[o + 1]) + 0.0722 * (A[o + 2] - B[o + 2])); };
    const C = s.R.course, k0 = s.R.car.idx, road = [], cars = [], odd = [];
    // the road band: the centre line + a lane either side, 10 … 60 m up the road (the course's samples are 0.5 m apart)
    for (let m = 20; m <= 120; m += 4) for (const off of [-3.4, 0, 3.4]) { const k = (k0 + m) & 4095, k1 = (k0 + m + 2) & 4095, x = C.px[k] / 1024, y = C.py[k] / 1024, dx = C.px[k1] / 1024 - x, dy = C.py[k1] / 1024 - y, n = Math.hypot(dx, dy) || 1, q = v.project(x - dy / n * off, y + dx / n * off), dv = at(q.x, q.y); if (dv >= 0) road.push(dv); }
    // (a car's own pixels: the least the mist changes within 0.8 m of its middle — a semi's middle is its hitch, the road shows there)
    for (const c of v.trafficDrawn()) { if (c[3] < 0.99 || c[4] < 4 || c[4] > 60) continue; let best = 1e9, mid = -1; for (const [ox, oy] of [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8], [0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55]]) { const q = v.project(c[1] + ox, c[2] + oy), dv = at(q.x, q.y); if (dv >= 0) { if (ox === 0 && oy === 0) mid = dv; if (dv < best) best = dv; } } if (best < 1e8) { cars.push(best); if (mid > 1) odd.push([c[0], Math.round(c[4]), Math.round(mid)]); } }
    // the flakes: every pixel the weather lit (a third of the range +), inside / outside the strip the caller names (CSS px: a → b, radius r)
    let inN = 0, inA = 0, outN = 0, outA = 0;
    if (pts2) { const [ax, ay, bx, by, r] = pts2;
      for (let py = 0; py < H; py += 2) for (let px = 0; px < W; px += 2) {
        const x = px / i.dpr, y = (H - 1 - py) / i.dpr, abx = bx - ax, aby = by - ay, tt = Math.max(0, Math.min(1, ((x - ax) * abx + (y - ay) * aby) / (abx * abx + aby * aby || 1))), dd = Math.hypot(x - ax - abx * tt, y - ay - aby * tt), o = (py * W + px) * 4;
        const lit = Math.abs(A[o] - B[o]) + Math.abs(A[o + 1] - B[o + 1]) + Math.abs(A[o + 2] - B[o + 2]) > 60 ? 1 : 0;
        if (dd < r) { inA++; inN += lit; } else if (dd > r * 2.2) { outA++; outN += lit; }
      } }
    return { road, cars, odd, inN, inA, outN, outA };
  }, which, pts || null);
  for (const look of ['night', 'day']) {
    // ---- NEON FOG: the mist over the road band + on the cars (a run deep in the fog's densest stage: traffic about)
    let t = await open(`seed=7&look=${look}&bot=ace&from=${LAST.fog}`, { dpr: 2 });
    ok(await waitFor(t.p, READY), `FAIR fog ${look}: the lab is up`); await tap(t);
    await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 240", 30000);
    const road = [], cars = [], odd = [];
    for (let n = 0; n < 40 && (road.length < 600 || cars.length < 12); n++) { const r = await diffOf(t, 'mist'); road.push(...r.road); cars.push(...r.cars); odd.push(...r.odd); await sleep(260); if ((await t.p.evaluate("window.__sw.state()")) !== 'run') { await tap(t); await sleep(1500); } }
    road.sort((a2, b2) => a2 - b2);
    const top = road[road.length - 1] || 0, med = road[road.length >> 1] || 0, carTop = Math.max(0, ...cars);
    ok(road.length >= 300 && top <= 0.34 * 255 && med <= 0.2 * 255, `FAIR fog ${look}: THE MIST over the road band — the most it changes a pixel ${top.toFixed(0)} of 255 (a third at the very most: 85), the median ${med.toFixed(0)} (${road.length} readings on the lanes 10 … 60 m up the road)`);
    ok(top > 6, `FAIR fog ${look}: … and it IS there (the fog rolls over the road: ${top.toFixed(0)})`);
    ok(cars.length >= 4 && carTop <= 1, `FAIR fog ${look}: on a CAR's own pixels the mist changes NOTHING — ${carTop.toFixed(1)} of 255 over ${cars.length} cars (they cut through it: the stencil)${odd.length ? ` · ${odd.length} whose very middle is not its body (a semi's hitch: id · m ahead · the mist there — ${odd.slice(0, 3).map(o => o.join(' · ')).join(' | ')})` : ''}`);
    noErrors(t, `FAIR fog ${look}`); await t.close();
    // ---- SNOW: the flakes over the lane ahead against the rest of the screen
    t = await open(`seed=7&look=${look}&bot=ace&from=${LAST.snow}`, { dpr: 2 });
    ok(await waitFor(t.p, READY), `FAIR snow ${look}: the lab is up`); await tap(t);
    await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 240", 30000);
    // (the flakes are drawn RED for this reading — a white flake over the white snowfield changes no pixel: the first take counted too
    //  few of them away from the lane by day and read the strip as 0.71 × the rest)
    await t.p.evaluate(() => { window.__sw.view.weather.snow.material.uniforms.uC.value.setRGB(1, 0, 0); });
    let inN = 0, inA = 0, outN = 0, outA = 0;
    for (let n = 0; n < 24; n++) {
      const seg = await t.p.evaluate(() => { const s = window.__sw, v = s.view, C = s.R.course, k = (s.R.car.idx + 120) & 4095, a = v.project(s.D[0], s.D[1]), b = v.project(C.px[k] / 1024, C.py[k] / 1024), H = v.info().h; return [a.x, a.y, b.x, b.y, H * 0.045]; });
      const r = await diffOf(t, 'snow', seg); inN += r.inN; inA += r.inA; outN += r.outN; outA += r.outA;
      await sleep(240); if ((await t.p.evaluate("window.__sw.state()")) !== 'run') { await tap(t); await sleep(1500); }
    }
    const din = inN / Math.max(1, inA), dout = outN / Math.max(1, outA);
    ok(outN > 400 && dout > 0.002, `FAIR snow ${look}: it SNOWS on the screen (${(100 * dout).toFixed(2)} % of the picture's pixels are a flake's, away from the lane)`);
    ok(din <= dout * 0.6, `FAIR snow ${look}: NEVER DENSE OVER THE LANE AHEAD — the flakes' share of the strip from the car up the road ${(100 * din).toFixed(2)} % against ${(100 * dout).toFixed(2)} % elsewhere (${(din / Math.max(1e-9, dout)).toFixed(2)} × — the rule keeps a third of them there)`);
    noErrors(t, `FAIR snow ${look}`); await t.close();
  }
}

if (want('moment')) {
  // THE MOMENT: the GEAR UP that enters NEON FOG — the name in GEAR UP's place (the GL HUD's own record), the crossfade, the fog's own level
  for (const look of ['night', 'day']) {
    const t = await open(`seed=7&look=${look}&bot=ace&from=${FROM.fog - 1}`);
    ok(await waitFor(t.p, READY), `MOMENT ${look}: the lab is up (a run a stage before NEON FOG)`); await tap(t);
    ok(await waitFor(t.p, 'window.__sw.R.car.stage >= 1', 90000), `MOMENT ${look}: the ghost reaches the bridge's shift line`);
    await sleep(300);
    const m = await t.p.evaluate(() => { const s = window.__sw, H = s.hudRec; return { dT: H[15], dI: H[16], gearT: H[4], d: s.view.districtInfo(), hud: s.ghud ? s.ghud.info() : null, names: [...document.querySelectorAll('.sw-dist')].map(e => [...e.children].map(c => c.textContent).join(' / ')), fade: s.D[10] }; });
    ok(m.dT >= 0 && m.dT < 2.6 && m.dI === 1 && m.names[0] === 'NEON FOG' && m.names[1] === 'SNOW', `MOMENT ${look}: NEON FOG's name is up (the HUD's record: zone ${m.dI}, ${m.dT.toFixed(2)} s in) — the page's names: ${m.names.join(' · ')}`);
    ok(m.d.weights[1] > 0.02 && m.d.weights[1] < 0.98 && m.d.weights[0] > 0.02 && m.fade > 0 && m.fade < 1 && m.d.fog > 0.02 && m.d.fog < 0.98 && m.d.bank, `MOMENT ${look}: THE WHOLE ATMOSPHERE crossfades, not just the sky — CLEAR ${m.d.weights[0].toFixed(2)} · NEON FOG ${m.d.weights[1].toFixed(2)}, the fog's own level ${m.d.fog.toFixed(2)} (its bank drawn)`);
    ok(m.d.skies[look] >= 1 && m.d.skyB, `MOMENT ${look}: the fog's sky was on the GPU before the bridge (${m.d.skies[look]} zone skies up)`);
    await snap(t, `moment-fog-${look}-390`);
    await sleep(2600);
    const e = await t.p.evaluate(() => { const s = window.__sw, H = s.hudRec; return { dT: H[15], d: s.view.districtInfo() }; });
    ok(e.dT >= 2.6 && Math.abs(e.d.weights[1] - 1) < 1e-6 && e.d.district === 1 && e.d.fog > 0.999 && e.d.mist, `MOMENT ${look}: 2.6 s on the name is gone, NEON FOG whole (weight ${e.d.weights[1].toFixed(2)}, fog ${e.d.fog.toFixed(2)})`);
    noErrors(t, `MOMENT ${look}`);
    await t.close();
  }
}

if (want('tunnel')) {
  // THE TUNNEL CITY: the entrance (the storm's last bridge → THE PORTAL → inside), the walls + rings, a WINDOW, the strips' breath — live
  for (const look of ['night', 'day']) {
    const t = await open(`seed=7&look=${look}&bot=ace&from=${FROM.tunnel - 1}`);
    ok(await waitFor(t.p, READY), `TUNNEL ${look}: the lab is up (the storm's last stage)`); await tap(t);
    ok(await waitFor(t.p, 'window.__sw.R.car.stage >= 1', 90000), `TUNNEL ${look}: the ghost reaches the entrance bridge's shift line`);
    let s = await info(t.p); const prog0 = await t.p.evaluate(() => window.__sw.view.programs());
    ok(s.d.tunnelAt > s.idx && s.d.inside === 0 && s.d.weights[3] > 0.99 && s.d.rain > 0, `TUNNEL ${look}: on the bridge it is still THE STORM (rain ${s.d.rain}, inside ${s.d.inside}) — THE PORTAL stands ${((s.d.tunnelAt - s.idx) / 2).toFixed(0)} m on`);
    ok(await waitFor(t.p, 'window.__sw.view.districtInfo().portal', 20000), `TUNNEL ${look}: THE PORTAL is in the window`);
    await snap(t, `tunnel-portal-${look}-390`);
    // THE WEATHER STOPS DEAD AT THE PORTAL: its plane is known from the moment it is in the window; the rain is WHOLE (never fading) until
    // the car is under it — and 0 from that frame on (every frame from here to the inside: the level, the clip, where the car is)
    const dead = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, v = s.view, F = []; const t0 = performance.now(); const f = now => { const d = v.districtInfo(), W = v.weather; F.push([d.rainK, d.clip, W.outside(s.D[0], -s.D[1]) ? 1 : 0, d.rain, d.flashOn ? 1 : 0, d.inside]); if (d.inside < 1 && now - t0 < 20000) requestAnimationFrame(f); else res(F); }; requestAnimationFrame(f); }));
    { const out = dead.filter(x => x[2] === 1), ins = dead.filter(x => x[2] === 0);
      ok(dead.length > 30 && out.length > 5 && ins.length > 5 && dead.every(x => x[1] === 1), `TUNNEL ${look}: the portal's plane clips the weather all the way in (${dead.length} frames: ${out.length} outside, ${ins.length} under it)`);
      ok(out.every(x => x[0] === 1 && x[3] > 0), `TUNNEL ${look}: OUTSIDE the portal the rain is whole on every frame — never a fade on the way in (levels ${[...new Set(out.map(x => x[0]))].join(' ')})`);
      ok(ins.every(x => x[0] === 0 && x[4] === 0), `TUNNEL ${look}: UNDER the portal the rain's level is 0 on every frame (its sound stops there) and no lightning flashes (levels ${[...new Set(ins.map(x => x[0]))].join(' ')})`); }
    ok(await waitFor(t.p, 'window.__sw.view.districtInfo().inside >= 1', 20000), `TUNNEL ${look}: the car is inside`);
    s = await info(t.p);
    ok(s.d.walls && s.d.rings >= (look === 'day' ? 6 : 3) && s.d.rainK === 0 && s.d.vault >= 1 && Math.abs(s.d.weights[4] - 1) < 1e-6, `TUNNEL ${look}: the walls, ${s.d.rings} rings (${look === 'day' ? 'one every 24 m by day' : 'one every 48 m — the night as approved'}), the vault — and no weather (weights ${s.d.weights.map(x => x.toFixed(2)).join(' ')})`);
    await waitFor(t.p, 'window.__sw.view.districtInfo().rain === 0', 8000);
    ok((await info(t.p)).d.rain === 0, `TUNNEL ${look}: well inside, the rain is not drawn at all`);
    // the strips breathe: slow + smooth (the step of their light in 1/60 s, over 3 s — a strobe would be a step of 0.2 +; a frame the machine
    // drew late has its own time to move in: 90 ms = 5 frames of the same slow breath, U3)
    const br = await t.p.evaluate(() => new Promise(res => { const v = window.__sw.view, P = [], T = []; const t0 = performance.now(); const f = now => { P.push(v.districtInfo().pulse); T.push(now); if (now - t0 < 3000) requestAnimationFrame(f); else { let step = 0, gap = 0, lo = 9, hi = -9; for (let i = 1; i < P.length; i++) { const g = T[i] - T[i - 1]; gap = Math.max(gap, g); step = Math.max(step, Math.abs(P[i] - P[i - 1]) / Math.max(1, g / (1000 / 60))); lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); } res({ step, gap, lo, hi, n: P.length }); } }; requestAnimationFrame(f); }));
    ok(br.lo >= 0.77 && br.hi <= 1.0001 && br.step < 0.03, `TUNNEL ${look}: NO STROBING — the strips breathe ${br.lo.toFixed(2)} … ${br.hi.toFixed(2)}, the most they move in 1/60 s ${br.step.toFixed(4)} (${br.n} frames, the longest ${br.gap.toFixed(0)} ms)`);
    // a WINDOW TO THE CITY within a window's spacing; deep inside, between two windows, the soft pass is not drawn
    const seen = await t.p.evaluate(() => new Promise(res => { const v = window.__sw.view, t0 = performance.now(); let win = 0, hid = 0, n = 0; const f = now => { const d = v.districtInfo(); win = Math.max(win, d.win[0], d.win[1]); n++; if (d.win[0] < 0.004 && d.win[1] < 0.004) hid++; if (now - t0 < 16000 && !(win > 0.95 && hid > 60)) requestAnimationFrame(f); else res({ win, hid, n }); }; requestAnimationFrame(f); }));
    ok(seen.win > 0.95 && seen.hid > 60, `TUNNEL ${look}: a WINDOW TO THE CITY opened (${seen.win.toFixed(2)}), and between windows the vault hides the soft pass (${seen.hid} of ${seen.n} frames: not drawn)`);
    await snap(t, `tunnel-inside-${look}-390`);
    { const prog1 = await t.p.evaluate(() => window.__sw.view.programs()); ok(prog1 === prog0, `TUNNEL ${look}: NOTHING COMPILED at its mouth or inside (${prog0} → ${prog1} programs; before U5 its walls + rings did, 50 to 80 ms in the middle of a run)`); }
    noErrors(t, `TUNNEL ${look}`);
    await t.close();
  }
}

if (want('sound')) {
  // THE STORM's SOUND + THE TUNNEL ECHO: the late sounds are asked for from THE FOG on (never in CLEAR; heard in THE STORM alone), the rain loops under the
  // engine, a thunder follows a bolt, the echo's send comes up inside the tunnel — and the game runs on with none of it
  for (const dist of ['clear', 'fog', 'storm', 'tunnel']) {
    const t = await open(qOf(dist, 'night', '')), reqs = [];
    t.p.on('request', r => reqs.push(r.url()));
    ok(await waitFor(t.p, READY), `SOUND ${dist}: the lab is up`); await tap(t);
    await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.snd && window.__sw.snd.state().loops", 15000);
    const want2 = dist === 'storm' ? "window.__sw.snd.state().rain > 0.05 && window.__sw.snd.state().thunders >= 1" : dist === 'tunnel' ? 'window.__sw.snd.state().echo > 0.5' : 'window.__sw.R.car.t > 400';
    const got = await waitFor(t.p, want2, 40000), st = await t.p.evaluate(() => { const s = window.__sw.snd.state(); return { rain: s.rain, rains: s.rains, thunders: s.thunders, echo: s.echo, late: s.late, loops: s.loops, unlocked: s.unlocked, d: window.__sw.view.districtInfo() }; });
    const files = reqs.filter(u => /rain-loop|thunder/.test(u)).map(u => u.split('/').pop().split('?')[0]).sort().join(' ');
    if (dist === 'clear') ok(!st.late && files === '' && st.rain === 0 && st.echo === 0, `SOUND clear: nothing of the storm is fetched or played (${files || 'no file'}; late ${st.late})`);
    if (dist === 'fog') ok(st.late && files === 'rain-loop.mp3 thunder.mp3' && st.rain === 0 && st.rains === 0 && st.thunders === 0 && st.echo === 0, `SOUND fog: the storm's two files are fetched behind the run, five stages before it (${files}) — and nothing of it is heard: fog + snow are quiet`);
    if (dist === 'storm') {
      ok(got && st.unlocked && st.rain > 0.05 && st.rain < 0.2 && st.thunders >= 1, `SOUND storm: the rain loops at ${st.rain.toFixed(2)} (well under the engine), ${st.thunders} thunder(s) after ${st.d.thunders} bolt(s)`);
      ok(files === 'rain-loop.mp3 thunder.mp3', `SOUND storm: its two files, fetched behind the run — ${files}`);
    }
    if (dist === 'tunnel') ok(got && st.echo > 0.5 && st.echo <= 0.56 && st.rain === 0, `SOUND tunnel: THE ECHO's send is up inside (${st.echo.toFixed(2)}) — the engine + the siren only`);
    noErrors(t, `SOUND ${dist}`);
    await t.close();
  }
}

if (want('lights')) {
  // THE SOFT LIGHTS, measured on THE LIGHT's OWN PICTURE: the same frame drawn twice (no time between — the glow test's way), once with a
  // light mesh's colour off → the difference is that mesh's light alone: nothing of the scene is in it. A LINE = a pixel row where the light
  // steps hard right across its own width: over the columns the light reaches (20 + of them), the MEDIAN step from a row to the next but one;
  // the most of it over the rows + six moments of a chase. `traffic` = the cars' lamps + beams + a cop's bars + his spill (cars.js's ONE
  // instanced mesh) · `car` = the player's own beams (U3: in the lamps' glass mesh, car.js#BEAM): U2 — THE COMIC BEAMS have crisp sides on purpose, so only their FAR END is
  // measured (the rows round it: they melt away, never a hard line across the road). Shots: the whole frame + zooms (LOOK at them).
  const TAG = arg('tag', 'after');
  const lightOf = (t, which) => t.p.evaluate(which2 => {
    const s = window.__sw, v = s.view, gl = v.renderer.getContext(), i = v.info(), W = i.pxW, H = i.pxH, D = s.D, keep = D[8];
    let mesh = null; v.scene.traverse(o => { if (o.geometry && (which2 !== 'car' ? o.geometry.attributes.aL : o.geometry.userData.solid)) mesh = o; });
    if (!mesh) return { line: -1, lit: 0 };
    const A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4);
    D[8] = 0;
    // (U6 — ALONE: for the traffic's lights + shadows everything else leaves the picture (its layers), the ground = the road's own flat colour. Before, a light on a
    //  pixel that is nearly full already counted for less: in a run's first ticks your car stands dead straight, its pale bumper = one row, and its edge was
    //  read as a line of the light: 24.9 at one tick, 3 a moment later, on the code before U6 too. `shade` = the shadows in the same draw: what gets darker)
    const M = mesh.material, R = v.renderer, off = [], alone = which2 !== 'car', back = R.getClearColor(M.__c = M.__c || v.scene.fog.color.clone()).getHex(), al = R.getClearAlpha();
    if (alone) { v.scene.traverse(o => { if (o !== mesh) { off.push(o, o.layers.mask); o.layers.mask = 0; } }); R.setClearColor(which2 === 'shade' || /look=day/.test(location.search) ? 0x64564c : 0x2a2450, 1); }   // (U7: a shadow is read on the light ground in both looks — the night's own is as dark as the shadow's ink, half as strong in the fog)
    M.colorWrite = false; v.frame(D, true); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, which2 === 'shade' ? A : B);
    M.colorWrite = true; v.frame(D, true); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, which2 === 'shade' ? B : A);
    if (alone) { for (let k = 0; k < off.length; k += 2) off[k].layers.mask = off[k + 1]; R.setClearColor(back, al); }
    D[8] = keep;
    const L = new Float32Array(W * H); let lit = 0;
    for (let q = 0, o = 0; q < W * H; q++, o += 4) { const d = 0.2126 * (A[o] - B[o]) + 0.7152 * (A[o + 1] - B[o + 1]) + 0.0722 * (A[o + 2] - B[o + 2]); L[q] = d > 0 ? d : 0; if (d > 6) lit++; }
    let line = 0, y0 = 0, y1 = H - 2; const st = [];
    if (which2 === 'car') { const far = 2.64 + Math.min(10.2, mesh.material.uniforms.uBeam.value.y), q = v.project(D[0] + Math.sin(D[2]) * far, D[1] + Math.cos(D[2]) * far), y = H - q.y * i.dpr; y0 = Math.max(0, Math.round(y - 26 * i.dpr)); y1 = Math.min(H - 2, Math.round(y + 10 * i.dpr)); }
    for (let y = y0; y < y1; y++) {
      st.length = 0;
      for (let x = 0; x < W; x++) { const p0 = L[y * W + x], p1 = L[(y + 2) * W + x]; if (p0 > 6 || p1 > 6) st.push(p1 > p0 ? p1 - p0 : p0 - p1); }
      if (st.length >= 20 * i.dpr) { st.sort((p2, q2) => p2 - q2); const m = st[st.length >> 1]; if (m > line) line = m; }
    }
    return { line, lit };
  }, which);
  for (const [w, h] of SIZES) for (const look of ['night', 'day']) {
    const t = await open(`seed=11&look=${look}&bot=ace&chaseon=1&from=${LAST.fog}`, { w, h, dpr: 3 });
    ok(await waitFor(t.p, READY), `LIGHTS ${look} ${w}: the lab is up`);
    await tap(t);
    ok(await waitFor(t.p, "window.__sw.view.chaseState().a > 0.95 && window.__sw.view.chaseState().bar > 0.5 && window.__sw.R.car.bridge === 0", 60000), `LIGHTS ${look} ${w}: a cop chases (pinned: ?chaseon=1)`);
    let traffic = 0, car = 0, lit = 0, shade = 0, dark = 0;
    for (let i = 0; i < 6; i++) {
      const c = await t.p.evaluate(() => { const s = window.__sw, v = s.view, cs = v.chaseState(), q = v.project(cs.x, cs.y); return [q.x, q.y]; });
      if (i < 3) await snap(t, `lights-${TAG}-chase-${look}-${w}-${i}`);
      if (OUT && i === 0) await t.p.screenshot({ path: join(OUT, `lights-${TAG}-chase-zoom-${look}-${w}.png`), clip: { x: Math.max(0, Math.min(w - 220, Math.round(c[0] - 110))), y: Math.max(0, Math.min(h - 240, Math.round(c[1] - 150))), width: 220, height: 240 } });
      const a = await lightOf(t, 'traffic'); traffic = Math.max(traffic, a.line); lit = Math.max(lit, a.lit);
      const d = await lightOf(t, 'shade'); shade = Math.max(shade, d.line); dark = Math.max(dark, d.lit);
      if (look === 'night') car = Math.max(car, (await lightOf(t, 'car')).line);
      await sleep(137);
    }
    console.log(`  LINE ${TAG} ${look} ${w}: the cars' lamps + the cop's bars + spill ${traffic.toFixed(1)}${look === 'night' ? ` · the player's own lamps ${car.toFixed(1)}` : ''} (the light's own picture, levels of 255 from a row to the next but one across its width; ${lit} px lit at the most) · the cars' shadows ${shade.toFixed(1)} (${dark} px)`);
    if (TAG === 'after') {
      ok(lit > 2000 && traffic < 9, `LIGHTS ${look} ${w}: NO LINE in the cars' lights — the cop's bars + his spill${look === 'night' ? ', the lamps + the beams' : ''}: the hardest row step ${traffic.toFixed(1)} of 255 (the code before: 40 +)`);
      ok(dark > 2000 && shade < 9, `LIGHTS ${look} ${w}: NO LINE in the cars' shadows (U6) — a soft patch: the hardest row step ${shade.toFixed(1)} of 255 (${dark} px)`);
      if (look === 'night') ok(car < 9, `LIGHTS ${look} ${w}: NO LINE across the far end of the player's own beams — the hardest row step ${car.toFixed(1)} of 255`);
    }
    // THE CLOSING GLOW (the screen's bottom edge)
    if (OUT) await t.p.screenshot({ path: join(OUT, `lights-${TAG}-closing-${look}-${w}.png`), clip: { x: 0, y: h - 300, width: w, height: 300 } });
    if (look === 'night' && await waitFor(t.p, "window.__sw.view.trafficDrawn().some(c => c[4] > 14 && c[4] < 34 && c[3] > 0.99)", 30000)) {
      const c = await t.p.evaluate(() => { const s2 = window.__sw, v = s2.view, k = v.trafficDrawn().filter(c2 => c2[4] > 14 && c2[4] < 34 && c2[3] > 0.99)[0], q = v.project(k[1], k[2]); return [q.x, q.y]; });
      await snap(t, `lights-${TAG}-traffic-${look}-${w}`);
      if (OUT) await t.p.screenshot({ path: join(OUT, `lights-${TAG}-traffic-zoom-${look}-${w}.png`), clip: { x: Math.max(0, Math.min(w - 220, Math.round(c[0] - 110))), y: Math.max(0, Math.round(c[1] - 190)), width: 220, height: 260 } });
    }
    noErrors(t, `LIGHTS ${look} ${w}`);
    await t.close();
  }
}

if (ONLY.includes('quick')) {
  // (the refine rounds' own quick look: a zone's first frame · mid-zone · a TIGHT TURN — `--zones=fog,snow --looks=night`)
  for (const [w, h] of SIZES.slice(0, 1)) for (const look of LOOKS) for (const dist of (ZONES.length ? ZONES : DISTRICTS.slice(1))) {
    const t = await open(qOf(dist, look), { w, h, dpr: 3 });
    await waitFor(t.p, READY); await sleep(500);
    await snap(t, `q-${dist}-${look}-1-first`);
    await tap(t); await sleep(6000); await snap(t, `q-${dist}-${look}-3-mid`);
    if (await waitFor(t.p, TURN, 30000)) { await sleep(350); await snap(t, `q-${dist}-${look}-4-turn`); }
    // (a JUMP in view — the gap in the deck: what shows through it is the zone's own under-the-deck surface: NO GREY VOID)
    if (ONLY.includes('jump')) { if (await waitFor(t.p, "(() => { const s = window.__sw, C = s.R.course, k = s.R.car.idx; for (let i = 30; i < 90; i++) if (C.pj[(k + i) & 4095] === 2) return true; return false; })()", 70000)) { await sleep(250); await snap(t, `q-${dist}-${look}-7-jump`); await sleep(500); await snap(t, `q-${dist}-${look}-7-jump-b`); } else console.log(`  (no jump met in ${dist} ${look})`); }
    // (THE STORM: a frame with traffic near — the tire spray — and a bolt's top — the flash on the whole screen)
    if (dist === 'storm') {
      if (await waitFor(t.p, 'window.__sw.view.trafficDrawn().filter(c => c[4] > 6 && c[4] < 40 && c[3] > 0.9).length >= 1', 30000)) { await sleep(120); await snap(t, `q-${dist}-${look}-5-spray`); }
      if (await waitFor(t.p, 'window.__sw.view.districtInfo().flash > 0.75', 14000)) await snap(t, `q-${dist}-${look}-6-flash`);
    }
    console.log(`  ${dist} ${look}:`, JSON.stringify(await t.p.evaluate(() => { const v = window.__sw.view, d = v.districtInfo(); return { fog: d.fog, mist: d.mist, snow: d.snow, rain: d.rain, calls: v.meter.calls }; })), t.errs.slice(0, 2).join(' | '), t.logs.filter(l => /^error/.test(l)).slice(0, 2).join(' | '));
    await t.close();
  }
}

if (want('shots')) {
  for (const [w, h] of SIZES) for (const look of ['night', 'day']) for (const dist of DISTRICTS.slice(1)) {
    // its first frame (the start line inside the district) + mid-district
    let t = await open(qOf(dist, look), { w, h, dpr: 3 });
    await waitFor(t.p, READY); await sleep(500);
    await snap(t, `${dist}-${look}-${w}-1-first`);
    await tap(t); await sleep(7000); await snap(t, `${dist}-${look}-${w}-3-mid`);
    await sleep(5000); await snap(t, `${dist}-${look}-${w}-3-mid-b`);
    // a TIGHT TURN (chevrons along the road just ahead): what lies beyond the road there — NO GREY VOID
    if (await waitFor(t.p, TURN, 40000)) { await sleep(350); await snap(t, `${dist}-${look}-${w}-4-turn`); await sleep(700); await snap(t, `${dist}-${look}-${w}-4-turn-b`); }
    await t.close();
    // its bridge moment: a run that starts a stage before it — the GEAR UP on the bridge (the name, the crossfade)
    t = await open(`seed=7&look=${look}&bot=ace&from=${FROM[dist] - 1}`, { w, h, dpr: 3 });
    await waitFor(t.p, READY); await tap(t);
    if (await waitFor(t.p, `window.__sw.R.car.stage >= 1`, 90000)) { await sleep(450); await snap(t, `${dist}-${look}-${w}-2-moment`); await sleep(900); await snap(t, `${dist}-${look}-${w}-2-moment-b`); if (dist === 'tunnel') { await sleep(1700); await snap(t, `${dist}-${look}-${w}-2-portal`); await sleep(900); await snap(t, `${dist}-${look}-${w}-2-portal-b`); } }
    else console.log(`  (no GEAR UP reached for ${dist} ${look} ${w})`);
    await t.close();
  }
}

if (want('speed') || ONLY.includes('change')) {   // (`--only=change`: the zone changes alone)
  // THE GATE: a MEASURED 60 fps in EVERY district, both looks, at every quality tier, 1× + 4× CPU — NUCLEAR's look pinned, a cop chase pinned
  // on, each district on ITS OWN densest road (its last stage; THE TUNNEL CITY: stage 26 — the traffic's floor), the canvas a 3× phone's.
  // A long frame = over 20 ms; DOWNTOWN's row is the baseline every district is held to (the line: its share of long frames + 1 point).
  const TIERS = arg('tiers', '2,1,0').split(',').map(Number), RATES = arg('cpu', '1,4').split(',').map(Number), rows = [];
  const measure = (t, secs) => t.p.evaluate(secs2 => new Promise(res => {
    const s = window.__sw, gaps = [], t0 = performance.now();
    let last = 0, calls = 0, skip = 40, restarts = 0, gd = 0, sm = 0;
    const f = now => {
      if (s.state() === 'out') { s.start(); restarts++; last = 0; skip = 12; }
      // (v13: the frames a GEM is drawn · a car SIGNALS / moves — they are on this road too)
      { if (s.view.gemState && s.view.gemState().drawn > 0) gd++; const C = s.R.course; if (C.tbt) for (let id = 0; id < 128; id++) if (C.tbt[id] >= 0 && s.R.car.t - C.tbt[id] < 300) { sm++; break; } }
      if (skip > 0) skip--; else if (last) gaps.push(now - last);
      last = now; if (s.view.meter.calls > calls) calls = s.view.meter.calls;
      if (now - t0 < secs2 * 1000) requestAnimationFrame(f);
      else { gaps.sort((p2, q2) => p2 - q2); const sum = gaps.reduce((p2, q2) => p2 + q2, 0), n = gaps.length; res({ frames: n, fps: 1000 * n / sum, p95: gaps[Math.floor(n * 0.95)], p99: gaps[Math.floor(n * 0.99)], worst: gaps[n - 1], gd, sm, late: gaps.filter(g => g > 20).length, calls, restarts, d: s.view.districtInfo(), soft: s.view.soft() }); }
    };
    requestAnimationFrame(f);
  }), secs);
  let cell = 0;
  for (const rate of (ONLY.includes('change') && !ONLY.includes('speed') ? [] : RATES)) for (const tier of TIERS) for (const look of ['night', 'day']) for (const dist of (ZONES.length ? DISTRICTS.filter(z => z === 'clear' || ZONES.includes(z)) : DISTRICTS)) {
    if (cell++ % 4 === 0) await fresh();
    const t = await open(`seed=${arg('seed', '3')}&bot=ace&from=${LAST[dist]}&tier=${tier}&soft=${tier}&look=${look}&streak=nuclear&chaseon=1`, { dpr: 3 });
    const up = await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 150", 60000);
    if (!up) { ok(false, `SPEED ${dist} ${look} tier ${tier} ${rate}×: the ghost drives`); await t.close(); continue; }
    if (rate > 1) await t.cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const r = await measure(t, SECS);
    rows.push({ dist, look, tier, rate, ...r });
    console.log(`     ${dist.padEnd(8)} ${look.padEnd(5)} tier ${tier} ${rate}× CPU: ${r.fps.toFixed(1)} fps · p95 ${r.p95.toFixed(1)} · p99 ${r.p99.toFixed(1)} · worst ${r.worst.toFixed(0)} ms · gems drawn ${r.gd} · smart ${r.sm} frames · over 20 ms ${r.late} / ${r.frames} (${(100 * r.late / r.frames).toFixed(2)} %) · ${r.calls} draw calls · rain ${r.d.rain} · snow ${r.d.snow} · mist ${r.d.mist ? 1 : 0} · rings ${r.d.rings} · inside ${r.d.inside.toFixed(0)}`);
    noErrors(t, `SPEED ${dist} ${look} tier ${tier} ${rate}×`);
    await t.close();
  }
  for (const r of rows) {
    const base = rows.find(x => x.dist === 'clear' && x.look === r.look && x.tier === r.tier && x.rate === r.rate) || r, pct = 100 * r.late / r.frames, bp = 100 * base.late / base.frames;
    ok(r.fps >= 58, `SPEED ${r.dist} ${r.look} tier ${r.tier} ${r.rate}× CPU: a steady 60 — ${r.fps.toFixed(1)} fps (DOWNTOWN: ${base.fps.toFixed(1)})`);
    ok(pct <= Math.max(1.9, bp + 1), `SPEED ${r.dist} ${r.look} tier ${r.tier} ${r.rate}× CPU: long frames ${pct.toFixed(2)} % (${r.late} of ${r.frames}) — DOWNTOWN's ${bp.toFixed(2)} %, the line its share + 1 point (never under 1.9 %)`);
  }
  if (OUT) writeFileSync(join(OUT, 'fps-matrix.json'), JSON.stringify(rows.map(r => ({ ...r, d: undefined })), null, 1));
  // NO BIG FRAME AT A DISTRICT CHANGE (or the tunnel's entrance): a run a stage before each district, through its bridge at 4× CPU — the
  // longest frame from a second before the GEAR UP to six seconds after it (the crossfade, the name, the new roadside, the portal)
  for (const look of ['night', 'day']) for (const dist of DISTRICTS.slice(1)) {
    await fresh();
    const t = await open(`seed=7&bot=ace&from=${FROM[dist] - 1}&tier=2&look=${look}`, { dpr: 3 });
    if (!(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 60", 60000))) { ok(false, `CHANGE ${dist} ${look}: the ghost drives`); await t.close(); continue; }
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, G = [], t0 = performance.now();
      let last = 0, gear = -1;
      const f = now => {
        const K = s.R.car;
        if (gear < 0 && K.stage >= 1) gear = now;
        if (last) G.push(now, now - last);
        last = now;
        if ((gear > 0 && now - gear > 6500) || now - t0 > 100000 || s.state() !== 'run') {
          let worst = 0, n = 0, late = 0;
          for (let i = 0; i < G.length; i += 2) if (gear > 0 && G[i] > gear - 1000 && G[i] <= gear + 6000) { n++; if (G[i + 1] > worst) worst = G[i + 1]; if (G[i + 1] > 20) late++; }
          res({ gear: gear > 0, worst, n, late, state: s.state(), d: s.view.districtInfo(), stut: s.stutters ? s.stutters() : null });
        } else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
    console.log(`     CHANGE → ${dist.padEnd(7)} ${look.padEnd(5)} (4× CPU): the longest frame round the GEAR UP ${r.worst.toFixed(1)} ms · over 20 ms ${r.late} of ${r.n}${dist === 'tunnel' ? ` · inside ${r.d.inside.toFixed(2)}, the portal at sample ${r.d.tunnelAt}` : ''}`);
    ok(r.gear && r.worst < 50, `CHANGE → ${dist} ${look}: no big frame at the district change — the longest ${r.worst.toFixed(1)} ms (3 frames = 50 ms the line; ${r.late} of ${r.n} over 20 ms at 4× CPU)`);
    ok(r.gear && r.late === 0, `CHANGE → ${dist} ${look}: no frame over 20 ms from a second before the GEAR UP to six after it, at 4× CPU (${r.late} of ${r.n})`);
    noErrors(t, `CHANGE ${dist} ${look}`);
    await t.close();
  }
}

await b.close();
console.log(`\n${checks - fails.length} / ${checks} checks passed`);
if (fails.length) { console.log('FAILED:\n' + fails.map(f => `  - ${f}`).join('\n')); process.exit(1); }
