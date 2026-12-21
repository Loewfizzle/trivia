// THE DAILIES FIX — THE RELEASE on the dailies screen (the owner, Nov 29 — docs/progression.md "THE RELEASE"), a real phone on the emulators:
//   1. HIGH RISE (one shot): a HELD day's ticket = YOUR SCORE IS BEING CHECKED → /admin RELEASE (api/admin.js, the owner) → the ticket = its place, EVERYONE
//      lists it, TAP A TICKET + SHARE never say CHECKED again — night + day
//   2. FREEFALL (3 tries): all three held → BEING CHECKED → one released → its place (that try's floors) → a better one released → raised
//   3. JAYWALK's finished ticket: ADMITTED · its lanes · the place (or NEW DAILY BEST in gold) and its tap = the day's end screen (never "Your run is resting")
//   4. ONE WORDING — COUNTS FROM TOMORROW (never YOUR SCORE COUNTS …): the ticket + the three end cards, both looks, 375 / 390 / 430: one line, inside the card
//   DAILY_TEST=1 DAILY_TEST_PAIR=off node scripts/serve.mjs <port> --emu   then   node tests/integration/e2e-daily-release.mjs "<browser>" [--base …] [--shots <dir>]
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.DAILY_TEST = '1';
process.env.DAILY_TEST_PAIR = 'off';   // (HIGH RISE every day — on a BREACH day it is shut: red Mon / Wed / Fri / Sun; its server the same)
process.env.DAILY_TEST_OFF = 'jaywalk';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { dailyTestMode, DAILY_MODE_FIX } from './kit/daily-mode.mjs';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { clearSwitchCache, openDailies } from '../../api/_lib/dailies.js';
import { dailyAction } from '../../api/daily.js';
import { adminAction } from '../../api/admin.js';
import { profileAction } from '../../api/profile.js';
import { recordHeld } from '../../api/_lib/held.js';
import { FREEFALL_DAILY } from '../../api/_lib/freefall-daily.js';
import { streakDay, dayNum, dayOf } from '../../js/core/streak.js';
import { hrScore } from '../../js/games/highrise/held.js';
import { ffScore } from '../../js/games/freefall/legs.js';
import { jwScore } from '../../js/core/daily-best.js';
import { CV_LATEST, CV_REV } from '../../js/games/jaywalk/versions.js';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';

const argv = process.argv.slice(2), exe = argv[0];
const opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('--base', 'http://localhost:5173'), SHOTS = opt('--shots', join(process.cwd(), 'shots-daily-release'));
mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0, n = 0;
const ok = (c, what) => { n++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-daily-release', 35, () => n);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const now0 = Date.now(), day = streakDay(now0), yday = dayOf(dayNum(day) - 1), WEEK_AGO = now0 - 30 * 864e5;
const START = now0 - 200_000;   // (the runs: played in-process a few minutes ago)
await ref('progress/dlive/jaywalk').set({ from: yday, at: now0, by: 'e2e-daily-release' });
for (const g of ['highrise', 'freefall', 'jaywalk']) await ref(`dly/${g}/${day}`).remove();   // (THE BUG HUNT, Dec 21: it counts the day's PLAYERS — whoever an earlier suite left on these emulators made it 2ND OF 6)
clearSwitchCache(); await openDailies(now0);
const D = (uid, body, t) => dailyAction(uid, body, t);

const errors = [];
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const phone = async name => {
  const ctx = await browser.createBrowserContext(), p = await noticeSeen(await ctx.newPage()), slot = `rl${Date.now() % 100000}`;
  p.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|WebGL|GPU stall/i.test(m.text())) errors.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}`, 'e2e-daily-release'));
  await p.evaluate((s, nm) => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: nm, color: 'cyan', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, slot, name);
  await p.reload();
  await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 60000 }, slot);
  const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot), uid = await p.evaluate('window.__arcade.state.uid');
  await ref(`ppriv/${pid}/at`).set(WEEK_AGO);
  return { p, pid, uid, close: () => ctx.close() };
};
/** THE DAILIES → TODAY, read fresh (a visit) */
const visit = async P => { await P.p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } }))); await P.p.evaluate(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true }))); };
const ticket = (P, id) => P.p.evaluate(i => { const t = document.querySelector(`.dy-ticket[data-id="${i}"]`); return t ? { text: t.innerText.replace(/\s+/g, ' ').trim(), done: t.classList.contains('is-done'), stamp: !!t.querySelector('.dy-stamp'), rank: (t.querySelector('.dy-rank') || {}).innerText || '', result: (t.querySelector('.dy-result') || {}).innerText || '', gold: !!t.querySelector('.dy-gold') } : null; }, id);
const untilRank = async (P, id, re) => { await P.p.waitForFunction((i, s) => new RegExp(s).test((document.querySelector(`.dy-ticket[data-id="${i}"].is-done .dy-rank`) || {}).innerText || ''), { timeout: 20000 }, id, re.source).catch(() => {}); return ticket(P, id); };
const bothLooks = async (P, name) => { for (const l of ['night', 'day']) { await P.p.evaluate(x => { document.body.dataset.look = x; }, l); await sleep(500); await P.p.screenshot({ path: join(SHOTS, `${name}-${l}.png`) }); } await P.p.evaluate(() => { document.body.dataset.look = 'night'; }); };
/** a tap on the finished ticket → its sheet */
const tapTicket = async (P, id) => {
  const b = await P.p.evaluate(i => { const e = document.querySelector(`.dy-ticket[data-id="${i}"]`); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.45, y: r.top + r.height / 2 }; }, id);
  await P.p.touchscreen.tap(b.x, b.y);
  await P.p.waitForFunction(i => { const e = document.querySelector(`.dy-end-body[data-game="${i}"]`); const im = e && e.querySelector('img.dy-end-drop'); return e && (e.dataset.state === 'error' || (e.dataset.state === 'end' && im && im.complete && im.naturalWidth)); }, { timeout: 25000 }, id).catch(() => {});
  return P.p.evaluate(i => { const e = document.querySelector(`.dy-end-body[data-game="${i}"]`), im = e && e.querySelector('img.dy-end-drop'), r = im && im.getBoundingClientRect(); return { state: e && e.dataset.state, text: e ? e.innerText : '', alt: im && im.alt, w: im && im.naturalWidth, in: !!r && r.left >= 0 && r.right <= innerWidth }; }, id);
};
const closeSheet = async P => { await P.p.keyboard.press('Escape'); await P.p.waitForFunction(() => !document.querySelector('.dy-end-sheet'), { timeout: 8000 }); };
const hr = async (uid, pid, floors, held) => { await D(uid, { action: 'start', game: 'highrise' }, START); const e = START + 120e3; await ref(`dly/highrise/${day}/p/${pid}`).update({ e, o: 'fin', f: floors, p: 10, k: 6000, s: hrScore(floors, 10, 6000), w: 'miss', h: 0, rh: 0, ms: 4, ...(held ? { hh: 1, hy: 'exact', hn: 60, hm: 60 } : {}) }); return D(uid, { action: 'finish', game: 'highrise' }, e); };
const tri = async (uid, pid, game, k, v, held) => {
  const t = START + k * 20e3, s = await D(uid, { action: 'start', game, ...(game === 'jaywalk' ? { cvs: CV_LATEST, cvr: CV_REV } : {}) }, t), i = Number(s.run.try), e = t + 15e3;
  await ref(`dly/${game}/${day}/p/${pid}`).update({ e, [`t/${i}`]: { u: uid, go: t + 3000, z: t + 5e5, ...(game === 'jaywalk' ? { l: v, k: 4000, s: jwScore(v, 4000), w: 'van', sp: v >= 150 ? [800, 1900, 3100] : [800] } : { l: { 0: { u: uid, go: t + 3000, z: t + 5e5, t: 0 } }, f: v, k: 4000, s: ffScore(v, 4000), w: 'red', b: 0, br: v }), e, why: 'fin', ...(held ? { hh: 1 } : {}) } });
  if (held) await recordHeld({ key: `dly_${game}_${day}_${i}`, ex: { gid: game, rejected: [{ ...FREEFALL_DAILY.heldRow({ f: v, b: 0, br: v }, pid), g: game }] }, pids: { [pid]: pid }, at: t, now: e });
  await D(uid, { action: 'finish', game }, e);
  return `dly_${game}_${day}_${i}_${pid}`;
};

try {
  await profileAction('rel-boss', { action: 'ensure', name: 'BOSS', avatar: 'bolt', color: 'cyan' }, '', WEEK_AGO);
  process.env.ADMIN_PIDS = await val('uids/rel-boss');
  const release = id => adminAction('rel-boss', { action: 'heldRelease', id });
  // (two other players of the day: the places read "n OF 3")
  for (const [u, f] of [['rel-a', 120], ['rel-b', 40]]) {
    await profileAction(u, { action: 'ensure', name: u.toUpperCase(), avatar: 'bolt', color: 'cyan' }, '', WEEK_AGO);
    const pid = await val(`uids/${u}`); await hr(u, pid, f, false); await tri(u, pid, 'freefall', 0, f, false); await tri(u, pid, 'jaywalk', 0, f, false);
  }
  const P = await phone('RELTEST');
  if (!(await dailyTestMode(P.p))) { console.log(`FATAL ${DAILY_MODE_FIX}`); process.exit(2); }

  // ================================================================ 1. HIGH RISE — held → released
  await hr(P.uid, P.pid, 84, true);
  await visit(P);
  let t = await untilRank(P, 'highrise', /CHECKED/);
  ok(t && t.done && t.rank === 'YOUR SCORE IS BEING CHECKED' && /84 FLOORS/.test(t.result) && t.stamp, `a HELD day's ticket: "${t && t.text}"`);
  await bothLooks(P, '1-held');
  const id = `dly_highrise_${day}_0_${P.pid}`, n0 = await val(`dly/highrise/${day}/n`), xp0 = await val(`pstats/${P.pid}/xp`);
  const listed = (await adminAction('rel-boss', { action: 'heldList' })).held.find(x => x.id === id);
  ok(!!listed && listed.key === `dly_highrise_${day}_0`, `… on /admin's HELD list (${listed && listed.why})`);
  const r = await release(id);
  ok(r.day && r.day.first === true && !r.held.some(x => x.id === id), '/admin RELEASE: the day counts now, the row off the list');
  await visit(P);
  t = await untilRank(P, 'highrise', /OF \d/);
  ok(t.rank === '2ND OF 3 PLAYERS' && /84 FLOORS/.test(t.result) && t.stamp && !/CHECKED/.test(t.text), `the same ticket RELEASED: "${t.text}"`);
  await bothLooks(P, '1-released');
  ok((await val(`dly/highrise/${day}/n`)) === n0 + 1 && (await val(`pstats/${P.pid}/xp`)) === xp0, 'one finisher more, no second XP');
  const ev = await P.p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'every' })));
  ok(ev.every.highrise.n === 3 && ev.every.highrise.rows.some(x => x.me && x.rank === 2), 'EVERYONE: YOU, 2nd of 3');
  let sh = await tapTicket(P, 'highrise');
  ok(sh.state === 'end' && !/CHECKED/.test(sh.text), 'TAP A TICKET: its end screen'); await closeSheet(P);
  ok(!(await P.p.evaluate(() => import('/js/daily/contract.js').then(C => C.dailyShare()).then(s => s.share.highrise.chk))), 'SHARE never says CHECKED again');
  let twice = null; try { await release(id); } catch (e) { twice = e.code; }
  ok(twice === 'gone', 'a second tap: already handled');

  // ================================================================ 2. FREEFALL — three held tries, two releases
  const ids = []; for (const [k, v] of [[0, 100], [1, 60], [2, 137]]) ids.push(await tri(P.uid, P.pid, 'freefall', k, v, true));
  await visit(P); t = await untilRank(P, 'freefall', /CHECKED/);
  ok(t.rank === 'YOUR SCORE IS BEING CHECKED' && /137 FLOORS/.test(t.result), `FREEFALL, every try held: "${t.text}"`);
  await release(ids[1]); await visit(P); t = await untilRank(P, 'freefall', /OF \d/);
  ok(t.rank === '2ND OF 3 PLAYERS' && /60 FLOORS/.test(t.result), `the 60-floor try released: "${t.text}"`);
  await release(ids[2]); await visit(P); await P.p.waitForFunction(() => /137/.test((document.querySelector('.dy-ticket[data-id="freefall"] .dy-result') || {}).innerText || ''), { timeout: 20000 }).catch(() => {}); t = await ticket(P, 'freefall');
  ok(t.rank === '1ST OF 3 PLAYERS' && /137 FLOORS/.test(t.result), `the 137-floor try released too: "${t.text}"`);

  // ================================================================ 3. JAYWALK's finished ticket
  for (const [k, v] of [[0, 97], [1, 168], [2, 143]]) await tri(P.uid, P.pid, 'jaywalk', k, v, false);
  await visit(P); t = await untilRank(P, 'jaywalk', /OF \d/);
  ok(t.done && t.stamp && /168 LANES/.test(t.result) && t.rank === '1ST OF 3 PLAYERS' && !t.gold, `JAYWALK, three tries used: "${t.text}"`);
  for (const look of ['night', 'day']) {
    await P.p.evaluate(x => { document.body.dataset.look = x; }, look);
    sh = await tapTicket(P, 'jaywalk');
    ok(sh.state === 'end' && sh.w === 1080 && sh.alt === 'your three tries today, the best one lit' && sh.in && !/resting/.test(sh.text), `${look}: its tap = the day's end screen (${sh.state}, ${sh.w} px, "${sh.alt}")`);
    await sleep(500); await P.p.screenshot({ path: join(SHOTS, `3-jaywalk-sheet-${look}.png`) }); await closeSheet(P);
  }
  const en = await P.p.evaluate(() => import('/js/daily/contract.js').then(C => C.dailyEnded('jaywalk')));
  ok(en.run.s && en.run.s.t.join() === '97,168,143' && en.run.s.b === 1 && en.run.s.hs && en.run.s.hs.at === 150 && !JSON.stringify(en.run).includes('seed'), `the server's read-back: spoiler-free (${JSON.stringify(en.run.s)})`);
  // (the gold: an earlier day's best it beat)
  await ref(`pstats/${P.pid}/db/jaywalk`).update({ p: jwScore(120, 4000) }); await visit(P);
  t = await untilRank(P, 'jaywalk', /NEW DAILY BEST/); ok(t.gold && t.rank === 'NEW DAILY BEST', `… a NEW DAILY BEST in gold: "${t.text}"`);
  await bothLooks(P, '3-jaywalk-gold');
  await P.close();

  // ================================================================ 3B. GLOW WORDS DAILY A — a held day /admin REJECTS: NOT COUNTED TODAY (never "being checked")
  const R = await phone('REJTEST');
  await hr(R.uid, R.pid, 77, true);
  await visit(R); t = await untilRank(R, 'highrise', /CHECKED/);
  ok(t.rank === 'YOUR SCORE IS BEING CHECKED', `a held day before the REJECT: "${t.text}"`);
  await adminAction('rel-boss', { action: 'heldReject', id: `dly_highrise_${day}_0_${R.pid}` });
  await visit(R); t = await untilRank(R, 'highrise', /NOT COUNTED/);
  ok(t.rank === 'NOT COUNTED TODAY' && /77 FLOORS/.test(t.result) && !/CHECKED/.test(t.text), `REJECTED: "${t.text}"`);
  for (const look of ['night', 'day']) {
    await R.p.evaluate(x => { document.body.dataset.look = x; }, look); await sleep(400);
    const v = await R.p.evaluate(() => { const e = document.querySelector('.dy-ticket[data-id="highrise"] .dy-rank'), r = e && e.getBoundingClientRect(); return e ? { text: e.innerText, vis: getComputedStyle(e).visibility !== 'hidden' && r.width > 0 && r.right <= innerWidth } : null; });
    ok(v && v.text === 'NOT COUNTED TODAY' && v.vis, `${look}: the rejected ticket reads NOT COUNTED TODAY`);
    await R.p.screenshot({ path: join(SHOTS, `3b-rejected-${look}.png`) });
  }
  await R.close();

  // ================================================================ 4. ONE WORDING — the tickets + the three end cards (the preview: the REAL screens, scripted)
  const q = await noticeSeen(await browser.newPage());
  q.on('pageerror', e => errors.push(`pageerror (preview): ${e.message}`));
  const pv = async (query, w = 390, h = 844) => { await q.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await q.goto(guardUrl(`${BASE}/tests/integration/daily-preview.html?${query}`, 'e2e-daily-release')); await q.waitForFunction(`document.body.dataset.ready === '1'`, { timeout: 90000, polling: 100 }); await sleep(500); };
  for (const look of ['night', 'day']) {
    await pv(`state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done&why=new:jaywalk,new:highrise,new:freefall,new:password,new:coastclear,new:drop&look=${look}`);
    const words = await q.evaluate(() => [...document.querySelectorAll('.dy-ticket .dy-rank')].map(e => e.innerText));
    ok(words.length === 6 && words.every(x => x === 'COUNTS FROM TOMORROW'), `${look}: all six tickets (${[...new Set(words)].join(' / ')})`);
    await q.screenshot({ path: join(SHOTS, `4-tickets-${look}.png`) });
    for (const g of ['highrise', 'freefall', 'jaywalk']) for (const [w, h] of g === 'highrise' ? [[375, 667], [390, 844], [430, 932]] : [[390, 844]]) {
      await pv(`view=end&game=${g}&counted=new&look=${look}`, w, h);
      const e = await q.evaluate(() => { const x = document.querySelector('.dy-jw-end .dy-jw-end-rec'); if (!x) return null; const r = document.createRange(); r.selectNodeContents(x); const b = r.getBoundingClientRect(); return { text: x.innerText, all: document.querySelector('.dy-jw-end').innerText, one: b.height < parseFloat(getComputedStyle(x).fontSize) * 1.9, in: b.left >= 0 && b.right <= innerWidth, px: parseFloat(getComputedStyle(x).fontSize) }; });
      ok(e && e.text === 'COUNTS FROM TOMORROW' && !/YOUR SCORE COUNTS/.test(e.all) && e.one && e.in, `${look} ${w}: ${g}'s end card — "${e && e.text}", one line (${e && e.px} px)`);
      if (w === 390) await q.screenshot({ path: join(SHOTS, `4-end-${g}-${look}.png`) });
    }
  }
  await pv('view=end&game=highrise&counted=held&look=night');
  ok((await q.evaluate(() => document.querySelector('.dy-hr-end .dy-jw-end-rec').innerText)) === 'YOUR SCORE IS BEING CHECKED', 'a held day’s end card: still YOUR SCORE IS BEING CHECKED');
  ok(!errors.length, `no page errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
} catch (e) { bad++; console.log('FAIL', e && (e.stack || e.message)); } finally { await browser.close(); await ref('progress/dlive/jaywalk').remove().catch(() => {}); await deleteApp(fb().app).catch(() => {}); }
console.log(bad ? `\n${bad} FAILED of ${n}` : `\nALL ${n} PASSED`);
process.exit(bad ? 1 : 0);
