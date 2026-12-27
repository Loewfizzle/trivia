// THE HOTFIX PASS — PLAY NOW NEVER MOVES (docs/title.md "THE GAME CARD"): every game's pop-up, at 390 / 402 / 430 and on a screen too short for it: the sheet stands at its full height from
// its first frame, and nothing THE BOARD answers (three, two, one, no scores, an error, no signal, a slow line, a late YOU line) moves PLAY NOW by a pixel or changes the sheet's height.
//   node tests/integration/play-card.mjs "<chromium>" [--base http://localhost:5173] [--shots <dir>] [--only jaywalk,prism]      (serve.mjs --emu + the emulators; never the live site)
import puppeteer from './kit/puppeteer.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; };
const BASE = opt('base', 'http://localhost:5173'), SHOTS = opt('shots', ''), ONLY = opt('only', ''), sleep = ms => new Promise(r => setTimeout(r, ms));
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let made = 0, bad = 0; const ok = (c, what) => { made++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); }; planned('play-card', 30, () => made, { part: !!ONLY });
const b = await puppeteer.launch({ executablePath: A[0], headless: true });
const ctx = await b.createBrowserContext(), p = await noticeSeen(await ctx.newPage()), errs = []; p.on('pageerror', e => { if (!/ResizeObserver loop/i.test(e.message)) errs.push(e.message); });
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const slot = `pc${Date.now() % 10000}`; await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'BENNO', color: 'cyan', avatar: 'bolt' })); } catch { /* fine */ } }, slot);
// the two answers the card waits for are the test's own: { n rows | 'error' | 'offline', ms }
await p.evaluateOnNewDocument(() => {
  window.__ans = { n: 3, ms: 300, rank: 7, rms: 500 }; const real = window.fetch, json = o => new Response(JSON.stringify(o), { status: 200, headers: { 'content-type': 'application/json' } });
  const names = ['BILL THE LONG NAME', 'KIM', 'SAM'], cards = ['card-prism', null, 'card-founder'];
  window.fetch = async (u, o) => {
    const s = String((u && u.url) || u), W = window.__ans;
    if (/\/api\/board\?b=/.test(s)) { await new Promise(r => setTimeout(r, W.ms)); if (W.n === 'offline') throw new TypeError('Failed to fetch'); if (W.n === 'error') return new Response('{}', { status: 500 }); return json({ ok: true, rows: Array.from({ length: W.n }, (_, i) => ({ id: `t${i}`, n: names[i], a: 'bolt', c: 'cyan', l: 12 + i, cd: cards[i], rank: i + 1, v: 1234567 - i * 1000, av: 812.5 })), total: W.n }); }
    if (/\/api\/profile/.test(s) && o && /"action":"ranks"/.test(String(o.body || ''))) { await new Promise(r => setTimeout(r, W.rms)); if (W.rank === 'offline') throw new TypeError('Failed to fetch'); const id = JSON.parse(o.body).boards[0]; return json({ ok: true, m: 9, mm: 3, ranks: W.rank ? { [id]: { all: { rank: W.rank, v: 1230000 } } } : {} }); }
    return real(u, o);
  };
});
await p.goto(`${BASE}/?emu&slot=${slot}&city=2`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await p.waitForFunction("!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade.state.uid && !!window.__nsGameCard", { timeout: 90000 });
await p.waitForFunction("import('/js/identity.js').then(m => !!(m.loadMe() || {}).pid)", { timeout: 60000, polling: 300 });
const NO_BOARD = ['borderline', 'ccsolo', 'glowany'];      // (js/core/boards.js#BOARD_GAMES)
const games = ONLY ? ONLY.split(',') : await p.evaluate("import('/js/config.js').then(c => c.GAMES.filter(g => g.playable).map(g => g.id).concat('botblitz')).then(l => [...new Set(l)])");
// (a row may read 2 px over itself: the ink of a line set at its own height, as before)
/** the card opened, watched frame by frame until everything has landed: PLAY NOW's place in the sheet (the slide left out) + the sheet's height */
const watch = (id, ans) => p.evaluate(async (id, ans) => {
  window.__ans = ans; const api = await import('/js/profile/api.js'); api.clearBoardCache();
  const seen = [], mark = () => { const s = document.querySelector('.nd-card-sheet:not(.is-out)'), b = s && s.querySelector('.nd-card-actions .btn'); if (!b) return false; const P = s.querySelector('.sh-panel'), B = s.querySelector('.sh-body'), y = b.getBoundingClientRect().top - P.getBoundingClientRect().top; seen.push([Math.round(y * 5) / 5, P.offsetHeight, P.offsetTop, B.scrollTop]); return true; };
  window.__nsGameCard(id); const t0 = performance.now(), end = Math.max(ans.ms, ans.rms) + 900; let there = 0; mark();
  // (both answers on the screen, then 0.9 s more: a very slow phone takes seconds to load what draws the rows)
  const landed = () => { const s = document.querySelector('.nd-card-sheet:not(.is-out)'), y = s && s.querySelector('.nd-pv-you'); return !!s && !s.querySelector('.nd-pv-ph') && (ans.rank === 'offline' || !y || y.hidden || !!y.textContent); };
  while (performance.now() - t0 < end || !there || performance.now() - there < 900) { await new Promise(r => requestAnimationFrame(r)); mark(); if (!there && landed()) there = performance.now(); if (performance.now() - t0 > 60000) break; }
  const s = document.querySelector('.nd-card-sheet:not(.is-out)'), P = s.querySelector('.sh-panel'), B = s.querySelector('.sh-body'), b = s.querySelector('.nd-card-actions .btn'), r = b.getBoundingClientRect(), pr = B.getBoundingClientRect(), you = s.querySelector('.nd-pv-you'), top = s.querySelector('.nd-pv-top'), more = s.querySelector('.nd-pv-more'), wait = s.querySelector('.nd-pv-wait'), li = [...s.querySelectorAll('.nd-pv-top li:not(.nd-pv-ph):not(.nd-pv-wait)')];
  const box = top && top.getBoundingClientRect(), wr = wait && (() => { const g = document.createRange(); g.selectNodeContents(wait); return g.getBoundingClientRect(); })();
  return { places: [...new Set(seen.map(x => JSON.stringify(x)))], frames: seen.length, btn: b.textContent.trim(), inView: r.top >= pr.top && r.bottom <= pr.bottom + 0.5 && r.bottom <= innerHeight, h: P.offsetHeight, max: P.offsetTop >= 0 && P.getBoundingClientRect().bottom <= innerHeight, scrolls: B.scrollHeight > B.clientHeight + 1, rows: li.length, tall: li.map(l => Math.round(l.scrollHeight - l.clientHeight)), low: li.length ? box.bottom - li[li.length - 1].lastElementChild.getBoundingClientRect().bottom : null, ph: s.querySelectorAll('.nd-pv-ph').length, wait: wait && wait.textContent, off: wr && [wr.left + wr.width / 2 - box.left - box.width / 2, wr.top + wr.height / 2 - box.top - box.height / 2].map(Math.round), you: you && you.textContent, youWide: you ? you.scrollWidth - you.clientWidth : 0, more: !!more, board: !!s.querySelector('.nd-pv-board'), under: P.getBoundingClientRect().bottom - s.querySelector('.nd-card-help').getBoundingClientRect().bottom };
}, id, ans);
const shut = async () => { await p.evaluate("import('/js/ui/sheet.js').then(m => m.closeAllSheets())"); await sleep(340); };
const three = { n: 3, ms: 300, rank: 7, rms: 500 };
for (const [w, h] of [[390, 844], [402, 874], [430, 932], [390, 650], [402, 676]]) {
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(250);
  for (const id of games) {
    const r = await watch(id, three); if (SHOTS) await p.screenshot({ path: join(SHOTS, `${id}-${w}x${h}.png`) });
    if (NO_BOARD.includes(id)) { ok(r.places.length === 1 && !r.board && !r.ph && !r.wait && r.inView && r.max && (r.scrolls || Math.abs(r.under - 16) <= 1), `${w} × ${h} ${id}: no leaderboard, so none is shown: ${r.btn} stands still, the sheet ends ${r.under.toFixed(1)} pt under HOW TO PLAY${r.scrolls ? ' (scrolls inside)' : ''}`); await shut(); continue; }
    ok(r.places.length === 1 && r.rows === 3 && !r.ph && r.inView && r.max && r.tall.every(t => t <= 2) && r.low >= -0.5 && r.youWide <= 0, `${w} × ${h} ${id}: ${r.btn} stands still over ${r.frames} frames (${r.places.join(' → ')}), three rows, YOU "${r.you}", in view ${r.inView}, sheet ${r.h}, over its row ${r.tall}, left under ${r.low && r.low.toFixed(1)}, YOU over ${r.youWide}${r.scrolls ? ' (scrolls inside)' : ''}`); await shut();
  }
}
// what else can land — at the narrowest phone, on a card with an AVG line and one without
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(250);
for (const id of games.filter(g => ['jaywalk', 'overclock'].includes(g))) {
  const full = (await watch(id, three)).places[0]; await shut();
  for (const [name, ans, want] of [['no scores', { n: 0, ms: 200, rank: 0, rms: 100 }, 'No one yet — be the first.'], ['one score', { n: 1, ms: 200, rank: 1, rms: 300 }, null], ['two scores', { n: 2, ms: 200, rank: 0, rms: 300 }, null], ['an error', { n: 'error', ms: 200, rank: 0, rms: 300 }, 'COULDN’T LOAD THE BOARD'], ['no signal', { n: 'offline', ms: 10, rank: 'offline', rms: 10 }, 'COULDN’T LOAD THE BOARD'], ['a slow line', { n: 3, ms: 2500, rank: 7, rms: 1800 }, null]]) {
    const r = await watch(id, ans); if (SHOTS) await p.screenshot({ path: join(SHOTS, `${id}-${name.replace(/ /g, '-')}.png`) });
    ok(r.places.length === 1 && r.places[0] === full && !r.ph && (want ? r.wait === want && Math.abs(r.off[0]) <= 3 && Math.abs(r.off[1]) <= 3 : r.rows === ans.n), `${id}, ${name}: the same place + height (${r.places.join(' → ')}), ${want ? `"${r.wait}" in the middle (${r.off})` : `${r.rows} rows`}`); await shut();
  }
  const first = p.evaluate(async i => { window.__ans = { n: 3, ms: 4000, rank: 7, rms: 4000 }; (await import('/js/profile/api.js')).clearBoardCache(); window.__nsGameCard(i); }, id); await first; await sleep(700); if (SHOTS) await p.screenshot({ path: join(SHOTS, `${id}-waiting.png`) });
  const W = await p.evaluate("(() => { const li = [...document.querySelectorAll('.nd-card-sheet:not(.is-out) .nd-pv-ph')]; return li.map(l => l.offsetHeight); })()"); ok(W.length === 3, `${id}, waiting: three faint rows (${W.join(', ')} high)`); await shut();
}
// a screen far too short: the sheet at its most, PLAY NOW in view
await p.setViewport({ width: 667, height: 375, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(400);
for (const id of games.slice(0, 3)) { const r = await watch(id, three); ok(r.places.length === 1 && r.inView && r.scrolls, `667 × 375 ${id}: PLAY NOW in view ${r.inView}, still (${r.places.join(' → ')}), scrolls inside ${r.scrolls}`); if (SHOTS) await p.screenshot({ path: join(SHOTS, `${id}-sideways.png`) }); await shut(); }
ok(!errs.length, `no page error ${errs.slice(0, 3).join(' | ')}`);
console.log(bad ? `FAILED: ${bad} of ${made}` : `ALL ${made} OK`); await b.close(); process.exit(bad ? 1 : 0);
