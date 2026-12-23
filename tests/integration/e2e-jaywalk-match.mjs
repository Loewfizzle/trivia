// JAYWALK H4 — THE MATCH end to end, on the emulators + scripts/serve.mjs --emu (NEVER THE LIVE SITE): three phones, ONE LIFE each.
import { imgSize } from './kit/img-size.mjs';   // (THE FIX PASS: the link card is a JPEG since THE BEFORE-LAUNCH PASS)
import { planned } from './kit/planned.mjs';
planned('e2e-jaywalk-match', 128, () => H.checks.length, { part: process.argv.some(a => a.startsWith('--two')) || process.argv.some(a => a.startsWith('--eight')) || process.argv.some(a => a.startsWith('--four')) || process.argv.some(a => a.startsWith('--start')) || process.argv.some(a => a.startsWith('--perf')) || process.argv.some(a => a.startsWith('--lag')) || process.argv.some(a => a.startsWith('--profile')) || !!process.env.OLD_RULES });   // (BUG HUNT, Dec 22: an early end is a failure)
//   · A PLAIN HOST (THE GO-LIVE PASS — JAYWALK is playable): the room's game list offers it (no TEST mark), every phone may start it, every
//     player's run is counted
//   · 3 · 2 · 1 · GO: every phone writes its own GO; THE FIRST GO picks the course + tick 0 — the same seed + clock on all three
//   · THE GHOSTS: each phone steps the others' hop logs through the same engine — see-through kids, name tags; a ghost's run = that player's
//   · THE LIVE ORDER (the top corner) · two out early → the cause words → Call the Winner → WATCHING the leader (a tap = the next player)
//   · the last out ends it (the host's step) → the podium: the WINNER, everyone in order with their lanes + their cause line
//   · the results = THE JUDGE's replay — the SERVER's own (api/_lib/jaywalk.js#jaywalkMatch) agrees to the lane; the report is counted for
//     ALL THREE (the guests included); the call's game-night points on the night record
//   · a REMATCH: a new match, a new course; the finished match's proof nodes are still there
//   · --perf: a 4-player match (3 ghosts) at 390 × 844 @3 under a 4× CPU throttle
//   node tests/integration/e2e-jaywalk-match.mjs "<chromium>" [outDir] [--perf]
if (process.env.GPU === 'off') delete process.env.GPU; else process.env.GPU = process.env.GPU || '1';   // (GPU=off: the software renderer — a machine whose GPU path is down; THE CONSOLE FIX)   // (three.js: the real GPU path, as e2e-jaywalk)
const { createHarness } = await import('./kit/harness.mjs');
// (J2 — COURSE RULES v2: JW_CV=0 = v2 from the start on the pages (the harness adds &jwcv=) — this script's own replays of the nodes agree)
if (process.env.JW_CV != null) (await import('../../js/games/jaywalk/versions.js')).setCvSwitch(Number(process.env.JW_CV));
const { jaywalkMatch, setAntiCheat } = await import('../../api/_lib/jaywalk.js');
const { seedOf, firstGo, GO_LEAD_MS } = await import('../../js/games/jaywalk/logic.js');
const { CAUSE_LINES, DAY_LINES } = await import('../../js/games/jaywalk/causes.js');

const { installLag, setLag } = await import('./kit/lag.mjs');
const { memAt, memLine, seasonLine, JW_FINAL_BUDGET_MB } = await import('./kit/jaywalk-mem.mjs');
const { matchStart } = await import('../../js/games/jaywalk/logic.js');
const { goUids, stampOf, GO_WINDOW_MS } = await import('../../js/core/proof.js');   // (THE PROOF PASS: the tree's stamp + its players' nodes)
// THE PROOF PASS — THE SWITCH-OVER: `OLD_RULES=1` = this run is on the rules as published BEFORE the pass (kit/swap-rules.mjs loads them into
// the emulator): the stamp is refused (silently), every GO lands the old way, a chunk after the match ended is refused quietly — the fallback
const OLD_RULES = process.env.OLD_RULES === '1';
const jaywalkMatchOf = await import('../../api/_lib/jaywalk.js').then(J => (code, matchId, uids, nodes) => J.jaywalkMatch({ code, matchId, uids, nodes: nodes || {} }).game);
// (H6A — step 8c: a scripted finished match whose owner is still in at THE MOTHERSHIP's tick — the pure engine, in Node)
const JW = { ...(await import('../../js/games/jaywalk/logic.js')), ...(await import('../../js/games/jaywalk/course.js')), ...(await import('../../js/games/jaywalk/engine.js')), ...(await import('../../js/games/jaywalk/bot.js')), packLog: (await import('../../js/games/jaywalk/replay.js')).packLog, versionAt: (await import('../../js/games/jaywalk/versions.js')).versionAt, T: await import('../../js/games/jaywalk/tuning.js') };

const PERF = process.argv.includes('--perf');
// H4B — `--lag[=ms]`: ONE phone on a slow line (every database frame held that long, each way): CHARLIE through the first match — his GO
// + his listener late, his hops late on the others' screens, theirs late on his — then THE HOST through the rematch's start.
const LAGARG = process.argv.find(a => /^--lag(=\d+)?$/.test(a)), LAG = LAGARG ? Number(LAGARG.split('=')[1] || 900) : 0;
// H4B — `--start`: THE START's measure — BOB's phone at 390 × 844 @3 under a 4× CPU throttle from the count to 3 s after GO (a cold scene)
const START = process.argv.includes('--start');
// CITY F — `--eight` (the go-live review's audit #6): EIGHT phones, a bot on each, to MINUTE 5 — every 30 s each phone's frame times (p50 /
// p95 / worst) + its JS heap + the size of the match's live tree it mirrors (room.js's live listener re-exports it on every hop); at the
// end the host under a 4× CPU throttle at its tiers, the 4-phone run's standard (59.9 fps). A run of its own (the 3-phone flow is skipped).
const EIGHT = process.argv.includes('--eight');
const OUTDIR = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : './shots-jaywalk-match';
const H = await createHarness({ name: 'jaywalk-match', slot: `jm${Date.now() % 10000}x`, hook: '__jwGame', sizes: [[390, 844]], out: OUTDIR, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: installLag });
const { pages, log, ok, sleep, waitFor, evalIn, G, uids, NAMES } = H;
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
setAntiCheat(false);   // (SEASONS 2: this process's OWN judge too — two greedy bots on one short course are a copy to THE COPYCAT)
await dbPut('testJwAntiCheat', false);   // (THE JAYWALK ANTI-CHEAT PASS: this suite's bots are COURSE-READING SCRIPTS — THE HOLD + THE COPYCAT off on the emulators for it (the two-way flip; never production); the checks themselves: server.test.mjs + tests/jaywalk-anticheat.test.mjs)
const pidFor = async uid => { for (let i = 0; i < 80; i++) { const pid = await dbGet(`uids/${uid}`); if (pid) return pid; await sleep(250); } return null; };
const state = p => G(p, 'window.__jwGame.state()');
const until = async (fn, ms = 30000, step = 150) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };
/** H4B's add-on — THE SHARE = THE PICTURE ONLY: tap `sel` with the share sheet stubbed → what was shared + the link's page + its picture */
async function shareLink(page, sel, spent = false) {
  // (`spent`: the tap's user activation is gone by the time the upload answers — an iPhone's case: navigator.userActivation says so)
  await page.evaluate(sp => { window.__shared = []; navigator.share = async d => { window.__shared.push(d); }; navigator.canShare = () => true; try { if (sp) Object.defineProperty(navigator, 'userActivation', { configurable: true, get: () => ({ isActive: false, hasBeenActive: true }) }); else delete navigator.userActivation; } catch { /* fine */ } }, spent);
  await page.evaluate(q => document.querySelector(q).click(), sel);
  // (BEFORE THE FLIP — THE CARD UPLOADS ONLY ON SHARE: a tap the upload SPENT → the console's SHARE reads lit ("ready"): one more tap
  //  shares the link inside its own gesture; a live tap shares at once)
  let out = null, again = false;
  for (let i = 0; i < 100 && !(out && out.length); i++) {
    out = await page.evaluate(() => window.__shared);
    if (!(out && out.length)) {
      if (!again && await page.evaluate(q => { const b = document.querySelector(q); return !!b && b.classList.contains('is-ready') && !b.classList.contains('is-busy'); }, sel)) { again = true; await page.evaluate(q => document.querySelector(q).click(), sel); }
      await new Promise(r => setTimeout(r, 150));
    }
  }
  const d = (out && out[0]) || {}, url = d.url || '';
  const html = url ? await fetch(url, { redirect: 'manual' }).then(r => r.text()).catch(() => '') : '';
  const meta = k => (new RegExp(`<meta property="${k}" content="([^"]*)"`).exec(html) || [])[1] || '';
  const img = meta('og:image').replace(/&amp;/g, '&');
  const png = img ? Buffer.from(await fetch(img).then(r => r.arrayBuffer())) : Buffer.alloc(0);
  return { again, keys: Object.keys(d).sort(), url, code: (/[?&]s=([A-Za-z0-9_-]{12})/.exec(url) || [])[1] || '', title: meta('og:title'), img, go: (/url=([^"]*)"/.exec(html) || [])[1] || '',
    png: imgSize(png), buf: png };
}
/** (the emulator stays clean for the other suites: every run card these phones uploaded — the end screens warm one each — is removed) */
async function dropRunCards(pids) {
  await new Promise(r => setTimeout(r, 2500));   // (an upload still on its way lands first)
  const all = (await dbGet('shr')) || {};
  for (const [code, c] of Object.entries(all)) if (c && pids.includes(c.p) && c.k === 'run') { await dbPut(`shr/${code}`, null); if (c.d) await dbPut(`shrx/${c.d}/${code}`, null); }
  for (const pid of pids) await dbPut(`shrp/${pid}:jaywalk`, null);
}
const CAUSES = new Set([...Object.values(CAUSE_LINES), ...Object.values(DAY_LINES)]);   // (H5B: by day the wall's line is the fog's)
const isCause = t => CAUSES.has(t) || /^(YOU )?MADE IT TO THE MOTHERSHIP$/.test(t) || t === 'OUT';

/** VARIETY B2 — THE DEC 24 FLAKE: on a season day a phone whose seasonal pack is not in by GO keeps the normal look for that run (J4's rule — by
 *  design); on a loaded box one of three phones sometimes missed it, and "ONE season for the room" then compared a packless phone. The pack's
 *  modules are put in each page's module cache first (as on a phone that has played before) — the season check then tests the season, not a race. */
const warmPack = async n => { if (!process.env.JW_DAY) return; for (let i = 0; i < n; i++) await pages[i].evaluate(() => Promise.all([import('/js/games/jaywalk/season.js'), import('/js/games/jaywalk/seasonal.js'), import('/js/games/jaywalk/seasonal-fx.js')]).then(() => true, () => false)); };
/** start a JAYWALK match from the host's phone and wait for every phone's game screen */
async function start(host, n) {
  await warmPack(n);
  ok(await H.startGame(host, 'jaywalk', {}), 'the host starts JAYWALK');
  for (let i = 0; i < n; i++) await startWait(i);
}
/** SMOOTH 4 — THE MATCH-START TIMEOUT: one phone's wait for its match screen, with its route + the start's state logged at every change (a red
 *  then says WHERE the phone stood: the walk inside, the old screen held, a screen that failed to mount, no GL) */
async function startWait(i) {
  const seen = [], end = Date.now() + 40000;
  const look = () => evalIn(pages[i], s => { const A = window.__arcade, g = s.game, m = s.meta || {}, now = A.serverNow(), cv = document.querySelector('.jw-game canvas.jw-canvas');
    return { on: !!(g && g.id === 'jaywalk' && cv && !!window.__jwGame), key: `${A.route()} · ${m.status} · ${g ? `${g.id}:${g.matchId}:${g.phase}` : 'no game'} · go ${m.go ? `${m.go.m} ${Math.round(now - m.go.at)} ms` : '—'} · quit ${s.quit || '—'} · hold ${globalThis.__nsRunHold ? `${globalThis.__nsRunHold.on ? 'ON' : 'off'}${globalThis.__nsRunHold.wait ? ' wait' : ''}` : '?'} · ${document.querySelector('.jw-nogl') ? 'NO GL' : ''}${document.querySelector('.gb-card, .game-broke') ? 'BROKE' : ''} · ${document.visibilityState}` }; });
  while (Date.now() < end) {
    let r = null; const q0 = Date.now(); try { r = await look(); } catch (e) { r = { on: false, key: `(busy: ${String(e.message || e).slice(0, 60)})` }; }
    if (Date.now() - q0 > 1500) seen.push([q0, `(the page answered only after ${Date.now() - q0} ms — its main thread was blocked)`]);
    if (!seen.length || seen[seen.length - 1][1] !== r.key) seen.push([Date.now(), r.key]);
    if (r.on) return true;
    await sleep(150);
  }
  console.log(`  ${NAMES[i]}'s start, step by step:`); const t0 = seen[0][0]; for (const [t, k] of seen) console.log(`    +${((t - t0) / 1000).toFixed(1)} s  ${k}`);
  throw new Error(`timeout: ${NAMES[i]}: the match screen`);
}
const all = (n, fn) => Promise.all(Array.from({ length: n }, (_, i) => fn(pages[i], i)));

async function eightMatch() {
  const N8 = 8, host = await H.joinAll(N8);   // (THE GO-LIVE PASS: a plain host — no owner set-up)
  // (eight WebGL pages on one machine: each at @1 — what is measured is the match's own load, not eight 3× fills fighting for one GPU)
  for (let i = 0; i < N8; i++) await pages[i].setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await start(host, N8);
  await all(N8, (p, i) => waitFor(p, st => st.game.phase === 'play' && window.__jwGame.state().mode === 'run', `${NAMES[i]}: GO`, 40000));
  await all(N8, p => G(p, 'window.__jwGame.bot(true, { lazy: true, look: 48 })'));   // (the wall-pacing bots — the greedy ones were all out by 1.5 min)
  const t0 = Date.now(), rows = [];
  // (a page that does not answer within 12 s reads '?' — one busy phone never freezes the whole measure)
  const T = (pr, ms = 12000) => Promise.race([pr.catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);
  const sample = () => all(N8, p => T(p.evaluate(() => {
    const J = window.__jwGame, f = J.frames().slice().sort((a, b) => a - b), q = x => f[Math.min(f.length - 1, Math.floor(f.length * x))] || 0, st = window.__arcade.state, s2 = J.state();
    let tree = 0, cl = 0; try { const r = (st.live && st.live.runs) || {}; tree = JSON.stringify(r).length; const a = performance.now(); for (let i = 0; i < 10; i++) structuredClone(r); cl = (performance.now() - a) / 10; } catch { /* fine */ }
    return { n: f.length, p50: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), worst: +(f[f.length - 1] || 0).toFixed(1), heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, mode: s2.mode, phase: st.game && st.game.phase, tree, cl: +cl.toFixed(2) };
  })));
  // (the 4-phone standard: the host under a 4× CPU throttle at each tier — at the first sample from 1 min with all eight still in (the wall speeds up from ~3 min; a course can take them all sooner)
  let perfDone = false;
  const hostPerf = async lastMin => {
    perfDone = true;
    const cdp = await host.target().createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    for (const tier of [2, 1, 0]) {
      await G(host, `window.__jwGame.setTier(${tier})`); await sleep(1500); await G(host, 'window.__jwGame.clearFrames()'); await sleep(6000);
      const r = await host.evaluate(() => { const J = window.__jwGame, f = J.frames().slice().sort((a, b) => a - b), q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))], avg = f.reduce((a, b) => a + b, 0) / Math.max(1, f.length); return { n: f.length, fps: 1000 / Math.max(1, avg), p95: q(f, 0.95) || 0, worst: f[f.length - 1] || 0, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }; });
      log('EIGHT PERF', JSON.stringify({ tier, fps: +r.fps.toFixed(1), p95: +(+r.p95).toFixed(1), worst: +(+r.worst).toFixed(1), heap: r.heap }));
      ok(r.n > 100 && r.fps > 50, `--eight: the host at ${lastMin} min, 4× CPU, tier ${tier}: ${r.fps.toFixed(1)} fps (p95 ${(+r.p95).toFixed(1)}, worst ${(+r.worst).toFixed(1)}) — the 4-phone standard 59.9`);
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await G(host, 'window.__jwGame.setTier(2)');
  };
  let last = null;
  for (let k = 1; Date.now() - t0 < 5 * 60000 + 2000; k++) {
    await all(N8, p => T(G(p, 'window.__jwGame.clearFrames()')));
    await sleep(30000);
    const snap = await sample(), min = ((Date.now() - t0) / 60000).toFixed(1);
    rows.push({ min, snap }); last = snap;
    log(`EIGHT @ ${min} min — ${snap.map((r, i) => (r ? `${NAMES[i]} ${r.mode === 'run' ? 'IN' : r.mode} p50 ${r.p50} p95 ${r.p95} worst ${r.worst} heap ${r.heap} MB` : `${NAMES[i]} ?`)).join(' · ')} · the live tree ${last[0] ? Math.round(last[0].tree / 1024) : '?'} KB, a copy of it ${last[0] ? last[0].cl : '?'} ms (what the listener pays on every hop)`);
    if (snap.every(r => !r || r.phase === 'final')) { log(`EIGHT: the match ended at ${min} min (the last bot out)`); break; }
    if (!perfDone && +min >= 1 && snap.filter(r => r && r.mode === 'run').length === N8) await hostPerf(min);
  }
  const lastMin = rows.length ? rows[rows.length - 1].min : '0';
  const ok5 = last && last.filter(Boolean).every(r => r.n > 30);
  const worstP95 = last ? Math.max(...last.filter(Boolean).map(r => r.p95)) : 0, heaps = last ? last.filter(Boolean).map(r => r.heap).filter(x => x != null) : [];
  ok(!!ok5, `--eight: every phone still drawing at ${lastMin} min — the worst p95 ${worstP95} ms; the heaps ${heaps.join(' / ')} MB; the live tree ${last && last[0] ? Math.round(last[0].tree / 1024) : '?'} KB`);
  if (!perfDone) log('EIGHT PERF: not reached — the match ended before all eight were sampled in at 1 min');
  // (JT2's add-on — THE FINAL SCREEN's MEMORY in an 8-PLAYER match: every bot off → the last out ends it → every phone's podium measured)
  await all(N8, p => T(G(p, 'window.__jwGame.bot(false)')));
  await all(N8, (p, i) => waitFor(p, s => s.game && s.game.phase === 'final' && !!document.querySelector('.jw-final .final'), `${NAMES[i]}: the podium`, 120000));
  await sleep(3000);
  const m8 = []; for (let i = 0; i < N8; i++) { const q = await memAt(pages[i]); m8.push(q); console.log(memLine(`${NAMES[i]} — the 8-player final screen`, q, null)); console.log(seasonLine(NAMES[i], q)); }
  ok(m8.every(q => q.rest && q.seasonRest && q.pix <= JW_FINAL_BUDGET_MB), `--eight: every phone's final screen RESTS, the season at rest, ${m8.map(q => q.pix).join(' · ')} MB held (the budget ${JW_FINAL_BUDGET_MB})`);
}

// J1 — `--two`: A 2-PLAYER MATCH — THE DUEL STRIP from the start, NO HEAD TO HEAD / siren ever; one out → LAST ONE STANDING for the other
// (from that player's OWN end), the out banner once. A run of its own (the 3-phone flow is skipped).
const TWO = process.argv.includes('--two');
async function twoMatch() {
  const host = await H.joinAll(2);
  await start(host, 2);
  await all(2, (p, i) => waitFor(p, st => st.game.phase === 'play' && window.__jwGame.state().mode === 'run' && window.__jwGame.state().t >= 0, `${NAMES[i]}: GO`, 40000));
  const d = await until(async () => { const m = (await all(2, p => state(p))).map(s => s.moments || {}); return m.every(x => /^(ALICE|BOB) \d+ · (ALICE|BOB) \d+$/.test(x.duel)) ? m : null; }, 6000);
  ok(!!d, `J1 — 2 PLAYERS: THE DUEL STRIP from the start on both phones ("${d && d[0].duel}")`);
  await all(2, p => G(p, 'window.__jwGame.bot(true)'));
  await sleep(4000);
  await H.shot(pages[0], 'j1-two-duel');
  // (J1 — A REFRESH MID-DUEL: BOB reloads while both run — back on his run, the strip drawn from the state at once, no moment replayed)
  await pages[1].reload();
  await waitFor(pages[1], st => st.game && st.game.id === 'jaywalk' && !!window.__jwGame && window.__jwGame.state().mode === 'run', 'BOB: back on his run after a refresh', 30000);
  const rj = await until(async () => { const m = (await state(pages[1])).moments; return m && m.duel ? m : null; }, 10000);
  ok(!!rj && rj.h2h === 0 && rj.banners === 0 && rj.last === 0, `J1 — A REFRESH MID-DUEL: the strip is drawn from the state at once ("${rj && rj.duel}"), no moment replayed`);
  await G(pages[1], 'window.__jwGame.bot(true)');
  await sleep(1500);
  await G(pages[1], 'window.__jwGame.bot(false)');
  ok(!!await until(async () => (await state(pages[1])).over, 40000), 'BOB out (his own end)');
  const al = await until(async () => { const s = await state(pages[0]); return s.over || s.moments.last === 1 ? s : null; }, 6000);
  if (al && !al.over) {
    ok(al.moments.last === 1 && (al.snd.by['last-standing'] || 0) === 1, 'J1 — LAST ONE STANDING on ALICE\'s phone (the 2-player case) + its sound');
    ok(al.moments.banners === 1 && /^BOB IS OUT · \d+ LANES? · 1 LEFT$/.test(al.moments.banner), `J1 — the out banner, once: "${al.moments.banner}"`);
    await H.shot(pages[0], 'j1-two-last-standing');
  } else log('  (ALICE went out at the same moment — no survivor this run)');
  const fin = await all(2, p => state(p));
  ok(fin.every(s => s.moments.h2h === 0 && !(s.snd.by['h2h-siren'] > 0)), 'J1 — 2 PLAYERS: no HEAD TO HEAD, no siren — ever');
  await G(pages[0], 'window.__jwGame.bot(false)');
  await all(2, (p, i) => waitFor(p, st => st.game && st.game.phase === 'final', `${NAMES[i]}: the podium`, 60000));
}

let failed = false;
const errs8e = [];   // (8e: BOB's second tab's own page errors)
try {
  if (TWO) await twoMatch(); else if (EIGHT) await eightMatch(); else {
  const N = process.argv.includes('--four') ? 4 : 3;   // (H5C — `--four`: a 4-PHONE match (DANA joins, by night); the cloud's run stays three)
  const host = await H.joinAll(N);
  const code = await evalIn(host, s => s.code);
  for (let i = 0; i < N; i++) await pages[i].setViewport({ ...H.VIEW, deviceScaleFactor: 2 });   // (the shots at @2)
  // H5B — THE REFUSED CHAT WRITE ("set chats/*/m/*" ×2 on game:jaywalk/final): every write the rules refuse on any phone, from here on
  const refused = [];
  pages.slice(0, N).forEach((p, i) => p.on('console', m => { const t = m.text(); if (/\[rules\] refused|permission_denied/i.test(t) && !(OLD_RULES && /\/t0 failed/.test(t)) && !/\/cv failed: permission_denied/i.test(t) && !/update at \/rooms\/[A-Z]{4} failed: permission_denied/.test(t) && !/meta\/hostId failed: permission_denied|^claim host permission_denied/i.test(t)) refused.push(`${NAMES[i]}: ${t.slice(0, 120)}`); }));   // (THE SWITCH-OVER: on the OLD rules the stamp's refusal is EXPECTED and silent — the SDK's own warning line is not this suite's alarm · JAYWALK FIXES + MATCH: two guests claiming a vanished host at once — the loser's claim is refused by the rules, EXPECTED (host.js#claimHost marks it): never this suite's alarm)
  // ---- 1. A PLAIN HOST (THE GO-LIVE PASS — JAYWALK is playable for everyone): the room's game list offers it, no TEST mark, no owner set-up
  const pids = await Promise.all(uids.slice(0, N).map(pidFor));
  ok(pids.every(Boolean), 'every phone has its profile');
  ok((await all(N, p => p.evaluate(() => import('/js/config.js').then(c => c.isPlayable('jaywalk') && !c.isOwnerTest('jaywalk'))))).every(Boolean), 'every phone: JAYWALK is playable — never a TEST');
  for (const [p, who] of [[host, 'the host'], [pages[1], 'a guest']]) {
    await p.waitForSelector('.rdk-games', { timeout: 20000 });
    await p.evaluate(() => document.querySelector('.rdk-games').click());
    await p.waitForSelector('.rc-games-sheet .rc-game[data-game="jaywalk"]', { timeout: 8000 });
    ok(await p.evaluate(() => !document.querySelector('.rc-games-sheet .rc-game[data-game="jaywalk"] .rc-game-test')), `THE ROOM's GAME LIST (${who}): JAYWALK, no TEST mark`);
    if (p === host) { await sleep(500); await H.shot(host, 'room-games'); }
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('.rc-games-sheet.is-in'), { timeout: 8000 }).catch(() => {});
  }
  // H5B — THE DAY LOOK in a match: the site's GAME LOOK is PER PHONE (☰ → Settings: AUTO · DAY · NIGHT — no lock): the host + BOB
  // play by DAY, CHARLIE by NIGHT — the same course, the same clock, the same rules; CHARLIE switches mid-match (below)
  await all(N, (p, i) => p.evaluate(l => import('/js/games/kit/look.js').then(m => m.saveLook(l)), i < 2 ? 'day' : 'night'));
  // ---- 2. THE START: 3 · 2 · 1 · GO — THE FIRST GO picks the course + tick 0
  if (LAG) { await setLag(pages[2], LAG, LAG); log(`CHARLIE's line is slow from here: ${LAG} ms each way`); }
  let cdpB = null;
  if (START) {
    await pages[1].setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    cdpB = await pages[1].target().createCDPSession();
    await cdpB.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    // (SMOOTH 4: every shader link on BOB's phone from here — its program + the run's tick when it came)
    await pages[1].evaluate(() => { const P = WebGL2RenderingContext.prototype, f = P.linkProgram, L = window.__links = []; P.linkProgram = function (pg) { const t = performance.now(), r = f.call(this, pg); let k = '?'; try { const s = (this.getAttachedShaders(pg) || []).map(o => this.getShaderSource(o) || '').join(''), m = /#define SHADER_TYPE (\S+)/.exec(s), u = (s.match(/uniform \S+ (u[A-Z]\w+)/g) || []).slice(0, 3).map(x => x.split(' ').pop()).join('+'); k = `${m ? m[1] : '?'}[${u}]${/USE_INSTANCING/.test(s) ? '+inst' : ''}`; } catch { /* a name only */ } const J = window.__jwGame; let tk = null; try { const q = J ? J.state() : null; tk = q && q.go > 0 ? `${Math.round(window.__arcade.serverNow() - q.go)}ms` : null; } catch { /* no game yet */ } L.push([Math.round(t), tk, k]); return r; }; });
  }
  await warmPack(N);
  ok(await H.startGame(host, 'jaywalk', {}), 'the host starts JAYWALK — a plain host (THE GO-LIVE PASS)');
  if (START && process.argv.includes('--profile')) {   // (from the moment the match is in the room's state: the walk inside + the count + 1 s)
    await waitFor(pages[1], st => st.game && st.game.id === 'jaywalk', 'BOB: the match is in the state', 20000);
    await cdpB.send('Profiler.enable'); await cdpB.send('Profiler.setSamplingInterval', { interval: 500 }); await cdpB.send('Profiler.start');
  }
  for (let i = 0; i < N; i++) await startWait(i);
  const g0 = await evalIn(host, s => ({ m: s.game.matchId, mode: s.game.mode, phase: s.game.phase, seed: s.game.seed, n: Object.keys(s.game.participants).length }));
  ok(g0.mode === 'match' && g0.n === N, `a room of three = THE MATCH (${g0.m}); the course is not known at the start (seed "${g0.seed || ''}")`);
  ok(await until(async () => /^[123]$|^GO$/.test((await state(pages[1])).count), 8000), `the count is on a guest's screen ("${(await state(pages[1])).count}")`);
  await H.shot(pages[1], 'match-count');
  // H5B's add-on — THE NAMES AT THE START: through the count every player's name is lined up ONCE (yours first); no ghost carries a tag
  { const ros = await until(async () => { const s = await state(pages[1]); return s.roster.length === N ? s : null; }, 6000);
    ok(!!ros && ros.roster[0] === 'BOB' && ['ALICE', 'CHARLIE'].every(n => ros.roster.includes(n)), `THE NAMES AT THE START: lined up through the count (${ros ? ros.roster.join(' · ') : 'none'})`);
    ok(!!ros && ros.ghosts.every(q => !q.shown), '… and no name tag sits on the start square');
    await H.shot(pages[1], 'ghosts-1-the-count');
    if (await until(async () => (await state(pages[1])).count === 'GO', 8000)) await H.shot(pages[1], 'ghosts-2-go'); }
  await all(N, (p, i) => waitFor(p, s => s.game.phase === 'play' && window.__jwGame.state().mode === 'run' && window.__jwGame.state().t >= 0, `${NAMES[i]}: GO`, 20000));
  const m = g0.m, game = await evalIn(host, s => s.game), nodes0 = await dbGet(`rooms/${code}/jw/${m}`);
  const first = firstGo(nodes0);
  const goers = goUids(nodes0), T0S = stampOf(nodes0);
  ok(goers.length === N && first > 0, `every phone wrote its own GO (${goers.length} proof nodes)`);
  if (process.env.JW_DAY) { const ss = []; for (const p of pages.slice(0, N)) ss.push(await p.evaluate(() => window.__jwGame.state().season)); ok(ss.every(q => q && q.day === `d${process.env.JW_DAY.replace(/-/g, '')}` && q.hat === ss[0].hat && q.autumn === ss[0].autumn && q.winter === ss[0].winter), `J4 + JT1: ONE season for the room — every phone on the match's day (${ss.map(q => q && `${q.day} a${q.autumn} w${q.winter} ${q.hat || '-'}`).join(' · ')})`); }
  if (OLD_RULES) ok(T0S === 0 && goers.length === N, 'THE SWITCH-OVER (the OLD rules): the stamp was refused, silently — every GO landed the old way');
  else ok(T0S > 0 && T0S <= first && goers.every(u => nodes0[u].go <= T0S + GO_WINDOW_MS), `THE PROOF PASS — THE STAMP: the tree's first write (t0, ${first - T0S} ms before THE FIRST GO); every GO within ${GO_WINDOW_MS} ms of it`);
  ok(game.g0 === first && game.playAt === first + GO_LEAD_MS && game.seed === seedOf(code, m, first), `THE FIRST GO (${first}) picked the course (${game.seed}) + tick 0 = that time + ${GO_LEAD_MS} ms`);
  const sts = await all(N, p => state(p));
  ok(sts.every(s => s.seed === game.seed && s.go === game.playAt && s.proven && s.isMatch), 'the SAME course + the SAME clock on all three phones, each proven');
  // H4B — THE SAME COURSE FOR EVERYONE, proven on the real line: each phone's own seed + tick 0, the server's own derivation, never a switch
  const SV0 = matchStart(code, m, nodes0);
  sts.forEach((s, i) => log(`  ${NAMES[i]}: seed ${s.seed} · tick 0 ${s.go} · took it ${s.adopts.map(a => `${a.at} ms from tick 0`).join(', ')}${LAG && i === 2 ? ` (a ${LAG} ms line)` : ''}`));
  log(`  the server: seed ${SV0.seed} · tick 0 ${SV0.playAt} · GOs ${goers.map(u => nodes0[u].go - first).join(' / ')} ms after the first`);
  ok(sts.every(s => s.seed === SV0.seed && s.go === SV0.playAt), `H4B — every phone's seed + tick 0 = the server's own (matchStart of the proof nodes)${LAG ? ` — one phone ${LAG} ms slow` : ''}`);
  ok(sts.every(s => s.adopts.length === 1 && s.adopts[0].t === 0 && s.adopts[0].hops === 0), 'H4B — each phone took its course ONCE, before it had played a tick (never a switch)');
  // ---- 3. THE GHOSTS + THE LIVE ORDER
  // (JT2 — THE MATCH FLAKE's root: the lazy bots died by LUCK — 1 course in 4 inside 45 s, so a player this flow needs in was sometimes out
  //  before BOB's step (the call / watch section's cascade). THE STEADY BOT searches 8 s ahead (bot.js#steadyBot): none out in 90 s on 1,000
  //  courses; asked once a TICK, so a loaded machine's stalls change nothing — tests/jaywalk-jt2.test.mjs)
  await all(N, p => G(p, 'window.__jwGame.bot(true, { steady: true })'));
  if (START) {
    // THE START's measure: BOB's phone (@3, 4× CPU, a cold scene) from the count to 3 s after GO — the worst frame of each part
    await until(async () => (await state(pages[1])).t > 200, 12000);
    if (process.argv.includes('--profile')) {
      // (where the count's long frames go: the CPU profile's heaviest functions, by their own time)
      const { profile } = await cdpB.send('Profiler.stop'), dtv = profile.timeDeltas, self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n]));
      profile.samples.forEach((id, i) => { const n = byId.get(id), f = n.callFrame, k = `${f.functionName || '(anon)'} ${String(f.url).split('/').slice(-2).join('/')}:${f.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + (dtv[i] || 0) / 1000); });
      log('PROFILE (ms of own time, 4× CPU)', [...self.entries()].sort((x, y) => y[1] - x[1]).slice(0, 28).map(([k, v]) => `${v.toFixed(0)} ${k}`).join(' | '));
    }
    const tl = await G(pages[1], 'window.__jwGame.timeline()');
    const part = (a, b) => tl.filter(f => f[0] >= a && f[0] < b), worst = fs => fs.reduce((w, f) => (f[1] > w[1] ? f : w), [0, 0, 0]), slow = fs => fs.filter(f => f[1] > 34);
    const cnt = part(-3000, 0), go = part(0, 3000), w1 = worst(cnt), w2 = worst(go);
    { const L = await pages[1].evaluate(() => window.__links || []); log('START LINKS (BOB: page ms · the run tick · the program)', L.map(x => `${x[1] == null ? 'before the course' : `GO${x[1][0] === '-' ? '' : '+'}${x[1]}`} ${x[2]}`).join(' | ')); }
    { const T0 = await G(pages[1], 'window.__jwGame.timeline()'); for (const f of T0.filter(x => x[0] >= 0 && x[0] < 10000 && x[1] > 33)) { const k = T0.indexOf(f); log('START BIG', T0.slice(Math.max(0, k - 3), k + 2).map(x => `+${x[0]}: ${x[1]} ms (JS ${x[2]})`).join(' · ')); } }
    log('START', JSON.stringify({ count: { frames: cnt.length, worst: w1[1], at: w1[0], work: w1[2], over34: slow(cnt).map(f => `${f[0]}:${f[1]}/${f[2]}`) }, first3s: { frames: go.length, worst: w2[1], at: w2[0], work: w2[2], over34: slow(go).map(f => `${f[0]}:${f[1]}/${f[2]}`) } }));
    ok(go.length > 120 && w2[1] <= 50, `THE START (BOB: 390 × 844 @3, 4× CPU, a cold scene): the first 3 s after GO — worst frame ${w2[1]} ms at +${w2[0]} ms (${go.length} frames, ${slow(go).length} over 34 ms); the count's worst ${w1[1]} ms at ${w1[0]} ms`);
    // SMOOTH 4 — WARM START in a match: the first 10 s after GO against the third 10 s (DROPS > 20 ms · BIG > 33 ms), + the loaders still busy after GO
    { const busy = []; const t1 = Date.now();
      while (Date.now() - t1 < 31000) { const i = await G(pages[1], 'window.__jwGame.state().info'); const v = (i && i.variety) || {}, p = (i && i.props) || {}; busy.push(((v.loading || 0) + (v.queued || 0) + (v.staged || 0) + (p.loading || 0) + (p.queued || 0) + (p.staged || 0)) > 0 ? 1 : 0); await sleep(500); }
      const T = await G(pages[1], 'window.__jwGame.timeline()'), ten = (a, b) => { const f = T.filter(x => x[0] >= a && x[0] < b).map(x => x[1]); return { n: f.length, drops: f.filter(v => v > 20).length, big: f.filter(v => v > 33).length }; };
      const A = ten(0, 10000), C = ten(20000, 30000), lb = busy.slice(0, 20).reduce((a, b) => a + b, 0) / 2;
      log('WARM START (match)', JSON.stringify({ first10: A, third10: C, loadersBusyFirst10s: lb }));
      ok(lb <= 1, `WARM START in a match (BOB, @3, 4× CPU): the first 10 s after GO ${A.drops} drops · ${A.big} BIG against the third 10 s ${C.drops} · ${C.big} (a report); the loaders busy ${lb} s of the first 10`); }
    await cdpB.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await pages[1].setViewport({ ...H.VIEW, deviceScaleFactor: 2 });
  }
  ok(await until(async () => (await all(N, p => state(p))).every(s => s.ghosts.length === N - 1 && s.ghosts.every(q => q.hops > 0 && q.best > 0)), 25000), 'each phone sees TWO GHOSTS — the others\' hop logs through the same engine (they hop)');
  await sleep(1500);
  // H5B's add-on — THE GHOSTS STOP BLOCKING YOU, sampled on every phone for 3 s of play: the roster is gone after GO · a ghost NEAR you
  // is faint and carries no tag · the tags on screen are exactly the groups' leaders (ghosts on the same / touching squares share ONE
  // tag: the leader's name + "+N") — ghosts.js#tagGroups, the same function
  { const { tagGroups } = await import('../../js/games/jaywalk/ghosts.js');
    let n = 0, bad = [], faint = 0, merged = 0, lone = 0, roster = 0;
    for (let k = 0; k < 20; k++) {
      for (const s of await all(N, p => state(p))) {
        n++; if (s.roster.length) roster++;
        for (const q of s.ghosts) { if (q.fade > 0.5) { faint++; if (q.shown) bad.push(`a faint ghost with a tag (${q.name}, ${q.fade})`); } }
        const want = new Map(tagGroups(s.ghosts.filter(q => q.tag).map(q => ({ id: q.uid, x: q.x, y: q.y, best: q.best, name: q.name }))).map(g => [g.lead, g]));
        for (const q of s.ghosts) { const g = want.get(q.uid); if (!!g !== q.shown) bad.push(`${q.name}: tag ${q.shown ? 'shown' : 'hidden'}, wanted ${g ? 'shown' : 'hidden'}`); else if (g) { if (q.text !== g.text) bad.push(`${q.name}: "${q.text}" for "${g.text}"`); if (g.ids.length > 1) merged++; else lone++; } }
      }
      await sleep(150);
    }
    ok(roster === 0, 'the names\' line-up is gone after GO');
    ok(bad.length === 0 && n === 20 * N, `THE GHOSTS STOP BLOCKING YOU — ${n} samples on the ${N} phones: a ghost near you is faint + has no tag (${faint} faint ghost-samples), the tags = the groups' leaders (${lone} single, ${merged} merged "NAME +N")${bad.length ? ` — ${bad.slice(0, 3).join(' | ')}` : ''}`); }
  const tags = await pages[0].evaluate(() => [...document.querySelectorAll('.jw-tag')].map(e => ({ t: e.textContent, on: getComputedStyle(e).opacity !== '0' })));
  ok((N === 3 ? tags.length === 2 : tags.length >= 1 && tags.length <= N - 1) && tags.every(t => /^(BOB|CHARLIE|DANA)( \+\d)?$/.test(t.t)), `the ghosts carry their names (${tags.map(t => t.t).join(' · ')})`);
  let s0 = await state(pages[0]);
  ok(s0.order.length === N && s0.order.some(r => /ALICE/.test(r)) && s0.order.some(r => /BOB/.test(r)) && s0.order.some(r => /CHARLIE/.test(r)) && s0.outs === 0, `THE LIVE ORDER: ${s0.order.join(' | ')}`);
  ok(!(await pages[0].evaluate(() => /LIVES/i.test(document.querySelector('.jw-game').textContent))), 'no lives HUD anywhere (ONE LIFE)');
  await H.shot(pages[0], 'match-ghosts');
  // H5B — each phone's own look: the scene, the stage's words, the console's body all agree; the ghosts + the order as by night
  const lookOf = p => p.evaluate(() => ({ body: document.body.dataset.look, stage: document.querySelector('.jw-game').dataset.look, scene: window.__jwGame.state().info.look, band: document.querySelector('.jw-skyline').dataset.look }));
  const lk = await all(N, lookOf);
  ok(lk.every((q, i) => q.scene === (i < 2 ? 'day' : 'night') && q.body === q.scene && q.stage === q.scene && q.band === q.scene), `THE DAY LOOK in a match: ALICE (host) ${lk[0].scene} · BOB ${lk[1].scene} · CHARLIE ${lk[2].scene} — each phone its own GAME LOOK`);
  // VARIETY A — THE HOST's CLOCK: the start carries the host's sun (game.lk) — every phone reads the SAME stamp; a forced DAY = noon, NIGHT = night
  { const S = await all(N, p => p.evaluate(() => { const s = window.__jwGame.state(); return { lk: s.lk, tod: s.tod && s.tod.tod }; }));
    ok(!!S[0].lk && Number.isFinite(S[0].lk.e) && S.every(q => JSON.stringify(q.lk) === JSON.stringify(S[0].lk)), `THE TIMES OF DAY: the host's sun stamped in the start, the same on every phone (${JSON.stringify(S[0].lk)})`);
    ok(S.every((q, i) => q.tod === (i < 2 ? 'noon' : 'night')), `… a phone on DAY shows noon, on NIGHT night (${S.map(q => q.tod).join(' · ')})`); }
  await pages[2].evaluate(() => import('/js/games/kit/look.js').then(m => m.saveLook('day')));
  ok(await until(async () => { const q = await lookOf(pages[2]); return q.scene === 'day' && q.stage === 'day' && q.band === 'day'; }, 6000), '… CHARLIE switches to DAY mid-match: his screen re-themes at once (read live)');
  ok((await all(N, p => state(p))).every(s => s.ghosts.length === N - 1 && s.seed === game.seed), '… the same match on all three: the look is a view');
  await H.shot(pages[2], 'match-day-ghosts');
  // ---- 4. BOB out first (two still in) → the cause words → Call the Winner → WATCHING the leader
  await H.shot(pages[0], 'ghosts-3-two-seconds-in');
  // (H5C — the step's own race: BOB's bot was switched off wherever he stood — on a ROAD lane a car flattened him before ALICE was two
  //  lanes ahead, and Call the Winner's window had passed by the time the script looked. He now stops on a GROUND lane: he stands
  //  until the wall takes him, as the step means. SMOOTH 4: with 4+ lanes before the wall — on the wall's own lane he was out at once, before
  //  ALICE's phone could show his ghost AWAY, and the call / watch checks after it went red with it: 1 run of 24)
  await until(() => pages[1].evaluate(async () => { const J = window.__jwGame, s = J.state(), C = await import('/js/games/jaywalk/course.js'); if (s.st === 'idle' && s.y - s.wall >= 4 && C.createCourse(s.seed, { cv: s.cv }).lane(s.y).type === 'grass') { J.bot(false); return true; } return false; }), 20000, 40);
  await G(pages[1], 'window.__jwGame.bot(false)'); await G(pages[1], 'window.__jwGame.clearMerged()');   // (JT2: only a merge from here on counts)
  // H5B's add-on, in the real match: BOB stands still — on ALICE's phone his ghost falls behind her: AWAY from her, itself again, its
  // own tag "BOB"; on BOB's phone ALICE + CHARLIE hop on ahead on the same squares: ONE tag — the leader's name + "+1"
  { const [away, mg] = await Promise.all([   // (both at once: ALICE + CHARLIE are off BOB's screen within a few seconds)
      until(async () => { const s = await state(pages[0]), q = s.ghosts.find(x => x.name === 'BOB'); return q && q.shown && q.text === 'BOB' && q.fade < 0.2 ? q : null; }, 12000, 60),
      // (JT2: the merged tag is a MOMENT — the phone keeps the last one it SHOWED (view.js `merged`); polled from here under load it was missed)
      until(async () => { const seen = (await state(pages[1])).merged, up = seen ? null : (await state(pages[1])).ghosts.find(q => q.tag && /\+\d$/.test(q.text || '')), m = seen || (up ? up.text : ''); return /^(ALICE|CHARLIE|DANA) \+\d$/.test(m) ? m : null; }, 12000, 60)]);   // (SMOOTH 3: a merge already up when `merged` was cleared counts: `merged` only records a CHANGE of the tag)
    if (!away || !mg) { const [a, b] = await Promise.all([state(pages[0]), state(pages[1])]); log('  (the tags, as the two phones have them) ALICE y ' + a.y + ': ' + JSON.stringify(a.ghosts.map(q => [q.name, q.y, q.tag, q.shown, q.fade, q.text, q.st])) + ' · BOB y ' + b.y + ': ' + JSON.stringify(b.ghosts.map(q => [q.name, q.y, q.tag, q.shown, q.fade, q.text, q.st]))); }
    ok(!!away, 'a ghost AWAY from you is itself again and carries its own name (BOB, behind ALICE)');
    ok(!!mg, `STACKED TAGS MERGE: two ghosts on the same / touching squares share ONE tag on BOB's phone — "${mg || 'none seen'}"`);
    await H.shot(pages[1], 'ghosts-4-merged-tag'); }
  ok(await until(async () => (await state(pages[1])).over, 40000), 'BOB stops hopping → ONE LIFE: out');
  const bobEnd = await state(pages[1]);
  ok(await until(() => pages[1].evaluate(() => { const c = document.querySelector('.jw-outcard .jw-fin-cause'); return c ? c.textContent : null; }), 6000).then(t => !!t && isCause(t)), 'the cause in neon words over the scene');
  ok(await until(async () => (await state(pages[1])).call, 8000), 'CALL THE WINNER opens (two players still in)');
  await H.shot(pages[1], 'match-out-call');
  ok(await pages[1].evaluate(() => { const b = [...document.querySelectorAll('.mk-call-pick')].find(x => /ALICE/.test(x.textContent)); if (!b) return false; b.click(); return true; }), 'BOB calls ALICE');
  ok(await until(async () => /YOUR CALL · ALICE/.test((await state(pages[1])).watch), 6000), `… the watcher's line: "${(await state(pages[1])).watch}"`);
  const call = await until(async () => { const n = await dbGet(`rooms/${code}/jw/${m}/${uids[1]}/k`); return n && n.w ? n : null; }, 6000);
  ok(call && call.w === uids[0] && typeof call.at === 'number', 'the call is on BOB\'s own proof node (k = { w, at: the server\'s time })');
  // (H6B — THE LOOK SWITCH: CHARLIE's band CROSS-FADED to the day picture (≈ 1.5 s — never a jump). Asserted HERE, long after his
  //  switch: waiting for it at the switch held the scripted players still and the blackout reached them)
  ok(await until(() => pages[2].evaluate(`(() => { const q = document.querySelectorAll('.jw-sky-pic'), op = +getComputedStyle(q[1]).opacity, on = op === 1 ? q[1] : op === 0 ? q[0] : null; return !!on && on.style.backgroundImage.includes('skyline-day'); })()`), 9000), '… his band cross-fades to the DAY picture (the look switch is never a jump)');
  await H.shot(pages[2], 'match-day-band');
  let sb = await state(pages[1]);
  ok(sb.watching && !!sb.follow && /WATCHING (ALICE|CHARLIE|DANA)/.test(sb.watch), `OUT = SPECTATE: the camera follows the leader — "${sb.watch}"`);
  const f0 = sb.follow;
  await until(() => pages[1].evaluate(() => !document.querySelector('.mk-call')), 4000);   // (the call card is gone: the play takes the touch again)
  await pages[1].touchscreen.tap(195, 560);
  const under = await pages[1].evaluate(() => { const e = document.elementFromPoint(195, 560); return e ? `${e.tagName}.${e.className}` : 'nothing'; });
  ok(await until(async () => { const s = await state(pages[1]); return s.follow && s.follow !== f0; }, 5000), `a tap = the next player still in (the tap lands on ${under}; ghosts ${JSON.stringify((await state(pages[1])).ghosts.map(q => q.st))})`);
  sb = await state(pages[1]);
  ok(sb.outs === 1 && sb.order.some(r => /BOB/.test(r) && /OUT/.test(r)), `the order marks BOB out (a cross + a struck name — never colour alone): ${sb.order.join(' | ')}`);
  // ---- 4b. J1 — THE MATCH MOMENTS (moments.js + moments-view.js): BOB's OWN end → the OUT banner ONCE on every other phone (never on his
  //  own — his OUT card says it), the out sound once a banner, a red X at most once an out; with three phones his out narrows the match TO
  //  two → HEAD TO HEAD + the siren exactly ONCE on every phone, then THE DUEL STRIP, live; a refresh mid-duel redraws the strip, replays nothing
  { const ms = (await all(N, p => state(p))).map(s => s.moments || {}), others = ms.filter((_, i) => i !== 1);
    ok(others.every(x => x.banners === 1 && new RegExp(`^BOB IS OUT · [0-9]+ LANES? · ${N - 1} LEFT$`).test(x.banner)), `J1 — THE OUT BANNER once on every other phone, from BOB's own end: ${others.map(x => `"${x.banner}"`).join(' · ')}`);
    ok(ms[1].banners === 0, 'J1 — … never on BOB\'s own phone (his OUT card says it)');
    ok(ms.every(x => x.xs <= x.out), `J1 — THE RED X: at most once an out (${ms.map(x => `${x.xs}/${x.out}`).join(' · ')})`);
    // (THE GRAVESTONES — the owner's add-on, Nov 21: past 1.5 s every red X has SETTLED and is still up — none removed mid-match)
    await sleep(1800);
    { const gs = (await all(N, p => state(p))).map(st => st.moments || {});
      ok(gs.every(x => x.graves === x.xs && x.xsUp === x.xs), `THE GRAVESTONES: every X settled + still up past 1.5 s (${gs.map(x => `${x.xsUp} up · ${x.graves} graves / ${x.xs} X`).join(' · ')})`); }
    const snd = (await all(N, p => state(p))).map(s => s.snd.by || {});
    ok(snd.every((b, i) => (b['out-drop'] || 0) === (i === 1 ? 0 : 1)), `J1 — the out sound once a banner (${snd.map(b => b['out-drop'] || 0).join(' · ')})`);
    if (N === 3) {
      ok(!!await until(async () => (await all(N, p => state(p))).every(s => s.moments.h2h === 1), 6000), 'J1 — HEAD TO HEAD: 3 → 2 fires it on every phone (BOB\'s own out narrowed it)');
      const s2 = (await all(N, p => state(p))).map(s => s.snd.by || {});
      ok(s2.every(b => b['h2h-siren'] === 1), `J1 — … the siren exactly once on every phone (${s2.map(b => b['h2h-siren'] || 0).join(' · ')})`);
      await H.shot(pages[1], 'j1-head-to-head');
      const d1 = await until(async () => { const d = (await state(pages[1])).moments.duel; return /^(ALICE|CHARLIE) \d+ · (ALICE|CHARLIE) \d+$/.test(d) ? d : null; }, 6000);
      ok(!!d1, `J1 — THE DUEL STRIP on the watcher's phone after the big words: "${d1}"`);
      ok(!!await until(async () => { const d = (await state(pages[1])).moments.duel; return d && d !== d1; }, 10000), 'J1 — … it follows the lanes LIVE');
      await H.shot(pages[1], 'j1-duel-strip');
      // (the refresh mid-duel: the --two flow — reloading BOB here would wipe the share frame step 7 reads off his phone)
    }
  }
  await H.shot(pages[1], 'match-spectate');
  // H4B — SPECTATING stays smooth: BOB's phone following the leader for 3 s (the watched kid's late hops catch up — never a teleport)
  await G(pages[1], 'window.__jwGame.clearFrames()');
  await sleep(3000);
  const spec = await pages[1].evaluate(() => { const f = window.__jwGame.frames().slice().sort((a, b) => a - b); return { n: f.length, avg: f.reduce((a, b) => a + b, 0) / f.length, p95: f[Math.floor(f.length * 0.95)], worst: f[f.length - 1] }; });
  ok(spec.n > 120 && spec.p95 < 34, `H4B — spectating is smooth: ${(1000 / spec.avg).toFixed(1)} fps, p95 ${spec.p95.toFixed(1)} ms, worst ${spec.worst.toFixed(1)} ms over 3 s of watching`);
  await H.shot(pages[1], 'match-spectate-2');
  // ---- 5. CHARLIE out → only ALICE left; then ALICE → the match ends on the host's step
  if (N > 3) { await G(pages[3], 'window.__jwGame.bot(false)'); ok(await until(async () => (await state(pages[3])).over, 40000), 'DANA (the 4th phone) out');
    // (J1 — 4 → 3 → 2: BOB's out left three (no HEAD TO HEAD), DANA's leaves two → HEAD TO HEAD + the siren ONCE on every phone)
    ok(!!await until(async () => (await all(N, p => state(p))).every(s => s.moments.h2h === 1 && (s.snd.by['h2h-siren'] || 0) === 1), 6000), 'J1 — FOUR PHONES: HEAD TO HEAD + the siren exactly once, when 4 → 3 → 2 (never at 3)'); }
  await G(pages[2], 'window.__jwGame.bot(false)');
  ok(await until(async () => (await state(pages[2])).over, 40000), 'CHARLIE out');
  ok(await until(async () => { const s = await state(pages[2]); return s.watching && (s.follow === uids[0] || (N > 3 && (await state(pages[0])).over)) && !s.call; }, 8000), '… CHARLIE watches ALICE (one player in: no call to make)');
  // (no bot is sure to outlive the others: if ALICE's went out right behind CHARLIE, the last player out has already ended it)
  const stillOn = await evalIn(host, s => s.game.phase) === 'play';
  ok(stillOn || (await state(pages[0])).over, stillOn ? 'the match goes on while one player is in' : 'ALICE went out right behind CHARLIE this run: the last player out ended the match');
  const aliceLive = await state(pages[0]);
  // (J1 — LAST ONE STANDING: CHARLIE's own end left ALICE alone → her phone, once, with its sound; the others never)
  if (stillOn) {
    const al = await until(async () => { const s = await state(pages[0]); return s.moments.last === 1 ? s : null; }, 5000);
    ok(!!al && (al.snd.by['last-standing'] || 0) === 1, `J1 — LAST ONE STANDING on ALICE's phone (the survivor), once + its sound (${al ? al.snd.by['last-standing'] : 0})`);
    if (al) await H.shot(pages[0], 'j1-last-standing');
    ok((await all(N, p => state(p))).every((s, i) => i === 0 || s.moments.last === 0), 'J1 — … never on a phone that is out');
  }
  await G(pages[0], 'window.__jwGame.bot(false)');
  await all(N, (p, i) => waitFor(p, s => s.game && s.game.phase === 'final' && !!document.querySelector('.jw-final .final'), `${NAMES[i]}: the podium`, 60000));
  // (LAST MILE — THE LIGHTER MATCH SYNC: every phone's mirror of the proof tree — appended chunk by chunk through the whole match — IS the database's tree)
  { const norm = v => (v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x != null).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, norm(x)])) : v);
    const m0 = (await G(host, 'window.__arcade.state.game.matchId')), want = JSON.stringify(norm(await dbGet(`rooms/${code}/jw/${m0}`)));
    const got = await all(N, p => p.evaluate(() => JSON.stringify(window.__arcade.state.live.runs)));
    got.forEach((j, i) => ok(JSON.stringify(norm(JSON.parse(j))) === want, `THE LIGHTER MATCH SYNC: ${NAMES[i]}'s mirror of the proof tree = the database's (${j.length} chars, chunks ${Object.values(JSON.parse(j)).map(n => (n.c ? Object.keys(n.c).length : 0)).join(' · ')})`)); }
  await sleep(3200);
  const fin = await evalIn(host, s => s.game), nodes = await dbGet(`rooms/${code}/jw/${m}`);
  const rank = Object.entries(fin.results).sort((a, b) => b[1].l - a[1].l || a[1].t - b[1].t).map(([u]) => u);
  ok(fin.phase === 'final' && Object.keys(fin.results).length === N && fin.results[uids[1]].l === bobEnd.best, `THE END: the last player out ends it — BOB ${fin.results[uids[1]].l} · CHARLIE ${fin.results[uids[2]].l} · ALICE ${fin.results[uids[0]].l} lanes (the replay of each log; BOB's = his own phone's ${bobEnd.best})`);
  ok(fin.results[uids[0]].l >= aliceLive.best, '… ALICE\'s lanes are her whole run');
  // H4B — THE GHOSTS IN STEP WITH THE WORLD: every frame of the whole match, on every phone, each drawn ghost checked against the world it
  // was drawn in (view.js#probe — course.js's own tests at the world's tick): never in a vehicle's box, never standing on open water
  const ends = await all(N, p => state(p));
  ends.forEach((s, i) => log(`  ${NAMES[i]} saw: ${JSON.stringify(s.seen)}`));
  ok(ends.every(s => s.seen.n > 300 && s.seen.car === 0 && s.seen.water === 0), `H4B — the ghosts were NEVER drawn inside a vehicle or on open water (${ends.map(s => s.seen.n).join(' / ')} ghost-frames checked on the three phones; ${ends.reduce((a, s) => a + s.seen.logs, 0)} of them riding a log — on it)`);
  ok(ends.every(s => s.seen.air > 0) && ends.every(s => s.seen.undead === 0), `H4B — a late hop catches up in a quick hop (${ends.map(s => s.seen.air).join(' / ')} frames in the air); no death ever un-happened`);
  ok(ends.every((s, i) => s.ghosts.length === N - 1 && s.ghosts.every(q => q.done && q.st !== 'idle' && q.st !== 'hop' && q.best === fin.results[q.uid].l)), `H4B — every ghost's final lanes = that player's own, on every phone (${ends[1].ghosts.map(q => q.best).join(' · ')} on BOB's)`);
  // … and the hops went up AT ONCE: the write count stays modest
  const rate = uids.slice(0, N).map(u => { const c = Object.values((nodes[u] || {}).c || {}), hops = c.reduce((a, v) => a + (v.s.match(/[UDLR]/g) || []).length, 0), ms = c.length ? c[c.length - 1].at - nodes[u].go : 1; return { chunks: c.length, hops, perMin: c.length / (ms / 60000) }; });
  log(`  the proof's writes: ${rate.map((r, i) => `${NAMES[i]} ${r.chunks} chunks for ${r.hops} hops (${r.perMin.toFixed(0)} a minute)`).join(' · ')}`);
  ok(rate.every(r => r.chunks > 0 && r.perMin <= 500), `H4B — hops go up at once and the write count stays modest: ${rate.map(r => `${r.perMin.toFixed(0)}`).join(' / ')} writes a minute a player (the cap: ${Math.round(60000 / 120)})`);
  // the server's own replay of the same proof nodes agrees to the lane
  const SV = jaywalkMatch({ code, matchId: m, uids: uids.slice(0, N), nodes });
  ok(!!SV.game && uids.slice(0, N).every(u => SV.game.results[u].l === fin.results[u].l && SV.game.results[u].t === fin.results[u].t && !SV.game.results[u].bad && !SV.game.results[u].cut), 'THE SERVER\'s OWN replay of the proof nodes = the host\'s results, lane for lane (nothing the host wrote is read)');
  const pod = await pages[1].evaluate(() => ({ word: (document.querySelector('.jw-final .winner-title') || {}).textContent, shown: !!document.querySelector('.jw-final .winner') && getComputedStyle(document.querySelector('.jw-final .winner')).display !== 'none', name: (document.querySelector('.jw-final .winner-name') || {}).textContent,
    cause: (document.querySelector('.jw-final .jw-fin-cause') || {}).textContent, n: (document.querySelector('.jw-final .jw-fin-best') || {}).textContent, rows: [...document.querySelectorAll('.jw-final .leaderboard > li, .jw-final .lb-row')].length, notes: [...document.querySelectorAll('.jw-final .lb-note')].map(e => e.textContent), eb: document.querySelectorAll('.jw-final .eb-list li').length, ebK: (document.querySelector('.jw-final .eb-k') || {}).textContent || '',
    foot: [...document.querySelectorAll('.jw-final .final-actions button:not(.rc-xp)')].map(b => (b.querySelector('.final-bar-t') || b).textContent.trim()), share: !!document.querySelector('.jw-final .final-share'), radius: getComputedStyle(document.querySelector('.jw-final .final-bar')).borderRadius, callLine: (document.querySelector('.jw-fin-call') || {}).textContent || '' }));
  const tie = fin.results[rank[0]].l === fin.results[rank[1]].l && fin.results[rank[0]].t === fin.results[rank[1]].t;
  ok(pod.shown && (tie || (pod.word === 'WINNER' && /WENT THE FARTHEST/.test(pod.name))), `THE PODIUM: ${pod.word} — ${pod.name}`);
  ok(isCause(pod.cause) && new RegExp(`^${fin.results[uids[1]].l} LANES? · YOU FINISHED [0-9](ST|ND|RD|TH)$`).test(pod.n), `… BOB's own end on his podium: "${pod.cause}" · ${pod.n}`);
  ok(pod.notes.length === 0 && pod.eb === Math.min(3, N) && pod.ebK === 'THIS MATCH', `… THE END-SCREEN BOARD (THE END-BOARD SWITCH-ON): THIS MATCH's top ${pod.eb} as slim cards — no per-player cause line (${pod.notes.length})`);
  ok(JSON.stringify(pod.foot) === JSON.stringify(['REMATCH', 'ROOM', 'SHARE']) && pod.share && parseFloat(pod.radius) >= 10 && parseFloat(pod.radius) <= 14, `END-SCREEN STANDARD A (CITY F) — the foot: ${pod.foot.join(' · ')} (THE BAR = REMATCH, then the quiet links); a rounded rect, never a pill (radius ${pod.radius})`);
  // (a right call = the player called finished first — alone or level for first: logic.js#scoreCalls)
  const right = fin.results[uids[0]].l === fin.results[rank[0]].l && fin.results[uids[0]].t === fin.results[rank[0]].t;
  ok(!!fin.calls && fin.calls[uids[1]] && fin.calls[uids[1]].w === uids[0] && fin.calls[uids[1]].ok === right, `BOB's call: ${fin.calls && fin.calls[uids[1]] ? (fin.calls[uids[1]].ok ? `RIGHT (+${fin.calls[uids[1]].bonus})` : 'missed') : 'none'} — "${pod.callLine}"`);
  const night = await dbGet(`rooms/${code}/night/${m}`);
  ok(night && night.g === 'jaywalk' && Object.keys(night.p || {}).length === N && (!right || (night.b && night.b[uids[1]] === fin.calls[uids[1]].bonus)), 'the night record: three placings' + (right ? ' + the call\'s game-night points' : ''));
  // H6B — THE END SCREEN's MEMORY (kit/jaywalk-mem.mjs): every phone's podium holds a small RESTING scene, under the budget
  { await sleep(1500); const ms = []; for (let i = 0; i < N; i++) { const q = await memAt(pages[i]); ms.push(q); console.log(memLine(`${NAMES[i]} — the match's final screen`, q, null)); console.log(seasonLine(NAMES[i], q)); }
    ok(ms.every(q => q.seasonRest), `THE SEASON AT REST behind every phone's podium (JT2): ${ms[0].season}`);
    ok(ms.every(q => q.rest && q.pix <= JW_FINAL_BUDGET_MB), `THE END SCREEN's MEMORY in a match: every phone's scene RESTS, ${ms.map(q => q.pix).join(' · ')} MB of pixels held (the budget ${JW_FINAL_BUDGET_MB})`); }
  await H.shot(pages[1], 'match-podium');
  await H.shot(pages[0], 'match-podium-winner');
  // ---- 6. the report: counted for ALL THREE — a plain room's match (THE GO-LIVE PASS: no owner in it)
  const res = await until(async () => { const r = await dbGet(`results/${code}_${m}`); return r && r.st === 'done' ? r : null; }, 30000);
  ok(!!res && pids.every(pid => res.o && res.o[pid]), `the report is COUNTED for all three (${res ? Object.keys(res.o || {}).length : 0} outcomes — a plain host + two guests)`);
  // ---- 7. the share image: the frame of the moment BOB went out (H4B's add-on: THE FRAME IS THE HERO, the cause ONCE)
  const card = await pages[1].evaluate(async () => {
    const s = window.__arcade.state, [S, T] = await Promise.all([import('/js/games/jaywalk/share.js'), import('/js/games/jaywalk/shot.js')]);
    const shot = T.shotFor(s.game.matchId), me = s.players[s.uid], c = S.jwRunCard(s.game, { uid: s.uid, name: me.name });
    const cv = S.drawJwCard(s.game, { uid: s.uid, name: me.name, code: s.code });
    return { shot: !!shot, w: cv && cv.width, h: cv && cv.height, line: shot && shot.line, result: c.result, url: cv ? cv.toDataURL('image/png') : null };
  });
  ok(card.shot && card.w === 1080 && card.h === 1350 && isCause(card.line) && card.result === '', `THE SHARE IMAGE: BOB's real frame + "${card.line}" — ONCE (no result line) (${card.w} × ${card.h})`);
  // H4B's add-on — THE SHARE = THE PICTURE ONLY: SHARE MY RUN sends ONLY THE LINK; its preview IS BOB's card; a guest of the owner's match has one too
  const LK = await shareLink(pages[1], '.jw-final .final-share');   // (CITY F: SHARE is the console's foot's)
  { const cards = Object.values((await dbGet('shr')) || {}).filter(c => c && c.k === 'run' && pids.includes(c.p)).length;   // (BEFORE THE FLIP — THE RUN CARD ONLY ON SHARE)
    ok(cards === 1, `THE RUN CARD ONLY ON SHARE: every phone's podium was up, only BOB tapped SHARE → ${cards} run card${cards === 1 ? '' : 's'} on the server`); }
  ok(JSON.stringify(LK.keys) === '["url"]' && /\/api\/daily\?s=[A-Za-z0-9_-]{12}$/.test(LK.url), `H4B — SHARE MY RUN sends ONLY THE LINK (${JSON.stringify(LK.keys)} — no text, no file): ${LK.url}`);
  ok(/BOB · JAYWALK · /.test(LK.title) && LK.go === '/' && !!LK.png && LK.png.w === 540 && LK.png.h === 675 && LK.png.bytes <= 300 * 1024, `… the link's preview IS the card (og:image ${LK.png ? `${LK.png.w} × ${LK.png.h}, ${Math.round(LK.png.bytes / 1024)} KB` : 'none'}; "${LK.title}") and a tap opens the site`);
  if (LK.png) { const { writeFileSync } = await import('node:fs'); writeFileSync(`${OUTDIR.replace(/\/?$/, '/')}share-link-match-540.png`, LK.buf); }
  if (card.url) { const { writeFileSync } = await import('node:fs'); writeFileSync(`${OUTDIR.replace(/\/?$/, '/')}share-card-match.png`, Buffer.from(card.url.split(',')[1], 'base64')); }
  // ---- 7b. H5B — THE REFUSED CHAT WRITE: nothing was refused on the way to the final screen (the host + both guests) — and the two
  // ways the winner's keyed line used to be written a SECOND time ("set chats/*/m/*" refused): the host back on the final screen with a
  // fresh page (SHARE → the share sheet → iOS reloads the tab), and a guest who becomes the host there
  ok((await all(N, p => p.evaluate(() => !!document.querySelector('.jw-final .final')))).every(Boolean), 'the host + both guests are on JAYWALK\'s final screen');
  ok((await pages[0].evaluate(() => document.querySelector('.jw-final .sheet-kicker').textContent)) === 'JAYWALK · MATCH', 'THE HEADER: JAYWALK · MATCH');
  ok(!!(await dbGet(`chats/${code}/m/s-win-${m}`)), 'the winner\'s line is in the chat (written once, by the host)');
  ok(refused.length === 0, `0 refused writes on the way to the final screen (${refused.join(' | ') || 'none'})`);
  // ---- 7a. THE POLISH PASS — THE LATE k WRITE (/admin: "RULES REFUSED update rooms/*/jw/*/*/k {w, at}", the owner's iPhone on the final
  // screen): the rule takes a call only while the phase is 'play' and the pick has no `e`. On CHARLIE's real page, his real k path, the
  // kit's own card as JAYWALK opens it: (1) a tap that RACES THE FINAL (the phase already 'final') and (2) a pick ALREADY OUT (BOB's `e`
  // there — the button greyed) → no write at all: no k node, 0 refused, 0 even expected
  { const kpath = `rooms/${code}/jw/${m}/${uids[2]}/k`, quiet = [];
    pages[2].on('console', q => { if (/\[rules\] jaywalk call/.test(q.text())) quiet.push(q.text()); });
    const r = await pages[2].evaluate(async (path, cands) => {
      const [K, F] = await Promise.all([import('/js/games/kit/call.js'), import('/js/firebase.js')]), s = window.__arcade.state;
      const runs = (await F.get(F.dbRef(path.replace(/\/[^/]+\/k$/, '')))).val() || {};
      const mount = ended => { const box = document.createElement('div'); document.body.append(box); const el = K.showCall({ overlay: box, game: { ...s.game, out: {} }, st: { live: { calls: {} } }, me: s.uid, player: u => s.players[u] || { name: 'X', color: 'cyan', avatar: 'ghost' }, candidates: cands, path, ended, onState: () => {}, canPick: u => !(runs[u] && runs[u].e != null), expect: 'jaywalk call: the match moved on before the pick landed' }); return { box, el }; };
      const tap = (el, u) => { const b = el && el.querySelector(`.mk-call-pick[data-uid="${u}"]`); if (b) b.click(); return !!b; };
      const a = mount(() => s.game.phase !== 'play'), t1 = tap(a.el, cands[0]);
      const b = mount(() => false), outBtn = b.el && b.el.querySelector(`.mk-call-pick[data-uid="${cands[1]}"]`);
      await new Promise(res => setTimeout(res, 250));
      const greyed = !!outBtn && outBtn.classList.contains('is-out'), t2 = tap(b.el, cands[1]);
      await new Promise(res => setTimeout(res, 1500));
      a.box.remove(); b.box.remove();
      return { phase: s.game.phase, t1, t2, greyed, bobOut: !!(runs[cands[1]] && runs[cands[1]].e != null) };
    }, kpath, [uids[0], uids[1]]);
    const k = await dbGet(kpath);
    ok(r.phase === 'final' && r.t1 && r.t2 && r.greyed && r.bobOut && !k && refused.length === 0 && quiet.length === 0,
      `THE LATE k WRITE: a call tapped as the final lands + a call on a player already out (greyed: ${r.greyed}) → no k written (${JSON.stringify(k)}), 0 refused, 0 expected (${quiet.length})`); }
  await host.reload({ waitUntil: 'load' });
  await waitFor(host, s => s.game && s.game.phase === 'final' && s.meta && s.meta.hostId === s.uid && !!window.__chat && !!document.querySelector('.jw-final .final'), 'the host is back on the final screen with a fresh page (still the host)', 40000);
  await sleep(3500);   // (the host's tick: 250 ms — the winner's line would have been asked for many times over)
  ok(refused.length === 0, `the HOST back with a fresh page: 0 refused writes (${refused.join(' | ') || 'none'})`);
  // ---- 8. A REMATCH: a new match, a new course — the finished match's proof nodes stay
  await H.backToLobby(host);
  await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'back in the room', 30000);
  // (H4B — the rematch's start with THE HOST on the slow line: his GO + his listener late, his GO patch late)
  if (LAG) { await setLag(pages[2], 0, 0); await setLag(host, LAG, LAG); log(`THE HOST's line is slow from here: ${LAG} ms each way`); }
  await start(host, N);
  const m2 = await evalIn(host, s => s.game.matchId);
  await all(N, (p, i) => waitFor(p, s => s.game.phase === 'play' && window.__jwGame.state().mode === 'run', `${NAMES[i]}: the rematch is on`, 25000));
  const game2 = await evalIn(host, s => s.game), kept = await dbGet(`rooms/${code}/jw/${m}`);
  ok(m2 !== m && game2.seed && game2.seed !== game.seed, `A REMATCH: a new match (${m2}) on a new course`);
  const SV2 = matchStart(code, m2, await dbGet(`rooms/${code}/jw/${m2}`)), sts2 = await all(N, p => state(p));
  sts2.forEach((s, i) => log(`  ${NAMES[i]}: seed ${s.seed} · tick 0 ${s.go} · took it ${s.adopts.filter(a => a.seed === s.seed).map(a => `${a.at} ms from tick 0`).join(', ')}${LAG && i === 0 ? ` (a ${LAG} ms line)` : ''}`));
  ok(!!SV2 && game2.seed === SV2.seed && game2.playAt === SV2.playAt && sts2.every(s => s.seed === SV2.seed && s.go === SV2.playAt && s.adopts.filter(a => a.seed !== game.seed).length === 1), `H4B — the rematch: every phone + the host's GO patch = the server's own seed + tick 0, each took it once${LAG ? ` — THE HOST ${LAG} ms slow` : ''}`);
  if (LAG) await setLag(host, 0, 0);
  ok(kept && goUids(kept).length === N && uids.slice(0, N).every(u => kept[u].go > 0), '… the finished match\'s proof nodes are still there (a late report still finds them)');
  await all(N, (p, i) => waitFor(p, s => s.game && s.game.phase === 'final', `${NAMES[i]}: the rematch ends (nobody hops: the blackout takes all three)`, 60000));
  const fin2 = await evalIn(host, s => s.game);
  ok(Object.values(fin2.results).every(r => r.l === 0 && r.w === 'wall'), 'three silent-but-present players: each has a run (the blackout\'s), 0 lanes');

  // ---- 8b. H5B — THE REFUSED CHAT WRITE, the guest's side: the host's phone GOES AWAY on the final screen (the share sheet, a locked
  // phone) → a guest claims the room there (MAKE HOST is not for a match) → its own first look at this match's winner line: never a
  // second write of the key
  ok(refused.length === 0, `the rematch to its final screen: 0 refused writes (${refused.join(' | ') || 'none'})`);
  const hostUrl = host.url(), m2win = await dbGet(`chats/${code}/m/s-win-${m2}`);
  await host.goto('about:blank');
  const nh = await until(async () => { for (const i of [1, 2]) if (await evalIn(pages[i], s => !!s.meta && s.meta.hostId === s.uid)) return i; return 0; }, 45000);
  ok(!!nh, `the host's phone went away on the final screen → ${NAMES[nh || 1]} (a guest) is the host`);
  await sleep(3500);
  ok(refused.length === 0, `a GUEST who became the host on JAYWALK's final screen: 0 refused writes (${refused.join(' | ') || 'none'})${m2win ? ' — the winner\'s line was already there' : ''}`);
  await host.goto(hostUrl, { waitUntil: 'load' });
  await waitFor(host, s => s.game && s.game.phase === 'final' && !!document.querySelector('.jw-final'), 'the owner is back on the final screen', 40000);
  await H.backToLobby(pages[nh || 1]);
  await waitFor(pages[nh || 1], s => s.meta && s.meta.status === 'lobby', 'the room again', 30000);
  await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'the owner sees the room', 30000);
  ok(await until(() => pages[nh || 1].evaluate(u => import('/js/room.js').then(r => r.makeHost(u)).then(v => v === true), uids[0]), 20000, 800), 'MAKE HOST (in the room): the owner hosts again');
  await waitFor(host, s => s.meta && s.meta.hostId === s.uid, 'the owner hosts again', 20000);
  ok(refused.length === 0, `… and nothing refused on the way back (${refused.join(' | ') || 'none'})`);

  // ---- 8c. H6A — THE MOTHERSHIP's FINISH + THE CARDS + YOUR BEST ANYWHERE, on the real screens: a 6-minute match can't be played here, so
  // a FINISHED one is scripted as the phones would leave it (e2e-profiles' pattern): every player's proof node — the owner's a real PACED
  // bot log on the course this room's first GO picked, still in at the cap — the game (final; its rows = THE JUDGE's, as the host's step
  // writes them) + the night record. The server replays the nodes itself: the feats → the cards, revealed on the podium; the match run =
  // the owner's NEW BEST; her end screen = the gold finish; the others read her line in the list.
  {
    await H.backToLobby(host).catch(() => {});
    await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'in the room (before the scripted match)', 30000);
    // (JAYWALK FIXES + MATCH, Nov 28 — never date-bound: the nodes are written as a phone writes them NOW — the course version in force at
    //  the first GO (`cv` — versions.js; an unversioned node is refused since THE GRACE ended Nov 27 09:00 UTC) + THE STAMP `t0`)
    const g0 = Date.now() - 420_000, { T } = JW, CV = JW.versionAt(g0), V3 = CV >= 3;   // (JAYWALK ENDLESS — v3: THE MOTHERSHIP passes over; the run plays on to its out)
    let pick = null;
    for (let k = 0; k < 2500 && !(pick && pick.n === 4) && !(pick && k > 600); k++) for (const K of [2, 3, 4]) {
      const matchId = `h6a${k.toString(36)}${(g0 % 1e5).toString(36)}`.slice(0, 12), S = JW.matchStart(code, matchId, { a: { go: g0 } }), course = JW.createCourse(S.seed, { cv: CV }), run = JW.createRun({ seed: S.seed, mode: 'match', cv: CV }), bot = JW.greedyBot({ seed: `ship${k}` }), lg = [];
      let last = -9;
      while (!JW.isOver(run) && run.t <= T.MODES.match.cap + (V3 ? 300 : 5)) {
        const L = course.lane(run.y);
        let d = run.st === 'idle' && L.type === 'grass' && !L.ufo && run.y - run.wall / T.FP > K ? '' : bot(run, course);
        if (d && run.t - last < T.MIN_INPUT_GAP) d = '';
        if (d) { lg.push({ t: run.t, d }); last = run.t; }
        JW.step(run, course, d);
      }
      if (V3 ? run.ms !== 1 : run.st !== 'taken') continue;
      while (!JW.isOver(run)) JW.step(run, course, '');   // (v3: no more hops — the blackout takes the kid: the run's OWN out)
      const live = JW.resultOf(run), n = Object.values(live.feats).filter(Boolean).length;
      if (!pick || n > pick.n) pick = { matchId, S, log: lg, live, n };
    }
    ok(!!pick, `a paced run still in at THE MOTHERSHIP's tick on this room's course (${pick ? `lane ${pick.live.lanes}, feats "${JW.featsOf(pick.live)}"` : 'none found'})`);
    const { matchId: sm, S } = pick, chunks = lg => { const c = {}; let from = 0, k = 0; while (from < lg.length) { const edge = (Math.floor(lg[from].t / 30) + 1) * 30; let to = from; while (to < lg.length && lg[to].t < edge) to++; c[k++] = { s: JW.packLog(lg.slice(0, to), from), at: S.playAt + Math.ceil(edge * 1000 / 60) + 140 }; from = to; } return c; };
    const snodes = { t0: g0 - 400, [uids[0]]: { go: g0, cv: CV, c: chunks(pick.log), e: { l: pick.live.lanes, t: pick.live.tick, w: V3 ? pick.live.cause : 'taken' } } };
    for (let i = 1; i < N; i++) {
      const course = JW.createCourse(S.seed, { cv: CV }), run = JW.createRun({ seed: S.seed, mode: 'match', cv: CV }), lg = JW.playBot(run, course, JW.greedyBot({ seed: S.seed + i }), 300 + i * 500);
      while (!JW.isOver(run)) JW.step(run, course, '');
      snodes[uids[i]] = { go: g0 + i * 29, cv: CV, ...(lg.length ? { c: chunks(lg) } : {}), e: { l: run.best, t: run.bestT, w: run.cause } };
    }
    const results = Object.fromEntries(uids.slice(0, N).map(u => [u, JW.scoreNode({ seed: S.seed, mode: 'match', node: snodes[u], t0: S.playAt, from: S.g0, cv: CV })]));
    ok((V3 ? !results[uids[0]].x && results[uids[0]].e > T.MODES.match.cap : results[uids[0]].x === 1) && /mothership/.test(results[uids[0]].f) && !results[uids[0]].bad, `THE JUDGE on the scripted log: ${results[uids[0]].l} lanes, still in at ${V3 ? 'THE MOTHERSHIP flyby (v3 — out later, at tick ' + results[uids[0]].e + ')' : 'the cap'}, feats "${results[uids[0]].f}"`);
    const pidsS = await Promise.all(uids.slice(0, N).map(pidFor));
    const before = (await dbGet(`pstats/${pidsS[0]}/b/jaywalk-solo`)) || {};
    for (const pid of pidsS) { await dbPut(`pstats/${pid}/last`, null); await dbPut(`pstats/${pid}/lg`, null); }   // (the server's 45-s gap between counted matches)
    await dbPut(`rooms/${code}/jw/${sm}`, snodes);
    const sgame = { id: 'jaywalk', matchId: sm, phase: 'final', mode: 'match', seed: S.seed, playAt: S.playAt, g0: S.g0, participants: Object.fromEntries(uids.slice(0, N).map(u => [u, true])), settings: {}, phaseStartAt: Date.now(), results };
    await host.evaluate(async (c, gm, us) => { const fb = await import('/js/firebase.js'); await fb.update(fb.dbRef(`rooms/${c}`), { game: gm, 'meta/status': 'playing', [`night/${gm.matchId}`]: { g: 'jaywalk', at: fb.serverTimestamp(), p: Object.fromEntries(us.map((u, i) => [u, Math.max(0, 3 - i)])), n: Object.fromEntries(us.map(u => [u, 'N'])) } }); }, code, sgame, uids.slice(0, N));
    await all(N, (p, i) => waitFor(p, s => s.game && s.game.phase === 'final' && !!document.querySelector('.jw-final .final'), `${NAMES[i]}: the scripted match's podium`, 40000));
    // the server's own count: the feats → the four cards' achievements, the match run = the owner's best
    const sres = await until(async () => { const r = await dbGet(`results/${code}_${sm}`); return r && r.st === 'done' ? r : null; }, 40000);
    const oa = sres && sres.o && sres.o[pidsS[0]], ACHS = { boom: 'sonic-boom', ufo: 'close-encounter', airfield: 'right-of-way', mothership: 'beam-me-up' }, want = Object.keys(ACHS).filter(k => pick.live.feats[k]).map(k => ACHS[k]).sort();
    ok(!!oa && want.every(x => (oa.ach || []).includes(x)) && (oa.items || []).includes('card-beammeup'), `THE SERVER's replay grants the cards: ${oa ? (oa.ach || []).filter(x => Object.values(ACHS).includes(x)).join(' · ') : 'no outcome'} (the run's feats: ${want.join(' · ')})`);
    const after = (await dbGet(`pstats/${pidsS[0]}/b/jaywalk-solo`)) || {};
    ok(after.a === pick.live.lanes && (before.a || 0) < after.a, `YOUR BEST ANYWHERE: the MATCH run raised ALICE's best ${before.a || 0} → ${after.a}`);
    // the podium's end-of-round moment reveals them (the console's CARD REVEAL — the real cards' tiles)
    await host.waitForSelector('.pg-moment', { timeout: 30000 });
    { const v = await host.evaluate(() => { const cs = getComputedStyle(document.querySelector('.pg-veil')), rows = [...document.querySelectorAll('.pg-moment .pg-line')].map(r => getComputedStyle(r).opacity); return { op: cs.opacity, bg: cs.backgroundImage, tr: cs.transitionDuration, rows }; });
      ok(v.op === '1' && !/rgba\(/.test(v.bg) && /^0s/.test(v.tr), `THE PODIUM's MOMENT (d): the veil is dark + up AT ONCE — no half-way wash over the end screen (opacity ${v.op}, ${v.bg.slice(0, 60)}…)`);
      ok(v.rows.length > 0 && v.rows.every(o => o === '1'), `THE PODIUM's MOMENT (a): the sheet builds WITH its rows — ${v.rows.length} lines there from the first frame (never "TOTAL" alone)`); }
    await sleep(700); await H.shot(host, 'h6a-reveal-1-the-moment');
    const tapM = () => host.evaluate(() => document.querySelector('.pg-moment').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
    await tapM(); await sleep(1200);
    // (CITY F — THE PODIUM's MOMENT: the level-up, then an EPIC / LEGENDARY card's OWN BEAT — each held until a tap after its first second)
    const beats = [];
    for (let i = 0; i < 6 && await host.$('.pg-up.is-on'); i++) {
      const b = await host.evaluate(() => { const u = document.querySelector('.pg-up.is-on'), r = document.querySelector('.pg-moment .pg-btn').getBoundingClientRect(), cs = getComputedStyle(u); return { item: u.dataset.item || 'level-up', bg: cs.backgroundImage, z: Number(cs.zIndex), btnZ: Number(getComputedStyle(document.querySelector('.pg-moment .pg-btn')).zIndex), panel: Number(getComputedStyle(document.querySelector('.pg-moment .pg-panel')).opacity), btn: r.height }; });
      if (!beats.length || beats[beats.length - 1].item !== b.item) { beats.push(b); await H.shot(host, `cityf-moment-2-beat-${beats.length}-${b.item}`); }
      await tapM(); await sleep(1150);
    }
    ok(beats.length > 0 && beats.every(b => !/rgba\(/.test(b.bg) && b.z > b.btnZ), `THE PODIUM's MOMENT (b): every takeover's backdrop OPAQUE + above CONTINUE (${beats.map(b => `${b.item} z ${b.z} > ${b.btnZ}`).join(' · ')})`);
    if (want.includes('beam-me-up')) ok(beats.some(b => b.item === 'card-beammeup'), `THE PODIUM's MOMENT (c): BEAM ME UP (EPIC) gets ITS OWN BEAT — the beats: ${beats.map(b => b.item).join(' → ')}`);
    await host.waitForSelector('.pg-moment.is-end', { timeout: 8000 }).catch(() => {});
    await host.evaluate(() => { const m = document.querySelector('.pg-more'); if (m) m.click(); });
    await sleep(1600);
    const rv = await host.evaluate(() => [...document.querySelectorAll('.pg-ach')].map(r => ({ id: r.dataset.id, name: (r.querySelector('div > b') || {}).textContent, card: !!r.querySelector('.pg-sw .pg-sw-card') || /is-card/.test((r.querySelector('.pg-sw') || {}).className || '') })));
    // (CITY F — THE PODIUM's MOMENT (c): EVERY achievement shows its card — never cut at three)
    ok(want.length >= 1 && want.every(x => rv.some(r => r.id === x && r.card)), `THE CARD REVEAL on the podium: ALL ${want.length} — ${rv.filter(r => Object.values(ACHS).includes(r.id)).map(r => r.name).join(' · ')} — each with its card's tile`);
    await H.shot(host, 'h6a-reveal-3-the-cards');
    await host.evaluate(() => { const b = document.querySelector('.pg-moment .pg-btn'); if (b) b.click(); });
    await host.waitForFunction(() => !document.querySelector('.pg-moment'), { timeout: 6000 }).catch(() => {});
    await sleep(900);
    // (a first counted match offers SAVE YOUR KEY over the podium: LATER — the shots are the end screen's)
    for (const pg of [host, pages[1]]) await pg.evaluate(() => { const b = document.querySelector('.kp-later'); if (b) b.click(); });
    await sleep(700);
    // her end screen: the gold finish (never "TAKEN") + NEW BEST; a guest's podium reads her line in the list
    const gold = await host.evaluate(() => { const f = document.querySelector('.jw-final .jw-fin'); return { ship: !!f && f.classList.contains('is-ship'), crown: !!document.querySelector('.jw-final .jw-fin-crown'), cause: (document.querySelector('.jw-final .jw-fin-cause') || {}).textContent, past: (document.querySelector('.jw-final .jw-fin-past') || {}).textContent, big: (document.querySelector('.jw-final .jw-fin-n b') || {}).textContent, best: [...document.querySelectorAll('.jw-final .jw-fin-best')].map(e => e.textContent), text: document.querySelector('.jw-final').innerText }; });
    if (V3) ok(!gold.ship && !gold.crown && gold.past === 'STILL IN AT THE MOTHERSHIP' && !/MOTHERSHIP/.test(gold.cause) && Number(String(gold.big).replace(/\D/g, '')) === pick.live.lanes, `JAYWALK ENDLESS — no gold finish: her own out "${gold.cause}" · ${gold.big} LANES + "${gold.past}"`);
    else ok(gold.ship && gold.crown && gold.cause === 'YOU MADE IT TO THE MOTHERSHIP' && Number(String(gold.big).replace(/\D/g, '')) === pick.live.lanes, `THE GOLD FINISH: "${gold.cause}" · ${gold.big} LANES + the crown`);
    ok(gold.best.some(t => /^NEW BEST/.test(t)), `NEW BEST on a MATCH end screen: ${gold.best.join(' | ')}`);
    ok(!/TAKEN/.test(gold.text), 'nothing on the end screen says TAKEN');
    { await sleep(1200); const q = await memAt(host); console.log(memLine('the owner — THE MOTHERSHIP\'s final screen', q, null)); console.log(seasonLine('the owner — THE MOTHERSHIP', q)); ok(q.rest && q.seasonRest && q.pix <= JW_FINAL_BUDGET_MB, `THE END SCREEN's MEMORY after THE MOTHERSHIP (its sprite is up behind the gold finish): ${q.pix} MB of pixels held (the budget ${JW_FINAL_BUDGET_MB})`); }
    await H.shot(host, 'h6a-ship-gold-finish');
    // (the guest's own end-of-round moment — a level-up, an unlock — is tapped away: the shot is their podium)
    for (let i = 0; i < 6 && await pages[1].$('.pg-moment'); i++) { await pages[1].evaluate(() => { const m = document.querySelector('.pg-moment'), b = m && m.querySelector('.pg-btn'); if (b && m.classList.contains('is-end')) b.click(); else if (m) m.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }); await sleep(900); }
    const guest = await pages[1].evaluate(() => ({ notes: [...document.querySelectorAll('.jw-final .lb-note, .jw-final .leaderboard .note')].map(e => e.textContent), text: document.querySelector('.jw-final').innerText, ship: !!document.querySelector('.jw-final .jw-fin.is-ship') }));
    ok(!guest.ship && !/TAKEN/.test(guest.text) && guest.notes.length === 0, 'a guest who went out earlier keeps their own cause line (no gold, no TAKEN); THE END-SCREEN BOARD shows the top 3 of the match — no per-player cause lines');
    await H.shot(pages[1], 'h6a-ship-podium-guest');
    await H.backToLobby(host);
    await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'back in the room (after the scripted match)', 30000);
  }

  // ---- 8d. CITY I — A LATE PROOF CHUNK = A QUIET COUNT, NEVER A RULES REFUSED ROW (the inbox's 8:05 pm entry): one more match; BOB's line drops
  //  (offline — his chunks + his `e` queue on the phone) while he hops on; the HOST ENDS the match without them (director.js#endNow — the host's
  //  END); back online his queued writes land AFTER 'final' → refused by the rules, rightly → on his phone a QUIET line + the 'late-proof' count
  { await start(host, N);
    const m3 = await evalIn(host, s => s.game.matchId);
    await all(N, (p, i) => waitFor(p, s => s.game.phase === 'play' && window.__jwGame.state().mode === 'run', `${NAMES[i]}: match 3 is on`, 25000));
    const r0 = refused.length, bobQuiet = [], bobAlarm = [];
    pages[1].on('console', q => { const t = q.text(); if (/\[rules\] jaywalk: (a proof chunk|the end) after the match ended/.test(t)) bobQuiet.push(t); if (/\[rules\] refused/.test(t)) bobAlarm.push(t); });
    await pages[1].evaluate(() => import('/js/firebase.js').then(F => F.goOffline()));
    await G(pages[1], 'window.__jwGame.bot(true, { lazy: true })');
    const offHops = await until(async () => { const s = await state(pages[1]); return s.hops >= 3 ? s.hops : null; }, 20000);
    await host.evaluate(async () => { const s = window.__arcade.state, [D, F] = await Promise.all([import('/js/games/jaywalk/director.js'), import('/js/firebase.js')]); const p = D.endNow(s.game, { now: F.serverNow(), live: s.live, code: s.code }); if (p) await F.update(F.dbRef(`rooms/${s.code}/game`), p); });
    await all(N, (p, i) => (i === 1 ? Promise.resolve() : waitFor(p, s => s.game && s.game.phase === 'final', `${NAMES[i]}: the host ended match 3`, 30000)));
    // (J1 — AN HONEST END GAME NEVER SHOWS A FAKE OUT: BOB's run had no `e` when the host ended — no phone named him out)
    { const nodes3 = await dbGet(`rooms/${code}/jw/${m3}`), withE = u => !!(nodes3 && nodes3[u] && nodes3[u].e);
      const al3 = await state(pages[0]);
      ok(!withE(uids[1]) && !/BOB/.test(al3.moments.banner || ''), `J1 — THE HOST's END GAME: BOB (no own end yet) is never shown OUT on ALICE's phone (banner "${al3.moments.banner || ''}")`); }
    await pages[1].evaluate(() => import('/js/firebase.js').then(F => F.goOnline()));
    await waitFor(pages[1], s => s.game && s.game.phase === 'final', 'BOB: back online → the final', 30000);
    await sleep(4000);   // (the refusal's judgement settles in HOST_SETTLE_MS)
    const bq = await pages[1].evaluate(() => ({ late: (window.__errlog && window.__errlog.quiet()['late-proof']) || 0, rows: (window.__errlog ? window.__errlog.pending() : []).map(x => x.m || '').filter(x => /RULES REFUSED/.test(x)) }));
    const bobNode = await dbGet(`rooms/${code}/jw/${m3}/${uids[1]}`), bobRes = await evalIn(host, (s, u) => (s.game.results || {})[u] || null, uids[1]);
    // THE PROOF PASS (Nov 20): the re-published rules hang a chunk on its player's OWN go — nothing the host writes refuses it (the
    // review's MUST 2 a). BOB's queued hops therefore LAND when his line is back, although the host had ended the match: never a RULES
    // REFUSED row, never a quiet count, and THE SERVER's replay reads his whole honest log (a dropped signal: a silence, then a burst).
    // (On the rules as published BEFORE this pass they are refused → the writer's LATE_TRIES, a quiet 'late-proof' count:
    //  tests/proof-writer.test.mjs + rules.test.mjs "THE SWITCH-OVER".)
    const landed = bobNode && bobNode.c ? Object.keys(bobNode.c).length : 0, w3 = await state(pages[1]);
    if (OLD_RULES) ok(!!offHops && bobAlarm.length === 0 && bq.rows.length === 0 && bq.late > 0 && bobQuiet.length > 0 && landed === 0,
      `A LATE PROOF CHUNK on the OLD rules (CITY I's behaviour, kept): BOB hopped ${offHops} offline, the host ended the match → his late writes refused = QUIET (${bobQuiet.length} quiet line(s), 'late-proof' counted ${bq.late}), 0 RULES REFUSED (alarm ${bobAlarm.length}, rows ${bq.rows.length}), none landed (${landed})`);
    else ok(!!offHops && bobAlarm.length === 0 && bq.rows.length === 0 && landed > 0 && w3.acked === w3.hops,
      `A LATE PROOF CHUNK (THE PROOF PASS): BOB hopped ${offHops} offline, the host ended the match without them → back online, his queued hops LAND (${landed} chunk(s), ${w3.acked} of ${w3.hops} hops acknowledged) — 0 RULES REFUSED (alarm ${bobAlarm.length}, rows ${bq.rows.length}), ${bobQuiet.length} quiet line(s)`);
    const srv3 = jaywalkMatchOf(code, m3, uids.slice(0, N), await dbGet(`rooms/${code}/jw/${m3}`));
    if (OLD_RULES) ok(!bobRes || (bobRes.l === 0 && !bobRes.bad), `…the proof still verifies on the OLD rules: no chunk landed after the end — the podium counts the run to its last LANDED hop (${bobRes ? bobRes.l : 0} lanes — no crash, no NOT COUNTED)`);
    else ok(!!srv3 && !srv3.results[uids[1]].bad && srv3.results[uids[1]].l >= (bobRes ? bobRes.l : 0) && (!bobRes || !bobRes.bad),
      `…the proof still verifies: the SERVER's replay of BOB's node counts his whole log (${srv3 ? srv3.results[uids[1]].l : '—'} lanes; the podium, taken at the host's END, showed ${bobRes ? bobRes.l : 0}) — no crash, no NOT COUNTED`);
    refused.splice(r0);   // (the SDK's own "permission_denied" warnings for those expected refusals — not this suite's alarm)
    await G(pages[1], 'window.__jwGame.bot(false)');
    await H.backToLobby(host);
    await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'back in the room (after match 3)', 30000); }

  // ---- 8f. THE EMPTY PODIUM (Dec 21 — docs/jaywalk.md; docs/games/passes/jaywalk-leftovers.md GROUP 1): the host ends a match while all three runs
  //  are live (each phone's own end comes after the podium was written → it re-scores its own), and CHARLIE's MIRROR IS HELD EMPTY from then on:
  //  his podium = the host's (before: "every player 0" — nobody first), his real result still lands once the host has re-scored
  if (!OLD_RULES) {
    await start(host, N);
    const m5 = await evalIn(host, s => s.game.matchId);
    await all(N, (p, i) => waitFor(p, s => s.game.phase === 'play' && window.__jwGame.state().mode === 'run', `${NAMES[i]}: match 8f is on`, 25000));
    await all(N, p => G(p, 'window.__jwGame.bot(true, { lazy: true })'));
    // (one leader, never a real tie: BOB + CHARLIE stand still from lane 3, ALICE hops on until she is 2 lanes ahead of both)
    await Promise.all([1, 2].map(i => until(async () => { if ((await state(pages[i])).best < 3) return null; await G(pages[i], 'window.__jwGame.bot(false)'); return true; }, 25000, 60)));
    const lead = await until(async () => { const S = await all(N, p => state(p)); return S[0].best >= Math.max(S[1].best, S[2].best) + 2 ? S.map(s => s.best) : null; }, 20000, 60);
    const boss = String((await dbGet(`rooms/${code}/players/${uids[0]}/name`)) || 'ALICE').toUpperCase();
    await host.evaluate(async () => { const s = window.__arcade.state, [D, F] = await Promise.all([import('/js/games/jaywalk/director.js'), import('/js/firebase.js')]); const p = D.endNow(s.game, { now: F.serverNow(), live: s.live, code: s.code }); if (p) await F.update(F.dbRef(`rooms/${s.code}/game`), p); });
    await all(N, (p, i) => waitFor(p, s => s.game && s.game.phase === 'final', `${NAMES[i]}: the host ended match 8f`, 30000));
    const live0 = await state(pages[2]);
    await pages[2].evaluate(() => { const S = window.__arcade.state; let v = S.live; window.__mirror = { empty: true }; Object.defineProperty(S, 'live', { configurable: true, enumerable: true, get: () => (window.__mirror.empty ? { ...v, runs: {} } : v), set: x => { v = x; } }); });
    await sleep(700);   // (a last hop or two, then nobody hops: the wall has them)
    await all(N, p => G(p, 'window.__jwGame.bot(false)'));
    const word = p => p.evaluate(() => { const e = document.querySelector('.jw-final .winner-name'); return e ? e.textContent.trim() : ''; });
    const first = await until(async () => { const w = await word(pages[2]), g5 = await dbGet(`rooms/${code}/game`); return w ? { w, res: g5.results } : null; }, 40000, 60);
    const seen = await pages[2].evaluate(() => ({ runs: Object.keys(window.__arcade.state.live.runs || {}).length, late: window.__jwGame.state().outSrv > window.__arcade.state.game.endAt }));
    ok(!live0.over && !!lead && seen.runs === 0 && seen.late, `THE EMPTY PODIUM — the scene (lanes ${lead ? lead.join(' / ') : '?'}): CHARLIE was still in when the host ended it, his own end came later, his mirror holds ${seen.runs} nodes`);
    ok(!!first && first.w.toUpperCase() === `${boss} WENT THE FARTHEST` && Object.values(first.res).some(r => r.l > 0), `… his podium is the HOST's, never everyone at nothing ("${first ? first.w : 'none'}" — the host's lanes ${first ? Object.values(first.res).map(r => r.l).join(' / ') : '—'})`);
    await H.shot(pages[2], 'leftovers-empty-mirror-podium');
    // … every end in, the host has re-scored: the same winner on all three phones — CHARLIE's from the host's rows, his real lanes in them
    const settled5 = await until(async () => { const g5 = await dbGet(`rooms/${code}/game`), n5 = await dbGet(`rooms/${code}/jw/${m5}`); if (!uids.slice(0, N).every(u => n5[u] && n5[u].e && g5.results[u].l === n5[u].e.l)) return null; const ws = await all(N, word); return ws.every(w => w.toUpperCase() === `${boss} WENT THE FARTHEST`) ? { ws, l: uids.slice(0, N).map(u => g5.results[u].l) } : null; }, 40000, 200);
    ok(!!settled5, `… A LATE FINISHER's real result lands: every row = its player's own end (${settled5 ? settled5.l.join(' / ') : '—'}), the same winner on all three phones ("${settled5 ? settled5.ws[2] : (await all(N, word)).join('" / "')}")`);
    await pages[2].evaluate(() => { const S = window.__arcade.state; window.__mirror.empty = false; const v = S.live; delete S.live; Object.defineProperty(S, 'live', { configurable: true, enumerable: true, writable: true, value: v }); });
    await H.backToLobby(host);
    await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'back in the room (after match 8f)', 30000);
  }

  // ---- 9. PERFORMANCE: a 4-player match (3 ghosts), 390 × 844 @3, 4× CPU — the host's phone
  if (PERF) {
    await H.backToLobby(host);
    await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'back in the room', 30000);
    await H.join(3);
    await waitFor(host, s => Object.keys(s.players).length === 4, '4 players', 30000);
    await host.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await start(host, 4);
    await all(4, (p, i) => waitFor(p, s => s.game.phase === 'play' && window.__jwGame.state().mode === 'run', `${NAMES[i]}: on`, 25000));
    await all(4, p => G(p, 'window.__jwGame.bot(true, { lazy: true })'));
    const cdp = await host.target().createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    for (const tier of [2, 1, 0]) {
      await G(host, `window.__jwGame.setTier(${tier})`);
      await sleep(1500);
      await G(host, 'window.__jwGame.clearFrames()');
      await sleep(6000);
      const r = await host.evaluate(() => { const J = window.__jwGame, f = J.frames().slice().sort((a, b) => a - b), c = J.cost().slice().sort((a, b) => a - b), q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))], avg = f.reduce((a, b) => a + b, 0) / f.length, s = J.state(); return { n: f.length, fps: 1000 / avg, avg, p95: q(f, 0.95), worst: f[f.length - 1], work: c.reduce((a, b) => a + b, 0) / c.length, calls: s.info.calls, dpr: s.info.dpr, tier: s.info.tier, ghosts: s.ghosts.filter(x => x.st !== 'out').length, over: s.over }; });
      log('PERF', JSON.stringify({ tier, fps: +r.fps.toFixed(1), frame: +r.avg.toFixed(1), p95: +r.p95.toFixed(1), worst: +r.worst.toFixed(1), work: +r.work.toFixed(2), calls: r.calls, dpr: r.dpr, ghosts: r.ghosts }));
      ok(r.tier === tier && r.n > 150 && r.fps > 50, `4 players (3 ghosts), 4× CPU, tier ${tier} (@${r.dpr}): ${r.fps.toFixed(1)} fps · ${r.avg.toFixed(1)} ms a frame (p95 ${r.p95.toFixed(1)}, worst ${r.worst.toFixed(1)}) · ${r.work.toFixed(2)} ms of work · ${r.calls} draw calls`);
    }
    // (LAST MILE — THE LIGHTER MATCH SYNC: the proof tree's listener on the host's phone, 4 players flushing ~8 times a second each, 4× CPU —
    //  the whole tree rebuilt on every chunk (as before: `old`) against the mirror kept in place; the same page, the same match, the tree still growing)
    await G(host, 'window.__jwGame.setTier(2)');
    for (const old of [true, false]) {
      await host.evaluate(o => { window.__nsLiveStat = { ms: 0, n: 0, old: o }; }, old);
      await sleep(8000);
      const r = await host.evaluate(() => { const T = window.__nsLiveStat, runs = window.__arcade.state.live.runs || {}; return { ms: T.ms, n: T.n, kb: JSON.stringify(runs).length / 1024, chunks: Object.values(runs).reduce((a, n) => a + (n.c ? Object.keys(n.c).length : 0), 0), live: Object.values(runs).filter(n => n.e == null).length }; });
      log('LIVE SYNC', JSON.stringify({ way: old ? 'the whole tree (before)' : 'in place (after)', msPerSec: +(r.ms / 8).toFixed(2), eventsPerSec: +(r.n / 8).toFixed(1), msPerEvent: +(r.ms / Math.max(1, r.n)).toFixed(3), treeKB: +r.kb.toFixed(1), chunks: r.chunks, stillRunning: r.live }));
    }
    await host.evaluate(() => { delete window.__nsLiveStat; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  }
  // ---- 10. (8e) JAYWALK FIXES + MATCH — LAST: BOB leaves the room in it (with --perf DANA is in the room too: her idle run ends by the wall) (FREEFALL FIX B's, ported — tests/jaywalk-fixmatch.test.mjs has the pure halves: S1 · S6 (b) · S7):
  //  A YIELDED DUPLICATE TAB never writes proof, then TAKES OVER · S15 THE CLOCK AFTER A LOCK (the page's clock slept) · S6 (a) a deliberate
  //  LEAVE writes `e` at once · the podium comes once the others are out · S9 THE PODIUM's FALLBACK (CHARLIE's shared block taken away)
  if (!OLD_RULES) {
    const hideShow = (p, hd) => p.evaluate(x => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (x ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); }, hd);
    const noBlock = () => { new MutationObserver(() => { for (const e of document.querySelectorAll('.final-eb')) e.remove(); }).observe(document, { childList: true, subtree: true }); };
    await pages[2].evaluate(noBlock);
    if (PERF) { await H.backToLobby(host).catch(() => {}); await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'back in the room (after the 4-player match)', 30000); }
    await start(host, N);
    const m4 = await evalIn(host, s => s.game.matchId);
    await all(N, (p, i) => waitFor(p, s => s.game.phase === 'play' && window.__jwGame.state().mode === 'run', `${NAMES[i]}: match 4 is on`, 25000));
    // (JAYWALK's LEFTOVERS: THE STEADY BOT here too — BOB must be in ~35 s on, at his LEAVE; the lazy one died by LUCK of the course (JT2 — THE MATCH FLAKE's own root))
    await all(N, p => G(p, 'window.__jwGame.bot(true, { steady: true })'));
    await until(async () => (await all(N, p => state(p))).every(s => s.hops >= 3), 20000);
    // ---- the duplicate tab: BOB opens the game AGAIN in a second tab (the same slot) — the new tab yields: it WATCHES, writes nothing
    const url = pages[1].url(), tab2 = await H.ctxs[1].newPage();
    tab2.on('pageerror', e => errs8e.push(`BOB tab 2: ${e.message}`));
    await tab2.setViewport({ width: 390, height: 844 });
    await tab2.goto(url);
    await pages[1].bringToFront();   // (THE TAB YOU LOOK AT PLAYS — identity.js: the first tab stays on screen, the new one yields behind it)
    const y = await until(async () => { const d = await tab2.$('.dup-tab'); const s = await tab2.evaluate(() => (window.__jwGame && window.__jwGame.state().matchId ? window.__jwGame.state() : null)); return d && s && s.dup && s.watching && s.seed !== 'start' ? s : null; }, 40000);
    const nodeA = await dbGet(`rooms/${code}/jw/${m4}/${uids[1]}`);
    await sleep(2500);
    const y2 = await tab2.evaluate(() => window.__jwGame.state()), nodeB = await dbGet(`rooms/${code}/jw/${m4}/${uids[1]}`);
    ok(!!y && y2.dup && !y2.proven && y2.watching && y2.sent === y.sent && y2.chunks === y.chunks, `G2 — A YIELDED DUPLICATE TAB: adopted as a WATCHER, writes nothing (proven ${y2.proven} · its writer still at ${y2.sent} moves / ${y2.chunks} chunks — a tab behind draws no frames: its WATCHING line is drawn on screen)`);
    ok(!nodeB.e && Object.keys(nodeB.c || {}).length > Object.keys(nodeA.c || {}).length, `… BOB's run goes on from his FIRST tab (${Object.keys(nodeA.c || {}).length} → ${Object.keys(nodeB.c || {}).length} chunks, no end)`);
    await H.shot(tab2, 'fixm-dup-tab');
    // … THE SECOND TAB ON SCREEN takes over — as a refresh: his own moves replayed from the node, proven, writing on; the first one yields
    await G(pages[1], 'window.__jwGame.bot(false)');
    await tab2.bringToFront();
    const took = await until(async () => { const s = await tab2.evaluate(() => window.__jwGame.state()); return !s.dup && s.proven && s.mode === 'run' && !s.watching ? s : null; }, 20000);
    const old = await until(async () => { const s = await pages[1].evaluate(() => window.__jwGame.state()); return s.dup && !s.proven ? s : null; }, 15000);
    ok(!!took && !!old, `… brought on screen, the second tab TAKES OVER (proven, a player again — ${took ? took.hops : '?'} hops taken back up from the node) — the first one yields (dup ${old ? old.dup : '?'})`);
    await G(tab2, 'window.__jwGame.bot(true, { steady: true })');
    const c0 = Object.keys((await dbGet(`rooms/${code}/jw/${m4}/${uids[1]}`)).c || {}).length;
    const grew = await until(async () => { const n = await dbGet(`rooms/${code}/jw/${m4}/${uids[1]}`); return n && !n.e && Object.keys(n.c || {}).length > c0 + 1 ? n : null; }, 20000);
    const oldW = await pages[1].evaluate(() => window.__jwGame.state());
    ok(!!grew && oldW.sent === old.sent, `… his run's chunks now come from the second tab (${c0} → ${grew ? Object.keys(grew.c).length : '?'}); the yielded first tab sends nothing more (${old ? old.sent : '?'} → ${oldW.sent})`);
    await pages[1].close(); pages[1] = tab2;
    // ---- S15 THE CLOCK AFTER A LOCK: CHARLIE's page hides and its PAGE CLOCK STANDS STILL while hidden (iOS: performance.now + the frame
    //      clock sleep with the phone, Date.now runs on) — back, the run is where the match's clock says (H4B's onVis: the clock re-read
    //      from the server's time — JAYWALK had it), never where it hung. (The clock never jumps back — as on a phone)
    await G(pages[2], 'window.__jwGame.bot(false)');
    await pages[2].evaluate(() => { const real = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), h0 = real(); window.__pfOff = null; performance.now = () => (window.__pfOff == null ? h0 : real() - window.__pfOff); window.requestAnimationFrame = cb => raf(t => cb(window.__pfOff == null ? h0 : t - window.__pfOff)); window.__pfH0 = h0; window.__pfReal = real; });
    await hideShow(pages[2], true); await sleep(8000);
    await pages[2].evaluate(() => { window.__pfOff = window.__pfReal() - window.__pfH0; });
    await hideShow(pages[2], false);
    const s15 = await until(async () => { const r = await pages[2].evaluate(() => { const s = window.__jwGame.state(), want = Math.floor((window.__arcade.serverNow() - s.go) * 60 / 1000); return { t: s.t, want, over: s.over }; }); return r.over || Math.abs(r.want - r.t) < 30 ? r : null; }, 3000, 50);
    ok(!!s15, `S15 — the page clock SLEPT 8 s with the phone: back, CHARLIE's run is on the match's clock at once (${s15 ? (s15.over ? 'already OUT — the wall had him' : `tick ${s15.t} of ${s15.want}`) : 'still hung'})`);
    // ---- S6 (a) A DELIBERATE LEAVE: BOB leaves the room mid-run → his END is written at once (w: 'left'), the judge's own end of what he sent
    const b0 = await state(pages[1]);
    ok(!b0.over && b0.proven, `BOB is still in (lane ${b0.best})`);
    // (THE ANTI-CHEAT PASS: CHARLIE — his bot off since S15 — goes out by the wall FIRST, so BOB's banner is his own, never merged with CHARLIE's OUT)
    await until(async () => (await state(pages[2])).over, 30000, 200);
    await sleep(1600);   // (CHARLIE's OUT banner over on ALICE's phone — BANNER_MS)
    const bobName = String((await dbGet(`rooms/${code}/players/${uids[1]}/name`)) || 'BOB').toUpperCase();
    const xs0 = await Promise.all([host, pages[2]].map(p => p.evaluate(() => { const m = window.__jwGame.state().moments; return m ? m.xs : 0; })));
    const tL = Date.now();
    await pages[1].evaluate(() => import('/js/room.js').then(r => r.leaveRoom()));
    const eL = await until(async () => { const n = await dbGet(`rooms/${code}/jw/${m4}/${uids[1]}`); return n && n.e ? n.e : null; }, 10000, 100);
    ok(!!eL && eL.w === 'left', `S6 (a) — A LEAVE mid-run writes BOB's END at once (${eL ? `${JSON.stringify(eL)}, ${((Date.now() - tL) / 1000).toFixed(1)} s` : 'never'}) — the others never wait 18 s for him`);
    const srv4 = jaywalkMatchOf(code, m4, uids.slice(0, N), await dbGet(`rooms/${code}/jw/${m4}`));
    ok(!!srv4 && !srv4.results[uids[1]].bad, `… the SERVER's replay takes the leaver's run (${srv4 ? `${srv4.results[uids[1]].l} lanes${srv4.results[uids[1]].bad ? ` — refused: ${srv4.results[uids[1]].bad}` : ''}` : '—'}) — the end agrees with the judge`);
    // ---- THE ANTI-CHEAT PASS — "BOB LEFT" (the owner, Nov 28): every other phone shows the OUT banner in its LEFT form (BOB's colour, the
    //      same style + sound), no gravestone X for him, his list row says LEFT (a hollow ring — never the OUT cross)
    const lf = await Promise.all([host, pages[2]].map(p => until(async () => { const m = await p.evaluate(() => { const s = window.__jwGame.state(); return s.moments && s.moments.left ? { ban: s.moments.banner, left: s.moments.left, xs: s.moments.xs, lefts: s.lefts, row: [...document.querySelectorAll('.jw-order li.is-left')].map(li => li.textContent).join('|'), banEl: !!document.querySelector('.jw-ban') } : null; }); return m; }, 8000, 50)));
    if (lf[0] && lf[0].banEl) await H.shot(host, 'anticheat-bob-left');
    ok(!!lf[0] && new RegExp(`^${bobName} LEFT · \\d+ LANES? · \\d LEFT$`).test(lf[0].ban) && lf.every(m => m && m.left === 1 && m.lefts === 1 && m.row.includes(bobName) && /LEFT/.test(m.row)), `"${bobName} LEFT" — ALICE's banner "${lf[0] ? lf[0].ban : 'none'}" · his row says LEFT on ALICE + CHARLIE (${lf.map(m => (m ? `"${m.row}"` : 'none')).join(' / ')}; CHARLIE's own OUT card, if up, keeps his banners quiet — as for an out)`);
    ok(lf.every((m, i) => m && m.xs === xs0[i]), `… no gravestone X for a leaver (X marks ${xs0.join(' / ')} → ${lf.map(m => (m ? m.xs : '?')).join(' / ')})`);
    // ---- … ALICE + CHARLIE stop hopping: the wall has them — the podium as soon as both are out (BOB's tab — back in the city — closed: he left)
    await pages[1].close().catch(() => {}); await host.bringToFront();
    await G(host, 'window.__jwGame.bot(false)');
    const fin4 = await until(async () => (await dbGet(`rooms/${code}/game/phase`)) === 'final', 60000, 500);
    if (!fin4) { const g4 = await dbGet(`rooms/${code}/game`), n4 = await dbGet(`rooms/${code}/jw/${m4}`), pr = await dbGet(`rooms/${code}/presence`), hs = await host.evaluate(() => ({ host: window.__arcade.state.meta.hostId, uid: window.__arcade.state.uid, vis: document.visibilityState, jw: window.__jwGame ? window.__jwGame.state() : null })); log('8e STUCK', JSON.stringify({ phase: g4 && g4.phase, parts: g4 && Object.keys(g4.participants || {}), ends: Object.fromEntries(Object.entries(n4 || {}).filter(([k]) => k !== 't0').map(([u, n]) => [u, n.e || null])), lastAt: Object.fromEntries(Object.entries(n4 || {}).filter(([k]) => k !== 't0').map(([u, n]) => [u, n.c ? Math.max(...Object.values(n.c).map(c => c.at)) : 0])), presence: Object.keys(pr || {}), hs: { ...hs, jw: hs.jw && { mode: hs.jw.mode, over: hs.jw.over, t: hs.jw.t, proven: hs.jw.proven } } })); }
    await all(N, (p, i) => (i === 1 ? Promise.resolve() : waitFor(p, s => s.game && s.game.phase === 'final', `${NAMES[i]}: match 4's podium`, 60000)));
    // ---- S9 THE PODIUM's FALLBACK: CHARLIE's shared block never came → a plain three-line list names the winner
    const pl = await until(async () => pages[2].evaluate(() => { const l = document.querySelector('.jw-final .jw-fin-plain'); return l ? { win: (document.querySelector('.jw-final .winner-name') || {}).textContent || '', rows: [...l.querySelectorAll('li')].map(li => li.textContent) } : null; }), 10000);
    ok(!!pl && pl.rows.length === 3 && pl.rows[0].startsWith('1') && /WENT THE FARTHEST|SHARED VICTORY|NOBODY TAKES FIRST/.test(pl.win) && !(await pages[2].$('.final-eb')), `S9 — no end-board block on CHARLIE's podium → THE PLAIN LIST: "${pl ? pl.win : ''}" ${pl ? pl.rows.join(' / ') : 'none'}`);
    ok(!(await host.$('.jw-final .jw-fin-plain')) && !!(await until(() => host.$('.jw-final .eb.has-rows'), 8000)), '… ALICE\'s block came: no plain list there');
    await H.shot(pages[2], 'fixm-podium-fallback');
    ok(!errs8e.length, `no page error on BOB's second tab (${errs8e.slice(0, 2).join(' | ') || 'none'})`);
    await H.backToLobby(host);
    await waitFor(host, s => s.meta && s.meta.status === 'lobby', 'back in the room (after match 4)', 30000);
  }

  }   // (the 3-phone flow — not with --eight)
} catch (e) { failed = true; log('THREW', e && e.stack || e); }
const errs = H.errors || [];
await H.browser.close().catch(() => {});
try { await dropRunCards((await Promise.all(uids.map(u => dbGet(`uids/${u}`)))).filter(Boolean)); } catch { /* the emulator is gone */ }
const checks = H.checks || [];
const bad = checks.filter(c => !c.ok);
console.log(`\n${checks.length - bad.length}/${checks.length} checks — ${bad.length || failed ? `FAILED:\n  ${bad.map(c => c.what).join('\n  ')}${failed ? '\n  (threw)' : ''}` : 'all green'}${errs.length ? `\nerrors: ${errs.slice(0, 6).join(' | ')}` : ''}`);
process.exit(bad.length || failed ? 1 : 0);
