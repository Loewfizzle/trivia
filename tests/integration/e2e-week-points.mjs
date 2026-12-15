// THE POINTS BREAKDOWN (THE PLAYERS' PASS — the owner, Dec 15; js/daily/week-points.js) — the REAL screens on their previews (any static server):
//   THIS WEEK (daily-preview.html — the `week` + `weekPoints` answers from week-sample.js, the REAL rules: each row's week made so its RACE total IS
//   the row's) and THE BOARD's RACE tab in the app (board-preview.html?mode=app — the same sample through its /api/daily shim):
//   a RACE row's tap (a stranger, YOU, a friend from YOUR FRIENDS) → THE SHEET: the player's slim card · a row per daily (its name in its ink, the
//   week's points, "—" for none) · MON–SUN (the dropped days dimmed + struck) · the drop line ("1 LOWEST DAY" / "2 LOWEST DAYS DROPPED −N", none
//   when nothing dropped) · the TOTAL — THE RULE CHECK on screen: the rows − the drop = the TOTAL = the row's own PTS, every row tapped
//   · the ask: a stranger by the board id, YOU by nothing, a friend by the pid · one call a tap · FIT at 375 / 390 / 402 / 430, night + day (THE SHEET is
//   dark in both: the bright ink, ≥ 4.5 : 1) · 1440×900 · the sheet's card → their page · /board (public): no tap.
//     node e2e-week-points.mjs "<browser>" [./shots]      (E2E_BASE — default http://localhost:5173; SHOTS=0)
import { mkdirSync } from 'node:fs';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', OUT = String(process.argv[3] || './shots-week-points').replace(/\/?$/, '/'), SHOTS = process.env.SHOTS !== '0';
if (SHOTS) mkdirSync(OUT, { recursive: true });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const WEEK = 'state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done&tab=scores&scope=week';
const browser = await puppeteer.launch({ executablePath: process.argv[2], headless: true });
const open = async (q, { w = 390, h = 844, dsf = 2, file = 'daily-preview.html', ready = `document.body.dataset.ready === '1'` } = {}) => {
  const p = await browser.newPage();
  p.on('pageerror', e => fails.push(`page error: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|ERR_|net::/.test(m.text())) fails.push(`console: ${m.text().slice(0, 160)}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dsf, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${BASE}/tests/integration/${file}?${q}`, 'e2e-week-points'));
  await p.waitForFunction(ready, { timeout: 40000, polling: 60 });
  return p;
};
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${OUT}${name}.png` }); };
const raceRows = (p, sel) => p.waitForFunction(`document.querySelectorAll('${sel} .dy-wk-race .dy-crow').length >= 5 && document.querySelector('${sel} .dy-wk-race .dy-cards').dataset.strips`, { timeout: 15000, polling: 60 });
/** tap the RACE row `i` (a real touch on its card), wait for the filled sheet → what it shows + the row's own number */
async function tapRow(p, i, sel = '') {
  const box = await p.evaluate((i, sel) => { const c = document.querySelectorAll(`${sel} .dy-wk-race .dy-crow .dy-card`)[i]; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 20 }; }, i, sel);
  await p.touchscreen.tap(box.x, box.y);
  await p.waitForFunction(`(() => { const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(); return s && s.classList.contains('is-in') && s.dataset.total != null && s.querySelector('.dy-wp-card .vl-strip'); })()`, { timeout: 8000, polling: 50 });
  await new Promise(r => setTimeout(r, 380));   // (past the sheet's slide in)
  return p.evaluate((i, sel) => {
    const row = document.querySelectorAll(`${sel} .dy-wk-race .dy-crow`)[i], s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(), num = t => Number(String(t).replace(/[^0-9]/g, '')) || 0;
    const g = [...s.querySelectorAll('.dy-wp-g')].map(e => ({ id: e.dataset.id, name: e.querySelector('.dy-wp-name').innerText, p: e.querySelector('.dy-wp-p').innerText, ink: getComputedStyle(e.querySelector('.dy-wp-name')).color }));
    const d = [...s.querySelectorAll('.dy-wp-day')].map(e => ({ wd: e.querySelector('small').innerText, t: e.querySelector('b').innerText, drop: e.classList.contains('is-drop'), strike: getComputedStyle(e.querySelector('b')).textDecorationLine }));
    const dl = s.querySelector('.dy-wp-drop');
    return { rowName: row.querySelector('.vl-name, .vl-who').innerText.trim().split('\n')[0], rowPts: num(row.querySelector('.lb-sub').innerText), me: row.classList.contains('is-me'),
      card: s.querySelector('.dy-wp-card .vl-strip').innerText.trim().split('\n')[0], cardMe: !!s.querySelector('.dy-wp-card .vl-strip.sb-me'), cardTap: s.querySelector('.dy-wp-card').getAttribute('role'),
      title: s.querySelector('.sh-t b').innerText, kicker: (s.querySelector('.sh-t small') || {}).innerText || '',
      g, d, drop: dl ? { line: dl.querySelector('span').innerText, n: num(dl.querySelector('b').innerText) } : null,
      total: num(s.querySelector('.dy-wp-total b').innerText), totalTxt: s.querySelector('.dy-wp-total b').innerText, data: Number(s.dataset.total) };
  }, i, sel);
}
const closeSheet = p => p.evaluate(() => { const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(); if (s) s.querySelector('.sh-x').click(); }).then(() => new Promise(r => setTimeout(r, 400)));
/** THE RULE CHECK on screen: the rows − the drop = the TOTAL = the row; the counted days = the TOTAL */
function rule(S, where) {
  const rows = S.g.reduce((a, x) => a + (Number(x.p) || 0), 0), days = S.d.reduce((a, x) => a + (Number(x.t) || 0), 0), kept = S.d.filter(x => !x.drop).reduce((a, x) => a + (Number(x.t) || 0), 0);
  const nDrop = S.d.filter(x => x.drop).length;
  ok(rows === days && rows - (S.drop ? S.drop.n : 0) === S.total && kept === S.total && S.total === S.rowPts && S.data === S.total,
    `${where} ${S.rowName}: the rows ${rows} − dropped ${S.drop ? S.drop.n : 0} = TOTAL ${S.total} = THE RACE's ${S.rowPts} PTS (the days: ${S.d.map(x => x.t + (x.drop ? '×' : '')).join(' ')})`);
  ok(nDrop === 0 ? !S.drop : S.drop && S.drop.line === (nDrop === 1 ? '1 LOWEST DAY DROPPED' : `${nDrop} LOWEST DAYS DROPPED`), `${where} ${S.rowName}: the drop line "${S.drop ? S.drop.line + ' −' + S.drop.n : '(none)'}" for ${nDrop} dropped`);
  ok(S.d.filter(x => x.drop).every(x => x.strike === 'line-through') && S.d.filter(x => !x.drop).every(x => x.strike === 'none'), `${where}: a dropped day dimmed + struck, no word on it`);
  ok(S.d.map(x => x.wd).join() === 'MON,TUE,WED,THU,FRI,SAT,SUN', `${where}: MON–SUN`);
  ok(S.g.every(x => /^(\d+|—)$/.test(x.p)) && S.totalTxt === `${S.total} PTS`, `${where}: a daily's points or "—" (${S.g.map(x => `${x.id} ${x.p}`).join(' · ')})`);
}
try {
  // ================================================================ 0. "· FRIEND" OFF EVERY DAILIES LIST (the sample marks BEN · KIM · MAXIMILIANOS as friends — `f: 1`)
  for (const [q, what] of [['state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done&tab=scores&look=night', 'EVERYONE · TODAY'], ['state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done&tab=scores&look=night&all=1', 'SHOW ALL'],
    ['state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done&tab=scores&look=night&scope=all', 'ALL TIME'], [`${WEEK}&look=night&rank=4`, 'THIS WEEK'], ['state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done&tab=scores&look=night&jwt=1', 'THE TIME BOARDS']]) {
    const p = await open(q);
    await p.waitForFunction(`document.querySelectorAll('.dy-cards').length && [...document.querySelectorAll('.dy-cards')].every(l => l.dataset.strips)`, { timeout: 15000, polling: 60 }).catch(() => {});
    const F = async () => p.evaluate(() => { const subs = [...document.querySelectorAll('.dy-crow .vl-lv, .dy-crow .lb-sub, .dy-champ .vl-lv')]; return { n: subs.length, bad: subs.map(e => e.innerText).filter(t => /FRIEND/i.test(t)), friends: document.querySelectorAll('.dy-crow').length }; });
    let f = await F();
    ok(f.n > 0 && !f.bad.length, `${what}: no slim card's sub-line says FRIEND (${f.n} lines${f.bad.length ? ` — ${f.bad.join(' | ')}` : ''})`);
    if (what === 'EVERYONE · TODAY' || what === 'THIS WEEK') {   // (YOUR TABLE / YOUR FRIENDS — the FRIENDS box)
      await p.evaluate(() => document.querySelector('.dy-fbox').click());
      await new Promise(r => setTimeout(r, 900));
      f = await F();
      ok(f.n > 0 && !f.bad.length, `${what} · FRIENDS: no sub-line says FRIEND (${f.n} lines)`);
    }
    await p.close();
  }

  // ================================================================ 0b. THE PASSWORD's rows: "9 GUESSES · 3:09" on EVERY row (EVERYONE · SHOW ALL · YOUR TABLE), FIT next to a long name
  for (const w of [375, 390, 430]) for (const [extra, what] of [['', 'EVERYONE'], ['&all=1', 'SHOW ALL'], ['&fr=1', 'YOUR TABLE']]) {
    const p = await open(`state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done&tab=scores&look=night&pwt=1${extra.replace('&fr=1', '')}`, { w, h: 844 });
    await p.waitForFunction(`document.querySelector('.dy-sec[data-id="password"] .dy-cards') && document.querySelector('.dy-sec[data-id="password"] .dy-cards').dataset.strips`, { timeout: 15000, polling: 60 });
    if (extra === '&fr=1') { await p.evaluate(() => document.querySelector('.dy-fbox').click()); await p.waitForFunction(`/YOUR FRIENDS/.test((document.querySelector('.dy-sec[data-id="password"] .dy-sub') || {}).innerText || '') && document.querySelector('.dy-sec[data-id="password"] .dy-cards').dataset.strips`, { timeout: 8000 }); }
    const R = await p.evaluate(() => [...document.querySelectorAll('.dy-sec[data-id="password"] .dy-crow')].map(r => {
      const sub = r.querySelector('.lb-pts'), row = r.getBoundingClientRect(), s = sub.getBoundingClientRect(), card = r.querySelector('.dy-card').getBoundingClientRect();
      return { t: sub.innerText.trim(), name: (r.querySelector('.vl-name') || {}).innerText || '', fits: s.left >= card.left - 0.5 && s.right <= row.right + 0.5 && sub.scrollWidth <= sub.clientWidth + 1, oneLine: s.height < 30 };
    }));
    const RX = /^(\d+ GUESSES?|LOCKED OUT) · (\d+:\d\d|\d+:\d\d:\d\d)$/;
    ok(R.length >= (what === 'YOUR TABLE' ? 3 : 8) && R.every(r => RX.test(r.t) && r.fits && r.oneLine),
      `${what} at ${w}: every PASSWORD row "N GUESSES · m:ss", on one line, inside its row (${R.length} rows — ${[...new Set(R.map(r => r.t))].slice(0, 4).join(' | ')}${R.some(r => !r.fits || !r.oneLine) ? ` — OUT: ${R.filter(r => !r.fits || !r.oneLine).map(r => r.name + ' ' + r.t).join(', ')}` : ''})`);
    if (what !== 'YOUR TABLE') {
      if (what === 'SHOW ALL') ok(R.some(r => /^LOCKED OUT · \d+:\d\d$/.test(r.t)) && R.some(r => / · 1:02:05$/.test(r.t)), `${what} at ${w}: a lockout keeps its words + the time; past an hour = h:mm:ss (the 11th + 12th rows)`);
      ok(R.some(r => /MAXIMILIANOS/.test(r.name) && r.fits), `${what} at ${w}: the time fits next to the 12-letter name`);
    }
    if (w === 390) await shot(p, `pw-rows-${what.replace(/\s/g, '').toLowerCase()}-390`);
    await p.close();
  }

  // ================================================================ 1. THIS WEEK: a stranger, YOU, a 2-drop row, a no-drop row
  let p = await open(`${WEEK}&look=night&rank=4`);
  await raceRows(p, '');
  let S = await tapRow(p, 1);
  rule(S, 'THIS WEEK');
  ok(S.card === S.rowName && S.cardTap === 'button' && S.title === 'POINTS THIS WEEK' && /^THE RACE · DEC 7 – 13$/.test(S.kicker), `the sheet: ${S.title} / ${S.kicker} · the row's own slim card (${S.card}) — a tap = their page`);
  ok(await p.evaluate(() => window.__dyWpCalls === 1 && /^b\d+$/.test(window.__dyWpLast.id) && !window.__dyWpLast.pid), `ONE call; a stranger asked by the BOARD id (${await p.evaluate(() => JSON.stringify(window.__dyWpLast))})`);
  ok(S.g.map(x => x.id).join() === 'password,coastclear,drop,jaywalk,highrise,freefall', `a row per daily in the tickets' order (${S.g.map(x => x.name).join(' · ')})`);
  await shot(p, 'sheet-390-night-stranger');
  await closeSheet(p);
  for (const [i, why] of [[3, 'YOU'], [4, '2 drops'], [0, 'no drop']]) {
    S = await tapRow(p, i); rule(S, `THIS WEEK (${why})`);
    if (why === 'YOU') { ok(S.me && S.cardMe, 'YOUR row → YOUR card, lit (THE YOU ROW)'); ok(await p.evaluate(() => !window.__dyWpLast.id && !window.__dyWpLast.pid), 'YOU asked by nothing (the server knows you)'); }
    if (why === '2 drops') ok(S.drop && S.drop.line === '2 LOWEST DAYS DROPPED', `two lowest days dropped: "${S.drop && S.drop.line} −${S.drop && S.drop.n}"`);
    if (why === 'no drop') ok(!S.drop, 'five days or fewer: no drop line');
    await shot(p, `sheet-390-night-${why.replace(/\s/g, '')}`);
    await closeSheet(p);
  }
  // (every row of the top 10 + you: the sheet's TOTAL = its row)
  const n = await p.evaluate(() => document.querySelectorAll('.dy-wk-race .dy-crow').length);
  for (let i = 0; i < n; i++) { const T = await tapRow(p, i); ok(T.total === T.rowPts && T.data === T.total, `row ${i + 1}: ${T.rowName} TOTAL ${T.total} = ${T.rowPts}`); await closeSheet(p); }
  // the card → their page (the row's old tap, one step in)
  await tapRow(p, 1);
  await p.evaluate(() => { const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(); s.querySelector('.dy-wp-card').click(); });
  ok(await p.waitForFunction(`document.querySelectorAll('.sh').length >= 2 || !!document.querySelector('.pp, .pp-sheet, [class*="pp-"]')`, { timeout: 6000 }).then(() => true, () => false), 'the sheet’s card opens their page on top (ONE SHEET STACK)');
  await p.close();
  // FRIENDS: a friend's row → asked by the pid (YOUR TABLE's own key)
  p = await open(`${WEEK}&look=night&rank=4`);
  await raceRows(p, '');
  await p.evaluate(() => document.querySelector('.dy-fbox').click());
  await p.waitForFunction(`/YOUR FRIENDS/.test(document.querySelector('.dy-wk-race .dy-wk-h').innerText) && document.querySelector('.dy-wk-race .dy-cards').dataset.strips`, { timeout: 8000 });
  const fi = await p.evaluate(() => [...document.querySelectorAll('.dy-wk-race .dy-crow')].findIndex(r => !r.classList.contains('is-me')));
  S = await tapRow(p, fi); rule(S, 'YOUR FRIENDS');
  ok(await p.evaluate(() => /^P_/.test(window.__dyWpLast.pid || '') && !window.__dyWpLast.id), `a friend asked by the pid (${await p.evaluate(() => JSON.stringify(window.__dyWpLast))})`);
  await p.close();

  // ================================================================ 2. FIT: 375 / 390 / 402 / 430 · night + day · 1440×900
  for (const [w, h] of [[375, 667], [390, 844], [402, 874], [430, 932], [1440, 900]]) for (const look of ['night', 'day']) {
    if (w === 1440 && look === 'night') continue;
    p = await open(`${WEEK}&look=${look}&rank=4`, { w, h, dsf: w > 1000 ? 1 : 3 });
    await raceRows(p, '');
    S = await tapRow(p, 4);
    const f = await p.evaluate(() => {
      const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(), panel = s.querySelector('.sh-panel').getBoundingClientRect(), body = s.querySelector('.sh-body');
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
      const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const BG = 'rgb(20, 17, 42)';   // (THE SHEET's ground: components.css .sh-panel — #14112a under the rows)
      const out = [...s.querySelectorAll('.dy-wp-g, .dy-wp-day, .dy-wp-total, .dy-wp-drop, .dy-wp-card')].filter(e => { const r = e.getBoundingClientRect(); return r.left < panel.left - 0.5 || r.right > panel.right + 0.5; }).map(e => e.className);
      const cut = [...s.querySelectorAll('.dy-wp-name, .dy-wp-p, .dy-wp-day b, .dy-wp-day small, .dy-wp-total b')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > e.parentElement.getBoundingClientRect().right + 1).map(e => e.innerText);
      const inks = [...s.querySelectorAll('.dy-wp-name')].map(e => cr(getComputedStyle(e).color, BG));
      const faint = [...s.querySelectorAll('.dy-wp-day.is-drop b, .dy-wp-day small, .dy-wp-drop, .dy-wp-g.is-none .dy-wp-p')].map(e => cr(getComputedStyle(e).color, BG));
      const nums = [...s.querySelectorAll('.dy-wp-p')].map(e => parseFloat(getComputedStyle(e).fontSize));
      return { over: body.scrollWidth - body.clientWidth, out, cut, ink: Math.min(...inks), faint: Math.min(...faint), num: Math.min(...nums), w: Math.round(panel.width), rowH: Math.min(...[...s.querySelectorAll('.dy-wp-g')].map(e => e.getBoundingClientRect().height)), dayW: Math.min(...[...s.querySelectorAll('.dy-wp-day')].map(e => e.getBoundingClientRect().width)) };
    });
    ok(f.over <= 0 && !f.out.length && !f.cut.length && f.ink >= 4.5 && f.faint >= 4.5 && f.num >= 20 && f.rowH >= 40 && f.dayW >= 38,
      `FIT ${w}×${h} ${look}: nothing out of the sheet or cut (${f.cut.join('|') || 'none'}), the names' ink ≥ 4.5 : 1 (${f.ink.toFixed(2)}), the dim text ≥ 4.5 (${f.faint.toFixed(2)}), the points ${f.num} px, rows ${Math.round(f.rowH)} pt, day cells ${Math.round(f.dayW)} pt`);
    rule(S, `${w} ${look}`);
    await shot(p, `fit-${w}-${look}`);
    await p.close();
  }

  // ================================================================ 3. THE BOARD's RACE tab (the app, signed in) → the same sheet; /board public: no tap
  for (const look of ['night', 'day']) {
    p = await open(`mode=app&g=race&look=${look}`, { file: 'board-preview.html', ready: `document.body.dataset.ready === '1'` });
    if (look === 'day') await p.evaluate(() => { document.body.dataset.look = 'day'; });
    await raceRows(p, '.bd-race');
    for (const i of [0, 3, 5]) { S = await tapRow(p, i, '.bd-race'); rule(S, `THE BOARD ${look}`); if (i === 5) await shot(p, `board-sheet-${look}`); await closeSheet(p); }
    ok(await p.evaluate(() => window.__bdWp === 3), `THE BOARD: one call a tap (${await p.evaluate(() => window.__bdWp)})`);
    await p.close();
  }
  // (THE FRESH-EYES REVIEW #7: a week with EIGHT dailies — both halves of both pairs — at the smallest phone: the TOTAL in view, no scroll)
  for (const [w, h] of [[375, 667], [390, 844]]) {
    p = await open('mode=app&g=race&look=night', { file: 'board-preview.html', w, h, dsf: 3 });
    await raceRows(p, '.bd-race');
    S = await tapRow(p, 4, '.bd-race');   // (the 2-drop row: eight dailies + the drop line — the tallest sheet)
    const v = await p.evaluate(() => { const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(), b = s.querySelector('.sh-body'), t = s.querySelector('.dy-wp-total').getBoundingClientRect(), pn = s.querySelector('.sh-panel').getBoundingClientRect(); return { rows: s.querySelectorAll('.dy-wp-g').length, scroll: b.scrollHeight - b.clientHeight, tb: Math.round(t.bottom), pb: Math.round(pn.bottom), vh: innerHeight }; });
    ok(v.rows === 8 && !!S.drop && v.scroll <= 1 && v.tb <= v.pb && v.tb <= v.vh, `${w}×${h}: eight dailies — the TOTAL in view, nothing to scroll (rows ${v.rows}, scroll ${v.scroll}, the TOTAL's foot ${v.tb} ≤ ${v.pb})`);
    rule(S, `THE BOARD ${w} eight dailies`);
    await shot(p, `board-sheet-8-${w}`);
    await p.close();
  }
  p = await open('mode=public&g=race', { file: 'board-preview.html' });
  await p.waitForFunction(`document.querySelectorAll('.bd-race .dy-crow').length > 3`, { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => [...document.querySelectorAll('.bd-race .dy-crow .dy-card')].every(c => c.getAttribute('role') !== 'button')), '/board (public, no sign-in): the RACE rows open nothing');
  await p.close();
} catch (e) { fails.push(`threw: ${e.message}`); console.log(e); } finally { await browser.close(); }
console.log(`\n${checks - fails.filter(f => !/^page error|^console|^threw/.test(f)).length} / ${checks} checks${fails.length ? ` — FAILED:\n  ${fails.join('\n  ')}` : ' — all green'}`);
process.exit(fails.length ? 1 : 0);
