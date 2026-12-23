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
import { ocRig } from './kit/oc-solo-rig.mjs';   // (+ the live-site guard, the week's notice)
import { planned } from './kit/planned.mjs';
planned('e2e-oc-solo', 38, () => results.length, { part: process.argv.some(a => a.startsWith('--only')) });   // (BUG HUNT, Dec 22: an early end is a failure)

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5173'), BROWSER = opt('browser', 'chromium'), ONLY = (opt('only', '') || '').split(',').filter(Boolean);
const on = k => !ONLY.length || ONLY.includes(k);
const t0 = Date.now(), results = [];
const { settle } = await import('./kit/settle.mjs');
const { browser, sleep, dbGet, ok, S, phone, playRun, outcome, waitOutcome, startSolo, pidOf, checkTree, vicScore, fmt } = await ocRig({ BASE, BROWSER, results, t0 });

const jobs = [];
// ------------------------------------------------------------------------------------------------------------- ALICE — three honest runs
if (on('alice')) jobs.push((async () => {
  const A = await phone('Alice');
  const pid = await pidOf(A).catch(() => null);
  // run 1: the card's PLAY NOW (QUICK)
  await A.waitFor(`!${S}.code && window.__arcade.route() === 'title' && !!document.querySelector('.nd-tab-play')`, 60000);
  await A.ev("document.querySelector('.nd-tab-play').click()");
  await A.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row')", 30000);
  await A.ev(`document.querySelector('.nd-shelf-row[data-game="overclock"]').click()`);
  await A.waitFor(`!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game="overclock"]')`, 30000);
  await A.ev("document.querySelector('.nd-card-sheet.is-in .nd-card-solo').click()");
  const runs = [];
  for (const [mode, k] of [['quick', 1], ['standard', 2], ['quick', 3]]) {
    if (k > 1) { await sleep(1500); await startSolo(A, mode); }
    if (!await A.waitFor(`!!(${S}.game && ${S}.game.id === 'overclock' && ${S}.game.phase !== 'final' && ${S}.game.settings.mode === '${mode}')`, 60000)) throw new Error(`Alice: run ${k} never started`);
    const pv = await A.ev(`${S}.game.pv || 0`), code = await A.ev(`${S}.code`);
    ok(pv === 1, `ALICE run ${k} (${mode.toUpperCase()}): THE GO came back inside the walk — the run is PROVEN (game.pv)`);
    const g = await playRun(A, { wrong: ci => ci === 1 });
    const o = await waitOutcome(A, code, g.m);
    const node = await checkTree(A, code, g.m, g.total, `ALICE run ${k}`);
    const rec = await dbGet(`results/${code}_${g.m}`);
    ok(o && !o.skip && typeof o.sc === 'number' && o.sc > 0, `ALICE run ${k}: COUNTED — THE SERVER's score ${o && o.sc}`);
    ok(rec && rec.st === 'done' && rec.sv === 1 && rec.n === 1, `ALICE run ${k}: the record is a VERIFIED solo run (sv ${rec && rec.sv})`);
    await A.waitFor(`(document.querySelector('.oc-vic-solo-n') || {}).textContent === ${JSON.stringify(fmt(o && o.sc))}`, 60_000);   // (the victory beat: after the answer + the standings beats, then its count-up)
    ok((await vicScore(A)) === fmt(o && o.sc), `ALICE run ${k}: the end screen shows the server's ${fmt(o && o.sc)} ("${await vicScore(A)}")`);
    const cp = pid ? await settle(() => dbGet(`pstats/${pid}/cp`), n => n === k) : null;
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
  if (!await B.waitFor(`!!(${S}.game && ${S}.game.id === 'overclock' && ${S}.game.phase !== 'final')`, 60000)) throw new Error('Ben: run 1 never started');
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
  if (!await B.waitFor(`!!(${S}.game && ${S}.game.matchId !== '${g1.m}' && ${S}.game.phase !== 'final')`, 60000)) throw new Error('Ben: run 2 never started');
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
  await B.waitFor(`(document.querySelector('.oc-vic-solo-n') || {}).textContent === ${JSON.stringify(fmt(o2 && o2.sc))}`, 60_000);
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
  if (!await C.waitFor(`!!(${S}.game && ${S}.game.id === 'overclock' && ${S}.game.phase !== 'final')`, 60000)) throw new Error('Cara: the run never started');
  const code = await C.ev(`${S}.code`);
  const g = await playRun(C);
  const uid = await C.ev(`${S}.uid`), node = await settle(() => dbGet(`rooms/${code}/ocs/${g.m}/${uid}`), n => n && n.c && Object.values(n.c).filter(Boolean).length === g.total - 1);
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
