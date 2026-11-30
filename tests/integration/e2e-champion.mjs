// THE CHAMPION LOOK (Nov 29 — docs/vault.md "THE CHAMPION LOOK"), the REAL app on the emulators with a SEEDED champion record: a room of two (BOB = the
// champion): GUESTS · the player page · THE BOARD · an end screen's block (ui/end-board.js, the real reads) · SCORES → THIS WEEK · his own card — the
// seal, CHAMPION · LV n, the gold frame, on HIM alone; a live slot first; then a past week's record / no record = nothing; reduced motion = still.
//   DAILY_TEST=1 BOARD_MIN_MATCHES=1 node scripts/serve.mjs <port> --emu   then   E2E_BASE=http://localhost:<port> node e2e-champion.mjs "<chromium>" <shots dir>
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
process.env.BOARD_MIN_MATCHES = '1';
import { createHarness } from './kit/harness.mjs';
import { ref, val } from '../../api/_lib/fb.js';
import { boardId } from '../../api/_lib/lb.js';
import { crownWeek, forgetCrowned } from '../../api/_lib/week.js';
import { weekKey } from '../../js/core/week.js';
import { weekBefore } from '../../js/core/champ.js';

const SIZES = [[375, 667], [390, 844], [402, 874], [430, 932], [1440, 900]];
const H = await createHarness({ name: 'champion', slot: 'c', sizes: SIZES });
const { pages, sleep, ok, waitFor, evalIn, BASE } = H;
const CARD = 'card-inferno', MARKS = `&labmarks=${CARD},full-${CARD},card-aurora,full-card-aurora`;
const look = (p, l) => p.evaluate(x => { document.body.dataset.look = x; }, l);
const reload = async (i, qs = '') => { const u = `${BASE}/?emu&slot=c${i}${MARKS}${qs}`; await pages[i].goto(u); await pages[i].waitForFunction('!document.getElementById("boot") && !!window.__arcade && !!window.__arcade.state.uid', { timeout: 60000 }); };
const shots = async (p, name) => { for (const l of ['night', 'day']) { await look(p, l); await sleep(700); await H.shotAll(p, `${name}-${l}`); } await look(p, 'night'); };
/** every strip in `root`: whose, and what it wears */
const strips = (p, root) => p.evaluate(sel => [...document.querySelectorAll(`${sel} .vl-strip`)].map(e => { const s = e.querySelector('.vl-ch-seal'), R = e.getBoundingClientRect(), pl = e.querySelector('.vl-plate').getBoundingClientRect(), r = s && s.getBoundingClientRect(), nm = e.querySelector('.vl-name');
  return { name: nm.innerText.trim(), champ: e.classList.contains('is-champ'), live: e.classList.contains('ch-live'), lv: e.querySelector('.vl-lv').innerText.trim(), seal: s ? s.offsetWidth : 0, overName: r ? Math.round(Math.max(0, pl.right - r.left)) : 0, corner: !!(s && s.classList.contains('is-corner')), whole: !nm.classList.contains('fit-cut') && !nm.classList.contains('fit-2'), glow: e.querySelector('.vl-ch-glow') ? getComputedStyle(e.querySelector('.vl-ch-glow')).animationName : '', w: Math.round(R.width), n: (e.querySelector('.vl-ch-n') || {}).innerText || '', cr: (e.querySelector('.vl-cr') || {}).innerText || (e.querySelector('.vl-cr') ? 'crown' : ''), crFit: (() => { const c = e.querySelector('.vl-cr'); if (!c) return true; const q = c.getBoundingClientRect(); return q.right <= pl.right + 0.5 && q.width >= 12; })() }; }), root);
/** THE CROWN COUNT: the champion's ×3 on his seal, no plain crown; the other's small plain crown ×2 inside her plate, nothing gold */
const crowns = (S, where) => { const c = S.filter(x => x.champ), o = S.filter(x => !x.champ && x.cr); ok(c.length && c.every(x => x.n === '×3' && !x.cr) && o.length && o.every(x => x.cr.trim() === '×2' && !x.n && x.crFit), `${where}: THE CROWN COUNT (${JSON.stringify(S.map(x => [x.name, x.n, x.cr, x.crFit]))})`); };
const oneChamp = (S, where, { live = true } = {}) => { const c = S.filter(x => x.champ);
  ok(c.length >= 1 && c.every(x => x.name === 'MAXIMILIANOS' && /^CHAMPION · LV \d+/.test(x.lv) && x.seal >= 26 && x.seal <= 35 && !x.overName && x.whole && (!live || (x.live && x.glow === 'vl-ch-breathe'))) && S.filter(x => x.name !== 'MAXIMILIANOS').every(x => !x.champ && !/CHAMPION/.test(x.lv)), `${where}: the look on him alone (${JSON.stringify(c.map(x => [x.lv, `seal ${x.seal}${x.corner ? ' corner' : ''}`, x.live ? 'live' : 'still', `strip ${x.w}`]))} of ${S.length}${c.length && c[0].overName ? ` overName ${c[0].overName}` : ''}${c.some(x => !x.whole) ? ' NAME CUT' : ''}${c.some(x => x.glow !== 'vl-ch-breathe') ? ` glow ${c[0].glow}` : ''}${c.some(x => x.name !== 'MAXIMILIANOS') ? ` name ${c[0].name}` : ''})`); };

await H.run(async () => {
  await H.joinAll(2);
  for (const i of [0, 1]) await pages[i].waitForFunction(s => { const m = JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null'); return m && m.pid; }, { timeout: 25000 }, `c${i}`);
  await ref('lb').remove();   // (other suites' rows)
  const pid = [], now = Date.now(), wk = weekKey(now), last = weekBefore(wk);
  for (const i of [0, 1]) pid[i] = await pages[i].evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, `c${i}`);
  // the champion: a 12-letter name, LV 39, an approved card; both on a board; the race of this week
  const { XP_AT } = await import('../../js/core/levels.js'), XP39 = XP_AT[39] + 5;
  await ref('/').update({ [`profiles/${pid[1]}/n`]: 'MAXIMILIANOS', [`profiles/${pid[1]}/cd`]: CARD, [`profiles/${pid[1]}/x`]: XP39, [`profiles/${pid[1]}/l`]: 39, [`profiles/${pid[1]}/m`]: 9, [`profiles/${pid[0]}/m`]: 9, [`profiles/${pid[0]}/cd`]: 'card-aurora', [`pstats/${pid[1]}/xp`]: XP39,
    ...Object.fromEntries(['all', wk].flatMap(p => [[`lb/freefall-solo/${p}/${pid[1]}`, 150], [`lb/freefall-solo/${p}/${pid[0]}`, 120]])), [`week/${wk}/r/${pid[1]}`]: { t: 90, at: 1 }, [`week/${wk}/r/${pid[0]}`]: { t: 60, at: 2 },
    'progress/champion': { pid: pid[1], pub: { id: boardId(pid[1]), week: last, pts: 512, at: now }, log: { [last]: pid[1], w20260803: pid[1], w20260810: pid[1], w20260817: pid[0], w20260824: pid[0] } } });   // (THE CROWN COUNT: his 3 · the other player's 2)
  await pages[1].evaluate(() => { const k = 'na:c1:profile', p = JSON.parse(localStorage.getItem(k) || '{}'); p.name = 'MAXIMILIANOS'; localStorage.setItem(k, JSON.stringify(p)); });   // (the phone's own saved name — else its boot puts BOB back)
  forgetCrowned(); await crownWeek({ now });   // (already crowned → the mark healed onto his profile)
  ok((await val(`profiles/${pid[1]}/ch`)) === last && (await val(`profiles/${pid[0]}/ch`)) == null, 'the server’s mark on the champion’s own profile (the week won), nobody else’s');
  ok((await val(`profiles/${pid[1]}/cw`)) === 3 && (await val(`profiles/${pid[0]}/cw`)) === 2, 'THE CROWN COUNT on the public faces (3 · 2), off the ledger');
  await reload(0); await waitFor(pages[0], (s, n) => Object.keys(s.players).length === n, 'back in the room', 30000, 2); await reload(1); await waitFor(pages[1], (s, n) => Object.keys(s.players).length === n, 'the champion back', 30000, 2);
  const A = pages[0], B = pages[1];
  const opens = await A.evaluate(() => import('/js/firebase.js').then(m => m.lineInfo().touches)); ok(opens === 0, 'no unlisted database read (THE PARKED DATABASE)');

  // ---- 1. the room: GUESTS
  await A.waitForSelector('.rdk-dock', { timeout: 20000 });
  await A.evaluate(() => [...document.querySelectorAll('.rdk-dock button')].find(b => /GUESTS/i.test(b.innerText + (b.getAttribute('aria-label') || ''))).click());
  await A.waitForFunction(() => document.querySelectorAll('.rg-sheet .vl-strip').length === 2 && document.querySelector('.rg-sheet .vl-strip.is-champ.ch-live'), { timeout: 15000 }).catch(() => {});
  await sleep(900); oneChamp(await strips(A, '.rg-sheet'), 'the room’s GUESTS'); crowns(await strips(A, '.rg-sheet'), 'the room’s GUESTS'); await shots(A, '1-room');
  // ---- 2. the player page (from the room: a pid — the mark)
  await A.evaluate(() => [...document.querySelectorAll('.rg-row')].find(r => r.querySelector('.is-champ')).click());
  await A.waitForSelector('.pp .vl-fc', { timeout: 15000 }); await sleep(1200);
  const full = p => p.evaluate(() => { const c = document.querySelector('.vl-full .vl-fc, .vl-full .pg-card'), s = c && c.querySelector('.vl-ch-seal'), r = s && s.getBoundingClientRect(); return c && { champ: c.classList.contains('is-champ'), word: /WEEKLY CHAMPION/.test(c.innerText), n: (c.querySelector('.vl-ch-n') || {}).innerText || '', cr: !!c.querySelector('.vl-cr'), seal: s ? s.offsetWidth : 0, inX: r ? (r.left + r.right) / 2 + s.offsetWidth / 2 <= innerWidth && (r.top + r.bottom) / 2 - s.offsetWidth / 2 >= 0 : false, anim: c.querySelector('.vl-ch-glow') ? getComputedStyle(c.querySelector('.vl-ch-glow')).animationName : '' }; });
  let F = await full(A); ok(F && F.champ && F.word && F.seal >= 58 && F.seal <= 100 && F.inX && F.anim === 'vl-ch-breathe' && F.n === '×3' && !F.cr, `the player page's FULL CARD: the seal, WEEKLY CHAMPION, the frame (${JSON.stringify(F)})`); await shots(A, '2-player-page');
  await A.evaluate(() => import('/js/ui/layers.js').then(m => m.closeAll && m.closeAll('test'))); await A.keyboard.press('Escape'); await sleep(400); await A.keyboard.press('Escape'); await sleep(400);
  // ---- 3. the end screen's block (the real module + reads, over the page)
  await A.evaluate(async () => { document.querySelectorAll('.sh, .vl-full').forEach(e => e.remove()); const m = await import('/js/ui/end-board.js'); const el = document.createElement('div'); el.id = 'eb-test'; el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0a0618;padding:120px 16px 0;'; document.body.append(el); const box = document.createElement('div'); el.append(box); m.mountEndBoard(box, { b: 'freefall-solo', word: 'FLOORS' }, { solo: true, me: window.__arcade.state.uid }); });
  await A.waitForFunction(() => document.querySelectorAll('#eb-test .vl-strip').length >= 2 && document.querySelector('#eb-test .vl-strip.is-champ'), { timeout: 15000 }).catch(() => {}); await sleep(1200);
  oneChamp(await strips(A, '#eb-test'), 'an end screen’s GLOBAL TOP 10'); crowns(await strips(A, '#eb-test'), 'an end screen’s GLOBAL TOP 10'); await shots(A, '3-end-block'); await A.evaluate(() => document.getElementById('eb-test').remove());
  // ---- 4. THE BOARD · 5. SCORES → THIS WEEK (from the title: no room)
  const p3 = await H.openPlayer(2); await p3.waitForFunction('!document.getElementById("boot") && !!window.__arcade && !!window.__arcade.state.uid', { timeout: 60000 }); await p3.evaluate(() => localStorage.setItem('na:c2:profile', JSON.stringify({ name: 'CARA', color: 'green', avatar: 'star' }))); await reload(2); await pages[2].waitForFunction(() => { const m = JSON.parse(localStorage.getItem('na:c2:me') || 'null'); return m && m.pid; }, { timeout: 25000 });
  await pages[2].evaluate(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true })));
  const rec = await pages[2].evaluate(() => import('/js/daily/today.js').then(m => m.todayNow().champ)); ok(rec && rec.id === boardId(pid[1]) && rec.week === last && Object.keys(rec).length === 3 && rec.n === 'MAXIMILIANOS', `the record rides on the dock's own call: a BOARD id + the week + the public name, nothing else (${JSON.stringify(rec)})`);
  const sock = await pages[2].evaluate(() => import('/js/firebase.js').then(m => m.lineInfo())); ok(sock.parked, 'the title opens no database socket for it');
  await pages[2].evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'board' })));
  await pages[2].waitForFunction(() => document.querySelector('.board-screen, .bd'), { timeout: 15000 }).catch(() => {});
  await pages[2].evaluate(async () => { const el = document.createElement('div'); void el; });
  const bd = await pages[2].evaluate(() => { const t = [...document.querySelectorAll('.nt-tab, [role="tab"]')].find(b => /FREEFALL/i.test(b.innerText)); if (t) t.click(); return !!t; }); await sleep(600); void bd;
  await pages[2].waitForFunction(() => document.querySelector('.bd-rows .vl-strip.is-champ'), { timeout: 15000 }).catch(() => {}); await sleep(1200);
  oneChamp(await strips(pages[2], '.bd-rows'), 'THE BOARD'); crowns(await strips(pages[2], '.bd-rows'), 'THE BOARD'); await shots(pages[2], '4-board');
  // (THE FRIENDS FIX: THE BOARD as THE CHAMPION sees it — his OWN row is drawn from this phone's own profile: it wore nothing)
  await pages[2].evaluate((bid, cd) => { const k = 'na:c2:me', m = JSON.parse(localStorage.getItem(k) || '{}'); window.__me0 = localStorage.getItem(k); m.profile = { ...(m.profile || {}), bid, n: 'MAXIMILIANOS', cd, l: 39 }; localStorage.setItem(k, JSON.stringify(m)); return import('/js/store.js').then(M => { M.setState({ view: 'title' }); setTimeout(() => M.setState({ view: 'board', boardGame: 'freefall' }), 1500); }); }, boardId(pid[1]), CARD);
  await sleep(2500); await pages[2].waitForFunction(() => document.querySelector('.bd-rows .bd-row.is-me .vl-strip'), { timeout: 15000 }).catch(() => {}); await sleep(1200);
  oneChamp(await strips(pages[2], '.bd-rows'), 'THE BOARD — his own row, on his own phone'); ok(await pages[2].evaluate(() => !!document.querySelector('.bd-rows .bd-row.is-me .vl-strip.is-champ')), 'THE BOARD: YOUR row wears it'); await shots(pages[2], '4b-board-own');
  await pages[2].evaluate(() => localStorage.setItem('na:c2:me', window.__me0));
  await pages[2].evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'title' }))); await sleep(2500); await pages[2].evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'scores' } }))); await pages[2].waitForSelector('.dy-scope-b', { timeout: 15000 });
  await pages[2].evaluate(() => [...document.querySelectorAll('.dy-scope-b')].find(b => /THIS WEEK/.test(b.innerText)).click()); await pages[2].waitForFunction(() => document.querySelector('.dy-champ .vl-strip.is-champ') && document.querySelector('.dy-wk-race .vl-strip'), { timeout: 20000 }).catch(() => {}); await sleep(1200);
  oneChamp(await strips(pages[2], '.dy-week'), 'SCORES → THIS WEEK'); crowns(await strips(pages[2], '.dy-week'), 'SCORES → THIS WEEK'); await shots(pages[2], '5-scores');
  // ---- 6. his own card
  await B.evaluate(() => import('/js/profile/api.js').then(m => m.api('profile', { action: 'me' })).then(r => { const k = 'na:c1:me', m = JSON.parse(localStorage.getItem(k)); m.profile = r.profile || m.profile; localStorage.setItem(k, JSON.stringify(m)); }));
  const own = await B.evaluate(() => JSON.parse(localStorage.getItem('na:c1:me')).profile); ok(own.ch === last, 'his own profile carries the mark');
  await B.evaluate(async p => { const F = await import('/js/vault/full.js'); await F.openFullCard(p.cd, { name: p.n, lv: p.l, avatar: p.a, color: p.c, at: p.at, pub: p }); }, own); await B.waitForSelector('.vl-full .vl-fc', { timeout: 10000 }); await sleep(900);
  F = await full(B); ok(F && F.champ && F.word, `his own full card (${JSON.stringify(F)})`); await H.shotAll(B, '6-own-card');
  await A.evaluate(async () => { const F = await import('/js/vault/full.js'); await F.openFullCard('card-aurora', { name: 'ALICE', lv: 12, avatar: 'bolt', color: 'cyan', at: Date.now(), pub: { cw: 2 } }); }); await A.waitForSelector('.vl-full .vl-fc', { timeout: 10000 }); await sleep(900);
  F = await full(A); ok(F && !F.champ && F.cr && !F.word && !F.seal, `a past winner's full card: the plain crown beside the level, no seal, no gold (${JSON.stringify(F)})`); await H.shotAll(A, '6b-past-winner-full');
  await B.evaluate(() => document.body.classList.add('reduced-fx')); ok((await full(B)).anim === 'none', 'reduced effects: a still seal + frame');
  // ---- 7. a past week's record, then none → nothing anywhere
  await ref('progress/champion/pub/week').set(weekBefore(last)); await ref(`profiles/${pid[1]}/ch`).set(weekBefore(last)); await sleep(1500);
  await reload(2); await pages[2].evaluate(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true })));
  ok((await pages[2].evaluate(() => import('/js/daily/today.js').then(m => m.todayNow().champ))) === undefined, 'a past week’s record is never handed out');
  await reload(0); await waitFor(pages[0], (s, n) => Object.keys(s.players).length >= n, 'the room again', 30000, 2); await pages[0].waitForSelector('.rdk-dock', { timeout: 20000 });
  await pages[0].evaluate(() => [...document.querySelectorAll('.rdk-dock button')].find(b => /GUESTS/i.test(b.innerText + (b.getAttribute('aria-label') || ''))).click()); await pages[0].waitForFunction(() => document.querySelectorAll('.rg-sheet .vl-strip').length >= 2, { timeout: 15000 }); await sleep(800);
  ok((await strips(pages[0], '.rg-sheet')).every(x => !x.champ), 'a past week’s mark shows nothing in the room');
  await ref('progress/champion').remove(); await ref(`profiles/${pid[1]}/ch`).remove(); await sleep(1500);
  ok((await pages[2].evaluate(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true })).then(t => t.champ))) === undefined, 'no record: nothing');
});
