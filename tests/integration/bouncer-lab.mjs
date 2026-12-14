// THE BOUNCER B1 — THE LAB in a real browser (docs/bouncer.md "THE PROOFS"; the page: /bouncer-lab — js/games/bouncer/lab.js).
//   node tests/integration/bouncer-lab.mjs "<chromium>" [<shots folder>] [--only=load,pack,grey,read,cards,input,run,replay,layout,shots,speed,alloc,webkit] [--secs=20]
// The page is the LOCAL server's (a plain scripts/serve.mjs — no emulators: NEVER THE LIVE SITE). A pass's screenshots go to
// Downloads\NEON\<pass>\, never the repo.
//   load    the page opens; it asks NOTHING of a server (no /api, no database, no socket — the request list); the LAB tab, the panel
//   pack    (B2a) THE GUESTS' PACK: LOADING THE GUESTS… holds the cards; the request list = guests.json + the atlases THIS night needs
//           (HANDS NIGHT's two a guest only on that night, or when one comes up); no 404; the first load's size + time; the guests are
//           DRAWN (ink on the line); a pack that does not load says so and the grey boxes play
//   grey    `?grey` = B1's grey-box view as it was: its three canvases, its layout numbers, no pack asked for
//   read    `?read` = THE READABILITY TEST: a round by real taps (the flash, the grid, right ✓ / wrong ✕), the tally kept + shown
//   cards   HOW TO PLAY (OK + "Don't show again", kept on the device) → TONIGHT (the house rule) → BANNED TONIGHT's 2 s → the door
//   input   A REAL THUMB (CDP touches): the LEFT half = TURN AWAY, the RIGHT half = LET IN; the call lands on the next tick and is drawn
//           in the next frame (the page's own PRESS → DRAWN stopwatch); THE LOCK holds a double tap; the buzzer drops a tap; a strike
//   run     an oracle with a real thumb works the door, then misses three: the end card; THE REPLAY LINE green; the log replays in Node
//   replay  the run's ONE string pasted into a fresh page plays back to the same score
//   layout  390 / 402 / 430 upright: THE CAMERA's numbers (k, the horizon), the rope guest ≈ 60 % of the height, nothing ANY guest
//           wears reaches the sign (the pack's tables + the drawn pixels), the next guest reads behind, the things on a raised wrist
//           stay on the screen (at the rope · as the next guest · in a pair), the HUD / the sign / the labels never overlap
//   shots   every screen at 390 / 402 / 430 + 1440 × 900 (the fresh-eyes reviewer judges these)
//   speed   a 4× CPU throttle, a bot at the door on the busiest night: fps, frame p95 / p99, late frames
//   alloc   ZERO GARBAGE IN PLAY: Chromium's allocation sampler — the objects the lab's own code makes a second
//   webkit  (Playwright's WebKit when it is installed — the iPhone's engine) the page, real taps, a run, the same hash in Node
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { replay } from '../../js/games/bouncer/engine.js';
import { tuneOf } from '../../js/games/bouncer/engine.js';
import { BODIES } from '../../js/games/bouncer/tuning.js';
import { FRAME_KEYS, OUTFIT_KEYS, OUTFIT_FRAMES, layerKey } from '../../js/games/bouncer/sprites.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const SECS = Number((argv.find(a => a.startsWith('--secs=')) || '').slice(7)) || 20;
const want = name => !ONLY.length || ONLY.includes(name);
if (OUT) mkdirSync(OUT, { recursive: true });
// (a run that MEASURES — speed / alloc asked for by name — takes the machine's TIMING lock: kit/run-lock.mjs)
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, timing: ONLY.includes('speed') || ONLY.includes('alloc'), args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(30); } return false; };
// (the lab is up = past its boot AND past LOADING THE GUESTS…: the cards wait for the pack)
const READY = "!!window.__bn && window.__bn.state !== 'boot' && window.__bn.state !== 'load' && !!window.__bn.view && window.__bn.view.info().u > 1";
const READ_UP = "!!window.__bn && !!window.__bn.read && window.__bn.read.phase === 'idle'";
const SIZES = [[390, 844], [402, 874], [430, 932]];

/** `block` = a pattern of addresses that fail (a pack that does not load) · `gate` = a promise the pack's files wait for (LOADING … held) ·
 * `man` = another manifest served as guests.json (the layers the real pack does not hold yet) */
async function open(q = '', { w = 390, h = 844, dpr = 2, how = false, block = null, gate = null, man = null } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], logs = [], reqs = [], bad = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
  p.on('request', r => reqs.push(`${r.method()} ${r.url()}`));
  p.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  if (block || gate || man) {
    await p.setRequestInterception(true);
    p.on('request', r => { if (block && block.test(r.url())) r.abort(); else if (man && /\/assets\/bouncer\/guests\.json/.test(r.url())) r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(man) }); else if (gate && /\/assets\/bouncer\//.test(r.url())) gate.then(() => r.continue()); else r.continue(); });
  }
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  if (!how) await p.evaluateOnNewDocument(() => { try { localStorage.setItem('bn:how:off', '1'); } catch { /* */ } });   // (a phone that has seen HOW TO PLAY)
  await p.goto(guardUrl(`${BASE}/bouncer-lab${q ? `?${q}` : ''}`, 'bouncer-lab'), { waitUntil: 'load' });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, logs, reqs, bad, w, h, close: () => ctx.close() };
}
const touch = (cdp, type, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y, id: 1 }] });
const tap = async (t, x, y) => { await touch(t.cdp, 'touchStart', x, y); await touch(t.cdp, 'touchEnd'); };
const tapEl = async (t, sel) => { const r = await t.p.evaluate(s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, sel); await tap(t, r[0], r[1]); };
const noErrors = (t, name) => ok(!t.errs.length && !t.bad.length && !t.logs.some(l => /^error/.test(l) && !/favicon/.test(l)), `${name}: no page error, no 404 (${[...t.errs, ...t.bad, ...t.logs.filter(l => /^error/.test(l))].slice(0, 2).join(' | ') || 'clean'})`);
/** what is DRAWN on the line's canvas: how many solid pixels, and the highest row that holds one (device px; −1 = none) */
const ink = p => p.evaluate(() => { const c = document.querySelector('.bn-line'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, top = -1; for (let i = 3, px = 0; i < d.length; i += 4, px++) if (d[i] > 200) { n++; if (top < 0) top = (px / c.width) | 0; } return { n, top, w: c.width, h: c.height }; });
/** the pack as the repo holds it (what the page SHOULD ask for) */
const MAN = JSON.parse(readFileSync(new URL('../../assets/bouncer/guests.json', import.meta.url), 'utf8')), CAST = BODIES.filter(n => MAN.guests[n]);
/** `need`: 1 = HANDS NIGHT's atlases ('rl' + 'ph') · 2 = JACKET NIGHT's (the outfits: 'o') — the body, the props and a tint layer always */
const NEED = { rl: 1, ph: 1, o: 2 };
const packFiles = need => ['guests.json', ...CAST.flatMap(n => Object.entries(MAN.guests[n].atlas).filter(([a]) => !NEED[a] || (need & NEED[a])).map(([, file]) => file)), ...['street', 'door', 'rope'].filter(k => MAN.front && MAN.front[k]).map(k => MAN.front[k].file)].sort();
const packReqs = t => t.reqs.filter(r => /\/assets\/bouncer\//.test(r)).map(r => r.split('/').pop()).sort();
const snap = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };
const st = p => p.evaluate(() => { const s = window.__bn, R = s.R; return { state: s.state, t: R.t, ph: R.ph, i: R.i, n: R.n, score: R.score, strikes: R.strikes, streak: R.streak, ln: R.ln, rule: R.rule, ci: R.ci, queue: s.queue(), paused: s.paused }; });
/** the oracle's eyes (the page's own verdict) + "the door takes calls now" */
const eyes = p => p.evaluate(async () => { const N = await import('/js/games/bouncer/night.js'), E = await import('/js/games/bouncer/engine.js'); window.__right = () => N.verdict(window.__bn.R.N, window.__bn.R.i, window.__bn.R.rule); window.__can = () => window.__bn.state === 'run' && E.canCall(window.__bn.R); });
const sideX = (t, right) => (right ? t.w * 0.8 : t.w * 0.2);
/** hold the run still at a moment (the page's own freeze) */
const holdAt = (p, body) => p.evaluate(`window.__bn.hold = R => (${body})`);
const toDoor = async t => { await tapEl(t, '.bn-night .final-bar'); return waitFor(t.p, "window.__bn.state === 'run'"); };

if (want('load')) {
  const t = await open('seed=7');
  ok(await waitFor(t.p, READY), 'LOAD: the lab is up');
  const d = await t.p.evaluate(() => ({
    robots: document.querySelector('meta[name=robots]').content, state: window.__bn.state, links: document.querySelectorAll('a:not(.bn-sw)').length,
    panel: document.querySelector('.bn-panel').hidden, tab: (() => { const r = document.querySelector('.bn-tab').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })(),
    touchAction: getComputedStyle(document.querySelector('.bn-stage')).touchAction, select: getComputedStyle(document.querySelector('.bn-stage')).userSelect || getComputedStyle(document.querySelector('.bn-stage')).webkitUserSelect,
    viewport: document.querySelector('meta[name=viewport]').content, look: document.body.dataset.look || '', canv: [...document.querySelectorAll('.bn-stage canvas')].map(c => c.className),
    night: !document.querySelector('.bn-night').hidden && document.querySelector('.bn-night').textContent, info: window.__bn.view.info(),
  }));
  ok(d.robots === 'noindex, nofollow' && d.links === 0, 'LOAD: noindex, nofollow; the page links to nothing but its own switches');
  ok(d.state === 'night' && /TONIGHT/.test(d.night) && /THE HOUSE RULE/.test(d.night) && /OPEN THE DOOR/.test(d.night), 'LOAD: a phone that knows the game lands on TONIGHT (the weather, the props, THE HOUSE RULE, OPEN THE DOOR)');
  ok(d.panel && d.tab[0] === 0 && d.tab[1] === 0 && d.tab[2] >= 44 && d.tab[3] >= 44, `LOAD: the LAB tab is the top-left corner (${d.tab[2]} × ${d.tab[3]} pt of touch); THE PANEL IS CLOSED`);
  ok(d.touchAction === 'none' && d.select === 'none' && !/user-scalable/.test(d.viewport), `LOAD: the stage — touch-action ${d.touchAction}, user-select ${d.select}; the viewport keeps its zoom meta`);
  ok(d.canv.join() === 'bn-bg,bn-line,bn-door,bn-sign-c' && d.info.kind === 'sprite' && d.info.dpr === 2 && d.info.w === 780 && d.info.h === 1688, `LOAD: four canvases (the street · the line · the doorway's overlay · the sign's icons) — THE SPRITE VIEW, ${d.info.w} × ${d.info.h} @${d.info.dpr}`);
  // ZERO SERVER CALLS: every request is this site's own file (the guests' pack under /assets/bouncer/ among them) or a font
  const site = new URL(BASE).host, bad = t.reqs.filter(r => { const u = new URL(r.split(' ')[1]); return !r.startsWith('GET') || /\/api\//.test(u.pathname) || /firebase|googleapis\.com\/(?!css2)|gstatic\.com\/firebasejs/.test(u.href) || (u.host !== site && !/fonts\.(googleapis|gstatic)\.com/.test(u.host)); });
  ok(bad.length === 0 && t.reqs.length >= 10, `LOAD: ZERO SERVER CALLS — ${t.reqs.length} requests, all this site's own files + the fonts (${bad.slice(0, 2).join(' | ') || 'none else'})`);
  const mods = t.reqs.filter(r => /\/js\//.test(r)).map(r => new URL(r.split(' ')[1]).pathname).sort();
  ok(mods.join() === ['/js/audio/settings.js', '/js/games/bouncer/bot.js', '/js/games/bouncer/credits.js', '/js/games/bouncer/engine.js', '/js/games/bouncer/lab-read.js', '/js/games/bouncer/lab.js', '/js/games/bouncer/night.js', '/js/games/bouncer/sprites.js', '/js/games/bouncer/tuning.js', '/js/games/bouncer/view-grey.js', '/js/games/bouncer/view.js', '/js/games/lightsout/rng.js', '/js/ui/dom.js'].join(), `LOAD: thirteen modules, no more (${mods.length}) — no firebase.js, no app shell`);
  const other = t.reqs.map(r => new URL(r.split(' ')[1])).filter(u => u.host === site && !/^\/(js|css)\//.test(u.pathname) && !/^\/assets\/bouncer\//.test(u.pathname)).map(u => u.pathname).sort();
  ok(other.join() === '/assets/favicon-64.png,/bouncer-lab' || other.join() === '/bouncer-lab', `LOAD: besides its modules, its sheets and the guests' pack the page asks this site for nothing (${other.join(' ')})`);
  await tapEl(t, '.bn-tab'); await sleep(300);
  const pn = await t.p.evaluate(() => ({ hidden: document.querySelector('.bn-panel').hidden, text: document.querySelector('.bn-panel').textContent, state: window.__bn.state, sw: [...document.querySelectorAll('.bn-sw')].map(a => a.getBoundingClientRect().height) }));
  ok(!pn.hidden && pn.state === 'night', 'PANEL: a tap on the tab opens it — and starts no run');
  ok(/fps \d/.test(pn.text) && /frame p95/.test(pn.text) && /p99/.test(pn.text) && /over 20 ms/.test(pn.text) && /PRESS → DRAWN/.test(pn.text) && /seed 7 \(\?seed=\)/.test(pn.text) && /THE REPLAY LINE/.test(pn.text), 'PANEL: THE FEEL METER — fps, frame p95 / p99, frames over 20 ms, PRESS → DRAWN, the seed, THE REPLAY LINE');
  ok(/THE GUESTS: \d of 7 in the pack/.test(pn.text) && /the first load: \d+ files · [\d.]+ MB · \d+ ms/.test(pn.text) && /THE READABILITY TEST/.test(pn.text) && /the grey boxes \(B1\)/.test(pn.text) && /THE ART — CREDITS/.test(pn.text) && /Blender Studio/.test(pn.text) && /CC BY 4\.0/.test(pn.text) && /sketchfab\.com\/3d-models\//.test(pn.text), `PANEL: THE GUESTS — ${(/THE GUESTS:[^·]*·[^·]*·[^·]*·[^·]*/.exec(pn.text) || [''])[0].trim()}`);
  ok(/FORCE A HOUSE RULE/.test(pn.text) && /FORCE A PROP FAMILY/.test(pn.text) && /JUMP TO A RULE LAYER/.test(pn.text) && /SPEED ×/.test(pn.text) && pn.sw.length >= 30 && pn.sw.every(x => x >= 40), `PANEL: the seed, FORCE a house rule, FORCE a prop family, JUMP to a rule layer, speed × (${pn.sw.length} switches, each ≥ 40 pt)`);
  await snap(t, 'panel-390');
  noErrors(t, 'LOAD');
  await t.close();
  // the switches reach the engine
  const f = await open('seed=7&house=pairs&family=jacket&layer=3&speed=150&clock=1');
  ok(await waitFor(f.p, READY), 'SWITCHES: the page');
  const c = await f.p.evaluate(() => { const s = window.__bn, N = s.R.N; return { house: N.house, family: N.family, from: s.conf.T.from, speed: s.conf.T.speedPct, mode: s.conf.mode, i: s.R.i, mark: document.querySelector('.bn-sign-m').textContent, words: document.querySelector('.bn-sign-w').textContent }; });
  ok(c.house === 1 && c.family === 2 && c.speed === 150 && c.mode === 1 && c.from >= 20 && c.i === c.from && c.mark === '2' && c.words.length > 3, `SWITCHES: ?house=pairs&family=jacket&layer=3&speed=150&clock=1 → PAIRS ALL NIGHT on JACKET NIGHT, from guest ${c.from}, 150 %, the match clock; the sign's mark "${c.mark}"`);
  await f.close();
}

if (want('pack')) {
  // ---- LOADING THE GUESTS…: the pack's files are held back — the cards wait, the line says so
  let release; const gate = new Promise(r => { release = r; });
  const t = await open('seed=7&house=plain&family=wrist', { gate });
  ok(await waitFor(t.p, "!!window.__bn && window.__bn.state === 'load'", 15000), 'PACK: before the guests are in the lab is LOADING');
  const ld = await t.p.evaluate(() => ({ hidden: document.querySelector('.bn-load').hidden, text: document.querySelector('.bn-load-t').textContent, bar: !!document.querySelector('.bn-load-bar > i'), cards: [...document.querySelectorAll('.bn-card')].every(c => c.hidden), shade: !document.querySelector('.bn-shade').hidden, kind: window.__bn.view.info().kind, pack: window.__bn.sprites.state }));
  ok(!ld.hidden && ld.text === 'LOADING THE GUESTS…' && ld.bar && ld.cards && ld.shade && ld.kind === 'sprite' && ld.pack === 'loading', `PACK: "${ld.text}" + a thin bar; no card yet (the cards wait for the pack)`);
  release();
  ok(await waitFor(t.p, READY) && (await st(t.p)).state === 'night', 'PACK: the guests are in → TONIGHT');
  const pi = await t.p.evaluate(() => ({ ...window.__bn.packInfo(), loadHidden: document.querySelector('.bn-load').hidden, note: document.querySelector('.bn-night-note').hidden }));
  console.log(`     THE FIRST LOAD: ${pi.firstFiles} files · ${(pi.firstBytes / 1048576).toFixed(2)} MB · ${pi.firstMs} ms (held ~ by the test's gate) · ≈ ${pi.decodedMB} MB decoded · guests: ${pi.guests.join(' ')}${pi.missing.length ? ` · NOT in the pack: ${pi.missing.join(' ')}` : ''} · the front: street ${pi.front.street} · door ${pi.front.door} · rope ${pi.front.rope}`);
  ok(pi.state === 'ready' && pi.loadHidden && pi.note && pi.guests.join() === CAST.join() && pi.firstFiles === packFiles(0).length && pi.firstBytes > 100000, `PACK: ready — ${pi.guests.length} of 7 guests, ${pi.firstFiles} files, ${(pi.firstBytes / 1048576).toFixed(2)} MB`);
  ok(packReqs(t).join() === packFiles(0).join(), `PACK: a night that is neither HANDS nor JACKET night asks for guests.json + each guest's body + props atlas (+ a tint layer, + THE FRONT) — ${packReqs(t).length} files, none of HANDS NIGHT's or JACKET NIGHT's (${packReqs(t).filter(x => /-(rl|ph|o)\./.test(x)).join(' ') || 'none'})`);
  ok(t.bad.length === 0, `PACK: no 404 (${t.bad[0] || 'clean'})`);
  // the guests are DRAWN: the door opens, a guest stands at the rope — the line's canvas holds a rope guest's worth of solid pixels
  await holdAt(t.p, 'R.ph === 2 && R.wn < R.win - 6 && R.i >= 1');
  ok(await toDoor(t) && await waitFor(t.p, 'window.__bn.paused', 60000), 'PACK: the door, a guest at the rope');
  await sleep(120);
  const drawn = await ink(t.p), at = await t.p.evaluate(() => { const i = window.__bn.view.info(); return { yh: i.yh, k: i.k, dpr: i.dpr, signB: i.signB }; });
  ok(drawn.n > drawn.w * drawn.h * 0.08 && drawn.top / at.dpr > at.signB && drawn.top / at.dpr < at.yh - 0.2 * at.k, `PACK: the guests are DRAWN — ${(drawn.n * 100 / (drawn.w * drawn.h)).toFixed(0)} % of the line is solid, the highest pixel ${(drawn.top / at.dpr).toFixed(0)} pt (under the sign's ${at.signB}, over the horizon's ${at.yh.toFixed(0)})`);
  await snap(t, 'pack-rope-390');
  // HANDS NIGHT comes up later: only its own atlases are fetched then
  const n0 = t.reqs.length;
  await t.p.evaluate(async () => { const S = await import('/js/games/bouncer/sprites.js'); await S.loadPack(window.__bn.sprites, S.NEED_HANDS); });
  const extra = t.reqs.slice(n0).filter(r => /\/assets\/bouncer\//.test(r)).map(r => r.split('/').pop()).sort(), wantExtra = packFiles(1).filter(x => !packFiles(0).includes(x));
  ok(extra.join() === wantExtra.join() && extra.length >= CAST.length && (await t.p.evaluate(() => window.__bn.packInfo().hands)), `PACK: when HANDS NIGHT comes up it fetches its two atlases a guest, nothing twice (${extra.length} files)`);
  // … and JACKET NIGHT its outfits (the guests whose outfits are packed — none yet is fine: then nothing is asked for)
  const n1 = t.reqs.length;
  await t.p.evaluate(async () => { const S = await import('/js/games/bouncer/sprites.js'); await S.loadPack(window.__bn.sprites, S.NEED_JACKET); });
  const extra2 = t.reqs.slice(n1).filter(r => /\/assets\/bouncer\//.test(r)).map(r => r.split('/').pop()).sort(), wantExtra2 = packFiles(3).filter(x => !packFiles(1).includes(x)), pj = await t.p.evaluate(() => window.__bn.packInfo());
  ok(extra2.join() === wantExtra2.join() && pj.jacket && pj.state === 'ready', `PACK: when JACKET NIGHT comes up it fetches the outfits' atlases (${extra2.length} — ${pj.outfits.join(' ') || 'no guest\'s outfits are packed yet'}); the tinted copies made at load: ${pj.tints.join(', ') || 'no guest has a tint layer yet'}`);
  noErrors(t, 'PACK');
  await t.close();
  // a page that OPENS on hands night asks for everything at once
  const hn = await open('seed=7&house=plain&family=hands');
  ok(await waitFor(hn.p, READY), 'PACK (HANDS NIGHT): the lab');
  const hp = await hn.p.evaluate(() => window.__bn.packInfo());
  console.log(`     HANDS NIGHT's first load: ${hp.firstFiles} files · ${(hp.firstBytes / 1048576).toFixed(2)} MB · ${hp.firstMs} ms · ≈ ${hp.decodedMB} MB decoded`);
  ok(packReqs(hn).join() === packFiles(1).join() && hp.hands && !hp.jacket && hn.bad.length === 0, `PACK (HANDS NIGHT): guests.json + the body, the props and HANDS NIGHT's two atlases a guest (${packReqs(hn).length} files); no 404`);
  noErrors(hn, 'PACK (HANDS NIGHT)');
  await hn.close();
  // a page that OPENS on jacket night: the outfits with the rest
  const jn = await open('seed=7&house=plain&family=jacket');
  ok(await waitFor(jn.p, READY), 'PACK (JACKET NIGHT): the lab');
  const jp = await jn.p.evaluate(() => window.__bn.packInfo());
  ok(packReqs(jn).join() === packFiles(2).join() && jp.jacket && !jp.hands && jn.bad.length === 0, `PACK (JACKET NIGHT): guests.json + the body, the props and the outfits (${packReqs(jn).length} files; outfits packed for: ${jp.outfits.join(' ') || 'nobody yet'}); no 404`);
  noErrors(jn, 'PACK (JACKET NIGHT)');
  await jn.close();
  // an honest first-load time (nothing held): three fresh pages, the median
  const times = [];
  for (let k = 0; k < 3; k++) { const u = await open('seed=7&house=plain&family=wrist'); await waitFor(u.p, READY); times.push(await u.p.evaluate(() => window.__bn.packInfo().firstMs)); await u.close(); }
  times.sort((a, c) => a - c);
  console.log(`     THE FIRST LOAD, nothing held (a local server, three fresh pages): ${times.join(' · ')} ms — the median ${times[1]} ms`);
  // ---- THE TINT LAYER + THE OUTFITS, on a manifest that HAS them (the real pack may not yet): the first guest's body atlas stands in
  // for its 't' and 'o' atlases, every body frame gets its '+tee', the two idle frames their four outfits
  const fake = JSON.parse(JSON.stringify(MAN)), fg = fake.guests[CAST[0]], COLS = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff'];
  const hadLayers = !!(fg.tint || fg.atlas.o);
  if (!hadLayers) {
    fg.atlas.t = fg.atlas.a; fg.atlas.o = fg.atlas.a; fg.tint = { key: 'tee', colours: COLS };
    for (const k of FRAME_KEYS) if (fg.sprites[k] && fg.sprites[k][0] === 'a') fg.sprites[layerKey(k, 'tee')] = ['t', ...fg.sprites[k].slice(1)];
    for (const o of OUTFIT_KEYS) for (const k of OUTFIT_FRAMES) if (fg.sprites[k]) fg.sprites[layerKey(k, o)] = ['o', ...fg.sprites[k].slice(1)];
    const ly = await open('read', { man: fake });
    ok(await waitFor(ly.p, READ_UP), 'LAYERS: the test page on a pack with a tint layer + outfits');
    const lr = await ly.p.evaluate(async name => {
      const T = await import('/js/games/bouncer/tuning.js'), NT = await import('/js/games/bouncer/night.js');
      const v = window.__bn.view, P = window.__bn.sprites, N = NT.createNight(), c = document.querySelector('.bn-line'), i = v.info(), b = T.BODIES.indexOf(name);
      // the middle of the chest (1.15 m up, on the guest's own axis) at the rope
      const at = () => [...c.getContext('2d').getImageData((i.W * i.dpr) >> 1, Math.round((i.yh + 0.1 * i.k) * i.dpr), 1, 1).data];
      const show = (hue, p) => { N.gF[0] = 0; N.gL0[0] = b | (hue << 3); N.gP0[0] = p; N.gT0[0] = 0; v.pose(N, 0, 1); return at(); };
      return { info: window.__bn.packInfo(), nt: P.NT[b], red: show(0, 0), green: show(1, 0), wrap: show(5, 0), fourth: show(3, 0), hoodie: show(0, 1 << T.P_HOODIE), answers: document.querySelectorAll('.bn-ans').length, words: [...document.querySelectorAll('.bn-ans')].map(x => x.textContent) };
    }, CAST[0]);
    ok(lr.info.tints.join() === `${CAST[0]} × 2` && lr.nt === 2 && lr.info.outfits.join() === CAST[0] && lr.info.jacket, `LAYERS: the tinted copies are made at load — ${lr.info.tints.join()} (five colours given: at most two kept); the outfits' atlas is in`);
    ok(lr.red[3] > 200 && lr.red[0] > 30 && lr.red[1] < 12 && lr.red[2] < 12 && lr.green[1] > 30 && lr.green[0] < 12 && lr.green[2] < 12, `LAYERS: the tint layer is drawn over the body in the guest's colour — hue 0 → rgb(${lr.red.slice(0, 3)}) (colours[0], red) · hue 1 → rgb(${lr.green.slice(0, 3)}) (green)`);
    ok(lr.wrap.join() === lr.green.join() && lr.fourth[0] > 30 && lr.fourth[1] > 30 && lr.fourth[2] < 12, `LAYERS: colours[hue % n] — hue 5 wears colours[1] again; hue 3 the fourth (yellow: rgb(${lr.fourth.slice(0, 3)}))`);
    ok(lr.hoodie[3] > 200 && (lr.hoodie[1] > 14 || lr.hoodie[2] > 14) && lr.hoodie.join() !== lr.red.join(), `LAYERS: an outfit's overlay is drawn OVER the tint (the body's own colours are back: rgb(${lr.hoodie.slice(0, 3)}))`);
    ok(lr.answers === 22 && ['LEATHER JACKET', 'HOODIE', 'HAWAIIAN SHIRT', 'TRACKSUIT'].every(x => lr.words.includes(x)), 'LAYERS: THE READABILITY TEST asks about the four outfits once a guest has them (22 answers)');
    noErrors(ly, 'LAYERS');
    await ly.close();
    // … and a JACKET NIGHT plays on it: a guest in an outfit walks up + leaves on their idle frame — no frame is asked for that is not there
    const lj = await open('seed=7&house=plain&family=jacket&bot=ace&auto=1', { man: fake });
    ok(await waitFor(lj.p, READY) && await waitFor(lj.p, "window.__bn.state === 'run' && window.__bn.R.n >= 12", 60000), 'LAYERS: a bot works the door on JACKET NIGHT (12 guests judged)');
    const lp = await lj.p.evaluate(() => { const R = window.__bn.R, N = R.N; let worn = 0; for (let i = 0; i < 64; i++) if (N.gP0[i] & 0xf0) worn++; return { worn, jacket: window.__bn.packInfo().jacket, kind: window.__bn.view.info().kind }; });
    ok(lp.worn > 10 && lp.jacket && lp.kind === 'sprite', `LAYERS: the line wears outfits (${lp.worn} of the 64 in the ring), the sprite view draws them`);
    noErrors(lj, 'LAYERS (JACKET NIGHT)');
    await lj.close();
  } else console.log('     (LAYERS: the real pack holds a tint layer / outfits now — the stand-in manifest is not needed; the pack sections above cover it)');
  // a pack that does not load: the lab says so and plays with the grey boxes
  const fl = await open('seed=7&house=plain', { block: /\/assets\/bouncer\/guests\.json/ });
  ok(await waitFor(fl.p, READY), 'PACK (no pack): the lab still opens');
  const fd = await fl.p.evaluate(() => ({ state: window.__bn.state, kind: window.__bn.view.info().kind, pack: window.__bn.sprites.state, note: !document.querySelector('.bn-night-note').hidden && document.querySelector('.bn-night-note').textContent, canv: [...document.querySelectorAll('.bn-stage canvas')].map(c => c.className).join() }));
  ok(fd.state === 'night' && fd.kind === 'grey' && fd.pack === 'failed' && /did not load/.test(fd.note || '') && fd.canv === 'bn-bg,bn-line,bn-sign-c', `PACK (no pack): it says so on TONIGHT ("${fd.note}") and the grey boxes play`);
  await tapEl(fl, '.bn-tab');
  ok(await waitFor(fl.p, "/THE GUESTS: ✕ the pack did not load/.test(document.querySelector('.bn-pack').textContent)", 4000), 'PACK (no pack): the panel says so too');
  await tapEl(fl, '.bn-tab');
  await holdAt(fl.p, 'R.ph === 2 && R.wn < R.win - 6 && R.i >= 1');
  ok(await toDoor(fl) && await waitFor(fl.p, 'window.__bn.paused', 60000) && (await ink(fl.p)).n > 20000, 'PACK (no pack): the door opens on the grey boxes — a run plays');
  ok(fl.errs.length === 0, `PACK (no pack): no page error (${fl.errs[0] || 'clean'})`);
  await fl.close();
}

if (want('grey')) {
  // `?grey` = B1's view as it was
  const t = await open('seed=7&house=plain&grey');
  ok(await waitFor(t.p, READY), 'GREY: the lab');
  const d = await t.p.evaluate(() => ({ info: window.__bn.view.info(), canv: [...document.querySelectorAll('.bn-stage canvas')].map(c => c.className).join(), pack: window.__bn.sprites.state, state: window.__bn.state }));
  const u = Math.min((844 - d.info.signB) / 89, 390 / 54);
  ok(d.info.kind === 'grey' && d.canv === 'bn-bg,bn-line,bn-sign-c' && d.state === 'night', 'GREY: ?grey = the grey-box view — B1\'s three canvases');
  ok(Math.abs(d.info.u - u) < 0.001 && Math.abs(d.info.head - (844 - 72 * u)) < 0.01 && Math.abs(d.info.hor - (d.info.head - 6 * u)) < 0.01 && Math.abs(d.info.rope - (d.info.head + 57 * u)) < 0.01, `GREY: B1's layout as it was — a figure unit ${d.info.u.toFixed(2)} pt, the head at ${d.info.head.toFixed(0)}, the horizon at ${d.info.hor.toFixed(0)}`);
  ok(packReqs(t).length === 0 && d.pack === 'idle', 'GREY: it asks for no pack (not one file under /assets/bouncer/)');
  await holdAt(t.p, 'R.ph === 2 && R.wn < R.win - 6 && R.i >= 2');
  ok(await toDoor(t) && await waitFor(t.p, 'window.__bn.paused', 60000), 'GREY: the door, a guest at the rope');
  await sleep(120);
  const g = await ink(t.p);
  ok(g.n > 30000 && g.top / 2 >= d.info.signB - 4 && g.top / 2 < d.info.head + 2, `GREY: it still DRAWS — the block figures (${g.n} solid pixels; the highest at ${(g.top / 2).toFixed(0)} pt: between the sign's bottom ${d.info.signB} and the head line ${d.info.head.toFixed(0)})`);
  await snap(t, 'grey-390');
  await tapEl(t, '.bn-tab');
  ok(await waitFor(t.p, "/THE GUESTS: the grey boxes \\(\\?grey\\)/.test(document.querySelector('.bn-pack').textContent)", 4000), 'GREY: the panel names it');
  noErrors(t, 'GREY');
  await t.close();
}

if (want('read')) {
  // THE READABILITY TEST: ONE guest flashed, then the grid — a round by real taps; the tally on this phone
  const t = await open('read&ms=600');
  ok(await waitFor(t.p, READ_UP), 'READ: the test is up (the whole pack is in)');
  const up = await t.p.evaluate(() => { const box = s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }; return { top: box('.bn-read-top'), go: box('.bn-read-go .final-bar'), modes: [...document.querySelectorAll('.bn-read-mode')].map(b => [b.textContent, b.getBoundingClientRect().height, b.getAttribute('aria-pressed')]), hud: !!document.querySelector('.bn-hud'), k: window.__bn.view.info().k, signB: window.__bn.view.info().signB, pack: window.__bn.packInfo(), sub: document.querySelector('.bn-read-s').textContent, bn: Object.keys(window.__bn).join() }; });
  ok(up.top[1] === 56 && up.top[3] === 152 && up.signB === 208 && Math.abs(up.k - Math.min((844 - 208) / 1.51, 390 / 0.92)) < 0.01, `READ: its top box sits where the rule sign does (to ${up.signB} pt) — the guest is the size the game shows (k = ${up.k.toFixed(1)} pt a metre)`);
  ok(!up.hud && up.go[3] >= 44 && up.modes.length === 2 && up.modes.every(m => m[1] >= 44) && up.modes[0][0] === '● AT THE ROPE' && up.modes[0][2] === 'true' && up.modes[1][0] === 'AS THE NEXT GUEST' && /600 ms a guest · 0 right of 0 shown/.test(up.sub), `READ: no run, no HUD — START, AT THE ROPE (on: a mark + its frame) / AS THE NEXT GUEST, "${up.sub}"`);
  ok(up.pack.hands && up.pack.jacket && packReqs(t).join() === packFiles(3).join() && t.bad.length === 0, `READ: it loads the whole pack (every prop can come up) — ${packReqs(t).length} files, no 404`);
  const mods = t.reqs.filter(r => /\/js\//.test(r)).map(r => new URL(r.split(' ')[1]).pathname);
  ok(mods.includes('/js/games/bouncer/lab-read.js') && mods.length === 13, `READ: the lab's own thirteen modules, no more (${mods.length})`);
  const empty = await ink(t.p);
  await tapEl(t, '.bn-read-go .final-bar');
  ok(await waitFor(t.p, "window.__bn.read.phase === 'show'", 5000), 'READ: START → WATCH… → the guest is up');
  const shown = await ink(t.p), cur = await t.p.evaluate(() => window.__bn.read.cur);
  await snap(t, 'read-flash-390');
  ok(shown.n > empty.n + 60000 && CAST.includes(cur.body), `READ: ONE guest at the rope (${cur.body} + ${cur.prop}): ${shown.n - empty.n} solid pixels more than the empty street`);
  ok(await waitFor(t.p, "window.__bn.read.phase === 'ask'", 5000), 'READ: after the flash the guest is gone, the answers are up');
  const ask = await ink(t.p), grid = await t.p.evaluate(() => { const g = document.querySelector('.bn-read-grid'), r = g.getBoundingClientRect(), bs = [...g.querySelectorAll('.bn-ans')]; return { hidden: g.hidden, r: [r.left, r.top, r.right, r.bottom], n: bs.length, minH: Math.min(...bs.map(x => x.getBoundingClientRect().height)), minW: Math.min(...bs.map(x => x.getBoundingClientRect().width)), words: bs.map(x => x.textContent), fit: bs.every(x => x.scrollWidth <= x.clientWidth + 1), tag: bs.every(x => x.tagName === 'BUTTON') }; });
  // (a few hundred edge pixels may differ: the first read moves the canvas off the GPU, whose edges are drawn a little otherwise)
  ok(ask.n <= empty.n + 2000, `READ: nobody is left on the street (${ask.n} solid pixels — the empty street's ${empty.n}; a guest is ${shown.n - empty.n})`);
  const nOut = CAST.some(n => MAN.guests[n].atlas.o) ? 4 : 0;   // (the four outfits join the answers once a guest's overlays are packed)
  ok(!grid.hidden && grid.n === 18 + nOut && grid.tag && grid.minH >= 44 && grid.minW >= 80 && grid.fit && grid.words.includes('NOTHING') && grid.words.includes('UMBRELLA') && grid.words.includes('VIP BAND') && grid.words.includes('HOODIE') === (nOut > 0) && grid.r[0] >= 0 && grid.r[2] <= 390 && grid.r[3] <= 844 && grid.r[1] >= 208, `READ: ${grid.n} answers — the ${17 + nOut} props the pack can show, as words, + NOTHING — real buttons, each ≥ ${grid.minH.toFixed(0)} pt tall, inside the screen`);
  await snap(t, 'read-grid-390');
  // a RIGHT answer by a real tap
  await tapEl(t, `.bn-ans[data-k="${cur.prop}"]`);
  ok(await waitFor(t.p, "window.__bn.read.phase === 'mark'", 3000), 'READ: a tap on an answer');
  const r1 = await t.p.evaluate(k => ({ cls: document.querySelector(`.bn-ans[data-k="${k}"]`).className, mark: getComputedStyle(document.querySelector(`.bn-ans[data-k="${k}"]`), '::after').content, wrongs: document.querySelectorAll('.bn-ans.is-wrong').length, store: JSON.parse(localStorage.getItem('bn:read:v1')), sub: document.querySelector('.bn-read-s').textContent }), cur.prop);
  ok(/is-right/.test(r1.cls) && /✓/.test(r1.mark) && r1.wrongs === 0, `READ: the right answer = green + its mark (${r1.mark})`);
  ok(r1.store && r1.store.v === 1 && JSON.stringify(r1.store.rope[`${cur.prop}|${cur.body}`]) === '[1,1]' && Object.keys(r1.store.next).length === 0 && /1 right of 1 shown/.test(r1.sub), `READ: the tally is on this phone — bn:read:v1 · rope · ${cur.prop}|${cur.body} = 1 shown, 1 right`);
  await snap(t, 'read-right-390');
  // the next round comes by itself; a WRONG answer
  ok(await waitFor(t.p, "window.__bn.read.phase === 'ask' && window.__bn.read.round === 2", 8000), 'READ: the next round comes by itself');
  const cur2 = await t.p.evaluate(() => window.__bn.read.cur), wrongK = cur2.prop === 'nothing' ? 'cap' : 'nothing';
  ok(`${cur2.prop}|${cur2.body}` !== `${cur.prop}|${cur.body}`, `READ: another cell (${cur2.body} + ${cur2.prop}): the one shown least comes next`);
  await tapEl(t, `.bn-ans[data-k="${wrongK}"]`);
  await waitFor(t.p, "window.__bn.read.phase === 'mark'", 3000);
  const r2 = await t.p.evaluate(([k, w]) => ({ right: document.querySelector(`.bn-ans[data-k="${k}"]`).className, wrong: document.querySelector(`.bn-ans[data-k="${w}"]`).className, mark: getComputedStyle(document.querySelector(`.bn-ans[data-k="${w}"]`), '::after').content, store: JSON.parse(localStorage.getItem('bn:read:v1')) }), [cur2.prop, wrongK]);
  ok(/is-wrong/.test(r2.wrong) && /✕/.test(r2.mark) && /is-right/.test(r2.right) && JSON.stringify(r2.store.rope[`${cur2.prop}|${cur2.body}`]) === '[1,0]', `READ: a wrong answer = red + its mark (${r2.mark}); the right one is marked too; the cell = 1 shown, 0 right`);
  await snap(t, 'read-wrong-390');
  // AS THE NEXT GUEST: the guest stands at the NEXT spot, behind a plain guest at the rope
  await tapEl(t, '.bn-read-mode[data-mode="next"]');
  ok(await waitFor(t.p, "window.__bn.read.mode === 'next' && window.__bn.read.phase === 'idle'", 3000), 'READ: AS THE NEXT GUEST');
  await tapEl(t, '.bn-read-go .final-bar');
  ok(await waitFor(t.p, "window.__bn.read.phase === 'cue'", 3000), 'READ (next): WATCH…');
  const cue = await ink(t.p);
  ok(await waitFor(t.p, "window.__bn.read.phase === 'show'", 5000), 'READ (next): the guest is up');
  const two = await ink(t.p);
  await snap(t, 'read-next-390');
  ok(cue.n > empty.n + 60000 && two.n > cue.n + 4000, `READ (next): a plain guest waits at the rope (${cue.n - empty.n} pixels), the test's guest comes up at the NEXT spot behind (${two.n - cue.n} more)`);
  await waitFor(t.p, "window.__bn.read.phase === 'ask'", 5000);
  const cur3 = await t.p.evaluate(() => window.__bn.read.cur);
  await tapEl(t, `.bn-ans[data-k="${cur3.prop}"]`);
  await waitFor(t.p, "window.__bn.read.phase === 'mark'", 3000);
  ok(JSON.stringify((await t.p.evaluate(() => JSON.parse(localStorage.getItem('bn:read:v1')))).next[`${cur3.prop}|${cur3.body}`]) === '[1,1]', 'READ (next): its own table');
  // THE TALLY: rows = the props, columns = the seven guests; a low cell is framed + "!"; COPY; RESET
  await tapEl(t, '.bn-read-mode[data-mode="rope"]');
  await waitFor(t.p, "window.__bn.read.mode === 'rope'", 3000);
  await tapEl(t, '.bn-read-tools button');
  ok(await waitFor(t.p, "!document.querySelector('.bn-read-tally').hidden", 3000), 'READ: THE TALLY opens');
  const tb = await t.p.evaluate(() => { const rows = [...document.querySelectorAll('.bn-read-table tr')]; return { rows: rows.length, cols: rows[0].children.length, head: [...rows[0].children].map(c => c.textContent).join(' '), low: [...document.querySelectorAll('.bn-read-table td.is-low')].map(c => c.textContent), cells: rows.slice(1).map(r => [...r.children].map(c => c.textContent)), btns: [...document.querySelectorAll('.bn-read-btns button')].map(x => [x.textContent, x.getBoundingClientRect().height]) }; });
  const cellOf = (prop, body) => tb.cells.find(r => r[0] === prop)[1 + BODIES.indexOf(body)];
  ok(tb.rows === 19 + nOut && tb.cols === 8 && /snow rain vict elli rex jay phil/.test(tb.head) && cellOf(cur.prop, cur.body) === '1/1' && cellOf(cur2.prop, cur2.body) === '0/1!' && tb.low.join() === '0/1!', `READ: the table — a row an answer × the seven guests; ${cur.body} + ${cur.prop} = 1/1; ${cur2.body} + ${cur2.prop} = 0/1! (under 70 %: framed + "!")`);
  ok((!CAST.includes('victoria') || cellOf('cap', 'victoria') === '—') && BODIES.filter(n => !CAST.includes(n)).every(n => cellOf('cap', n) === '·') && tb.btns.map(x => x[0]).join() === 'CLOSE,COPY,RESET' && tb.btns.every(x => x[1] >= 44), 'READ: a banned pair shows "—" (victoria never wears a cap), a guest not in the pack "·"; CLOSE · COPY · RESET');
  await snap(t, 'read-tally-390');
  await t.p.evaluate(() => [...document.querySelectorAll('.bn-read-btns button')][1].click());
  ok(await waitFor(t.p, "!document.querySelector('.bn-read-tally textarea').hidden && /THE READABILITY TEST · 600 ms · AT THE ROPE/.test(document.querySelector('.bn-read-tally textarea').value) && /AS THE NEXT GUEST/.test(document.querySelector('.bn-read-tally textarea').value)", 3000), 'READ: COPY — the table as text (both positions), shown for a phone that refuses the clipboard');
  const txt = await t.p.evaluate(() => document.querySelector('.bn-read-tally textarea').value);
  ok(txt.split('\n').filter(l => /^(cap|nothing|umbrella|vip)\s/.test(l)).length === 8 && new RegExp(`^${cur.prop}\\s.*1/1`, 'm').test(txt), 'READ: the text holds a row a prop, a column a guest');
  await t.p.evaluate(() => [...document.querySelectorAll('.bn-read-btns button')][2].click());
  ok(await t.p.evaluate(() => { const s = JSON.parse(localStorage.getItem('bn:read:v1')); return Object.keys(s.rope).length === 0 && Object.keys(s.next).length === 0 && document.querySelectorAll('.bn-read-table td.is-low').length === 0; }), 'READ: RESET empties the tally');
  // never a banned pair, never a guest who is not in the pack: 60 rounds of the test's own picker
  const picks = await t.p.evaluate(async () => { const T = await import('/js/games/bouncer/tuning.js'); document.querySelector('.bn-read-btns button').click(); const out = []; for (let k = 0; k < 60; k++) { document.querySelector('.bn-read-mode[data-mode="next"]').click(); document.querySelector('.bn-read-mode[data-mode="rope"]').click(); document.querySelector('.bn-read-go .final-bar').click(); const c = window.__bn.read.cur, b = T.BODIES.indexOf(c.body), p = T.PROPS.findIndex(x => x.id === c.prop); out.push([c.body, c.prop, p >= 0 && (T.BAN[b] & (1 << p)) !== 0]); } return out; });
  ok(picks.length === 60 && picks.every(x => CAST.includes(x[0]) && !x[2]) && new Set(picks.map(x => x[1])).size >= 8, `READ: 60 picks — never a pair THE BAN TABLE forbids, only guests in the pack, ${new Set(picks.map(x => x[1])).size} different props`);
  const site = new URL(BASE).host, bad = t.reqs.filter(r => { const u = new URL(r.split(' ')[1]); return !r.startsWith('GET') || /\/api\//.test(u.pathname) || /firebase/.test(u.href) || (u.host !== site && !/fonts\.(googleapis|gstatic)\.com/.test(u.host)); });
  ok(bad.length === 0, `READ: ZERO SERVER CALLS (${bad[0] || 'none'})`);
  noErrors(t, 'READ');
  await t.close();
}

if (want('cards')) {
  // a first-ever visit: HOW TO PLAY
  const t = await open('seed=11', { how: true });
  ok(await waitFor(t.p, READY), 'CARDS: the lab (a first-ever visit)');
  const how = await t.p.evaluate(() => { const c = document.querySelector('.bn-how'), r = c.getBoundingClientRect(), box = c.querySelector('input').getBoundingClientRect(), lab = c.querySelector('label').getBoundingClientRect(); return { state: window.__bn.state, text: c.textContent, r: [r.left, r.top, r.right, r.bottom], rows: c.querySelectorAll('.bn-how-row').length, pics: c.querySelectorAll('.bn-how-pic').length, lab: lab.height, font: parseFloat(getComputedStyle(c.querySelector('label')).fontSize), box: box.width }; });
  ok(how.state === 'how' && how.rows === 4 && how.pics === 4 && /TAP A HALF/.test(how.text) && /THE SIGN IS THE RULE/.test(how.text) && /THE GOLD STAR/.test(how.text) && /REMEMBER THE TROUBLEMAKER/.test(how.text) && /3 STRIKES/.test(how.text), 'HOW TO PLAY: four picture rows — the halves, the sign, the VIP star, remember the troublemaker — + three strikes');
  ok(/Don’t show again/.test(how.text) && how.lab >= 44 && how.font >= 16 && how.r[0] >= 0 && how.r[1] >= 0 && how.r[2] <= 390 && how.r[3] <= 844, `HOW TO PLAY: OK + "Don't show again" (${how.lab} pt of touch, ${how.font} px); the card is inside the screen`);
  await snap(t, 'how-390');
  await tapEl(t, '.bn-how .final-bar');
  ok(await waitFor(t.p, "window.__bn.state === 'night'") && await t.p.evaluate(() => localStorage.getItem('bn:how:off')) === null, 'HOW TO PLAY: OK without the box → TONIGHT; nothing kept (it shows again next time)');
  await t.close();
  const u = await open('seed=11', { how: true });
  await waitFor(u.p, READY);
  await tapEl(u, '.bn-how-skip input'); await tapEl(u, '.bn-how .final-bar');
  ok(await waitFor(u.p, "window.__bn.state === 'night'") && await u.p.evaluate(() => localStorage.getItem('bn:how:off')) === '1', 'HOW TO PLAY: the box ticked + OK → kept on this device');
  await u.p.reload({ waitUntil: 'load' });
  ok(await waitFor(u.p, READY) && (await st(u.p)).state === 'night', 'HOW TO PLAY: the next visit starts at TONIGHT');
  // TONIGHT → the door: BANNED TONIGHT for 2 s, no tap counts in it, then the line walks
  const n = await u.p.evaluate(() => { const c = document.querySelector('.bn-night'), N = window.__bn.R.N; return { text: c.textContent, house: N.house, nban: N.nban, mark: c.querySelector('.bn-night-mark').textContent, ph: window.__bn.R.ph }; });
  ok(n.house >= 1 && n.mark.length >= 1 && /THE WEATHER/.test(n.text) && /RULES ARE ABOUT/.test(n.text) && /NIGHT/.test(n.text), `TONIGHT: the weather · the props the rules read · THE HOUSE RULE with its mark "${n.mark}"`);
  await snap(u, 'night-390');
  ok(await toDoor(u), 'TONIGHT: OPEN THE DOOR');
  await sleep(500);
  const ban = await u.p.evaluate(() => { const el = document.querySelector('.bn-banned'); return { hidden: el.hidden, text: el.textContent, ph: window.__bn.R.ph, t: window.__bn.R.t }; });
  ok(!ban.hidden && ban.ph === 0 && /BANNED TONIGHT/.test(ban.text) && /ALWAYS TURN THEM AWAY/.test(ban.text) && / \+ /.test(ban.text), `BANNED TONIGHT: the troublemaker is up — "${ban.text.replace(/BANNED TONIGHT|REMEMBER.*/g, '').trim()}" (TWO traits)`);
  await snap(u, 'banned-390');
  await tap(u, 300, 500); await tap(u, 90, 500);
  ok(await waitFor(u.p, 'window.__bn.R.ph === 1 || window.__bn.R.ph === 2') && await u.p.evaluate(() => window.__bn.R.t >= 120 && window.__bn.R.ln === 0 && window.__bn.R.strikes === 0 && document.querySelector('.bn-banned').hidden), 'BANNED TONIGHT: 2 s, a tap in it does nothing, then it is gone for the whole run');
  noErrors(u, 'CARDS');
  await u.close();
}

if (want('input')) {
  const t = await open('seed=21&house=plain');
  ok(await waitFor(t.p, READY) && await toDoor(t), 'INPUT: the door is open');
  await eyes(t.p);
  ok(await waitFor(t.p, 'window.__can()'), 'INPUT: a guest can be called');
  // six right calls by a REAL THUMB, each on its own half
  const sides = [];
  for (let k = 0; k < 6; k++) {
    await waitFor(t.p, 'window.__can() && window.__bn.queue() === 0');
    const a = await st(t.p), right = await t.p.evaluate(() => window.__right());
    await tap(t, sideX(t, right), 600);
    ok(await waitFor(t.p, `window.__bn.R.ln === ${a.ln + 1}`, 4000), `INPUT: tap ${k + 1} on the ${right ? 'RIGHT' : 'LEFT'} half = ${right ? 'LET IN' : 'TURN AWAY'}`);
    const c = await st(t.p), log = await t.p.evaluate(() => [...window.__bn.R.log.subarray(window.__bn.R.ln * 3 - 3, window.__bn.R.ln * 3)]);
    sides.push(right);
    if (k === 0) ok(log[0] === a.i && log[1] === (right ? 2 : 1) && c.score > a.score && c.strikes === 0 && c.i === a.i + 1, `INPUT: the call = guest ${log[0]} · side ${log[1]} · tick ${log[2]}; the score rose, the next guest stepped up`);
  }
  ok(sides.includes(1) && sides.includes(0), 'INPUT: both halves were used');
  const m = await t.p.evaluate(() => { const x = window.__bn.readMeter(); return { pn: x.pn, fr: x.frP95, ms: x.pressP95, ev: x.evP95 }; });
  console.log(`     PRESS → DRAWN: p95 ${m.fr} frame / ${m.ms.toFixed(1)} ms (from the page hearing the press) · from the touch's own stamp ${m.ev.toFixed(1)} ms · ${m.pn} taps`);
  ok(m.pn >= 6 && m.fr <= 2 && m.ms <= 34, `INPUT: PRESS → DRAWN within 2 frames (p95 ${m.fr} fr / ${m.ms.toFixed(1)} ms)`);
  // THE LOCK: two taps 40 ms apart — the second waits for the next guest's lock, it is never lost and never lands unseen
  await waitFor(t.p, 'window.__can() && window.__bn.queue() === 0');
  const a = await st(t.p), r1 = await t.p.evaluate(() => window.__right());
  await tap(t, sideX(t, r1), 600); await sleep(40); await tap(t, sideX(t, r1), 600);
  ok(await waitFor(t.p, `window.__bn.R.ln >= ${a.ln + 2} || window.__bn.R.strikes > 0`, 4000), 'THE LOCK: the second tap of a double tap is a call too');
  const lg = await t.p.evaluate(() => [...window.__bn.R.log.subarray(window.__bn.R.ln * 3 - 6, window.__bn.R.ln * 3)]);
  ok(lg[5] - lg[2] >= 8 && lg[3] === lg[0] + 1, `THE LOCK: it waited for the next guest's lock (${lg[5] - lg[2]} ticks after the first — never under 8)`);
  // a WRONG call: a strike, the buzzer with what was missed, the line stands 0.5 s — a tap in it is dropped
  await waitFor(t.p, "window.__bn.R.ph !== 3 && window.__can() && window.__bn.queue() === 0", 8000);
  const b0 = await st(t.p), r2 = await t.p.evaluate(() => window.__right());
  await tap(t, sideX(t, !r2), 600);
  ok(await waitFor(t.p, `window.__bn.R.strikes === ${b0.strikes + 1}`, 4000), 'THE BUZZER: the wrong half = a strike');
  await tap(t, sideX(t, true), 600); await tap(t, sideX(t, false), 600);
  const bz = await t.p.evaluate(() => ({ ph: window.__bn.R.ph, i: window.__bn.R.i, t: document.querySelector('.bn-buzz-t').textContent, w: document.querySelector('.bn-buzz-w').textContent, on: [...document.querySelectorAll('.bn-strike.is-on')].length, k: document.querySelector('.bn-buzz').classList.contains('is-on'), streak: document.querySelector('.bn-mult').textContent }));
  ok(bz.ph === 3 && bz.i === b0.i && bz.t === 'WRONG CALL' && bz.w.length > 8 && bz.on === b0.strikes + 1 && bz.k && bz.streak === '×1', `THE BUZZER: the line stands, the missed guest stays — "${bz.w}"; a strike mark filled; the streak is gone`);
  await snap(t, 'buzzer-390');
  await waitFor(t.p, 'window.__bn.R.ph !== 3');
  const b1 = await st(t.p);
  ok(b1.ln === b0.ln + 1 && b1.i === b0.i + 1 && b1.queue === 0, 'THE BUZZER: the taps made in it were dropped (no call, nothing queued)');
  // TOO SLOW: nobody taps
  ok(await waitFor(t.p, `window.__bn.R.slows === 1`, 9000), 'TOO SLOW: a guest left at the rope past their window = a strike');
  const sl = await t.p.evaluate(() => ({ t: document.querySelector('.bn-buzz-t').textContent, ln: window.__bn.R.ln }));
  ok(sl.t === 'TOO SLOW' && sl.ln === b1.ln, 'TOO SLOW: the buzzer says so; no call in the log');
  // the page never scrolled, selected or zoomed
  const pg = await t.p.evaluate(() => ({ y: scrollY, sel: String(getSelection()), vv: visualViewport ? visualViewport.scale : 1 }));
  ok(pg.y === 0 && pg.sel === '' && pg.vv === 1, 'INPUT: nothing scrolled, selected or zoomed');
  noErrors(t, 'INPUT');
  await t.close();
}

if (want('run')) {
  const t = await open('seed=33');
  ok(await waitFor(t.p, READY) && await toDoor(t), 'RUN: the door is open');
  await eyes(t.p);
  // the oracle's eyes, a thumb's hands: 45 right calls, every one a real touch — through rule changes
  let made = 0; const t0 = Date.now();
  while (made < 45 && Date.now() - t0 < 120000) {
    if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__can() && window.__bn.queue() === 0)", 15000)) break;
    const s = await st(t.p); if (s.state !== 'run') break;
    const right = await t.p.evaluate(() => window.__right());
    await tap(t, sideX(t, right), 640);
    await waitFor(t.p, `window.__bn.R.ln > ${s.ln} || window.__bn.R.ph === 4`, 3000);
    made++;
  }
  const mid = await st(t.p);
  ok(mid.state === 'run' && mid.strikes === 0 && mid.ln >= 40 && mid.ci >= 3 && mid.streak >= 40, `RUN: ${mid.ln} right calls by real touches through ${mid.ci} rule changes — no strike, the streak ${mid.streak}`);
  const hud = await t.p.evaluate(() => ({ score: document.querySelector('.bn-score').textContent, mult: document.querySelector('.bn-mult').textContent, speed: document.querySelector('.bn-speed').textContent, words: document.querySelector('.bn-sign-w').textContent, R: window.__bn.R.score, tier: window.__bn.R.tier }));
  ok(hud.score === String(hud.R) && hud.mult === '×4' && hud.speed === `SPEED ${hud.tier}` && hud.words.length > 3, `RUN: the HUD — ${hud.score} points · STREAK ${hud.mult} (THE CAP) · ${hud.speed} · the sign "${hud.words}"`);
  await snap(t, 'run-390');
  // three misses end it
  for (let k = 0; k < 3; k++) {
    if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__bn.R.ph !== 3 && window.__can() && window.__bn.queue() === 0)", 15000)) break;
    if ((await st(t.p)).state !== 'run') break;
    const right = await t.p.evaluate(() => window.__right());
    await tap(t, sideX(t, !right), 640);
    await waitFor(t.p, `window.__bn.R.strikes > ${k} || window.__bn.state !== 'run'`, 4000);
  }
  ok(await waitFor(t.p, "window.__bn.state === 'end'", 15000), 'RUN: three strikes end the night');
  const e = await t.p.evaluate(() => { const c = document.querySelector('.bn-end'), r = c.getBoundingClientRect(); return { text: c.textContent, num: c.querySelector('.bn-end-num').textContent, last: window.__bn.last, replay: document.querySelector('.bn-replay').textContent, r: [r.left, r.top, r.right, r.bottom], best: localStorage.getItem('bn:lab:best') }; });
  ok(e.num === String(e.last.score) && /Guests let in/.test(e.text) && /Turned away/.test(e.text) && /Best streak/.test(e.text) && /The last strike: WRONG CALL/.test(e.text) && /PLAY AGAIN/.test(e.text), `THE END: the score ${e.num}, guests let in / turned away, the best streak, the cause`);
  ok(e.last.strikes === 3 && e.last.wrongs + e.last.slows === 3 && e.last.lets + e.last.aways === e.last.rights + e.last.wrongs && e.best === String(e.last.score) && e.r[0] >= 0 && e.r[3] <= 844, `THE END: the counts add up (${e.last.lets} in · ${e.last.aways} away · best streak ${e.last.best}); this browser keeps the best`);
  ok(e.last.same && /^✓ REPLAY = LIVE/.test(e.replay), `THE REPLAY LINE: green (${e.replay.slice(0, 90)}…)`);
  const cf = await t.p.evaluate(() => ({ from: window.__bn.conf.T.from, speedPct: window.__bn.conf.T.speedPct, mode: window.__bn.conf.mode, family: window.__bn.conf.family, house: window.__bn.conf.house }));
  const v = replay(33, e.last.log, { T: tuneOf({ from: cf.from, speedPct: cf.speedPct }), mode: cf.mode, family: cf.family, house: cf.house });
  ok(v.ok && v.hash === e.last.hash && v.score === e.last.score && v.endTick === e.last.endTick, `THE REPLAY: the page's log replays in Node to the same score + hash (${v.hash.toString(16)})`);
  await snap(t, 'end-390');
  // PLAY AGAIN: the same night with ?seed= — TONIGHT, then the door
  await tapEl(t, '.bn-end .final-bar');
  ok(await waitFor(t.p, "window.__bn.state === 'night'") && (await t.p.evaluate(() => window.__bn.seed)) === 33 && await toDoor(t) && (await st(t.p)).score === 0, 'PLAY AGAIN: TONIGHT again (the same night with ?seed=), a fresh run');
  noErrors(t, 'RUN');
  await t.close();
}

if (want('replay')) {
  // a bot's run → its ONE string → pasted into a fresh page → played back to the same end
  const t = await open('seed=5&bot=decent&speed=300');
  ok(await waitFor(t.p, READY) && await toDoor(t), 'REPLAY LINE: a bot works the door (at 3 × the speed)');
  ok(await waitFor(t.p, "window.__bn.state === 'end'", 120000), 'REPLAY LINE: its run ended');
  const a = await t.p.evaluate(() => ({ last: window.__bn.last, shown: document.querySelector('.bn-panel').textContent.includes(window.__bn.last.line) }));
  ok(a.last.same && /^bn1\.5\.fxhxm0r0s8c\.[LR0-9a-z]+$/.test(a.last.line) && a.shown, `REPLAY LINE: a run as ONE string (${a.last.line.length} characters: "${a.last.line.slice(0, 34)}…") — on the panel`);
  await t.close();
  const u = await open('seed=999&panel=1');
  await waitFor(u.p, READY);
  await u.p.evaluate(line => { const el = document.querySelector('.bn-line-in'); el.value = line; }, a.last.line);
  await u.p.evaluate(() => document.querySelector('.bn-go').click());
  ok(await waitFor(u.p, "window.__bn.state === 'ghost'", 5000), 'REPLAY LINE: pasted + PLAY THIS LINE BACK → it plays');
  ok(await waitFor(u.p, "window.__bn.state === 'end'", 120000), 'REPLAY LINE: the playback ended');
  const g = await u.p.evaluate(() => ({ last: window.__bn.last, replay: document.querySelector('.bn-replay').textContent }));
  ok(g.last.ghost && g.last.seed === 5 && g.last.score === a.last.score && g.last.hash === a.last.hash && g.last.endTick === a.last.endTick && /^✓/.test(g.replay), `REPLAY LINE: the same night, the same calls, the same end — ${g.last.score} points, hash ${g.last.hash.toString(16)}`);
  await u.p.evaluate(() => { document.querySelector('.bn-line-in').value = 'bn1.nonsense'; document.querySelector('.bn-go').click(); });
  ok(/not a replay line/.test(await u.p.evaluate(() => document.querySelector('.bn-replay').textContent)), 'REPLAY LINE: a broken line is refused, in words');
  noErrors(u, 'REPLAY LINE');
  await u.close();
}

if (want('layout')) {
  for (const [w, h] of SIZES) {
    // (HANDS NIGHT: the whole pack is in — every prop's sprite is in the tables this section reads)
    const t = await open('seed=7&house=plain&family=hands', { w, h });
    ok(await waitFor(t.p, READY) && await toDoor(t), `LAYOUT ${w}: the door`);
    await waitFor(t.p, 'window.__bn.R.ph === 2');
    const g = await t.p.evaluate(async () => {
      const S = await import('/js/games/bouncer/sprites.js'), T = await import('/js/games/bouncer/tuning.js'), V = await import('/js/games/bouncer/view.js');
      const i = window.__bn.view.info(), P = window.__bn.sprites, box = s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
      // every guest of the pack, from its tables (master px from the ground point): the body's + every worn thing's box, the head's own box
      // (read off the guest's silhouette between the neck and the crown), the bones the checks need
      const guests = P.names.map(name => {
        const b = T.BODIES.indexOf(name), an = P.man.guests[name].anchors, row = (Tb, o) => ({ x0: Tb[o + 5], x1: Tb[o + 5] + Tb[o + 7], top: -Tb[o + 6] });
        const props = S.PROP_KEYS.map((key, k) => (key && P.PR[(b * S.NK + k) * S.PRN] >= 0 ? { key, ...row(P.PR, (b * S.NK + k) * S.PRN) } : null)).filter(Boolean);
        const sil = P.sil[b], d = sil.getContext('2d').getImageData(0, 0, sil.width, sil.height).data, kx = P.SL[b * 4 + 2] / sil.width, ky = P.SL[b * 4 + 3] / sil.height, neck = -an['n-idle'].Head[1];
        let hx0 = 1e9, hx1 = -1e9;
        for (let y = 0; y < sil.height; y++) { const up = -(P.SL[b * 4 + 1] + y * ky); if (up < neck + 40) break; for (let x = 0; x < sil.width; x++) if (d[(y * sil.width + x) * 4 + 3] > 128) { const mx = P.SL[b * 4] + x * kx; if (mx < hx0) hx0 = mx; if (mx > hx1) hx1 = mx; } }
        return { name, m: P.man.guests[name].m || null, top: S.topOf(P, b), tall: P.TALL[b], idle: row(P.SP, (b * S.NF + 1) * S.SPN), props, neck, crown: P.TALL[b], headX: Math.max(-hx0, hx1), shoulder: -an['r-idle'].RightShoulder[1], wrist: -an['r-idle'].RightForeArm[0], hand: -an['r-idle'].RightHand[0] };
      });
      // THE DOORWAY's opening (THE FRONT's overlay hides what is behind its jambs): the clear span of its canvas at the raised wrist's height
      const dc = document.querySelector('.bn-door'); let open = null;
      if (dc && !dc.hidden && dc.width > 1) { const y = Math.round(dc.height * 0.62), d = dc.getContext('2d').getImageData(0, y, dc.width, 1).data, mid = dc.width >> 1; let a = mid, z = mid; while (a > 0 && d[(a - 1) * 4 + 3] < 128) a--; while (z < dc.width - 1 && d[(z + 1) * 4 + 3] < 128) z++; open = [a / i.dpr, (z + 1) / i.dpr]; }
      return { i, open, pxm: P.pxm, eye: P.eye, cam: [V.KNEE, V.SHOWN, V.WIDE], slot: [V.SLOT_X[1], V.SLOT_S[1], V.PAIR_GAP, V.PAIR_S], guests, sign: box('.bn-sign'), hudL: box('.bn-hud-l'), hudR: box('.bn-hud-r'), tab: box('.bn-tab'), labA: box('.bn-away .bn-lab'), labL: box('.bn-let .bn-lab'), ghostA: box('.bn-away .bn-ghost'), ghostL: box('.bn-let .bn-ghost'), words: box('.bn-sign-w'), wordsIn: document.querySelector('.bn-sign-w').scrollWidth <= document.querySelector('.bn-sign-w').clientWidth + 1 };
    });
    const { k, yh, Q, signB, W, H } = g.i, m = k / g.pxm, [KNEE, SHOWN, WIDE] = g.cam, [NX, NS, PG, PS] = g.slot, pt = v => v.toFixed(0);
    // ---- THE CAMERA: k = CSS px a metre at the rope; the horizon; a 1.70 m guest from the knees to 0.29 m under the sign
    const kWant = Math.min((H - signB) / SHOWN, W / WIDE), head = H + (KNEE - 1.7) * k, vis = (H - head) / H;
    console.log(`     LAYOUT ${w} × ${h}: k = ${k.toFixed(1)} pt a metre · the horizon at ${yh.toFixed(1)} pt · the sign's bottom ${signB} · a 1.70 m guest's head at ${head.toFixed(1)} pt (${(head - signB).toFixed(1)} pt = ${((head - signB) / k).toFixed(2)} m of head-room)`);
    ok(Math.abs(k - kWant) < 0.01 && Math.abs(yh - (H - (g.eye - KNEE) * k)) < 0.01 && g.eye === 1.25 && KNEE === 0.48 && SHOWN === 1.51 && WIDE === 0.92 && Math.abs(signB - g.sign[3]) < 1, `LAYOUT ${w}: THE CAMERA — k = min((H − the sign) / 1.51, W / 0.92) = ${k.toFixed(1)}, the horizon at H − 0.77 k = ${yh.toFixed(1)}`);
    ok(vis >= 0.55 && vis <= 0.66 && head - signB >= 0.28 * k, `LAYOUT ${w} × ${h}: the rope guest fills ${(vis * 100).toFixed(0)} % of the height, head to knees (${pt(H - head)} pt)`);
    // ---- NOTHING A GUEST WEARS REACHES THE SIGN: every guest × every prop + trait, as rendered, at the rope
    const yOf = up => H + KNEE * k - up * m;
    let worst = null;
    for (const G2 of g.guests) for (const p of [{ key: 'the body', top: G2.tall }, ...G2.props]) if (!worst || yOf(p.top) < worst.y) worst = { y: yOf(p.top), who: `${G2.name}'s ${p.key}` };
    ok(worst.y >= signB && g.guests.every(G2 => yOf(G2.top) >= signB), `LAYOUT ${w}: nothing any guest wears reaches the sign — the tallest thing in the pack (${worst.who}, ${(( H + KNEE * k - worst.y) / k).toFixed(2)} m) tops out ${(worst.y - signB).toFixed(1)} pt under it${g.guests.filter(G2 => yOf(G2.top) < signB).map(G2 => ` · ${G2.name}'s own top (any frame, any thing) is ${(signB - yOf(G2.top)).toFixed(1)} pt INTO the sign (${(G2.top / g.pxm).toFixed(2)} m)`).join('')}`);
    // ---- THE NEXT GUEST reads behind the one at the rope — measured for EVERY ordered pair (front, next) from the guests' own measures
    // (the pack's `m`: the skull's width, the shoulders' half-width + height, the eyes' height — metres): the share of the next guest's
    // SKULL that shows beside the front guest (beside their skull when it stands above their shoulders, beside their shoulders + arms
    // when it does not). THE CAMERA IS 1.25 m UP: a SHORT next guest behind a BROAD, TALL one is behind their shoulder — that pair is
    // not pre-read (the rope is where a guest is judged; reading ahead is a bonus). Held: the HEAD PROPS' own spot is clear for most
    // of the cast — the median pair shows ≥ 90 % of the skull, at most a third of the pairs show under half, and the pairs are named.
    const shares = [], hid = [];
    for (const A of g.guests) for (const B2 of g.guests) {
      if (!A.m || !B2.m) continue;
      const zB = g.eye + (B2.m.eye - g.eye) * NS, half = B2.m.skull / 2 * NS, xB = NX * Q / k;
      const cover = zB > A.m.shz + 0.02 ? A.m.skull / 2 : A.m.sh + 0.07;
      const c = Math.max(0, Math.min(1, (xB + half - cover) / (2 * half)));
      shares.push(c); if (c < 0.5) hid.push(`${B2.name} behind ${A.name}`);
    }
    shares.sort((a, b2) => a - b2);
    const med = shares.length ? shares[shares.length >> 1] : 0;
    ok(shares.length === g.guests.length ** 2 && med >= 0.9 && hid.length <= shares.length / 3, `LAYOUT ${w}: the NEXT guest reads behind — the median pair shows ${(med * 100).toFixed(0)} % of the next guest's skull beside the one at the rope; ${hid.length} of ${shares.length} pairs show under half (${hid.join(' · ') || 'none'})`);
    // ---- THE RAISED WRIST STAYS ON THE SCREEN: what a rule reads there — a cuff, the VIP band, the ticket (the glow sticks + the phone
    // on HANDS NIGHT) — must show at least 85 % of its width: at the rope, as the NEXT guest, in a pair. (The BIG things — an umbrella is
    // 0.9 m wide on a 0.92 m screen — are named, not judged.)
    const SMALL = ['green', 'pink', 'blue', 'orange', 'vip', 'ticket', 'glow', 'phone'], BIGS = ['umbrella', 'skateboard', 'balloon', 'boombox'];
    // (the edge = the screen's, or THE DOORWAY's jamb when the pack brings one: a hand behind the brick is not read)
    const edge = g.open ? Math.min(W / 2, W / 2 - g.open[0], g.open[1] - W / 2) : W / 2;
    if (g.open) console.log(`     (THE DOORWAY at ${w}: its opening ${pt(g.open[0])} – ${pt(g.open[1])} pt at wrist height — ${(2 * edge / k).toFixed(2)} m of the rope plane shows between the jambs, of the screen's ${(W / k).toFixed(2)} m)`);
    const cut = (p, cx, sc) => { const out = cx + -p.x0 * sc * m, inn = cx + -p.x1 * sc * m; return Math.max(0, Math.min(1, (out - edge) / (out - inn))); };   // the share of its width past the edge
    for (const [where, cx, sc] of [['AT THE ROPE', 0, 1], ['AS THE NEXT GUEST', NX * Q, NS], ['IN A PAIR at the rope', PG * Q, PS]]) {
      const off = [], big = [];
      for (const G2 of g.guests) {
        const bad = G2.props.filter(p => SMALL.includes(p.key) && cut(p, cx, sc) > 0.15).map(p => `${p.key} ${(cut(p, cx, sc) * 100).toFixed(0)} %`);
        if (bad.length) off.push(`${G2.name} (wrist ${pt(cx + G2.wrist * sc * m - edge)} · fist ${pt(cx + G2.hand * sc * m - edge)} pt past the edge): ${bad.join(' · ')}`);
        const bb = G2.props.filter(p => BIGS.includes(p.key) && cut(p, cx, sc) > 0.15).map(p => `${p.key} ${(cut(p, cx, sc) * 100).toFixed(0)} %`);
        if (bb.length) big.push(`${G2.name}: ${bb.join(' · ')}`);
      }
      ok(off.length === 0, `LAYOUT ${w}: ${where} every cuff / band / ticket / small hand thing shows ≥ 85 % of its width${off.length ? ` — CUT OFF at the edge: ${off.join(' | ')}` : ''}`);
      if (big.length) console.log(`     (${where}, ${w} wide — the big things past the edge, named not judged: ${big.join(' | ')})`);
    }
    const hit = (a, b2) => a[0] < b2[2] && b2[0] < a[2] && a[1] < b2[3] && b2[1] < a[3];
    ok(!hit(g.hudL, g.sign) && !hit(g.hudR, g.sign) && !hit(g.hudL, g.tab) && !hit(g.hudL, g.hudR) && g.hudR[2] <= W - 44 && g.hudL[0] >= 44, `LAYOUT ${w}: the HUD — score + streak left, strikes + speed right — clear of the sign, the LAB tab and both 44 pt corners`);
    ok(g.sign[0] >= 8 && g.sign[2] <= W - 8 && g.wordsIn && g.labA[0] >= 8 && g.labL[2] <= W - 4 && !hit(g.labA, g.labL) && g.ghostA[3] <= g.labA[1] + 2 && g.labA[3] <= H, `LAYOUT ${w}: the sign inside the screen, its words on one line; TURN AWAY + LET IN in their corners under their marks`);
    // every sign this night can show fits its box
    const fit = await t.p.evaluate(async () => {
      const N = await import('/js/games/bouncer/night.js'), T = await import('/js/games/bouncer/tuning.js'), el = document.querySelector('.bn-sign-w'); let worst = 0, n = 0, long = '';
      for (const F of T.FAMILIES) { const rules = []; for (const a of [...F.main, ...F.side]) rules.push(N.ruleOf(a, 1), N.ruleOf(a, 0)); for (const a of F.main) for (const b of F.side) rules.push(N.ruleOf(a, 1, b, 1), N.ruleOf(a, 1, b, 0), N.ruleOf(b, 1, a, 0)); rules.push(N.R_SAME);
        for (const r of rules) { const words = N.ruleWords(r), two = !N.ruleSame(r) && N.ruleB(r) >= 0 && N.ruleBW(r), main = two ? words.replace(/ GET IN$/, '') : words; el.textContent = main; el.classList.toggle('is-long', main.length > 19 && main.length <= 25); el.classList.toggle('is-longer', main.length > 25); n++; const over = el.scrollWidth - el.clientWidth; if (over > worst) { worst = over; long = main; } } }
      return { worst, n, long, px: parseFloat(getComputedStyle(el).fontSize) };
    });
    ok(fit.worst <= 0 && fit.n >= 70, `LAYOUT ${w}: all ${fit.n} signs fit their box on one line (the smallest words 13 px)${fit.worst > 0 ? ` — "${fit.long}" is ${fit.worst} px over` : ''}`);
    noErrors(t, `LAYOUT ${w}`);
    await t.close();
    // ---- … and the DRAWN pixels agree: each guest posed at the rope in the tallest thing they can wear (THE READABILITY TEST's page:
    // the same stage, the same camera, and nothing repaints between the pose and its reading)
    const r = await open('read', { w, h });
    ok(await waitFor(r.p, READ_UP), `LAYOUT ${w}: the test page (the same stage)`);
    const px = await r.p.evaluate(async () => {
      const S = await import('/js/games/bouncer/sprites.js'), T = await import('/js/games/bouncer/tuning.js'), NT = await import('/js/games/bouncer/night.js');
      const v = window.__bn.view, P = window.__bn.sprites, N = NT.createNight(), c = document.querySelector('.bn-line'), out = [];
      const topRow = () => { const d = c.getContext('2d').getImageData(0, 0, c.width, Math.round(c.height * 0.6)).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) return ((i >> 2) / c.width) | 0; return -1; };
      for (const name of P.names) {
        const b = T.BODIES.indexOf(name);
        // the tallest thing worn alone on an arms-down or one-arm frame: a prop (its bit) or a trait (its area's number)
        let best = -1, bt = 0;
        for (let k = 0; k < S.NK; k++) { if (k === S.K_GLOW_L || k === S.K_PHONE_L || P.PR[(b * S.NK + k) * S.PRN] < 0 || (k < 21 && (T.BAN[b] & (1 << k))) || (k >= S.K_TRAIT && (T.BAN_T[b] & (1 << (k - S.K_TRAIT))))) continue; const up = -P.PR[(b * S.NK + k) * S.PRN + 6]; if (up > bt) { bt = up; best = k; } }
        const tr = best >= S.K_TRAIT ? best - S.K_TRAIT : -1;
        N.gF[0] = 0; N.gL0[0] = b; N.gP0[0] = best >= 0 && best < 21 ? 1 << best : 0; N.gT0[0] = tr >= 0 ? ((tr % 3) + 1) << (((tr / 3) | 0) * 2) : 0;
        v.pose(N, 0, 1);
        out.push({ name, thing: best >= 0 ? S.PROP_KEYS[best] : 'nothing', want: Math.max(bt, P.TALL[b]), hair: P.TALL[b] >= bt, row: topRow() });   // (hair: the guest's own groomed hair is the tallest thing — its tip is a wisp of strands, its first SOLID pixel sits well under the box's top)
      }
      v.pose(N, 0, 0);
      return { out, i: v.info(), pxm: P.pxm };
    });
    const m2 = px.i.k / px.pxm, low = px.out.map(o => ({ ...o, y: o.row / px.i.dpr, calc: px.i.H + 0.48 * px.i.k - o.want * m2 }));
    // (a sprite's first rows are soft — a hair tip, a prop's bright edge: the first SOLID pixel sits a few pt under its box's top, never over it)
    ok(low.every(o => o.row >= 0 && o.y >= o.calc - 1 && o.y - o.calc <= (o.hair ? 30 : 6) && o.y >= px.i.signB), `LAYOUT ${w}: the DRAWN pixels agree — ${low.map(o => `${o.name} in ${o.thing}: the highest pixel at ${o.y.toFixed(1)} pt (the tables say ${o.calc.toFixed(1)})`).join(' · ')} — all under the sign's ${px.i.signB}`);
    noErrors(r, `LAYOUT ${w} (pixels)`);
    await r.close();
  }
}

if (want('shots')) {
  const ONE_S = (argv.find(x => x.startsWith('--shot=')) || '').slice(7);   // (--shot=15: the screens whose name starts so)
  const shot = async (name, q, { w = 390, h = 844, hold = null, door = true, how = false, wait = null } = {}) => {
    if (ONE_S && !name.startsWith(ONE_S)) return;
    const t = await open(q, { w, h, dpr: w > 700 ? 1 : 3, how });
    let got = await waitFor(t.p, READY);
    if (door && got) { if (hold) await holdAt(t.p, hold); got = await toDoor(t); if (hold) got = await waitFor(t.p, 'window.__bn.paused', 90000); }
    if (wait) got = got && await waitFor(t.p, wait, 90000);
    await sleep(350);
    await snap(t, `${name}-${w}`);
    ok(got, `SHOTS: ${name} at ${w} × ${h}`);
    noErrors(t, `SHOTS ${name} ${w}`);
    await t.close();
  };
  const AT_ROPE = 'R.ph === 2 && R.wn < R.win - 6';
  const ONE_W = Number((argv.find(x => x.startsWith('--w=')) || '').slice(4)) || 0;   // (--w=390: one size, for a quick look)
  for (const [w, h] of [...SIZES, [1440, 900]].filter(z => !ONE_W || z[0] === ONE_W)) {
    await shot('01-how', 'seed=7', { w, h, door: false, how: true });
    await shot('02-tonight', 'seed=7', { w, h, door: false });
    await shot('03-banned', 'seed=7', { w, h, hold: 'R.ph === 0 && R.phT < 80' });
    await shot('04-door-simple', 'seed=7&house=plain&family=head&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 2` });
    await shot('05-combined', 'seed=7&house=plain&family=head&layer=3&bot=ace', { w, h, hold: `${AT_ROPE} && R.ci >= 4 && R.i >= R.N.sAt[4] + 2` });
    await shot('06-pair', 'seed=7&house=pairs&family=jacket&bot=ace', { w, h, hold: `${AT_ROPE} && (R.N.gF[R.i & 63] & 1) && R.i >= 2` });
    await shot('07-hands', 'seed=9&house=plain&family=hands&layer=3&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= R.T.from + 5` });
    await shot('08-wrist-vip', 'seed=4&house=vip&family=jacket&bot=ace', { w, h, hold: `${AT_ROPE} && (R.N.gF[R.i & 63] & 2)` });
    await shot('09-wristband', 'seed=12&house=plain&family=wrist&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 3` });
    await shot('10-buzzer', 'seed=7&house=plain&bot=rookie', { w, h, hold: 'R.ph === 3 && R.phT < 22' });
    await shot('11-dark', 'seed=7&house=dark&bot=ace', { w, h, hold: `${AT_ROPE} && R.dark === 1` });
    await shot('12-end', 'seed=7&bot=rookie&speed=300', { w, h, wait: "window.__bn.state === 'end'" });
    await shot('13-late', 'seed=3&layer=5&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 150` });
    await shot('14-double', 'seed=7&house=double', { w, h, hold: 'R.ph === 0 && R.phT < 100' });
    await shot('15-same', 'seed=7&house=same&family=head&layer=3&bot=ace', { w, h, hold: `${AT_ROPE} && (R.rule >> 12) & 1 && R.i > R.N.sAt[R.ci] + 1` });
  }
}

if (want('speed')) {
  // the busiest night (PAIRS ALL NIGHT, late: the most figures a frame), a bot at the door, 390 × 844 @3 (the view draws at 2), a 4× CPU throttle
  for (const [name, q] of [['pairs · late · downpour', 'seed=3&bot=ace&auto=1&layer=5&house=pairs&family=jacket'], ['a plain night from the start', 'seed=8&bot=sharp&auto=1&house=plain']]) {
    const t = await open(q, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__bn.state === 'run' && window.__bn.R.t > 200"), `SPEED (${name}): a bot works the door`);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
    const r = await t.p.evaluate(secs => new Promise(res => {
      const gaps = [], t0 = performance.now(), m0 = performance.memory ? performance.memory.usedJSHeapSize : 0, runs0 = window.__bn.runs, g0 = window.__bn.R.n;
      let last = 0, skip = 30;
      const f = now => {
        if (skip > 0) skip--; else if (last) gaps.push(now - last);
        last = now;
        if (now - t0 < secs * 1000) requestAnimationFrame(f);
        else { gaps.sort((a, b2) => a - b2); const sum = gaps.reduce((a, b2) => a + b2, 0); res({ frames: gaps.length, fps: 1000 * gaps.length / sum, p95: gaps[Math.floor(gaps.length * 0.95)], p99: gaps[Math.floor(gaps.length * 0.99)], late: gaps.filter(g => g > 20).length, runs: window.__bn.runs - runs0, guests: window.__bn.R.n - g0, grew: performance.memory ? (performance.memory.usedJSHeapSize - m0) / 1048576 : 0 }); }
      };
      requestAnimationFrame(f);
    }), SECS);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log(`     ${name}: ${r.fps.toFixed(1)} fps · frame p95 ${r.p95.toFixed(1)} · p99 ${r.p99.toFixed(1)} ms · over 20 ms ${r.late} / ${r.frames} · heap +${r.grew.toFixed(2)} MB in ${SECS} s (${r.runs} runs ended in it)`);
    ok(r.fps >= 58 && r.late <= Math.max(3, r.frames * 0.01), `SPEED (${name} · 4× CPU): a steady 60 — ${r.fps.toFixed(1)} fps, ${r.late} of ${r.frames} frames over 20 ms`);
    ok(r.grew < 3, `SPEED (${name}): the heap grew ${r.grew.toFixed(2)} MB in ${SECS} s of play`);
    noErrors(t, `SPEED ${name}`);
    await t.close();
  }
}

if (want('alloc')) {
  // ZERO GARBAGE IN PLAY (HIGH RISE's guard — the same accounting as SIDEWAYS's lab): Chromium's allocation sampler at a rate that sees
  // (nearly) every allocation, a bot at the door. A 12-byte allocation is a BOXED NUMBER (Chromium's way of holding a fraction in code its
  // optimizer has not reached; Safari allocates nothing for one) — anything else is an OBJECT / a STRING: what the guard counts.
  const S = Number(process.env.ALLOC_S) || 15;
  const t = await open('seed=3&bot=ace&auto=1&layer=5&house=pairs&family=jacket', { dpr: 3 });
  ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__bn.state === 'run' && window.__bn.R.t > 400"), 'ALLOC: a bot works the door (pairs, late)');
  await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
  const g0 = await t.p.evaluate(() => window.__bn.R.rights + window.__bn.runs * 1000);
  await t.cdp.send('HeapProfiler.startSampling', { samplingInterval: 4, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  await sleep(S * 1000);
  const { profile } = await t.cdp.send('HeapProfiler.stopSampling');
  const g1 = await t.p.evaluate(() => window.__bn.R.rights + window.__bn.runs * 1000);
  const site = new Map();
  const walk = n => { const u = n.callFrame.url; site.set(n.id, [/\/js\/games\/bouncer\//.test(u) ? 'own' : u ? 'other' : 'engine', `${n.callFrame.functionName || '(anon)'} ${u.split('/').pop()}:${n.callFrame.lineNumber + 1}`]); for (const c of n.children || []) walk(c); };
  walk(profile.head);
  const seen = new Map();
  for (const q of profile.samples || []) { const k = `${q.nodeId}:${q.size}`; seen.set(k, (seen.get(k) || 0) + 1); }
  const sum = { own: [0, 0, 0], other: [0, 0, 0], engine: [0, 0, 0] }, top = new Map(), box = new Map();
  for (const q of profile.samples || []) {
    const [who, name] = site.get(q.nodeId) || ['engine', '?'], kind = q.size === 12 ? 1 : seen.get(`${q.nodeId}:${q.size}`) >= 3 ? 0 : 2;
    sum[who][kind] += q.size;
    if (kind === 0 && who === 'own') top.set(`${name} (${q.size} bytes)`, (top.get(`${name} (${q.size} bytes)`) || 0) + q.size);
    if (kind === 1 && who === 'own') box.set(name, (box.get(name) || 0) + q.size);
  }
  const kb = v => (v / 1024 / S).toFixed(1);
  console.log(`     objects made again and again — the lab's own code ${kb(sum.own[0])} KB / s · the browser's own ${kb(sum.engine[0] + sum.other[0])} — once only: own ${kb(sum.own[2])} — boxed numbers: own ${kb(sum.own[1])} KB / s · ${g1 - g0} calls in ${S} s`);
  for (const [name, v] of [...top].sort((a, b2) => b2[1] - a[1]).slice(0, 6)) console.log(`       ${kb(v).padStart(6)} KB / s  ${name}`);
  for (const [name, v] of [...box].sort((a, b2) => b2[1] - a[1]).slice(0, 6)) console.log(`       ${kb(v).padStart(6)} KB / s  boxed numbers in ${name}`);
  ok(sum.own[0] / 1024 / S <= 6, `ALLOC: ZERO GARBAGE IN PLAY — the lab's own code makes ${kb(sum.own[0])} KB of objects a second while a bot calls ${((g1 - g0) / S).toFixed(1)} guests a second (the line: 6 — HIGH RISE's is 12; what is left = the HUD's words at a call)`);
  await t.close();
}

await b.close();

// ---- WebKit (JavaScriptCore — the iPhone's engine) through Playwright at ~/wk, when it is installed (the cloud has none: skipped, named)
if (want('webkit')) {
  const wk = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
  if (!existsSync(wk)) console.log('SKIP webkit: the Playwright WebKit is not installed here');
  else {
    const { webkit } = await import(pathToFileURL(wk).href), wb = await webkit.launch();
    try {
      const ctx = await wb.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = [];
      p.on('pageerror', e => errs.push(String(e.message || e)));
      await p.goto(guardUrl(`${BASE}/bouncer-lab?seed=17`, 'bouncer-lab'), { waitUntil: 'load' });
      ok(await waitFor(p, READY, 40000) && await p.evaluate(() => window.__bn.state) === 'how', 'WEBKIT: the lab is up — a first visit: HOW TO PLAY');
      if (OUT) await p.screenshot({ path: join(OUT, 'webkit-402-how.png') });
      await p.tap('.bn-how .final-bar');
      ok(await waitFor(p, "window.__bn.state === 'night'", 8000), 'WEBKIT: OK → TONIGHT');
      await p.tap('.bn-night .final-bar');
      ok(await waitFor(p, "window.__bn.state === 'run'", 8000), 'WEBKIT: OPEN THE DOOR');
      await eyes(p);
      let made = 0; const t0 = Date.now();
      while (made < 30 && Date.now() - t0 < 90000) {
        if (!await waitFor(p, "window.__bn.state !== 'run' || (window.__can() && window.__bn.queue() === 0)", 15000)) break;
        if (await p.evaluate(() => window.__bn.state) !== 'run') break;
        const ln = await p.evaluate(() => window.__bn.R.ln), right = await p.evaluate(() => window.__right());
        await p.touchscreen.tap(right ? 320 : 80, 620);
        await waitFor(p, `window.__bn.R.ln > ${ln} || window.__bn.R.ph === 4`, 3000);
        made++;
        if (made === 12 && OUT) await p.screenshot({ path: join(OUT, 'webkit-402-door.png') });
      }
      const mid = await p.evaluate(() => ({ ln: window.__bn.R.ln, strikes: window.__bn.R.strikes, state: window.__bn.state }));
      ok(mid.ln >= 25 && mid.strikes === 0, `WEBKIT: ${mid.ln} right calls by real taps, no strike`);
      ok(await waitFor(p, "window.__bn.state === 'end'", 60000), 'WEBKIT: left alone, three guests walk (TOO SLOW ×3): the end');
      const r = await p.evaluate(() => ({ last: window.__bn.last, replay: document.querySelector('.bn-replay').textContent, conf: { from: window.__bn.conf.T.from, speedPct: window.__bn.conf.T.speedPct, mode: window.__bn.conf.mode, family: window.__bn.conf.family, house: window.__bn.conf.house } }));
      ok(r.last.same && /^✓ REPLAY = LIVE/.test(r.replay) && r.last.slows === 3, `WEBKIT: THE REPLAY LINE is green (${r.last.score} points, tick ${r.last.endTick})`);
      const v = replay(17, r.last.log, { T: tuneOf({ from: r.conf.from, speedPct: r.conf.speedPct }), mode: r.conf.mode, family: r.conf.family, house: r.conf.house });
      ok(v.ok && v.hash === r.last.hash && v.score === r.last.score, `WEBKIT: its log replays to the same hash in Node — JavaScriptCore = V8 (${v.hash.toString(16)})`);
      // the engine itself, 40 seeded nights with a bot: the same hash in JavaScriptCore as in Node
      const wkHashes = await p.evaluate(async () => { const E = await import('/js/games/bouncer/engine.js'), B = await import('/js/games/bouncer/bot.js'), R = E.createRun(), bot = B.createBot('sharp', 1), out = []; for (let s = 0; s < 40; s++) { const seed = (Math.imul(s + 1, 2654435761) ^ 0xb0c5) >>> 0; E.resetRun(R, seed, { mode: s % 5 === 4 ? 1 : 0 }); B.resetBot(bot, seed); while (!E.isOver(R)) E.tick(R, B.botInput(bot, R)); out.push(E.resultOf(R).hash); } return out; });
      const E = await import('../../js/games/bouncer/engine.js'), B = await import('../../js/games/bouncer/bot.js'), R = E.createRun(), bot = B.createBot('sharp', 1), nodeHashes = [];
      for (let s = 0; s < 40; s++) { const seed = (Math.imul(s + 1, 2654435761) ^ 0xb0c5) >>> 0; E.resetRun(R, seed, { mode: s % 5 === 4 ? 1 : 0 }); B.resetBot(bot, seed); while (!E.isOver(R)) E.tick(R, B.botInput(bot, R)); nodeHashes.push(E.resultOf(R).hash); }
      ok(wkHashes.join() === nodeHashes.join(), 'WEBKIT: 40 seeded nights with a bot end on the SAME hash in JavaScriptCore and in Node (the engine is cross-engine safe)');
      ok(errs.length === 0, `WEBKIT: no page error (${errs[0] || 'clean'})`);
      if (OUT) await p.screenshot({ path: join(OUT, 'webkit-402-end.png') });
      await ctx.close();
    } finally { await wb.close(); }
  }
}
console.log(`\n${checks - fails.length} / ${checks} checks passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
