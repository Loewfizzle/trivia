// THE OLD REDS (Nov 29) — THE END-BOARD's FRIENDS: the REAL shared block (ui/end-board.js) in the REAL podium frame (endboard-preview.html — its board
// read + YOUR TABLE answered by a fixture; never the live site):
//   · a friend's FIRST run after this phone's first read shows on the NEXT end screen (YOUR TABLE is read fresh at each mount) and on the tick's tap
//   · 4+ rows → the three-row window scrolls (the fades, your row in view, the page fixed)
//   · GLOBAL TOP 10 (THE FRIENDS FIX) — the same three-row window, the places, YOU in view or under it — keeps its ONE read a session · S10 (a new best re-reads YOUR TABLE) · a re-read waits for the finger
//   · ticked = "YOUR FRIENDS", unticked = "GLOBAL TOP 10" · nothing scrolls + no dead band at 375 × 667 · 390 × 844 · 430 × 932, every game with the block
//   node e2e-endboard.mjs "<browser>" [shots dir]      (scripts/serve.mjs on :5173)
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
import { planned } from './kit/planned.mjs';
planned('e2e-endboard', 999, () => pass + fail, { part: !!process.env.ONLY || !!process.env.GAMES });   // (BUG HUNT, Dec 22: an early end is a failure)
const [BROWSER, OUT] = process.argv.slice(2), BASE = process.env.E2E_BASE || 'http://localhost:5173';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean), on = k => !ONLY.length || ONLY.includes(k), GAMES = (process.env.GAMES || 'freefall,jaywalk,highrise,prism,overclock,sideways').split(',');   // (ONLY=friends,fit,short,safari · GAMES=freefall,prism · SIDEWAYS P5B: sideways)
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else fail++; console.log(`${c ? 'OK  ' : 'FAIL'} ${m}`); };
// (short: THE STANDALONE iPHONE whose page iOS laid out short of the screen — the phone, the app's window + its safe areas as they are, the page's own box
//  `short` pt less; alone = the home-screen app: its user agent + display mode)
async function open(q, { w = 390, h = 844, st = 47, sb = 34, short = 0, alone = false } = {}) {
  const p = await b.newPage();
  if (alone) {
    await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148');
    await p.evaluateOnNewDocument(() => { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true }); });
  }
  if (short) await p.evaluateOnNewDocument(n => { addEventListener('DOMContentLoaded', () => { const x = document.createElement('style'); x.textContent = `#stage{height:calc(100dvh - ${n}px) !important}`; document.head.append(x); }); }, short);
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((t, bb) => { addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `:root{--safe-t:${t}px !important;--safe-b:${bb}px !important}`; document.head.append(s); }); }, st, sb);
  await p.goto(`${BASE}/tests/integration/endboard-preview.html?${q}`, { waitUntil: 'load' });
  await p.waitForFunction('document.body.dataset.ready', { timeout: 60000 });
  return p;
}
const until = (p, js, ms = 8000) => p.waitForFunction(js, { timeout: ms }).then(() => true, () => false);

// ---- FRIENDS ONLY, fresh
if (on('friends')) {
  const p = await open('game=jaywalk&mode=solo&look=night&case=out&noxp=1&fr=1');
  await p.evaluate(() => {
    window.__n = { board: 0, table: 0 };
    const f = window.fetch; window.fetch = (u, o) => { const s = String((u && u.url) || u); if (s.includes('/api/board')) window.__n.board++; if (s.includes('/api/profile')) window.__n.table++; return f(u, o); };
    // a second end screen: the block mounted again, as the next podium does (the frame's own slot, its own destroy)
    window.__mount = async () => { const EB = await import('/js/ui/end-board.js'); const C = (await import('/js/games/jaywalk/index.js')); const old = document.querySelector('.final-eb'); if (window.__h) window.__h.destroy(); const el = document.createElement('div'); el.className = 'final-eb'; old.replaceWith(el); window.__h = EB.mountEndBoard(el, C.default ? (C.default.END_BOARD || C.END_BOARD) : C.END_BOARD, { solo: true, me: 'me' }); };
    window.__rows = () => [...document.querySelectorAll('.eb-list li')].map(x => (x.querySelector('.vl-name') || x).textContent.trim());
  });
  ok(await until(p, "document.querySelectorAll('.eb-list li').length === 3 && document.querySelector('.eb-k').textContent === 'YOUR FRIENDS'"), `ticked: the header reads YOUR FRIENDS over your table (${(await p.evaluate('__rows()')).join(' · ')})`);
  await p.evaluate(() => { const T = window.__ebFix.table; window.__ebFix.table = [...T.slice(0, 1), { n: 'NEWFRIEND', a: 'ghost', c: 'green', v: T[0].v - 1 }, { n: 'ZED', a: 'star', c: 'orange', v: T[0].v - 2 }, ...T.slice(1)]; });
  await p.evaluate('__mount()');
  ok(await until(p, "__rows().includes('NEWFRIEND') && __rows().length === 5"), `a friend's FIRST run after the first read is on the NEXT end screen, no reload (${(await p.evaluate('__rows()')).join(' · ')}; YOUR TABLE asked ${await p.evaluate('__n.table')}×)`);
  await new Promise(r => setTimeout(r, 500));
  const W = await p.evaluate(() => { const l = document.querySelector('.eb-list'), m = l.querySelector('li.is-me').getBoundingClientRect(), r = l.getBoundingClientRect(), f = document.querySelector('.final'); return { scroll: l.classList.contains('is-scroll') && l.scrollHeight > l.clientHeight + 20, up: l.classList.contains('is-up'), down: l.classList.contains('is-down'), meIn: m.top >= r.top - 2 && m.bottom <= r.bottom + 2, page: f.scrollHeight - f.clientHeight }; });
  ok(W.scroll && (W.up || W.down) && W.meIn && W.page <= 1, `5 rows: the three-row window scrolls (${JSON.stringify(W)}) — the fades, your row in view, the page fixed`);
  await p.evaluate(() => { const l = document.querySelector('.eb-list'); l.scrollTop = l.scrollHeight; });
  ok(await until(p, "document.querySelector('.eb-list').classList.contains('is-up') && !document.querySelector('.eb-list').classList.contains('is-down')"), 'scrolled to its end: the fade at the top alone');
  if (OUT) await p.screenshot({ path: `${OUT}/friends-window-390x844.png` });
  // the tick's tap reads again too; GLOBAL keeps its one read
  await p.tap('.eb-tick'); ok(await until(p, "document.querySelector('.eb-k').textContent === 'GLOBAL TOP 10' && document.querySelectorAll('.eb-list li').length === 10"), 'unticked: GLOBAL TOP 10');
  await p.evaluate(() => { window.__ebFix.table = [...window.__ebFix.table, { n: 'LATEONE', a: 'moon', c: 'cyan', v: 1 }]; });
  const n0 = await p.evaluate('__n.table'); await p.tap('.eb-tick');
  ok(await until(p, "__rows().includes('LATEONE')") && await p.evaluate('__n.table') === n0 + 1, 'the tick\'s tap reads YOUR TABLE fresh (one ask)');
  await p.tap('.eb-tick'); await until(p, "document.querySelector('.eb-k').textContent === 'GLOBAL TOP 10'"); await p.evaluate('__mount()'); await until(p, "document.querySelectorAll('.eb-list li').length === 10");
  ok(await p.evaluate('__n.board') <= 1, `GLOBAL TOP 10 keeps its ONE read a session (${await p.evaluate('__n.board')} more since the first)`);
  // S10 + the finger
  await p.tap('.eb-tick'); await until(p, "__rows().length === 6");
  await p.evaluate(() => { document.querySelector('.eb-list').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); window.__ebFix.table = window.__ebFix.table.filter(r => r.n !== 'ZED'); return import('/js/ui/end-board.js').then(EB => EB.newBests({ pbs: [{ b: 'jaywalk-solo', v: 999 }] })); });
  await new Promise(r => setTimeout(r, 500));
  const heldRows = (await p.evaluate('__rows()')).length;
  await p.evaluate(() => document.querySelector('.eb-list').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  ok(heldRows === 6 && await until(p, "!__rows().includes('ZED') && __rows().length === 5"), 'S10: a new best re-reads YOUR TABLE — and waits for the finger on the list');
  await p.close();
}
// ---- THE FRIENDS FIX (Nov 29) — GLOBAL TOP 10: the same window as YOUR FRIENDS, on every solo end screen with the block; a real finger scrolls it
const finger = async (p, sel, dy, hold = null) => {
  const cdp = p.__cdp || (p.__cdp = await p.createCDPSession()), [x, y] = await p.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel), pt = yy => [{ x, y: yy, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(y) });
  for (let k = 1; k <= 11; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(y + dy * k / 11) }); await new Promise(r => setTimeout(r, 16)); }
  if (hold) await hold();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const LIST = () => { const l = document.querySelector('.eb-list'), li = [...l.children], r = l.getBoundingClientRect(), gap = parseFloat(getComputedStyle(l).rowGap) || 0, c = li[0].querySelector('.vl-strip').getBoundingClientRect().height, me = li.find(x => x.classList.contains('is-me')), m = me && me.getBoundingClientRect(), f = document.querySelector('.final');
  return { n: li.length, k: document.querySelector('.eb-k').textContent, scroll: l.classList.contains('is-scroll'), rows: Math.round((r.height + gap) / (c + gap) * 10) / 10, top: Math.round(l.scrollTop), end: Math.round(l.scrollHeight - l.clientHeight), up: l.classList.contains('is-up'), down: l.classList.contains('is-down'), medals: li.filter(x => x.querySelector('.rk-medal')).length, nums: li.filter(x => !x.querySelector('.rk-medal')).map(x => x.querySelector('.eb-n').textContent),
    meIn: !!m && m.top >= r.top - 2 && m.bottom <= r.bottom + 2, mine: !!(me && me.querySelector('.vl-strip.sb-me')), you: document.querySelector('.eb-you').textContent, page: Math.max(f.scrollHeight - f.clientHeight, f.scrollTop, scrollY), avg: !!li[0].querySelector('.eb-av'), side: Math.max(...li.map(x => x.querySelector('.eb-v').getBoundingClientRect().right)) - innerWidth }; };
if (on('global')) for (const g of GAMES) {
  for (const [w, h, st, sb, looks] of [[375, 667, 20, 0, ['night']], [390, 844, 47, 34, ['night', 'day']], [402, 874, 62, 34, ['night']], [430, 932, 59, 34, ['night', 'day']]]) for (const look of looks) {
    const p = await open(`game=${g}&mode=solo&look=${look}&case=out&many=1&long=1`, { w, h, st, sb, alone: w === 402 });
    await until(p, "document.querySelectorAll('.eb-list li').length === 10"); await new Promise(r => setTimeout(r, 900));
    const A = await p.evaluate(LIST), roomOnly = false, noAvg = ['prism', 'overclock'].includes(g);   // (PRISM WRAP: a solo SCORE RUSH counts on its board — the YOU line · OC10: a verified solo OVERCLOCK QUICK run too — no game says ROOM MATCHES now)
    if (OUT) await p.screenshot({ path: `${OUT}/global-${g}-${look}-${w}x${h}-top.png` });
    await finger(p, '.eb-list', -90); await new Promise(r => setTimeout(r, 300)); const B = await p.evaluate(LIST);
    await p.evaluate(() => { const l = document.querySelector('.eb-list'); l.scrollTop = l.scrollHeight; }); await new Promise(r => setTimeout(r, 900)); const C = await p.evaluate(LIST);
    const live = await p.evaluate("document.querySelectorAll('.eb-list canvas').length");
    if (OUT) await p.screenshot({ path: `${OUT}/global-${g}-${look}-${w}x${h}-end.png` });
    ok(A.k === 'GLOBAL TOP 10' && A.n === 10 && A.scroll && A.rows === 3 && A.top === 0 && A.down && !A.up && A.medals === 3 && A.nums.join() === '4,5,6,7,8,9,10' && A.page <= 1 && A.side <= 0 && A.avg === !noAvg && (roomOnly ? A.you === 'THIS BOARD COUNTS ROOM MATCHES' : /^YOU · 12TH · /.test(A.you)),
      `${g} ${look} ${w}×${h}: GLOBAL TOP 10 in three rows (${A.n} rows, ${A.rows} in view, medals 1–3, ${A.nums.join(' ')}), no page scroll (${A.page}) · "${A.you}"`);
    ok(B.top > 30 && B.up && B.page <= 1 && C.up && !C.down && live <= 3, `… a finger scrolls it (${B.top} px), its end: the fade at the top alone · ${live} live strips`);
    await p.tap('.eb-tick'); await until(p, "document.querySelector('.eb-k').textContent === 'YOUR FRIENDS' && document.querySelectorAll('.eb-list li').length === 8"); await new Promise(r => setTimeout(r, 700)); const F = await p.evaluate(LIST);
    if (OUT) await p.screenshot({ path: `${OUT}/friends-${g}-${look}-${w}x${h}.png` });
    ok(F.scroll && F.rows === 3 && F.meIn && F.mine && F.page <= 1, `… ticked: YOUR FRIENDS in the same window, you in view (${F.n} rows, ${F.rows} in view)`);
    await p.close();
  }
  // YOU inside the ten → your row in view on open, THE YOU ROW's glow, no line · two rows → no scroll
  const p = await open(`game=${g}&mode=solo&look=night&case=mid`); await until(p, "document.querySelectorAll('.eb-list li').length === 10"); await new Promise(r => setTimeout(r, 700)); const M = await p.evaluate(LIST);
  if (OUT) await p.screenshot({ path: `${OUT}/global-${g}-night-390x844-me7.png` });
  ok(M.meIn && M.mine && M.top > 0 && M.up && M.down && (!M.you || /ROOM MATCHES/.test(M.you)), `${g}: you 7th → your row in view on open (scrolled ${M.top}), its glow, no YOU line`);
  // S10 + THE TAP WATCH: a new best while a finger pans the list (the browser's own pan) + during its momentum → never under the finger, then read
  let under = null; const before = await p.evaluate("document.querySelector('.eb-list li').dataset.x = 'kept'");
  await finger(p, '.eb-list', -60, async () => { await p.evaluate(b => import('/js/ui/end-board.js').then(EB => EB.newBests({ pbs: [{ b, v: 9 }] })), { freefall: 'freefall-solo', jaywalk: 'jaywalk-solo', highrise: 'highrise-solo', prism: 'prism-rush', overclock: 'overclock-quick', sideways: 'sideways-v13' }[g]); await new Promise(r => setTimeout(r, 500)); under = await p.evaluate("(document.querySelector('.eb-list li') || { dataset: {} }).dataset.x"); });
  ok(before && under === 'kept' && await until(p, "(document.querySelector('.eb-list li') || { dataset: {} }).dataset.x !== 'kept' && document.querySelectorAll('.eb-list li').length === 10"), `${g}: a new best under a panning finger re-reads only after it lifts + the list stands (${under})`);
  await p.close();
  const q = await open(`game=${g}&mode=solo&look=night&case=few`); await until(q, "document.querySelectorAll('.eb-list li').length === 2"); await new Promise(r => setTimeout(r, 400)); const N = await q.evaluate(LIST);
  ok(N.n === 2 && !N.scroll && !N.up && !N.down && N.page <= 1, `${g}: two rows on the board → two rows, no scroll`); await q.close();
}
// ---- OC9 — OVERCLOCK's MATCH on the block: 2 · 3 · 4 · 5 · 8 players (you last / you win) + the long names + its XP line, 375 × 667 up: nothing scrolls, nothing
// under the corner buttons' row, YOU from 4th down
if (on('match') && GAMES.includes('overclock')) for (const [w, h, st, sb] of [[375, 667, 0, 0], [375, 667, 20, 0], [390, 664, 0, 0], [375, 812, 50, 34], [390, 844, 47, 34], [402, 874, 62, 34], [430, 932, 59, 34], [1440, 900, 0, 0]]) for (const n of [2, 3, 4, 5, 8]) for (const c of ['out', 'top', ...(n === 2 || n === 8 ? ['co', 'zero'] : [])]) {
  const p = await open(`game=overclock&mode=match&look=night&case=${c === 'top' ? 'top' : 'out'}&n=${n}&long=1${c === 'co' || c === 'zero' ? `&${c}=1` : ''}`, { w, h, st, sb });
  await until(p, `document.querySelectorAll('.eb-list li').length === ${Math.min(3, n)}`); await new Promise(r => setTimeout(r, 500));
  const m = await p.evaluate(() => { const f = document.querySelector('.final'), l = [...document.querySelectorAll('.eb-list li')], R = e => e.getBoundingClientRect(), eb = R(document.querySelector('.final-eb')), list = R(document.querySelector('.eb-list')); return { scroll: f.scrollHeight - f.clientHeight, side: f.scrollWidth - f.clientWidth, you: document.querySelector('.eb-you').textContent, medals: document.querySelectorAll('.eb-list .rk-medal').length, rh: Math.round(R(l[0].querySelector('.vl-strip')).height), gap: Math.round(R(document.querySelector('.final-actions')).top - Math.max(list.bottom, R(document.querySelector('.eb-you')).bottom)), over: Math.round(list.top - R(document.querySelector('.oc-vic')).bottom), steps: document.querySelectorAll('.oc-vic-step, .podium').length, xp: document.querySelector('.final-xp').textContent.trim() }; });
  ok(m.scroll <= 0 && m.side <= 0 && m.steps === 0 && m.medals === (c === 'zero' || (c === 'co' && n === 2) ? 0 : Math.min(3, n)) && m.rh >= 46 && m.gap >= 0 && m.over > 0 && ((c === 'out' || c === 'co') && n > 3 ? new RegExp(`^YOU · ${n}TH · `).test(m.you) : !m.you), `overclock match ${w}×${h} (${st}/${sb}) ${n} players, ${{ top: 'you win', out: 'you last', co: 'CO-WINNERS', zero: 'NOBODY SCORED' }[c]}: no scroll (${m.scroll}) · ${m.medals} medals · cards ${m.rh} · "${m.you}" · XP "${m.xp}"`);
  if (OUT) await p.screenshot({ path: `${OUT}/oc-match-${c}-${n}-${w}x${h}${st ? '-safe' : ''}.png` });
  await p.close();
}
// ---- the stack fills the height: every game with the block
if (on('fit')) for (const g of GAMES) for (const mode of ['solo', 'match']) for (const [w, h, st, sb] of [[375, 667, 20, 0], [390, 844, 47, 34], [393, 852, 59, 34], [402, 874, 62, 34], [430, 932, 59, 34]]) for (const look of w === 390 ? ['night', 'day'] : ['night']) {
  const p = await open(`game=${g}&mode=${mode}&look=${look}&case=out${mode === 'match' ? '&noxp=1' : ''}`, { w, h, st, sb });
  await until(p, "document.querySelectorAll('.eb-list li').length >= 3"); await new Promise(r => setTimeout(r, 400));
  const m = await p.evaluate(() => { const f = document.querySelector('.final'), sc = f.closest('.pd-final') || f, R = s => document.querySelector(s).getBoundingClientRect(); const eb = R('.final-eb'), act = R('.final-actions'); return { scroll: Math.max(f.scrollHeight - f.clientHeight, sc.scrollHeight - sc.clientHeight), under: Math.round(innerHeight - R('.final-xp').bottom), gap: Math.round(act.top - eb.bottom), rh: Math.round(R('.eb-card .vl-strip').height) }; });
  ok(m.scroll <= 1 && m.under <= Math.max(sb - 10, 8) && m.under >= Math.min(sb, 13) && m.gap >= 0 && m.gap < 60 && m.rh >= 46 && m.rh <= 72, `${g} ${mode} ${look} ${w}×${h}: no scroll (${m.scroll}) · the last line ${m.under} pt off the screen's edge · cards ${m.rh} pt · ${m.gap} pt over the foot`);
  if (OUT) await p.screenshot({ path: `${OUT}/${g}-${mode}-${look}-${w}x${h}.png` });
  await p.close();
}
// ---- SIDEWAYS P5B — THE END SCREEN = FREEFALL's, in SAFARI WITH ITS TOOLBARS (390 × 650 · 402 × 690 · 430 × 746, no insets — the owner's real
// counted run scrolled there): nothing scrolls, the board right under the stats (no dead band over it), a NEW BEST too · FREEFALL beside it (the model)
if (on('safari')) for (const g of GAMES.filter(x => x === 'sideways' || x === 'freefall')) for (const mode of ['solo', 'match']) for (const [w, h] of [[390, 650], [402, 690], [430, 746]]) for (const best of mode === 'solo' ? ['', '&best=1'] : ['']) {
  const p = await open(`game=${g}&mode=${mode}&look=night&case=mid${best}`, { w, h, st: 0, sb: 0 });
  await until(p, "document.querySelectorAll('.eb-list li').length >= 3"); await new Promise(r => setTimeout(r, 500));
  const m = await p.evaluate(() => { const f = document.querySelector('.final'), R = s => document.querySelector(s).getBoundingClientRect(), body = R('.final-body'), eb = R('.final-eb'), act = R('.final-actions'), logo = document.querySelector('.sheet-kicker img'); return { scroll: f.scrollHeight - f.clientHeight, over: Math.round(eb.top - body.bottom), foot: Math.round(act.top - eb.bottom), logo: logo ? Math.round(logo.getBoundingClientRect().width) : 0, rh: Math.round(document.querySelector('.eb-card .vl-strip').getBoundingClientRect().height) }; });
  ok(m.scroll <= 1 && m.over >= 0 && m.over < 60 && m.foot >= 0 && m.foot < 60 && m.logo >= 170 && m.rh >= 46, `${g} ${mode}${best ? ' NEW BEST' : ''} SAFARI ${w}×${h}: no scroll (${m.scroll}) · the board ${m.over} pt under the stats · ${m.foot} pt over the foot · the logo ${m.logo} pt · cards ${m.rh} pt`);
  if (OUT) await p.screenshot({ path: `${OUT}/safari-${g}-${mode}${best ? '-best' : ''}-${w}x${h}.png` });
  await p.close();
}
// ---- THE FRIENDS FIX — THE DEAD BAND: the home-screen app's page laid out one status bar short of the screen → the frame runs to the screen's bottom (SOLO: the XP
// line; a match: its foot), nothing scrolls; a Safari tab + a page as tall as the screen are left alone
if (on('short')) for (const g of GAMES) for (const mode of ['solo', 'match']) for (const [w, h, st, sb] of [[393, 852, 59, 34], [402, 874, 62, 34], [430, 932, 62, 34]]) for (const look of w === 402 ? ['night', 'day'] : ['night']) {
  const m = {};
  for (const alone of w === 402 && mode === 'solo' ? [false, true] : [true]) {
    const p = await open(`game=${g}&mode=${mode}&look=${look}&case=out${mode === 'match' ? '&noxp=1' : ''}`, { w, h, st, sb, short: st, alone });
    await until(p, "document.querySelectorAll('.eb-list li').length >= 3"); await new Promise(r => setTimeout(r, 900));
    m[alone] = await p.evaluate(() => { const f = document.querySelector('.final'), sc = f.closest('.pd-final') || f, x = document.querySelector('.final-xp').getBoundingClientRect(); return { under: Math.round(innerHeight - x.bottom), scroll: Math.max(f.scrollHeight - f.clientHeight, sc.scrollHeight - sc.clientHeight), rh: Math.round(document.querySelector('.eb-card .vl-strip').getBoundingClientRect().height) }; });
    if (OUT) await p.screenshot({ path: `${OUT}/short-${g}-${mode}-${look}-${w}x${h}-${alone ? 'after' : 'before'}.png` });
    await p.close();
  }
  ok(m.true.under >= 13 && m.true.under <= 28 && m.true.scroll <= 1 && (!m.false || m.false.under > 60), `${g} ${mode} ${look} ${w}×${h}, the app's page ${st} pt short: the last line ${m.false ? `${m.false.under} → ` : ''}${m.true.under} pt off the screen's edge, no scroll (${m.true.scroll}) · cards ${m.false ? `${m.false.rh} → ` : ''}${m.true.rh} pt`);
}
await b.close();
console.log(`checks ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
