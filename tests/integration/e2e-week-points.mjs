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
import { planned } from './kit/planned.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', OUT = String(process.argv[3] || './shots-week-points').replace(/\/?$/, '/'), SHOTS = process.env.SHOTS !== '0';
if (SHOTS) mkdirSync(OUT, { recursive: true });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
planned('e2e-week-points', 440, () => checks);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const WEEK = 'state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done&tab=scores&scope=week';
const browser = await puppeteer.launch({ executablePath: process.argv[2], headless: true });
const open = async (q, { w = 390, h = 844, dsf = 2, file = 'daily-preview.html', ready = `document.body.dataset.ready === '1'` } = {}) => {
  const p = await noticeSeen(await browser.newPage());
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
  ok(S.g.every(x => (x.id === 'bonus' ? /^(\+\d+|—)$/ : /^(\d+|—)$/).test(x.p)) && S.totalTxt === `${S.total} PTS`, `${where}: a daily's points or "—" (${S.g.map(x => `${x.id} ${x.p}`).join(' · ')})`);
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
  // THE FINAL RACE (Dec 28) on THE BOARD: the gold box's margin, SEE THE FINAL RACE → the sheet, a row = the player's page, one step back
  for (const [w, h, look] of [[390, 844, 'night'], [402, 874, 'day']]) {
    p = await open(`mode=app&g=race&look=${look}&fin=1`, { file: 'board-preview.html', w, h });
    if (look === 'day') await p.evaluate(() => { document.body.dataset.look = 'day'; });
    await raceRows(p, '.bd-race');
    const g = await p.evaluate(() => { const c = document.querySelector('.bd-race .dy-champ'), by = c.querySelector('.dy-champ-by'), see = c.querySelector('.dy-champ-see'), r = see && see.getBoundingClientRect(); return { by: by && by.innerText, see: see && see.innerText.replace(/\s+/g, ' '), h: r && r.height, over: r && (r.right > innerWidth || by.scrollWidth > by.clientWidth + 1) }; });
    ok(g.by === 'WON BY 7 PTS' && g.see === 'SEE THE FINAL RACE ›' && g.h >= 44 && !g.over, `THE BOARD ${look}: the gold box says "${g.by}" + "${g.see}"`);
    await shot(p, `board-final-box-${look}`);
    await p.evaluate(() => document.querySelector('.bd-race .dy-champ-see').scrollIntoView({ block: 'center' })); await p.tap('.bd-race .dy-champ-see');
    await p.waitForFunction(`!!document.querySelector('.dy-wf-sheet.is-in .dy-wkl[data-strips]')`, { timeout: 15000, polling: 60 }); await new Promise(r => setTimeout(r, 400));
    const s = await p.evaluate(() => { const s = document.querySelector('.dy-wf-sheet'), r = [...s.querySelectorAll('.dy-crow')], me = s.querySelector('.dy-crow.is-me .lb-rank'), pn = s.querySelector('.sh-panel').getBoundingClientRect(); return { t: s.querySelector('.sh-t b').innerText, n: r.length, strips: s.querySelectorAll('.vl-strip').length, l: r.map(x => x.querySelector('.lb-sub').innerText.trim()), me: me && getComputedStyle(me).color, by: getComputedStyle(s.querySelector('.dy-wf-by')).color, calls: window.__bdWf, inside: pn.left >= 0 && pn.right <= innerWidth && pn.top >= 0 }; });
    ok(s.t === 'THE FINAL RACE' && s.n === 10 && s.strips === 10 && s.l[0] === 'WON · 1204 PTS' && s.l[1] === '1197 PTS · 7 BEHIND' && s.calls === 1 && s.inside, `THE BOARD ${look}: the sheet, ten rows, one call (${s.l.slice(0, 2).join(' / ')})`);
    ok(s.me === 'rgb(255, 111, 200)' && s.by === 'rgb(185, 182, 214)', `THE BOARD ${look}: the night inks (you ${s.me}, BEHIND ${s.by})`);
    await shot(p, `board-final-${look}`);
    await p.tap('.dy-wf-sheet .dy-crow:nth-of-type(2) .dy-card'); await p.waitForSelector('.vl-full.pp', { timeout: 10000 }); await new Promise(r => setTimeout(r, 400));
    ok(await p.evaluate(() => !window.__bdWp && !document.querySelector('.dy-wp-sheet')), `THE BOARD ${look}: a row = the player's page, not the points`);
    await p.keyboard.press('Escape'); await new Promise(r => setTimeout(r, 700));
    ok(await p.evaluate(() => !document.querySelector('.vl-full.pp') && !!document.querySelector('.dy-wf-sheet.is-in')), `THE BOARD ${look}: one step back = the sheet`);
    await p.keyboard.press('Escape'); await new Promise(r => setTimeout(r, 500));
    ok(await p.evaluate(() => !document.querySelector('.dy-wf-sheet') && !!document.querySelector('.bd-race .dy-champ')), `THE BOARD ${look}: … and the board again`);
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
  p = await open('mode=public&g=race&fin=1', { file: 'board-preview.html' });
  await p.waitForFunction(`document.querySelectorAll('.bd-race .dy-crow').length > 3`, { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => [...document.querySelectorAll('.bd-race .dy-crow .dy-card')].every(c => c.getAttribute('role') !== 'button')), '/board (public, no sign-in): the RACE rows open nothing');
  ok(await p.evaluate(() => !document.querySelector('.dy-champ-see, .dy-champ-by')), '/board (public): no margin, no final race');
  await p.close();

  // ================================================================ 4. THE RESCORE (Dec 17): THE OUT OF ("259 / 300" — a week from the line on only) + TAP A DAY
  const sheetNow = pg => pg.evaluate(() => {
    const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(), num = t => Number(String(t).replace(/[^0-9]/g, '')) || 0;
    const foot = s.querySelector('.dy-wp-foot');
    return { g: [...s.querySelectorAll('.dy-wp-g')].map(e => ({ id: e.dataset.id, p: e.querySelector('.dy-wp-p').innerText, mx: (e.querySelector('.dy-wp-mx') || {}).innerText || '', none: e.classList.contains('is-none') })),
      days: [...s.querySelectorAll('.dy-wp-day')].map(e => ({ d: e.dataset.d, btn: e.tagName === 'BUTTON', t: num(e.querySelector('b').innerText), drop: e.classList.contains('is-drop'), open: e.classList.contains('is-open'), pressed: e.getAttribute('aria-pressed') })),
      pl: [...foot.querySelectorAll('.dy-wp-dy:not(.is-off) .dy-wp-pli')].map(e => e.innerText.replace(/\s+/g, ' ').trim()),
      foot: [...foot.querySelectorAll('.dy-wp-dy:not(.is-off) .dy-wp-pli')].reduce((t, e) => t.replace(e.innerText.replace(/\s+/g, ' ').trim(), ''), foot.innerText.replace(/\s+/g, ' ')).replace(/\s+/g, ' ').trim(), back: !!foot.querySelector('.dy-wp-dy:not(.is-off) .dy-wp-back'), total: !!foot.querySelector('.dy-wp-wk:not(.is-off) .dy-wp-total'), day: s.dataset.day || null,
      h: Math.round(s.querySelector('.sh-panel').getBoundingClientRect().height), boxY: Math.round(s.querySelector('.dy-wp-days').getBoundingClientRect().top) };
  });
  const tapDay = async (pg, i) => { const b = await pg.evaluate(i => { const e = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop().querySelectorAll('.dy-wp-day')[i]; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, i); await pg.touchscreen.tap(b.x, b.y); await new Promise(r => setTimeout(r, 250)); };
  const DAYN = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  for (const [w, h] of [[390, 844], [402, 874], [430, 932], [1440, 900]]) {
    p = await open(`${WEEK}&look=night&rank=4&wpnew=1`, { w, h, dsf: w > 1000 ? 1 : 3 });
    await raceRows(p, '');
    S = await tapRow(p, 4); rule(S, `THE RESCORE ${w}`);
    let N = await sheetNow(p);
    const played = N.days.filter(x => x.t > 0).length;
    ok(N.g.every(x => x.id === 'bonus' ? x.mx === '' : x.mx === '/ 700') && /THE RACE · DEC 21 – 27/.test(S.kicker), `${w}: THE OUT OF on a week from the line on — every row "n / 700" (each daily on all 7 days' lists): ${N.g.map(x => `${x.p} ${x.mx}`).join(' · ')}`);
    ok(N.days.filter(x => x.btn).length === played && N.days.filter(x => !x.btn).every(x => x.t === 0), `${w}: the ${played} played days are buttons; a day with no points is not`);
    if (w === 390) await shot(p, 'rescore-week-390');
    // TAP A DAY: each played day → its own breakdown (the games sum to the box's total), "/ 100" on each, "<DAY> n / N" (+ · DROPPED)
    for (let i = 0; i < 7; i++) {
      if (!N.days[i].btn) continue;
      await tapDay(p, i);
      const D = await sheetNow(p), x = D.days[i];
      const sum = D.g.reduce((a, g) => a + (Number(g.p) || 0), 0);
      ok(D.day === x.d && x.open && x.pressed === 'true' && D.days.filter(y => y.open).length === 1, `${w} ${DAYN[i]}: the box lit (aria-pressed), only it`);
      ok(sum === x.t && D.g.every(g => g.id === 'bonus' ? g.mx === '' && (g.none ? g.p === '—' : /^\+\d+$/.test(g.p)) : g.mx === '/ 100' && (g.none ? g.p === '—' : /^\d+$/.test(g.p))), `${w} ${DAYN[i]}: the rows = that day (${D.g.map(g => `${g.p} ${g.mx}`).join(' · ')} → ${sum} = the box's ${x.t})`);
      ok(D.foot === `BACK TO WEEK ${DAYN[i]}${x.drop ? ' DROPPED' : ''} ${x.t} / 600` && D.back && !D.total, `${w}: the bottom line "${D.foot}" — the drop line + TOTAL gone`);
      if (w === 390 && (x.drop || i === 0)) await shot(p, `rescore-day-${x.drop ? 'dropped' : 'mon'}-390`);
      ok(D.h === N.h && D.boxY === N.boxY, `${w} ${DAYN[i]}: the sheet keeps its height (${N.h} → ${D.h}) — the day boxes never move under the finger (${N.boxY} → ${D.boxY})`);
    }
    // the same day again → the week; BACK TO WEEK → the week
    const first = N.days.findIndex(x => x.btn);
    await tapDay(p, first); await tapDay(p, first);
    N = await sheetNow(p);
    ok(N.day == null && N.total && !N.back && N.g.every(x => x.id === 'bonus' || x.mx === '/ 700') && N.days.every(x => !x.open), `${w}: the same day again → the week (the TOTAL back, nothing lit)`);
    await tapDay(p, first);
    const bb = await p.evaluate(() => { const e = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop().querySelector('.dy-wp-back'); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; });
    await p.touchscreen.tap(bb.x, bb.y); await new Promise(r => setTimeout(r, 250));
    N = await sheetNow(p);
    ok(N.day == null && N.total && bb.h >= 44, `${w}: BACK TO WEEK → the week (its tap area ${Math.round(bb.h)} pt)`);
    // FIT in the day view (the widest line: a dropped WEDNESDAY), nothing out or cut
    const dropI = N.days.findIndex(x => x.drop && x.btn);
    if (dropI >= 0) await tapDay(p, dropI);
    const f = await p.evaluate(() => { const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(), panel = s.querySelector('.sh-panel').getBoundingClientRect();
      const bad = [...s.querySelectorAll('.dy-wp-g, .dy-wp-day, .dy-wp-dayline, .dy-wp-dayline span, .dy-wp-dayline b, .dy-wp-v, .dy-wp-back')].filter(e => { const r = e.getBoundingClientRect(); return r.left < panel.left - 0.5 || r.right > panel.right + 0.5 || e.scrollWidth > e.clientWidth + 1; }).map(e => e.className);
      const mx = [...s.querySelectorAll('.dy-wp-mx')].filter(e => e.innerText).map(e => parseFloat(getComputedStyle(e).fontSize)), p = parseFloat(getComputedStyle(s.querySelector('.dy-wp-p')).fontSize);
      return { bad, mx: Math.min(...mx), p, sc: s.querySelector('.sh-body').scrollHeight - s.querySelector('.sh-body').clientHeight };
    });
    ok(!f.bad.length && f.mx < f.p && f.mx >= 13, `${w}: the day view fits (out / cut: ${f.bad.join('|') || 'none'}), "/ max" ${f.mx} px — smaller than the number's ${f.p} px`);
    if (dropI >= 0 && w !== 1440) await shot(p, `rescore-day-dropped-${w}`);
    if (w === 1440) await shot(p, 'rescore-day-1440');
    await p.close();
  }
  // ================================================================ 5. THE PLACE BONUS (the owner, Dec 18–19): the week's PLACE BONUS row + TAP A DAY's
  //  lines "1ST · THE PASSWORD +15" — the rows still add up (the dailies + the bonus − the drop = the TOTAL), each day's lines = its bonus row, the
  //  sheet's height + the day boxes never move, nothing cut at 375 / 390 / 430
  for (const [w, h] of [[375, 667], [390, 844], [430, 932], [1440, 900]]) {
    p = await open(`${WEEK}&look=night&rank=4&wpnew=1`, { w, h, dsf: w > 1000 ? 1 : 3 });
    await raceRows(p, '');
    let found = null;
    for (let i = 0; i < 6 && !found; i++) { S = await tapRow(p, i); const N0 = await sheetNow(p); if (N0.g.some(x => x.id === 'bonus')) found = { i, S, N0 }; else await closeSheet(p); }
    ok(!!found, `${w}: a RACE row whose week has places`);
    if (!found) { await p.close(); continue; }
    rule(found.S, `THE PLACE BONUS ${w}`);
    const B = found.N0.g.find(x => x.id === 'bonus');
    ok(B.p === '+25' && found.N0.g[found.N0.g.length - 1].id === 'bonus', `${w}: the PLACE BONUS row under the dailies, the week's places "+25" (${B.p})`);
    if (w === 390) await shot(p, 'places-week-390');
    let lines = 0;
    for (let d = 0; d < 7; d++) {
      if (!found.N0.days[d].btn) continue;
      await tapDay(p, d);
      const D = await sheetNow(p), bb = D.g.find(x => x.id === 'bonus'), sum = D.pl.reduce((a, t) => a + Number((t.match(/\+(\d+)$/) || [0, 0])[1]), 0);
      ok(D.pl.every(t => /^(1ST|2ND|3RD) · \S.* \+(15|10|5)$/.test(t)) && (D.pl.length ? bb.p === `+${sum}` : bb.p === '—'), `${w} ${DAYN[d]}: the lines ${JSON.stringify(D.pl)} = the bonus row ${bb.p}`);
      ok(D.h === found.N0.h && D.boxY === found.N0.boxY, `${w} ${DAYN[d]}: the height ${found.N0.h} → ${D.h}, the boxes ${found.N0.boxY} → ${D.boxY}`);
      const cut = await p.evaluate(() => { const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(), panel = s.querySelector('.sh-panel').getBoundingClientRect();
        return [...s.querySelectorAll('.dy-wp-dy:not(.is-off) .dy-wp-pli, .dy-wp-dy:not(.is-off) .dy-wp-pli span')].filter(e => { const r = e.getBoundingClientRect(); return r.left < panel.left - 0.5 || r.right > panel.right + 0.5 || e.scrollWidth > e.clientWidth + 1; }).length; });
      ok(!cut, `${w} ${DAYN[d]}: every place line fits (${cut} cut)`);
      if (D.pl.length && !lines && w !== 1440) await shot(p, `places-day-${w}`);
      if (D.pl.length && w === 1440 && !lines) await shot(p, 'places-day-1440');
      lines += D.pl.length;
    }
    ok(lines === 2, `${w}: the week's two places on their days (${lines})`);
    await p.close();
  }
  // (the busiest day — THREE places on a DROPPED day (wpbig): the lines struck, the room kept for them on every day)
  p = await open(`${WEEK}&look=night&rank=4&wpnew=1&wpbig=1`, { w: 390, h: 844, dsf: 3 });
  await raceRows(p, '');
  await tapRow(p, 0);
  { const W0 = await sheetNow(p); await tapDay(p, 2); const D = await sheetNow(p);
    const st = await p.evaluate(() => getComputedStyle([...document.querySelectorAll('.sh.dy-wp-sheet')].pop().querySelector('.dy-wp-dy .dy-wp-pli b')).textDecorationLine);
    ok(D.pl.length === 3 && D.days[2].drop && st === 'line-through' && D.h === W0.h, `a dropped day's three places struck (${JSON.stringify(D.pl)} · ${st}), the height ${W0.h} → ${D.h}`);
    await shot(p, 'places-dropped-390'); }
  await p.close();
  // (THE FRESH-EYES REVIEW #1: a week with 3-digit days AND 3-digit DROPPED days — every day's line at 375 / 390 / 430: nothing out, nothing
  //  wrapped, the sheet's height unchanged)
  for (const [w, h] of [[375, 667], [390, 844], [430, 932]]) {
    p = await open(`${WEEK}&look=night&rank=4&wpnew=1&wpbig=1`, { w, h, dsf: 3 });   // (wpbig: week-sample.js#bigWeek — 3-digit days, two DROPPED)
    await raceRows(p, '');
    const who = 0;
    await tapRow(p, who);
    const W0 = await sheetNow(p), big = W0.days.filter(x => x.drop && x.t >= 100).length;
    let worst = null;
    for (let i = 0; i < 7; i++) {
      if (!W0.days[i].btn) continue;
      await tapDay(p, i);
      const D = await sheetNow(p);
      const f = await p.evaluate(() => { const s = [...document.querySelectorAll('.sh.dy-wp-sheet')].pop(), panel = s.querySelector('.sh-panel').getBoundingClientRect(), L = s.querySelector('.dy-wp-dy .dy-wp-dayline');
        const parts = [L, ...L.children, ...L.querySelectorAll('i, small')]; const out = parts.filter(e => { const r = e.getBoundingClientRect(); return r.left < panel.left - 0.5 || r.right > panel.right + 0.5 || e.scrollWidth > e.clientWidth + 1; }).map(e => e.className || e.tagName);
        const b = L.querySelector('b').getBoundingClientRect(), sp = L.querySelector('span').getBoundingClientRect();
        return { out, gap: Math.round(b.left - sp.right), oneLine: b.height < 40, text: L.innerText.replace(/\s+/g, ' ') }; });
      if (!worst || f.gap < worst.gap || f.out.length) worst = { ...f, d: DAYN[i] };
      ok(!f.out.length && f.gap >= 8 && f.oneLine && D.h === W0.h, `${w} row ${who + 1}'s ${DAYN[i]} (${W0.days[i].t}${W0.days[i].drop ? ', dropped' : ''}): "${f.text}" fits (out: ${f.out.join('|') || 'none'}, ${f.gap} px between, one line, the height ${W0.h} → ${D.h})`);
    }
    ok(big >= 1, `${w}: row ${who + 1}'s week has a 3-digit DROPPED day (${big})`);
    const dropI = W0.days.findIndex(x => x.drop && x.t >= 100); if (dropI >= 0) { await tapDay(p, dropI); await shot(p, `rescore-leader-dropped-${w}`); }
    await p.close();
  }
  // an OLD week (before the line): no "/ max" anywhere — TAP A DAY still shows the day
  p = await open(`${WEEK}&look=night&rank=4`);
  await raceRows(p, '');
  await tapRow(p, 4);
  let O = await sheetNow(p);
  ok(O.g.every(x => x.mx === ''), `an OLD week: no "/ max" (${O.g.map(x => x.p).join(' · ')})`);
  const oi = O.days.findIndex(x => x.btn);
  await tapDay(p, oi); O = await sheetNow(p);
  ok(O.day && O.g.every(x => x.mx === '') && O.g.reduce((a, g) => a + (Number(g.p) || 0), 0) === O.days[oi].t && new RegExp(`^BACK TO WEEK ${DAYN[oi]}( DROPPED)? ${O.days[oi].t}$`).test(O.foot), `an OLD week's day: its rows, no max ("${O.foot}")`);
  await p.close();
} catch (e) { fails.push(`threw: ${e.message}`); console.log(e); } finally { await browser.close(); }
console.log(`\n${checks - fails.filter(f => !/^page error|^console|^threw/.test(f)).length} / ${checks} checks${fails.length ? ` — FAILED:\n  ${fails.join('\n  ')}` : ' — all green'}`);
process.exit(fails.length ? 1 : 0);
