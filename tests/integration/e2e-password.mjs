// THE PASSWORD — the daily end to end (PW1 + PW2 — docs/password.md; the emulators + `DAILY_TEST=1 node scripts/serve.mjs <port> --emu`):
//   node e2e-password.mjs "<browser>" ./shots-password        (env SHOTS=0, E2E_BASE=http://localhost:<port>; FAST=1 = the same path)
// The REAL view (password-daily.html) with THE API JUDGE against the REAL /api/daily: start → a refused non-word (no cost) → a miss → a
// refresh mid-door RESUMES the marks → a LOOK FLIP mid-guess (the typed letters stay, the glass the same, the painting in the other light) → THE FRONT DOOR cracked → THE DOOR
// REVEAL (the tag opens, the warm light, THE BACK ROOM's painting) → the screen torn down MID-REVEAL + rebuilt (THE BACK ROOM's board, the front door opened) → letters typed,
// torn down + rebuilt again (the row cleared) → THE BACK ROOM cracked → THE END SCREEN (the board + keyboard gone; YOU'RE IN · 4 GUESSES · both
// mini grids + words · SHARE · the countdown) + the server's score → ONE TRY (a reload lands on the end screen). A second phone: six misses →
// LOCKED OUT (the tag says it, no line under the grid, one mini grid + its word on the end screen), 206, THE BACK ROOM's word in no response.
// THE JAPANESE MORNING (Dec 27): DAN's whole run BY DAY (THE GARDEN → THE SHRINE → the end screen) with the look changed + changed back in every state — typed
// letters, a note, a guess the server has not answered, the flips, both washes, the shrine, the end screen — and EVE locked out by day, the look changed in the dusk.
// … and (run B) both FLIGHTS cut short by a TAP (GUS) and by an APP SWITCH (HAL): the end state stands at once, the keys work, the server's record is right, the background sound is gone after.
// DFIX1: THE SOUNDS start on the audio context after a trusted tap (the page installs the console's unlock), THE FIRST-TAP CATCH (a key's sound
// asked for before any gesture + a real tap within 400 ms → it still plays; no tap → nothing), the finish retried (no status line meanwhile).
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import { missOf } from './kit/off-by.mjs';
import { createHarness } from './kit/harness.mjs';
import { endsOf, endsMachine } from './kit/daily-ends.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { ref, val } from '../../api/_lib/fb.js';
import { pwDay, pwLists } from '../../api/_lib/pw.js';
import { streakDay } from '../../js/core/streak.js';
import { TAG_W, TAG_FONT } from '../../js/games/password/fit.js';
import { THEMES, FROM, themeOf } from '../../js/games/password/themes.js';
import { planned } from './kit/planned.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';

const H = await createHarness({ name: 'password', slot: 'pw', sizes: [[390, 844], [402, 874], [430, 932]] });
planned('e2e-password', 74, () => H.checks.length);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const { log, sleep, ok, shotAll, BASE, browser } = H;
const day = streakDay(Date.now());
// (THE TWO DAY LOOKS take turns, a day each: the names, the sounds + the background are the RUN's day's (themes.js#themeOf). PW_FROM=dYYYYMMDD = NORDHOUSE from that day on: both looks can be run on any day)
const TH = THEMES[themeOf(day, process.env.PW_FROM || FROM)], NH = TH.id === 'nordhouse', [N1, N2] = TH.names, BED = NH ? 'nhBed' : 'pwBed';
const [W1, W2] = (await pwDay(day)).words;   // (DM1: the day the server judges from — its stored pair / THE FROZEN SCHEDULE, never a formula)
const MISS = missOf(pwLists().answers, [W1, W2]);
log(`today ${day}: the miss word ${MISS} (the answers stay in this log's head only)`);

const openPhone = async (slot, name, look = '') => {
  const ctx = await browser.createBrowserContext();
  const page = await noticeSeen(await ctx.newPage());
  page.on('pageerror', e => H.errors.push(`${name} pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource/i.test(m.text())) H.errors.push(`${name}: ${m.text()}`); });
  await page.setViewport(H.VIEW);
  await page.goto(guardUrl(`${BASE}/tests/integration/password-daily.html?emu&slot=${slot}&name=${name}${look && `&look=${look}`}${process.env.PW_FROM ? `&from=${process.env.PW_FROM}` : ''}`, 'e2e-password'));
  await ready(page);
  return page;
};
/** THE EARLY DAY (the owner, Dec 27): the REAL app, the look's own clock set by hand (Detroit, Dec 28 — only what app.js#applyLook asks the time for; the server's day is the real one).
 *  AUTO at 6:30 am, the sun still down: TODAY in its night look → the run opens in THE GARDEN with no night picture ever asked for → BACK: TODAY's night again; then a run
 *  open at 3:59 am passes 4:00 with its letters typed; a saved NIGHT stays night */
async function earlyDay() {
  const at = (h, m) => Date.UTC(2026, 11, 28, h + 5, m), ctx = await browser.createBrowserContext(), pg = await noticeSeen(await ctx.newPage()), asked = []; let patched = 0;
  pg.on('pageerror', e => H.errors.push(`IVY pageerror: ${e.message}`));
  await pg.setViewport(H.VIEW); await pg.emulateTimezone('America/Detroit'); await pg.setBypassServiceWorker(true);
  await pg.evaluateOnNewDocument(t => { window.__lookNow = t; localStorage.setItem('na:pwivy:profile', JSON.stringify({ name: 'IVY', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, at(6, 30));
  await pg.setRequestInterception(true);
  pg.on('request', async r => {
    const u = new URL(r.url());
    if (/password\/.*(night|peep-|wheel-|knob-)/.test(u.pathname)) asked.push(u.pathname);
    if (u.origin !== new URL(BASE).origin || !/^\/(boot-bundle\.json|js\/app\.js)$/.test(u.pathname)) return r.continue().catch(() => {});
    const res = await fetch(u), src = await res.text(), out = src.replace(/lookMod\.(sunUpNow|earlyDay)\(serverNow\(\)/g, (_, f) => { patched++; return `lookMod.${f}((window.__lookNow)`; });
    r.respond({ status: 200, contentType: res.headers.get('content-type'), body: out }).catch(() => {});
  });
  await pg.goto(guardUrl(`${BASE}/?emu&slot=pwivy&daily=1`, 'e2e-password'));
  const look = () => pg.evaluate(() => document.body.dataset.look), wait = (js, what) => pg.waitForFunction(js, { timeout: 40000, polling: 50 }).catch(e => { throw new Error(`THE EARLY DAY — ${what}: ${e.message}`); });
  await wait(`!!document.querySelector('.dy-ticket[data-id="password"] .dy-play') && document.body.dataset.look`, 'TODAY');
  await wait(`document.body.dataset.look === 'night'`, "TODAY's night");
  ok(patched >= 2 && await look() === 'night', 'THE EARLY DAY, 6:30 am on AUTO (Detroit, Dec 28): TODAY wears its night, the sun still down');
  const open = async () => { await pg.evaluate(() => document.querySelector('.dy-ticket[data-id="password"] .dy-play').click()); await wait(`!!document.querySelector('.dy-run .pw-screen .gk-kb-key') && window.__password && window.__password.run() && !window.__password.busy() && !window.__password.state().moment`, 'the run'); };
  await pg.evaluate(() => { window.__lks = []; new MutationObserver(() => { const r = document.querySelector('.dy-run .pw-screen'); if (r && r.dataset.lk && window.__lks.at(-1) !== r.dataset.lk) window.__lks.push(r.dataset.lk); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-lk'] }); });
  await open(); await sleep(2500);   // (…past the early fetch of the next painting)
  const lks = await pg.evaluate(() => window.__lks.join());
  ok(await look() === 'day' && lks === 'day' && !asked.length, `…the run opens in THE GARDEN at once: never a night look on it (${lks}), not one night picture asked for (${asked.length ? asked.join(' ') : 'none'})`);
  await shotAll(pg, 'pw-11-early');
  await pg.click('.dy-run .dy-back');
  await wait(`!document.querySelector('.dy-run') && document.body.dataset.look === 'night'`, "BACK: TODAY's own look");
  ok(true, "…BACK: TODAY is in its own night look again");
  const clock = t => pg.evaluate(t => { window.__lookNow = t; window.dispatchEvent(new Event('ns-look')); }, t);   // (the app re-reads the look each minute: the same call)
  await clock(at(3, 59)); await open();
  ok(await look() === 'night', '…3:59 am: the run opens at NIGHT');
  await typeWord(pg, 'CRA'); await clock(at(4, 0));
  await wait(`document.body.dataset.look === 'day' && document.querySelector('.dy-run .pw-screen').dataset.lk === 'day' && !window.__password.state().moment`, '4:00');
  const typed = await pg.evaluate(() => window.__password.state().typed); await typeWord(pg, 'NE');
  ok([...typed].join('') === 'CRA' && [...await pg.evaluate(() => window.__password.state().typed)].join('') === 'CRANE', `…4:00: the run turns to DAY with its letters still typed, and the keys go on (${[...typed].join('')} → CRANE)`);
  await pg.evaluate(() => import('/js/games/kit/look.js').then(m => m.saveLook('night'))); await wait(`document.body.dataset.look === 'night'`, 'a saved NIGHT');
  await clock(at(6, 30)); await sleep(400);
  ok(await look() === 'night', '…a saved NIGHT wins at 6:30 am');
  await ctx.close();
}
const ready = page => page.waitForFunction(() => document.body.dataset.ready === '1' && window.__password && window.__password.run() && !window.__password.busy() && !window.__password.state().moment && document.querySelector('.pw-screen[data-lk]:not(.pw-bare)'), { timeout: 30000 });   // (…and its painting ON: on a slow core the screen is still BARE here (hidden), its look not yet put on)   // (LOOK PASS 2: + THE FRONT DOOR's peephole has opened)
const S = page => page.evaluate(() => window.__password.state());
const tap = async (page, k) => { await page.click(`.gk-kb-key[data-k="${k}"]`); await sleep(40); };
const typeWord = async (page, w) => { for (const ch of w) await tap(page, ch); };
const enter = page => page.click('.pw-kp .gk-go');   // (LOOK PASS 1: THE BRASS KEYPAD — ENTER is the wide key at the left end of the bottom row)
/** DFIX1 — the sounds that actually STARTED on the audio context (js/games/password/sfx.js#pwSfxPlayed — after the console's unlock-on-tap) */
const played = page => page.evaluate(() => import('/js/games/password/sfx.js').then(m => [...m.pwSfxPlayed(), ...m.nhSfxPlayed().map(x => ({ ...x, name: `nh-${x.name}` }))].map(x => x.name)));
const settle = page => page.waitForFunction(() => window.__password && !window.__password.busy() && !window.__password.state().reveal, { timeout: 20000 });
const marksOf = (page, row) => page.$$eval(`.pw-grid.is-cur .pw-row:nth-child(${row + 1}) .pw-tile`, ts => ts.map(t => (t.className.match(/is-(hit|near|miss)/) || [])[1] || '-'));
const doorsOf = page => page.$eval('.pw-tag', t => [t.dataset.d0, t.dataset.d1]);   // (THE LOOK REDO: THE DOOR TAG — each door's state + line in data-d0 / data-d1; its text is PAINTED)
// THE LOOK FLIP (CC2 Group 0 — the flake: a fixed 450 ms sleep read the colours mid-crossfade on a busy machine): flip, then wait on the REAL state —
// body[data-look] set, the painting for that look on (THE LOOK REDO — state().pic) and NO CSS transition still running inside
// the screen (the crossfade's end) — then read the settled values. Never a fixed sleep, never a timing window.
// (the BASELINE too: the tiles' own 0.3 s colour-in after a refresh's re-render was the flake — run 2 / 6 / 8 of 10 read the night colours mid-way)
const settled = page => page.waitForFunction(() => {
  const scr = document.querySelector('.pw-screen');
  return !!scr && !document.getAnimations().some(a => a.constructor.name === 'CSSTransition' && a.playState === 'running' && (!a.effect || !a.effect.target || scr.contains(a.effect.target)));
}, { timeout: 5000, polling: 'raf' });
const flipLook = async (page, look) => {
  await page.evaluate(l => { document.body.dataset.look = l; }, look);
  await page.waitForFunction(l => document.body.dataset.look === l && window.__password.state().pic.endsWith(`-${l}`), { timeout: 8000, polling: 'raf' }, look);   // (THE LOOK REDO: the painting for that look is on)
  await settled(page);
};
const endOf = page => page.evaluate(() => ({
  on: !!document.querySelector('.pw-endscr.is-in'), playGone: !!document.querySelector('.pw-play[hidden]') && !document.querySelector('.pw-play:not([hidden]) .gk-keyboard'),
  t: document.querySelector('.pw-end-t').textContent, n: (document.querySelector('.pw-end-n') || {}).textContent, time: (document.querySelector('.pw-end-time') || {}).textContent, line: (document.querySelector('.pw-end-line') || {}).textContent,
  inPanel: (() => { const r = document.querySelector('.pw-end-result').getBoundingClientRect(), b = document.querySelector('.pw-end-panel').getBoundingClientRect(), c = document.querySelector('.pw-end-plate').getBoundingClientRect(); return r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5 && [...document.querySelectorAll('.pw-end-key')].every(x => { const a = x.getBoundingClientRect(); return a.top > c.top && a.bottom < c.bottom; }); })(),
  grids: [...document.querySelectorAll('.pw-mini')].map(g => g.querySelectorAll('.pw-mini-row').length), letters: /[A-Z]/.test([...document.querySelectorAll('.pw-mini')].map(g => g.textContent).join('')),
  words: [...document.querySelectorAll('.pw-end-word')].map(b => b.textContent), share: !!document.querySelector('.pw-kp .pw-key.pw-share') && !!document.querySelector('.pw-kp .pw-key.dy-endback') && !document.querySelector('.pw-endscr .btn'),
  next: document.querySelector('.pw-tag').dataset.say || '', rec: document.querySelector('.pw-end-rec').textContent, glyph: /[⌫✓✕]|\p{Extended_Pictographic}/u.test(document.querySelector('.pw-screen').innerText),
}));

await H.run(async () => {
  await ref(`dly/password/${day}`).remove();   // a fresh day on the emulator
  // ---- THE JAPANESE MORNING: a whole run BY DAY, the look changed in every state. What must be true after a change, whatever was going on: the run is the same (the guesses, the
  // word in play, the letters typed, every mark), the painting + the tag are the new look's, and no moment is left half done.
  const byDay = async () => {
    const NAMES = { day: TH.names, night: ['THE FRONT DOOR', 'THE BACK ROOM'] };
    const snap = pg => pg.evaluate(() => { const s = window.__password.state(); return { g: s.guesses.join(), d: s.door, t: s.typed, m: [...document.querySelectorAll('.pw-grid.is-cur .pw-tile')].map(x => (x.className.match(/is-(hit|near|miss)/) || [])[1] || '-').join(' '), k: [...document.querySelectorAll('.pw-key[data-k]')].map(k => k.dataset.st || '-').join(' '), end: !!document.querySelector('.pw-endscr.is-in') }; });
    const inLook = async (pg, look) => { const s = await S(pg), n = NAMES[look][s.pic.startsWith('back') ? 1 : 0]; return s.pic.endsWith(`-${look}`) && !s.moment && (s.tag.startsWith('NEXT PASSWORD') || s.tag.startsWith(`${n} · `)) && await pg.evaluate(l => !document.querySelector(l === 'day' ? '.pw-pic[data-pic$="-night"]' : '.pw-pic[data-pic$="-day"]') && !document.querySelector('.pw-screen.is-wash, .pw-screen.is-cut'), look); };
    /** the look changed + changed back in a state at rest: nothing of the run moves */
    const thereAndBack = async (pg, what, from = 'day') => { const a = await snap(pg), to = from === 'day' ? 'night' : 'day'; await flipLook(pg, to); const b = await snap(pg), okB = await inLook(pg, to); await flipLook(pg, from); const c = await snap(pg), okC = await inLook(pg, from); ok(JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a) === JSON.stringify(c) && okB && okC, `${what}: the look changed + changed back, the run the same (${a.g} · "${a.t}"${okB && okC ? '' : ` · ${okB} ${okC} ${(await S(pg)).tag}`})`); };
    const moment = pg => pg.waitForFunction(() => !!window.__password.state().moment, { timeout: 12000, polling: 'raf' });
    /** … changed in the middle of something: the new look, whole, at once */
    const midway = async (pg, what, to, want) => { await flipLook(pg, to); await settle(pg); await pg.waitForFunction(() => !window.__password.state().moment, { timeout: 8000 }); const s = await snap(pg), l = await inLook(pg, to); ok(l && want(s), `${what}: straight to the end state in the new look (${s.g} · word ${s.d + 1}${s.end ? ' · the end screen' : ''}${l ? '' : ` · ${(await S(pg)).pic} ${(await S(pg)).tag}`})`); };
    const wrongDay = pwLists().answers.find(w => w !== W2 && w !== W1 && [...w].filter(c => W2.includes(c)).length >= 2) || MISS;
    const dan = async () => {
    const d = await openPhone('pw5', 'DAN', 'day');
    ok((await S(d)).pic === 'front-day' && (await S(d)).tag === `${N1} · 6 OF 6 LEFT` && await d.evaluate(() => !performance.getEntriesByType('resource').some(r => /password\/[^/]*(-night|peep|wheel|knob)[^/]*\.webp/.test(r.name))), `BY DAY (${TH.id}): ${N1} · 6 OF 6 LEFT; not one picture of the night was fetched`);
    await thereAndBack(d, 'an empty board');
    await typeWord(d, 'AB'); await thereAndBack(d, 'two letters typed'); for (let i = 0; i < 2; i++) await tap(d, '⌫');
    await typeWord(d, 'QZXWV'); await enter(d); await d.waitForFunction(() => document.querySelector('.pw-note.is-on'), { timeout: 3000 }); await thereAndBack(d, 'NOT IN THE LIST on screen'); for (let i = 0; i < 5; i++) await tap(d, '⌫');
    await typeWord(d, MISS); await enter(d); await midway(d, 'a guess the server has not answered yet', 'night', s => s.g === '1,0' && s.m.startsWith('miss miss miss miss miss')); await flipLook(d, 'day');
    ok((await S(d)).tag === `${N1} · 5 OF 6 LEFT`, `the tag by day after a miss: ${N1} · 5 OF 6 LEFT`);
    await typeWord(d, W1); await enter(d); await moment(d); await midway(d, 'word one solved, in the wash', 'night', s => s.g === '2,0' && s.d === 1 && /^(- ?)+$/.test(s.m)); await flipLook(d, 'day');
    ok((await S(d)).pic === 'back-day' && (await S(d)).tag === `${N2} · 6 OF 6 LEFT` && await d.evaluate(nh => nh || /^\d{4}-\d\d-\d\d$|^d\d{8}$/.test((document.querySelector('.pw-signs') || { dataset: {} }).dataset.day || ''), NH), `${N2} · 6 OF 6 LEFT${NH ? '' : ', the run\'s own day written on the posts'} (${await d.evaluate(() => (document.querySelector('.pw-signs') || { dataset: {} }).dataset.day)})`);
    await thereAndBack(d, 'word two, an empty board');
    await typeWord(d, wrongDay); await enter(d); await settle(d); await typeWord(d, 'LI'); await thereAndBack(d, 'word two, a guess judged + two letters typed'); for (let i = 0; i < 2; i++) await tap(d, '⌫');
    await shotAll(d, 'pw-08-shrine');
    await d.reload(); await ready(d); await d.waitForFunction(nh => window.__password.state().pic === 'back-day' && window.__inked === undefined && (window.__inked = nh || !!document.querySelector('.pw-signs').dataset.day, true), { timeout: 8000, polling: 'raf' }, NH); ok((await S(d)).pic === 'back-day' && (await S(d)).guesses.join() === '2,1' && (await S(d)).tag === `${N2} · 5 OF 6 LEFT` && await d.evaluate(() => window.__inked), `a refresh at word two: the same board${NH ? '' : ', the writing there at once'}`);
    const list = async () => [...new Set(await played(d))];
    await tap(d, 'A'); await tap(d, '⌫'); await typeWord(d, W2); await enter(d); await d.waitForFunction(() => document.querySelector('.pw-endscr.is-in') && window.__password.finished() === 'RECORDED' && !window.__password.state().moment && !window.__password.flight().length, { timeout: 15000 });   // (the win sounds as the end screen comes in: by the bonfire 2.6 s after the word)
    const eD = await endOf(d), sD = await list();
    ok(eD.t === 'WELCOME IN' && eD.playGone && eD.inPanel && eD.share && eD.words.join() === `${W1},${W2}` && /^NEXT PASSWORD IN /.test(eD.next) && (await val(`dly/password/${day}/r/${await d.evaluate(() => window.__daily.pid)}`)) === 4, 'word two solved, left alone: the end screen by day, the server\'s 4');
    ok((NH ? sD.includes('nh-win') && !sD.some(n => /^(gate|bell|koto|win-day)$/.test(n)) : sD.includes('bell') && sD.some(n => n === 'koto' || n === 'win-day') && !sD.some(n => /^nh-/.test(n))) && !sD.some(n => /^(wheel|vault|open|win-night|fail)$/.test(n)), `… to ${NH ? 'the station bell\'s chime' : 'the owner\'s bell + koto'}, nothing of the night's or the other look's (${sD.join(' · ')})`);
    await thereAndBack(d, 'the end screen'); await shotAll(d, 'pw-09-end-day'); await d.browserContext().close();
    };
    // EVE: BY NIGHT to word two, the vault's spin cut by DAY · FAY: locked out by day, the dusk cut by NIGHT
    const eve = async () => { const e = await openPhone('pw6', 'EVE', 'night'); await typeWord(e, W1); await enter(e); await moment(e); await midway(e, 'the night\'s doors opening', 'day', s => s.g === '1,0' && s.d === 1); await typeWord(e, W2); await enter(e); await moment(e); await midway(e, 'word two solved, in the wash', 'night', s => s.g === '1,1' && s.end);
    await thereAndBack(e, 'the end screen by night', 'night'); await e.browserContext().close(); };
    const fay = async () => { const f = await openPhone('pw7', 'FAY', 'day'); for (let i = 0; i < 5; i++) { await typeWord(f, MISS); await enter(f); await settle(f); } await typeWord(f, MISS); await enter(f); await f.waitForFunction(() => document.querySelector('.pw-tag').dataset.d0.startsWith('held:') && !document.querySelector('.pw-endscr.is-in'), { timeout: 12000, polling: 'raf' }); await midway(f, 'locked out, the dusk falling', 'night', s => s.g === '6,0' && s.end);
    await thereAndBack(f, 'LOCKED OUT\'s end screen', 'night'); await flipLook(f, 'day'); await sleep(1100); ok((await endOf(f)).t === 'LOCKED OUT' && (await S(f)).pic === 'front-day' && await f.evaluate(() => Number(getComputedStyle(document.querySelector('.pw-dusk')).opacity) > 0.2), 'locked out by day: the scene stays in the dusk under the end screen'); await shotAll(f, 'pw-10-locked-day'); await f.browserContext().close(); };
    // GUS + HAL: both flights, cut short in the middle by a tap / by leaving the app and coming back
    const cut = async (slot, name, how, go) => {
      const g = await openPhone(slot, name, 'day'), fly = () => g.waitForFunction(nh => (nh ? window.__password.flight().length > 0 : document.querySelector('.pw-screen').classList.contains('is-fly')), { timeout: 12000, polling: 'raf' }, NH);   // (a flight · the dissolve)
      await typeWord(g, W1); await enter(g); await fly(); await sleep(350); await go(g); await settle(g);
      const a = await S(g); await typeWord(g, 'AB'); const typed = (await S(g)).typed; for (let i = 0; i < 2; i++) await tap(g, '⌫');
      ok(a.pic === 'back-day' && a.door === 1 && !a.moment && typed === 'AB' && await g.evaluate(() => !/is-(fly|cut|wash|lit|melt)/.test(document.querySelector('.pw-screen').className) && !!window.__password.life()), `BY DAY, the first ${NH ? 'dissolve' : 'flight'} cut short by ${how}: ${N2} stands, the keys work`);
      await typeWord(g, W2); await enter(g); await fly(); await sleep(350); await go(g);
      await g.waitForFunction(() => document.querySelector('.pw-endscr.is-in') && window.__password.finished() === 'RECORDED' && !window.__password.state().moment, { timeout: 15000 });
      const e = await endOf(g); ok(e.t === 'WELCOME IN' && e.playGone && e.inPanel && (await val(`dly/password/${day}/r/${await g.evaluate(() => window.__daily.pid)}`)) === 2, `… the second flight cut short by ${how}: the end screen whole, the server's 2`);
      await g.evaluate(() => window.__suspend()); await sleep(100);
      ok(await g.evaluate(b => import('/js/games/password/bed.js').then(m => { const l = m[b].log(); return l.scene === null && !Object.keys(l.on).length && !l.hooked; }), BED), '… and left: no background sound goes on');
      await g.browserContext().close();
    };
    const away = async g => { const set = v => g.evaluate(x => { if (x) Object.defineProperty(document, 'visibilityState', { value: x, configurable: true }); else delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }, v); await set('hidden'); await sleep(250); await set(null); };
    await Promise.all([dan(), eve(), fay()]);
    await Promise.all([cut('pw8', 'GUS', 'a tap', g => g.mouse.click(6, 420)), cut('pw9', 'HAL', 'an app switch', away)]);
  };
  const dayRun = byDay().catch(e => ok(false, `BY DAY stopped: ${e.message}`));   // (beside the night's run: other phones, the same day's words)

  const p = await openPhone('pw0', 'ALICE');
  ok((await S(p)).guesses.join() === '0,0' && (await doorsOf(p)).join('|') === 'on:6 OF 6 LEFT|locked:' && !(await p.$('.pw-line')), 'START: an empty board, THE FRONT DOOR lit (6 OF 6 LEFT), THE BACK ROOM a dim outline with NO label — no status line, no pills');
  const names = await p.evaluate(() => import('/js/games/password/logic.js').then(m => m.DOOR_NAMES));
  ok(names.join('|') === 'THE FRONT DOOR|THE BACK ROOM' && (await S(p)).tag === 'THE FRONT DOOR · 6 OF 6 LEFT' && !/THE DOOR\b/.test(await p.$eval('.pw-screen', e => e.innerText + e.querySelector('.pw-tag').getAttribute('aria-label').toUpperCase())), 'THE RENAME: THE FRONT DOOR → THE BACK ROOM (never "THE DOOR") — the tag reads THE FRONT DOOR · 6 OF 6 LEFT');
  // (LOOK PASS 1 — THE BRASS KEYPAD, the owner's mock-up: ENTER + DEL the wide keys at the two ends of the bottom row; no ⌫ glyph anywhere)
  const kbx = await p.evaluate(() => { const r2 = document.querySelector('.pw-kp-r2'); return { row: [...r2.querySelectorAll('.pw-key')].map(k => k.dataset.k).join(''), back: document.querySelector('.pw-kp .is-back').textContent.trim(), go: document.querySelector('.pw-kp .gk-go').textContent.trim(), glyph: /[⌫✓✕]/.test(document.querySelector('.pw-screen').innerText), pill: [...document.querySelectorAll('.pw-screen *')].some(e => parseFloat(getComputedStyle(e).borderRadius) >= 100) }; });
  ok(kbx.row === 'GOZXCVBNM⌫' && kbx.back === 'DEL' && kbx.go === 'ENTER' && !kbx.glyph && !kbx.pill, `THE BRASS KEYPAD: ENTER · Z…M · DEL on the bottom row (${kbx.row}), no glyph icons, no capsule anywhere on the screen`);
  // THE LOOK REDO — THE DOOR TAG (the owner: its text ≥ 13 pt, the still's tag): painted on its canvas — the drawn size + whether it fitted
  //  are the painter's own (data-px · data-fit), at 390 / 402 / 430
  for (const [w, hgt] of [[390, 844], [402, 874], [430, 932]]) {
    await p.setViewport({ ...H.VIEW, width: w, height: hgt });
    // (BIGGER TILES: the tag's width + its text = fit.js's — the redo2 still's 222 pt at 430, 13.33-pt text, never under 13)
    await p.waitForFunction((x, TW, TF) => { const t = document.querySelector('.pw-tagbox'); return t && Math.abs(t.getBoundingClientRect().width - TW * Math.min(1, x / 430) * Math.max(1, 13 / (TF * Math.min(1, x / 430)))) < 3; }, { timeout: 5000, polling: 'raf' }, w, TAG_W.front, TAG_FONT);
    const tg = await p.$eval('.pw-tag', e => ({ px: Number(e.dataset.px), fit: e.dataset.fit === '1' }));
    ok(tg.px >= 13 && tg.fit, `${w} wide: THE DOOR TAG's text ${tg.px} pt (≥ 13), on its one line`);
  }
  await p.setViewport(H.VIEW);
  await shotAll(p, 'pw-01-empty');

  // ---- a word that isn't one: refused on the phone's pre-check, NOTHING written; a non-word past the pre-check is refused by the server the same way
  await typeWord(p, 'QZXWV'); await enter(p);
  await p.waitForFunction(() => document.querySelector('.pw-note.is-on') && /NOT IN THE LIST/.test(document.querySelector('.pw-note').textContent), { timeout: 3000 });
  ok((await S(p)).guesses.join() === '0,0' && (await S(p)).typed === 'QZXWV', 'REFUSED: "NOT IN THE LIST", the row shakes, nothing counted (the letters stay to fix)');
  for (let i = 0; i < 5; i++) await tap(p, '⌫');
  const srv = await p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'guess', game: 'password', word: 'ZZZZZ' }).then(() => 'ok', e => e.code)));
  ok(srv === 'not_a_word' && (await val(`dly/password/${day}/p/${await p.evaluate(() => window.__daily.pid)}`)) === null, 'the server refuses a non-word too (422 not_a_word) — nothing stored');

  // ---- a miss, judged by the server: five sunken tiles, the keys dimmed
  await typeWord(p, MISS); await enter(p); await settle(p);
  { const st = await S(p), mk = await marksOf(p, 0); ok(st.guesses.join() === '1,0' && mk.every(m => m === 'miss'), `a miss judged on the server: ${MISS} → five MISS tiles (guesses ${st.guesses.join()}, marks ${mk.join(' ')})`); }
  const snd1 = await played(p);
  ok(['tap', 'back', 'refuse', 'submit', 'flip'].every(n => snd1.includes(n)) && !snd1.includes('miss'), `THE SOUNDS (LOOK PASS 2 — the owner's picks) start on the audio context after the first trusted tap's unlock; a ruled-out tile lands silent: ${[...new Set(snd1)].join(' · ')}`);
  ok((await p.$$eval('.gk-kb-key[data-st="miss"]', ks => ks.length)) === 5 && (await doorsOf(p))[0] === 'on:5 OF 6 LEFT', 'the five keys dimmed; the door says 5 OF 6 LEFT');
  const pid = await p.evaluate(() => window.__daily.pid);
  const rec1 = await val(`dly/password/${day}/p/${pid}`);
  ok(rec1 && rec1.g && rec1.g[0] && rec1.g[0][0] === MISS && !JSON.stringify(rec1).includes('miss'), 'the server keeps the WORD only (no marks, no answer)');

  // ---- a refresh mid-door resumes: the same row, the same marks, from the server
  await p.reload(); await ready(p);
  ok((await S(p)).guesses.join() === '1,0' && (await marksOf(p, 0)).every(m => m === 'miss') && (await S(p)).typed === '', 'REFRESH mid-door → the run resumes from the server (the marks back, the typed row empty)');

  // ---- THE LOOK FLIP mid-guess (PW2 — the console sets body[data-look]; the game re-themes live): the typed letters stay, the tiles change colour
  await typeWord(p, 'AB');
  await settled(p);
  // (LOOK PASS 1 — the owner: the SAME marks by day + night, only the scene's light changes: the glass is the same, the brass + the scene's picture change)
  // (THE LOOK REDO: the painting changes with the look — the tiles move into ITS slots; the glass + its marks stay the same)
  const lookOf = () => p.evaluate(() => ({ glass: [...document.querySelectorAll('.pw-grid.is-cur .pw-tile')].map(t => t.className.replace('pw-tile', '').trim() + t.textContent).join('|'),   // (the MARKS: by day the glass is the approved screens' own)
    brass: window.__password.state().pic, sign: document.querySelector('.pw-sign').textContent }));
  const night = await lookOf();
  await flipLook(p, 'day');
  const dayLook = await lookOf();
  ok((await S(p)).typed === 'AB' && dayLook.glass === night.glass && night.brass === 'front-night' && dayLook.brass === 'front-day' && dayLook.sign === 'THE PASSWORD', `LOOK FLIP mid-guess → DAY: the letters stay (AB), the marks the SAME, the painting by day (${dayLook.brass}), the name THE PASSWORD`);
  await shotAll(p, 'pw-02-day', [[390, 844]]);
  const backNight = await flipLook(p, 'night').then(() => lookOf()).then(v => v.glass === night.glass && v.brass === night.brass, () => false);
  ok(backNight && (await S(p)).typed === 'AB', 'and back to NIGHT (the ~0.3 s crossfade settled), the letters still there');
  for (let i = 0; i < 2; i++) await tap(p, '⌫');

  // ---- THE FRONT DOOR cracked → THE DOOR REVEAL; torn down MID-REVEAL (the room starts a game) → rebuilt on THE BACK ROOM's board
  await typeWord(p, W1); await enter(p);
  await p.waitForFunction(() => window.__password.state().reveal && document.querySelector('.pw-tag').dataset.d0.startsWith('open:'), { timeout: 8000 });
  ok((await S(p)).door === 1 && (await S(p)).reveal, 'THE FRONT DOOR cracked → the reveal: the tag says it is open (the run already on door 2)');
  await shotAll(p, 'pw-03-reveal', [[390, 844]]);
  await p.evaluate(() => window.__suspend());
  ok(!(await p.$('.pw-grid')) && !(await p.evaluate(() => !!window.__password)), 'SUSPENDED mid-reveal: the screen is gone');
  await p.evaluate(() => window.__resume()); await ready(p);
  ok((await S(p)).door === 1 && !(await S(p)).reveal && (await doorsOf(p)).join('|') === 'open:2 GUESSES|on:6 OF 6 LEFT' && (await marksOf(p, 0)).every(m => m === '-'), 'RESUMED mid-reveal → THE BACK ROOM\'s empty board, THE FRONT DOOR opened (2 GUESSES), THE BACK ROOM lit (6 OF 6 LEFT)');

  // ---- a wrong guess on door 2, then letters typed + the screen torn down → rebuilt: the row cleared, the door kept
  const wrong2 = pwLists().answers.find(w => w !== W2 && [...w].filter(c => W2.includes(c)).length >= 2 && !W1.includes(w[0])) || MISS;
  await typeWord(p, wrong2); await enter(p); await settle(p);
  const m2 = await marksOf(p, 0);
  ok((await S(p)).guesses.join() === '2,1' && m2.some(m => m === 'hit' || m === 'near'), `door 2's first guess judged (${m2.join(' ')})`);
  await typeWord(p, 'LI');
  await p.evaluate(() => window.__suspend());
  await p.evaluate(() => window.__resume()); await ready(p);
  const after = await S(p);
  ok(after.door === 1 && after.guesses.join() === '2,1' && after.typed === '' && (await marksOf(p, 0)).join() === m2.join() && (await p.$$eval('.pw-grid.is-cur .pw-tile.is-typed', t => t.length)) === 0, 'torn down with letters typed → RESUMED: the same door + guess, the marks back, the unsent letters CLEARED');
  await shotAll(p, 'pw-04-door2');

  // ---- THE BACK ROOM cracked → the short reveal → THE END SCREEN, the server's score
  await typeWord(p, W2); await enter(p);
  await p.waitForFunction(() => document.querySelector('.pw-endscr.is-in'), { timeout: 12000 });
  await p.waitForFunction(() => window.__password.finished() === 'RECORDED', { timeout: 10000 });
  const end = await endOf(p);
  ok(end.on && end.playGone, 'THE END SCREEN: the board + the keyboard are GONE');
  ok(end.t === 'WELCOME IN' && end.n.trim() === '4GUESSES' && /^\d+:\d\d$/.test(end.time) && end.grids.join() === '2,2' && !end.letters && end.words.join() === `${W1},${W2}`, `WELCOME IN · 4 GUESSES · the time · two mini grids (no letters) · both words (${end.words.join(' · ')})`);
  ok(end.inPanel && end.rec === '', 'the result sits in the painted panel, SHARE + BACK on the plate; no status text');
  ok(end.share && /^NEXT PASSWORD IN \d+:\d\d:\d\d$/.test(end.next) && !end.glyph, `SHARE + BACK TO THE DAILIES (the lit one); the countdown ticks on the door tag (${end.next}); no glyph icons`);
  { const E = await endsOf(p, '.pw-endscr'); ok(endsMachine(E, 'key'), `THE END: SHARE, then BACK TO THE DAILIES, two wide keys on the plate (${JSON.stringify(E && [E.s, E.k])})`); }
  ok((await val(`dly/password/${day}/r/${pid}`)) === 4, 'the server scored it from ITS record: 4 (2 + 2 guesses)');
  ok((await doorsOf(p)).join('|') === 'open:2 GUESSES|open:2 GUESSES', 'the tag: both doors open (THE BACK ROOM · 2 GUESSES)');
  const snd2 = await played(p);
  ok(['flip', 'hit', 'open', 'wheel', 'vault'].every(n => snd2.includes(n)) && snd2.some(n => /^win-(night|day)$/.test(n)), `the crack's sounds (LOOK PASS 2): the flips + hits, the door's edge lighting, the vault wheel's clicks + its spin, the look's sting (${[...new Set(snd2)].filter(n => /flip|hit|near|open|wheel|vault|win/.test(n)).join(' · ')})`);
  await shotAll(p, 'pw-05-crack');
  await flipLook(p, 'day');
  ok(!!(await p.$('.pw-endscr.is-in')) && (await endOf(p)).n.trim() === '4GUESSES', 'a look flip ON the end screen: the screen stands');
  await shotAll(p, 'pw-05-crack-day', [[390, 844]]);
  await flipLook(p, 'night');
  await H.cleanText(p, 'the result', '.pw-screen');

  // ---- ONE TRY: a reload lands on the end screen; a guess is refused
  await p.reload(); await ready(p);
  await p.waitForFunction(() => document.querySelector('.pw-endscr.is-in'), { timeout: 8000 });
  ok((await S(p)).done && (await endOf(p)).playGone, 'ONE TRY: a reload shows the end screen (no board, no keys)');
  const again = await p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'guess', game: 'password', word: 'ABOUT' }).then(() => 'ok', e => e.code)));
  ok(again === 'finished', 'a guess after the run: 409 finished');

  // ---- a second phone: THE FRONT DOOR HELD (six misses) → 206, THE BACK ROOM never opened, its word in no response
  const p2 = await openPhone('pw1', 'BOB');
  // (THE SERVER-REVIEW PASS — THE ANSWER GATE: a profile made TODAY never gets a shut door's word while the day is open — BOB is a COUNTING
  //  profile (made a week ago) so his end screen shows it; CAL below is today's and doesn't)
  await ref(`ppriv/${await p2.evaluate(() => window.__daily.pid)}/at`).set(Date.now() - 7 * 864e5);
  const leaks = [];
  p2.on('response', async r => { if (r.url().includes('/api/daily')) { try { const t = await r.text(); if (t.includes(`"${W2}"`)) leaks.push(t.slice(0, 80)); } catch { /* */ } } });
  for (let i = 0; i < 5; i++) { await typeWord(p2, MISS); await enter(p2); await settle(p2); }
  await typeWord(p2, MISS); await enter(p2);
  await p2.waitForFunction(() => document.querySelector('.pw-tag').dataset.d0.startsWith('held:'), { timeout: 8000 });
  const heldBeat = await p2.evaluate(() => ({ line: !!document.querySelector('.pw-reveal'), held: /HELD/.test(document.querySelector('.pw-screen').innerText), end: !!document.querySelector('.pw-endscr.is-in') }));
  ok(!heldBeat.line && !heldBeat.held && !heldBeat.end && (await doorsOf(p2))[0] === 'held:LOCKED OUT', 'BOB: THE FRONT DOOR locked — the tag says LOCKED OUT; NO line under the grid, no "HELD" anywhere (DFIX1)');
  await shotAll(p2, 'pw-06-held', [[390, 844]]);
  await p2.waitForFunction(() => document.querySelector('.pw-endscr.is-in') && window.__password.finished() === 'RECORDED', { timeout: 12000 });
  const end2 = await endOf(p2);
  ok(end2.t === 'LOCKED OUT' && end2.n == null && /^6 GUESSES · \d+:\d\d$/.test(end2.line) && end2.grids.join() === '6' && end2.words.join() === W1 && (await doorsOf(p2)).join('|') === 'held:LOCKED OUT|locked:', 'THE END SCREEN: LOCKED OUT (no big number — one small line: 6 GUESSES · the time) · ONE mini grid + its word · THE FRONT DOOR reads LOCKED OUT, THE BACK ROOM dim with no label');
  ok(!/HELD|RECORD/.test(await p2.$eval('.pw-endscr', e => e.textContent)), 'no HELD, no status text anywhere on the end screen');
  { // THE ANSWER GATE on the real screen: CAL, a profile made today, locked out at THE FRONT DOOR → the end screen with NO word, nothing in any answer
    const p3 = await openPhone('pw3', 'CAL'), seen = [];
    p3.on('response', async r => { if (r.url().includes('/api/daily')) { try { const t = await r.text(); if (t.includes(`"${W1}"`) || t.includes(`"${W2}"`)) seen.push(t.slice(0, 80)); } catch { /* */ } } });
    for (let i = 0; i < 5; i++) { await typeWord(p3, MISS); await enter(p3); await settle(p3); }
    await typeWord(p3, MISS); await enter(p3);
    await p3.waitForFunction(() => document.querySelector('.pw-endscr.is-in') && window.__password.finished(), { timeout: 15000 });
    const end3 = await endOf(p3);
    ok(end3.t === 'LOCKED OUT' && end3.grids.join() === '6' && !end3.words.filter(Boolean).length && !seen.length, `THE ANSWER GATE: a same-day profile locked out — its grid, NO word on the end screen or in any answer (${end3.words.join() || 'none'})`);
    await p3.browserContext().close();
  }
  ok((await val(`dly/password/${day}/r/${await p2.evaluate(() => window.__daily.pid)}`)) === 206 && leaks.length === 0, 'the server: 206; THE BACK ROOM\'s word was in NO response to BOB');
  const fit = await p2.evaluate(() => { const e = document.querySelector('.pw-end-t'); return { fits: e.scrollWidth <= e.clientWidth + 1, size: getComputedStyle(e).fontSize }; });
  ok(fit.fits && fit.size === (await p.$eval('.pw-end-t', e => getComputedStyle(e).fontSize)), `LOCKED OUT fits its line at the same size + weight as WELCOME IN (${fit.size})`);
  await shotAll(p2, 'pw-07-fail1');
  await H.cleanText(p2, 'the door held', '.pw-screen');
  ok((await played(p2)).includes('fail'), 'the LOCKED OUT sound');

  // ---- DFIX1 — THE FIRST-TAP CATCH (iOS: the keys fire on pointerdown, the audio unlocks on the later touchend): a key's sound asked for with NO
  // gesture yet, then a real tap 120 ms later unlocks it → the held sound still plays; asked for with no tap at all → it never plays
  {
    const pg = await noticeSeen(await browser.newPage());
    await pg.setViewport(H.VIEW);
    await pg.goto(guardUrl(`${BASE}/tests/integration/password-preview.html?toggle=0`, 'e2e-password'));
    await pg.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 30000 });
    await pg.waitForFunction(() => window.__password && !window.__password.state().moment && !window.__password.busy(), { timeout: 8000, polling: 50 });   // (LOOK PASS 2: THE FRONT DOOR's peephole opens first — the keys wait for it)
    await sleep(450);                                                           // (a timed thing: the peephole's own sound — asked with no gesture — has expired from the catch)
    await pg.evaluate(() => window.__password.type('A'));                      // (no gesture: the key's sound is held)
    await sleep(120);
    await pg.mouse.click(4, 400);                                               // a real tap on the screen → the console's unlock
    await pg.waitForFunction(() => import('/js/games/password/sfx.js').then(m => m.pwSfxPlayed().some(x => x.name === 'tap')), { timeout: 3000, polling: 100 }).catch(() => {});
    const got = await played(pg);
    await pg.evaluate(() => window.__password.back());                          // unlocked now: plays at once
    await pg.waitForFunction(() => import('/js/games/password/sfx.js').then(m => m.pwSfxPlayed().some(x => x.name === 'back')), { timeout: 3000, polling: 100 }).catch(() => {});
    const got2 = await played(pg);
    ok(got.includes('tap') && got2.includes('back'), `THE FIRST-TAP CATCH: a key's sound asked for before the unlock plays once the tap unlocks the audio (${got2.join(' · ')})`);
    await pg.close();
    const pg2 = await noticeSeen(await browser.newPage());
    await pg2.goto(guardUrl(`${BASE}/tests/integration/password-preview.html?toggle=0`, 'e2e-password'));
    await pg2.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 30000 });
    await pg2.waitForFunction(() => window.__password && !window.__password.state().moment && !window.__password.busy(), { timeout: 8000, polling: 50 });
    await pg2.evaluate(() => window.__password.type('A'));
    await sleep(700);   // (a timed thing: past the 400 ms catch window)
    ok((await played(pg2)).length === 0, 'with no tap at all, nothing plays (never a sound without a gesture)');
    await pg2.close();
  }
  await earlyDay();
  await dayRun;
});
