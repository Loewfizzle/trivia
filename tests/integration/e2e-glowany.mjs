// GLOW WORDS ANY TIME end to end (docs/glow.md "ANY TIME"), on the emulators + scripts/serve.mjs --emu, never the live site. Every phone is a real page with the real screen; its words are
// real paths on the board it shows, swiped through the screen's own judge.
//   node tests/integration/e2e-glowany.mjs "<chromium>" [outDir] [--only=solo,quiet,match,line,slow,eight]     FAST=1 = --only=solo · E2E_BASE · E2E_DB (127.0.0.1:9000)
//   solo   the pop-up → PLAY → a reload in the run → TIME → the end screen → XP + the best; PLAY AGAIN; the daily untouched
//   quiet  the signal gone for the end of a run: the words stay, the run counts when it is back; a run left in the middle by the page's own way out
//   match  three phones, three rounds: the same board at the same moment, own points only, the standings, a refresh in a round + in the standings, a late joiner watches, the podium, a player's words, the pay, REMATCH with him
//   line   four phones: one phone's line is dead over the end of a round (late words), a player leaves, the host's phone dies in a round; the match goes to its end and pays
//   slow   three phones, one six times slower on a slow line: its round is as long as the others', its words count
//   eight  eight players with 12-letter names: nothing cut off, nothing scrolls but the list (the pictures)
process.env.GPU = process.env.GPU || '1';
import { solve } from '../../api/_lib/glow.js';
import { ptsFor } from '../../js/games/glow/rules.js';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { RUN_MS } from '../../js/games/glow/rules.js';
const { createHarness, NAMES, VIEW } = await import('./kit/harness.mjs');

const A = process.argv.slice(2), ONLY = process.env.FAST === '1' ? 'solo' : (A.find(a => a.startsWith('--only=')) || '').slice(7), WHICH = ONLY ? ONLY.split(',') : null, OUT = A[1] && !A[1].startsWith('--') ? A[1] : './shots-glowany', BASE = process.env.E2E_BASE || 'http://localhost:5173'; guardUrl(BASE, 'e2e-glowany.mjs');
const DB = `http://${process.env.E2E_DB || '127.0.0.1:9000'}`, NS = 'ns=demo-arcade-default-rtdb', dbGet = p => fetch(`${DB}/${p}.json?${NS}`, { headers: { Authorization: 'Bearer owner' } }).then(r => r.json()), dbPatch = (p, v) => fetch(`${DB}/${p}.json?${NS}`, { method: 'PATCH', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) });
const CHECKS = { solo: 19, quiet: 7, match: 26, line: 12, slow: 6, eight: 9 }; let made = 0; planned('e2e-glowany', (WHICH || Object.keys(CHECKS)).reduce((a, k) => a + CHECKS[k], 0), () => made);
const sleep = ms => new Promise(r => setTimeout(r, ms)), pts = ws => ws.reduce((s, w) => s + ptsFor(w.length), 0);
let H = null, bad = 0;
async function harness(sub, o = {}) { H = await createHarness({ name: `glowany-${sub}`, slot: `gw${sub[0]}${Date.now() % 10000}x`, hook: '__glowAny', out: `${OUT}/${sub}`, ...o }); }
async function close(fatal) { if (fatal) { H.errors.push(`FATAL: ${fatal.message}`); H.log('FATAL', fatal.stack || fatal.message); } made += H.checks.length; H.log(`checks ${H.checks.filter(c => c.ok).length}/${H.checks.length} passed · errors:`, H.errors.length ? `\n  ${H.errors.join('\n  ')}` : 'none'); bad += H.errors.length; await H.browser.close(); }
const until = async (f, ms, what) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await f(); if (v) return v; } catch { /* busy */ } await sleep(100); } throw new Error(`${what} (never within ${ms / 1000} s)`); };
const on = (p, js, ms, what = js) => until(() => p.evaluate(js), ms, what), T = p => p.evaluate(() => (window.__glowAny ? { s: window.__glowAny.T.state(), grid: window.__glowAny.T.test.grid(), go: window.__glowAny.T.test.go(), found: window.__glowAny.T.found() } : null));
const game = () => dbGet(`rooms/${H.code}/game`), text = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
/** swipe words on phone p: the k-th to the (k + n)-th of the board it shows, `gap` ms apart → what counted */
async function swipe(p, n, { from = 0, gap = 1500, pick = null } = {}) { const { grid } = await T(p), W = [...solve(grid)].filter(([w]) => w.length >= 4), list = (pick ? pick(W) : W).slice(from, from + n), got = []; for (const [w, path] of list) { const r = await p.evaluate(x => window.__glowAny.T.test.trace(x), path); if (r && r.v === 'good') got.push(w); await sleep(gap); } return got; }
const live = (p, ms = 40000) => on(p, "!!window.__glowAny && window.__glowAny.T.state() === 'live'", ms, 'the round is on');
/** nothing wider than the phone, nothing over an edge but what scrolls on purpose */
const fits = (p, sel) => p.evaluate(s => { const W = innerWidth, H2 = innerHeight, out = []; for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.left < -0.5 || r.right > W + 0.5 || r.top < -0.5 || r.bottom > H2 + 0.5) out.push(`${e.className} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && !e.matches('.ga-pods')) out.push(`${e.className} cut ${e.scrollWidth}/${e.clientWidth}`); } return out; }, sel);
/** THE WORDS OF THE DAILY that have no place here */
const daily = t => (/TODAY|DECEMBER|JANUARY|ONE RUN|ADMITTED|DAILY|SHARE/.exec(String(t).replace(/\d OF 4 TODAY/g, '')) || [])[0];

async function city(slot, name = 'SOLO') {
  const ctx = await H.browser.createBrowserContext(), p = await noticeSeen(await ctx.newPage()); p.on('pageerror', e => { H.errors.push(`pageerror: ${e.message}`); H.log('PAGEERROR', e.stack); }); await p.setViewport({ ...VIEW, deviceScaleFactor: 2 });
  await p.evaluateOnNewDocument((s, n) => { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: n, color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true, sfxOff: true })); }, slot, name);
  await p.goto(`${BASE}/?emu&slot=${slot}&city=2`, { waitUntil: 'domcontentloaded' }); await on(p, '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && window.__arcade.state.ready && !!window.__arcade.state.uid', 60000, 'the city'); await sleep(1200); return p;
}
const popup = async p => { await on(p, "!!globalThis.__nsGameCard && !window.__arcade.state.code && (document.querySelector('.nd-card') || globalThis.__nsGameCard('glowany'), !!document.querySelector('.nd-card[data-game=\"glowany\"] [data-act=\"solo\"]'))", 30000, 'the pop-up'); await sleep(800); return text(p, '.nd-card'); };
const play = async p => { await p.evaluate("document.querySelector('.nd-card [data-act=\"solo\"]').click()"); await on(p, '!!window.__glowAny', 30000, 'the game'); };
const okRules = async p => { if (await p.evaluate("!!document.querySelector('.gl-ok')")) await p.evaluate("document.querySelector('.gl-ok').click()"); };
const theEnd = p => on(p, "!!document.querySelector('.ga-end.is-shown')", RUN_MS + 25000, 'the end screen');

async function solo() {
  await harness('solo'); let fatal = null; try {
    const p = await city(`gs${Date.now() % 100000}`), pop = await popup(p); await H.shot(p, '1-popup'); H.ok(/letters that touch/.test(pop) && !daily(pop) && !/BEST/.test(pop), `the pop-up: ${pop}`); H.ok(!(await fits(p, '.nd-card')).length, 'the pop-up stands inside the phone');
    await play(p); await on(p, "!!document.querySelector('.gl-ok')", 15000, 'the rules, the first time'); await sleep(500); await H.shot(p, '2-rules'); H.ok(!daily(await text(p, '.gl-rules')), 'the rules say nothing of a day'); await okRules(p); await on(p, "window.__glowAny.T.state() === 'count'", 15000, 'the 3 · 2 · 1'); const c = await T(p); H.ok(c.go - Date.now() > 1500, 'the board comes before its GO'); await sleep(900); await H.shot(p, '3-count');
    await live(p); const a = await swipe(p, 4), z = await p.evaluate(g => { const T_ = window.__glowAny.T; return [T_.test.trace([0, 1]), T_.test.trace([0, 5, 10])].map(r => r && r.v); }, c.grid); H.ok(a.length === 4 && z[0] === 'short', `four words at once by the fingerprints (${a.join(' ')}; two letters: ${z[0]})`);
    await p.reload({ waitUntil: 'domcontentloaded' }); await live(p); const r = await T(p); H.ok(r.go === c.go && r.grid === c.grid && r.found.length >= 4, 'a reload: the same run, the same clock, the words still there'); const b = await swipe(p, 3, { from: 6 }); await H.shot(p, '4-play');
    await on(p, 'window.__glowAny.P.test.ended()', RUN_MS + 10000, 'TIME'); await H.shot(p, '5-time'); await theEnd(p); const want = await T(p); await on(p, "/XP/.test((document.querySelector('.ga-xp') || {}).textContent)", 30000, 'the XP line'); await sleep(500); await H.shot(p, '6-end');
    const D = await p.evaluate(() => ({ p: document.querySelector('.ga-end').dataset.points, n: document.querySelector('.ga-end').dataset.words, t: document.querySelector('.ga-end').innerText.replace(/\s+/g, ' '), b: [...document.querySelectorAll('.ga-end button')].map(x => x.innerText.trim()) })); H.ok(Number(D.n) === want.found.length && Number(D.p) === pts(want.found) && [...a, ...b].every(w => D.t.includes(w)), `the end: ${D.p} points, ${D.n} words`);
    H.ok(D.b.join('|') === 'PLAY AGAIN|BACK TO THE CITY', `two buttons: ${D.b.join(' · ')}`); H.ok(/\+15 XP/.test(D.t) && !daily(D.t), `the XP line (${(await text(p, '.ga-xp'))})`); const miss = await text(p, '.ga-miss'); H.ok(!miss || miss.replace('YOU MISSED', '').split('·').length <= 3, `at most three missed: ${miss}`); H.ok(!(await fits(p, '.ga-end, .ga-end button, .ga-miss')).length, 'nothing of it is cut off');
    const uid = await p.evaluate(() => window.__arcade.state.uid), pid = await dbGet(`uids/${uid}`), s = await dbGet(`pstats/${pid}`); H.ok(s.g.glowany.p === 1 && s.xp >= 15 && s.gwa && s.gwa.p === Number(D.p) && s.gwa.n === Number(D.n), `the server: one play, ${s.xp} XP, the best ${JSON.stringify(s.gwa)}`); H.ok(!(await dbGet(`dly/${pid}`)) && !JSON.stringify(s.day || {}).includes('"glow"'), 'no daily was begun or used up');
    await p.evaluate("document.querySelector('.ga-again').click()"); await on(p, "!!window.__glowAny && ['count','live'].includes(window.__glowAny.T.state()) && !document.querySelector('.ga-end')", 20000, 'PLAY AGAIN'); const n = await T(p); H.ok(n.grid !== c.grid && !(await p.evaluate("!!document.querySelector('.gl-ok')")), 'PLAY AGAIN: another board, no rules a second time');
    await live(p); const two = await swipe(p, 2); await theEnd(p); await sleep(1500); await H.shot(p, '7-short'); H.ok(/TOO SHORT TO COUNT/.test(await text(p, '.ga-end')), `${two.length} words: too short to count`); await p.evaluate("document.querySelector('.ga-back').click()"); await on(p, "!window.__glowAny && !window.__arcade.state.code", 20000, 'back in the city'); H.ok(true, 'BACK TO THE CITY');
    const line = await popup(p); await H.shot(p, '8-popup-best'); H.ok(new RegExp(`BEST.*${D.p}`).test(line), `the pop-up says the best: ${line}`); const s2 = await dbGet(`pstats/${pid}`); H.ok(s2.g.glowany.p === 1 && s2.gwa.p === s.gwa.p && s2.xp === s.xp, 'the short run was no play');
    H.ok(!H.errors.some(e => !e.startsWith('check failed')), 'no error on the page');
  } catch (e) { fatal = e; } await close(fatal);
}
async function quiet() {
  await harness('quiet'); let fatal = null; try {
    const p = await city(`gq${Date.now() % 100000}`), uid = await p.evaluate(() => window.__arcade.state.uid); await popup(p); await play(p); await sleep(600); await okRules(p); await live(p); const a = await swipe(p, 5); const go = (await T(p)).go; await until(async () => Date.now() - go > RUN_MS - 8000, RUN_MS, 'near the end');
    await p.setOfflineMode(true); await theEnd(p); const t = await text(p, '.ga-end'); H.ok(a.every(w => t.includes(w)), 'no signal: the words and the points are there all the same'); await on(p, "/NO SIGNAL/.test(document.querySelector('.ga-xp').textContent)", 20000, 'it says so'); await H.shot(p, '1-quiet'); H.ok(true, `it says: ${await text(p, '.ga-xp')}`); await sleep(6000); await p.setOfflineMode(false);
    await on(p, "/XP/.test(document.querySelector('.ga-xp').textContent)", 90000, 'the run counts when the signal is back'); await H.shot(p, '2-back'); const pid = await until(() => dbGet(`uids/${uid}`), 10000, 'his profile'), s = await dbGet(`pstats/${pid}`); H.ok(s.g.glowany.p === 1 && s.xp >= 15, `counted once: ${s.xp} XP`);
    await p.evaluate("document.querySelector('.ga-again').click()"); await on(p, "!!window.__glowAny && !document.querySelector('.ga-end') && window.__glowAny.T.state() !== 'over'", 25000, 'PLAY AGAIN'); await live(p); await swipe(p, 3); await p.evaluate("document.querySelector('#menu-btn, .menu-btn, [aria-label=\"Menu\"]').click()"); await sleep(700); await H.shot(p, '3-menu'); const m = await p.evaluate(() => document.body.innerText); H.ok(/LEAVE|QUIT|CITY/i.test(m), 'the ☰ has a way out');
    await p.reload({ waitUntil: 'domcontentloaded' }); await live(p); H.ok((await T(p)).found.length >= 3, 'the run is still on'); await theEnd(p); await on(p, "/XP/.test(document.querySelector('.ga-xp').textContent)", 30000, 'it counts'); const s2 = await dbGet(`pstats/${pid}`); H.ok(s2.g.glowany.p === 2 && s2.xp >= s.xp + 15, 'the second run too'); H.ok(!H.errors.some(e => !e.startsWith('check failed')), 'no error on the page');
  } catch (e) { fatal = e; } await close(fatal);
}

/** the match as the pages show it: `do(r)` runs while round r is on; → the final game */
async function begin(host, id = 'glowany') { await H.startGame(host, id, {}); return until(async () => { const g = await game(); return g && g.id === id && g; }, 20000, 'the match'); }
const inRound = (p, r, m) => on(p, `!!window.__glowAny && window.__arcade.state.game.matchId === '${m}' && window.__glowAny.P.test.opened && window.__glowAny.P.test.opened() === ${r} && window.__glowAny.T.state() === 'live'`, 60000, `round ${r + 1}`);
const standings = (p, r) => on(p, `(document.querySelector('.ga-stand') || {}).dataset && document.querySelector('.ga-stand').dataset.told === '1' && /ROUND ${r + 1} OF 3/.test(document.querySelector('.ga-st-h').textContent)`, RUN_MS + 30000, `the standings after round ${r + 1}`);
const rowsOf = p => p.evaluate(() => [...document.querySelectorAll('.ga-st')].map(e => ({ uid: e.dataset.uid, y: e.getBoundingClientRect().top, t: e.innerText.replace(/\s+/g, ' ').trim() })).sort((a, b) => a.y - b.y));
const paid = async (m, us) => { const rec = await until(async () => { const r = await dbGet(`results/${H.code}_${m}`); return r && r.st === 'done' && r; }, 40000, 'the server counts it'); const pid = await Promise.all(us.map(u => dbGet(`uids/${u}`))); return { rec, pid, st: await Promise.all(pid.map(x => dbGet(`pstats/${x}`))) }; };

async function match() {
  await harness('match', { sizes: [[390, 844]] }); let fatal = null; try {
    const host = await H.joinAll(3), P = H.pages, g0 = await begin(host), m = g0.matchId, said = [{}, {}, {}]; H.ok(g0.rounds === 3 && g0.mode === 'match', 'three rounds');
    await on(P[1], "!!window.__glowAny && window.__glowAny.T.state() === 'count'", 30000, 'the 3 · 2 · 1'); await sleep(700); await H.shot(P[1], '1-count'); H.ok(!(await P[1].evaluate("!!document.querySelector('.gl-rules')")), 'no rules card in a match');
    for (const p of P) await inRound(p, 0, m); const B0 = await Promise.all(P.map(T)); H.ok(new Set(B0.map(b => `${b.grid}${b.go}`)).size === 1, 'the same board, the same GO on every phone');
    const W = await Promise.all([swipe(P[0], 6), swipe(P[1], 6), swipe(P[2], 3)]); H.ok(W[0].join() === W[1].join(), 'two players find the same words'); const seen = await P[2].evaluate(() => document.querySelector('.ga-host').innerText); H.ok(!/ALICE|BOB/.test(seen), 'in a round nobody\'s name or points are shown'); await H.shot(P[0], '2-round');
    const room1 = JSON.stringify(await dbGet(`rooms/${H.code}`)); H.ok(Object.keys((await dbGet(`rooms/${H.code}/gwb/${m}`))).sort().join() === '0,p', 'the room holds this board only'); H.ok(!/"(seed|secret)"/.test(room1), 'and no seed');
    await P[2].reload({ waitUntil: 'domcontentloaded' }); await inRound(P[2], 0, m); const back = await T(P[2]); H.ok(back.go === B0[0].go && back.found.length === 3, 'a refresh in a round: the same board, his words, the clock running');
    await Promise.all(P.map(p => standings(p, 0))); await sleep(1300); const R0 = await rowsOf(P[0]), g1 = await game(); await H.shotAll(P[0], '3-stand', [[390, 844]]); H.ok(R0.length === 3 && R0[2].uid === H.uids[2] && new RegExp(`\\+${pts(W[2])}`).test(R0[2].t), `the standings: ${R0.map(r => r.t).join(' / ')}`);
    H.ok(g1.res[0][H.uids[0]].p === pts(W[0]) && g1.res[0][H.uids[1]].p === pts(W[0]), 'both score the same words'); const bw = await text(P[1], '.ga-bw'); H.ok(/BEST WORD/.test(bw) && /ALICE \+1|BOB \+1/.test(bw), `the best word, shared: ${bw}`);
    await P[1].reload({ waitUntil: 'domcontentloaded' }); await standings(P[1], 0); const R1 = await rowsOf(P[1]); H.ok(R1.map(r => r.uid).join() === R0.map(r => r.uid).join(), 'a refresh in the standings: the same rows'); 
    await inRound(P[0], 1, m); const j = H.join(3); await inRound(P[1], 1, m); const s2 = await Promise.all([swipe(P[0], 3), swipe(P[1], 8, { gap: 1200 }), swipe(P[2], 5)]); await j; const up = (await dbGet(`rooms/${H.code}/gwb/${m}/1/go`)) - 3000 - (await game()).phaseStartAt;
    await on(P[3], "!!window.__glowAny && window.__glowAny.T.state() === 'live'", 30000, 'the late joiner sees the match'); await sleep(400); await H.shot(P[3], '4-watch'); const l = await T(P[3]); H.ok(!l.found.length && !(await P[3].evaluate(() => window.__glowAny.T.test.trace([0, 1, 2]))), 'the late joiner watches: his swipe is nothing');
    await Promise.all(P.map(p => standings(p, 1))); const g2 = await game(); await inRound(P[0], 2, m); const go2 = await dbGet(`rooms/${H.code}/gwb/${m}/2/go`); H.ok(go2 - 3000 - g2.phaseStartAt > 9000 && go2 - 3000 - g2.phaseStartAt < 12500, `the standings are up ${((go2 - 3000 - g2.phaseStartAt) / 1000).toFixed(1)} s before the next 3 · 2 · 1`);
    const s3 = await Promise.all([swipe(P[0], 4), swipe(P[1], 2), swipe(P[2], 9, { gap: 1000 })]); await until(async () => (await game()).phase === 'final', RUN_MS + 20000, 'the end'); const f = await game(), total = i => pts([...[W, s2, s3][0][i], ...s2[i], ...s3[i]]); H.ok([0, 1, 2].every(i => f.results[H.uids[i]].p === total(i)), `the three rounds added up: ${[0, 1, 2].map(total).join(' · ')}`); H.ok(!f.results[H.uids[3]], 'the one who watched has no points');
    await sleep(1200); await H.shot(P[0], '5-podium-early'); await on(P[0], "!!document.querySelector('.crowned')", 15000, 'the winner stands'); await sleep(900); await H.shot(P[0], '6-podium'); const pod = await P[0].evaluate(() => [...document.querySelectorAll('.ga-pod')].map(e => ({ uid: e.dataset.uid, at: parseFloat(getComputedStyle(e).getPropertyValue('--at')) }))); H.ok(pod.length === 3 && pod[0].at > pod[1].at && pod[1].at > pod[2].at, 'told from the last place to the first');
    await P[0].evaluate(() => document.querySelectorAll('.ga-pod')[1].click()); await on(P[0], "!!document.querySelector('.ga-words')", 8000, 'his words'); await sleep(500); await H.shot(P[0], '7-words'); H.ok(/ROUND 1/.test(await text(P[0], '.ga-words')), 'a tap on a player shows the words he found'); await P[0].keyboard.press('Escape'); await sleep(500);
    const X = await paid(m, H.uids.slice(0, 3)); H.ok(X.st.every(s => s && s.xp > 0 && s.g.glowany.p === 1 && s.st.n === 1), `all three are paid: ${X.st.map(s => s && s.xp).join(' · ')} XP`); H.ok(!X.rec.o[await dbGet(`uids/${H.uids[3]}`)], 'the one who watched is not'); await sleep(1500); await H.shot(P[1], '8-podium-paid'); H.ok(/XP/.test(await P[1].evaluate(() => document.querySelector('.ga-final').innerText)), 'his XP on the end screen'); H.ok((await dbGet(`rooms/${H.code}/night/${m}`)).g === 'glowany', 'the game night keeps it');
    await H.rematch(host).catch(() => {}); const g3 = await until(async () => { const g = await game(); return g && g.matchId !== m && g.phase === 'play' && g; }, 25000, 'REMATCH'); H.ok(Object.keys(g3.participants).length === 4, 'REMATCH: the late joiner plays too'); await inRound(P[3], 0, g3.matchId); await inRound(P[0], 0, g3.matchId); H.ok((await T(P[3])).grid !== B0[0].grid && !(await P[0].evaluate("!!document.querySelector('.ga-final')")), 'a new board, the end screen gone'); H.ok((await swipe(P[3], 2)).length === 2, 'and he finds words');
    H.ok(!H.errors.some(e => !e.startsWith('check failed')), 'no error on any phone');
  } catch (e) { fatal = e; for (const [i, p] of H.pages.entries()) await H.shot(p, `fatal-${i}`).catch(() => {}); } await close(fatal);
}

/** in the page: a line that can be cut (e2e-borderline-match.mjs's): while it is, what is sent is lost, what comes in too, and nobody is told; a new connection hangs until a second after the line is back */
function wire() {
  const Real = window.WebSocket, W = window.__wire = { cut: false, n: 0, live: new Set(), wait: [] };
  class Line extends EventTarget {
    constructor(...a) { super(); this.a = a; this.readyState = 0; this.binaryType = 'blob'; this.url = String(a[0]); if (W.cut) W.wait.push(this); else this.open(); }
    open() { if (this.shut) return; const r = this.r = new Real(...this.a); W.live.add(this); W.n++; const on_ = (k, f) => r.addEventListener(k, e => { if (this.dead || this.shut) return; f(e); }); const say = (k, e) => { const h = this[`on${k}`]; if (h) h.call(this, e); }; on_('open', e => { this.readyState = 1; say('open', e); }); on_('message', e => say('message', e)); on_('close', e => { this.readyState = 3; W.live.delete(this); say('close', e); }); on_('error', e => say('error', e)); }
    send(d) { if (this.dead) return; if (this.r) this.r.send(d); }
    close(...a) { this.shut = true; this.readyState = 3; W.live.delete(this); if (this.r) try { this.r.close(...a); } catch { /* gone */ } }
    get bufferedAmount() { return 0; } get protocol() { return ''; } get extensions() { return ''; }
  }
  for (const [k, v] of [['CONNECTING', 0], ['OPEN', 1], ['CLOSING', 2], ['CLOSED', 3]]) { Line[k] = v; Line.prototype[k] = v; } window.WebSocket = Line;
  const F = window.fetch; window.fetch = (...a) => (W.cut && W.all ? new Promise((_, no) => setTimeout(() => no(new TypeError('no line')), 1500)) : F(...a));
  window.__cut = all => { W.cut = true; W.all = all; window.__poll(false); for (const l of [...W.live]) { l.dead = true; W.live.delete(l); setTimeout(() => { try { l.r.close(); } catch { /* gone */ } }, 2000); } };
  window.__mend = () => { W.cut = false; window.__poll(true); setTimeout(() => { for (const l of W.wait.splice(0)) l.open(); }, 1000); };
}
const wired = async p => { const n = await p.createCDPSession(); await n.send('Network.enable'); await p.exposeFunction('__poll', o => n.send('Network.setBlockedURLs', { urls: o ? [] : ['*.lp?*'] }).catch(() => {})); await p.evaluateOnNewDocument(wire); };

async function line() {
  await harness('line', { sizes: [[390, 844]], beforeLoad: wired }); let fatal = null; try {
    const host = await H.joinAll(4), P = H.pages, g0 = await begin(host), m = g0.matchId; for (const p of P) await inRound(p, 0, m);
    // round 1: BOB's whole signal is gone over the end of the round, until the standings are up
    const W = await Promise.all(P.map((p, i) => swipe(p, 4, { from: i }))); { const end = (await T(P[0])).go + RUN_MS; await until(async () => Date.now() >= end - 1000, RUN_MS, 'the last second'); } await P[1].evaluate(() => window.__cut(true)); await standings(P[0], 0); const g1 = await game(); H.ok(g1.res[0][H.uids[1]].n === 0 && g1.res[0][H.uids[0]].p === pts(W[0]), 'a dead line over the end of a round: the standings do not wait longer than their 4 s');
    const wait = g1.phaseStartAt - (await dbGet(`rooms/${H.code}/gwb/${m}/0/go`)) - RUN_MS; H.ok(wait >= 3900 && wait < 7000, `they come ${(wait / 1000).toFixed(1)} s after the end`); H.ok((await T(P[1])).s === 'over', 'his own phone says TIME'); await sleep(2500); await P[1].evaluate(() => window.__mend());
    const x = await until(async () => { const r = await dbGet(`rooms/${H.code}/gw/${m}/${H.uids[1]}/r/0`); return r && r; }, 20000, 'his words arrive late'); H.ok(x.lt === 1 && x.n === 4, 'the words that came late are kept, and count in no standings'); await inRound(P[1], 1, m); H.ok((await T(P[1])).go === (await T(P[0])).go, 'he is in round 2 with the others');
    // round 2: DANA leaves, seat and all; the host's phone dies
    await Promise.all(P.map((p, i) => swipe(p, 4, { from: i }))); await P[3].evaluate(() => import('/js/room.js').then(r => r.leaveRoom())); await until(async () => !(await dbGet(`rooms/${H.code}/players/${H.uids[3]}`)), 10000, 'DANA is gone'); await H.kill(0);
    await standings(P[1], 1); const g2 = await game(); await H.shot(P[1], '1-stand-left'); const boss = await dbGet(`rooms/${H.code}/meta/hostId`); H.ok([H.uids[1], H.uids[2]].includes(boss), 'another phone is host now'); H.ok(g2.res[1][H.uids[1]].n === 4 && g2.res[1][H.uids[2]].n === 4, 'round 2 is told'); H.ok(g2.res[0][H.uids[1]].n === 0, 'and round 1 stands as it was shown');
    // round 3 to the end, two phones
    await Promise.all([1, 2].map(i => inRound(P[i], 2, m))); H.ok((await T(P[1])).grid === (await T(P[2])).grid, 'round 3: the same board on both'); await Promise.all([swipe(P[1], 6), swipe(P[2], 3)]); await until(async () => (await game()).phase === 'final', RUN_MS + 25000, 'the end'); const f = await game(); H.ok(f.results[H.uids[1]].n === 10 && f.results[H.uids[2]].n === 11, 'the match goes to its end'); await on(P[1], "!!document.querySelector('.crowned')", 15000, 'the podium'); await sleep(900); await H.shot(P[1], '2-podium-left');
    const X = await paid(m, H.uids); H.ok(X.st[1].xp > 0 && X.st[2].xp > 0, `who stayed is paid: ${X.st.map(s => s && s.xp).join(' · ')}`); H.ok(!H.errors.some(e => !e.startsWith('check failed')), 'no error on any phone');
  } catch (e) { fatal = e; for (const [i, p] of H.pages.entries()) if (!H.dead.has(i)) await H.shot(p, `fatal-${i}`).catch(() => {}); } await close(fatal);
}
async function slow() {
  await harness('slow', { sizes: [[390, 844]] }); let fatal = null; try {
    const host = await H.joinAll(3), P = H.pages, c = await P[2].createCDPSession(); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 700, downloadThroughput: 60_000, uploadThroughput: 30_000 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    const g0 = await begin(host), m = g0.matchId; await inRound(P[0], 0, m); await inRound(P[2], 0, m); const late = (await P[2].evaluate(() => import('/js/firebase.js').then(f => f.serverNow()))) - (await T(P[2])).go; H.ok(late < 10_000, `the slow phone is in the round ${(late / 1000).toFixed(1)} s after its GO`); H.ok((await T(P[0])).grid === (await T(P[2])).grid, 'the same board');
    const W = await Promise.all([swipe(P[0], 4), swipe(P[1], 3), swipe(P[2], 5)]); await standings(P[0], 0); const g1 = await game(); H.ok(g1.res[0][H.uids[2]].n === W[2].length && W[2].length === 5, 'its words are in the standings'); await standings(P[2], 0); H.ok(true, 'it shows them too');
    await inRound(P[2], 1, m); H.ok((await T(P[2])).go === (await T(P[0])).go, 'round 2 at the same moment'); H.ok(!H.errors.some(e => !e.startsWith('check failed')), 'no error on any phone');
  } catch (e) { fatal = e; for (const [i, p] of H.pages.entries()) await H.shot(p, `fatal-${i}`).catch(() => {}); } await close(fatal);
}
const LONG = ['MAXIMILIANOS', 'WILHELMMMMMM', 'CONSTANTINAA', 'BARTHOLOMEWW', 'EVE', 'WOLFGANGMMMM', 'GRACEHOPPERR', 'HAL'];
async function eight() {
  const sizes = [[375, 667], [390, 844], [402, 874], [430, 932]]; await harness('eight', { sizes }); let fatal = null; try {
    const host = await H.joinAll(8), P = H.pages; for (let i = 0; i < 8; i++) await dbPatch(`rooms/${H.code}/players/${H.uids[i]}`, { name: LONG[i] }); await sleep(600); const g0 = await begin(host), m = g0.matchId; for (let r = 0; r < 3; r++) { for (const p of P) await inRound(p, r, m); await Promise.all(P.map((p, i) => swipe(p, 1 + ((i * 3 + r * 5) % 8), { from: i, gap: 700 }))); if (r === 0) await H.shotAll(P[1], '1-round');
      if (r < 2) { await Promise.all(P.map(p => standings(p, r))); const R = await rowsOf(P[1]); H.ok(R.length === 8 && LONG.every(n => R.some(x => x.t.includes(n))), 'eight rows, the full names'); await sleep(1300); if (r === 0) { for (const [w, h] of sizes) { await P[1].setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(300); const f = await fits(P[1], '.ga-stand, .ga-st, .ga-st *, .ga-bw'); if (f.length) H.log(`${w}×${h}`, f.slice(0, 6).join(' | ')); await H.shot(P[1], `2-stand-${w}x${h}`); H.ok(!f.length, `the standings fit ${w} × ${h}`); } await P[1].setViewport(VIEW); } } }
    await until(async () => (await game()).phase === 'final', RUN_MS + 25000, 'the end'); await on(P[2], "!!document.querySelector('.crowned')", 15000, 'the winner'); await sleep(1200); await H.shotAll(P[2], '3-podium'); const f = await P[2].evaluate(() => { const L = document.querySelector('.ga-pods'), B = document.querySelector('.final-bar').getBoundingClientRect(); return { rows: L.children.length, h: Math.min(...[...L.children].map(e => e.getBoundingClientRect().height)), page: document.scrollingElement.scrollHeight - innerHeight, bar: innerHeight - B.bottom, over: L.getBoundingClientRect().bottom - B.top }; }); H.ok(f.rows === 8 && f.h >= 44 && f.page <= 0 && f.bar >= 0 && f.over <= 1, `the podium: eight rows of ${Math.round(f.h)} px, only the list scrolls (${JSON.stringify(f)})`);
    const X = await paid(m, H.uids); H.log('XP', X.st.map(s => s && s.xp).join(' · ')); H.ok(!H.errors.some(e => !e.startsWith('check failed')), 'no error on any phone'); H.ok(X.st.filter(s => s && s.xp > 0).length === 8, 'all eight are paid');
  } catch (e) { fatal = e; for (const [i, p] of H.pages.entries()) if (i < 3) await H.shot(p, `fatal-${i}`).catch(() => {}); } await close(fatal);
}
const PARTS = { solo, quiet, match, line, slow, eight }; for (const [k, f] of Object.entries(PARTS)) if (!WHICH || WHICH.includes(k)) await f();
console.log(bad ? `FAILED: ${bad}` : 'ALL GREEN'); process.exit(bad ? 1 : 0);
