// THIS WEEK (the owner, Nov 29) on the dailies screen — the REAL screen on its preview (daily-preview.html: a scripted `today` + the `week` answer built
// through the real rules — week-sample.js), any static server:   node e2e-this-week.mjs "<browser>" [./shots]     (E2E_BASE; SHOTS=0)
//   the three tabs · THE REIGNING CHAMPION (a slim card, the week, the points; none = no banner; FRIENDS never hides it) · THE RACE (the top 10 + YOU below it,
//   LEADING in gold) · each daily's row: closed on every visit, opens + shuts, ONE at a time, its slim cards built only open · the FRIENDS box on THIS WEEK ·
//   ONE call a visit, the kept answer at once · no layout jump as it fills · reduced motion = at once · FIT at 375×667 / 390×844 / 430×932, both looks · the
//   two not-counting tickets · NEW DAILY BEST's foil rule on all six · THE DROP's end card + bar · THE PASSWORD + COAST CLEAR's ends (the other three: their
//   own E2Es — kit/daily-ends.mjs).   The server's half: daily-week.test.mjs.
import { mkdirSync } from 'node:fs';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { endsOf, endsOk, endsMachine } from './kit/daily-ends.mjs';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', OUT = String(process.argv[3] || './shots-this-week').replace(/\/?$/, '/'), SHOTS = process.env.SHOTS !== '0';
if (SHOTS) mkdirSync(OUT, { recursive: true });
const PART = process.env.PART || '';   // (PART=final = THE FINAL RACE's checks alone · PART=rest = all the others; without it: the whole file)
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const SIX = 'state=swept&drop=1&dropst=done&jw=done&hr=done&ff=done', WEEK = `${SIX}&tab=scores&scope=week`;
const ids = ['password', 'coastclear', 'drop', 'jaywalk', 'highrise', 'freefall'];
const browser = await puppeteer.launch({ executablePath: process.argv[2], headless: true });
const open = async (q, { w = 390, h = 844, dsf = 1, reduced = false, page = null, file = 'daily-preview.html', ready = `document.body.dataset.ready === '1'` } = {}) => {
  const p = page || await browser.newPage();
  if (!page) { p.on('pageerror', e => fails.push(`page error: ${e.message}`)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|ERR_|net::/.test(m.text())) fails.push(`console: ${m.text().slice(0, 160)}`); }); }
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dsf, isMobile: true, hasTouch: true });
  if (reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(guardUrl(`${BASE}/tests/integration/${file}?${q}`, 'e2e-this-week'));
  await p.waitForFunction(ready, { timeout: 40000, polling: 60 });
  return p;
};
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${OUT}${name}.png` }); };
const strips = p => p.waitForFunction(`[...document.querySelectorAll('.dy-cards')].every(l => l.dataset.strips) && (!document.querySelector('.dy-champ') || document.querySelector('.dy-champ').dataset.strips)`, { timeout: 15000, polling: 60 });
const rowsOf = p => p.evaluate(() => [...document.querySelectorAll('.dy-wk-d')].map(e => ({ id: e.dataset.id, open: e.classList.contains('is-open'), exp: e.querySelector('.dy-wk-b').getAttribute('aria-expanded'), cards: e.querySelectorAll('.dy-crow').length, strips: e.querySelectorAll('.vl-strip').length, h: Math.round(e.querySelector('.dy-wk-b').getBoundingClientRect().height), t: e.querySelector('.dy-wk-b').innerText.replace(/\s+/g, ' ') })));
const tapRow = async (p, id) => { await p.evaluate(i => document.querySelector(`.dy-wk-d[data-id="${i}"] .dy-wk-b`).click(), id); await sleep(420); };
try {
  let p;
  if (PART !== 'final') {
  // ================================================================ 1. the tab, whole
  p = await open(`${SIX}&tab=scores&look=night`);
  ok(await p.evaluate(() => [...document.querySelectorAll('.dy-scope-b')].map(b => b.textContent).join('|') === 'TODAY|THIS WEEK|ALL TIME' && document.querySelector('.dy-scope-b.is-on').textContent === 'TODAY'), 'SCORES: TODAY · THIS WEEK · ALL TIME — opens on TODAY');
  ok(await p.evaluate(() => !document.querySelector('.dy-week') && !window.__dyWeekCalls), 'the week’s call waits for its tab');
  await p.close();
  p = await open(`${WEEK}&look=night&rank=14`); await strips(p);
  const all = await p.evaluate(() => {
    const c = document.querySelector('.dy-champ'), st = c.querySelector('.vl-strip').getBoundingClientRect(), race = document.querySelector('.dy-wk-race'), rows = [...race.querySelectorAll('.dy-crow')];
    const kids = [...document.querySelector('.dy-week').children].map(e => e.className.split(' ')[0] === 'dy-sec' ? 'race' : e.className);
    return { kids, champ: c.innerText.replace(/\s+/g, ' '), sw: Math.round(st.width), sh: Math.round(st.height), in: st.left >= c.getBoundingClientRect().left && st.right <= c.getBoundingClientRect().right, rowW: Math.round(rows[0].querySelector('.vl-strip').getBoundingClientRect().width),
      foil: getComputedStyle(c.querySelector('.dy-champ-t')).webkitBackgroundClip, face: !!c.querySelector('.vl-strip .vl-mat, .vl-strip .vl-plate'),
      head: race.querySelector('.dy-wk-h').innerText, line: race.querySelector('.dy-wk-line').innerText, n: rows.length, first: rows[0].innerText.replace(/\s+/g, ' '), lead: !!rows[0].querySelector('.dy-wk-lead'), leads: race.querySelectorAll('.dy-wk-lead').length,
      second: rows[1].querySelector('.lb-sub').innerText, me: rows.filter(r => r.classList.contains('is-me')).map(r => ({ below: r.classList.contains('is-below'), rank: r.querySelector('.lb-rank').innerText, lit: !!r.querySelector('.vl-strip.sb-me') })), medals: race.querySelectorAll('.lb-rank svg').length,
      calls: window.__dyWeekCalls };
  });
  ok(all.kids.join('>') === 'dy-champ>race>dy-wk-rows', `top to bottom: the champion → THE RACE → each daily (${all.kids.join(' > ')})`);
  // (THE XP SCREEN + THE RACE, Dec 1 — the owner's words: REIGNING CHAMPION · WON <the dates>)
  ok(/REIGNING CHAMPION/.test(all.champ) && /WON NOV 2 – 8/.test(all.champ) && /587 PTS/.test(all.champ) && all.foil === 'text' && all.in, `REIGNING CHAMPION: "${all.champ}", the words in gold foil, the card inside its frame`);
  ok(all.sw > all.rowW && all.sh > 70, `its slim card LARGE: ${all.sw} × ${all.sh} pt (a race row's: ${all.rowW} × 64)`);
  ok(all.head === 'THE RACE · THIS WEEK' && all.line === 'BEST 5 OF 7 DAYS · RESETS MONDAY 4 AM', `${all.head} / ${all.line}`);
  ok(all.n === 11 && all.lead && all.leads === 1 && /LEADING · \d+ PTS/.test(all.first) && /^\d+ PTS$/.test(all.second) && all.medals === 3, `the top 10 + you (${all.n} rows): "${all.first}" in gold, then "${all.second}"; THE DECO MEDALS on 1–3`);
  ok(all.me.length === 1 && all.me[0].below && all.me[0].rank === '14TH' && all.me[0].lit, `YOU below the top 10: one more row, your real place, lit (${JSON.stringify(all.me)})`);
  ok(all.calls === 1, `ONE call (${all.calls})`);
  await shot(p, 'week-390-night');

  // ================================================================ 2. the collapsible rows
  let R = await rowsOf(p);
  ok(R.map(r => r.id).join() === ids.join() && R.every(r => !r.open && r.exp === 'false' && r.cards === 0 && r.strips === 0 && r.h >= 44), `six rows in the tickets' order, all closed, no slim card built (${R.map(r => r.h).join(' / ')} pt)`);
  ok(R.every(r => /YOU (\d+(ST|ND|RD|TH)|[12] OF 3 DAYS)|NOT PLAYED/.test(r.t) && /AVG /.test(r.t)) && /FLOORS/.test(R[5].t) && /LANES/.test(R[3].t) && /GUESSES/.test(R[0].t) && /\d:\d\d/.test(R[1].t), `each: the leader + the result in its measure + YOUR place ("${R[3].t}" · "${R[5].t}")`);
  await tapRow(p, 'freefall'); await strips(p); R = await rowsOf(p);
  ok(R[5].open && R[5].exp === 'true' && R[5].cards >= 10 && R[5].strips === R[5].cards && R.slice(0, 5).every(r => !r.open && r.strips === 0), `FREEFALL opens: ${R[5].cards} slim cards, built now`);
  // (the averages, Nov 29: the ranked rows "AVG … · n DAYS", then the ones under 3 days — no rank, no medal, "1 OF 3 DAYS")
  const av = await p.evaluate(() => [...document.querySelectorAll('.dy-wk-d.is-open .dy-crow')].map(r => ({ rank: r.querySelector('.lb-rank').innerText.trim() || 'M', none: r.querySelector('.lb-rank').classList.contains('is-none'), medal: !!r.querySelector('.lb-rank .medal, .lb-rank svg'), t: r.querySelector('.lb-sub').innerText.trim() })));
  { const rk = av.filter(r => !r.none), un = av.filter(r => r.none); ok(rk.length >= 3 && rk.every(r => /^AVG \d+(\.\d)? FLOORS · [3-7] DAYS$/.test(r.t)) && un.every(r => /^[12] OF 3 DAYS$/.test(r.t) && !r.medal) && un.length >= 2 && av.slice(0, rk.length).every(r => !r.none), `FREEFALL's week: ${rk.length} ranked ("${rk[0] && rk[0].t}"), ${un.length} under 3 days ("${un[0] && un[0].t}")`); ok(await p.evaluate(() => [...document.querySelectorAll('.dy-wk-d.is-open .vl-name')].every(e => /[A-Z]{2}/.test(e.innerText))), 'every row’s NAME is the player’s'); }
  const before = await p.evaluate(() => { const b = document.querySelector('.dy-wk-d[data-id="freefall"] .dy-wk-b'); b.scrollIntoView({ block: 'center' }); return 0; }); void before;
  await tapRow(p, 'highrise'); await strips(p); R = await rowsOf(p);
  ok(R[4].open && !R[5].open && R[5].strips === 0 && R.filter(r => r.open).length === 1, 'HIGH RISE opens → FREEFALL closes (ONE open), its cards gone');
  await tapRow(p, 'password'); await strips(p);
  const y0 = await p.evaluate(() => { const b = document.querySelector('.dy-wk-d[data-id="freefall"] .dy-wk-b'); b.scrollIntoView({ block: 'center' }); return b.getBoundingClientRect().top; });
  await p.evaluate(() => document.querySelector('.dy-wk-d[data-id="freefall"] .dy-wk-b').click()); await sleep(450);
  const y1 = await p.evaluate(() => document.querySelector('.dy-wk-d[data-id="freefall"] .dy-wk-b').getBoundingClientRect().top);
  ok(Math.abs(y1 - y0) < 6, `a row tapped under an open one stays under the finger (${Math.round(y0)} → ${Math.round(y1)} pt)`);
  await tapRow(p, 'freefall'); R = await rowsOf(p);
  ok(R.every(r => !r.open && r.strips === 0), 'a second tap closes it');
  const anim = await p.evaluate(async () => { document.querySelector('.dy-wk-d[data-id="jaywalk"] .dy-wk-b').click(); const A = [...document.querySelectorAll('.dy-wk-d, .dy-wk-body')].flatMap(e => e.getAnimations()); return { n: A.length, props: [...new Set(A.flatMap(a => a.effect && a.effect.getKeyframes ? a.effect.getKeyframes().flatMap(k => Object.keys(k)) : []))].filter(k => !/offset|easing|composite|computedOffset/.test(k)) }; });
  ok(anim.n > 0 && anim.props.every(k => ['transform', 'opacity'].includes(k)), `the open glides: transform + opacity only (${anim.n} animations: ${anim.props.join(', ')})`);
  await sleep(400);
  // all closed on every visit: to ALL TIME and back; SCORES → TODAY → the screen again
  await p.evaluate(() => [...document.querySelectorAll('.dy-scope-b')].find(b => b.textContent === 'ALL TIME').click()); await sleep(300);
  await p.evaluate(() => [...document.querySelectorAll('.dy-scope-b')].find(b => b.textContent === 'THIS WEEK').click()); await sleep(400);
  R = await rowsOf(p); ok(R.length === 6 && R.every(r => !r.open), 'back on the tab: every row closed');
  ok((await p.evaluate(() => window.__dyWeekCalls)) === 1, 'still ONE call this visit');
  // reopened: the kept week at once, then its one call
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: null }))); await sleep(500);
  ok((await p.evaluate(() => window.__daily2.surfaces())) === 0, 'the screen closed: no effect surface left');
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'scores' } }))); await sleep(700);
  ok(await p.evaluate(() => document.querySelector('.dy-scope-b.is-on').textContent === 'TODAY'), 'a new visit opens on TODAY');
  await p.evaluate(() => { window.__dyHold = window.__dyWeek; [...document.querySelectorAll('.dy-scope-b')].find(b => b.textContent === 'THIS WEEK').click(); });
  await p.waitForFunction(`!!document.querySelector('.dy-wk-race')`, { timeout: 5000 });
  ok(await p.evaluate(() => !!document.querySelector('.dy-champ')), 'the week kept on this phone paints at once'); await sleep(500);
  ok((await p.evaluate(() => window.__dyWeekCalls)) === 2, 'and is asked once more (a new visit)');
  await p.close();

  // ================================================================ 2b. THE "?" → HOW THE WEEK WORKS
  for (const [w, h] of [[375, 667], [390, 844], [430, 932]]) for (const look of ['night', 'day']) {
    p = await open(`${WEEK}&look=${look}`, { w, h });
    const q = await p.evaluate(() => { const b = document.querySelector('.dy-help'), r = b.getBoundingClientRect(), i = b.querySelector('i').getBoundingClientRect(), s = [...document.querySelectorAll('.dy-tab')].pop().getBoundingClientRect(); return { w: r.width, h: r.height, right: r.right <= innerWidth, after: i.left >= s.right - 16, round: getComputedStyle(b.querySelector('i')).borderRadius, press: b.hasAttribute('data-press'), col: getComputedStyle(b).color }; });
    ok(q.w >= 44 && q.h >= 44 && q.right && q.after && q.round === '50%' && q.press, `THE "?" ${w} ${look}: a 44 pt round outline right after SCORES (${q.col})`);
    await p.evaluate(() => { localStorage.setItem('na:pv:key', '"x"'); document.querySelector('.dy-help').click(); }); await p.waitForSelector('.dy-wh.is-in'); await sleep(500);
    const s = await p.evaluate(() => { const b = document.querySelector('.dy-wh .sh-body'), R = document.querySelector('.dy-wh-rules').getBoundingClientRect(), x = document.querySelector('.dy-wh .sh-x').getBoundingClientRect(), B = b.getBoundingClientRect(), c = document.querySelector('.dy-wh-close'); return { n: document.querySelectorAll('.dy-wh-rules li').length, rules: R.bottom <= B.bottom + 1 && R.top >= B.top - 1, x: x.top >= 0 && x.width >= 44, key: document.querySelector('.dy-wh-key').innerText, last: c === b.lastElementChild, ch: c.getBoundingClientRect().height, over: b.scrollWidth - b.clientWidth }; });
    ok(s.n === 8 && s.rules && s.x && /SAVE YOUR KEY/.test(s.key) && /gone for good/.test(s.key) && s.last && s.ch >= 44 && s.over <= 0, `HOW THE WEEK WORKS ${w} ${look}: eight lines (+ THE PLACE BONUS) without scrolling, SAVE YOUR KEY, × at the top + CLOSE at the foot`);
    if (w !== 430) await shot(p, `help-${w}-${look}`);
    await p.evaluate(() => document.querySelector('.dy-wh-close').click()); await sleep(500); ok(!(await p.$('.dy-wh')), 'CLOSE closes it');
    await p.evaluate(() => document.querySelector('.dy-help').click()); await p.waitForSelector('.dy-wh.is-in'); await p.keyboard.press('Escape'); await sleep(500); ok(!(await p.$('.dy-wh')), 'Esc too');
    await p.close();
  }
  // ================================================================ 3. the FRIENDS box
  p = await open(`${WEEK}&look=night&friends=1&open=freefall&rank=14`); await strips(p); await p.evaluate(() => { document.querySelector('.dy-scroll').scrollTop = 0; });
  const fr = await p.evaluate(() => ({ champ: !!document.querySelector('.dy-champ'), head: document.querySelector('.dy-wk-h').innerText, n: document.querySelectorAll('.dy-wk-race .dy-crow').length, me: document.querySelectorAll('.dy-wk-race .dy-crow.is-me').length, names: [...document.querySelectorAll('.dy-wk-race .vl-strip')].map(s => (s.querySelector('.vl-name, .vl-nm, b') || s).textContent.trim().slice(0, 14)), ranks: [...document.querySelectorAll('.dy-wk-race .dy-crow')].map(r => r.querySelector('.lb-rank svg') ? 'M' : r.querySelector('.lb-rank').innerText), open: document.querySelectorAll('.dy-wk-d.is-open .dy-crow').length }));
  ok(fr.champ && fr.head === 'THE RACE · YOUR FRIENDS' && fr.n === 4 && fr.me === 1 && fr.open === 4 && fr.ranks.join() === 'M,M,M,4TH', `FRIENDS: the champion banner stays; YOUR TABLE's race (${fr.n}) + the open daily's (${fr.open}) (${JSON.stringify(fr.ranks)})`);
  await shot(p, 'week-390-night-friends');
  await p.close();

  // ================================================================ 4. the other states
  p = await open(`${WEEK}&look=day&champ=0&rank=0&unplayed=freefall,drop`); await strips(p);
  const no = await p.evaluate(() => ({ champ: !!document.querySelector('.dy-champ'), join: (document.querySelector('.dy-wk-join') || {}).innerText, t: [...document.querySelectorAll('.dy-wk-you')].map(e => e.innerText) }));
  ok(!no.champ && /join the race/i.test(no.join) && no.t.every(x => x === 'NOT PLAYED'), `no champion yet = no banner; you not in it: ${no.join} · ${no.t.join(' ')}`);
  await p.close();
  p = await open(`${WEEK}&look=night&wk=empty`); await strips(p);
  ok(await p.evaluate(() => /NO POINTS YET THIS WEEK/.test(document.querySelector('.dy-wk-race').innerText) && [...document.querySelectorAll('.dy-wk-leader')].every(e => e.innerText === 'NO ONE YET')), 'an empty week: NO POINTS YET THIS WEEK · NO ONE YET');
  await tapRow(p, 'drop'); ok(await p.evaluate(() => /NO ONE HAS PLAYED THIS WEEK/.test(document.querySelector('.dy-wk-d.is-open').innerText)), '… an empty daily opens to a line');
  await p.close();
  p = await open(`${WEEK}&look=night&wk=down`);
  ok(await p.evaluate(() => /The week is resting/.test(document.querySelector('.dy-week').innerText)), '/api down: a quiet line, never a dead panel'); await p.close();
  p = await open(`${WEEK}&look=night`, { reduced: true }); await strips(p);
  ok(await p.evaluate(() => { document.querySelector('.dy-wk-d[data-id="drop"] .dy-wk-b').click(); return [...document.querySelectorAll('.dy-wk-d, .dy-wk-body')].every(e => e.getAnimations().filter(a => !(a instanceof CSSTransition)).length === 0) && document.querySelector('.dy-wk-d[data-id="drop"]').classList.contains('is-open'); }), 'reduced motion: the row is open at once'); await p.close();

  // ================================================================ 5. FIT — both looks, three phones; no layout jump as the cards land
  for (const [w, h] of [[375, 667], [390, 844], [430, 932]]) for (const look of ['night', 'day']) {
    p = await open(`${SIX}&tab=scores&look=${look}&rank=14`, { w, h });
    await p.evaluate(async () => { const { weekSample } = await import('/tests/integration/week-sample.js'); const P = Array.from({ length: 20 }, (_, i) => ({ id: `b${i}`, n: ['MAXIMILIANOS', 'NOVA', 'ROOK', 'KIM'][i % 4], cd: 'card-velvet', a: 'bolt', c: 'cyan', l: 9 + i })); window.__dyWeek = weekSample({ faces: P, me: { id: 'bme', n: 'AVA', l: 12 }, games: ['password', 'coastclear', 'drop', 'jaywalk', 'highrise', 'freefall'], rank: 14 }); });
    // the layout watched from the first paint: no row's place moves as the slim cards land
    const jump = await p.evaluate(async () => {
      [...document.querySelectorAll('.dy-scope-b')].find(b => b.textContent === 'THIS WEEK').click();
      const t0 = performance.now(); let first = null, worst = 0;
      while (performance.now() - t0 < 2500) { await new Promise(r => requestAnimationFrame(r)); const e = document.querySelector('.dy-wk-rows'); if (!e) continue; const y = e.getBoundingClientRect().top; if (first == null) first = y; else worst = Math.max(worst, Math.abs(y - first)); if (document.querySelector('.dy-wkl[data-strips]') && performance.now() - t0 > 1200) break; }
      return Math.round(worst * 10) / 10;
    });
    await strips(p); await tapRow(p, 'drop'); await strips(p);
    const f = await p.evaluate(() => {
      const sc = document.querySelector('.dy-scroll'), vis = e => e.getClientRects().length;
      const clip = [...document.querySelectorAll('.dy-champ-t, .dy-champ-w, .dy-champ-p, .dy-wk-h, .dy-wk-line, .dy-wk-name, .dy-wk-res, .dy-wk-you, .dy-scope-b, .dy-wk-lead, .dy-cscore')].filter(vis).filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth).map(e => e.innerText.slice(0, 30));
      const wrap = [...document.querySelectorAll('.dy-champ-t, .dy-wk-line, .dy-wk-name, .dy-wk-you')].filter(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects().length && e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).fontSize) * 1.9; }).map(e => e.innerText);
      const s = document.querySelector('.dy-scope').getBoundingClientRect(), b = document.querySelector('.dy-fbox').getBoundingClientRect();
      const tap = [...document.querySelectorAll('.dy-scope-b')].map(x => { const r = x.getBoundingClientRect(), c = getComputedStyle(x, '::after'); return Math.round(r.height - parseFloat(c.top) - parseFloat(c.bottom)); });
      return { over: sc.scrollWidth - sc.clientWidth, clip, wrap, one: Math.abs(s.top + s.height / 2 - b.top - b.height / 2) < 3 && s.right <= b.left + 1, tap, rows: Math.min(...[...document.querySelectorAll('.dy-wk-b')].map(x => x.getBoundingClientRect().height)), fb: b.height };
    });
    ok(f.over <= 0 && !f.clip.length && !f.wrap.length && f.one && Math.min(...f.tap) >= 44 && f.rows >= 44 && f.fb >= 44 && jump < 1, `FIT ${w}×${h} ${look}: the tabs + FRIENDS on one line, nothing clipped / wrapped, taps ≥ 44 (${f.tap.join('/')}), no jump (${jump} pt)${f.clip.length ? ` — CLIPPED ${f.clip.join(' | ')}` : ''}${f.wrap.length ? ` — WRAPPED ${f.wrap.join(' | ')}` : ''}${f.over > 0 ? ` — ${f.over} over` : ''}${f.one ? '' : ' — TWO LINES'}`);
    await shot(p, `fit-${w}-${look}`);
    await p.close();
  }
  for (const look of ['night', 'day']) { p = await open(`${WEEK}&look=${look}&open=freefall&see=0`, { dsf: 2 }); await strips(p); await shot(p, `week-open-${look}-1`); await p.evaluate(() => document.querySelector('.dy-wk-rows').scrollIntoView({ block: 'start' })); await sleep(400); await shot(p, `week-open-${look}-2`); await p.close(); }
  p = await open(`${WEEK}&look=day&rank=14`, { w: 1440, h: 900 }); await strips(p); await shot(p, 'week-1440-day'); ok(await p.evaluate(() => document.querySelector('.dy-champ').getBoundingClientRect().width <= 520), 'the desktop: the phone column'); await p.close();

  }
  if (PART !== 'rest') {
  // ================================================================ 5b. THE FINAL RACE (Dec 28): the gold box's margin + SEE THE FINAL RACE → last week's list
  const champ = p => p.waitForFunction(`!!document.querySelector('.dy-champ[data-strips]') && [...document.querySelectorAll('.dy-cards')].every(l => l.dataset.strips)`, { timeout: 40000, polling: 60 });   // (the BOX there: `strips` alone passes before the week's answer — seen on one core)
  const seeBox = p => p.evaluate(() => { const c = document.querySelector('.dy-champ'), R = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }, by = c.querySelector('.dy-champ-by'), see = c.querySelector('.dy-champ-see'), card = c.querySelector('.dy-champ-card'), pts = c.querySelector('.dy-champ-p');
    return { box: R(c), card: R(card), pts: R(pts), by: by && { ...R(by), t0: by.innerText, col: getComputedStyle(by).color, fs: getComputedStyle(by).fontSize }, see: see && { ...R(see), t0: see.innerText.replace(/\s+/g, ' '), rad: getComputedStyle(see).borderRadius, tag: see.tagName }, label: c.getAttribute('aria-label'), over: [...c.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > innerWidth).length }; });
  const seeSheet = async p => { await p.click('.dy-champ-see'); await p.waitForFunction(`!!document.querySelector('.dy-wf-sheet.is-in .dy-wkl[data-strips]')`, { timeout: 15000, polling: 60 }); await sleep(450); return readSheet(p); };
  const readSheet = p => p.evaluate(() => { const s = document.querySelector('.dy-wf-sheet'), rows = [...s.querySelectorAll('.dy-crow')], inside = document.querySelector('.dy-wf-sheet .sh-body').getBoundingClientRect(); return { title: s.querySelector('.sh-t b').innerText, week: s.querySelector('.sh-t small').innerText, n: rows.length, strips: s.querySelectorAll('.vl-strip').length, rank: rows.map(r => (r.querySelector('.lb-rank svg') ? 'M' : r.querySelector('.lb-rank').innerText.trim())), line: rows.map(r => r.querySelector('.lb-sub').innerText.trim()), foil: getComputedStyle(rows[0].querySelector('.lb-score')).webkitBackgroundClip + getComputedStyle(rows[0].querySelector('.lb-score')).backgroundImage.slice(0, 15), me: rows.map((r, i) => (r.classList.contains('is-me') ? [i, r.classList.contains('is-below'), getComputedStyle(r.querySelector('.lb-rank')).color, !!r.querySelector('.sb-me')] : null)).filter(Boolean), white: [...new Set(rows.filter(r => !r.classList.contains('is-me') && !r.querySelector('.lb-rank svg')).map(r => getComputedStyle(r.querySelector('.lb-rank')).color))], by: rows[1] && rows[1].querySelector('.dy-wf-by') ? getComputedStyle(rows[1].querySelector('.dy-wf-by')).color : null, out: (s.querySelector('.dy-wf-out') || {}).innerText || '', clip: [...s.querySelectorAll('.lb-score')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > inside.right).length + rows.filter(r => { const q = document.createRange(), k = r.querySelector('.lb-rank'); q.selectNodeContents(k); return !k.querySelector('svg') && q.getBoundingClientRect().right > r.querySelector('.vl-strip').getBoundingClientRect().left; }).length }; });
  const lastWeek = await (async () => { const [{ weekKey }, { weekBack }, { weekLabel }] = await Promise.all([import('../../js/core/week.js'), import('../../js/core/weekly.js'), import('../../js/daily/week-text.js')]); return weekLabel(weekBack(weekKey(Date.now()))); })();
  await Promise.all([[390, 844, 'night'], [402, 874, 'day'], [430, 932, 'night'], [375, 667, 'day'], [1440, 900, 'day']].map(async ([w, h, look]) => {
    const p = await open(`${WEEK}&look=${look}&fin=1`, { w, h }); await champ(p);
    const g = await seeBox(p);
    ok(g.by && g.by.t0 === 'WON BY 7 PTS' && g.by.fs === '15px' && Math.abs(g.by.t - g.pts.b - 9) < 1 && g.see && g.see.t0 === 'SEE THE FINAL RACE ›' && g.see.tag === 'BUTTON' && g.see.h >= 44 && Math.abs(g.see.w - g.card.w) < 1 && Math.abs(g.box.b - g.see.b - 8) < 1 && g.see.rad === '0px' && g.see.t >= g.card.b && !g.over, `THE GOLD BOX ${w} ${look}: "${g.by && g.by.t0}" under the points, "${g.see && g.see.t0}" ${g.see && Math.round(g.see.w)} × ${g.see && Math.round(g.see.h)}, clear of the card`);
    ok(/with 1204 PTS, won by 7 pts$/.test(g.label), `… said out loud: "${g.label}"`);
    const s = await seeSheet(p);
    ok(s.title === 'THE FINAL RACE' && s.week === lastWeek && s.n === 10 && s.strips === 10 && s.line[0] === 'WON · 1204 PTS' && /^textlinear-gradient/.test(s.foil) && s.line[1] === '1197 PTS · 7 BEHIND' && s.line[9] === '731 PTS · 473 BEHIND' && s.by === 'rgb(185, 182, 214)' && !s.clip, `THE SHEET ${w} ${look}: ${s.title} · ${s.week}, ten rows: ${s.line.slice(0, 2).join(' / ')}`);
    ok(s.rank.join() === 'M,M,M,4TH,5TH,6TH,7TH,8TH,9TH,10TH' && s.me.length === 1 && s.me[0][0] === 3 && s.me[0][2] === 'rgb(255, 111, 200)' && s.me[0][3] && s.white.join() === 'rgb(255, 255, 255)', `… the medals, 4TH to 10TH white, YOU lit + pink by day too (${JSON.stringify(s.me)})`);
    ok(!s.out && (await p.evaluate(() => window.__dyWfCalls)) === 1, '… one call'); await shot(p, `final-${w}-${look}`); await p.close();
  }));
  for (const [kind, by, want] of [['tie', 'TIED · GOT THERE FIRST', s => s.line[0] === 'WON · 1204 PTS' && s.line[1] === '1204 PTS · TIED' && s.line[2] === '1141 PTS · 63 BEHIND'], ['two', 'WON BY 7 PTS', s => s.n === 2 && s.me[0][0] === 1], ['14', 'WON BY 7 PTS', s => s.n === 11 && s.rank[10] === '14TH' && s.me[0][1] && s.line[10] === '311 PTS · 893 BEHIND'],
    ['out', 'WON BY 7 PTS', s => s.n === 10 && !s.me.length && s.out === 'YOU WEREN’T IN THIS RACE'], ['ahead', null, s => s.line[0] === 'WON · 1204 PTS' && s.line[1] === '1216 PTS' && !s.line.some(l => /BEHIND|TIED/.test(l))], ['first', 'WON BY 7 PTS', s => s.me[0][0] === 0], ['long', 'WON BY 7 PTS', s => !s.clip]]) {
    p = await open(`${WEEK}&look=night&fin=${kind}`); await champ(p); const g = await seeBox(p), s = await seeSheet(p);
    ok((g.by ? g.by.t0 : null) === by && want(s), `&fin=${kind}: ${g.by ? g.by.t0 : 'no margin'} · ${s.line.slice(0, 2).join(' / ')}${s.out ? ` · ${s.out}` : ''}`); await shot(p, `final-${kind}`); await p.close();
  }
  p = await open(`${WEEK}&look=night&fin=one`); await champ(p); let g1 = await seeBox(p); ok(!g1.by && !g1.see && Math.abs(g1.box.b - g1.pts.b - 16) < 1, 'one player alone: the box as it was, no gap'); await p.close();
  // the card's tap = the page, the button's = the sheet; a row's tap = that player's page, back = the sheet again; Esc, ×, the scrim; the live effects go with it
  p = await open(`${WEEK}&look=night&fin=1`); await champ(p); const live0 = await p.evaluate(() => window.__daily2.surfaces());
  await seeSheet(p); await p.click('.dy-wf-sheet .dy-crow:nth-of-type(2) .dy-card'); await p.waitForSelector('.vl-full.pp', { timeout: 10000 }); await sleep(500);
  ok(await p.evaluate(() => !document.querySelector('.dy-wp-sheet') && !window.__dyWpCalls), 'a row = that player’s page, never the points breakdown'); await shot(p, 'final-row-page');
  await p.keyboard.press('Escape'); await sleep(700); ok(await p.evaluate(() => !document.querySelector('.vl-full.pp') && !!document.querySelector('.dy-wf-sheet.is-in') && document.querySelectorAll('.dy-wf-sheet .dy-crow').length === 10), '… one step back: the sheet as it was');
  // (the tab behind repaints with a fresh answer: the sheet keeps its own cards)
  await p.evaluate(() => { [...document.querySelectorAll('.dy-fbox')][0].click(); }); await sleep(500); ok(await p.evaluate(() => document.querySelectorAll('.dy-wf-sheet .vl-strip').length === 10), 'the FRIENDS box changes nothing in the sheet');
  await p.keyboard.press('Escape'); await sleep(500); ok(!(await p.$('.dy-wf-sheet')) && (await p.evaluate(() => window.__daily2.surfaces())) <= live0, 'Esc closes it');
  await seeSheet(p); await p.click('.dy-wf-sheet .sh-x'); await sleep(500); ok(!(await p.$('.dy-wf-sheet')), '× closes it');
  await seeSheet(p); await p.evaluate(() => document.querySelector('.dy-wf-sheet .sh-scrim').click()); await sleep(500); ok(!(await p.$('.dy-wf-sheet')), 'the scrim closes it'); await p.close();
  // at once with a waiting line; no answer = a quiet line; the week over meanwhile = said, and the tab asks again
  p = await open(`${WEEK}&look=night&fin=1`); await champ(p); await p.evaluate(() => { window.__dyWfDelay = 1500; }); await p.click('.dy-champ-see'); await p.waitForSelector('.dy-wf-sheet.is-in');
  ok(await p.evaluate(() => document.querySelector('.dy-wf-body').getAttribute('aria-busy') === 'true' && document.querySelector('.dy-wf-body').innerText.trim() === '…'), 'the sheet opens at once, waiting'); await p.close();
  for (const [a, words] of [['down', 'Can’t load the final race. Try again in a minute.'], ['old', 'A new week has started.']]) {
    p = await open(`${WEEK}&look=day&fin=1&finans=${a}`); await champ(p); const n0 = await p.evaluate(() => window.__dyWeekCalls); await p.click('.dy-champ-see'); await p.waitForFunction(`!!document.querySelector('.dy-wf-body') && !document.querySelector('.dy-wf-body').hasAttribute('aria-busy')`, { timeout: 8000 }); await sleep(400);
    const r = await p.evaluate(() => [document.querySelector('.dy-wf-body').innerText.trim(), window.__dyWeekCalls]); ok(r[0] === words && r[1] === n0 + (a === 'old' ? 1 : 0), `${a}: "${r[0]}"${a === 'old' ? ', the week asked again' : ''}`); await p.close();
  }

  }
  if (PART !== 'final') {
  // ================================================================ 6. the two not-counting tickets + NEW DAILY BEST's foil rule
  for (const look of ['night', 'day']) {
    p = await open(`${SIX}&why=held:highrise,new:freefall,true:password&look=${look}`, { dsf: 2 }); await p.waitForFunction(`document.querySelectorAll('.dy-ticket .dy-rank').length === 6`, { timeout: 8000 });
    const t = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.dy-ticket')].map(e => [e.dataset.id, e.querySelector('.dy-rank').innerText])));
    ok(t.highrise === 'YOUR SCORE IS BEING CHECKED' && t.freefall === 'COUNTS FROM TOMORROW' && t.password === 'COUNTS FROM TOMORROW' && !/CHECKED|TOMORROW/.test(t.jaywalk), `${look}: held → ${t.highrise} · new → ${t.freefall} · an old boolean → ${t.password}`);
    await shot(p, `why-${look}`); await p.close();
    p = await open('state=swept&drop=1&dropst=done&jw=gold&hr=gold&ff=gold&gold=password,coastclear,drop&look=' + look, { dsf: 2 }); await p.waitForFunction(`document.querySelectorAll('.dy-ticket .dy-gold').length === 6`, { timeout: 8000 });
    const g = await p.evaluate(() => [...document.querySelectorAll('.dy-ticket .dy-gold')].map(e => { const c = getComputedStyle(e, '::after'), r = e.getBoundingClientRect(), x = document.createRange(); x.selectNodeContents(e); return { id: e.closest('.dy-ticket').dataset.id, t: e.innerText, h: c.height, bg: /gradient/.test(c.backgroundImage), w: Math.round(r.width - x.getBoundingClientRect().width), rad: parseFloat(getComputedStyle(e).borderTopLeftRadius) }; }));
    ok(g.length === 6 && g.every(x => x.t === 'NEW DAILY BEST' && x.h === '2px' && x.bg && Math.abs(x.w) <= 6 && x.rad === 0), `${look}: NEW DAILY BEST on all six, the 2 px foil rule the words' own width (${g.map(x => x.id).join(' ')})`);
    await shot(p, `gold-${look}`); await p.close();
  }

  // ================================================================ 7. the end screens here: THE DROP (card + bar) · THE PASSWORD · COAST CLEAR
  for (const look of ['night', 'day']) {
    p = await open(`view=drop&look=${look}`, { w: 375, h: 667, dsf: 2, ready: `!!document.querySelector('.dr-card .dr-back')` });
    await p.waitForFunction(`!!document.querySelector('.dr-card.is-bar')`, { timeout: 8000 });
    const bar = await p.evaluate(() => { const c = document.querySelector('.dr-card'), r = c.getBoundingClientRect(); return { r: [r.left, r.right], over: c.scrollWidth - c.clientWidth, b: [...c.querySelectorAll('.btn')].map(x => { const q = x.getBoundingClientRect(); return [x.innerText.trim(), Math.round(q.height), q.right <= r.right + 1]; }) }; });
    ok(bar.over <= 0 && bar.b.map(b => b[0]).join() === 'SHARE,BACK' && bar.b.every(b => b[1] >= 44 && b[2]) && bar.r[0] >= 0 && bar.r[1] <= 375, `THE DROP's bar at 375 ${look}: SHARE + BACK, 44 pt (${JSON.stringify(bar.b)})`);
    await sleep(700); await shot(p, `drop-bar-${look}`);   // (past its slide in)
    await p.evaluate(() => document.querySelector('.dr-card .dr-title').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await sleep(400);
    const E = await endsOf(p, '.dr-card'); ok(endsOk(E), `THE DROP's card ${look}: SHARE, then BACK TO THE DAILIES (${JSON.stringify(E && [E.s, E.k])})`);
    await shot(p, `drop-card-${look}`);
    await p.evaluate(() => document.querySelector('.dr-card .dr-back').click()); ok((await p.evaluate(() => window.__drop2.back)) === 2, '… BACK: the stamp comes down (onBack(true))');
    await p.close();
    for (const [file, q, root, tag, part] of [['password-preview.html', 'end=fail2&toggle=0', '.pw-endscr', 'THE PASSWORD', 'key'], ['coastclear-preview.html', 'end=clear&toggle=0', '.cc-end', 'COAST CLEAR', 'glass']]) {
      p = await open(`${q}&look=${look}`, { w: 375, h: 667, dsf: 2, file, ready: `!!document.querySelector('${root}.is-in .dy-endback')` }); await sleep(2200);
      const X = await endsOf(p, root); ok(endsMachine(X, part) && X.armed && X.k.b <= 667, `${tag} ${look} at 375×667: SHARE + BACK TO THE DAILIES as parts of the machine, on screen, open to a tap (${JSON.stringify(X && [X.s, X.k])})`);
      await shot(p, `${file.split('-')[0]}-end-${look}`);
      await p.evaluate(() => document.querySelector('.dy-endback').click()); ok((await p.evaluate(() => window.__back)) === 2, '… BACK: the stamp comes down');
      await p.close();
    }
  }
  }
} catch (e) { fails.push(`threw: ${e.message}`); console.log(e); } finally { await browser.close(); }
console.log(`\n${checks - fails.filter(f => !/^page error|^console|^threw/.test(f)).length} / ${checks} checks${fails.length ? ` — FAILED:\n  ${fails.join('\n  ')}` : ' — all green'}`);
process.exit(fails.length ? 1 : 0);
