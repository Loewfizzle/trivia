// THE BOUNCER B1 — THE LAB in a real browser (docs/bouncer.md "THE PROOFS"; the page: /bouncer-lab — js/games/bouncer/lab.js).
//   node tests/integration/bouncer-lab.mjs "<chromium>" [<shots folder>] [--only=load,pack,grey,read,cards,input,run,replay,layout,cover,walk,miss,beat,clock,swipe,streak,sound,shots,speed,alloc,webkit · review · bar · feel · capture] [--layout=old] [--line=old] [--secs=20]
// The page is the LOCAL server's (a plain scripts/serve.mjs — no emulators: NEVER THE LIVE SITE). A pass's screenshots go to
// Downloads\NEON\<pass>\, never the repo.
//   load    the page opens; it asks NOTHING of a server (no /api, no database, no socket — the request list); the LAB tab, the panel
//   pack    (B2a) THE GUESTS' PACK: LOADING THE GUESTS… holds the cards; the request list = guests.json + the atlases THIS night needs
//           (HANDS NIGHT's two a guest only on that night, or when one comes up); no 404; the first load's size + time; the guests are
//           DRAWN (ink on the line); a pack that does not load says so and the grey boxes play
//   grey    `?grey` = B1's grey-box view as it was: its three canvases, its layout numbers, no pack asked for
//   read    `?read` = THE READABILITY TEST: a round by real taps (the flash, the grid, right ✓ / wrong ✕), the tally kept + shown
//   cards   HOW TO PLAY (OK + "Don't show again", kept on the device) → TONIGHT (the house rule) → THE TROUBLEMAKER'S CARD (up until
//           GOT HIM — the button after 1.5 s; no tick runs under it) → the door
//   swipe   (THE PACKAGE, PART 1) a tap on each half, a swipe each way, a flick each way, a short swipe that snaps back (no call), a long
//           hold (no call), a swipe begun in a miss's pause (dead), ← / →; never a double call
//   streak  THE STREAK YOU FEEL: the rope's glow at ×1 · ×2 · ×3 · ×4 (its colour + its area on the canvas: each a clear step), the HUD's
//           ×n, a strike's die-down — and a troublemaker LET IN: the miss card with THEIR PICTURE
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
//   sound   (THE PACKAGE, PART 1) THE EVENT LOG in the real page: the calls' sounds decoded before any touch, the first touch unlocks,
//           every event's sound STARTED exactly once (the player's ledger = the cues'), the door opens a streak level, a strike knocks
//           it shut, the sound button mutes it all at once (nothing is made, no loop runs), the tick in the last 10 s, time-up
//   webkit  (Playwright's WebKit when it is installed — the iPhone's engine) the page, real taps, a run, the same hash in Node;
//           + WEBKIT DECODES EVERY SOUND FILE (its media decoder: this build has no Web Audio — the run itself plays silent)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { replay } from '../../js/games/bouncer/engine.js';
import { tuneOf } from '../../js/games/bouncer/engine.js';
import { BODIES, TUNE as BN_TUNE, P_BOARD, P_TICKET, P_RED, P_YELLOW, P_GREEN, P_BLUE } from '../../js/games/bouncer/tuning.js';
import { createNight, resetNight, ensureLine, FAMILIES as BN_FAMILIES, HOUSES as BN_HOUSES, LM as BN_LM, F_PAIR as BN_PAIR, F_VIP_A as BN_VIP, F_BAN_M as BN_BAN } from '../../js/games/bouncer/night.js';
import { FRAME_KEYS, OUTFIT_KEYS, OUTFIT_FRAMES, layerKey } from '../../js/games/bouncer/sprites.js';
import { SHOTS as SND_SHOTS, LOOPS as SND_LOOPS, CORE as SND_CORE, UNWIRED as SND_UNWIRED, MUSIC_LEVELS, MIX as SND_MIX } from '../../js/games/bouncer/sound.js';
import { SOUND_DATA } from '../../js/games/bouncer/sound-data.js';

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
/** the lab's whole module graph (THE PACKAGE, PART 1: the thirteen of B2a + the site's audio engine's four + its lazy-import helper + the game's three sound files) */
const LAB_MODS = ['/js/audio/engine.js', '/js/audio/settings.js', '/js/audio/sfx-kit.js', '/js/audio/sound-state.js', '/js/games/bouncer/bot.js', '/js/games/bouncer/credits.js', '/js/games/bouncer/engine.js', '/js/games/bouncer/lab-read.js', '/js/games/bouncer/lab.js', '/js/games/bouncer/night.js',
  '/js/games/bouncer/sfx.js', '/js/games/bouncer/sound-data.js', '/js/games/bouncer/sound.js', '/js/games/bouncer/sprites.js', '/js/games/bouncer/tuning.js', '/js/games/bouncer/view-grey.js', '/js/games/bouncer/view.js', '/js/games/lightsout/rng.js', '/js/ui/dom.js', '/js/ui/lazy-import.js'];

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
// (the guests' pack: everything under /assets/bouncer/ but the SOUNDS — /assets/bouncer/audio/, THE PACKAGE, PART 1: the `sound` section's)
const packReqs = t => t.reqs.filter(r => /\/assets\/bouncer\//.test(r) && !/\/assets\/bouncer\/audio\//.test(r)).map(r => r.split('/').pop()).sort();
const snap = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };
const st = p => p.evaluate(() => { const s = window.__bn, R = s.R; return { state: s.state, t: R.t, ph: R.ph, i: R.i, n: R.n, score: R.score, strikes: R.strikes, streak: R.streak, ln: R.ln, rule: R.rule, ci: R.ci, queue: s.queue(), paused: s.paused }; });
/** the oracle's eyes (the page's own verdict) + "the door takes calls now" */
const eyes = p => p.evaluate(async () => { const N = await import('/js/games/bouncer/night.js'), E = await import('/js/games/bouncer/engine.js'); window.__right = () => N.verdict(window.__bn.R.N, window.__bn.R.i, window.__bn.R.rule); window.__can = () => window.__bn.state === 'run' && E.canCall(window.__bn.R); });
const sideX = (t, right) => (right ? t.w * 0.8 : t.w * 0.2);
/** hold the run still at a moment (the page's own freeze) */
const holdAt = (p, body) => p.evaluate(`window.__bn.hold = R => (${body})`);
/** OPEN THE DOOR → THE TROUBLEMAKER'S CARD, its GOT HIM button up (THE PACKAGE, PART 1: the card stays until it is tapped) */
const toCard = async t => { await tapEl(t, '.bn-night .final-bar'); return waitFor(t.p, "window.__bn.state === 'run' || (window.__bn.state === 'ban' && window.__bn.ban.ready)", 15000); };
/** … → GOT HIM → the run (a night with nobody banned goes straight in) */
const toDoor = async t => { if (!await toCard(t)) return false; if (await t.p.evaluate(() => window.__bn.state) === 'ban') await tapEl(t, '.bn-got'); return waitFor(t.p, "window.__bn.state === 'run'"); };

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
  ok(d.canv.join() === 'bn-bg,bn-line,bn-door,bn-sign-c,bn-beat-c,bn-buzz-pic' && d.info.kind === 'sprite' && d.info.dpr === 2 && d.info.w === 780 && d.info.h === 1688, `LOAD: six canvases (the street · the line · the doorway's overlay · the sign's icons · A RULE'S BEAT's big icons · THE MISS CARD's picture of a troublemaker) — THE SPRITE VIEW, ${d.info.w} × ${d.info.h} @${d.info.dpr}`);
  // ZERO SERVER CALLS: every request is this site's own file (the guests' pack under /assets/bouncer/ among them) or a font
  const site = new URL(BASE).host, bad = t.reqs.filter(r => { const u = new URL(r.split(' ')[1]); return !r.startsWith('GET') || /\/api\//.test(u.pathname) || /firebase|googleapis\.com\/(?!css2)|gstatic\.com\/firebasejs/.test(u.href) || (u.host !== site && !/fonts\.(googleapis|gstatic)\.com/.test(u.host)); });
  ok(bad.length === 0 && t.reqs.length >= 10, `LOAD: ZERO SERVER CALLS — ${t.reqs.length} requests, all this site's own files + the fonts (${bad.slice(0, 2).join(' | ') || 'none else'})`);
  const mods = t.reqs.filter(r => /\/js\//.test(r)).map(r => new URL(r.split(' ')[1]).pathname).sort();
  ok(mods.join() === LAB_MODS.join(), `LOAD: twenty modules, no more (${mods.length}) — the lab's own + the site's audio engine; no firebase.js, no app shell`);
  const other = t.reqs.map(r => new URL(r.split(' ')[1])).filter(u => u.host === site && !/^\/(js|css)\//.test(u.pathname) && !/^\/assets\/bouncer\//.test(u.pathname) && u.pathname !== '/audio/bouncer/space-city.m4a').map(u => u.pathname).sort();
  ok(other.join() === '/assets/favicon-64.png,/bouncer-lab' || other.join() === '/bouncer-lab', `LOAD: besides its modules, its sheets, the guests' pack and its sounds the page asks this site for nothing (${other.join(' ')})`);
  await tapEl(t, '.bn-tab'); await sleep(300);
  const pn = await t.p.evaluate(() => ({ hidden: document.querySelector('.bn-panel').hidden, text: document.querySelector('.bn-panel').textContent, state: window.__bn.state, sw: [...document.querySelectorAll('.bn-sw')].map(a => a.getBoundingClientRect().height) }));
  ok(!pn.hidden && pn.state === 'night', 'PANEL: a tap on the tab opens it — and starts no run');
  ok(/fps \d/.test(pn.text) && /frame p95/.test(pn.text) && /p99/.test(pn.text) && /over 20 ms/.test(pn.text) && /PRESS → DRAWN/.test(pn.text) && /seed 7 \(\?seed=\)/.test(pn.text) && /THE REPLAY LINE/.test(pn.text), 'PANEL: THE FEEL METER — fps, frame p95 / p99, frames over 20 ms, PRESS → DRAWN, the seed, THE REPLAY LINE');
  ok(/THE GUESTS: \d of 7 in the pack/.test(pn.text) && /the first load: \d+ files · [\d.]+ MB · \d+ ms/.test(pn.text) && /THE READABILITY TEST/.test(pn.text) && /the grey boxes \(B1\)/.test(pn.text) && /THE ART \+ THE SOUND — CREDITS/.test(pn.text) && /SOUND: /.test(pn.text) && /Level Up 01/.test(pn.text) && /Blender Studio/.test(pn.text) && /CC BY 4\.0/.test(pn.text) && /sketchfab\.com\/3d-models\//.test(pn.text), `PANEL: THE GUESTS — ${(/THE GUESTS:[^·]*·[^·]*·[^·]*·[^·]*/.exec(pn.text) || [''])[0].trim()}`);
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
  // (B2a-FIX 2: nobody taps — the line moves only on a call now: the FIRST guest, standing at the rope)
  await holdAt(t.p, 'R.ph === 2 && R.t - R.at > 6');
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
  ok(fd.state === 'night' && fd.kind === 'grey' && fd.pack === 'failed' && /did not load/.test(fd.note || '') && fd.canv === 'bn-bg,bn-line,bn-sign-c,bn-beat-c,bn-buzz-pic', `PACK (no pack): it says so on TONIGHT ("${fd.note}") and the grey boxes play`);
  await tapEl(fl, '.bn-tab');
  ok(await waitFor(fl.p, "/THE GUESTS: ✕ the pack did not load/.test(document.querySelector('.bn-pack').textContent)", 4000), 'PACK (no pack): the panel says so too');
  await tapEl(fl, '.bn-tab');
  await holdAt(fl.p, 'R.ph === 2 && R.t - R.at > 6');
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
  ok(d.info.kind === 'grey' && d.canv === 'bn-bg,bn-line,bn-sign-c,bn-beat-c,bn-buzz-pic' && d.state === 'night', 'GREY: ?grey = the grey-box view — B1\'s three canvases (+ the beat card\'s + the miss card\'s, unused there)');
  ok(Math.abs(d.info.u - u) < 0.001 && Math.abs(d.info.head - (844 - 72 * u)) < 0.01 && Math.abs(d.info.hor - (d.info.head - 6 * u)) < 0.01 && Math.abs(d.info.rope - (d.info.head + 57 * u)) < 0.01, `GREY: B1's layout as it was — a figure unit ${d.info.u.toFixed(2)} pt, the head at ${d.info.head.toFixed(0)}, the horizon at ${d.info.hor.toFixed(0)}`);
  ok(packReqs(t).length === 0 && d.pack === 'idle', 'GREY: it asks for no pack (not one of the guests\' files under /assets/bouncer/)');
  await holdAt(t.p, 'R.ph === 2 && R.t - R.at > 6');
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
  ok(mods.includes('/js/games/bouncer/lab-read.js') && mods.length === LAB_MODS.length, `READ: the lab's own twenty modules, no more (${mods.length})`);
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
  // THE TROUBLEMAKER'S CARD (THE PACKAGE, PART 1): up until GOT HIM — the button only after 1.5 s; NO tick runs under it
  await tapEl(u, '.bn-night .final-bar');
  ok(await waitFor(u.p, "window.__bn.state === 'ban'", 8000), 'TONIGHT: OPEN THE DOOR → THE TROUBLEMAKER\'S CARD');
  await sleep(400);
  const ban = await u.p.evaluate(() => { const el = document.querySelector('.bn-banned'), g = document.querySelector('.bn-got'); return { hidden: el.hidden, text: el.textContent, ph: window.__bn.R.ph, t: window.__bn.R.t, ban: window.__bn.ban, got: g.hidden, bar: !document.querySelector('.bn-banned-bar').hidden, clock: window.__bn.clock.text }; });
  ok(!ban.hidden && ban.t === 0 && /BANNED TONIGHT/.test(ban.text) && /ALWAYS TURN THEM AWAY/.test(ban.text) && / \+ /.test(ban.text), `BANNED TONIGHT: the troublemaker is up, BIG — "${ban.text.replace(/BANNED TONIGHT|REMEMBER.*/g, '').trim()}" (TWO traits)`);
  ok(ban.ban.on && !ban.ban.ready && ban.got && ban.bar && /LOOK AT THEM/.test(ban.text), 'THE CARD: GOT HIM is not there yet (the first 1.5 s: LOOK AT THEM… over a bar that fills, in the button\'s own slot)');
  const foot0 = await u.p.evaluate(() => { const r = document.querySelector('.bn-banned-foot').getBoundingClientRect(); return [r.top, r.height]; });
  const drawnBan = await ink(u.p);
  ok(drawnBan.n > drawnBan.w * drawnBan.h * 0.08, `THE CARD: their picture is DRAWN (${(drawnBan.n * 100 / (drawnBan.w * drawnBan.h)).toFixed(0)} % of the line's canvas)`);
  await tap(u, 300, 500); await tap(u, 90, 500); await u.p.evaluate(() => window.__bn.gotHim());
  ok((await st(u.p)).state === 'ban' && await u.p.evaluate(() => window.__bn.R.t === 0 && window.__bn.queue() === 0), 'THE CARD: taps on the street — and a GOT HIM asked before its time — do nothing');
  ok(await waitFor(u.p, 'window.__bn.ban.ready', 4000), 'THE CARD: after 1.5 s the GOT HIM button is up');
  const got = await u.p.evaluate(() => { const g = document.querySelector('.bn-got'), r = g.getBoundingClientRect(), f = document.querySelector('.bn-banned-foot').getBoundingClientRect(), s = document.querySelector('.bn-banned-s').getBoundingClientRect(); return { text: g.textContent, w: r.width, h: r.height, top: r.top, bottom: r.bottom, footTop: f.top, H: innerHeight, sH: s.height, t: window.__bn.R.t, clock: window.__bn.clock.text, wait: document.querySelector('.bn-sign').classList.contains('is-wait') }; });
  ok(Math.abs(got.footTop - foot0[0]) < 0.5, `THE CARD: it did not jump as the button came (the foot's top ${foot0[0].toFixed(0)} → ${got.footTop.toFixed(0)} pt)`);
  ok(got.text === 'GOT HIM' && got.h >= 54 && got.w >= 250 && got.bottom < got.H - 60 && got.sH <= 18, `THE CARD: "${got.text}" — ${got.w.toFixed(0)} × ${got.h.toFixed(0)} pt, over the two halves' words; the reminder on one line`);
  await sleep(2200);
  const still = await u.p.evaluate(() => ({ state: window.__bn.state, t: window.__bn.R.t, clock: window.__bn.clock.text, snd: window.__bn.cues.total }));
  ok(still.state === 'ban' && still.t === 0 && still.clock === '60' && still.snd === 0, `THE CARD STAYS until the tap — ${((400 + 1500 + 2200) / 1000).toFixed(1)} s on: still up, the run's tick 0, the clock at ${still.clock}`);
  await snap(u, 'banned-390');
  await tapEl(u, '.bn-got');
  ok(await waitFor(u.p, "window.__bn.state === 'run'", 4000) && await waitFor(u.p, 'window.__bn.R.ph === 4') && await u.p.evaluate(() => window.__bn.R.t < 60 && window.__bn.R.ln === 0 && window.__bn.R.strikes === 0 && document.querySelector('.bn-banned').hidden && window.__bn.beat.on && window.__bn.beat.head === 'TONIGHT’S FIRST RULE'), 'GOT HIM: the card is gone for the whole run, the clock and the line start NOW — TONIGHT\'S FIRST RULE stands big (its own beat)');
  ok(await waitFor(u.p, 'window.__bn.R.ph === 1 || window.__bn.R.ph === 2') && await u.p.evaluate(() => !window.__bn.beat.on && window.__bn.R.ln === 0), 'THE FIRST RULE\'S BEAT: then the sign lights and the first guest walks up');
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
  // A DOUBLE TAP (B2a-FIX 2): two taps 40 ms apart — the second lands while the line still clears: DROPPED (a guest is never called
  // unseen); a tap made while the next guest walks up in plain view WAITS for the rope
  await waitFor(t.p, 'window.__can() && window.__bn.queue() === 0');
  const a = await st(t.p), r1 = await t.p.evaluate(() => window.__right());
  await tap(t, sideX(t, r1), 600); await sleep(40); await tap(t, sideX(t, r1), 600);
  ok(await waitFor(t.p, `window.__bn.R.ln >= ${a.ln + 1}`, 4000), 'A DOUBLE TAP: the first is a call');
  await sleep(1200);
  const dt = await st(t.p);
  ok(dt.ln === a.ln + 1 && dt.queue === 0 && dt.strikes === 0, `A DOUBLE TAP: the second was dropped — ${dt.ln - a.ln} call, nothing queued, no strike (the next guest is never called unseen)`);
  // (a call — then the next guest's walk is held where they walk up the middle in plain view; a tap THERE, then the walk goes on)
  await waitFor(t.p, 'window.__can() && window.__bn.queue() === 0');
  const rr = await t.p.evaluate(() => window.__right());
  await holdAt(t.p, 'R.ph === 1 && R.walk - R.wk >= 30');
  await tap(t, sideX(t, rr), 600);
  ok(await waitFor(t.p, 'window.__bn.paused', 8000), 'THE WALK: the next guest walks up in plain view');
  const wr = await t.p.evaluate(() => window.__right()), w0 = await st(t.p);
  await tap(t, sideX(t, wr), 600);
  await t.p.evaluate(() => window.__bn.resume());
  ok(await waitFor(t.p, `window.__bn.R.ln === ${w0.ln + 1}`, 4000), 'THE WALK: a tap made on the way up waited for the rope, then it was the call');
  const wl = await t.p.evaluate(() => { const R = window.__bn.R; return [R.log[R.ln * 3 - 1], R.at, R.log[R.ln * 3 - 3]]; });
  ok(wl[0] > wl[1] && wl[0] - wl[1] <= 2 && wl[2] === w0.i, `THE WALK: called at tick ${wl[0]}, the guest reached the rope at ${wl[1]} — never before`);
  // a WRONG call: a strike, −5 s, the miss card with what was missed, the line stands 1.5 s — a tap in it is dropped
  await waitFor(t.p, "window.__bn.R.ph !== 3 && window.__can() && window.__bn.queue() === 0", 8000);
  const b0 = await st(t.p), c0 = await t.p.evaluate(() => window.__bn.R.clk), r2 = await t.p.evaluate(() => window.__right());
  await tap(t, sideX(t, !r2), 600);
  ok(await waitFor(t.p, `window.__bn.R.strikes === ${b0.strikes + 1}`, 4000), 'THE MISS: the wrong half = a strike');
  await tap(t, sideX(t, true), 600); await tap(t, sideX(t, false), 600);
  const bz = await t.p.evaluate(() => ({ ph: window.__bn.R.ph, i: window.__bn.R.i, clk: window.__bn.R.clk, clock: window.__bn.clock, t: document.querySelector('.bn-buzz-t').textContent, w: document.querySelector('.bn-buzz-w').textContent, on: [...document.querySelectorAll('.bn-strike.is-on')].length, k: document.querySelector('.bn-buzz').classList.contains('is-on'), streak: document.querySelector('.bn-mult').textContent }));
  ok(bz.ph === 3 && bz.i === b0.i && bz.t === 'WRONG CALL' && bz.w.length > 8 && bz.on === b0.strikes + 1 && bz.k && bz.streak === '×1', `THE MISS: the line stands, the missed guest stays — "${bz.w}"; a strike mark filled; the streak is gone`);
  ok(bz.clk <= c0 - 300 + 1 && bz.clock.flash === '−5' && bz.clock.bad, `THE MISS: −5 s off THE SHIFT CLOCK (${c0} → ${bz.clk} ticks), "${bz.clock.flash}" flashes red beside it`);
  await snap(t, 'buzzer-390');
  await sleep(700);
  const bm = await t.p.evaluate(() => ({ ph: window.__bn.R.ph, clk: window.__bn.R.clk, on: window.__bn.miss.on }));
  ok(bm.ph === 3 && bm.clk === bz.clk && bm.on, 'THE MISS: still up 0.7 s later — the clock frozen under the card');
  await waitFor(t.p, 'window.__bn.R.ph !== 3');
  const b1 = await st(t.p);
  ok(b1.ln === b0.ln + 1 && b1.i === b0.i + 1 && b1.queue === 0, 'THE MISS: the taps made in it were dropped (no call, nothing queued)');
  // THE SHIFT CLOCK: nobody taps — the clock runs at the rope (no strike, no call), and the HUD's number follows it
  await waitFor(t.p, 'window.__bn.R.ph === 2', 8000);
  const k0 = await t.p.evaluate(() => ({ clk: window.__bn.R.clk, txt: window.__bn.clock.text }));
  await sleep(2100);
  const k1 = await t.p.evaluate(() => ({ clk: window.__bn.R.clk, txt: window.__bn.clock.text, strikes: window.__bn.R.strikes, ln: window.__bn.R.ln, ph: window.__bn.R.ph }));
  ok(k1.ph === 2 && k0.clk - k1.clk >= 100 && k1.strikes === b1.strikes && k1.ln === b1.ln && k1.txt === String(Math.ceil(k1.clk / 60)), `THE SHIFT CLOCK: a guest left at the rope — the clock runs (${k0.txt} → ${k1.txt} s), no strike, no call (no TOO SLOW)`);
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
  ok(hud.score === String(hud.R) && hud.mult === '×4' && hud.speed === `LEVEL ${hud.tier}` && hud.words.length > 3, `RUN: the HUD — ${hud.score} points · STREAK ${hud.mult} (THE CAP) · ${hud.speed} · the sign "${hud.words}"`);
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
  ok(e.last.strikes === 3 && e.last.wrongs === 3 && /THREE STRIKES/.test(e.text) && e.last.lets + e.last.aways === e.last.rights + e.last.wrongs && e.best === String(e.last.score) && e.r[0] >= 0 && e.r[3] <= 844, `THE END: the counts add up (${e.last.lets} in · ${e.last.aways} away · best streak ${e.last.best}); this browser keeps the best`);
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
  // a run → its ONE string → pasted into a fresh page → played back to the same end. (B2a-FIX 2: real taps — ten right calls, then three
  //  wrong ones; a good bot's run lasts minutes under THE SHIFT CLOCK)
  const t = await open('seed=5&speed=300');
  ok(await waitFor(t.p, READY) && await toDoor(t), 'REPLAY LINE: the door (the walk at 3 × the speed)');
  await eyes(t.p);
  for (let k = 0; k < 13; k++) {
    if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__bn.R.ph !== 3 && window.__can() && window.__bn.queue() === 0)", 15000)) break;
    if ((await st(t.p)).state !== 'run') break;
    const ln = (await st(t.p)).ln, right = await t.p.evaluate(() => window.__right());
    await tap(t, sideX(t, k < 10 ? right : !right), 640);
    await waitFor(t.p, `window.__bn.R.ln > ${ln} || window.__bn.state !== 'run'`, 4000);
  }
  ok(await waitFor(t.p, "window.__bn.state === 'end'", 20000), 'REPLAY LINE: its run ended');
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
    // (B2a-FIX 1: where a party stands — the next guest, a pair, a wide guest, the doorway's edges — is THE FIT's, and `--only=cover`
    //  holds it over full nights: NOTHING COVERS WHAT YOU JUDGE)
    const hit = (a, b2) => a[0] < b2[2] && b2[0] < a[2] && a[1] < b2[3] && b2[1] < a[3];
    ok(!hit(g.hudL, g.sign) && !hit(g.hudR, g.sign) && !hit(g.hudL, g.tab) && !hit(g.hudL, g.hudR) && g.hudR[2] <= W - 44 && g.hudL[0] >= 44, `LAYOUT ${w}: the HUD — score + streak left, strikes + speed right — clear of the sign, the LAB tab and both 44 pt corners`);
    ok(g.sign[0] >= 8 && g.sign[2] <= W - 8 && g.wordsIn && g.labA[0] >= 8 && g.labL[2] <= W - 4 && !hit(g.labA, g.labL) && g.ghostA[3] <= g.labA[1] + 2 && g.labA[3] <= H, `LAYOUT ${w}: the sign inside the screen, its words on one line; TURN AWAY + LET IN in their corners under their marks`);
    // every sign this night can show fits its box
    const fit = await t.p.evaluate(async () => {
      const N = await import('/js/games/bouncer/night.js'), T = await import('/js/games/bouncer/tuning.js'), el = document.querySelector('.bn-sign-w'); let worst = 0, n = 0, long = '';
      for (const F of T.FAMILIES) { const rules = []; for (const a of [...F.main, ...F.side]) rules.push(N.ruleOf(a, 1), N.ruleOf(a, 0)); for (const a of F.main) for (const b of F.side) rules.push(N.ruleOf(a, 1, b, 1), N.ruleOf(a, 1, b, 0), N.ruleOf(b, 1, a, 0)); rules.push(N.R_SAME);
        for (const r of rules) { const words = N.ruleWords(r), two = !N.ruleSame(r) && / GET IN$/.test(words), main = two ? words.replace(/ GET IN$/, '') : words; el.textContent = main; el.classList.toggle('is-long', main.length > 19 && main.length <= 25); el.classList.toggle('is-longer', main.length > 25); n++; const over = el.scrollWidth - el.clientWidth; if (over > worst) { worst = over; long = main; } } }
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
        const sFit = v.pose(N, 0, 1);
        out.push({ name, thing: best >= 0 ? S.PROP_KEYS[best] : 'nothing', want: Math.max(bt, P.TALL[b]), hair: P.TALL[b] >= bt, row: topRow(), s: sFit });   // (hair: the guest's own groomed hair is the tallest thing — its tip is a wisp of strands, its first SOLID pixel sits well under the box's top)
      }
      v.pose(N, 0, 0);
      return { out, i: v.info(), pxm: P.pxm };
    });
    // (THE FIT: a guest wider than the doorway stands a step back — their top is lower by their own scale)
    const m2 = px.i.k / px.pxm, low = px.out.map(o => ({ ...o, y: o.row / px.i.dpr, calc: px.i.yh + 1.25 * px.i.k * o.s - o.want * m2 * o.s }));
    // (a sprite's first rows are soft — a hair tip, a prop's bright edge: the first SOLID pixel sits a few pt under its box's top, never over it)
    ok(low.every(o => o.row >= 0 && o.y >= o.calc - 1 && o.y - o.calc <= (o.hair ? 30 : 6) && o.y >= px.i.signB), `LAYOUT ${w}: the DRAWN pixels agree — ${low.map(o => `${o.name} in ${o.thing}: the highest pixel at ${o.y.toFixed(1)} pt (the tables say ${o.calc.toFixed(1)})`).join(' · ')} — all under the sign's ${px.i.signB}`);
    noErrors(r, `LAYOUT ${w} (pixels)`);
    await r.close();
  }
}

// ---- NOTHING COVERS WHAT YOU JUDGE (B2a-FIX 1 — docs/testing.md): over FULL NIGHTS at 390 / 402 / 430, for EVERY party as it stands at
// the rope: each guest's FACE box + every RULE PROP's box is (1) inside the screen, under the sign, (2) not behind THE DOORWAY's
// jamb, (3) not overlapped by another guest's pixels or by the rope (a pair's second guest and the rope are drawn after: the PIXELS
// of those sprites inside the box are counted), and (4) the party's edges are inside the doorway. `view.probe()` is the view's own
// layout (the same fit() the frame draws from) — and three LIVE frames a size prove the canvas agrees with it.
// `--layout=old` = B2a's places (`?layout=old`): the same test, RED.
const OLD_LAYOUT = argv.includes('--layout=old');
async function coverNight(t, family, house, seeds, parties) {
  return t.p.evaluate(async (family, house, seeds, parties) => {
    const NT = await import('/js/games/bouncer/night.js'), T = await import('/js/games/bouncer/tuning.js');
    const v = window.__bn.view, P = window.__bn.sprites, N = NT.createNight(), bad = [], seen = { parties: 0, pairs: 0, boxes: 0, small: 1, next: 0, colour: 0 };
    const dc = document.querySelector('.bn-door'), dctx = dc && !dc.hidden ? dc.getContext('2d') : null, dpr = v.info().dpr;
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    const solid = (img, s, box) => {      // the share of `box` (CSS px) that one sprite covers with solid pixels
      const w = Math.max(1, Math.ceil(box[2])), h = Math.max(1, Math.ceil(box[3]));
      cv.width = w; cv.height = h; cx.setTransform(s.m[0], s.m[1], s.m[2], s.m[3], s.m[4] - box[0], s.m[5] - box[1]);
      cx.drawImage(img, s.src[0], s.src[1], s.src[2], s.src[3], s.dst[0], s.dst[1], s.dst[2], s.dst[3]);
      const d = cx.getImageData(0, 0, w, h).data; let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++;
      return n / (w * h);
    };
    const aabb = s => { const xs = [], ys = []; for (const [x, y] of [[s.dst[0], s.dst[1]], [s.dst[0] + s.dst[2], s.dst[1]], [s.dst[0], s.dst[1] + s.dst[3]], [s.dst[0] + s.dst[2], s.dst[1] + s.dst[3]]]) { xs.push(s.m[0] * x + s.m[2] * y + s.m[4]); ys.push(s.m[1] * x + s.m[3] * y + s.m[5]); } return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    for (const seed of seeds) {
      NT.resetNight(N, seed, T.TUNE, { family, house });
      v.night(N);
      for (let i = 0; i < parties; i++) {
        NT.ensureLine(N, i + 8);
        const pr = v.probe({ i }); seen.parties++; if (pr.pair) seen.pairs++; if (pr.s < seen.small) seen.small = pr.s;
        const who = `seed ${seed} party ${i}${pr.pair ? ' (a pair)' : ''}`;
        if (pr.edges[0] < pr.open[0] - 1 || pr.edges[1] > pr.open[1] + 1) bad.push(`${who}: the party is ${Math.round(pr.edges[1] - pr.edges[0])} pt wide at × ${pr.s.toFixed(2)} — ${Math.round(Math.max(pr.open[0] - pr.edges[0], pr.edges[1] - pr.open[1]))} pt past the doorway`);
        if (pr.pair && pr.guests[1].own.length && pr.guests[0].own.length) {
          const a = pr.guests[0].own.map(aabb), b = pr.guests[1].own.map(aabb), gap = Math.min(...b.map(q => q[0])) - Math.max(...a.map(q => q[2]));
          if (gap < 0.03 * pr.k) bad.push(`${who}: the two stand ${gap.toFixed(1)} pt apart (a clear gap: ${(0.03 * pr.k).toFixed(0)} pt at least)`);
        }
        pr.guests.forEach((g, gi) => {
          for (const j of g.judge) {
            const b = j.box, what = `${who}: ${T.BODIES[g.body]}'s ${j.what}`; seen.boxes++;
            if (b[0] < 0 || b[0] + b[2] > pr.W || b[1] < pr.signB || b[1] + b[3] > pr.H) { bad.push(`${what} is off the screen / in the sign (x ${Math.round(b[0])}…${Math.round(b[0] + b[2])} · y ${Math.round(b[1])}…${Math.round(b[1] + b[3])})`); continue; }
            if (dctx) {      // THE DOORWAY's jamb over it
              const d = dctx.getImageData(Math.floor(b[0] * dpr), Math.floor(b[1] * dpr), Math.max(1, Math.ceil(b[2] * dpr)), Math.max(1, Math.ceil(b[3] * dpr))).data; let n = 0;
              for (let q = 3; q < d.length; q += 4) if (d[q] > 128) n++;
              if (n / (d.length / 4) > 0.03) bad.push(`${what} is ${(100 * n / (d.length / 4)).toFixed(0)} % behind the doorway's jamb`);
            }
            for (const s of g.over) {      // what is drawn AFTER this guest: a pair's second guest · the rope
              const q = aabb(s);
              if (q[0] >= b[0] + b[2] || q[2] <= b[0] || q[1] >= b[1] + b[3] || q[3] <= b[1]) continue;
              const img = s.img === 'rope' ? P.rope : P.img[s.img], c = solid(img, s, b);
              if (c > 0.04) bad.push(`${what} is ${(c * 100).toFixed(0)} % covered by ${s.img === 'rope' ? 'the rope' : 'the other guest of the pair'}`);
            }
          }
          void gi;
        });
        if (!pr.next.pair) { seen.next++; if (pr.next.colour) seen.colour++; }
      }
    }
    return { bad, seen };
  }, family, house, seeds, parties);
}
if (want('cover')) {
  const FAM = ['head', 'hands', 'jacket', 'wrist'];
  for (const [w, h] of SIZES) {
    let all = [], n = { parties: 0, pairs: 0, boxes: 0, small: 1, next: 0, colour: 0 };
    for (let f = 0; f < 4; f++) {
      // (a night's own atlases must be in: the page is opened on that family — then every party of 3 nights + 1 PAIRS ALL NIGHT is probed)
      const t = await open(`seed=7&house=plain&family=${FAM[f]}${OLD_LAYOUT ? '&layout=old' : ''}`, { w, h });
      ok(await waitFor(t.p, READY), `COVER ${w}: ${FAM[f]} night's page`);
      for (const [house, seeds, parties] of [[0, [11, 12, 13], 160], [f === 1 ? 0 : 1, [21, 22], 120]]) {
        const r = await coverNight(t, f, house, seeds, parties);
        all = all.concat(r.bad.map(x => `${FAM[f]}: ${x}`)); for (const k of ['parties', 'pairs', 'boxes', 'next', 'colour']) n[k] += r.seen[k]; n.small = Math.min(n.small, r.seen.small);
      }
      noErrors(t, `COVER ${w} ${FAM[f]}`);
      await t.close();
    }
    ok(all.length === 0 && n.parties > 2000 && n.pairs > 150, `COVER ${w}: NOTHING COVERS WHAT YOU JUDGE — ${n.parties} parties (${n.pairs} pairs), ${n.boxes} face + rule-prop boxes: all inside the screen + the doorway, none overlapped by another guest or the rope; the smallest party stands at × ${n.small.toFixed(2)}; the NEXT guest was in colour for ${n.colour} of ${n.next}${all.length ? ` — ${all.length} WRONG: ${all.slice(0, 6).join(' | ')}` : ''}`);
  }
  // ---- … and the LIVE canvas agrees with the probe: a party held at the rope — its drawn pixels end where the probe says its edges are
  if (!OLD_LAYOUT) for (const [w, h] of SIZES) {
    const t = await open('seed=31&house=pairs&family=head&bot=ace', { w, h });
    ok(await waitFor(t.p, READY), `COVER ${w}: the live page`);
    await holdAt(t.p, 'R.ph === 2 && R.t - R.at > 4 && R.i >= 3 && (R.N.gF[R.i & 63] & 1)');
    ok(await toDoor(t) && await waitFor(t.p, 'window.__bn.paused', 90000), `COVER ${w}: a pair held at the rope`);
    await sleep(500);   // (the leavers are gone: only the queue is on the canvas)
    const live = await t.p.evaluate(() => {
      const v = window.__bn.view, pr = v.probe(window.__bn.R), c = document.querySelector('.bn-line'), dpr = v.info().dpr, top = v.top(window.__bn.R.i);
      // the canvas, in the band between the party's top and its shoulders (above the rope + the queue's far heads are behind): the solid columns
      const y0 = Math.round((top + 4) * dpr), y1 = Math.round((top + 0.30 * pr.k) * dpr), d = c.getContext('2d').getImageData(0, y0, c.width, y1 - y0).data;
      let rowTop = -1; const full = c.getContext('2d').getImageData(0, 0, c.width, Math.round((top + 6) * dpr)).data;
      for (let i = 3; i < full.length; i += 4) if (full[i] > 200) { rowTop = ((i >> 2) / c.width) | 0; break; }
      void d;
      return { top, rowTop: rowTop / dpr, signB: pr.signB, timer: pr.timer };
    });
    ok(live.rowTop >= live.signB && Math.abs(live.rowTop - live.top) <= 8, `COVER ${w}: the LIVE canvas agrees — the pair's highest drawn pixel at ${live.rowTop.toFixed(1)} pt, the probe's ${live.top.toFixed(1)}`);
    noErrors(t, `COVER ${w} live`);
    await t.close();
  }
}

// ---- FAIR MISSES (B2a-FIX 1 → 2): THE MISS CARD is OFF the guest, names THE RIGHT CALL, rings the deciding prop; THE MISS stops the game
// 1.5 s (the clock frozen, taps ignored, the card + the ring held); THE RULE IS FROZEN under it — a miss on the LAST guest before a
// scheduled change: the card + the sign stay on the old rule, then the change is its OWN BEAT (the line empty, the sign dark, the new rule
// big in the middle) and only then the next guest walks up.
if (want('miss')) {
  for (const [w, h] of SIZES) {
    // `layer=2` starts two guests before the FIRST FLIPPED sign; the 2nd guest (the last under the old sign) gets a wrong call
    const t = await open('seed=7&house=plain&family=head&layer=2', { w, h });
    ok(await waitFor(t.p, READY), `MISS ${w}: the page`);
    const plan = await t.p.evaluate(() => { const R = window.__bn.R, N = R.N; let c = 0; while (c + 1 < N.sn && N.sAt[c + 1] <= R.T.from) c++; return { from: R.T.from, at1: N.sAt[c + 1], c, r0: N.sRule[c], r1: N.sRule[c + 1], flip: N.sFlip[c + 1] }; });
    ok(plan.at1 - plan.from === 2 && plan.flip === 1, `MISS ${w}: the run starts two guests before the first FLIPPED sign (guest ${plan.from}, the sign changes at ${plan.at1})`);
    // (the first guest gets a right call by a real tap — the line moves only on a call — then the last one before the change is held)
    ok(await toDoor(t), `MISS ${w}: the door`);
    await eyes(t.p);
    await waitFor(t.p, 'window.__can() && window.__bn.queue() === 0', 20000);
    await holdAt(t.p, `R.ph === 2 && R.i === ${plan.at1 - 1} && R.t - R.at > 6`);
    await tap(t, sideX(t, await t.p.evaluate(() => window.__right())), h * 0.75);
    ok(await waitFor(t.p, 'window.__bn.paused', 60000), `MISS ${w}: the last guest before the change stands at the rope`);
    const right = await t.p.evaluate(() => window.__right());
    await t.p.evaluate(() => window.__bn.resume());
    await tap(t, sideX(t, !right), h * 0.75);
    await holdAt(t.p, 'R.ph === 3 && R.phT < 40');
    ok(await waitFor(t.p, 'window.__bn.paused', 20000), `MISS ${w}: a WRONG CALL on the last guest before the change — the pause holds the line`);
    await sleep(120);
    const a = await t.p.evaluate(async () => {
      const NT = await import('/js/games/bouncer/night.js'), s = window.__bn, v = s.view, R = s.R, pr = v.probe(R), card = document.querySelector('.bn-buzz-box').getBoundingClientRect();
      const boxes = pr.guests.flatMap(g => g.judge.map(j => j.box)), hit = boxes.filter(b => b[0] < card.right && b[0] + b[2] > card.left && b[1] < card.bottom && b[1] + b[3] > card.top).length;
      const sign = document.querySelector('.bn-sign').getBoundingClientRect();
      return { miss: s.miss, old: NT.ruleWords(R.N.sRule[R.ci]), rule: R.rule, ci: R.ci, ph: R.ph, phT: R.phT, hit, card: [card.left, card.top, card.right, card.bottom], signB: sign.bottom, top: v.top(R.i), rings: v.info().rings, H: pr.H, font: parseFloat(getComputedStyle(document.querySelector('.bn-buzz-w')).fontSize), fits: document.querySelector('.bn-buzz-w').scrollWidth <= document.querySelector('.bn-buzz-box').clientWidth };
    });
    console.log(`     MISS ${w}: the card says "${a.miss.title} · ${a.miss.words}" under the sign "${a.miss.sign}"`);
    ok(a.miss.on && a.miss.title === 'WRONG CALL' && new RegExp(` → ${right ? 'LET IN' : 'TURN AWAY'}$`).test(a.miss.words) && !/match the sign/i.test(a.miss.words) && a.font >= 14 && a.fits, `MISS ${w}: THE MISS CARD names THE RIGHT CALL in big words ("${a.miss.words}", ${a.font} px)`);
    ok(a.hit === 0 && (a.card[1] >= a.signB - 1 && (a.card[3] <= a.top + 2 || a.miss.low)), `MISS ${w}: the card is OFF the guest — ${a.miss.low ? 'low, over the rope' : `under the sign (${a.card[1].toFixed(0)}–${a.card[3].toFixed(0)} pt), the party's top at ${a.top.toFixed(0)}`}; it covers none of their face / rule-prop boxes`);
    ok(a.rings >= 1, `MISS ${w}: the deciding prop is RINGED on the guest (${a.rings} ring${a.rings === 1 ? '' : 's'})`);
    ok(a.miss.sign === a.old && a.rule === plan.r0 && a.ci === plan.c && a.miss.rule === plan.r0 && a.phT < 40, `MISS ${w}: THE RULE IS FROZEN under the card a whole second in — the sign still says "${a.miss.sign}" (the rule the miss was judged by)`);
    await snap(t, `miss-frozen-${w}`);
    // the card clears — THEN the change's BEAT: the line empty, the sign dark, the new rule big + FLIPPED; no guest at the rope
    await t.p.evaluate(() => { window.__bn.resume(); window.__bn.hold = R => R.ph === 4 && R.phT < 60; });
    ok(await waitFor(t.p, 'window.__bn.paused', 20000), `MISS ${w}: after the pause, the change's beat`);
    await sleep(120);
    const b2 = await t.p.evaluate(async () => { const NT = await import('/js/games/bouncer/night.js'), R = window.__bn.R; return { miss: window.__bn.miss, beat: window.__bn.beat, ci: R.ci, rule: R.rule, words: NT.ruleWords(R.rule), i: R.i, ph: R.ph, top: document.querySelector('.bn-beat-box').getBoundingClientRect().top, signB: document.querySelector('.bn-sign').getBoundingClientRect().bottom }; });
    ok(!b2.miss.on && b2.beat.on && b2.beat.dark && b2.ci === plan.c + 1 && b2.rule === plan.r1 && b2.i === plan.at1 && b2.ph === 4, `MISS ${w}: the change WAITED for the card — the card is gone, the sign is dark, the line stands empty`);
    // (a NO rule's second line, EVERYONE ELSE GETS IN, is the card's — not the rule's words)
    const norm = x => x.replace(/ EVERYONE ELSE GETS IN$/, '');
    ok(norm(b2.beat.words) === b2.words, `MISS ${w}: THE NEW RULE stands big in the middle: "${b2.beat.words}"${b2.beat.flipped ? ' — FLIPPED' : ''}`);
    ok(b2.beat.flipped, `MISS ${w}: a straight opposite says FLIPPED in big letters`);
    await snap(t, `beat-flipped-${w}`);
    await t.p.evaluate(() => { window.__bn.resume(); window.__bn.hold = R => R.ph === 1; });
    ok(await waitFor(t.p, 'window.__bn.paused', 20000), `MISS ${w}: … then the next guest walks up`);
    const c2 = await t.p.evaluate(async () => { const NT = await import('/js/games/bouncer/night.js'); return { sign: window.__bn.miss.sign, now: NT.ruleWords(window.__bn.R.rule), beat: window.__bn.beat }; });
    ok(c2.sign.replace(/ EVERYONE ELSE GETS IN$/, '') === c2.now && c2.sign !== a.old && !c2.beat.on && !c2.beat.dark, `MISS ${w}: the sign lit with the new rule: "${a.old}" → "${c2.sign}"`);
    noErrors(t, `MISS ${w}`);
    await t.close();
  }
}

// ---- A RULE CHANGE IS ITS OWN BEAT (B2a-FIX 2): over a whole run with a bot, every change — the line empty (nobody at the rope), the
// sign dark, the big card up, taps ignored, the clock frozen, 1.5 s — never while a guest is callable
if (want('beat')) {
  const t = await open('seed=21&house=plain&family=wrist&bot=decent&auto=1&speed=200', { w: 402, h: 874 });
  ok(await waitFor(t.p, READY), 'BEAT: the page');
  const r = await t.p.evaluate(() => new Promise(res => {
    const out = { beats: 0, bad: [], frames: 0 }; let was = -1, clk = -1, ci = -1;
    const f = () => {
      const s = window.__bn, R = s.R, b = s.beat;
      if (R.ph === 4) {
        out.frames++;
        if (!b.on || !b.dark) out.bad.push(`tick ${R.t}: the beat card ${b.on ? 'up' : 'NOT up'}, the sign ${b.dark ? 'dark' : 'LIT'}`);
        if (clk >= 0 && was === 4 && R.clk !== clk) out.bad.push(`tick ${R.t}: the clock ran in a beat`);
        if (ci !== R.ci && was !== 4) out.beats++;
      } else if (b.on) out.bad.push(`tick ${R.t}: the card is up in phase ${R.ph}`);
      if (R.ph === 2 && ci >= 0 && R.ci !== ci && was === 2) out.bad.push(`tick ${R.t}: the rule changed under a callable guest`);
      was = R.ph; clk = R.clk; ci = R.ci;
      if (out.beats >= 6 || s.state === 'end') res(out); else requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }));
  ok(r.beats >= 6 && r.bad.length === 0 && r.frames > 6 * 30, `BEAT: ${r.beats} rule changes, each its own beat (${r.frames} frames of it) — the card up, the sign dark, the clock frozen, never under a callable guest${r.bad.length ? ` — ${r.bad.slice(0, 4).join(' | ')}` : ''}`);
  noErrors(t, 'BEAT');
  await t.close();
}

// ---- THE SHIFT CLOCK (B2a-FIX 2): the HUD's number = the engine's clock (whole seconds); +1 a right call, +2 a pair, −5 a wrong one; under
// 10 s it pulses red; it is frozen in the walk
if (want('clock')) {
  for (const [w, h] of SIZES) {
    const t = await open('seed=31&house=pairs&family=head&layer=4', { w, h });   // (PAIRS ALL NIGHT pairs from guest 20: jump past the gentle minute)
    ok(await waitFor(t.p, READY) && await toDoor(t), `CLOCK ${w}: the door`);
    await eyes(t.p);
    const seen = { single: 0, pair: 0 };
    for (let k = 0; k < 14 && (seen.single < 1 || seen.pair < 1); k++) {
      if (!await waitFor(t.p, 'window.__can() && window.__bn.queue() === 0', 15000)) break;
      const pair = await t.p.evaluate(() => (window.__bn.R.N.gF[window.__bn.R.i & 63] & 1) === 1), c0 = await t.p.evaluate(() => window.__bn.R.clk), right = await t.p.evaluate(() => window.__right()), ln = (await st(t.p)).ln;
      await tap(t, sideX(t, right), h * 0.75);
      await waitFor(t.p, `window.__bn.R.ln > ${ln}`, 4000);
      // (the clock runs between reading it and the tap: the call's own +/− is the engine's evClk)
      const c = await t.p.evaluate(() => ({ clk: window.__bn.R.clk, d: window.__bn.R.evClk, clock: window.__bn.clock }));
      if (pair) { seen.pair++; ok(c.d === 120 && c.clk > c0 && c.clock.flash === '+2' && !c.clock.bad, `CLOCK ${w}: a pair let through right — +2 s ("${c.clock.flash}" in green)`); }
      else { seen.single++; if (seen.single === 1) ok(c.d === 60 && c.clk > c0 - 30 && c.clock.flash === '+1' && !c.clock.bad, `CLOCK ${w}: a right call — +1 s ("${c.clock.flash}" in green)`); }
    }
    ok(seen.single >= 1 && seen.pair >= 1, `CLOCK ${w}: a single + a pair were called (${seen.single} · ${seen.pair})`);
    // frozen in the walk, the number = the engine's
    await holdAt(t.p, 'R.ph === 1 && R.walk - R.wk >= 20');
    ok(await waitFor(t.p, 'window.__bn.paused', 15000), `CLOCK ${w}: a walk`);
    const w0 = await t.p.evaluate(() => window.__bn.R.clk);
    await t.p.evaluate(() => { window.__bn.resume(); window.__bn.hold = R => R.ph === 2; });
    await waitFor(t.p, 'window.__bn.paused', 8000);
    const w1 = await t.p.evaluate(() => ({ clk: window.__bn.R.clk, text: window.__bn.clock.text, box: (() => { const r = document.querySelector('.bn-clock').getBoundingClientRect(), l = document.querySelector('.bn-hud-l').getBoundingClientRect(), rr = document.querySelector('.bn-hud-r').getBoundingClientRect(); return [r.left, r.right, l.right, rr.left, r.top, r.bottom]; })(), font: parseFloat(getComputedStyle(document.querySelector('.bn-clock-n')).fontSize) }));
    ok(w1.clk === w0 && w1.text === String(Math.ceil(w1.clk / 60)), `CLOCK ${w}: frozen in the walk (${w0} → ${w1.clk} ticks); the HUD says ${w1.text} s`);
    console.log(`     CLOCK ${w}: the clock ${w1.box[0].toFixed(0)}–${w1.box[1].toFixed(0)} pt · the score's block ends at ${w1.box[2].toFixed(0)} · the strikes' starts at ${w1.box[3].toFixed(0)}`);
    ok(w1.box[0] > w1.box[2] + 2 && w1.box[1] < w1.box[3] - 2 && w1.font >= 30 && Math.abs((w1.box[0] + w1.box[1]) / 2 - w / 2) < 2, `CLOCK ${w}: a big number (${w1.font} px) at the top centre, clear of the score + the strikes`);
    // under 10 s it pulses red (the page's clock, set low)
    await t.p.evaluate(() => { window.__bn.R.clk = 540; window.__bn.resume(); });
    ok(await waitFor(t.p, 'window.__bn.clock.low', 4000), `CLOCK ${w}: under 10 s the number pulses red`);
    await snap(t, `clock-low-${w}`);
    noErrors(t, `CLOCK ${w}`);
    await t.close();
  }
}

// ---- THE LINE MOVES CLEAN (B2a-FIX 2 — docs/testing.md): over FULL RUNS at 390 / 402 / 430, EVERY FRAME from a guest stepping up to the
// call: once they show in colour, NOTHING is over their face or rule props — no other guest's pixels (the leaver is gone first, the queue
// behind), no doorway jamb, the rope no more than at the stand; and the leaver is gone in 0.25 s. `view.probe(R, true)` = the front party
// where the last frame DREW it. `--line=old` = B2a-FIX 1's line (in colour from its first step by the jamb, the walk starting under the
// leaver): the same test, RED.
const OLD_LINE = argv.includes('--line=old');
if (want('walk')) {
  for (const [w, h] of SIZES) {
    let bad = [], n = { frames: 0, colour: 0, boxes: 0, leave: 0, runs: 0 };
    for (const [fam, house, seed] of [['head', 'plain', 41], ['wrist', 'plain', 42], ['jacket', 'pairs', 43], ['hands', 'plain', 44]]) {
      const t = await open(`seed=${seed}&house=${house}&family=${fam}&bot=decent&auto=1${OLD_LINE ? '&line=old' : ''}`, { w, h });
      ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__bn.state === 'run'", 30000), `WALK ${w}: ${fam} — a bot works the door`);
      const r = await t.p.evaluate(async (fam) => {
        const s = window.__bn, v = s.view, P = s.sprites, bad = [], n = { frames: 0, colour: 0, boxes: 0, leave: 0 };
        const dc = document.querySelector('.bn-door'), dctx = dc && !dc.hidden ? dc.getContext('2d') : null, dpr = v.info().dpr;
        const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
        const solid = (img, sp, box) => { const ww = Math.max(1, Math.ceil(box[2])), hh = Math.max(1, Math.ceil(box[3])); cv.width = ww; cv.height = hh; cx.setTransform(sp.m[0], sp.m[1], sp.m[2], sp.m[3], sp.m[4] - box[0], sp.m[5] - box[1]); cx.drawImage(img, sp.src[0], sp.src[1], sp.src[2], sp.src[3], sp.dst[0], sp.dst[1], sp.dst[2], sp.dst[3]); const d = cx.getImageData(0, 0, ww, hh).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) k++; return k / (ww * hh); };
        const line = document.querySelector('.bn-line'), lctx = line.getContext('2d', { willReadFrequently: true });
        let lastCall = -1, lastI = -1;
        await new Promise(res => {
          const f = () => {
            const R = s.R;
            if (s.state !== 'run' || n.frames > 1400) { res(); return; }
            if (R.ph === 1 || R.ph === 2) {
              const pr = v.probe(R, true); n.frames++;
              if (pr.alpha > 0) {
                n.colour++;
                pr.guests.forEach(g => { for (const j of g.judge) {
                  const b = j.box; n.boxes++;
                  const what = `guest ${R.i} (${R.ph === 1 ? 'walking up' : 'at the rope'}, ${fam}) — ${j.what}`;
                  if (b[0] < 0 || b[0] + b[2] > pr.W || b[1] < pr.signB || b[1] + b[3] > pr.H) { bad.push(`${what}: off the screen`); continue; }
                  if (dctx) { const d = dctx.getImageData(Math.floor(b[0] * dpr), Math.floor(b[1] * dpr), Math.max(1, Math.ceil(b[2] * dpr)), Math.max(1, Math.ceil(b[3] * dpr))).data; let k = 0; for (let q = 3; q < d.length; q += 4) if (d[q] > 128) k++; if (k / (d.length / 4) > 0.03) bad.push(`${what}: ${(100 * k / (d.length / 4)).toFixed(0)} % behind the doorway's jamb`); }
                  for (const sp of g.over) { if (sp.img === 'rope' && R.ph === 2) continue; const c = solid(sp.img === 'rope' ? P.rope : P.img[sp.img], sp, b); if (c > 0.04 && sp.img !== 'rope') bad.push(`${what}: ${(c * 100).toFixed(0)} % covered by the other guest of the pair`); }
                } });
              }
            }
            // THE BAND IS ON THE WRIST, frame by frame (THE PACKAGE, PART 1): on every frame a band shows in colour its box overlaps the wrist's
            if ((R.ph === 1 || R.ph === 2) && fam === 'wrist') {
              const pr2 = v.probe(R, true);
              if (pr2.alpha > 0) for (const g of pr2.guests) {
                const wr = g.judge.find(j => j.what === 'wrist'), bd = g.judge.find(j => /^(red|yellow|green|blue|vip)$/.test(j.what));
                if (wr && bd) { n.bands = (n.bands || 0) + 1; const A = bd.box, B = wr.box; if (!(A[0] < B[0] + B[2] && B[0] < A[0] + A[2] && A[1] < B[1] + B[3] && B[1] < A[1] + A[3])) bad.push(`tick ${R.t}: guest ${R.i}'s ${bd.what} band [${A.map(Math.round)}] is OFF the wrist [${B.map(Math.round)}]`); }
              }
            }
            // the leaver is gone in 0.25 s: 300 ms after a call, nothing of them is left on the line beside the front party
            if (R.ln * 3 - 1 >= 0 && R.log[R.ln * 3 - 1] !== lastCall) { lastCall = R.log[R.ln * 3 - 1]; lastI = performance.now(); }
            if (lastI > 0 && performance.now() - lastI > 320 && performance.now() - lastI < 360) { n.leave++; const L = v.info().leaving; if (L) bad.push(`tick ${R.t}: a leaver still on the line ${Math.round(performance.now() - lastI)} ms after the call`); lastI = -1; }
            requestAnimationFrame(f);
          };
          requestAnimationFrame(f);
        });
        void lctx;
        return { bad, n, offRef: v.info().offRef };
      }, fam);
      // THE FLOATING WRISTBAND (THE PACKAGE, PART 1): a band / a held thing is never drawn on a frame it was not rendered for — the walk,
      // the raise, the wait and the LEAVE (the exit frames turned the body and the band rode its bone off the wrist)
      ok(r.offRef === 0, `WALK ${w} ${fam}: a thing shown RAISED was never drawn off its own frame (${r.offRef} times) — the walk up, the rope, the leave`);
      bad = bad.concat(r.bad.map(x => `${w} ${fam}: ${x}`)); for (const k of ['frames', 'colour', 'boxes', 'leave']) n[k] += r.n[k]; n.bands = (n.bands || 0) + (r.n.bands || 0); n.runs++;
      noErrors(t, `WALK ${w} ${fam}`);
      await t.close();
    }
    ok(bad.length === 0 && n.colour > 1500 && n.leave > 20 && n.bands > 200, `WALK ${w}: THE LINE MOVES CLEAN — ${n.frames} frames from a step up to the call (${n.colour} in colour), ${n.boxes} face + rule-prop boxes: nothing over them, nothing by the jamb; ${n.bands} band frames, each ON its wrist; ${n.leave} leavers checked gone 0.32 s after their call${bad.length ? ` — ${bad.length} WRONG: ${bad.slice(0, 5).join(' | ')}` : ''}`);
  }
}

// ---- THE REVIEW SET (B2a-FIX 1): 30 LIVE shots at 402 × 874 @3 for THE FRESH-EYES REVIEWER — every family, pairs (layer 4), late
// (layer 5), a TOO SLOW, a WRONG CALL, a miss right before a rule change, BANNED TONIGHT. `--only=review` + a shots folder.
if (ONLY.includes('review')) {
  const AT = 'R.ph === 2 && R.t - R.at > 6', PAIR = '(R.N.gF[R.i & 63] & 1)', BUZZ = 'R.ph === 3 && R.phT < 60';
  const SET = [
    ['r01-head-1', 'seed=4242&family=head&house=plain&bot=ace', `${AT} && R.i >= 1`], ['r02-head-2', 'seed=4242&family=head&house=plain&bot=ace', `${AT} && R.i >= 5`],
    ['r03-head-3', 'seed=51&family=head&house=plain&bot=ace', `${AT} && R.i >= 9`], ['r04-head-4', 'seed=52&family=head&house=flip&bot=ace', `${AT} && R.i >= 14`],
    ['r05-hands-1', 'seed=4242&family=hands&house=plain&bot=ace', `${AT} && R.i >= 1`], ['r06-hands-2', 'seed=4242&family=hands&house=plain&bot=ace', `${AT} && R.i >= 6`],
    ['r07-hands-3', 'seed=61&family=hands&house=plain&bot=ace', `${AT} && R.i >= 10`], ['r08-hands-4', 'seed=62&family=hands&house=dark&bot=ace', `${AT} && R.i >= 15`],
    ['r09-jacket-1', 'seed=4242&family=jacket&house=plain&bot=ace', `${AT} && R.i >= 1`], ['r10-jacket-2', 'seed=4242&family=jacket&house=plain&bot=ace', `${AT} && R.i >= 6`],
    ['r11-jacket-3', 'seed=71&family=jacket&house=plain&bot=ace', `${AT} && R.i >= 10`], ['r12-jacket-4', 'seed=72&family=jacket&house=vip&bot=ace', `${AT} && R.i >= 16`],
    ['r13-wrist-1', 'seed=4242&family=wrist&house=plain&bot=ace', `${AT} && R.i >= 1`], ['r14-wrist-2', 'seed=4242&family=wrist&house=plain&bot=ace', `${AT} && R.i >= 6`],
    ['r15-wrist-3', 'seed=81&family=wrist&house=plain&bot=ace', `${AT} && R.i >= 10`], ['r16-wrist-4', 'seed=82&family=wrist&house=decoy&bot=ace', `${AT} && R.i >= 16`],
    ['r17-pair-head', 'seed=4242&family=head&layer=4&bot=ace', `${AT} && ${PAIR}`], ['r18-pair-jacket', 'seed=4242&family=jacket&layer=4&bot=ace', `${AT} && ${PAIR}`],
    ['r19-pair-wrist', 'seed=4242&family=wrist&house=pairs&bot=ace', `${AT} && ${PAIR} && R.i >= 4`], ['r20-pair-pairs-night', 'seed=11&family=head&house=pairs&bot=ace', `${AT} && ${PAIR} && R.i >= 6`],
    ['r21-late-1', 'seed=4242&layer=5&family=jacket&bot=ace', `${AT} && R.i >= 133`], ['r22-late-2', 'seed=4242&layer=5&family=head&bot=ace', `${AT} && R.i >= 140`],
    ['r23-late-3', 'seed=3&layer=5&family=wrist&bot=ace', `${AT} && R.i >= 150 && ${PAIR}`],
    ['r24-beat', 'seed=7&family=head&house=plain&bot=ace', 'R.ph === 4 && R.ci >= 1 && R.phT < 50'], ['r25-beat-flipped', 'seed=9&family=wrist&house=plain&layer=2&bot=ace', 'R.ph === 4 && R.flip === 1 && R.phT < 50'],
    ['r26-wrong', 'seed=7&family=hands&house=plain&bot=rookie&speed=150', `${BUZZ} && R.evSide !== 0`],
    ['r27-miss-late', 'seed=7&family=head&house=plain&layer=5&bot=rookie', `${BUZZ} && R.evSide !== 0`],
    ['r28-banned', 'seed=7&family=jacket', 'CARD'], ['r29-banned-double', 'seed=8&family=wrist&house=double', 'CARD'],
    ['r30-vip', 'seed=4&family=jacket&house=vip&bot=ace', `${AT} && (R.N.gF[R.i & 63] & 2)`],
  ];
  const ONE_R = (argv.find(x => x.startsWith('--shot=')) || '').slice(7);   // (--shot=r20: the shots whose name starts so)
  for (const [name, q, hold] of SET) {
    if (ONE_R && !name.startsWith(ONE_R)) continue;
    const t = await open(q, { w: 402, h: 874, dpr: 3 });
    let got = await waitFor(t.p, READY);
    if (got && hold === 'CARD') got = await toCard(t);   // (THE TROUBLEMAKER'S CARD, its GOT HIM up)
    else if (got) { await holdAt(t.p, hold); got = await toDoor(t) && await waitFor(t.p, 'window.__bn.paused', 120000); }
    await sleep(450);
    await snap(t, name);
    ok(got, `REVIEW: ${name}`);
    noErrors(t, `REVIEW ${name}`);
    await t.close();
  }
}

// ---- THE FEEL SET (THE PACKAGE, PART 1): 30 LIVE shots at 402 × 874 @3 for THE FRESH-EYES REVIEWER, as a first-time player — the
// troublemaker's card + GOT HIM, a swipe mid-drag + snapped back + committed, his miss card, each streak level's rope glow, a strike,
// the rule change's beat, the skateboard on EVERY body that carries it, a walk-up with a wristband frame by frame, the VIP band, tickets
// on a dark + a light shirt. `--only=feel` + a shots folder.
if (ONLY.includes('feel')) {
  const CUFFS = (1 << P_RED) | (1 << P_YELLOW) | (1 << P_GREEN) | (1 << P_BLUE);
  /** a night whose line brings, early, ONE guest (never a pair, never the troublemaker) that `pred(props, body, flags)` picks → { seed, i } */
  const find = (fam, pred, { house = 'plain', min = 1, max = 24, from = 1 } = {}) => {
    const N = createNight(), F = BN_FAMILIES.findIndex(f => f.id === fam), H = BN_HOUSES.findIndex(h => h.id === house);
    for (let seed = from; seed < from + 4000; seed++) {
      resetNight(N, seed, BN_TUNE, { family: F, house: H }); ensureLine(N, max + 1);
      for (let i = min; i <= max; i++) { const m = i & BN_LM, f = N.gF[m]; if ((f & BN_PAIR) || (f & BN_BAN)) continue; if (pred(N.gP0[m], N.gL0[m] & 7, f, N.gT0[m])) return { seed, i }; }
    }
    return null;
  };
  const AT = i => `R.ph === 2 && R.t - R.at > 6 && R.i === ${i}`;
  let nShot = 0;
  const held = async (name, q, hold, wait = 180000) => {
    const t = await open(q, { w: 402, h: 874, dpr: 3 });
    let got = await waitFor(t.p, READY);
    if (got && hold === 'CARD') got = await toCard(t);
    else if (got) { await holdAt(t.p, hold); got = await toDoor(t) && await waitFor(t.p, 'window.__bn.paused', wait); }
    await sleep(500);
    await snap(t, name); nShot++;
    ok(got, `FEEL: ${name}`);
    noErrors(t, `FEEL ${name}`);
    await t.close();
  };
  // ---- THE TROUBLEMAKER'S CARD
  { const t = await open('seed=7&family=head', { w: 402, h: 874, dpr: 3 });
    ok(await waitFor(t.p, READY), 'FEEL: the page'); await tapEl(t, '.bn-night .final-bar'); await waitFor(t.p, "window.__bn.state === 'ban'", 8000); await sleep(600);
    await snap(t, 'f01-card-first-second'); nShot++;
    await waitFor(t.p, 'window.__bn.ban.ready', 5000); await sleep(200); await snap(t, 'f02-card-got-him'); nShot++; await t.close(); }
  await held('f03-card-double-trouble', 'seed=8&family=jacket&house=double', 'CARD');
  // ---- SWIPE: mid-drag · snapped back · committed
  { const t = await open('seed=21&house=plain&family=head', { w: 402, h: 874, dpr: 3 });
    ok(await waitFor(t.p, READY) && await toDoor(t), 'FEEL: the door (swipe)'); await eyes(t.p);
    await waitFor(t.p, 'window.__bn.R.ph === 2 && window.__can()', 15000); await sleep(200);
    await touch(t.cdp, 'touchStart', 201, 520); for (let k = 1; k <= 8; k++) { await touch(t.cdp, 'touchMove', 201 + 9 * k, 520); await sleep(20); }
    ok(await t.p.evaluate(() => document.querySelector('.bn-let').classList.contains('is-arm') && !document.querySelector('.bn-away').classList.contains('is-arm')), 'FEEL: dragging right lights the LET IN mark');
    await sleep(200); await snap(t, 'f04-swipe-mid-drag'); nShot++;
    await touch(t.cdp, 'touchEnd'); await sleep(500); await snap(t, 'f05-swipe-snapped-back'); nShot++;
    const right = await t.p.evaluate(() => window.__right()), dir = right ? 1 : -1;
    // (held 6 ticks — 0.1 s — after the call: the leaver is mid-way out, and the view's clock stands still under the hold)
    await holdAt(t.p, 'R.ln === 1 && R.ph === 1 && R.walk - R.wk >= 6');
    await touch(t.cdp, 'touchStart', 201, 520); for (let k = 1; k <= 9; k++) { await touch(t.cdp, 'touchMove', 201 + dir * 13 * k, 520); await sleep(10); }
    ok(await waitFor(t.p, 'window.__bn.paused', 4000) && await t.p.evaluate(() => window.__bn.R.ln === 1 && window.__bn.view.info().leaving === 1), 'FEEL: the swipe was the call — the guest is on their way out');
    await sleep(250); await snap(t, 'f06-swipe-committed'); nShot++; await touch(t.cdp, 'touchEnd'); await t.close(); }
  // ---- THE STREAK's four levels, a strike
  { const t = await open('seed=33&house=plain&family=head', { w: 402, h: 874, dpr: 3 });
    ok(await waitFor(t.p, READY) && await toDoor(t), 'FEEL: the door (streak)'); await eyes(t.p);
    const call = async wrong => { if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__bn.R.ph === 2 && window.__can() && window.__bn.queue() === 0)", 15000)) return false; const s = await st(t.p), right = await t.p.evaluate(() => window.__right()); await tap(t, sideX(t, wrong ? !right : right), 640); return waitFor(t.p, `window.__bn.R.ln > ${s.ln}`, 3000); };
    let k = 7;
    for (const need of [0, 5, 12, 20]) {
      while ((await st(t.p)).streak < need) await call(false);
      await holdAt(t.p, 'R.ph === 2 && R.t - R.at > 4'); await waitFor(t.p, 'window.__bn.paused', 20000); await t.p.evaluate(() => window.__bn.skip(1000)); await sleep(250);
      await snap(t, `f${String(k).padStart(2, '0')}-streak-x${k - 6}`); k++; nShot++;
      await t.p.evaluate(() => window.__bn.resume());
    }
    await call(true); await sleep(160); await snap(t, 'f11-strike-the-glow-dies'); nShot++; await t.close(); }
  await held('f12-beat-new-rule', 'seed=7&family=head&house=plain&bot=ace', 'R.ph === 4 && R.ci >= 1 && R.phT < 50');
  // ---- A TROUBLEMAKER LET IN: the miss card with their picture
  { const t = await open('seed=7&house=plain&family=head&layer=5', { w: 402, h: 874, dpr: 3 });
    ok(await waitFor(t.p, READY) && await toDoor(t), 'FEEL: the door (the troublemaker)'); await eyes(t.p);
    const at = await t.p.evaluate(() => window.__bn.R.N.banAt[0]); let guard = 0;
    while ((await st(t.p)).i < at && guard++ < 40) { if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__bn.R.ph === 2 && window.__can() && window.__bn.queue() === 0)", 15000)) break; const s = await st(t.p), right = await t.p.evaluate(() => window.__right()); await tap(t, sideX(t, right), 640); await waitFor(t.p, `window.__bn.R.ln > ${s.ln}`, 3000); }
    await waitFor(t.p, `window.__bn.R.i === ${at} && window.__bn.R.ph === 2 && window.__can()`, 15000); await tap(t, sideX(t, true), 640);
    ok(await waitFor(t.p, 'window.__bn.miss.on', 4000), 'FEEL: the troublemaker was let in'); await sleep(250); await snap(t, 'f13-miss-card-troublemaker'); nShot++; await t.close(); }
  // ---- THE SKATEBOARD on every body that carries it (HANDS NIGHT)
  let n = 14;
  for (const body of BODIES) {
    const b = BODIES.indexOf(body), g = find('hands', (p, bb) => bb === b && ((p >> P_BOARD) & 1) === 1);
    if (!g) { console.log(`     (FEEL: ${body} never carries a skateboard — THE BAN TABLE)`); continue; }
    await held(`f${n++}-skateboard-${body}`, `seed=${g.seed}&family=hands&house=plain&bot=ace`, AT(g.i));
  }
  // ---- A WALK-UP WITH A WRISTBAND, frame by frame (WRISTBAND NIGHT): grey in the doorway → the colours come → at the rope
  { const g = find('wrist', p => (p & CUFFS) !== 0, { min: 2, max: 8 }), q = `seed=${g.seed}&family=wrist&house=plain&bot=ace`;
    for (const [k, name] of [[22, 'a-grey-step'], [27, 'b-colours-come'], [30, 'c-nearer'], [34, 'd-last-step']]) await held(`f${n}-wrist-walk-${name}`, q, `R.i === ${g.i} && R.ph === 1 && R.walk - R.wk >= ${k}`);
    await held(`f${n++}-wrist-walk-e-at-the-rope`, q, AT(g.i)); }
  // ---- THE GOLD VIP BAND: on a dark body, on a pale one, and on WRISTBAND NIGHT beside the colour bands
  for (const [name, fam, pred] of [['vip-dark-body', 'head', (p, b, f) => (f & BN_VIP) !== 0 && b === 0], ['vip-pale-body', 'jacket', (p, b, f) => (f & BN_VIP) !== 0 && (b === 3 || b === 6)], ['vip-on-wristband-night', 'wrist', (p, b, f) => (f & BN_VIP) !== 0]]) {
    const g = find(fam, pred, { min: 20, max: 30 });
    if (g) await held(`f${n++}-${name}`, `seed=${g.seed}&family=${fam}&house=plain&bot=ace`, AT(g.i)); else ok(false, `FEEL: no night found for ${name}`);
  }
  // ---- TICKETS: on a dark shirt, on a light one, with a band
  for (const [name, pred] of [['ticket-dark-shirt', (p, b) => ((p >> P_TICKET) & 1) === 1 && b === 0 && !(p & CUFFS)], ['ticket-light-shirt', (p, b) => ((p >> P_TICKET) & 1) === 1 && b === 1 && !(p & CUFFS)], ['ticket-with-a-band', (p, b) => ((p >> P_TICKET) & 1) === 1 && (p & CUFFS) !== 0]]) {
    const g = find('wrist', pred, { min: 1, max: 30 });
    if (g) await held(`f${n++}-${name}`, `seed=${g.seed}&family=wrist&house=plain&bot=ace`, AT(g.i)); else ok(false, `FEEL: no night found for ${name}`);
  }
  console.log(`     THE FEEL SET: ${nShot} shots in ${OUT}`);
}

// ---- THE CAPTURE WITH SOUND (THE PACKAGE, PART 1 — a reviewer can not hear, the owner can): a bot's night as ONE .mp4 — the page's
// own picture (the tab's screencast, frame by frame, at its own times) + the page's own SOUND (the audio engine's master output, the
// very samples a phone's speaker would get, recorded in the page) — muxed by ffmpeg. Local only:
//   FFMPEG=<ffmpeg.exe> node bouncer-lab.mjs "<chromium>" <folder> --only=capture [--run=seed=88&bot=rookie] [--secs=66]
if (ONLY.includes('capture')) {
  const FF = process.env.FFMPEG, RUN = (argv.find(a => a.startsWith('--run=')) || '').slice(6) || 'seed=88&bot=rookie', CAP_S = Number((argv.find(a => a.startsWith('--secs=')) || '').slice(7)) || 66;
  if (!FF || !existsSync(FF) || !OUT) console.log('SKIP capture: it needs FFMPEG=<an ffmpeg> and a folder');
  else {
    const t = await open(RUN, { w: 402, h: 874, dpr: 2 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, 'window.__bn.snd && window.__bn.snd.state().core', 20000), 'CAPTURE: the page, the calls\' sounds decoded');
    // the first touch (the LAB tab, opened + closed: no run starts) unlocks the sound; every loop is in before the door opens
    await tapEl(t, '.bn-tab'); await sleep(200); await tapEl(t, '.bn-tab');
    ok(await waitFor(t.p, 'window.__bn.snd.state().unlocked && window.__bn.snd.state().all', 40000), 'CAPTURE: the sound is unlocked, every bed + the music decoded');
    // THE SOUND: the engine's master → a stream → a recorder (the same samples the destination gets)
    const a0 = await t.p.evaluate(() => new Promise(res => {
      const AE = window.__bn.audio, ctx = AE.getContext(), dest = ctx.createMediaStreamDestination();
      AE.getMaster().connect(dest);
      const rec = new MediaRecorder(dest.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 }), chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      window.__cap = { rec, chunks, stop: () => new Promise(r2 => { rec.onstop = async () => { const b = new Uint8Array(await new Blob(chunks).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); r2(btoa(s)); }; rec.stop(); }) };
      rec.onstart = () => res(Date.now());
      rec.start(1000);
    }));
    // THE PICTURE: every frame the tab paints, with its own time
    const frames = [];
    t.cdp.on('Page.screencastFrame', f => { frames.push([f.metadata.timestamp * 1000, f.data]); t.cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await t.cdp.send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1 });
    await sleep(600);
    await tapEl(t, '.bn-night .final-bar');
    ok(await waitFor(t.p, "window.__bn.state === 'run'", 15000), 'CAPTURE: the door (the bot taps GOT HIM after 1.5 s)');
    await sleep(CAP_S * 1000);
    await t.cdp.send('Page.stopScreencast');
    const audio = await t.p.evaluate(() => window.__cap.stop()), led = await t.p.evaluate(() => { const s = window.__bn.snd.state(); return { cues: Array.from(window.__bn.cues.count), starts: s.starts, missed: s.missed.reduce((x, y) => x + y, 0), state: window.__bn.state, t: window.__bn.R.t, n: window.__bn.R.n, strikes: window.__bn.R.strikes, best: window.__bn.R.best }; });
    const dir = join(OUT, 'capture-tmp'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'audio.webm'), Buffer.from(audio, 'base64'));
    let list = '';
    frames.forEach(([ts, data], k) => { const f = `f${String(k).padStart(5, '0')}.jpg`; writeFileSync(join(dir, f), Buffer.from(data, 'base64')); const d = k + 1 < frames.length ? Math.max(0.001, (frames[k + 1][0] - ts) / 1000) : 0.05; list += `file '${f}'\nduration ${d.toFixed(4)}\n`; });
    list += `file 'f${String(frames.length - 1).padStart(5, '0')}.jpg'\n`;
    writeFileSync(join(dir, 'list.txt'), list);
    const lead = Math.max(0, (frames[0][0] - a0) / 1000), mp4 = join(OUT, 'run-with-sound.mp4');
    const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-ss', lead.toFixed(3), '-i', 'audio.webm', '-vf', 'fps=30,scale=804:-2', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4], { cwd: dir, encoding: 'utf8' });
    ok(r.status === 0 && existsSync(mp4), `CAPTURE: ${frames.length} frames + the sound → ${mp4} (${r.stderr ? r.stderr.slice(-200) : 'muxed'})`);
    // the proof it is not a silent film: the file's own loudness (EBU R128) + every sound an event asked for started
    const m = spawnSync(FF, ['-hide_banner', '-nostats', '-i', mp4, '-map', '0:a:0', '-af', 'ebur128=peak=sample', '-f', 'null', '-'], { encoding: 'utf8' }), sum = (m.stderr || '').slice((m.stderr || '').lastIndexOf('Summary:'));
    const I = Number((/I:\s+(-?[\d.]+) LUFS/.exec(sum) || [])[1]), PK = Number((/Peak:\s+(-?[\d.]+) dBFS/.exec(sum) || [])[1]), LRA = Number((/LRA:\s+(-?[\d.]+) LU/.exec(sum) || [])[1]);
    const dur = spawnSync(FF, ['-hide_banner', '-i', mp4], { encoding: 'utf8' }).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/), secs = dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : 0;
    console.log(`     THE CAPTURE: ${secs.toFixed(1)} s · ${frames.length} frames · the sound: ${I} LUFS integrated, peak ${PK} dBFS, range ${LRA} LU · the run: ${led.n} guests, ${led.strikes} strike(s), best streak ${led.best} · asked ${led.cues.join(' ')}`);
    ok(secs >= CAP_S - 2 && I > -40 && I < -8 && PK <= 0 && LRA > 1, `CAPTURE: ${secs.toFixed(0)} s WITH SOUND — ${I} LUFS, peak ${PK} dBFS (not silent, not clipped; its loudness moves ${LRA} LU: the door opens and shuts)`);
    ok(SND_SHOTS.every((n, i) => led.starts[i] === led.cues[i]) && led.missed === 0 && led.cues[0] >= 10, `CAPTURE: every sound the night asked for is IN it (${led.starts.reduce((x, y) => x + y, 0)} started, none missed)`);
    writeFileSync(join(OUT, 'run-with-sound.txt'), `THE BOUNCER — THE PACKAGE, PART 1 — run-with-sound.mp4\n/bouncer-lab?${RUN} — a ${RUN.match(/bot=(\w+)/) ? RUN.match(/bot=(\w+)/)[1] : ''} bot works the door, ${secs.toFixed(0)} s.\nThe picture: the tab's own frames. The sound: the page's audio engine's master output (what a speaker gets), recorded in the page.\nLoudness (EBU R128): ${I} LUFS integrated · peak ${PK} dBFS · range ${LRA} LU.\nThe night: ${led.n} guests judged, ${led.strikes} strike(s), best streak ${led.best}.\nSounds asked = started: ${SND_SHOTS.map((n, i) => `${n} ${led.starts[i]}`).filter(x => !/ 0$/.test(x)).join(' · ')}\n`);
    rmSync(dir, { recursive: true, force: true });
    noErrors(t, 'CAPTURE');
    await t.close();
  }
}

// ---- THE BAR (B2a-FIX 2): the FRESH-EYES REVIEWER's set — a FIRST-TIME player's view, 402 × 874 @3: a ROOKIE bot's first 25 guests
// (every guest at the rope, every other one walking up, the first rule's beat, the first change's beat, a miss's pause), then later
// moments (a FLIPPED beat, a pair, the troublemaker, a combined rule, late) and WRISTBAND NIGHT. `--only=bar` + a shots folder.
// A shot = the page's own hold on the moment; the set is in time order (b01 …).
if (ONLY.includes('bar')) {
  let nShot = 0;
  /** one page, a list of moments: the page holds at each wanted moment once (the first that comes), a shot, resume — until `max` */
  const series = async (tag, q, wanted, max) => {
    const t = await open(q, { w: 402, h: 874, dpr: 3 });
    ok(await waitFor(t.p, READY), `BAR ${tag}: the page`);
    await t.p.evaluate(src => { window.__taken = new Set(); window.__key = ''; const want = new Function('R', `return (${src});`); window.__bn.hold = R => { const k = want(R); if (!k || window.__taken.has(k)) return false; window.__taken.add(k); window.__key = k; return true; }; }, wanted);
    await toDoor(t);
    let got = 0;
    while (got < max) {
      if (!await waitFor(t.p, "window.__bn.paused || window.__bn.state !== 'run'", 120000)) break;
      if (!(await t.p.evaluate(() => window.__bn.paused))) break;
      await sleep(400);
      const k = await t.p.evaluate(() => window.__key);
      nShot++; got++;
      await snap(t, `b${String(nShot).padStart(2, '0')}-${tag}-${k}`);
      const nextHold = await t.p.evaluate(() => { const h = window.__bn.hold; window.__bn.resume(); window.__bn.hold = h; return true; });
      void nextHold;
    }
    noErrors(t, `BAR ${tag}`);
    await t.close();
    return got;
  };
  // (the moments, as keys: a beat · a guest walking up the middle · a guest at the rope (before the rookie's call) · a miss's pause)
  const FIRST = "R.i > 24 ? '' : R.ph === 4 && R.phT < 45 ? `beat${R.ci}` : R.ph === 1 && R.walk - R.wk >= 28 && (R.i & 1) === 0 ? `walk${R.i}` : R.ph === 2 && R.t - R.at > 24 ? `rope${R.i}` : R.ph === 3 && R.phT < 50 ? `miss${R.i}` : ''";
  const a = await series('first25', 'seed=7&house=plain&family=head&bot=rookie', FIRST, 40);
  ok(a >= 38, `BAR: a rookie's first 25 guests — ${a} shots (every guest at the rope, every other walking up, the beats, the miss)`);
  const LATER = [
    ['flipped', 'seed=9&house=plain&family=head&layer=2&bot=rookie', "R.ph === 4 && R.flip === 1 && R.phT < 45 ? 'flipped' : ''"],
    ['pair', 'seed=4242&family=head&layer=4&bot=rookie', "R.ph === 2 && R.t - R.at > 24 && (R.N.gF[R.i & 63] & 1) ? `pair${R.i}` : ''"],
    ['pair-jacket', 'seed=4242&family=jacket&layer=4&bot=rookie', "R.ph === 2 && R.t - R.at > 24 && (R.N.gF[R.i & 63] & 1) ? `pair${R.i}` : ''"],
    ['troublemaker', 'seed=7&house=plain&family=head&bot=ace', "R.ph === 2 && R.t - R.at > 4 && (R.N.gF[R.i & 63] & 12) ? `ban${R.i}` : ''"],
    ['combined', 'seed=7&house=plain&family=head&layer=3&bot=rookie', "R.ph === 2 && R.t - R.at > 24 && R.i >= R.T.from + 3 && ((R.rule >> 6) & 31) > 0 ? `combi${R.i}` : ''"],
    ['late', 'seed=3&house=plain&family=jacket&layer=5&bot=rookie', "R.ph === 2 && R.t - R.at > 24 && R.i >= 133 ? `late${R.i}` : ''"],
  ];
  for (const [tag, q, w] of LATER) await series(tag, q, w, tag === 'pair' || tag === 'late' ? 2 : 1);
  // WRISTBAND NIGHT: the band presented — a beat, guests at the rope (bands, a bare wrist, a ticket under a combined rule later)
  await series('wrist', 'seed=14&house=plain&family=wrist&bot=rookie', "R.i > 16 ? '' : R.ph === 4 && R.phT < 45 ? `beat${R.ci}` : R.ph === 2 && R.t - R.at > 24 && (R.i % 2 === 0) ? `rope${R.i}` : R.ph === 3 && R.phT < 50 ? `miss${R.i}` : ''", 9);
  await series('wrist-ticket', 'seed=14&house=plain&family=wrist&layer=3&bot=rookie', "R.ph === 2 && R.t - R.at > 24 && R.i >= R.T.from + 3 ? `rope${R.i}` : ''", 2);
  console.log(`     THE BAR: ${nShot} shots in ${OUT}`);
}

if (want('shots')) {
  const ONE_S = (argv.find(x => x.startsWith('--shot=')) || '').slice(7);   // (--shot=15: the screens whose name starts so)
  const shot = async (name, q, { w = 390, h = 844, hold = null, door = true, how = false, wait = null, wrong3 = false } = {}) => {
    if (ONE_S && !name.startsWith(ONE_S)) return;
    const t = await open(q, { w, h, dpr: w > 700 ? 1 : 3, how });
    let got = await waitFor(t.p, READY);
    if (door && got && hold === 'CARD') got = await toCard(t);
    else if (door && got) { if (hold) await holdAt(t.p, hold); got = await toDoor(t); if (hold) got = await waitFor(t.p, 'window.__bn.paused', 90000); }
    // (B2a-FIX 2: three wrong calls end a run at once — a bot's run lasts minutes under THE SHIFT CLOCK)
    if (wrong3 && got) { await eyes(t.p); for (let k = 0; k < 3; k++) { await waitFor(t.p, "window.__bn.state !== 'run' || (window.__bn.R.ph === 2 && window.__bn.queue() === 0)", 20000); await t.p.evaluate(() => window.__bn.press(window.__right() ? 1 : 2)); await waitFor(t.p, `window.__bn.R.strikes > ${k} || window.__bn.state !== 'run'`, 5000); } }
    if (wait) got = got && await waitFor(t.p, wait, 90000);
    await sleep(350);
    await snap(t, `${name}-${w}`);
    ok(got, `SHOTS: ${name} at ${w} × ${h}`);
    noErrors(t, `SHOTS ${name} ${w}`);
    await t.close();
  };
  const AT_ROPE = 'R.ph === 2 && R.t - R.at > 6';
  const ONE_W = Number((argv.find(x => x.startsWith('--w=')) || '').slice(4)) || 0;   // (--w=390: one size, for a quick look)
  for (const [w, h] of [...SIZES, [1440, 900]].filter(z => !ONE_W || z[0] === ONE_W)) {
    await shot('01-how', 'seed=7', { w, h, door: false, how: true });
    await shot('02-tonight', 'seed=7', { w, h, door: false });
    await shot('03-banned', 'seed=7', { w, h, hold: 'CARD' });
    await shot('04-door-simple', 'seed=7&house=plain&family=head&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 2` });
    await shot('05-combined', 'seed=7&house=plain&family=head&layer=3&bot=ace', { w, h, hold: `${AT_ROPE} && R.ci >= 4 && R.i >= R.N.sAt[4] + 2` });
    await shot('06-pair', 'seed=7&house=pairs&family=jacket&bot=ace', { w, h, hold: `${AT_ROPE} && (R.N.gF[R.i & 63] & 1) && R.i >= 2` });
    await shot('07-hands', 'seed=9&house=plain&family=hands&layer=3&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= R.T.from + 5` });
    await shot('08-wrist-vip', 'seed=4&house=vip&family=jacket&bot=ace', { w, h, hold: `${AT_ROPE} && (R.N.gF[R.i & 63] & 2)` });
    await shot('09-wristband', 'seed=12&house=plain&family=wrist&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 3` });
    await shot('10-buzzer', 'seed=7&house=plain&bot=rookie', { w, h, hold: 'R.ph === 3 && R.phT < 60' });
    await shot('16-beat', 'seed=7&house=plain&family=head&bot=ace', { w, h, hold: 'R.ph === 4 && R.ci >= 1 && R.phT < 50' });
    await shot('17-flipped', 'seed=7&house=plain&family=head&layer=2&bot=ace', { w, h, hold: 'R.ph === 4 && R.flip === 1 && R.phT < 50' });
    await shot('18-walk', 'seed=7&house=plain&family=wrist&bot=ace', { w, h, hold: 'R.ph === 1 && R.i >= 3 && R.walk - R.wk >= 28' });
    await shot('11-dark', 'seed=7&house=dark&bot=ace', { w, h, hold: `${AT_ROPE} && R.dark === 1` });
    await shot('12-end', 'seed=7', { w, h, wrong3: true, wait: "window.__bn.state === 'end'" });
    await shot('13-late', 'seed=3&layer=5&bot=ace', { w, h, hold: `${AT_ROPE} && R.i >= 150` });
    await shot('14-double', 'seed=7&house=double', { w, h, hold: 'CARD' });
    await shot('15-same', 'seed=4&house=same&family=head&bot=ace', { w, h, hold: `${AT_ROPE} && (R.rule >> 12) & 1 && R.i > R.N.sAt[R.ci] + 1` });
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

// ---- SWIPE (THE PACKAGE, PART 1): a REAL THUMB — tap left, tap right, swipe each way, a flick each way, a short swipe that snaps back
if (want('swipe')) {
  const t = await open('seed=21&house=plain&family=head', { w: 402, h: 874 });
  ok(await waitFor(t.p, READY) && await toDoor(t), 'SWIPE: the door is open');
  await eyes(t.p);
  const W = t.w, mid = W / 2, Y = 520;
  const info = () => t.p.evaluate(() => ({ d: window.__bn.view.dragInfo(), g: window.__bn.gesture, ln: window.__bn.R.ln, q: window.__bn.queue(), strikes: window.__bn.R.strikes, sw: window.__bn.swipes, ph: window.__bn.R.ph, i: window.__bn.R.i, side: window.__bn.R.ln ? window.__bn.R.log[window.__bn.R.ln * 3 - 2] : 0 }));
  const atRope = () => waitFor(t.p, "window.__bn.R.ph === 2 && window.__can() && window.__bn.queue() === 0 && !window.__bn.gesture.down", 15000);
  /** a drag from the middle: `dx` px in `steps` moves, `gap` ms apart — the finger stays down */
  const dragTo = async (dx, steps = 8, gap = 14) => { await touch(t.cdp, 'touchStart', mid, Y); for (let k = 1; k <= steps; k++) { await touch(t.cdp, 'touchMove', mid + dx * k / steps, Y); await sleep(gap); } };
  // ---- A SHORT SWIPE SNAPS BACK: 60 pt, held, let go — the guest followed + leaned, then sprang back; NO call
  ok(await atRope(), 'SWIPE: a guest at the rope');
  const s0 = await info(), where0 = await t.p.evaluate(() => window.__bn.view.probe(window.__bn.R, true).guests[0].x);
  await dragTo(60, 6, 30); await sleep(160);
  const mdrag = await info(), whereD = await t.p.evaluate(() => window.__bn.view.probe(window.__bn.R, true).guests[0].x);
  ok(mdrag.g.drag && !mdrag.g.done && mdrag.d.i === s0.i && Math.abs(mdrag.d.x - 60 * 0.4) < 0.01 && Math.abs(whereD - where0 - 24) < 0.5 && mdrag.d.a > 0.03 && mdrag.ln === s0.ln && mdrag.q === 0, `A SHORT SWIPE: 60 pt right — the guest follows a little (${mdrag.d.x.toFixed(0)} pt) and leans (${(mdrag.d.a * 57.3).toFixed(1)}°); no call yet`);
  await snap(t, 'swipe-402-mid-drag');
  await touch(t.cdp, 'touchEnd');
  const back = await info();
  ok(back.d.back && back.ln === s0.ln && back.q === 0, 'A SHORT SWIPE: let go short of a quarter of the width — the guest SNAPS BACK');
  await sleep(450);
  const rest = await info(), where1 = await t.p.evaluate(() => window.__bn.view.probe(window.__bn.R, true).guests[0].x);
  ok(rest.d.i === -1 && rest.d.x === 0 && rest.ln === s0.ln && rest.strikes === s0.strikes && rest.i === s0.i && Math.abs(where1 - where0) < 0.5, 'A SHORT SWIPE: … and is back where they stood — NO call, the same guest waits');
  await snap(t, 'swipe-402-snapped-back');
  // ---- A LONG HOLD (no movement, 0.7 s) is no tap · a tap that wobbles 4 pt still is
  await touch(t.cdp, 'touchStart', mid + 80, Y); await sleep(700); await touch(t.cdp, 'touchEnd'); await sleep(120);
  ok((await info()).ln === s0.ln, 'A LONG HOLD (0.7 s, no movement): no call');
  // ---- the six gestures, each on a guest whose RIGHT call is its side (the oracle's eyes, a thumb's hands)
  const todo = { tapL: 0, tapR: 0, swipeL: 0, swipeR: 0, flickL: 0, flickR: 0, keyL: 0, keyR: 0 };
  let shot = false;
  for (let n = 0; n < 60 && Object.values(todo).some(v => !v); n++) {
    if (!await atRope()) break;
    const a = await info(), right = await t.p.evaluate(() => window.__right()), S = right ? 'R' : 'L', dir = right ? 1 : -1;
    const kind = ['tap', 'swipe', 'flick', 'key'].find(k => !todo[k + S]);
    if (!kind) { await tap(t, sideX(t, right), Y); await waitFor(t.p, `window.__bn.R.ln > ${a.ln}`, 3000); continue; }
    if (kind === 'tap') {
      await touch(t.cdp, 'touchStart', sideX(t, right), Y); await touch(t.cdp, 'touchMove', sideX(t, right) + 4, Y + 3); await touch(t.cdp, 'touchEnd');
    } else if (kind === 'swipe') {
      // (started on the WRONG half on purpose: a swipe's side is its DIRECTION, never where it began)
      await touch(t.cdp, 'touchStart', sideX(t, !right), Y);
      for (let k = 1; k <= 9; k++) { await touch(t.cdp, 'touchMove', sideX(t, !right) + dir * W * 0.3 * k / 9, Y); await sleep(12); }
      const m = await info();
      ok(m.g.done && m.g.down && m.sw === a.sw + 1 && (m.ln === a.ln + 1 || m.q === 1), `SWIPE ${right ? 'RIGHT' : 'LEFT'}: past a quarter of the width the call COMMITS — the finger still down`);
      if (!shot) { await snap(t, 'swipe-402-commit'); shot = true; }
      await sleep(60); await touch(t.cdp, 'touchEnd');
    } else if (kind === 'flick') {
      // 60 pt as fast as the thumb goes (three events back to back, then the lift): far short of a quarter of the width (100 pt) — the
      // SPEED commits it, at the lift (the three are sent in ONE batch: a round trip a touch would be the test's own slowness)
      await Promise.all([touch(t.cdp, 'touchStart', mid, Y), touch(t.cdp, 'touchMove', mid + dir * 30, Y), touch(t.cdp, 'touchMove', mid + dir * 60, Y)]);
      const pre = await info();
      ok(!pre.g.done && pre.g.drag && pre.ln === a.ln && pre.q === 0, `FLICK ${right ? 'RIGHT' : 'LEFT'}: 60 pt is short of the threshold — no call while the finger is down`);
      // (the oracle's look took a moment: one more move, then the lift at once — the last 40 ms are what a flick's speed is read from)
      await Promise.all([touch(t.cdp, 'touchMove', mid + dir * 62, Y), touch(t.cdp, 'touchMove', mid + dir * 90, Y), touch(t.cdp, 'touchEnd')]);
    } else await t.p.keyboard.press(right ? 'ArrowRight' : 'ArrowLeft');
    ok(await waitFor(t.p, `window.__bn.R.ln === ${a.ln + 1}`, 4000), `${kind.toUpperCase()} ${right ? 'RIGHT' : 'LEFT'}: a call`);
    const z = await info();
    ok(z.side === (right ? 2 : 1) && z.strikes === a.strikes, `${kind.toUpperCase()} ${right ? 'RIGHT = LET IN' : 'LEFT = TURN AWAY'} — the right call, no strike`);
    await sleep(700);
    const z2 = await info();
    ok(z2.ln === a.ln + 1 && z2.q === 0, `${kind.toUpperCase()} ${right ? 'RIGHT' : 'LEFT'}: ONE call — never a double (nothing queued 0.7 s later)`);
    todo[kind + S] = 1;
  }
  ok(Object.values(todo).every(v => v), `SWIPE: a tap, a swipe, a flick and a key on EACH side were made (${Object.entries(todo).filter(e => !e[1]).map(e => e[0]).join(' ') || 'all eight'})`);
  // ---- a WRONG call by a swipe: a strike — the guest stays, and springs back under the miss card
  ok(await atRope(), 'SWIPE: a guest for the wrong call');
  const w0 = await info(), wr = await t.p.evaluate(() => window.__right());
  await dragTo((wr ? -1 : 1) * W * 0.32, 9, 12);
  ok(await waitFor(t.p, `window.__bn.R.strikes === ${w0.strikes + 1}`, 3000), 'A WRONG SWIPE: a strike');
  await touch(t.cdp, 'touchEnd'); await sleep(350);
  const w1 = await info();
  ok(w1.ph === 3 && w1.d.i === -1 && w1.i === w0.i, 'A WRONG SWIPE: the guest stays at the rope under the miss card — sprung back');
  // ---- A SWIPE THAT STARTS IN THE MISS'S PAUSE DOES NOTHING — even when it ends after the pause
  await dragTo(W * 0.35, 9, 12);
  const dead = await info();
  ok(dead.g.dead && !dead.g.drag && dead.d.i === -1 && dead.sw === w1.sw && dead.q === 0, 'A SWIPE BEGUN IN A PAUSE: dead — nothing follows the finger, nothing is called');
  await waitFor(t.p, 'window.__bn.R.ph === 2', 6000); await sleep(100);
  await touch(t.cdp, 'touchMove', mid + W * 0.45, Y); await sleep(60); await touch(t.cdp, 'touchEnd'); await sleep(300);
  const dead2 = await info();
  ok(dead2.ln === w1.ln && dead2.q === 0 && dead2.sw === w1.sw && dead2.strikes === w1.strikes, 'A SWIPE BEGUN IN A PAUSE: … still nothing when it ends after the pause, on the next guest');
  // ---- the run's own proof: the log replays (a swipe is an ordinary call to the engine)
  for (let k = 0; k < 3; k++) { if (!await atRope()) break; const r = await t.p.evaluate(() => window.__right()), a = await info(); await dragTo((r ? -1 : 1) * W * 0.3, 8, 10); await touch(t.cdp, 'touchEnd'); await waitFor(t.p, `window.__bn.R.strikes > ${a.strikes} || window.__bn.state !== 'run'`, 4000); await waitFor(t.p, "window.__bn.state !== 'run' || window.__bn.R.ph !== 3", 6000); }
  ok(await waitFor(t.p, "window.__bn.state === 'end'", 20000), 'SWIPE: three wrong swipes in all end the night');
  const last = await t.p.evaluate(() => ({ same: window.__bn.last.same, replay: document.querySelector('.bn-replay').textContent, wrongs: window.__bn.last.wrongs }));
  ok(last.same && /^✓ REPLAY = LIVE/.test(last.replay) && last.wrongs === 3, 'SWIPE: THE REPLAY LINE is green — swipes, flicks, taps and keys are the same calls to the engine');
  const pg = await t.p.evaluate(() => ({ y: scrollY, sel: String(getSelection()), vv: visualViewport ? visualViewport.scale : 1 }));
  ok(pg.y === 0 && pg.sel === '' && pg.vv === 1, 'SWIPE: nothing scrolled, selected or zoomed');
  noErrors(t, 'SWIPE');
  await t.close();
}

// ---- THE STREAK YOU FEEL (THE PACKAGE, PART 1): the rope's glow a streak level — its colour + its AREA on the canvas, each a clear step
if (want('streak')) {
  const t = await open('seed=33&house=plain&family=head', { w: 402, h: 874 });
  ok(await waitFor(t.p, READY) && await toDoor(t), 'STREAK: the door is open');
  await eyes(t.p);
  const call = async wrong => { if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__bn.R.ph === 2 && window.__can() && window.__bn.queue() === 0)", 15000)) return false; const s = await st(t.p); const right = await t.p.evaluate(() => window.__right()); await tap(t, sideX(t, wrong ? !right : right), 640); return waitFor(t.p, `window.__bn.R.ln > ${s.ln}`, 3000); };
  /** the line's canvas as it is drawn now (the frame held still): its pixels */
  const grab = () => t.p.evaluate(() => { const c = document.querySelector('.bn-line'); return Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data); });
  const frames = [], infos = [], huds = [];
  for (const need of [0, 5, 12, 20]) {
    while ((await st(t.p)).streak < need) await call(false);
    await holdAt(t.p, 'R.ph === 2 && R.t - R.at > 4');
    ok(await waitFor(t.p, 'window.__bn.paused', 20000), `STREAK: a guest held at the rope at a streak of ${need}`);
    // (the view's clock stands still under a hold: it is moved a second on — the flare of the level just reached is over: the steady glow)
    await t.p.evaluate(() => window.__bn.skip(1000)); await sleep(200);
    infos.push(await t.p.evaluate(() => window.__bn.view.info()));
    huds.push(await t.p.evaluate(() => ({ lv: document.querySelector('.bn-hud').dataset.lv, mult: document.querySelector('.bn-mult').textContent, col: getComputedStyle(document.querySelector('.bn-mult')).color })));
    await snap(t, `streak-402-x${infos.length}`);
    // THE SAME FROZEN FRAME at each level below this one too (the run is held: only the glow differs) — the pixels that change ARE the glow
    if (need === 20) {
      for (const sk of [0, 5, 12, 20]) { await t.p.evaluate(v => { window.__bn.R.streak = v; }, sk); await sleep(120); await t.p.evaluate(() => window.__bn.skip(1500)); await sleep(200); frames.push(await grab()); }
      await t.p.evaluate(() => { window.__bn.R.streak = 20; });
    }
    await t.p.evaluate(() => window.__bn.resume());
  }
  ok(infos.map(i => i.lv).join() === '0,1,2,3' && infos.map(i => i.glow.core).join() === '#27e0ff,#ffe94d,#ffc2ee,#ffffff', `STREAK: the rope's glow follows the multiplier — ×1 ${infos[0].glow.core} · ×2 ${infos[1].glow.core} · ×3 ${infos[2].glow.core} · ×4 ${infos[3].glow.core}`);
  ok(huds.map(h => h.mult).join() === '×1,×2,×3,×4' && huds.map(h => h.lv).join() === '1,2,3,4' && new Set(huds.map(h => h.col)).size === 4, `STREAK: the HUD's ×n says it and takes the level's colour (${huds.map(h => h.col).join(' · ')})`);
  // the glow's AREA: the pixels of the SAME frame that differ from its ×1 picture (for ×1: from its ×2 picture, where ×1 is the brighter)
  const diff = (A, B, pick) => { let n = 0, r = 0, g = 0, b = 0; for (let i = 0; i < A.length; i += 4) { if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) { n++; const P = pick ? A : B; r += P[i]; g += P[i + 1]; b += P[i + 2]; } } return { n, r: r / (n || 1), g: g / (n || 1), b: b / (n || 1) }; };
  const d1 = diff(frames[1], frames[0], true), d2 = diff(frames[2], frames[0], true), d3 = diff(frames[3], frames[0], true);
  console.log(`     THE GLOW's AREA (device px that differ from the ×1 frame): ×2 ${d1.n} · ×3 ${d2.n} · ×4 ${d3.n}; their mean colour ×2 rgb(${d1.r.toFixed(0)}, ${d1.g.toFixed(0)}, ${d1.b.toFixed(0)}) · ×3 rgb(${d2.r.toFixed(0)}, ${d2.g.toFixed(0)}, ${d2.b.toFixed(0)}) · ×4 rgb(${d3.r.toFixed(0)}, ${d3.g.toFixed(0)}, ${d3.b.toFixed(0)})`);
  // (the review's round 3: a level must read HOTTER by its SIZE alone — each covers at least a third more of the frame than the last)
  ok(d1.n > 3000 && d2.n > d1.n * 1.33 && d3.n > d2.n * 1.33, `STREAK: each level's glow covers MUCH MORE of the rope — a clear step at phone size (${d1.n} → ${d2.n} → ${d3.n} px)`);
  ok(d1.r > d1.b + 40 && d1.g > d1.b + 20 && d2.r > d2.b && d2.b > d2.g && d3.r + d3.g + d3.b > d2.r + d2.g + d2.b + 30, 'STREAK: … and another COLOUR, a flame\'s scale: ×2 YELLOW (red + green over blue), ×3 hot pink (red, then blue), ×4 the brightest (white-hot)');
  // A STRIKE: the hot glow dies down — the miss's pause has none, then ×1's thin line is back
  await call(true);
  await sleep(120);
  const dying = await t.p.evaluate(() => ({ lv: window.__bn.view.info().lv, ph: window.__bn.R.ph, mult: document.querySelector('.bn-mult').textContent, hud: document.querySelector('.bn-hud').dataset.lv }));
  ok(dying.ph === 3 && dying.lv === 0 && dying.mult === '×1' && dying.hud === '1', 'STREAK: a strike — the level is back to ×1 (the glow dying down under the miss card)');
  await snap(t, 'streak-402-strike');
  noErrors(t, 'STREAK');
  await t.close();
  // ---- A TROUBLEMAKER LET IN: the miss card shows THEIR PICTURE from the start + BANNED TONIGHT
  const u = await open('seed=7&house=plain&family=head&layer=5', { w: 402, h: 874 });
  ok(await waitFor(u.p, READY) && await toDoor(u), 'BANNED: the door (late in the line: the troublemaker comes soon)');
  await eyes(u.p);
  const at = await u.p.evaluate(() => window.__bn.R.N.banAt[0]);
  let guard = 0;
  while ((await st(u.p)).i < at && guard++ < 40) { if (!await waitFor(u.p, "window.__bn.state !== 'run' || (window.__bn.R.ph === 2 && window.__can() && window.__bn.queue() === 0)", 15000)) break; const s = await st(u.p), right = await u.p.evaluate(() => window.__right()); await tap(u, sideX(u, right), 640); await waitFor(u.p, `window.__bn.R.ln > ${s.ln}`, 3000); }
  ok(await waitFor(u.p, `window.__bn.R.i === ${at} && window.__bn.R.ph === 2 && window.__can()`, 15000) && await u.p.evaluate(() => (window.__bn.R.N.gF[window.__bn.R.i & 63] & 12) !== 0), `BANNED: the troublemaker is at the rope (guest ${at})`);
  await sleep(150); await snap(u, 'banned-402-at-rope');
  await tap(u, sideX(u, true), 640);
  ok(await waitFor(u.p, 'window.__bn.miss.on', 4000), 'BANNED: letting them in = a miss');
  await sleep(200);
  const mc = await u.p.evaluate(() => { const c = document.querySelector('.bn-buzz-pic'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; const r = c.getBoundingClientRect(), b = document.querySelector('.bn-buzz-box').getBoundingClientRect(), sg = document.querySelector('.bn-sign').getBoundingClientRect(); return { hidden: c.hidden, ink: n / (c.width * c.height), w: r.width, h: r.height, words: window.__bn.miss.words, title: window.__bn.miss.title, ban: document.querySelector('.bn-buzz').classList.contains('is-ban'), boxTop: b.top, boxBottom: b.bottom, signB: sg.bottom, rings: window.__bn.view.info().rings }; });
  ok(!mc.hidden && mc.ban && mc.w === 84 && mc.h === 84 && mc.ink > 0.3, `BANNED: the miss card shows THEIR PICTURE (${mc.w} pt, ${(mc.ink * 100).toFixed(0)} % of it drawn)`);
  ok(mc.words === 'BANNED TONIGHT → TURN AWAY' && mc.title === 'WRONG CALL' && mc.boxTop >= mc.signB && mc.rings === 1, `BANNED: "${mc.words}" beside it, under the sign; the ring on their head`);
  await snap(u, 'banned-402-miss-card');
  noErrors(u, 'BANNED');
  await u.close();
}

// ---- THE SOUND (THE PACKAGE, PART 1): THE EVENT LOG in the real page — a real thumb (a CDP touch IS a user gesture: the engine unlocks)
if (want('sound')) {
  const t = await open('seed=33&house=plain&family=head', { w: 402, h: 874 });
  ok(await waitFor(t.p, READY), 'SOUND: the page');
  const snd = () => t.p.evaluate(() => { const s = window.__bn.snd.state(); return { ...s, cues: Array.from(window.__bn.cues.count), asked: window.__bn.cues.total, row: window.__bn.audio.soundNow().name, weather: window.__bn.R.N.weather, streak: window.__bn.R.streak, clk: window.__bn.R.clk }; });
  ok(await waitFor(t.p, 'window.__bn.snd && window.__bn.snd.state().core', 20000), 'SOUND: the calls\' thirteen sounds are DECODED before any touch (an OfflineAudioContext needs none)');
  const s0 = await snd();
  ok(!s0.unlocked && s0.starts.every(n => n === 0) && s0.loops.every(l => !l.on), 'SOUND: before the first touch NOTHING sounds (no source, no loop)');
  const btn = await t.p.evaluate(() => { const b = document.querySelector('.bn-snd'), r = b.getBoundingClientRect(), a = getComputedStyle(b, '::before'); return { x: r.left, y: r.top, w: r.width, h: r.height, right: innerWidth - r.right, state: b.dataset.sound, label: b.getAttribute('aria-label'), svg: !!b.querySelector('svg'), tapW: r.width + 12, inset: a.inset || a.top }; });
  ok(btn.svg && btn.w === 36 && btn.h === 36 && btn.right === 6 && btn.y === 6 && btn.state === 'on' && /Sound on/.test(btn.label), `SOUND: the site's three-way sound button, TOP-RIGHT — ${btn.w} pt, a ${btn.tapW} pt tap area, "${btn.label}"`);
  ok(await toDoor(t), 'SOUND: the door (the tap on OPEN THE DOOR was the first touch)');
  ok(await waitFor(t.p, 'window.__bn.snd.state().unlocked', 5000), 'SOUND: the first touch UNLOCKED the site\'s audio engine');
  ok(await waitFor(t.p, 'window.__bn.snd.state().all', 30000), 'SOUND: the street\'s one-shots + the four beds + the music came lazily and are decoded');
  await eyes(t.p);
  // 14 right calls by real touches: the chime each, the rope's three sounds a LET IN, the streak sting at ×2 and ×3
  const call = async wrong => {
    if (!await waitFor(t.p, "window.__bn.state !== 'run' || (window.__bn.R.ph !== 3 && window.__can() && window.__bn.queue() === 0)", 15000)) return false;
    const s = await st(t.p); if (s.state !== 'run') return false;
    const right = await t.p.evaluate(() => window.__right());
    await tap(t, sideX(t, wrong ? !right : right), 640);
    return waitFor(t.p, `window.__bn.R.ln > ${s.ln}`, 3000);
  };
  for (let k = 0; k < 13; k++) await call(false);
  await sleep(700);   // (the last call's hook-back is scheduled 0.36 s on)
  const a = await snd(), I = n => SND_SHOTS.indexOf(n);
  ok(a.streak === 13 && a.cues[I('right')] === 13 && a.cues[I('streak-1')] === 1 && a.cues[I('streak-2')] === 1 && a.cues[I('streak-3')] === 0, `SOUND: 13 right calls asked 13 chimes + the ×2 and the ×3 streak stings, once each (${a.cues.join(' ')})`);
  ok(SND_SHOTS.every((n, i) => a.starts[i] === a.cues[i]) && a.missed.every(n => n === 0) && a.played === a.asked, `SOUND: THE EVENT LOG — every sound an event asked for STARTED exactly once (${a.played} of ${a.asked}; none missed, none twice)`);
  ok(a.cues[I('unclip')] > 0 && a.cues[I('unclip')] === a.cues[I('rehook')] && a.cues[I('unclip')] === a.cues[I('thump')] && a.cues[I('sting')] >= 1 && a.cues[I('buzz-on')] >= 1, `SOUND: ${a.cues[I('unclip')]} LET INs: the rope unclips, the door thumps, the rope hooks back; the first rule's sting + the sign's buzz-on`);
  ok(a.level === 2 && a.loops[4].on && a.loops[4].hz === MUSIC_LEVELS[2][0] && Math.abs(a.loops[4].to - MUSIC_LEVELS[2][1] * SND_MIX.musicRun) < 1e-6, `SOUND: THE MUSIC THROUGH THE DOOR — at ×3 the low-pass is open to ${a.loops[4].hz} Hz, its level ${a.loops[4].to}`);
  ok(a.loops[1].on && a.loops[1].to === SND_MIX.crowd[2] && a.loops[3].on && a.loops[2].on && a.loops[2].to === SND_MIX.clubUnderMusic && a.loops[0].on === (a.weather < 2), `SOUND: the beds — the crowd louder at ×3 (${a.loops[1].to}), the hum, the club under the music, the rain ${a.weather < 2 ? 'on (a rain night)' : 'off (a dry night)'}`);
  ok(a.rates.music && a.rates.music[1] === 2 && a.rates.rain[1] === 2 && Math.abs(a.rates.music[2] - SOUND_DATA.music.s) < 0.06 && a.rates.right[1] === 1 && a.decodedMb < 60, `SOUND: the loops decoded STEREO at their own lower rates (${a.rates.music[0]} Hz the music), the one-shots mono — ${a.decodedMb} MB decoded in all`);
  // a wrong call: the buzzer + the thud, the door knocked shut
  await call(true); await sleep(300);
  const w = await snd();
  ok(w.cues[I('wrong')] === 1 && w.cues[I('strike')] === 1 && w.starts[I('wrong')] === 1 && w.starts[I('strike')] === 1, 'SOUND: a wrong call = the buzzer + the strike\'s thud, once each');
  ok(w.level === 0 && w.loops[4].hz === MUSIC_LEVELS[0][0] && w.loops[1].to === SND_MIX.crowd[0], `SOUND: A STRIKE knocks the door shut — the music back to ${w.loops[4].hz} Hz (muffled), the crowd back down`);
  await waitFor(t.p, 'window.__bn.R.ph !== 3', 5000);
  // THE ONE MUTE: the sound button → the music off → ALL OFF: nothing is made, no loop runs
  await tapEl(t, '.bn-snd'); await sleep(400);
  const m1 = await snd();
  ok(m1.row === 'HEAR THE HARBOR' && !m1.loops[4].on && m1.loops[1].on && m1.loops[2].to === SND_MIX.club, 'SOUND: one tap on the button = MUSIC OFF — the music\'s voice stops, the street plays on, the club\'s own bass comes up');
  await tapEl(t, '.bn-snd'); await sleep(600);
  const m2 = await snd();
  ok(m2.row === 'ALL OFF' && m2.hushed && m2.loops.every(l => !l.on), 'SOUND: a second tap = ALL OFF — every loop is stopped');
  for (let k = 0; k < 3; k++) await call(false);
  await sleep(500);
  const m3 = await snd();
  ok(SND_SHOTS.every((n, i) => m3.starts[i] === w.starts[i]) && m3.cues[I('right')] === w.cues[I('right')] + 3 && m3.missed[I('right')] === 3, 'SOUND: NOTHING PLAYS WHILE MUTED — three more right calls, three cues asked, not one sound started; the game played the same');
  const hud = await t.p.evaluate(() => ({ score: document.querySelector('.bn-score').textContent, R: window.__bn.R.score, state: window.__bn.state }));
  ok(hud.state === 'run' && hud.score === String(hud.R), 'SOUND: … and the game went on the same, silent');
  await tapEl(t, '.bn-snd');
  ok(await waitFor(t.p, "window.__bn.snd.state().loops.every(l => l.on || l.id === 'rain')", 6000) && (await snd()).row === 'MUSIC ON', 'SOUND: a third tap = SOUND ON — the beds + the music are back');
  // THE CLOCK: nobody calls — the tick once a second from 10 to 1, then time-up
  const c0 = await snd();
  ok(await waitFor(t.p, "window.__bn.state === 'end'", 90000), 'SOUND: nobody calls: the clock runs out');
  await sleep(300);
  const e = await snd(), last = await t.p.evaluate(() => window.__bn.last);
  ok(last.cause === 3 && e.cues[I('tick')] === 10 && e.starts[I('tick')] - c0.starts[I('tick')] === 10 && e.cues[I('time-up')] === 1 && e.starts[I('time-up')] === 1, `SOUND: THE TICK once a second in the last 10 s (${e.cues[I('tick')]} ticks, none before), then TIME-UP once`);
  ok(e.mode === 3 && e.loops[4].on && e.loops[4].hz === MUSIC_LEVELS[0][0] && Math.abs(e.loops[4].to - MUSIC_LEVELS[0][1] * SND_MIX.musicEnd) < 1e-6, 'SOUND: time-up ducks the music — muffled, under the end card');
  // the files: every sound the game plays was asked for, by its rev; none 404; the footsteps (PART 2) never; no server call ever left
  const au = t.reqs.filter(r => /\.m4a/.test(r)).map(r => new URL(r.split(' ')[1])), names = au.map(u => u.pathname.split('/').pop().replace('.m4a', '')).sort();
  const wantNames = [...SND_SHOTS.filter(n => !SND_UNWIRED.includes(n)), 'rain', 'crowd', 'club', 'hum', 'space-city'].sort();
  ok(names.join() === wantNames.join() && au.every(u => /^\?v=[0-9a-f]{8}$/.test(u.search)) && t.bad.length === 0, `SOUND: ${au.length} .m4a files asked for (each once, by its rev), none 404, the unwired footsteps never`);
  ok(au.slice(0, SND_CORE.length).every(u => SND_CORE.includes(u.pathname.split('/').pop().replace('.m4a', ''))) && au[au.length - 1].pathname === '/audio/bouncer/space-city.m4a', 'SOUND: the calls\' sounds first, the music LAST');
  ok(!t.reqs.some(r => /\/api\//.test(r)), 'SOUND: with the site\'s audio engine on the page, still ZERO SERVER CALLS (its beacons stop at the page)');
  noErrors(t, 'SOUND');
  await snap(t, 'sound-402-end');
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
      ok(await waitFor(p, "window.__bn.state === 'run' || (window.__bn.state === 'ban' && window.__bn.ban.ready)", 8000), 'WEBKIT: OPEN THE DOOR → THE TROUBLEMAKER\'S CARD, GOT HIM up after 1.5 s');
      if (await p.evaluate(() => window.__bn.state) === 'ban') await p.tap('.bn-got');
      ok(await waitFor(p, "window.__bn.state === 'run'", 8000), 'WEBKIT: GOT HIM → the door');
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
      for (let k = 0; k < 3; k++) {
        if (!await waitFor(p, "window.__bn.state !== 'run' || (window.__bn.R.ph !== 3 && window.__can() && window.__bn.queue() === 0)", 15000)) break;
        if (await p.evaluate(() => window.__bn.state) !== 'run') break;
        const right = await p.evaluate(() => window.__right());
        await p.touchscreen.tap(right ? 80 : 320, 620);
        await waitFor(p, `window.__bn.R.strikes > ${k} || window.__bn.state !== 'run'`, 4000);
      }
      ok(await waitFor(p, "window.__bn.state === 'end'", 20000), 'WEBKIT: three wrong taps: three strikes, the end');
      const r = await p.evaluate(() => ({ last: window.__bn.last, replay: document.querySelector('.bn-replay').textContent, conf: { from: window.__bn.conf.T.from, speedPct: window.__bn.conf.T.speedPct, mode: window.__bn.conf.mode, family: window.__bn.conf.family, house: window.__bn.conf.house } }));
      ok(r.last.same && /^✓ REPLAY = LIVE/.test(r.replay) && r.last.wrongs === 3, `WEBKIT: THE REPLAY LINE is green (${r.last.score} points, tick ${r.last.endTick})`);
      const v = replay(17, r.last.log, { T: tuneOf({ from: r.conf.from, speedPct: r.conf.speedPct }), mode: r.conf.mode, family: r.conf.family, house: r.conf.house });
      ok(v.ok && v.hash === r.last.hash && v.score === r.last.score, `WEBKIT: its log replays to the same hash in Node — JavaScriptCore = V8 (${v.hash.toString(16)})`);
      // the engine itself, 40 seeded nights with a bot: the same hash in JavaScriptCore as in Node
      const wkHashes = await p.evaluate(async () => { const E = await import('/js/games/bouncer/engine.js'), B = await import('/js/games/bouncer/bot.js'), R = E.createRun(), bot = B.createBot('sharp', 1), out = []; for (let s = 0; s < 40; s++) { const seed = (Math.imul(s + 1, 2654435761) ^ 0xb0c5) >>> 0; E.resetRun(R, seed, { mode: s % 5 === 4 ? 1 : 0 }); B.resetBot(bot, seed); while (!E.isOver(R)) E.tick(R, B.botInput(bot, R)); out.push(E.resultOf(R).hash); } return out; });
      const E = await import('../../js/games/bouncer/engine.js'), B = await import('../../js/games/bouncer/bot.js'), R = E.createRun(), bot = B.createBot('sharp', 1), nodeHashes = [];
      for (let s = 0; s < 40; s++) { const seed = (Math.imul(s + 1, 2654435761) ^ 0xb0c5) >>> 0; E.resetRun(R, seed, { mode: s % 5 === 4 ? 1 : 0 }); B.resetBot(bot, seed); while (!E.isOver(R)) E.tick(R, B.botInput(bot, R)); nodeHashes.push(E.resultOf(R).hash); }
      ok(wkHashes.join() === nodeHashes.join(), 'WEBKIT: 40 seeded nights with a bot end on the SAME hash in JavaScriptCore and in Node (the engine is cross-engine safe)');
      // WEBKIT DECODES EVERY SOUND FILE (THE PACKAGE, PART 1): Playwright's WebKit build on Windows has NO Web Audio (AudioContext is
      // undefined — docs/audio.md), so decodeAudioData can not be asked here; its MEDIA decoder is WebKit's own AAC decoder all the
      // same: every .m4a must load in it to its full length. (The run above played SILENT on this engine: the game is the same.)
      const wa = await p.evaluate(() => ({ ctx: typeof (window.AudioContext || window.webkitAudioContext), snd: window.__bn.snd ? window.__bn.snd.state() : null, m4a: document.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"') }));
      console.log(`     WEBKIT: Web Audio here: ${wa.ctx} · AAC in the media decoder: "${wa.m4a}"`);
      ok(wa.m4a === 'probably' || wa.m4a === 'maybe', `WEBKIT: AAC in an MP4 container is a format WebKit plays ("${wa.m4a}")`);
      ok(!wa.snd || wa.ctx !== 'undefined' || wa.snd.starts.every(n => n === 0), 'WEBKIT: no Web Audio on this build → the run played silent, without an error (sound is polish)');
      const files = [...SND_SHOTS.map(id => [`/assets/bouncer/audio/${id}.m4a`, SOUND_DATA[id].s]), ...SND_LOOPS.map(id => [id === 'music' ? '/audio/bouncer/space-city.m4a' : `/assets/bouncer/audio/${id}.m4a`, SOUND_DATA[id].s])];
      // (ONE AT A TIME. A long file must reach `canplaythrough`; a SHORT one (≤ 2.5 s) never does in this WebKit build — fetched whole,
      //  it stays at HAVE_FUTURE_DATA — so it is PLAYED, muted, to its `ended`: every frame of it went through the decoder.)
      const dec = [];
      for (const f of files) dec.push(await p.evaluate(([src, s]) => new Promise(res => {
        const a = new Audio(), short = s <= 2.5; let done = false;
        const end = (how, d) => { if (done) return; done = true; clearTimeout(t); const at = a.currentTime; a.pause(); a.removeAttribute('src'); a.load(); res([src, how, d, s, at]); };
        const t = setTimeout(() => end(`timeout (readyState ${a.readyState})`, a.duration || 0), 20000);
        a.preload = 'auto'; a.muted = true;
        a.addEventListener('error', () => end(`error ${a.error && a.error.code}`, 0), { once: true });
        if (short) { a.addEventListener('canplay', () => { a.play().catch(e => end(`play refused: ${e && e.name}`, a.duration)); }, { once: true }); a.addEventListener('ended', () => end(a.currentTime >= a.duration - 0.12 ? 'ok' : `ended early at ${a.currentTime}`, a.duration), { once: true }); }
        else a.addEventListener('canplaythrough', () => end('ok', a.duration), { once: true });
        a.src = src; a.load();
      }), f));
      const badDec = dec.filter(d => d[1] !== 'ok' || Math.abs(d[2] - d[3]) > 0.08);
      ok(dec.length === 23 && badDec.length === 0, `WEBKIT DECODES EVERY SOUND FILE: ${dec.length - badDec.length} of ${dec.length} .m4a go through WebKit's AAC decoder at their full length — ${dec.filter(d => d[3] <= 2.5).length} short ones PLAYED to their end, ${dec.filter(d => d[3] > 2.5).length} long ones to canplaythrough (${badDec.slice(0, 3).map(d => `${d[0]} ${d[1]} ${d[2]}`).join(' | ') || 'all'})`);
      ok(errs.length === 0, `WEBKIT: no page error (${errs[0] || 'clean'})`);
      if (OUT) await p.screenshot({ path: join(OUT, 'webkit-402-end.png') });
      await ctx.close();
    } finally { await wb.close(); }
  }
}
console.log(`\n${checks - fails.length} / ${checks} checks passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
