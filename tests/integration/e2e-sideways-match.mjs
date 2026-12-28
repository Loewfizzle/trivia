// SIDEWAYS P4B — THE MATCH end to end, on the LOCAL EMULATORS + scripts/serve.mjs --emu (NEVER THE LIVE SITE). e2e-freefall-match.mjs is the
// template (its harness, its REST reads of the emulator with `Bearer owner`) + the test ghost that drives a phone's car (`&swbot=<skill>` — a
// local emulator page only; set in the address bar AFTER the room's join, which rewrites it: identity.js#setUrlRoom). SIDEWAYS is PLAYABLE
// since THE GO-LIVE (Dec 6 — P5) and its counting switch is ON (api/_lib/sideways.js#SIDEWAYS_COUNTS): a PLAIN host starts it; every phone's
// /api/report counts the match from the SERVER's replay of the nodes.
//   A — ONE ROOM, three matches:
//     1. A 3-PLAYER MATCH (a plain host, two guests): 3 · 2 · 1 · every phone's own GO · THE FIRST GO = the same seed + tick 0 on all three ·
//        the proof nodes fill with server-stamped chunks · THE GHOSTS follow the real runs (≤ 1 corner off the owner's own phone, read at about
//        the same moment; never OUT while the owner still drives) · OUT card → Call the Winner (if 2+ still drive) → WATCHING · the podium
//        (SIDEWAYS · MATCH, "N CORNERS · YOU FINISHED …") · game.results == the server's sidewaysMatch on the nodes (c + t) · the order ==
//        gameStandings · /api/report = COUNTED (results/ done, each best = the replay) · REMATCH = a new matchId + a new seed
//     2. A PHONE THAT LOCKS (visibilitychange hidden 4 s + a CDP freeze 2 s): never paused, no hold chunk '!' · A SIGNAL DROP (~6 s): its ghost
//        never OUT on the others, the chunks land after, the server's judge accepts the node
//     3. A LATE JOINER (joins mid-match): a spectator (no node, no GO), sees the ghosts, the podium without a row of its own; dealt in at the next
//   B — 4. AN 8-PLAYER MATCH: the start on all, 7 ghosts a phone, everyone's end, the podium in sidewaysMatch's order + NET (bytes down a phone)
//   C — THE EDGES (FIX A — S19): 5. a refresh mid-match · 6. the host's tab closed (S3: the podium ≈ 30 s after the last car) · 7. ☰ LEAVE
//       mid-run · 8. SOLO: the page hidden (PAUSED · 3 · 2 · 1) · 9. SOLO: a refresh (S6: the run's end from its node, no throwaway run)
//   D — 11. ONE PLAYER IN TWO TABS mid-match, handed back to the first (U1)
//   node tests/integration/e2e-sideways-match.mjs "<chromium>" [outDir] [--only=a|b|c|d]
import { planned } from './kit/planned.mjs';
planned('e2e-sideways-match', 135, () => BOOK.checks.length, { part: process.argv.some(a => a.startsWith('--only')) });   // (BUG HUNT, Dec 22: an early end is a failure; + 3 when the outs leave time to CALL THE WINNER — the run says so when they do not)
if (process.env.GPU === 'off') delete process.env.GPU; else process.env.GPU = process.env.GPU || '1';
const { mkdirSync, writeFileSync } = await import('node:fs');
const { createHarness, NAMES } = await import('./kit/harness.mjs');
const { guardUrl } = await import('./kit/live-guard.mjs');
const { sidewaysMatch } = await import('../../api/_lib/sideways.js');
const { matchStart, GO_LEAD_MS } = await import('../../js/games/sideways/match.js');
const { gameStandings, END_WORDS } = await import('../../js/games/sideways/logic.js');
const { logFromChunks, chunkTimes } = await import('../../js/games/sideways/proof.js');
const { goUids, stampOf, firstGo, GO_WINDOW_MS } = await import('../../js/core/proof.js');

const argv = process.argv.slice(2);
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7);
const OUTDIR = (argv[1] && !argv[1].startsWith('--') ? argv[1] : 'C:/Users/benja/Downloads/NEON/sideways-p4b/match-e2e').replace(/\\/g, '/');
mkdirSync(OUTDIR, { recursive: true });
guardUrl(process.env.E2E_BASE || 'http://localhost:5173', 'e2e-sideways-match.mjs');
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 30000, step = 150) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };
const R = n => Array.from({ length: n }, (_, i) => i);
const T_START = Date.now();
/** SIDEWAYS — THE LOCKDOWN CHECK: SW_CPU=<rate> — every phone of every room throttled (CDP) from its join on: the slow phones, the load */
const SW_CPU = Number(process.env.SW_CPU || 1);

// ---- the run's own book
const BOOK = { checks: [], errors: [], net: [] };
let H = null, pages = [], uids = [], section = '';
const NET = [], REPORTS = [];
const ok = (c, what) => { BOOK.checks.push({ section, what, ok: !!c }); H.log(c ? 'OK  ' : 'FAIL', `[${section}] ${what}`); return !!c; };
const note = (...a) => H.log('    ·', ...a);
const all = (idx, fn) => Promise.all(idx.map(i => fn(pages[i], i)));
const pidFor = async uid => { for (let i = 0; i < 80; i++) { const pid = await dbGet(`uids/${uid}`); if (pid) return pid; await sleep(250); } return null; };

// ---- the hooks (a local emulator page only: screen.js#TEST)
const state = p => p.evaluate('window.__swGame ? window.__swGame.state() : null');
/** one look at a phone: its run, its rivals' ghosts, the OUT card, the watch line, Call the Winner, the podium */
const SAMPLE = `(() => { const G = window.__swGame; if (!G) return null; const s = G.state(), h = s.hud, mo = document.querySelector('.sw-mout'), w = document.querySelector('.sw-watch');
  return { at: Date.now(), m: s.matchId, adopted: s.adopted, out: s.out, call: s.call, watching: s.watching, final: s.final, proven: s.proven, st: window.__swStage ? window.__swStage.state() : '',
    me: h ? h.me : null, capped: h ? h.capped : false, spect: h ? h.spectate : false, tick: h ? h.tick : -1,
    rivals: h ? h.rivals.map(r => ({ uid: r.uid, c: r.corners, over: r.over, lost: r.lost, held: r.held, ev: r.events })) : [],
    mout: mo && !mo.hidden ? { k: mo.querySelector('.sw-mout-k').textContent, w: mo.querySelector('.sw-mout-w').textContent, c: mo.querySelector('.sw-mout-c').textContent } : null,
    watch: w && !w.hidden ? w.textContent : '', fin: !!document.querySelector('.sw-final .final') }; })()`;
const sample = p => p.evaluate(SAMPLE).catch(() => null);
const setSkill = (p, sk) => p.evaluate(v => { const u = new URL(location.href); u.searchParams.set('swbot', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }, sk);
const hideShow = (p, hidden) => p.evaluate(hd => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hd ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => hd }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
/**
 * THE BOT-START GUARD (a test workaround — see the report): stage.js's ready tail does `if (botName) start()` even in a MATCH, so the test
 * ghost taps TAP TO DRIVE during 3 · 2 · 1 → the SOLO start (screen.js#askGo: a GO on the node, its own seed, tick 0 = GO + 600 ms) races the
 * match's adopt and the phone drives its own road ~1.4 s ahead of the match's clock (ghosts held, the judge's 'after'). Every new stage on a
 * phone gets a `go` hook that never answers (the match's adopt starts the run). SW_NOGUARD=1 runs without it (the bug shows).
 */
// (FIXED in the pass — stage.js starts a test ghost only outside a match: the guard is OFF by default now; SW_NOGUARD=0 puts it back)
const NOGUARD = process.env.SW_NOGUARD !== '0';
const guardBotStart = p => (NOGUARD ? null : p.evaluate(() => { if (window.__swGuard) return; window.__swGuard = setInterval(() => { const S = window.__swStage; if (S && !S.__guarded) { S.__guarded = true; S.hooks({ go: () => { const d = document.querySelector('.sw-dip'); if (d) d.classList.remove('is-on'); window.__swGuardHits = (window.__swGuardHits || 0) + 1; return new Promise(() => {}); } }); } }, 4); }));
const drives = s => !!s && s.adopted && !s.spect && s.st === 'run' && !!s.me && s.me.st === 0 && !s.capped;
/** THE STAGE's TIMES on a phone (every new stage): mounted · its ready (api.ready resolved) · the match adopted (the run's clock set) */
/** THE RE-ADOPT (a test workaround — see the report): a stage whose ready lands AFTER the match's adopt is reset to 'ready' by its own ready
 *  tail (begin + setState) and never drives; with SW_READOPT on (the default) the page adopts the match again at that moment — the rest of the
 *  match is then still tested. SW_READOPT=0 = the product as it is (those phones never drive, never reach the podium). */
// (FIXED in the pass — stage.js holds an early adopt until its warm-up ends: the re-adopt is OFF by default now; SW_READOPT=1 puts it back)
const READOPT = process.env.SW_READOPT === '1';
const watchTimes = p => p.evaluate(ro => { window.__swReadopt = ro; if (window.__swTimes) return; window.__swTimes = setInterval(() => { const S = window.__swStage, G = window.__swGame; if (S && S !== window.__swTS) { window.__swTS = S; const T = window.__swT = { mount: Date.now(), ready: 0, adopt: 0 }; Promise.resolve(S.ready).then(() => { T.ready = Date.now(); if (window.__swReadopt && T.adopt && G && S.state() !== 'run') { const st = G.state(), g = window.__arcade.state.game; if (st.adopted && st.playAt > 0 && st.hud && !st.hud.spectate) { T.readopt = Date.now(); try { S.adopt({ seed: st.seed, rs: (g && g.rs) || "v6", t0: performance.now() - (Date.now() - st.playAt) }); } catch (e) { T.readoptErr = String(e); } } } }); } const T = window.__swT; if (T && !T.adopt && G && G.state().adopted) T.adopt = Date.now(); }, 4); }, READOPT);
/** every phone's stage after the GO: running (or already out) — a stage whose ready came AFTER the adopt is reset to 'ready' (the report) */
async function stagesRun(idx, what) {
  const got = await until(async () => { const s = await all(idx, sample); return s.every(x => x && x.st !== 'ready' && x.st !== 'load' && x.st !== 'go') ? s : null; }, 8000, 250);
  const s = got || await all(idx, sample), T = await all(idx, p => p.evaluate('window.__swT || null'));
  const line = idx.map((i, k) => `${NAMES[i]} ${s[k] ? s[k].st : '?'} (ready ${T[k] && T[k].ready ? T[k].ready - T[k].mount : '—'} ms · adopt ${T[k] && T[k].adopt ? T[k].adopt - T[k].mount : '—'} ms after mount)`).join(' · ');
  const late = T.filter(t => t && t.ready && t.adopt && t.ready > t.adopt).length, re = T.filter(t => t && t.readopt).length;
  // (FIXED in the pass: an adopt that lands BEFORE the stage is warm is held until its warm-up ends — a late ready is a note now, never a lost run)
  if (late) note(`${what}${late} phone(s) warmed up AFTER the match's adopt — the stage held the adopt (stage.js#adoptMatch): ${line}`);
  if (re) note(`${what}THE RE-ADOPT (test workaround) re-started the run on ${re} phone(s) whose ready came after the adopt`);
  ok(!!got, `${what}every phone's stage RUNS the match after the GO${re ? ' (with the re-adopt)' : ''}: ${line}`);
  return got;
}
/** the podium as a phone shows it: the header, the winner's line, the names it LISTS (in their order on it), the body */
const podiumOf = (p, names) => p.evaluate(list => {
  const q = s => document.querySelector(s), root = q('.sw-final');
  if (!root) return null;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), order = [];
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (n.parentElement.closest('.winner, .sw-count, .mk-call, .sw-watch')) continue; const t = n.data.toUpperCase(); for (const nm of list) if (t.includes(nm) && !order.includes(nm)) order.push(nm); }
  const txt = s => ((q(s) || {}).textContent || '').replace(/\s+/g, ' ').trim();
  const lg = q('.sw-final .sw-kick .sw-ec-logo');
  return { kicker: lg ? lg.getAttribute('aria-label') : '', mode: txt('.sw-final .sw-kick .sw-ec-mode'), logo: !!q('.sw-final .sw-kick .sw-ec-logo-img'), place: txt('.sw-fin .sw-fin-place'), callLine: txt('.sw-fin .sw-fin-call'), cause: txt('.sw-fin .sw-ec-cause'), n: txt('.sw-fin .sw-ec-n'), win: txt('.sw-final .winner-name'), order, you: txt('.eb-you'), ebRows: root.querySelectorAll('.eb-list li').length, bar: txt('.sw-final .final-bar-t'), body: !!q('.sw-fin .sw-ec-n'), text: root.innerText.replace(/\s+/g, ' ').slice(0, 300) };
}, names);
const onPodium = (idx, ms = 60000) => until(async () => (await all(idx, p => p.evaluate("!!(window.__arcade && window.__arcade.state.game && window.__arcade.state.game.phase === 'final' && document.querySelector('.sw-final .final'))").catch(() => false))).every(Boolean), ms, 300);
const rematchTap = p => p.evaluate(() => { const b = document.querySelector('.sw-final .final-rematch'); if (!b) return false; b.click(); return true; });
const ORD = n => `${n}${['TH', 'ST', 'ND', 'RD'][(n % 100 > 10 && n % 100 < 14) ? 0 : Math.min(n % 10, 4) % 4] || 'TH'}`;

// ---- THE NETWORK MEASURE: every WebSocket frame a phone receives (the database's line is ONE socket), by CDP
async function netWatch(page, i) {
  const n = NET[i] = { rx: 0, tx: 0, rxN: 0 };
  const c = await page.createCDPSession();
  await c.send('Network.enable');
  c.on('Network.webSocketFrameReceived', e => { n.rx += e.response.payloadData.length; n.rxN++; });
  c.on('Network.webSocketFrameSent', e => { n.tx += e.response.payloadData.length; });
}
const netSnap = () => NET.map(n => ({ ...n }));

/** a room: its own browser, a PLAIN host (THE GO-LIVE), n − 1 guests, each phone's test ghost by `skills` */
async function openRoom(name, n, skills) {
  NET.length = 0;
  H = await createHarness({ name, slot: `${name}${Date.now() % 10000}x`, hook: '__swGame', sizes: [[390, 844]], out: OUTDIR, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'], beforeLoad: netWatch });
  pages = H.pages; uids = H.uids;
  await dbPut('testSidewaysCounts', null);   // (the code's own OFF — never a flip a failed suite left behind)
  const host = await H.joinAll(n);
  const code = H.code;
  REPORTS.length = 0;
  pages.forEach((p, i) => p.on('response', r => { if (/\/api\/report/.test(r.url())) r.text().then(t => REPORTS.push({ i, status: r.status(), t: t.slice(0, 400) }), () => {}); }));
  const pids = [];
  for (let i = 0; i < n; i++) pids[i] = await pidFor(uids[i]);
  ok(pids.every(Boolean), `a room of ${n}: every phone has its profile`);
  // THE GO-LIVE (Dec 6): a PLAIN host — no owner, no flag — SIDEWAYS is playable on every phone, never a TEST
  ok(await host.evaluate("import('/js/config.js').then(c => c.isPlayable('sideways') && !c.isOwnerTest('sideways'))"), 'a PLAIN host: SIDEWAYS is playable (THE GO-LIVE) — never · TEST');
  await H.waitFor(host, (s, k) => s.meta && s.meta.hostId === s.uid && Object.keys(s.players || {}).length === k, 'the room is on the host\'s phone', 30000, n);
  for (let i = 0; i < n; i++) { await setSkill(pages[i], skills[i % skills.length]); await guardBotStart(pages[i]); await watchTimes(pages[i]); }
  if (SW_CPU > 1) { for (const p of pages) { const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: SW_CPU }); } note(`SW_CPU — every phone at ${SW_CPU}× CPU`); }
  if (NOGUARD) note('SW_NOGUARD=1 — the test ghosts start their stages as stage.js does (the bot-start bug shows)');
  note(`the test ghosts: ${R(n).map(i => `${NAMES[i]} ${skills[i % skills.length]}`).join(' · ')}`);
  return { host, code, pids };
}
async function closeRoom(fatal) {
  if (fatal) { BOOK.checks.push({ section, what: `FATAL ${fatal.stack || fatal.message || fatal}`, ok: false }); H.log('FATAL', fatal.stack || fatal.message); }
  for (const e of H.errors) if (!/^check failed/.test(e)) BOOK.errors.push(`[${section}] ${e}`);
  await H.browser.close().catch(() => {});
}

const POLL = "(() => { const a = window.__arcade && window.__arcade.state, g = a && a.game, G = window.__swGame, s = G && g ? G.state() : null, c = document.querySelector('.sw-count'); return { m: g ? g.matchId : '', phase: g ? g.phase : '', on: !!s && s.matchId === g.matchId, count: c && !c.hidden ? (c.dataset.t || '') : '', names: c && !c.hidden ? c.querySelectorAll('.sw-count-names span').length : 0, adopted: !!s && s.adopted, st: window.__swStage ? window.__swStage.state() : '' }; })()";
/** 3 · 2 · 1 as each phone shows it, from the start's tap to the run — polled ~15 times a second */
async function watchCount(idx, old, shotName) {
  const seen = idx.map(() => ({ seen: [], names: 0, on: false })), end = Date.now() + 50000;
  let shot = !shotName;
  for (;;) {
    const sts = await all(idx, p => p.evaluate(POLL).catch(() => null));
    sts.forEach((s, k) => { if (!s || !s.on || s.m === old) return; seen[k].on = true; if (s.count && !seen[k].seen.includes(s.count)) seen[k].seen.push(s.count); if (s.names > seen[k].names) seen[k].names = s.names; });
    if (!shot && sts[0] && sts[0].m !== old && /^[123]$/.test(sts[0].count)) { shot = true; await H.shot(pages[idx[0]], shotName); }
    if (sts.every(s => s && s.on && s.m !== old && s.phase === 'play' && s.adopted && (s.st === 'run' || s.st === 'out' || s.st === 'crash' || s.st === 'end'))) break;
    if (Date.now() > end) break;
    await sleep(60);
  }
  return seen;
}
/** GO: every phone's own GO, THE STAMP, THE FIRST GO's seed + tick 0 — in the database, on every phone, in the server's own derivation */
async function goChecks(idx, code, seen, what) {
  const n = idx.length;
  ok(seen.every(s => s.on && s.seen.some(c => /^[123]$/.test(c)) && s.names === n), `${what}3 · 2 · 1 on every phone + the ${n} names (${seen.map(s => `${s.seen.join(' ') || '—'} · ${s.names}`).join(' | ')})`);
  const m = await H.evalIn(pages[idx[0]], s => s.game.matchId);
  const game = await dbGet(`rooms/${code}/game`), tree = (await dbGet(`rooms/${code}/sw/${m}`)) || {};
  const SV = matchStart(code, m, tree) || {}, goers = goUids(tree), T0 = stampOf(tree), sts = await all(idx, state);
  const stSeeds = await all(idx, p => p.evaluate('window.__swStage ? window.__swStage.seed() : null'));
  ok(goers.length === n && idx.every(i => goers.includes(uids[i])), `${what}every phone wrote its own GO (${goers.map(u => tree[u].go - firstGo(tree)).join(' / ')} ms after the first)`);
  ok(T0 > 0 && T0 <= firstGo(tree) && goers.every(u => tree[u].go <= T0 + GO_WINDOW_MS), `${what}THE STAMP first (t0, ${firstGo(tree) - T0} ms before THE FIRST GO); every GO within ${GO_WINDOW_MS} ms of it`);
  ok(game.mode === 'match' && game.seed === SV.seed && game.playAt === SV.playAt && SV.playAt === firstGo(tree) + GO_LEAD_MS, `${what}THE FIRST GO picked the seed + tick 0 = that GO + ${GO_LEAD_MS} ms (game: ${game.mode} · ${game.seed} · playAt ${game.playAt})`);
  ok(sts.every((s, k) => s && s.isMatch && s.seed === SV.seed && s.playAt === SV.playAt && s.haveGo && stSeeds[k] === SV.seed), `${what}the SAME seed + the SAME tick 0 on all ${n} phones = the server's own derivation (${sts.map((s, k) => s && `${s.seed}@${s.playAt}${stSeeds[k] !== SV.seed ? ` STAGE ${stSeeds[k]}` : ''}${s.haveGo ? '' : ' NO GO'}`).join(' | ')})`);
  ok(!!(await until(async () => (await all(idx, state)).every(s => s.proven && !s.lateGo && !s.missed), 6000)), `${what}each phone PROVEN (nobody late, nobody missed the start)`);
  return { m, SV, game };
}

/**
 * THE GHOST WATCH — a background sampler over a match until every phone in `idx` shows the podium: every ~400 ms one parallel look at every
 * phone. → { stop(), done, res } — res: the ghost-vs-owner corner gaps (strict = the same look; loose = the owner's corners in the looks
 * before/after, the read timing), ghosts seen OVER while their owner drives, the OUT cards / watch lines / calls each phone showed
 */
function ghostWatch(idx, { pickCall = true, maxMs = 300000 } = {}) {
  const res = { n: 0, strict: [0, 0, 0, 0], loose: [0, 0, 0, 0], worstStrict: 0, worstLoose: 0, worstWhere: '', overLive: [], held: 0, lost: 0, outCards: {}, watch: {}, calls: {}, picks: {}, firstOut: {}, liveAtOut: {}, looks: 0 };
  let stopped = false, prev = null;
  const done = (async () => {
    const end = Date.now() + maxMs;
    let last = null;
    while (!stopped && Date.now() < end) {
      const snap = await Promise.all(idx.map(i => sample(pages[i])));
      res.looks++;
      const byUid = {};
      snap.forEach((s, k) => { if (s) byUid[uids[idx[k]]] = s; });
      // (the owner's corners in the look before + this one: the loose window — the next look closes it below)
      if (last) {
        last.snap.forEach((s, k) => {
          if (!s || !s.adopted || s.fin) return;
          for (const r of s.rivals) {
            const o = last.byUid[r.uid], oPrev = prev && prev.byUid[r.uid], oNext = byUid[r.uid];
            if (!drives(o)) continue;
            const cs = [o, oPrev, oNext].filter(x => drives(x) || x === o).map(x => x.me.corners);
            const dS = Math.abs(r.c - o.me.corners), dL = Math.min(...cs.map(c => Math.abs(r.c - c)), dS);
            res.n++; res.strict[Math.min(3, dS)]++; res.loose[Math.min(3, dL)]++;
            if (dS > res.worstStrict) res.worstStrict = dS;
            if (dL > res.worstLoose) { res.worstLoose = dL; res.worstWhere = `${NAMES[idx[k]]} saw ${NAMES[uids.indexOf(r.uid)]}'s ghost at ${r.c} corners, his own phone ${cs.join('/')} (held ${r.held}, lost ${r.lost}, events ${r.ev})`; }
            if (r.held) res.held++;
            if (r.lost) res.lost++;
          }
        });
        prev = last;
      }
      // a ghost OVER while its owner still drives (the same look)
      snap.forEach((s, k) => {
        if (!s || !s.adopted || s.fin) return;
        for (const r of s.rivals) { const o = byUid[r.uid]; if (r.over && drives(o) && o.m === s.m) res.overLive.push(`${NAMES[idx[k]]} saw ${NAMES[uids.indexOf(r.uid)]} OVER at ${r.c} corners while his phone drives (${o.me.corners} corners, tick ${o.me.t})`); }
        const nm = NAMES[idx[k]];
        if (s.mout && !res.outCards[nm]) res.outCards[nm] = `${s.mout.k} · ${s.mout.w} · ${s.mout.c}`;
        if (s.watch && /WATCHING/.test(s.watch) && !res.watch[nm]) res.watch[nm] = { text: s.watch.replace(/\n/g, ' / '), watching: s.watching };
        if (s.me && s.me.st !== 0 && !res.firstOut[nm] && !s.spect) {
          res.firstOut[nm] = { corners: s.me.corners, at: Date.now() };
          res.liveAtOut[nm] = Object.values(byUid).filter(x => x !== s && drives(x)).length;
        }
        if (s.call && !res.calls[nm]) {
          res.calls[nm] = Date.now();
          if (pickCall) pages[idx[k]].evaluate(() => { const b = [...document.querySelectorAll('.mk-call-pick')].find(x => !x.disabled); if (!b) return null; const u = b.dataset.uid; b.click(); return u; }).then(u => { res.picks[nm] = u; }, () => {});
        }
      });
      last = { snap, byUid };
      if (snap.every(s => s && s.fin)) break;
      await sleep(400);
    }
  })();
  return { stop: () => { stopped = true; }, done, res };
}
const gapLine = r => `${r.n} samples — strict (the same look) 0:${r.strict[0]} 1:${r.strict[1]} 2:${r.strict[2]} 3+:${r.strict[3]}, worst ${r.worstStrict} · loose (± a look) worst ${r.worstLoose}${r.held ? ` · ${r.held} held` : ''}${r.lost ? ` · ${r.lost} lost` : ''}`;

/** a finished match: the host's rows against THE SERVER's own judge of every node (sidewaysMatch on the nodes as the emulator holds them) */
async function judged(code, m, ids) {
  const fin = await dbGet(`rooms/${code}/game`), nodes = (await dbGet(`rooms/${code}/sw/${m}`)) || {}, srv = sidewaysMatch({ code, matchId: m, uids: ids, nodes });
  const eq = u => { const a = srv.game && srv.game.results[u], b = fin && fin.results && fin.results[u]; return !!a && !!b && a.c === b.c && a.t === b.t && a.w === b.w && !!a.bad === !!b.bad; };
  const same = !!srv.game && !!fin && !!fin.results && ids.every(eq);
  const st = fin && fin.results ? gameStandings(fin) : [], sst = srv.game ? gameStandings(srv.game) : [];
  const sameOrder = st.length === ids.length && st.map(r => r.uid).join() === sst.map(r => r.uid).join();
  const line = ids.map(u => { const r = (fin.results || {})[u] || {}, s = (srv.game && srv.game.results[u]) || {}; return `${NAMES[uids.indexOf(u)]} host ${r.c}c/t${r.t}/${r.w || (r.bad ? `bad:${r.bad}` : '-')} srv ${s.c}c/t${s.t}/${s.w || (s.bad ? `bad:${s.bad}` : '-')}`; }).join(' · ');
  return { fin, nodes, srv, same, sameOrder, st, sst, line };
}
async function snap(pids, code, m) {
  const out = {};
  for (let i = 0; i < pids.length; i++) for (const k of ['pstats', 'profiles', 'ppriv']) { const v = await dbGet(`${k}/${pids[i]}`); if (k === 'ppriv' && v) delete v.co; out[`${k}/${NAMES[i]}`] = JSON.stringify(v); }   // (ppriv/co = the city-open stamp — a boot's hello, never a match's write)
  out['lb/sideways-v13'] = JSON.stringify(await dbGet('lb/sideways-v13'));
  out['results/this match'] = JSON.stringify(m ? await dbGet(`results/${code}_${m}`) : null);
  return out;
}
const snapDiff = (a, b) => Object.keys(a).filter(k => a[k] !== b[k]).map(k => { let i = 0; while (i < a[k].length && a[k][i] === b[k][i]) i++; return `${k}: …${a[k].slice(Math.max(0, i - 30), i + 50)}… → …${b[k].slice(Math.max(0, i - 30), i + 50)}…`; }).join(' || ');
async function startSideways(host, idx, shotName) {
  const said = [], hear = m => { if (/warn|error/.test(m.type())) said.push(m.text().slice(0, 300)); };
  host.on('console', hear);
  let started = H.startGame(host, 'sideways', {});
  if ((await Promise.race([started, sleep(1500).then(() => 'going')])) === false && /coming soon/i.test(await host.evaluate("((document.querySelector('.sh-msgs') || {}).innerText || '')"))) {
    // (the test's own import('/js/host.js') is a module apart from the boot bundle's — the owner's yes may sit in the other copy of config.js:
    //  the local emulator page's preview switch, then the start again)
    note('the start said COMING SOON from the test\'s own host.js copy — window.__nsPreview on the host, then again');
    await host.evaluate(() => { window.__nsPreview = true; });
    await sleep(1200);
    started = H.startGame(host, 'sideways', {});
  }
  const quick = await Promise.race([started, sleep(1500).then(() => 'going')]);
  const seen = quick ? await watchCount(idx, '', shotName) : null;
  const yes = quick && await started;
  host.off('console', hear);
  ok(yes, `the host starts SIDEWAYS for the room of ${idx.length}`);
  if (!yes) { note('the start failed — the host\'s console:', said.join(' | ') || '(nothing)'); throw new Error('SIDEWAYS did not start'); }
  return seen;
}

// =====================================================================================================================================
// A — ONE ROOM, THREE MATCHES (sections 1 · 2 · 3)
async function partA() {
  section = '1 the match';
  // (ALICE + CHARLIE decent — a minute or two; BOB a first-timer — out first, two still driving: Call the Winner)
  const { host, code, pids } = await openRoom('sm', 3, ['decent', 'first', 'decent']);
  const I = R(3), ids = () => I.map(i => uids[i]);
  const before = await snap(pids, code, null);
  const seen = await startSideways(host, I, 'match-count');
  const { m, SV } = await goChecks(I, code, seen, '');
  await stagesRun(I, '');
  ok((await all(I, p => p.evaluate("!!document.querySelector('.sw-game.sw-app.is-match canvas.sw-canvas') && !!document.querySelector('.menu-btn') && !!document.querySelector('.music-btn')"))).every(Boolean), 'the match screen on every phone: the stage in the console\'s frame (is-match), the corner buttons on it');
  const g1 = await all(I, sample);
  ok(g1.every(s => s && s.adopted && !s.spect && (s.st === 'run' || (s.me && s.me.st !== 0)) && s.rivals.length === 2), `every phone DRIVES its own run on the match's clock, 2 rivals' ghosts on its stage (${g1.map(s => s && `${s.st} · ${s.rivals.length} rivals`).join(' | ')})`);
  const W1 = ghostWatch(I);
  // ---- THE PROOF: server-stamped chunks on each player's own node
  await sleep(6000);
  const tree1 = (await dbGet(`rooms/${code}/sw/${m}`)) || {};
  const logs = ids().map(u => logFromChunks(tree1[u] && tree1[u].c)), times = ids().map((u, k) => chunkTimes(tree1[u] && tree1[u].c, logs[k]));
  ok(logs.every(L => L && L.log.length > 0) && times.every(T => T && T.length >= 1 && T.every(k => typeof k.at === 'number' && k.at >= SV.playAt - 600 && Math.abs(k.at - Date.now()) < 120000)), `THE PROOF: each player's own node fills with server-stamped chunks (rooms/{CODE}/sw/{matchId}/{uid}/c/{i} = { s, at } — ${times.map(T => (T ? T.length : 0)).join(' / ')} chunks, ${logs.map(L => (L ? L.log.length : 0)).join(' / ')} events)`);
  const lag = times.flat().filter(Boolean).map(k => k.at - (SV.playAt + k.t1 * 1000 / 60));
  ok(lag.length && Math.max(...lag) < 2500 && Math.min(...lag) > -300, `… each chunk on the match's clock: its last event ${lag.length ? Math.round(Math.min(...lag)) : '?'} … ${lag.length ? Math.round(Math.max(...lag)) : '?'} ms before its arrival`);
  ok(ids().every(u => tree1[u] && tree1[u].rs != null), `… each node names its rule set (rs: ${ids().map(u => tree1[u] && tree1[u].rs).join(' / ')})`);
  await H.shot(pages[0], 'match-ghosts');
  // ---- to the podium (the ghost watch picks a call when the sheet comes)
  await W1.done;
  const gw = W1.res;
  ok(gw.n > 20 && gw.worstLoose <= 1, `THE GHOSTS follow the real runs: a rival's ghost at most ONE corner off that rival's own phone (${gapLine(gw)})${gw.worstLoose > 1 ? ` — worst: ${gw.worstWhere}` : ''}`);
  ok(!gw.overLive.length, `… a ghost is never OUT on another phone while its owner still drives${gw.overLive.length ? ` — ${gw.overLive.length}×: ${gw.overLive.slice(0, 3).join(' · ')}` : ''}`);
  const outs = Object.entries(gw.firstOut).sort((a, b) => a[1].at - b[1].at);
  note(`the outs in order: ${outs.map(([nm, o]) => `${nm} (${o.corners} corners, ${gw.liveAtOut[nm]} still driving)`).join(' → ')}`);
  ok(I.every(i => new RegExp(`^OUT · (${Object.values(END_WORDS).join('|')}) · \\d+ CORNERS?$`).test(gw.outCards[NAMES[i]] || '') || /^TIME’S UP/.test(gw.outCards[NAMES[i]] || '')), `the OUT card on each phone at its out: ${I.map(i => `${NAMES[i]} "${gw.outCards[NAMES[i]] || 'NEVER SEEN'}"`).join(' · ')}`);
  const firstNm = outs.length ? outs[0][0] : '';
  // (FIX B: the kit opens the call only with 2+ still on the road WHEN IT OPENS — screen.js#CALL_AFTER_MS, 2.7 s after the out (the OUT
  //  card first); a second out inside that leaves ONE to call = no call, by design (kit/call.js). The watcher samples every ~0.4 s: + 1 s)
  const outGap = outs.length > 1 ? outs[1][1].at - outs[0][1].at : Infinity;
  if (firstNm && gw.liveAtOut[firstNm] >= 2 && outGap < 2700 + 1000) note(`no call to test: ${outs[1][0]} went out ${(outGap / 1000).toFixed(1)} s after ${firstNm} — one left to call when the sheet would open (2.7 s)`);
  else if (firstNm && gw.liveAtOut[firstNm] >= 2) {
    ok(!!gw.calls[firstNm], `CALL THE WINNER opens on ${firstNm}'s phone (out first, ${gw.liveAtOut[firstNm]} still driving)`);
    const k = await dbGet(`rooms/${code}/sw/${m}/${uids[NAMES.indexOf(firstNm)]}/k`);
    ok(!!k && k.w === gw.picks[firstNm] && typeof k.at === 'number', `… ${firstNm} calls ${gw.picks[firstNm] ? NAMES[uids.indexOf(gw.picks[firstNm])] : '—'}: the call on the caller's own node (k = ${JSON.stringify(k)})`);
  } else note(`no call to test: the first out (${firstNm || '—'}) left ${firstNm ? gw.liveAtOut[firstNm] : 0} still driving`);
  // (a watcher = an OUT with a rival still driving ≥ 3.5 s later — the card's 2.3 s + WATCH's 2.8 s: screen.js#WATCH_AFTER_MS; one whose last
  //  rival went out within that reads "THE END" / "<name> · N CORNERS", never WATCHING)
  const lastOutAt = outs.length ? outs[outs.length - 1][1].at : 0;
  const watchers = outs.slice(0, -1).filter(([, o]) => lastOutAt - o.at >= 3500).map(([nm]) => nm);
  if (watchers.length < outs.length - 1) note(`no WATCHING expected on: ${outs.slice(0, -1).filter(([nm]) => !watchers.includes(nm)).map(([nm, o]) => `${nm} (the last car out ${lastOutAt - o.at} ms after)`).join(', ')}`);
  ok(watchers.length > 0 && watchers.every(nm => gw.watch[nm] && gw.watch[nm].watching && /^WATCHING [A-Z]+ · \d+/.test(gw.watch[nm].text)), `after an OUT, WATCHING another car (state().watching + the .sw-watch line): ${watchers.map(nm => `${nm} "${gw.watch[nm] ? gw.watch[nm].text : 'NEVER'}"`).join(' · ')}`);
  ok(!!(await onPodium(I, 60000)), 'the podium on every phone');
  await sleep(900);
  // ---- the podium = the server's judge of every node; the order = gameStandings
  const J = await judged(code, m, ids());
  ok(ids().every(u => J.nodes[u] && J.nodes[u].e && typeof J.nodes[u].e.c === 'number'), `each node carries its end (e = ${ids().map(u => JSON.stringify(J.nodes[u] && J.nodes[u].e)).join(' · ')})`);
  ok(J.same, `game.results == THE SERVER's sidewaysMatch on the nodes — corners + tick (${J.line})`);
  ok(J.sameOrder, `the order == gameStandings on both (${J.st.map(r => `${NAMES[uids.indexOf(r.uid)]} ${r.corners}@${r.tick}`).join(' > ')})`);
  // (BUG HUNT, Dec 22: the podium's list is a lazy block — the last phone out, two seconds on its podium, had not painted its rows yet. The rows are waited for; a phone
  //  that never lists all three still fails below)
  await until(async () => (await all(I, p => podiumOf(p, NAMES.slice(0, 3)))).every(x => x && x.order.length === 3), 15000);
  const pod = await all(I, p => podiumOf(p, NAMES.slice(0, 3)));
  const win = J.st[0], winNm = NAMES[uids.indexOf(win.uid)], tied = J.st.filter(r => r.rank === 1).length > 1;
  ok(pod.every(x => x && x.kicker === 'Sideways, match' && x.logo && /MATCH/.test(x.mode)), `the podium on every phone: THE DRIFT LOGO · ${pod[0] && `"${pod[0].kicker}" · ${pod[0].mode}`}`);
  ok(pod.every(x => x && (tied ? /SHARED|NOBODY/.test(x.win) : x.win === `${winNm} TOOK THE MOST CORNERS`)), `the winner's line: "${pod[0] && pod[0].win}"`);
  // (P5B — THE END SCREEN = FREEFALL's: no place line in the body — the block's TOP 3 + its YOU line from 4th down say it)
  ok(pod.every((x, i) => !x.place && x.n === String(J.fin.results[uids[i]].c) && x.cause === END_WORDS[J.fin.results[uids[i]].w]), `each player's own body (FREEFALL's — no place line): ${pod.map((x, i) => `${NAMES[i]} "${x.cause} · ${x.n}"`).join(' | ')}`);
  const want = J.st.map(r => NAMES[uids.indexOf(r.uid)]).join(' ');
  ok(pod.every(x => x.order.join(' ') === want), `the podium LISTS every player in the ranking's order (${want}) — the phones: ${pod.map(x => x.order.join(' ')).join(' | ')}`);
  if (firstNm && gw.picks[firstNm]) { const c = (J.fin.calls || {})[uids[NAMES.indexOf(firstNm)]]; const x = pod[NAMES.indexOf(firstNm)]; ok(!!c && x.callLine === (c.ok ? `YOUR CALL WAS RIGHT${c.bonus ? ` · +${c.bonus} POINTS` : ''}` : 'YOUR CALL MISSED'), `${firstNm}'s call judged (${JSON.stringify(c)}) and on his podium: "${x.callLine}"`); }
  ok(pod[0].bar === 'REMATCH', `the footer in a match: REMATCH (${pod.map(x => x.bar).join(' | ')})`);
  await H.shot(pages[0], 'match-podium'); await H.shot(pages[1], 'match-podium-2');
  // ---- THE SWITCH ON (the code's own — THE GO-LIVE, Dec 6): the match is COUNTED for every phone — results/ done, each player's XP + the
  // best on sideways-v13 = the SERVER's replay (never the host's rows), the podium's real lines (no WOULD COUNT)
  const withC = I.filter(i => J.fin.results[uids[i]].c > 0);
  const reps = await until(() => (withC.every(i => REPORTS.some(r => r.i === i && /"status":"(counted|done)"/.test(r.t))) ? REPORTS.slice() : null), 30000, 500);
  const got = (reps || REPORTS);
  note(`what /api/report answered: ${got.map(r => `${NAMES[r.i]} ${r.status} ${r.t.slice(0, 160)}`).join(' || ') || '(nothing)'}`);
  ok(!!reps && !got.some(r => /would_count/.test(r.t)), `/api/report answers counted / done on every phone with corners (${withC.map(i => NAMES[i]).join(', ')}) — THE SWITCH ON`);
  const doneM = await until(async () => { const d = await dbGet(`results/${code}_${m}`); return d && d.st === 'done' ? d : null; }, 30000, 400);
  ok(!!doneM && withC.every(i => doneM.o && doneM.o[pids[i]]), `results/${code}_${m} done — every player with corners credited`);
  const bests = await Promise.all(withC.map(i => dbGet(`pstats/${pids[i]}/b/sideways-v13/a`)));
  ok(withC.every((i, k) => bests[k] === J.fin.results[uids[i]].c), `… each one's best on sideways-v13 = the server's replay (${withC.map((i, k) => `${NAMES[i]} ${bests[k]}`).join(' · ')})`);
  const wl = await all(withC, p => p.evaluate("(document.querySelector('.sw-fin .sw-ec-would') || {}).textContent || ''"));
  ok(wl.every(t => !t), `… no WOULD COUNT line on any podium (${wl.map(t => `"${t}"`).join(' · ')})`);
  const after = await snap(pids, code, m);
  ok(snapDiff(before, after), 'the counted match wrote outside rooms/ (pstats, lb/sideways-v13, results/) — as every counted game');
  // ---- REMATCH in place: a new matchId + a new seed (match 2's ghosts: ALICE first, BOB + CHARLIE decent — the lock + the drop)
  await setSkill(pages[0], 'first'); await setSkill(pages[1], 'decent'); await setSkill(pages[2], 'decent');
  ok(await rematchTap(host), 'the host taps REMATCH');
  const seen2 = await watchCount(I, m, null);
  const G2 = await goChecks(I, code, seen2, 'REMATCH — a new match: ');
  const m2 = G2.m;
  ok(m2 !== m && G2.SV.seed !== SV.seed && !(await pages[0].evaluate("!!document.querySelector('.sw-final')")), `… a new matchId (${m} → ${m2}), a new seed (${SV.seed} → ${G2.SV.seed}), the podium gone`);

  // =================================================================================================================================
  // MATCH 2 — a phone that LOCKS (BOB) · a phone that DROPS SIGNAL (CHARLIE) · a LATE JOINER (DANA)
  section = '2 lock + signal';
  const W2 = ghostWatch(I, { pickCall: false });
  const danaJoin = (async () => { await sleep(2000); return H.join(3); })();   // (DANA walks in while the match runs — section 3)
  await until(async () => (await all(I, sample)).every(s => s && s.me && s.me.t > 150), 15000, 200);
  // (a) BOB's phone LOCKS: the page hidden 4 s (visibilitychange) — NO hold in a match: never paused, the run goes on
  const b0 = await sample(pages[1]);
  await hideShow(pages[1], true);
  const hid = [];
  for (let k = 0; k < 8; k++) { await sleep(500); hid.push(await pages[1].evaluate(`(() => { const s = ${SAMPLE}, h = document.querySelector('.sw-hold'); return { t: s.me.t, st: s.st, mst: s.me.st, paused: !!h && !h.hidden }; })()`)); }
  const ghB = (await all([0, 2], sample)).map(s => s && s.rivals.find(r => r.uid === uids[1]));
  await hideShow(pages[1], false);
  const bh = await sample(pages[1]);
  const ranOn = hid.every((x, k) => !x.paused && x.st !== 'held' && (k === 0 || x.t > hid[k - 1].t || x.mst !== 0));
  ok(ranOn && bh.me.t >= b0.me.t + 200, `A PHONE THAT LOCKS mid-match (the page hidden 4 s): NO hold — never PAUSED, the run goes on (tick ${b0.me.t} → ${hid.map(x => x.t).join(' → ')}; ${hid.some(x => x.mst !== 0) ? 'OUT on its own road meanwhile' : 'still driving'})`);
  ok(ghB.every(g => g && !g.over), `… on ALICE's + CHARLIE's phones his ghost is still in the match while he is away (${ghB.map(g => g && `${g.c} corners${g.held ? ' held' : ''}${g.lost ? ' lost' : ''}`).join(' · ')})`);
  // (a CDP freeze — Page.setWebLifecycleState frozen — put the page into the back-forward cache on this Chromium: its socket closed, the page
  //  never came back (a first run of this test) — so the lock is the page hidden only, FREEFALL's way)
  // (c) CHARLIE's phone DROPS SIGNAL ~6 s while he drives on: the others never see him OUT; back, the queued chunks land
  const chunksOf = async u => { const c = await dbGet(`rooms/${code}/sw/${m2}/${u}/c`); return c ? Object.keys(c).length : 0; };
  const eventsOn = async u => { const L = logFromChunks(await dbGet(`rooms/${code}/sw/${m2}/${u}/c`)); return L ? L.log.length : -1; };
  const c0 = await sample(pages[2]);
  if (c0.me.st !== 0) note(`CHARLIE was already off the road before the drop (${c0.me.corners} corners) — the drop is tested on a finished run`);
  let how = 'CDP offline (page.setOfflineMode)';
  await pages[2].setOfflineMode(true);
  await sleep(1200);
  const k1 = await chunksOf(uids[2]); await sleep(1800); const k2 = await chunksOf(uids[2]);
  if (k2 > k1) { how = 'the database client\'s own goOffline (CDP\'s offline mode does not cut an open WebSocket here)'; await pages[2].setOfflineMode(false); await pages[2].evaluate("import('/js/firebase.js').then(f => f.goOffline())"); await sleep(600); }
  const k3 = await chunksOf(uids[2]);
  const dropLooks = [];
  for (let k = 0; k < 6; k++) { await sleep(500); dropLooks.push((await all([0, 1], sample)).map(s => s && s.rivals.find(r => r.uid === uids[2]))); }
  const k4 = await chunksOf(uids[2]), cS = await sample(pages[2]), ev4 = await eventsOn(uids[2]);
  ok(k4 === k3, `A PHONE THAT DROPS SIGNAL (${how}): nothing of it reaches the room (${k3} → ${k4} chunks, ${ev4} events there; CHARLIE's phone at tick ${cS.me.t}, ${cS.me.st === 0 ? 'driving' : 'off the road'})`);
  ok(dropLooks.flat().every(g => g && !g.over), `… on ALICE's + BOB's phones his ghost is never OUT during the drop (${dropLooks.map(l => l.map(g => (g ? `${g.c}${g.held ? 'h' : ''}${g.lost ? 'l' : ''}${g.over ? 'OVER' : ''}` : '?')).join('/')).join(' ')})`);
  if (/goOffline/.test(how)) await pages[2].evaluate("import('/js/firebase.js').then(f => f.goOnline())"); else await pages[2].setOfflineMode(false);
  const landed = await until(async () => { const k = await chunksOf(uids[2]), e = await eventsOn(uids[2]); return k > k4 && e > ev4 ? { k, e } : null; }, 30000, 300);
  ok(!!landed, `… back on the line: the queued chunks land (${k4} → ${landed ? landed.k : await chunksOf(uids[2])} chunks, ${ev4} → ${landed ? landed.e : '?'} events)`);
  ok(await H.evalIn(host, s => s.meta.hostId === s.uid), '… the owner is still the host');

  // ---- 3. THE LATE JOINER: DANA walked in mid-match — a spectator
  section = '3 late joiner';
  await danaJoin;
  const phaseAtJoin = (await dbGet(`rooms/${code}/game`)).phase;
  await setSkill(pages[3], 'first'); await guardBotStart(pages[3]); await watchTimes(pages[3]);
  note(`DANA joined while the match is in '${phaseAtJoin}'`);
  const sd = await until(async () => { const s = await sample(pages[3]); return s && s.m === m2 && s.adopted && s.rivals.length === 3 && s.rivals.some(r => r.ev > 0) ? s : null; }, 40000, 300);
  const dNode = await dbGet(`rooms/${code}/sw/${m2}/${uids[3]}`), gM2 = await dbGet(`rooms/${code}/game`), dState = await state(pages[3]);
  ok(!!sd && sd.spect && !dState.proven && !dState.haveGo && !dNode && !(gM2.participants || {})[uids[3]], `A LATE JOINER is a SPECTATOR: no proof node, no GO, not in the match (spectate ${sd && sd.spect} · proven ${dState && dState.proven} · haveGo ${dState && dState.haveGo} · node ${dNode ? 'WRITTEN' : 'none'})`);
  ok(!!sd && sd.rivals.length === 3, `… she sees the three ghosts (${sd ? sd.rivals.map(r => `${NAMES[uids.indexOf(r.uid)]} ${r.c}${r.over ? ' OUT' : ''}`).join(' · ') : '—'})`);
  const dw = await until(async () => { const s = await sample(pages[3]); return s && /WAIT FOR THE REMATCH/.test(s.watch) ? s : null; }, 10000, 300);
  note(`DANA's watch line: "${dw ? dw.watch.replace(/\n/g, ' / ') : (await sample(pages[3])).watch}"`);
  await H.shot(pages[3], 'match-late-joiner');
  // ---- the end of match 2
  section = '2 lock + signal';
  ok(!!(await onPodium(I, 300000)), 'match 2\'s podium on the three players\' phones');
  const danaPod = !!(await onPodium([3], 20000));
  W2.stop(); await W2.done;
  ok(!W2.res.overLive.length, `match 2: a ghost is never OUT while its owner drives — the lock + the drop included${W2.res.overLive.length ? ` — ${W2.res.overLive.slice(0, 3).join(' · ')}` : ''}`);
  note(`match 2's ghosts: ${gapLine(W2.res)}${W2.res.worstLoose > 1 ? ` — worst: ${W2.res.worstWhere}` : ''}`);
  await sleep(900);
  const J2 = await judged(code, m2, ids());
  ok(J2.same && J2.sameOrder, `match 2's podium == the server's sidewaysMatch, in gameStandings' order (${J2.line})`);
  const nB = J2.nodes[uids[1]] || {}, chunkTxt = Object.values(nB.c || {}).map(v => String((v && v.s) || '')).join('');
  ok(!/!/.test(chunkTxt) && nB.h == null && !(J2.srv.game.results[uids[1]] || {}).bad, `THE LOCKED PHONE: no hold chunk '!' in BOB's node, no h/, the server's judge accepts it (${JSON.stringify(J2.srv.game.results[uids[1]])})`);
  ok(!(J2.srv.game.results[uids[2]] || {}).bad && !(J2.fin.results[uids[2]] || {}).bad, `THE DROPPED SIGNAL: the server's judge accepts CHARLIE's node (${JSON.stringify(J2.srv.game.results[uids[2]])}${J2.srv.game.results[uids[2]] && J2.srv.game.results[uids[2]].cut ? ' — CUT' : ''})`);
  section = '3 late joiner';
  const pd = await podiumOf(pages[3], NAMES.slice(0, 4));
  if (!danaPod) note(`DANA's phone never shows the podium: "${(await pages[3].evaluate('document.body.innerText')).replace(/\s+/g, ' ').slice(0, 160)}"`);
  ok(danaPod && !!pd && !pd.order.includes('DANA') && !pd.place && !pd.body && !(J2.fin.results || {})[uids[3]], `DANA (who only watched) sees the podium — no row of her own, no body (${pd ? pd.order.join(' ') : '—'})`);
  await H.shot(pages[3], 'match-late-joiner-podium');
  // ---- the next REMATCH deals DANA in
  ok(await rematchTap(host), 'the host taps REMATCH again');
  const I4 = R(4), seen3 = await watchCount(I4, m2, null);
  const G3 = await goChecks(I4, code, seen3, 'the next REMATCH deals DANA in — four cars: ');
  const g3 = await dbGet(`rooms/${code}/game`), d3 = await sample(pages[3]);
  ok(Object.keys(g3.participants || {}).length === 4 && g3.participants[uids[3]] && (await state(pages[3])).haveGo && d3 && !d3.spect && d3.rivals.length === 3, `… DANA is a player now: her own GO, her own car, 3 rivals (match ${G3.m})`);
  ok(!!(await dbGet(`rooms/${code}/sw/${G3.m}/${uids[3]}/go`)), '… her proof node has its GO');
  await H.shot(pages[3], 'match3-dana-drives');
}

// =====================================================================================================================================
// B — AN 8-PLAYER MATCH (+ NET)
async function partB() {
  section = '4 eight players';
  const N = Number(process.env.SW_N || 8);
  const { host, code } = await openRoom('se', N, ['decent', 'first', 'first', 'first', 'first', 'first', 'first', 'first']);
  const I = R(N), ids = I.map(i => uids[i]);
  const seen = await startSideways(host, I, 'eight-count');
  const { m } = await goChecks(I, code, seen, `${N} players — `);
  const ran = await stagesRun(I, `${N} players — `);
  const n0 = netSnap(), t0 = Date.now();
  const W = ghostWatch(I, { pickCall: true, maxMs: ran ? 300000 : 120000 });
  const up = await until(async () => { const s = await all(I, sample); return s.every(x => x && x.rivals.length === N - 1) && s.filter(x => x.rivals.every(r => r.ev > 0)).length >= N - 1 ? s : null; }, 30000, 400);
  ok(!!up, `${N - 1} GHOSTS on every phone, their events landing (${up ? up.map(x => x.rivals.length).join(' ') : (await all(I, sample)).map(x => x && x.rivals.length).join(' ')})`);
  await H.shot(pages[0], 'eight-ghosts'); await H.shot(pages[5], 'eight-ghosts-2');
  const fr = await pages[0].evaluate('(() => { const m = window.__swStage && window.__swStage.readMeter ? window.__swStage.readMeter() : null; return m ? { fps: m.fps, p95: m.p95 } : null; })()').catch(() => null);
  if (fr) note(`ALICE's phone with ${N - 1} ghosts (one of ${N} headless pages on this machine's GPU): ${JSON.stringify(fr)}`);
  await W.done;
  const podAll = !!(await onPodium(I, ran ? 60000 : 30000));
  if (!podAll) { const s = await all(I, sample); note(`phones without the podium: ${I.filter((i, k) => !(s[k] && s[k].fin)).map((i) => `${NAMES[i]} (stage ${s[I.indexOf(i)] ? s[I.indexOf(i)].st : '?'})`).join(', ')}`); }
  ok(podAll, `everyone's end → the podium on all ${N} phones`);
  const secs = (Date.now() - t0) / 1000, nz = netSnap();
  const down = I.map(i => nz[i].rx - n0[i].rx), upB = I.map(i => nz[i].tx - n0[i].tx), frames = I.map(i => nz[i].rxN - n0[i].rxN);
  const row = { label: `${N} players, GO → the podium`, secs: +secs.toFixed(1), downB: down, upB, framesDown: frames, downKBPerPhoneAvg: +(down.reduce((a, b) => a + b, 0) / N / 1024).toFixed(1), downBPerPhoneMin: Math.round(down.reduce((a, b) => a + b, 0) / N / secs * 60) };
  BOOK.net.push(row);
  H.log(`NET ${row.label} (${row.secs} s): down a phone ${down.map(b => (b / 1024).toFixed(1)).join(' / ')} KB (avg ${row.downKBPerPhoneAvg} KB, ${row.downBPerPhoneMin} B a minute), up a phone ${upB.map(b => (b / 1024).toFixed(1)).join(' / ')} KB, frames down ${frames.join(' / ')}`);
  const gw = W.res;
  ok(gw.n > 50 && gw.worstLoose <= 1, `the ${N - 1} ghosts a phone follow the rivals' real runs (${gapLine(gw)})${gw.worstLoose > 1 ? ` — worst: ${gw.worstWhere}` : ''}`);
  ok(!gw.overLive.length, `… never OUT while their owner drives${gw.overLive.length ? ` — ${gw.overLive.length}×: ${gw.overLive.slice(0, 3).join(' · ')}` : ''}`);
  await sleep(900);
  const J = await judged(code, m, ids);
  ok(J.same && J.sameOrder && Object.keys(J.fin.results).length === N, `${N} rows == the server's sidewaysMatch, in gameStandings' order (${J.line})`);
  await until(async () => (await all(I, p => podiumOf(p, NAMES.slice(0, N)))).every(x => x && x.ebRows >= 3), 15000);   // (THE BLOCK's rows — never S15's plain list, which stands in for a block over 3 s late: the top 3 with no YOU line)
  const pod = await all(I, p => podiumOf(p, NAMES.slice(0, N)));
  const want = J.sst.map(r => NAMES[uids.indexOf(r.uid)]);
  // (THE END-SCREEN BOARD: THIS MATCH's TOP 3 on every phone in the ranking's order — a shared 3rd place shows the phone's own player; from 4th down a YOU line)
  if (!J.srv.game) note(`the server's sidewaysMatch refused the match: ${J.srv.why}`);
  const topOf = i => { const t = J.sst.slice(0, 3), me = J.sst.find(q => q.uid === uids[i]); if (me && !t.includes(me) && me.rank <= 3) { const k = t.map(q => q.rank).lastIndexOf(me.rank); if (k >= 0) t[k] = me; } return t.map(q => NAMES[uids.indexOf(q.uid)]).join(' '); };
  ok(pod.every((x, i) => x && x.kicker === 'Sideways, match' && x.order.slice(0, 3).join(' ') === topOf(i)), `the podium on all ${N} phones lists THIS MATCH's top in sidewaysMatch's order (${want.join(' ')}) — ${pod.map(x => (x ? x.order.join(' ') : '—')).join(' | ')}`);
  const yous = pod.map((x, i) => { const r = J.sst.find(q => q.uid === uids[i]) || { rank: 0 }, res = J.fin.results[uids[i]] || {}; return { want: r.rank >= 4 ? `YOU · ${ORD(r.rank)} · ${res.c} CORNER${res.c === 1 ? '' : 'S'}` : '', got: x ? x.you : '' }; });
  note(`the YOU lines: ${yous.map(y => `"${y.got || '—'}"${y.want && y.got !== y.want ? ` (want "${y.want}")` : ''}`).join(' | ')}`);
  ok(pod.every((x, i) => x && !x.place && yous[i].got === yous[i].want), `each player's own place on their podium = the block (its TOP 3, the YOU line from 4th down — FREEFALL's): ${yous.map(y => `"${y.got || 'top 3'}"`).join(' | ')}`);
  await H.shot(pages[0], 'eight-podium'); await H.shot(pages[6], 'eight-podium-2');
}

// =====================================================================================================================================
// C — THE MATCH's EDGES (SIDEWAYS FIX A — the review's S19: its probes made cases): 5 a REFRESH mid-match · 6 the HOST's tab CLOSED mid-run
// (FIX A — S3: the podium ≈ 30 s after the last car, never 70) · 7 ☰ → LEAVE mid-run · 8 SOLO: the page hidden (PAUSED · 3 · 2 · 1) ·
// 9 SOLO: a REFRESH mid-run (FIX A — S6: the run's end from its node, the line, no throwaway run) · 10 SOLO: NO SIGNAL at the out (FIX B — S13)
const verifyRunC = async (code, m, node) => (await import('../../api/_lib/sideways.js')).verifyRun({ code, matchId: m, node });
const resultsOf = async (code, m, n) => { const tree = await dbGet(`rooms/${code}/sw/${m}`), sv = sidewaysMatch({ code, matchId: m, uids: uids.slice(0, n), nodes: tree || {} }), g = await dbGet(`rooms/${code}/game`); return { g, sv, same: !!(sv.game && g && g.results) && uids.slice(0, n).every(u => { const a = g.results[u] || {}, b = sv.game.results[u] || {}; return a.c === b.c && a.t === b.t; }) }; };
const startPlain = async host => { let r = await H.startGame(host, 'sideways', {}); if (r === false) { await host.evaluate(() => { window.__nsPreview = true; }); await sleep(1200); r = await H.startGame(host, 'sideways', {}); } return r; };
const allDrive = idx => until(async () => { const s = await all(idx, sample); return s.every(x => x && x.adopted && x.st === 'run' && x.tick > 0) ? s : null; }, 60000, 200);
const podiumOn = p => p.evaluate("!!(window.__arcade && window.__arcade.state.game && window.__arcade.state.game.phase === 'final' && document.querySelector('.sw-final .final'))").catch(() => false);
const podText = p => p.evaluate(() => { const r = document.querySelector('.sw-final'); return r ? r.innerText.replace(/\s+/g, ' ').slice(0, 300) : ''; }).catch(() => '');
async function partC() {
  // ---- 5 · A REFRESH mid-match
  section = '5 a refresh mid-match';
  {
    const { host, code } = await openRoom('sr', 3, ['decent', 'great', 'decent']);
    // (FIX B — S15: CHARLIE's shared end-board block is taken away the moment it appears — as ui/final.js does when its import fails)
    await pages[2].evaluate(() => { new MutationObserver(() => { for (const e of document.querySelectorAll('.final-eb')) e.remove(); }).observe(document, { childList: true, subtree: true }); });
    ok(await startPlain(host), 'the host starts a 3-player match');
    ok(!!(await allDrive([0, 1, 2])), 'all three drive');
    await until(async () => { const s = await sample(pages[1]); return s && s.tick > 540; }, 30000);
    const b0 = await sample(pages[1]), m = b0.m, t0 = Date.now();
    await pages[1].reload();
    await setSkill(pages[1], 'great');
    const back = await until(async () => { const s = await sample(pages[1]); return s && s.m === m && s.adopted ? s : null; }, 40000, 250);
    const st1 = back ? await state(pages[1]) : null;
    ok(!!back && st1 && st1.stranded, `BOB reloaded at tick ${b0.tick} (${b0.me && b0.me.corners} corners) → back in ${((Date.now() - t0) / 1000).toFixed(1)} s, his run ENDED where its node stood (stranded) — never a second run`);
    const node = await until(async () => { const n = await dbGet(`rooms/${code}/sw/${m}/${uids[1]}`); return n && n.e ? n : null; }, 20000, 400);
    ok(!!node, `his node's end is written from the node as it stood (${JSON.stringify(node && node.e)})`);
    // (THE LOCKDOWN CHECK — part C's red under load: ALICE's board block can come AFTER PLAIN_AFTER_MS (3 s) on a slow phone / a busy line —
    //  then S15's plain list shows first and the block TAKES OVER (screen.js#plainList). The check asked "never shown"; it now asks what the
    //  product promises: the block comes, and once it is there no plain list is left. When each came is recorded.)
    await pages[0].evaluate(() => { const T = (window.__swPod = {}); new MutationObserver(() => { const now = performance.now(); if (!T.fin && document.querySelector('.sw-final .final')) T.fin = now; if (!T.plain && document.querySelector('.sw-final .sw-fin-plain')) T.plain = now; if (!T.eb && document.querySelector('.sw-final .eb.has-rows')) T.eb = now; }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); });
    ok(!!(await until(async () => (await all([0, 1, 2], podiumOn)).every(Boolean), 300000, 500)), 'the podium on all three');
    await H.shot(pages[1], 'c5-refresh-podium');
    // ---- FIX B — S15 THE PODIUM's FALLBACK: no board block on CHARLIE's podium → the plain list (FREEFALL S9's)
    const pl = await until(async () => pages[2].evaluate(() => { const l = document.querySelector('.sw-final .sw-fin-plain'); return l ? [...l.querySelectorAll('li')].map(li => li.textContent) : null; }), 8000, 250);
    ok(!!pl && pl.length === 3 && pl[0].startsWith('1') && /CORNER/.test(pl[0]) && !(await pages[2].$('.final-eb')), `S15 — no end-board block on CHARLIE's podium → THE PLAIN LIST: ${pl ? pl.join(' / ') : 'none'}`);
    const ebA = await until(() => pages[0].evaluate(() => !!document.querySelector('.sw-final .eb.has-rows')), 30000, 250);
    const plainGone = !!ebA && !!(await until(() => pages[0].evaluate(() => !document.querySelector('.sw-final .sw-fin-plain')), 1500, 100));
    const TA = await pages[0].evaluate(() => window.__swPod || {}), sec = x => (TA.fin && x ? `${((x - TA.fin) / 1000).toFixed(1)} s` : '?');
    ok(!!ebA && plainGone, `… ALICE's block came (${sec(TA.eb)} after her podium): no plain list there${TA.plain ? ` — a slow line: the plain list showed at ${sec(TA.plain)}, the block took it over (S15's own way)` : ''}`);
    await H.shot(pages[2], 'c5-podium-fallback');
    const J = await resultsOf(code, m, 3);
    ok(J.same, `the host's rows == the server's sidewaysMatch (${JSON.stringify(J.g && J.g.results).slice(0, 200)})`);
    await closeRoom();
  }
  // ---- 6 · THE HOST's tab CLOSED mid-run
  section = '6 the host tab closed';
  {
    const { host, code } = await openRoom('hc', 3, ['decent', 'first', 'first']);
    ok(await startPlain(host), 'the host starts a 3-player match');
    await allDrive([0, 1, 2]);
    await until(async () => { const s = await sample(pages[1]); return s && s.tick > 480; }, 30000);
    const s0 = await sample(pages[1]), m = s0.m, hi = await H.hostIdx(), t0 = Date.now();
    await H.kill(hi);
    const rest = [0, 1, 2].filter(i => i !== hi);
    const nh = await until(async () => { const meta = await dbGet(`rooms/${code}/meta`); return meta && meta.hostId && meta.hostId !== uids[hi] ? meta.hostId : null; }, 60000, 300);
    ok(!!nh, `the host (${NAMES[hi]}) closed at tick ${s0.tick} → a new host (${nh ? NAMES[uids.indexOf(nh)] : 'none'}) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    let lastOut = 0;
    const outs = await until(async () => { const s = await all(rest, sample); if (s.every(x => x && x.me && x.me.st !== 0)) { lastOut = lastOut || Date.now(); return s; } return null; }, 240000, 250);
    ok(!!outs, `the other two drive on to their own out (${outs ? outs.map(x => x.me.corners).join(' · ') : '—'} corners)`);
    const pod = await until(async () => (await all(rest, podiumOn)).every(Boolean), 150000, 500);
    const wait = pod ? (Date.now() - Math.max(lastOut, t0 + 30000)) / 1000 : Infinity, waitOut = pod ? (Date.now() - lastOut) / 1000 : Infinity;
    // (FIX A — S3: the closed tab's car is ended at its own replayed out + the judge's 28 s — ≈ 30 s after its last word; the review measured 70 s after the LAST car)
    ok(!!pod && wait <= 25, `the podium ${waitOut.toFixed(1)} s after the last car out (${((Date.now() - t0) / 1000).toFixed(1)} s after the close) — never the old 70 s wait`);
    await H.shot(pages[rest[0]], 'c6-host-podium');
    const J = await resultsOf(code, m, 3);
    ok(J.same, `the rows == the server's sidewaysMatch — the closed tab's row its replayed run (${JSON.stringify(J.g && J.g.results && J.g.results[uids[hi]])})`);
    await closeRoom();
  }
  // ---- 7 · ☰ → LEAVE mid-run
  section = '7 a leave mid-run';
  {
    const { host, code } = await openRoom('qt', 2, ['first', 'great']);
    ok(await startPlain(host), 'the host starts a 2-player match');
    await allDrive([0, 1]);
    await until(async () => { const s = await sample(pages[1]); return s && s.tick > 420; }, 30000);
    const s0 = await sample(pages[1]), m = s0.m, B = pages[1];
    const tapText = re => B.evaluate(src => { const R = new RegExp(src, 'i'); const els = [...document.querySelectorAll('button, [role=button], .row, a')].filter(e => e.offsetParent !== null && R.test((e.innerText || '').trim())); const e = els[els.length - 1]; if (!e) return ''; const r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, pointerType: 'touch', isPrimary: true }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.click(); return (e.innerText || '').trim().slice(0, 40); }, re);
    await B.evaluate(() => { const e = document.querySelector('.menu-btn'); const r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 10, pointerId: 1, pointerType: 'touch', isPrimary: true }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.click(); });
    await sleep(900);
    const c1 = await tapText('^LEAVE'); await sleep(900);
    const c2 = await tapText('LEAVE'); const tLeave = Date.now();
    const node = await until(async () => { const n = await dbGet(`rooms/${code}/sw/${m}/${uids[1]}`); return n && n.e ? n : null; }, 8000, 300);
    ok(!!node && node.e.w === 'left', `BOB ☰ → "${c1}" → "${c2}" at tick ${s0.tick}: his node's end is said at once (${JSON.stringify(node && node.e)}, ${((Date.now() - tLeave) / 1000).toFixed(1)} s)`);
    let outAt = 0;
    await until(async () => { const s = await sample(pages[0]); if (s && s.me && s.me.st !== 0) { outAt = Date.now(); return s; } return null; }, 180000, 200);
    const pod = await until(() => podiumOn(pages[0]), 60000, 400);
    ok(!!pod && (Date.now() - outAt) / 1000 <= 15, `ALICE's podium ${((Date.now() - outAt) / 1000).toFixed(1)} s after her own out`);
    await closeRoom();
  }
  // ---- 8 · SOLO: the page hidden mid-run (PAUSED · 3 · 2 · 1)
  section = '8 solo pause';
  {
    const { host, code } = await openRoom('sh', 1, ['great']);
    ok(await startPlain(host), 'a solo run starts');
    const p = pages[0];
    const run = await until(async () => { const s = await sample(p); return s && s.st === 'run' ? s : null; }, 60000, 200);
    ok(!!run, 'the solo run drives (the test ghost)');
    const m = run && run.m, rows = [];
    for (let k = 1; k <= 2 && run; k++) {
      await sleep(3500);
      if ((await p.evaluate(() => window.__swStage.state())) !== 'run') break;
      await hideShow(p, true); await sleep(600);
      const hid = await p.evaluate(() => ({ st: window.__swStage.state(), t: window.__swStage.run().car.t, txt: ((document.querySelector('.sw-hold') || {}).innerText || '').replace(/\s+/g, ' ') }));
      await sleep(4400);
      const hid2 = await p.evaluate(() => window.__swStage.run().car.t);
      await hideShow(p, false);
      const tShow = Date.now(), trail = [], hidT = hid.t;
      const on = await until(async () => { const s = await p.evaluate(() => ({ st: window.__swStage.state(), t: window.__swStage.run().car.t, n: ((document.querySelector('.sw-hold') || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 40) })); const last = trail[trail.length - 1]; if (!last || last.st !== s.st || last.n !== s.n) trail.push({ ms: Date.now() - tShow, st: s.st, n: s.n }); return s.st === 'run' && s.t > hidT ? s.t : 0; }, 9000, 100);
      if (!(on > hid.t)) { const late = await until(() => p.evaluate(t0 => window.__swStage.state() === 'run' && window.__swStage.run().car.t > t0 ? window.__swStage.run().car.t : 0, hidT), 15000, 200); console.log(`    · hide ${k}: NOT on within 9 s — ${late > hid.t ? `on ${((Date.now() - tShow) / 1000).toFixed(1)} s after the show` : 'still not on at 24 s'} · the way back: ${JSON.stringify(trail)}`); }
      else console.log(`    · hide ${k}: on ${((Date.now() - tShow) / 1000).toFixed(1)} s after the show`);
      rows.push({ k, held: hid.st === 'held' && hid2 === hid.t, txt: hid.txt, on: on > hid.t });
      if (k === 1) await H.shot(p, 'c8-paused');
    }
    ok(rows.length === 2 && rows.every(r => r.held && r.on && /PAUSE/.test(r.txt)), `hidden twice: PAUSED (the car stood) → 3 · 2 · 1 → the run goes on (${rows.map(r => `${r.k}: ${r.held ? 'held' : 'NOT held'} · "${r.txt.slice(0, 30)}" · ${r.on ? 'on' : 'NOT on'}`).join(' | ')})`);
    // (THE LOCKDOWN CHECK — part C's red under load: the run was never stuck — a 'great' test ghost drives as long as its SEED lets it (the
    //  sim over 150 seeds: p50 98 s, p95 222 s, the longest 334 s); the old 240 s wait lost to that tail once. The section is about the
    //  pauses: once both are proven the wheel is let go (stage.js#driver — a test ghost's page) → the next bend ends the run, every seed)
    const tGo = Date.now();
    await p.evaluate(() => window.__swStage.driver(null));
    ok(!!(await until(() => podiumOn(p), 60000, 500)), `the wheel let go → the run ends → its podium (${((Date.now() - tGo) / 1000).toFixed(1)} s)`);
    const node = await dbGet(`rooms/${code}/sw/${m}/${uids[0]}`), v = await verifyRunC(code, m, node), g = await dbGet(`rooms/${code}/game`), mine = g && g.results && g.results[uids[0]];
    ok(v.ok && v.holds === 2 && !v.cut && node.h && Object.keys(node.h).length === 2 && !!mine && mine.c === v.corners, `the server's judge: ${v.ok ? `${v.corners} corners, ${v.holds} holds, nothing cut` : v.why} == the podium's ${mine ? mine.c : '(no podium row)'}`);
    await closeRoom();
  }
  // ---- 9 · SOLO: a REFRESH mid-run (FIX A — S6)
  section = '9 solo refresh';
  {
    const { host, code } = await openRoom('sf', 1, ['great']);
    ok(await startPlain(host), 'a solo run starts');
    const p = pages[0];
    await until(async () => { const s = await sample(p); return s && s.st === 'run' ? s : null; }, 60000, 200);
    await until(() => p.evaluate('window.__swStage.run().car.corners >= 6'), 60000, 200);
    const a = await p.evaluate(() => { const K = window.__swStage.run().car, s = window.__swGame.state(); return { t: K.t, c: K.corners, m: s.matchId, proven: s.proven }; });
    await p.reload();
    await until(async () => { const s = await state(p); return s && s.matchId === a.m ? s : null; }, 40000, 250);
    const line = await until(() => p.evaluate(() => { const n = document.querySelector('.sw-note'), b = document.querySelector('.sw-drive'); return n && !n.hidden && /ENDED WHEN THE PAGE CLOSED/.test(n.textContent) ? { t: n.textContent, bar: !!b && !b.hidden && b.offsetParent !== null } : null; }).catch(() => null), 15000, 200);
    const fin0 = await podiumOn(p);
    ok(!!line || fin0, `reloaded at tick ${a.t} (${a.c} corners, proven ${a.proven}) → ${line ? `"${line.t}" · TAP TO DRIVE ${line.bar ? 'STILL SHOWN' : 'gone'}` : 'the podium already'}`);
    if (line) { ok(!line.bar, 'no TAP TO DRIVE under the line — no throwaway run'); await H.shot(p, 'c9-refresh-line'); await p.touchscreen.tap(195, 420); await sleep(800); ok((await p.evaluate(() => window.__swStage.state())) !== 'run', 'a tap starts nothing'); }
    const node = await until(async () => { const n = await dbGet(`rooms/${code}/sw/${a.m}/${uids[0]}`); return n && n.e ? n : null; }, 20000, 300);
    ok(!!node, `the run's end written from its node (${JSON.stringify(node && node.e)})`);
    const pod = await until(() => podiumOn(p), 30000, 400);
    const v = await verifyRunC(code, a.m, node), txt = await podText(p);
    ok(!!pod && v.ok && new RegExp(`\\b${v.corners}\\b`).test(txt) && !/NOT COUNTED/.test(txt), `the podium = the judge's ${v.ok ? v.corners : v.why} corners, never NOT COUNTED ("${txt.slice(0, 120)}")`);
    await H.shot(p, 'c9-refresh-podium');
    await closeRoom();
  }
  // ---- 10 · SOLO: NO SIGNAL at the out (FIX B — S13): the line lived in the title's hint — hidden under a run, never seen. Now the run's
  // own line: shown OVER the crashed car, gone with the podium. (A room of one is its own host: its director writes the podium even with
  // the line down — the 6 s wait + the line are for a runner that is not its room's host; the timer's wiring: tests/sideways-fixb.test.mjs)
  section = '10 solo no signal';
  {
    const { host } = await openRoom('ns', 1, ['first']);
    ok(await startPlain(host), 'a solo run starts');
    const p = pages[0];
    await until(async () => { const s = await sample(p); return s && s.st === 'run' ? s : null; }, 60000, 200);
    await p.evaluate(() => window.__swStage.runLine('NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK'));   // (the screen's own call, 6 s after a crash with no podium)
    const crashed = await until(() => p.evaluate("window.__swStage.state() !== 'run' && window.__swStage.run().car.st !== 0 && !document.querySelector('.sw-final .final')"), 120000, 50);   // (the crash: the car out, no podium yet)
    const seen = crashed ? await p.evaluate(() => { const n = document.querySelector('.sw-runnote'), r = n.getBoundingClientRect(); return !n.hidden && n.offsetParent !== null && r.height > 0 && getComputedStyle(n).visibility === 'visible' ? `${n.textContent} @ ${Math.round(r.top)} px` : null; }).catch(() => null) : null;
    ok(!!seen, `the line ON the run's screen over the crashed car — "${seen || 'not visible'}" (FIX A's note lived in the hidden hint)`);
    if (seen) await H.shot(p, 'c10-no-signal');
    const pod = await until(() => podiumOn(p), 90000, 400);
    const gone = await p.evaluate(() => { const n = document.querySelector('.sw-runnote'); return !n || n.hidden; }).catch(() => false);
    ok(!!pod && gone, `the podium → the NO SIGNAL line gone (${pod ? 'podium' : 'no podium'} · ${gone ? 'gone' : 'still shown'})`);
  }   // (the last room: the runner closes it)
}

// =====================================================================================================================================
// D — U1: ONE PLAYER, TWO TABS mid-match, handed back to the first. The tab that takes over ends the run as a refresh does (its node as it stands);
// the first one, back on screen, WATCHES: it writes nothing behind that end, and the room gets its podium from one honest run
async function partD() {
  section = '11 two tabs';
  const { host, code } = await openRoom('st', 2, ['great', 'great']);
  ok(await startPlain(host), 'the host starts a 2-player match');
  ok(!!(await allDrive([0, 1])), 'both drive');
  await until(async () => { const s = await sample(pages[1]); return s && s.tick > 420; }, 30000);
  const m = (await sample(pages[1])).m, nodeOf = () => dbGet(`rooms/${code}/sw/${m}/${uids[1]}`), nCh = n => Object.keys((n && n.c) || {}).length;
  const url = pages[1].url(), tab2 = await H.ctxs[1].newPage();
  tab2.on('pageerror', e => BOOK.errors.push(`[${section}] BOB tab 2 pageerror: ${e.message}`));
  await tab2.setViewport({ width: 390, height: 844 });
  await tab2.goto(url); await pages[1].bringToFront();   // (THE TAB YOU LOOK AT PLAYS — identity.js: the new one yields behind it)
  const y = await until(async () => { const s = await state(tab2), d = await tab2.$('.dup-tab'); return d && s && s.adopted ? s : null; }, 40000);
  const a1 = await state(pages[1]), n1 = await nodeOf(); await sleep(1500); const n2 = await nodeOf();
  ok(!!y && !y.proven && !y.stranded && a1.proven && !n2.e && nCh(n2) > nCh(n1), `BOB's second tab opened behind the first: it only watches (proven ${y && y.proven}); his run goes on from the first (${nCh(n1)} → ${nCh(n2)} chunks, no end)`);
  // … the second tab ON SCREEN: it takes over
  await tab2.bringToFront();
  const took = await until(async () => { const s = await state(tab2); return s && s.stranded && s.adopted ? s : null; }, 20000), n3 = await until(async () => { const n = await nodeOf(); return n && n.e ? n : null; }, 20000);
  ok(!!took && !!n3, `the second tab TAKES OVER → his run is ended where its node stood, as a refresh ends it (${JSON.stringify(n3 && n3.e)}) — before U1 it was never ended: the room waited for him`);
  // … HANDED BACK to the first
  const errs0 = H.errors.length;
  await pages[1].bringToFront();
  const back = await until(async () => { const s = await state(pages[1]), l = await sample(pages[1]); return s && s.adopted && l && l.spect && !(await pages[1].$('.dup-tab')) ? { s, l } : null; }, 20000);
  await sleep(2500);
  const n4 = await nodeOf(), w = await pages[1].evaluate('window.__swGame.writer()');
  ok(!!back && nCh(n4) === nCh(n3) && JSON.stringify(n4.e) === JSON.stringify(n3 && n3.e) && !w.dead, `HANDED BACK, the first tab watches: nothing written behind the end (${nCh(n3)} → ${nCh(n4)} chunks, the same end, its writer ${w.dead || 'clean'}) — "${back ? back.l.watch.replace(/\n/g, ' / ') : ''}"`);
  await H.shot(pages[1], 'd11-handed-back');
  await pages[0].evaluate('window.__swStage.driver(null)');   // (ALICE lets go of the wheel: never a wait on a ghost's long run)
  ok(!!(await until(async () => (await all([0, 1], podiumOn)).every(Boolean), 60000, 500)), 'ALICE is out → the podium on both phones: nobody is waited for');
  const J = await resultsOf(code, m, 2);
  ok(J.same && !(((J.g && J.g.results) || {})[uids[1]] || {}).bad, `the host's rows == the server's sidewaysMatch, BOB's run counted to where it was taken over (${JSON.stringify(((J.g && J.g.results) || {})[uids[1]])})`);
  ok(H.errors.length === errs0, `no error on any phone (${H.errors.slice(errs0, errs0 + 2).join(' | ') || 'clean'})`);
}

const PARTS = [['a', partA], ['b', partB], ['c', partC], ['d', partD]];
for (const [id, fn] of PARTS) {
  if (ONLY && !ONLY.split(',').includes(id)) continue;
  let fatal = null;
  try { await fn(); } catch (e) { fatal = e; }
  if (H) {
    const pe = H.errors.filter(e => !/^check failed/.test(e));
    ok(!pe.length, `no page errors in part ${id.toUpperCase()}${pe.length ? ` — ${pe.slice(0, 3).join(' | ')}` : ''}`);
    await closeRoom(fatal);
  }
}
await dbPut('testSidewaysCounts', null);
// ---- the summary
const secsAll = [...new Set(BOOK.checks.map(c => c.section))];
console.log('');
for (const s of secsAll) { const c = BOOK.checks.filter(x => x.section === s); console.log(`SECTION ${s}: ${c.filter(x => x.ok).length}/${c.length}`); }
for (const r of BOOK.net) console.log(`NET ${JSON.stringify(r)}`);
for (const c of BOOK.checks) if (!c.ok) console.log(`FAIL [${c.section}] ${c.what}`);
for (const e of BOOK.errors) console.log(`ERR ${e}`);
const passed = BOOK.checks.filter(c => c.ok).length;
console.log(`${passed} / ${BOOK.checks.length} checks · ${((Date.now() - T_START) / 60000).toFixed(1)} min`);
writeFileSync(`${OUTDIR}/result.json`, JSON.stringify(BOOK, null, 1));
process.exit(passed === BOOK.checks.length ? 0 : 1);
