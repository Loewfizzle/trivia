// THE OLD REDS (Nov 29) — THE END-BOARD's FRIENDS: the REAL shared block (ui/end-board.js) in the REAL podium frame (endboard-preview.html — its board
// read + YOUR TABLE answered by a fixture; never the live site):
//   · a friend's FIRST run after this phone's first read shows on the NEXT end screen (YOUR TABLE is read fresh at each mount) and on the tick's tap
//   · 4+ rows → the three-row window scrolls (the fades, your row in view, the page fixed)
//   · GLOBAL TOP 3 keeps its ONE read a session · S10 (a new best re-reads YOUR TABLE) · a re-read waits for the finger
//   · ticked = "YOUR FRIENDS", unticked = "GLOBAL TOP 3" · nothing scrolls + no dead band at 375 × 667 · 390 × 844 · 430 × 932, every game with the block
//   node e2e-endboard.mjs "<browser>" [shots dir]      (scripts/serve.mjs on :5173)
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync } from 'node:fs';
const [BROWSER, OUT] = process.argv.slice(2), BASE = process.env.E2E_BASE || 'http://localhost:5173';
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else fail++; console.log(`${c ? 'OK  ' : 'FAIL'} ${m}`); };
async function open(q, { w = 390, h = 844, st = 47, sb = 34 } = {}) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((t, bb) => { addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `:root{--safe-t:${t}px !important;--safe-b:${bb}px !important}`; document.head.append(s); }); }, st, sb);
  await p.goto(`${BASE}/tests/integration/endboard-preview.html?${q}`, { waitUntil: 'load' });
  await p.waitForFunction('document.body.dataset.ready', { timeout: 60000 });
  return p;
}
const until = (p, js, ms = 8000) => p.waitForFunction(js, { timeout: ms }).then(() => true, () => false);

// ---- FRIENDS ONLY, fresh
{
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
  await p.tap('.eb-tick'); ok(await until(p, "document.querySelector('.eb-k').textContent === 'GLOBAL TOP 3' && document.querySelectorAll('.eb-list li').length === 3"), 'unticked: GLOBAL TOP 3');
  await p.evaluate(() => { window.__ebFix.table = [...window.__ebFix.table, { n: 'LATEONE', a: 'moon', c: 'cyan', v: 1 }]; });
  const n0 = await p.evaluate('__n.table'); await p.tap('.eb-tick');
  ok(await until(p, "__rows().includes('LATEONE')") && await p.evaluate('__n.table') === n0 + 1, 'the tick\'s tap reads YOUR TABLE fresh (one ask)');
  await p.tap('.eb-tick'); await until(p, "document.querySelector('.eb-k').textContent === 'GLOBAL TOP 3'"); await p.evaluate('__mount()'); await until(p, "document.querySelectorAll('.eb-list li').length === 3");
  ok(await p.evaluate('__n.board') <= 1, `GLOBAL TOP 3 keeps its ONE read a session (${await p.evaluate('__n.board')} more since the first)`);
  // S10 + the finger
  await p.tap('.eb-tick'); await until(p, "__rows().length === 6");
  await p.evaluate(() => { document.querySelector('.eb-list').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); window.__ebFix.table = window.__ebFix.table.filter(r => r.n !== 'ZED'); return import('/js/ui/end-board.js').then(EB => EB.newBests({ pbs: [{ b: 'jaywalk-solo', v: 999 }] })); });
  await new Promise(r => setTimeout(r, 500));
  const heldRows = (await p.evaluate('__rows()')).length;
  await p.evaluate(() => document.querySelector('.eb-list').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  ok(heldRows === 6 && await until(p, "!__rows().includes('ZED') && __rows().length === 5"), 'S10: a new best re-reads YOUR TABLE — and waits for the finger on the list');
  await p.close();
}
// ---- the stack fills the height: every game with the block
for (const g of ['freefall', 'jaywalk', 'highrise', 'prism', 'overclock']) for (const mode of g === 'overclock' ? ['solo'] : ['solo', 'match']) for (const [w, h, st, sb] of [[375, 667, 20, 0], [390, 844, 47, 34], [430, 932, 59, 34]]) for (const look of w === 390 ? ['night', 'day'] : ['night']) {
  const p = await open(`game=${g}&mode=${mode}&look=${look}&case=out${mode === 'match' ? '&noxp=1' : ''}`, { w, h, st, sb });
  await until(p, "document.querySelectorAll('.eb-list li').length === 3"); await new Promise(r => setTimeout(r, 400));
  const m = await p.evaluate(() => { const f = document.querySelector('.final'), sc = f.closest('.pd-final') || f, R = s => document.querySelector(s).getBoundingClientRect(); const eb = R('.final-eb'), act = R('.final-actions'); return { scroll: Math.max(f.scrollHeight - f.clientHeight, sc.scrollHeight - sc.clientHeight), under: Math.round(innerHeight - R('.final-xp').bottom), gap: Math.round(act.top - eb.bottom), rh: Math.round(R('.eb-card .vl-strip').height) }; });
  ok(m.scroll <= 1 && m.under <= Math.max(sb - 10, 8) && m.under >= Math.min(sb, 13) && m.gap >= 0 && m.gap < 60 && m.rh >= 46 && m.rh <= 72, `${g} ${mode} ${look} ${w}×${h}: no scroll (${m.scroll}) · the last line ${m.under} pt off the screen's edge · cards ${m.rh} pt · ${m.gap} pt over the foot`);
  if (OUT) await p.screenshot({ path: `${OUT}/${g}-${mode}-${look}-${w}x${h}.png` });
  await p.close();
}
await b.close();
console.log(`checks ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
