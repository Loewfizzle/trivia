// OC10 — THE SERVER GRADES OVERCLOCK SOLO, end to end on the emulators (docs/overclock.md "OC10"; the pass: docs/games/passes/oc10.md).
// Real SOLO runs through the real console (PLAY NOW → the walk → the GO → the challenges → the podium → /api/report), three phones at once:
//   ALICE — THREE honest runs (QUICK from the card's PLAY NOW · STANDARD · QUICK): each a COUNTED PLAY (`sv`), the end screen = THE SERVER's
//           score, the record marked `sv`; after the 3rd she is LISTED — on THE BOARD (BEST QUICK RUN = the server's best QUICK total)
//   BEN   — a forged run (a modified phone): its game.results forged to 9,999 + its SIGNAL LOCK taps forged to 60 ms: the server's grade only
//           (the forged total ignored, the too-fast taps refused) — the end screen + the board's value are the server's
//   CARA  — a phone that died before one leaf left (?emu + __ocNoLeaf): the report waits ("still settling"), then NOTHING is paid
// Each challenge is answered through ITS OWN screen api (view.js — window.__oc.drive; how each screen calls it = the unit sims, tests/fixtures/
// oc-solo.mjs) — a run's writes, its GO + its leaves + its report, exactly as a phone makes them. A 2–4 phone ROOM match: e2e-oc-new N=4.
//   node e2e-oc-solo.mjs [--base http://localhost:5173] [--browser chromium|webkit] [--only alice,ben,cara]   (serve.mjs --emu + the emulators)
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { guardUrl } from './kit/live-guard.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';   // (a new week's notice never covers a test phone)
import { planned } from './kit/planned.mjs';
planned('e2e-oc-solo', 38, () => results.length, { part: process.argv.some(a => a.startsWith('--only')) });   // (BUG HUNT, Dec 22: an early end is a failure)

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5173'), BROWSER = opt('browser', 'chromium'), ONLY = (opt('only', '') || '').split(',').filter(Boolean);
const on = k => !ONLY.length || ONLY.includes(k);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pw = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const browser = await pw[BROWSER].launch(BROWSER === 'chromium' ? { executablePath: process.env.CHROME || 'C:/Users/benja/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe' } : {});
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb';
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: { Authorization: 'Bearer owner' } }).then(r => r.json());
const t0 = Date.now();
const results = [];
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, c ? 'OK  ' : 'FAIL', what); };
const S = 'window.__arcade.state';
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade';

async function phone(name) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: BROWSER === 'webkit', hasTouch: true });
  const slot = `o${name.slice(0, 2).toLowerCase()}${Date.now() % 100000}`.slice(0, 8);   // (identity.js keeps 8 characters of a slot)
  await ctx.addInitScript(([s, n]) => {
    try {
      localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: n, color: 'magenta', avatar: 'bolt' }));
      // (a regular: every challenge met before — kit/oc-seen.mjs's rule: the rules card is today's 7 s, never the first-timer's wait)
      localStorage.setItem('oc:seen', ['unscramble', 'memory', 'oddone', 'math', 'pattern', 'trivia', 'stroop', 'reflex', 'count', 'truefalse', 'timeline', 'closest', 'rewire', 'missinglink', 'spellcheck', 'compass', 'sortit', 'higherlower', 'dumbluck'].join(' '));
    } catch { /* fine */ }
  }, [slot, name.toUpperCase().slice(0, 8)]);
  const p = await noticeSeen(await ctx.newPage());
  const errs = [];
  p.on('pageerror', e => { if (!/ResizeObserver loop/i.test(e.message)) errs.push(e.message); });
  if (process.env.OCS_DEBUG) p.on('console', m => console.log(`   [${name} ${m.type()}] ${m.text().slice(0, 240)}`));
  const ev = (js, arg) => p.evaluate(js, arg);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(100); } return false; };
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2&when=2026-11-10T20:30&conngrace=4000`, 'e2e-oc-solo.mjs'));
  if (!await waitFor(UP, 60000)) throw new Error(`${name}: the city never came up`);
  await waitFor(`!!(${S}.ready && ${S}.uid)`, 20000);
  await p.evaluate(DRIVER);
  return { name, ctx, p, ev, waitFor, errs };
}

// THE DRIVER (in the page): answers the challenge on screen through its own api, the way its screen does — right, or (`right: false`) wrong;
// never faster than THE SOLO FLOOR (an honest phone can't be: the screens' scripts) · forgeReflex = a modified phone's 60 ms taps
const DRIVER = `window.__ocDrive = async ({ right = true, forgeReflex = false } = {}) => {
  const C = await import('/js/games/overclock/challenges.js'), G = await import('/js/games/overclock/grade.js'), f = await import('/js/firebase.js');
  const game = window.__arcade.state.game;
  return window.__oc.drive(async (api, spec) => {
    const type = spec.type, start = game.playStartAt, floor = G.soloFloorMs(type, spec, spec.parts) + 600;
    const waitFloor = async () => { while (f.serverNow() - start < floor) await new Promise(r => setTimeout(r, 120)); };
    const list = async (items, ansOf, wrongOf) => { for (let i = 0; i < items.length; i++) { if (i === items.length - 1) await waitFloor(); api.pick(i, right ? ansOf(items[i]) : wrongOf(items[i])); api.part(right); await new Promise(r => setTimeout(r, 60)); } };
    switch (type) {
      case 'trivia': await list(spec.questions, q => q.c, q => (q.c + 1) % 4); break;
      case 'truefalse': await list(spec.items, it => it.truth, it => !it.truth); break;
      case 'math': await list(spec.problems, p => p.ans, p => p.ans + 1); break;
      case 'pattern': await list(spec.seqs, s => s.ans, s => s.ans + 1); break;
      case 'spellcheck': await list(spec.items, it => it.ans, it => (it.ans + 1) % 4); break;
      case 'stroop': await list(spec.items, it => it.color, it => (it.color === 'red' ? 'blue' : 'red')); break;
      case 'oddone': await list(spec.grids, g => g.idx, g => (g.idx + 1) % (g.size * g.size)); break;
      case 'compass': await list(spec.rounds, R => R.ans, R => (R.ans + 1) % 4); break;
      case 'count': for (let i = 0; i < spec.items.length; i++) { const it = spec.items[i]; if (i === spec.items.length - 1) await waitFloor(); const v = right ? it.ans : it.ans + 2; api.pick(i, v); api.part(v === it.ans ? 1 : 0); } break;
      case 'reflex': for (let i = 0; i < spec.parts; i++) { const ms = forgeReflex ? 60 : 260 + i * 15; api.pick(i, ms); api.part(C.reflexCredit(ms)); await new Promise(r => setTimeout(r, 80)); } break;
      case 'memory': { await waitFloor(); for (let i = 0; i < spec.seq.length; i++) { const n = right ? spec.seq[i] : (spec.seq[i] + 1) % 9; api.proof(i, n); if (n !== spec.seq[i]) { api.pick(0, { at: i, n }); api.finish(); break; } api.part(true, true); } break; }
      case 'unscramble': { await waitFloor(); const w = right ? spec.word : spec.word.split('').reverse().join(''); api.pick(0, w); if (right) api.part(true); else api.finish(); break; }
      case 'missinglink': for (let i = 0; i < spec.puzzles.length; i++) { if (i === spec.puzzles.length - 1) await waitFloor(); const pz = spec.puzzles[i]; api.pick(i, right ? C.normWord(pz.answer) : 'ZZZQ'); api.part(right, true); } break;
      case 'higherlower': { await waitFloor(); const dir = P => (P.b.v > P.a.v ? 'up' : 'down'); for (let k = 0; k < spec.pairs.length; k++) { const P = spec.pairs[k], d = right ? dir(P) : (dir(P) === 'up' ? 'down' : 'up'); api.pick(k, d); if (d !== dir(P)) { api.step(k, k + 1, 'miss', true, 300); break; } api.step(k + 1, k + 1, 'ok', k + 1 >= spec.pairs.length, 300); } break; }
      case 'timeline': { await waitFloor(); const o = right ? [0, 1, 2, 3].sort((a, b) => spec.shown[a] - spec.shown[b]) : [3, 2, 1, 0]; api.pick(0, o); api.progress(C.timelineCorrect(spec, o), 4, { o: o.join('') }, true, 300); break; }
      case 'closest': { await waitFloor(); const g = right ? spec.answer : spec.answer * 3; api.progress(C.closestCredit(g, spec.answer), 1, { g }, true, 300); break; }
      case 'sortit': { let r = 0, w = 0; for (let i = 0; i < spec.cards.length; i++) { if (i === spec.cards.length - 1) await waitFloor(); const c = spec.cards[i], side = right ? c.s : 1 - c.s; api.pick(i, side); if (side === c.s) r++; else w++; api.step(C.sortOk(r, w), i + 1, side === c.s ? 'ok' : 'miss', i + 1 >= spec.cards.length, 300); } break; }
      case 'rewire': { await waitFloor(); const [p0, p1] = spec.puzzles; if (!right) { api.proof(0, p0.start.join('')); api.progress(C.rewireOk(0, C.rewirePower(p0, p0.start).reach), 0, { rw: p0.start.join('') }, true, 300); break; } api.proof(0, p0.solution.join('')); api.progress(C.rewireOk(1, 0), 1, { rw: '' }); api.proof(1, p1.solution.join('')); api.progress(2, 2, { rw: '' }, true, 300); break; }
      default: return 'unknown ' + type;
    }
    return type;
  });
};`;

/** one solo run on this phone (already started): every challenge answered as it opens, the after-screen skipped (the player's own tap);
 *  `wrong(ci)` = answer that one wrong · `forgeReflex` · `forgeTotal` (9,999 written over challenge 1's points — the host's own write) */
async function playRun(P, { wrong = () => false, forgeReflex = false, forgeTotal = false } = {}) {
  const done = new Set(), skipped = new Set();
  let forged = false, forgedWas = null;
  const until = Date.now() + 12 * 60_000;
  while (Date.now() < until) {
    const g = await P.ev(`(() => { const g = ${S}.game; return g && g.id === 'overclock' ? { m: g.matchId, ci: g.ci, ph: g.phase, total: g.total, pv: g.pv || 0, type: g.order[g.ci], order: g.order } : null; })()`).catch(() => null);
    if (!g) { await sleep(200); continue; }
    if (g.ph === 'final') return { ...g, forgedWas };
    if (g.ph === 'play' && !done.has(g.ci)) {
      const ready = await P.ev(`(() => { const s = window.__oc && window.__oc.state(); return !!s && s.type === ${JSON.stringify(g.type)} && !s.done; })()`).catch(() => false);
      if (ready) { done.add(g.ci); const t = await P.ev(o => window.__ocDrive(o), { right: !wrong(g.ci), forgeReflex }).catch(e => `error ${e.message}`); if (t !== g.type) console.log(`   ${P.name}: challenge ${g.ci + 1} (${g.type}) → ${t}`); }
    }
    if (g.ph === 'standings' && !skipped.has(g.ci)) {
      skipped.add(g.ci);
      if (forgeTotal && !forged) { forged = true; forgedWas = await P.ev(`(async () => { const s = ${S}, f = await import('/js/firebase.js'), was = s.game.results[s.game.ci][s.uid].pts; await f.update(f.dbRef('rooms/' + s.code + '/game/results/' + s.game.ci + '/' + s.uid), { pts: 9999 }); return { ci: s.game.ci, pts: was }; })()`); }
      await sleep(3200);   // (THE AFTER-CHALLENGE SKIP: never before its 3 s — then this phone's own tap)
      await P.ev(`(async () => { const s = ${S}, f = await import('/js/firebase.js'); await f.update(f.dbRef('rooms/' + s.code + '/ocnext/' + s.game.matchId + '/' + s.game.ci + '/' + s.uid), { at: f.serverTimestamp() }); })()`).catch(() => {});
    }
    await sleep(150);
  }
  throw new Error(`${P.name}: the run never reached its end`);
}
/** the solo podium's answer from THE SERVER (profile/queue.js) */
const outcome = (P, code, m) => P.ev(([c, mm]) => import('/js/profile/queue.js').then(Q => Q.outcomeFor(Q.matchKey(c, mm))), [code, m]);
async function waitOutcome(P, code, m, ms = 90_000) { const end = Date.now() + ms; while (Date.now() < end) { const o = await outcome(P, code, m).catch(() => null); if (o) return o; await sleep(500); } return null; }
const startSolo = async (P, mode) => {
  const r = await P.ev(md => import('/js/host.js').then(H => H.playSolo('overclock', { settings: { mode: md } })).then(v => String(v), e => `threw ${e && e.message}`), mode);
  if (r !== 'true') console.log(`   ${P.name}: playSolo → ${r} · toast "${await P.ev("[...document.querySelectorAll('.toast, .tst, [class*=toast]')].map(e => e.textContent).join(' | ')").catch(() => '')}" · route ${await P.ev('window.__arcade.route()').catch(() => '?')}`);
  return r;
};
const pidOf = async P => dbGet(`uids/${await P.ev(`${S}.uid`)}`);
/** the proof tree of a finished run: a GO, its head, a leaf a challenge — each stamped after the GO */
async function checkTree(P, code, m, total, tag) {
  const uid = await P.ev(`${S}.uid`), node = await dbGet(`rooms/${code}/ocs/${m}/${uid}`);
  const list = node && node.c ? Object.values(node.c).filter(Boolean) : [];   // (Firebase hands `c` back as an ARRAY when its keys run 0…n — a hole = null)
  const starts = list.map(L => L.s);
  ok(node && node.go > 0 && node.h && node.h.m && list.length === total && list.every(L => L.at >= node.go && typeof L.a === 'string' && L.at >= L.s) && new Set(starts).size === total, `${tag}: the proof tree — THE GO (the server's time), the head (${node && node.h && node.h.m}), ${list.length} / ${total} leaves sealed after it, each its own challenge's start`);
  ok(list.filter(L => L.k === true).length === total, `${tag}: every leaf rode its challenge's DONE write (k: ${list.map(L => (L.k ? 1 : 0)).join('')})`);
  return node;
}
const vicScore = P => P.ev("(document.querySelector('.oc-vic-solo-n') || {}).textContent || ''");
const fmt = n => Number(n).toLocaleString('en-US');

const jobs = [];
// ------------------------------------------------------------------------------------------------------------- ALICE — three honest runs
if (on('alice')) jobs.push((async () => {
  const A = await phone('Alice');
  const pid = await pidOf(A).catch(() => null);
  // run 1: the card's PLAY NOW (QUICK)
  await A.waitFor(`!${S}.code && window.__arcade.route() === 'title' && !!document.querySelector('.nd-tab-play')`, 20000);
  await A.ev("document.querySelector('.nd-tab-play').click()");
  await A.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row')", 6000);
  await A.ev(`document.querySelector('.nd-shelf-row[data-game="overclock"]').click()`);
  await A.waitFor(`!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game="overclock"]')`, 6000);
  await A.ev("document.querySelector('.nd-card-sheet.is-in .nd-card-solo').click()");
  const runs = [];
  for (const [mode, k] of [['quick', 1], ['standard', 2], ['quick', 3]]) {
    if (k > 1) { await sleep(1500); await startSolo(A, mode); }
    if (!await A.waitFor(`!!(${S}.game && ${S}.game.id === 'overclock' && ${S}.game.phase !== 'final' && ${S}.game.settings.mode === '${mode}')`, 40000)) throw new Error(`Alice: run ${k} never started`);
    const pv = await A.ev(`${S}.game.pv || 0`), code = await A.ev(`${S}.code`);
    ok(pv === 1, `ALICE run ${k} (${mode.toUpperCase()}): THE GO came back inside the walk — the run is PROVEN (game.pv)`);
    const g = await playRun(A, { wrong: ci => ci === 1 });
    const o = await waitOutcome(A, code, g.m);
    const node = await checkTree(A, code, g.m, g.total, `ALICE run ${k}`);
    const rec = await dbGet(`results/${code}_${g.m}`);
    ok(o && !o.skip && typeof o.sc === 'number' && o.sc > 0, `ALICE run ${k}: COUNTED — THE SERVER's score ${o && o.sc}`);
    ok(rec && rec.st === 'done' && rec.sv === 1 && rec.n === 1, `ALICE run ${k}: the record is a VERIFIED solo run (sv ${rec && rec.sv})`);
    await A.waitFor(`(document.querySelector('.oc-vic-solo-n') || {}).textContent === ${JSON.stringify(fmt(o && o.sc))}`, 40_000);   // (the victory beat: after the answer + the standings beats, then its count-up)
    ok((await vicScore(A)) === fmt(o && o.sc), `ALICE run ${k}: the end screen shows the server's ${fmt(o && o.sc)} ("${await vicScore(A)}")`);
    const cp = pid ? await dbGet(`pstats/${pid}/cp`) : null;
    ok(cp === k, `ALICE run ${k}: ${cp} counted plays`);
    runs.push({ mode, sc: o && o.sc, node });
  }
  // the 3rd counted play: LISTED — her BEST QUICK RUN on THE BOARD = the server's best QUICK total
  const best = Math.max(...runs.filter(r => r.mode === 'quick').map(r => r.sc));
  const lb = pid ? await dbGet(`lb/overclock-quick/all/${pid}`) : null;
  ok(lb != null && String(JSON.stringify(lb)).includes(String(best)), `ALICE: on BEST QUICK RUN — the server's best QUICK total ${best} (the row: ${JSON.stringify(lb)})`);
  const prof = pid ? await dbGet(`profiles/${pid}`) : null;
  const board = await A.ev(() => fetch('/api/board?b=overclock-quick&p=all').then(r => r.json()).catch(e => ({ error: String(e) })));
  const rows = (board && board.rows) || [];
  ok(prof && prof.m === 3 && rows.some(r => r && (r.id === prof.bid || r.n === prof.n)), `ALICE: THE BOARD lists her from her 3rd counted play — a SOLO-ONLY player (m ${prof && prof.m}, ${rows.length} rows)`);
  ok(!A.errs.length, `ALICE: no page errors${A.errs.length ? ` — ${A.errs.join(' | ')}` : ''}`);
  await A.ctx.close();
})());
// ------------------------------------------------------------------------------------------------- BEN — a forged run: the server's grade only
if (on('ben')) jobs.push((async () => {
  const B = await phone('Ben');
  const pid = await pidOf(B).catch(() => null);
  // run 1 (honest) opens his solo room; before run 2 the room's night memory names the 12 other types → its six = SIGNAL LOCK + five quick ones
  await startSolo(B, 'quick');
  if (!await B.waitFor(`!!(${S}.game && ${S}.game.id === 'overclock' && ${S}.game.phase !== 'final')`, 40000)) throw new Error('Ben: run 1 never started');
  const code = await B.ev(`${S}.code`);
  const g1 = await playRun(B);
  const o1 = await waitOutcome(B, code, g1.m);
  ok(o1 && !o1.skip && o1.sc > 0, `BEN run 1 (honest): counted (${o1 && o1.sc})`);
  const SIX = ['reflex', 'truefalse', 'math', 'trivia', 'spellcheck', 'stroop'];
  await B.ev(async six => {
    const s = window.__arcade.state, f = await import('/js/firebase.js'), C = await import('/js/games/overclock/challenges.js');
    const used = Object.fromEntries(C.SKILL_TYPES.filter(t => !six.includes(t)).map(t => [`t-${t}`, true]));
    await f.set(f.dbRef(`rooms/${s.code}/meta/used/overclock`), used);
  }, SIX);
  await sleep(1200);
  await startSolo(B, 'quick');
  if (!await B.waitFor(`!!(${S}.game && ${S}.game.matchId !== '${g1.m}' && ${S}.game.phase !== 'final')`, 40000)) throw new Error('Ben: run 2 never started');
  const order = await B.ev(`${S}.game.order`);
  ok(order.includes('reflex') && order.every(t => SIX.includes(t)), `BEN run 2: the night memory dealt its six fresh types — the server's own rule (${order.join(' ')})`);
  const g2 = await playRun(B, { forgeReflex: true, forgeTotal: true });
  const phoneTotal = await B.ev(`Object.values(${S}.game.results).reduce((s, r) => s + ((r[${S}.uid] || {}).pts || 0), 0)`);
  // (what an honest grade of HIS OWN answers is: his game's points with the forged one put back — minus the SIGNAL LOCK his 60 ms taps were paid)
  const rxCi = g2.order.indexOf('reflex'), rxPts = await B.ev(ci => window.__arcade.state.game.results[ci][window.__arcade.state.uid].pts, rxCi);
  const wantSc = phoneTotal - 9999 + g2.forgedWas.pts - (g2.forgedWas.ci === rxCi ? g2.forgedWas.pts : rxPts);
  const o2 = await waitOutcome(B, code, g2.m);
  await checkTree(B, code, g2.m, g2.total, 'BEN run 2');
  ok(phoneTotal > 9999, `BEN run 2: his own game says ${phoneTotal} (a forged 9,999 + 160-point SIGNAL LOCK)`);
  ok(o2 && !o2.skip && o2.sc === wantSc && rxPts >= 160, `BEN run 2: THE SERVER's grade ${o2 && o2.sc} = his honest answers ${wantSc} — the forged 9,999 ignored, the 60 ms SIGNAL LOCK (his phone: +${rxPts}) refused: 0`);
  await B.waitFor(`(document.querySelector('.oc-vic-solo-n') || {}).textContent === ${JSON.stringify(fmt(o2 && o2.sc))}`, 40_000);
  ok((await vicScore(B)) === fmt(o2 && o2.sc), `BEN run 2: his end screen = the server's ${fmt(o2 && o2.sc)}, never his own sum`);
  const st = pid ? await dbGet(`pstats/${pid}`) : null;
  ok(st && st.b && st.b['overclock-quick'] && st.b['overclock-quick'].a === Math.max(o1.sc, o2.sc), `BEN: his BEST QUICK RUN = the server's best (${st && st.b && JSON.stringify(st.b['overclock-quick'])}) — never 9,999`);
  ok(!B.errs.length, `BEN: no page errors${B.errs.length ? ` — ${B.errs.join(' | ')}` : ''}`);
  await B.ctx.close();
})());
// ------------------------------------------------------------------------------------- CARA — a leaf that never left: still settling, then nothing
if (on('cara')) jobs.push((async () => {
  const C = await phone('Cara');
  const pid = await pidOf(C).catch(() => null);
  await C.ev('window.__ocNoLeaf = 2');
  await startSolo(C, 'quick');
  if (!await C.waitFor(`!!(${S}.game && ${S}.game.id === 'overclock' && ${S}.game.phase !== 'final')`, 40000)) throw new Error('Cara: the run never started');
  const code = await C.ev(`${S}.code`);
  const g = await playRun(C);
  const uid = await C.ev(`${S}.uid`), node = await dbGet(`rooms/${code}/ocs/${g.m}/${uid}`);
  const have = node && node.c ? Object.entries(node.c).filter(([, L]) => !!L).map(([k]) => k) : [];
  ok(node && node.go > 0 && !have.includes('2') && have.length === g.total - 1, `CARA: the run played to its end — challenge 3's leaf never left (${have.join(',')})`);
  await sleep(6000);
  const early = await outcome(C, code, g.m).catch(() => null);
  const pending = await C.ev(([c, m]) => import('/js/profile/queue.js').then(Q => Q.pending(Q.matchKey(c, m))), [code, g.m]);
  ok(!early && pending, 'CARA: the report waits — "still settling" while a leaf may be in the air (nothing paid yet)');
  const o = await waitOutcome(C, code, g.m, 5 * 60_000);
  const rec = await dbGet(`results/${code}_${g.m}`);
  ok(o && o.skip === 'empty' && rec && rec.st === 'done' && !rec.sv, `CARA: past the grace — NOTHING paid (${JSON.stringify(o).slice(0, 80)})`);
  ok(!(pid && (await dbGet(`pstats/${pid}/cp`))), 'CARA: no counted play');
  ok(!C.errs.length, `CARA: no page errors${C.errs.length ? ` — ${C.errs.join(' | ')}` : ''}`);
  await C.ctx.close();
})());

const settled = await Promise.allSettled(jobs);
for (const s of settled) if (s.status === 'rejected') ok(false, `a phone stopped: ${s.reason && s.reason.message}`);
await browser.close();
const bad = results.filter(r => !r.ok);
console.log(`\n${results.length - bad.length} / ${results.length} OK${bad.length ? `\nFAILED:\n  ${bad.map(r => r.what).join('\n  ')}` : ''}  (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
process.exit(bad.length ? 1 : 0);
