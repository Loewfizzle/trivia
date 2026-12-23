// Profiles, THE BOARD and the results moments, end to end (emulators + node scripts/serve.mjs --emu, which serves /api):
//   node e2e-profiles.mjs "<browser>" ./shots-profiles        (env SHOTS=0, MATCHES=1)
// New players get a profile on their own (no signup); an existing player (saved name, no server profile) is migrated on
// load; room seats carry the profile id and the lobby shows emblems + tags; a finished match lands on the boards with
// plaques on the podium, XP, and THE END-OF-ROUND MOMENT (PROGRESSION A: the XP lines, a LEVEL-UP into REGULAR, the streak, FIRST
// ROUND, the skip, CONTINUE back to the podium); the key reminder appears back in the lobby; a fresh browser restores the
// profile with the key; a new key retires the old one; opting out takes you off the boards; a phone that was offline at
// the podium reports later and the match is still counted exactly once. BNAME (Oct 28): one match is under the 3-match floor
// (your pinned row says how many more, nobody's listed); topped up to 3, your own row reads your real name + YOU, every other
// row a HOUSE NICKNAME (never a typed name), ⋯ → REPORT lands in flags/; the public page shows nicknames only.
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import { createHarness, REVIEW_SIZES } from './kit/harness.mjs';
import { val, ref } from '../../api/_lib/fb.js';
import { finalGame } from '../fixtures/finals.mjs';
import { playSoloRun } from '../fixtures/oc-solo.mjs';   // (OC10 — a SOLO OVERCLOCK run is counted only from its proof tree: an honest one, as the phone writes it)
import { planned } from './kit/planned.mjs';
planned('e2e-profiles', 151, () => H.checks.length, { part: !!process.env.MATCHES || process.env.SHOTS === '0' });   // (BUG HUNT, Dec 22: an early end is a failure)

const H = await createHarness({ name: 'profiles', slot: 'f', sizes: REVIEW_SIZES });
const { pages, log, sleep, ok, evalIn, waitFor, uids, shotAll, openPlayer, BASE, browser } = H;
const meOf = (page, slotId) => page.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null'), slotId);
const slotOf = i => `f${i}`;

// (THE BEFORE-LAUNCH PASS — HOST TRUST: this suite scripts its OVERCLOCK / PRISM finals by hand to drive the podiums + plaques — the server's
//  re-grade + the board cap (api/report.js) are tested on honest + forged matches in server.test.mjs; here they are switched off on the
//  LOCAL EMULATORS only — `testHostTrustOff`, never honoured in production)
await ref('testHostTrustOff').set(true);
await H.run(async () => {
  // ---- 1. new players: a profile appears on its own after the name screen
  const host = await H.joinAll(2);
  const [p0, p1] = pages;
  for (const i of [0, 1]) await pages[i].waitForFunction(s => !!localStorage.getItem(`na:${s}:me`), { timeout: 25000 }, slotOf(i));
  const me0 = await meOf(p0, slotOf(0)), me1 = await meOf(p1, slotOf(1));
  ok(/^p[a-z2-9]{11}$/.test(me0.pid) && /^\d{4}$/.test(me0.profile.t), `ALICE got a profile automatically (${me0.profile.n}#${me0.profile.t})`);
  ok(me1.pid && me1.pid !== me0.pid, 'BOB got his own');
  ok(!!(await p0.evaluate(s => localStorage.getItem(`na:${s}:pkey`), slotOf(0))), 'the key is kept on the device');
  await waitFor(p0, s => Object.values(s.players).every(p => p.pid), 'room seats carry the profile id', 20000)
    .catch(async e => { { const m = await meOf(p0, slotOf(0)); log('seat in db:', JSON.stringify(await val(`seats/${m.pid}`)), 'link:', JSON.stringify(await val(`uids/${m.uid}`)), 'room:', H.code, 'node:', JSON.stringify(await val(`rooms/${H.code}/players/${m.uid}`))); }
      for (const pg of [p0, p1]) log('seats:', JSON.stringify(await pg.evaluate(() => { const s = window.__arcade.state; return { uid: s.uid, players: s.players, me: localStorage.getItem('na:' + new URLSearchParams(location.search).get('slot') + ':me') }; }))); throw e; });
  // (LOBBY 2.0 A: the room is the live city — each seat's emblem over its player's head; their strips in the guest list)
  await p0.waitForFunction(() => document.querySelectorAll('.rc-tags .rc-tag').length === 2 || document.querySelectorAll('.lobby-screen .chip .rk-badge').length === 2, { timeout: 15000 });
  ok(true, 'the room shows both players (an emblem over each head)');
  await shotAll(p0, 'pf-01-lobby');

  // ---- 2. an existing player: saved name, no server profile → migrated on load
  const p2 = await openPlayer(2);
  await p2.evaluate(() => localStorage.setItem('na:f2:profile', JSON.stringify({ name: 'VETERAN', color: 'green', avatar: 'star' })));
  await p2.reload();
  await p2.waitForFunction(() => !!localStorage.getItem('na:f2:me'), { timeout: 25000 });
  const me2 = await meOf(p2, 'f2');
  ok(me2.profile.n === 'VETERAN' && me2.profile.a === 'star', 'an existing player was migrated with their name and avatar');
  await p2.waitForFunction(() => { const y = document.querySelector('.nd-tab-you'); return y && y.querySelector('.avatar') && /VETERAN, /.test(y.getAttribute('aria-label') || ''); }, { timeout: 10000 });
  ok(true, 'the title\'s YOU tab shows their emblem (and names their rank)');

  // ---- 3. a finished match → the boards, plaques, XP, a rank-up
  // ALICE is 10 XP short of REGULAR; she has played two matches before (the key reminder comes after the third)
  await ref(`pstats/${me0.pid}`).update({ xp: 240 });
  await ref(`profiles/${me0.pid}/x`).set(240);
  await p0.evaluate(s => localStorage.setItem(`na:${s}:pnotes`, JSON.stringify({ games: 2 })), slotOf(0));
  // BOB can't reach the results server when the podium appears (his game connection is fine): his report waits
  let blockApi = true;
  let tooSoon = 0, reportHits = 0;   // (FR7 FIXES C — M4's cue + the report requests counted)
  await p1.setRequestInterception(true);
  p1.on('request', r => {
    if (r.isInterceptResolutionHandled()) return;
    if (blockApi && r.url().includes('/api/')) return r.abort('internetdisconnected');
    // (FR7 FIXES C — M4: the server's "count it in a moment" answer, played once on cue — the queue must keep the report + resend after retryAfter)
    if (tooSoon > 0 && r.url().includes('/api/report') && r.method() === 'POST') { tooSoon--; reportHits++; return r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, code: 'too_soon', retry: true, retryAfter: 1500 }) }); }
    if (r.url().includes('/api/report') && r.method() === 'POST') reportHits++;
    r.continue();
  });
  // (CITY I — the match moved off CIPHER: a FROZEN game never loads (config.js#FROZEN_IDS), and a room playing one froze the page
  //  (app.js#wantGame's null loop — fixed; e2e-playnow's frozenroom case). OVERCLOCK is playable: its podium is real, its proof = each
  //  player's own challenge board — A SEAT IS NOT A PLAY — written here as the players would have)
  // (CITY PART 1 — OVERCLOCK = ONE BOARD: a QUICK match carries the record — BEST QUICK RUN — its plaque; a STANDARD one has no board now)
  const game = finalGame('overclock', [uids[0], uids[1]], { matchId: `e2e${Date.now().toString(36).slice(-6)}`, mode: 'quick' });
  delete game.ps;   // (THE BEFORE-LAUNCH PASS: the server stamps a challenge's start — a phone can't write the fixture's own times)
  // (OVERCLOCK's podium = THE VICTORY, after the last challenge's beats + THE FINAL STANDINGS, timed from the phase's start: the phase began
  //  40 s ago, so the victory is up at once; the host's director ends 'final' at phaseEndsAt — 90 s away)
  // (CITY PART 1: ONE BOARD for solo + room — ALICE's room run is 600 (100 a challenge, still 1ST), so step 7's SOLO 720 is her new best;
  //  BOB takes the first challenge — no REDLINE sweep before its own step)
  for (const [ci, r] of Object.entries(game.results)) { r[uids[0]].pts = 100; r[uids[1]].pts = Number(ci) === 0 ? 105 : 80; }
  game.ci = game.total - 1; game.phaseStartAt = Date.now() - 40_000; game.phaseEndsAt = Date.now() + 90_000;
  const code = H.code;
  await ref(`rooms/${code}/oc/${game.matchId}/0`).set({ [uids[0]]: { done: true, doneAt: Date.now() - 5000 }, [uids[1]]: { done: true, doneAt: Date.now() - 5000 } });
  await p0.evaluate(async (c, g, names) => {
    const fb = await import('/js/firebase.js');
    const night = { g: g.id, at: fb.serverTimestamp(), p: { [Object.keys(g.participants)[0]]: 3, [Object.keys(g.participants)[1]]: 2 }, n: names };
    await fb.update(fb.dbRef(`rooms/${c}`), { game: g, 'meta/status': 'playing', [`night/${g.matchId}`]: night });
  }, code, game, { [uids[0]]: 'ALICE', [uids[1]]: 'BOB' });
  await p0.waitForSelector('.final', { timeout: 20000 });
  await p0.waitForSelector('.rc-plaque.is-in', { timeout: 25000 });
  const plaques = await p0.$$eval('.rc-plaque .rc-n', els => els.map(e => e.textContent));
  ok(plaques.length >= 1, `plaques on the podium: ${plaques.join(' | ')}`);
  ok(plaques.some(t => /PERSONAL BEST|WORLDWIDE|THIS WEEK|TOP 10/.test(t)), 'a personal best / world-rank moment');
  await p0.waitForSelector('.rc-xp.is-in', { timeout: 10000 });
  ok(/\+\d+/.test(await p0.$eval('.rc-xp-top b', e => e.textContent)), 'the XP earned counts up');
  await sleep(600);
  await shotAll(p0, 'pf-02-podium', REVIEW_SIZES.slice(0, 1));
  await p0.bringToFront();
  // PROGRESSION A — THE END-OF-ROUND MOMENT right after the podium (its own outcome — the server's)
  await p0.waitForSelector('.pg-moment', { timeout: 15000 }).catch(async () => { log('no .pg-moment; plaques:', await p0.$eval('.rc-plaque', e => e.length), 'xp:', await p0.$eval('.rc-xp', e => e.length)); });
  await p0.waitForSelector('.pg-moment.is-place', { timeout: 6000 });
  ok(/1ST PLACE/.test(await p0.$eval('.pg-place', e => e.textContent)), 'THE MOMENT: the placement lands (1ST PLACE)');
  await p0.waitForSelector('.pg-moment .pg-line.is-in', { timeout: 6000 });
  const xl = await p0.evaluate(() => [...document.querySelectorAll('.pg-line')].map(e => e.textContent));
  ok(xl.length >= 2 && xl.some(x => /MATCH PLAYED/.test(x)) && xl.some(x => /VICTORY/.test(x)), `the XP lines count up one by one (${xl.join(' | ')})`);
  await p0.waitForSelector('.pg-moment.is-up .pg-up.is-on', { timeout: 8000 });
  const upTxt = await p0.evaluate(() => `${document.querySelector('.pg-up-n').textContent} · ${document.querySelector('.pg-up em').textContent}`);
  ok(/^LEVEL [56] · NEW BAND · REGULAR$/.test(upTxt), `a LEVEL-UP: the medal flips — ${upTxt}`);
  await sleep(600);
  await H.shot(p0, 'pf-03-levelup-390x844');
  // THE LEVEL-UP HOLDS (the owner's PROGRESSION A review): a tap in its first second is ignored; it is still up 5 s later; a tap → the score screen
  await p0.evaluate(() => document.querySelector('.pg-moment').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await sleep(5000);
  const held = await p0.evaluate(() => !!document.querySelector('.pg-up.is-on.is-held.is-tap') && /TAP TO CONTINUE/.test((document.querySelector('.pg-up-tap') || {}).textContent || ''));
  ok(held, 'the level-up is still up after 5 s (a skip-tap in its first second ignored) — TAP TO CONTINUE');
  await p0.evaluate(() => document.querySelector('.pg-moment').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await p0.waitForFunction(() => !document.querySelector('.pg-up.is-on'), { timeout: 3000 });
  ok(true, 'a tap → back to the score screen, which finishes from there');
  // the skip: a tap anywhere → the end, at once
  await p0.evaluate(() => document.querySelector('.pg-moment').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await p0.waitForSelector('.pg-moment.is-end', { timeout: 3000 });
  const end = await p0.evaluate(() => ({ lv: document.querySelector('.pg-lv-n').textContent, st: (document.querySelector('.pg-streak b') || {}).textContent || '',
    today: !!document.querySelector('.pg-streak .pg-dots i.is-played'), ach: [...document.querySelectorAll('.pg-ach div > b')].map(b => b.textContent), tease: (document.querySelector('.pg-tease b') || {}).textContent || '',
    total: document.querySelector('.pg-total-v').textContent, upGone: !document.querySelector('.pg-up:not(.pg-big).is-on'), upCls: [...document.querySelectorAll('.pg-up')].map(e => e.className).join(' | ') + ' / moment: ' + (document.querySelector('.pg-moment') || {}).className }));
  ok(/^LEVEL [56]$/.test(end.lv) && end.upGone && /^\+\d+ XP$/.test(end.total), `the skip → the end at once (${end.lv}, ${end.total}${end.upGone ? '' : `, the level-up still up: ${end.upCls}`})`);
  ok(/1-NIGHT STREAK/.test(end.st) && end.today, `the streak lights + today's dot (${end.st})`);
  ok(end.ach.includes('FIRST ROUND'), `an achievement slides in (${end.ach.join(', ')})`);
  ok(/^NEXT UNLOCK · LV \d+$/.test(end.tease), `the tease — when, never what (${end.tease})`);
  // (THE XP SCREEN + THE RACE, Dec 1 — A + B: THE LEVEL RING — what you had the hot pink, this match's gain the bright segment; pink, never gold)
  const bar = await p0.evaluate(() => { const r = document.querySelector('.pg-moment .pg-ring'), had = r && r.querySelector('.pg-arc.is-had .pg-half'), got = r && r.querySelector('.pg-arc.is-got .pg-half'); const bg = e => getComputedStyle(e).backgroundColor; return r ? { had: bg(had), got: bg(got), num: (r.querySelector('.pg-lv-num b:last-child') || {}).textContent } : null; });
  ok(bar && /255, 79, 184/.test(bar.had) && /255, 214, 238/.test(bar.got) && /^[56]$/.test(bar.num), `THE LEVEL RING is PINK (had ${bar && bar.had} · the gain ${bar && bar.got}; the number ${bar && bar.num})`);
  ok(!/\?\?\?|\d+ of \d+/i.test(await p0.$eval('.pg-moment', e => e.textContent)), 'no ??? and no totals anywhere');
  await H.shot(p0, 'pf-03b-moment-end-390x844');
  // (CITY F — an EPIC / LEGENDARY item this match earned gets ITS OWN held beat after the sheet (OVERCLOCK's final earns one — CIPHER's never
  //  did): each held until a tap, its first second's taps ignored — tapped through here, then CONTINUE)
  const bigNames = [];
  for (let i = 0; i < 6 && (await p0.$('.pg-big.is-on')); i++) {
    bigNames.push(await p0.$eval('.pg-big.is-on .pg-up-n', e => e.textContent).catch(() => '?'));
    await sleep(1150);
    await p0.evaluate(() => document.querySelector('.pg-moment').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
    await sleep(350);
  }
  ok(!(await p0.$('.pg-big.is-on')), `THE BIG ITEM BEATS after the end: ${bigNames.length ? bigNames.join(', ') : 'none this match'} — each held, a tap moves on`);
  await p0.click('.pg-moment .pg-btn');
  await p0.waitForFunction(() => !document.querySelector('.pg-moment'), { timeout: 3000 });
  ok(!!(await p0.$('.final')), 'CONTINUE → back to the podium (REMATCH / LOBBY as today)');
  const pub0 = await val(`profiles/${me0.pid}`);
  ok(pub0.r === 1 && pub0.x >= 250, `the public profile shows REGULAR (${pub0.x} XP)`);
  ok((await val(`pstats/${me0.pid}/g/overclock/p`)) === 1, 'ALICE: one OVERCLOCK match counted');
  // (CITY I: the podium = each player's SLIM CARD now — SLIM CARDS EVERYWHERE — the emblem on its plate, no separate badge)
  await p0.waitForSelector('.final .vl-strip .vl-emb, .final .rk-badge', { timeout: 10000 }).catch(() => {});
  ok(await p0.$('.final .vl-strip .vl-emb, .final .rk-badge'), 'emblems on the podium / results list (on each slim card)');
  await shotAll(p0, 'pf-04-podium-done');

  // ---- 4. the offline phone comes back: its report goes, nothing is counted twice
  await p1.waitForSelector('.final', { timeout: 20000 });
  await sleep(1500);
  ok((await p1.evaluate(s => (JSON.parse(localStorage.getItem(`na:${s}:rq`) || '[]')).length, slotOf(1))) === 1, 'BOB\'s report waits in the queue while the server is unreachable');
  ok(!(await p1.$('.pg-moment')) && !!(await p1.$('.final')), '/api down: no end-of-round moment — the podium exactly as before (profiles are polish)');
  // (FR7 FIXES C — THE ONE DAY LINE, M1: the queue never drops a report by its OWN clock — an item 5.5 h old (the old cut-off was 5 h, under the
  //  server's 6 h) is still SENT; M4: the server's 425 "too soon" keeps it in the queue + resends it after retryAfter)
  await p1.evaluate(s => { const q = JSON.parse(localStorage.getItem(`na:${s}:rq`) || '[]'); for (const x of q) x.at -= 5.5 * 3600e3; localStorage.setItem(`na:${s}:rq`, JSON.stringify(q)); }, slotOf(1));
  blockApi = false; tooSoon = 1; reportHits = 0;
  await p1.evaluate(() => import('/js/profile/queue.js').then(m => m.flush(true)));
  const waiting = await p1.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:rq`) || '[]'), slotOf(1));
  ok(reportHits === 1 && waiting.length === 1 && waiting[0].w === 1 && waiting[0].next > Date.now() - 500, `M1 + M4: a 5.5 h old report is SENT (not dropped by the phone's clock), and "too soon" keeps it queued for a resend (hits ${reportHits}, w ${waiting[0] && waiting[0].w})`);
  await p1.waitForFunction(s => !(JSON.parse(localStorage.getItem(`na:${s}:rq`) || '[]')).length, { timeout: 20000 }, slotOf(1));
  ok(reportHits >= 2, `M4: the queue resent it by itself after retryAfter (${reportHits} sends)`);
  ok(true, 'BOB\'s queued report was delivered once he was back');
  await p1.waitForSelector('.rc-xp', { timeout: 15000 }).catch(() => {});   // (CITY I: the XP box comes one plaque-step AFTER his plaques — OVERCLOCK earns him a PERSONAL BEST)
  ok(await p1.$('.rc-xp'), 'BOB gets his own outcome on his podium');
  ok((await val(`pstats/${me1.pid}/g/overclock/p`)) === 1 && (await val(`pstats/${me0.pid}/g/overclock/p`)) === 1, 'the match is counted exactly once for each');
  await p1.evaluate(() => import('/js/profile/queue.js').then(m => { localStorage.removeItem(`na:f1:rdone`); return m.queueReport(window.__arcade.state.code, window.__arcade.state.game); }));
  await sleep(2500);
  ok((await val(`pstats/${me1.pid}/g/overclock/p`)) === 1, 'a forced re-send is still counted once');

  // ---- 5. back in the room: THE SAVE-YOUR-KEY POP-UP (LOBBY 2.0 A's ADD-ON — replaced the 3rd-match reminder): her card + COPY · SHARE · LATER
  await H.backToLobby(p0);
  await p0.waitForSelector('.kp-sheet:not(.is-out) .kp-later', { timeout: 15000 });
  ok(/Save your key so you never lose your card/.test(await p0.$eval('.kp-sheet .kp-line', e => e.textContent)) && !!(await p0.$('.kp-sheet [data-act="copy"]')), 'THE SAVE-YOUR-KEY POP-UP back in the room after a counted match (her card, COPY · SHARE · LATER)');
  await shotAll(p0, 'pf-05-key-prompt', REVIEW_SIZES.slice(0, 2));
  await p0.evaluate(() => document.querySelector('.kp-sheet .kp-later').click());


  // ---- 6. a new device: the key restores the profile, stats and all
  const key0 = await p0.evaluate(s => localStorage.getItem(`na:${s}:pkey`), slotOf(0));
  const p3 = await openPlayer(3);
  await p3.evaluate(() => localStorage.setItem('na:f3:profile', JSON.stringify({ name: 'NEWPHONE', color: 'cyan', avatar: 'bolt' })));
  await p3.reload();
  await p3.waitForFunction(() => !!localStorage.getItem('na:f3:me'), { timeout: 25000 });
  const blank = await meOf(p3, 'f3');
  await p3.waitForFunction(() => !!localStorage.getItem('na:f3:pkey'), { timeout: 15000 }).catch(() => {});
  const blankKey = JSON.parse(await p3.evaluate(() => localStorage.getItem('na:f3:pkey')) || 'null');
  await p3.evaluate(() => { window.__arcade && import('/js/store.js').then(m => m.setState({ view: 'profile' })); });
  await p3.waitForSelector('.pg-card', { timeout: 15000 });
  // (LOBBY 2.0 A — RESTORE YOUR ACCOUNT: a big glass button → its own sheet)
  await p3.waitForSelector('.screen-in .pf-restore', { timeout: 15000 });
  await p3.evaluate(() => [...document.querySelectorAll('.screen-in .pf-restore')].pop().click());
  await p3.waitForSelector('.pf-restore-sheet .pf-key-in', { timeout: 6000 });
  await p3.type('.pf-restore-sheet .pf-key-in', JSON.parse(key0).toLowerCase().replace(/-/g, ' '));
  await p3.waitForSelector('.pf-restore-sheet .btn-primary', { visible: true, timeout: 6000 }).catch(() => {}); await sleep(400);   // (CITY I: the sheet settled — never a click mid-slide)
  await p3.click('.pf-restore-sheet .btn-primary');
  await p3.waitForFunction(pid => JSON.parse(localStorage.getItem('na:f3:me') || 'null').pid === pid, { timeout: 15000 }, me0.pid);
  ok(true, 'a fresh browser restored ALICE\'s profile with her key (typed in lowercase with spaces)');
  // (FR6 FIXES A — C1: the new browser's profile holds a MEMBER Nº from its creation — it OWNS something, so it is KEPT, only unlinked; C2:
  //  its key stays on this device as YOUR PREVIOUS KEY in ACCOUNT, never silently overwritten)
  ok(!!(await val(`profiles/${blank.pid}`)), 'the numbered profile the new browser made is kept on the server (C1)');
  { const prev = await p3.evaluate(() => import('/js/profile/me.js').then(m => m.previousKey()));
    ok(!!prev && !!blankKey && prev.replace(/[^A-Z0-9]/gi, '') === blankKey.replace(/[^A-Z0-9]/gi, ''), `the restore kept the device's previous key — YOUR PREVIOUS KEY (C2: ${prev ? 'kept' : 'lost'})`); }
  ok(JSON.parse(await p3.evaluate(() => localStorage.getItem('na:f3:profile'))).name === 'ALICE', 'the room name follows the restored profile');
  await p3.waitForFunction(() => { const b = document.querySelector('.pg-stats b'); return b && Number(b.textContent) >= 1; }, { timeout: 15000 });
  ok(true, 'her stats came with it (her matches on the profile)');
  // PROGRESSION A — THE GILDED CARD + THE PROFILE: the level, the stats, the achievements she holds (+ X%), THE VAULT = only what she owns
  await p3.waitForFunction(() => document.querySelectorAll('.pg-prof .pg-ach').length >= 2 && !!document.querySelector('.pg-cz'), { timeout: 15000 }).catch(() => {});   // (the restored profile's sections, not the blank one's)
  // THE VAULT 2C — THE PROFILE REARRANGED: the card on top, CUSTOMIZE YOUR CARD under it, then LEVEL · THE STREAK · STATS · ACHIEVEMENTS (as
  // trophies) …; ACCOUNT at the foot (EDIT PROFILE · YOUR KEY · the birthday · the opt-out); no BOARD button on the profile
  const lay = await p3.evaluate(() => { const sc = document.querySelector('.pf-scroll'), kids = [...sc.children].filter(k => !k.matches('.pf-knock-slot'));   /* (CITY I: CITY C's KNOCK slot sits between the card + CUSTOMIZE by design — a waiting request's card right under YOURS) */ const at = sel => kids.findIndex(k => k.matches(sel) || !!k.querySelector(sel));
    return { card: at('.pf-card-slot'), cz: at('.pg-cz'), prog: at('.pg-prof'), mast: at('.pf-mastery'), acc: at('.pf-account'), board: [...sc.querySelectorAll('button')].some(b => /^THE BOARD$/.test(b.textContent.trim())), edit: !sc.querySelector('.pf-account .pf-er-name, .pf-account .pf-edit'),
      goal: !!document.querySelector('.pg-prof .pf-goal-t'), old: /NOT PLAYED YET|MEMBERSHIP/.test([...document.querySelectorAll('.pf-screen .fr-tl')].reduce((t, r) => t.replace(r.textContent, ''), document.querySelector('.pf-screen').textContent)),   /* (THE BEFORE-LAUNCH PASS: the TODAY table's own rows — .fr-tl, "NOT PLAYED YET" for a daily you haven't played today — are not the retired stats) */ menu: (() => { const m = document.querySelector('.menu-btn'); return !!m && getComputedStyle(m).display !== 'none'; })(),
      kidsSeen: kids.map(k => k.className.split(' ')[0]).join(' '), medals: document.querySelectorAll('.pg-trophies .pg-medal').length, chips: document.querySelectorAll('.pg-trophies .pg-rw[data-id]').length }; });
  ok(lay.card === 0 && lay.cz === 1 && lay.prog > lay.cz && lay.mast > lay.prog && lay.acc > lay.mast && !lay.board && lay.edit && lay.medals >= 2 && lay.chips >= 2 && lay.goal && !lay.old && !lay.menu,
    `THE PROFILE (LOBBY 2.0 A): the card (${lay.card}) → CUSTOMIZE YOUR CARD (${lay.cz}) → the sections + THE GOAL TILE (${lay.prog}, ${lay.goal}) → MASTERY (${lay.mast}) → ACCOUNT (${lay.acc}); no BOARD button, no NOT PLAYED YET / MEMBERSHIP (${!lay.old}), no ☰ on the page (${!lay.menu}); ${lay.medals} trophies with ${lay.chips} reward chips${lay.cz === 1 ? '' : ` [${lay.kidsSeen}]`}`);
  // EDIT PROFILE → NAME › → its own sheet; ‹ goes back ONE step (to Edit profile), then one more (the profile)
  const tapIt = sel => p3.evaluate(q => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, sel);
  // (LOBBY FIXES — the owner's ADD-ON 3: no NAME / COLOUR rows in ACCOUNT; the card's ✎ opens the name editor, ‹ = one step back)
  // (THE SPEED PASS — the owner, Nov 4 6:28 pm: the ✎ beside the name on the card is gone — CUSTOMIZE's EDIT USERNAME row is the one way in)
  const pf = await p3.evaluate(() => ({ rows: !!document.querySelector('.pf-account .pf-er-name, .pf-account .pf-er-colour, .pf-account .pf-edit'), pen: !!document.querySelector('.pf-pen') }));
  ok(!pf.rows && !pf.pen, `THE PROFILE: no NAME / COLOUR rows in ACCOUNT (${!pf.rows}); no ✎ on the card (${!pf.pen})`);
  // (a trophy's reward chip = WEAR IT: FIRST ROUND's EMBER glow → on the server)
  // (THE SPEED PASS: the chip by its own click — the ✎ sheet's round trip no longer gives the page a second to settle before a coordinate click)
  await p3.waitForSelector('.pg-trophies .pg-rw[data-id="glow-ember"]', { timeout: 10000 });
  await tapIt('.pg-trophies .pg-rw[data-id="glow-ember"]');
  for (let i = 0; i < 40 && (await val(`profiles/${me0.pid}/g`)) !== 'glow-ember'; i++) await sleep(150);
  ok((await val(`profiles/${me0.pid}/g`)) === 'glow-ember' && await p3.evaluate(() => document.querySelector('.pg-trophies .pg-rw[data-id="glow-ember"]').classList.contains('is-on')), 'A TROPHY REWARD CHIP: a tap EQUIPS EMBER (on the server; the chip says EQUIPPED ✓)');
  // (THE VAULT 2B — CUSTOMIZE (was DRESS YOUR CARD): its button opens the screen; the CARD tab's tiles = only what she owns)
  await p3.waitForSelector('.vl-dp-go', { timeout: 8000 }); await tapIt('.vl-dp-go'); await p3.waitForSelector('.vl-dress .vl-dt', { timeout: 8000 });
  const prof = await p3.evaluate(() => ({ card: document.querySelector('.pg-card').dataset.card, lv: (document.querySelector('.pg-card-lv') || {}).textContent || '',
    ach: [...document.querySelectorAll('.pg-prof .pg-ach div > b')].map(b => b.firstChild.nodeValue), vault: [...document.querySelectorAll('.vl-dress .vl-dt')].map(b => b.dataset.id),   // (THE VAULT 2B: the dress screen's card tiles)
    text: document.querySelector('.pg-prof').textContent }));
  ok(prof.card === 'card-gilded' && /^REGULAR · LEVEL [56]$/.test(prof.lv), `the GILDED card: ${prof.lv}`);
  ok(prof.ach.includes('FIRST ROUND') && prof.ach.includes('HOUSE WARMING'), `the achievements she holds (${prof.ach.join(', ')})`);
  ok(prof.vault.includes('card-gilded') && prof.vault.includes('card-founder') && prof.vault.includes('card-brass') && !prof.vault.includes('card-house'), `THE VAULT: only what she owns (${prof.vault.join(', ')})`);
  ok(!/\?\?\?|\d+ \/ \d+ UNLOCKED|\d+ of \d+/.test(prof.text), 'no ??? · no locked slots · no totals');
  await p3.waitForFunction(() => /of players have this/.test((document.querySelector('.pg-prof .pg-ach .pg-pct') || {}).textContent || ''), { timeout: 10000 }).catch(() => {});
  ok(/^\d+% of players have this$/.test(await p3.evaluate(() => (document.querySelector('.pg-prof .pg-ach .pg-pct') || {}).textContent || '')), 'X% of players have this (the server’s count — pink, sentence case)');
  // wear another card she owns → the card changes (the server checked it)
  // (LOBBY FIXES — the owner's ADD-ON 3: CUSTOMIZE's TOP = NAME ✎ + COLOUR ● ✎ (the current values); each opens its editor ON TOP)
  // (THE SPEED PASS — the owner's FINAL: ONE "EDIT USERNAME" row at the VERY TOP (the name + its colour dot) → ONE editor, the name + the colour)
  const yr = await p3.evaluate(() => { const n = document.querySelector('.vl-yr-name'), pin = document.querySelector('.vl-dr-pin'), c = document.querySelector('.vl-yr-colour');
    return { name: n && n.textContent, col: !!c, sw: !!(n && n.querySelector('.sh-row-ic')), above: !!(n && pin && n.getBoundingClientRect().bottom <= pin.getBoundingClientRect().top) }; });
  await p3.evaluate(() => document.querySelector('.vl-yr-name').click());
  await p3.waitForSelector('.pf-name-sheet:not(.is-out) .pf-name-in', { timeout: 6000 });
  await p3.evaluate(() => { const i = document.querySelector('.pf-name-sheet .pf-name-in'); i.value = 'KATIEJO'; document.querySelector('.pf-name-sheet .swatch[data-id="green"]').click(); document.querySelector('.pf-name-sheet .pf-save').click(); });
  for (let i = 0; i < 40 && !((await val(`profiles/${me0.pid}/n`)) === 'KATIEJO' && (await val(`profiles/${me0.pid}/c`)) === 'green'); i++) await sleep(200);
  await sleep(400);
  const yr2 = await p3.evaluate(() => { const n = document.querySelector('.vl-yr-name'), sw = n && n.querySelector('.sh-row-ic'); return { pin: (document.querySelector('.vl-dr-pin .vl-name') || {}).textContent || '', name: n.textContent, swc: sw ? getComputedStyle(sw).color : '', dress: !!document.querySelector('.vl-dress') }; });
  ok(yr.sw && yr.above && !yr.col && /EDIT USERNAME/i.test(yr.name), `CUSTOMIZE's TOP: ONE row "${yr.name}" (its colour dot) — above the slim preview; no COLOUR row (${!yr.col})`);
  ok(/KATIEJO/.test(yr2.pin) && /KATIEJO/.test(yr2.name) && yr2.dress && (await val(`profiles/${me0.pid}/n`)) === 'KATIEJO' && (await val(`profiles/${me0.pid}/c`)) === 'green',
    `…EDIT USERNAME → KATIEJO + GREEN in one editor: the row + the strip at once ("${yr2.pin}", the dot ${yr2.swc}), CUSTOMIZE still open under it, the server has both`);
  await p3.click('.vl-dt[data-id="card-founder"]');   // (THE VAULT 2B: tap its tile — worn at once)
  await p3.waitForFunction(() => (document.querySelector('.vl-dr-pin') || {}).dataset && document.querySelector('.vl-dr-pin').dataset.card === 'card-founder', { timeout: 5000 }).catch(() => {});
  await p3.click('.vl-dr-back'); await sleep(400);
  await p3.waitForFunction(() => document.querySelector('.pg-card').dataset.card === 'card-founder', { timeout: 8000 });
  ok((await val(`profiles/${me0.pid}/cd`)) === 'card-founder', 'WEAR IT: FOUNDING MEMBER — on the card + on the server');
  // the streak: the card's flame → the streak card
  await p3.click('.pg-card-st');
  await p3.waitForSelector('.pg-sc .pg-sk-n', { timeout: 5000 });
  ok(/^\d+$/.test(await p3.$eval('.pg-sk-n', e => e.textContent)) && (await p3.evaluate(() => document.querySelectorAll('.pg-sk .pg-sk-day').length)) === 7 && !!(await p3.$('.pg-sk .pg-sk-flame svg')), 'tap the flame → THE STREAK CARD (THE BIG FLAME, the count, the week’s 7 flames)');
  await shotAll(p3, 'pf-06b-streak-card');
  await p3.click('.pg-sc .pg-x');
  await sleep(800);
  await shotAll(p3, 'pf-06-profile');

  // ---- 6c. THE VAULT 1A — BRING YOUR CARD (the owner: the Home Screen app opened as a STRANGER): a fresh device with NOTHING saved → the
  // title's "ALREADY A MEMBER? BRING YOUR CARD" → the sheet → ALICE's key → this device JOINED her card; the first one stays signed in
  { const p7 = await openPlayer(6);
    await p7.waitForSelector('.byc-chip .byc-chip-go', { timeout: 25000 }).catch(() => {});
    ok(!!(await p7.$('.byc-chip .byc-chip-go')), 'BRING YOUR CARD: a fresh device (nothing saved) shows "ALREADY A MEMBER? BRING YOUR CARD" on the title');
    await shotAll(p7, 'pf-06c-bring-chip', REVIEW_SIZES.slice(0, 2));
    await p7.click('.byc-chip-go');
    await p7.waitForSelector('.byc-bring .byc-in', { timeout: 8000 });
    ok(/all your devices at once/i.test(await p7.$eval('.byc-bring', e => e.textContent)), 'the sheet says one card works on all your devices at once');
    await shotAll(p7, 'pf-06c-bring-sheet', REVIEW_SIZES.slice(0, 2));
    await p7.type('.byc-bring .byc-in', JSON.parse(key0));
    await p7.click('.byc-bring .byc-go');
    await p7.waitForFunction(pid => (JSON.parse(localStorage.getItem('na:f6:me') || 'null') || {}).pid === pid, { timeout: 20000 }, me0.pid).catch(() => {});
    await p7.waitForFunction(() => !document.querySelector('.byc-bring'), { timeout: 3000 }).catch(() => {});
    const m7 = await meOf(p7, 'f6');
    ok(m7 && m7.pid === me0.pid && !(await p7.$('.byc-chip')) && !(await p7.$('.byc-bring')), 'BRING YOUR CARD: ALICE\'s key → this device joined her card (the pill + the sheet gone)');
    const still = await p0.evaluate(() => import('/js/profile/me.js').then(m => m.fetchMe()).then(r => r.pid, e => `ERR ${e.code}`));
    ok(still === me0.pid, `the first device stays signed in — one card on both at once (${still})`);
    // LOBBY 2.0 A — YOUR KEY, ONE BLOCK: masked (tap to reveal) · COPY · SHARE · the saved line ("I saved it"); USE THIS CARD ON ANOTHER DEVICE
    await p7.browserContext().overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']).catch(() => {});
    await p7.evaluate(() => { const k = 'na:f6:pnotes'; const n = JSON.parse(localStorage.getItem(k) || '{}'); localStorage.setItem(k, JSON.stringify({ ...n, saved: false })); window.__shared = null; navigator.share = async d => { window.__shared = d; }; });
    await p7.evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'profile' })));
    await p7.waitForSelector('.pf-kb .pf-kb-acts [data-act="share"]', { timeout: 15000 }).catch(() => {});
    const box = await p7.evaluate(() => { const b = document.querySelector('.pf-kb'); return b ? { text: b.textContent, saved: !!b.querySelector('.pf-kb-saved.is-ok'), n: document.querySelectorAll('.pf-kb, .byc-save:not(.is-none), .pf-key').length, acts: [...b.querySelectorAll('[data-act]')].map(x => x.dataset.act), did: !!b.querySelector('.pf-kb-did') } : null; });
    ok(box && box.n === 1 && /YOUR KEY/.test(box.text) && /Not saved yet/.test(box.text) && !box.saved && box.did && ['copy', 'share'].every(a => box.acts.includes(a)), `YOUR KEY — ONE block (${box && box.n}): masked + COPY · SHARE + "Not saved yet — I saved it" (${JSON.stringify(box && box.acts)})`);
    await shotAll(p7, 'pf-06d-save-key', REVIEW_SIZES.slice(0, 2));
    await p7.click('.pf-kb [data-act="copy"]');
    await sleep(500);
    const clip = await p7.evaluate(() => navigator.clipboard.readText().catch(() => null));
    const n1 = await p7.evaluate(() => JSON.parse(localStorage.getItem('na:f6:pnotes') || '{}'));
    ok(clip === JSON.parse(key0) && n1.saved === true, `COPY puts the key on the clipboard + quiets the reminder (${clip ? 'copied' : 'no clipboard'}, saved ${n1.saved})`);
    await p7.evaluate(() => { const k = 'na:f6:pnotes'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k) || '{}'), saved: false })); });
    await p7.click('.pf-kb [data-act="share"]');
    await sleep(400);
    const sh = await p7.evaluate(() => ({ s: window.__shared, saved: JSON.parse(localStorage.getItem('na:f6:pnotes') || '{}').saved }));
    ok(sh.s && sh.s.text.includes(JSON.parse(key0)) && sh.saved === true, 'SHARE hands the key to the phone\'s share sheet (Notes · Mail · Messages) + quiets the reminder');
    await p7.evaluate(() => { const k = 'na:f6:pnotes'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k) || '{}'), saved: false })); });
    // (the key block repaints its saved line on its own buttons; the page is re-opened to read the note it starts from)
    await p7.evaluate(() => import('/js/store.js').then(m => { m.setState({ view: 'title' }); setTimeout(() => m.setState({ view: 'profile' }), 300); }));
    await p7.waitForSelector('.pf-kb .pf-kb-did', { timeout: 10000 });
    await p7.click('.pf-kb .pf-kb-did');
    await sleep(300);
    const sv = await p7.evaluate(() => ({ saved: JSON.parse(localStorage.getItem('na:f6:pnotes') || '{}').saved, box: !!document.querySelector('.pf-kb .pf-kb-saved.is-ok') }));
    ok(sv.saved === true && sv.box, 'I SAVED IT: the reminder quiets (saved) + the line turns green ("✓ saved")');
    await p7.click('.pf-elsewhere');
    await p7.waitForSelector('.byc-else .byc-key', { timeout: 6000 }).catch(() => {});
    const el = await p7.evaluate(() => { const s = document.querySelector('.byc-else'); return s ? { key: s.querySelector('.byc-key').textContent, text: s.textContent, steps: s.querySelectorAll('.byc-steps li').length } : null; });
    ok(el && el.key === JSON.parse(key0) && el.steps === 3 && /stays signed in/.test(el.text) && /NEW KEY/.test(el.text) && /Home Screen/.test(el.text), 'USE THIS CARD ON ANOTHER DEVICE: the key big + COPY + SHARE + the 3 steps (Home Screen too), "this device stays signed in", no NEW KEY needed');
    await shotAll(p7, 'pf-06e-use-elsewhere', REVIEW_SIZES.slice(0, 2));
    await p7.click('.byc-else .sh-x').catch(() => {});
    await p7.close(); }

  // ---- 6p. FRIENDS B — FACE ID / PASSKEY SIGN-IN with Chromium's VIRTUAL AUTHENTICATOR (CDP WebAuthn — a platform passkey, Face ID "passed"):
  // ALICE's card on a device → ACCOUNT → ADD FACE ID SIGN-IN → listed → CLEAR SITE DATA (a new anonymous sign-in, nothing saved) → BRING YOUR
  // CARD → SIGN IN WITH A PASSKEY → the SAME card (the key not on the device: the note says so) → REMOVE → it no longer signs in
  { const p8 = await openPlayer(8);
    const cdp = await p8.createCDPSession();
    await cdp.send('WebAuthn.enable');
    const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
    await p8.waitForFunction(() => !!window.__arcade, { timeout: 25000 }).catch(() => {});
    const rk = await p8.evaluate(k => import('/js/profile/me.js').then(m => m.restoreKey(k)).then(r => r.pid, e => `ERR ${e.code}`), JSON.parse(key0));
    ok(rk === me0.pid, `passkeys: this device holds ALICE's card (${rk})`);
    await p8.evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'profile' })));
    await p8.waitForSelector('.pk-box .pk-add', { timeout: 15000 }).catch(() => {});
    ok(!!(await p8.$('.pk-box .pk-add')), 'ACCOUNT shows ADD … SIGN-IN (WebAuthn in this browser)');
    await shotAll(p8, 'pf-06p-account-add', REVIEW_SIZES.slice(0, 3));
    await p8.click('.pk-box .pk-add');
    await p8.waitForSelector('.pk-box .pk-row', { timeout: 15000 }).catch(() => {});
    const row1 = await p8.evaluate(() => { const r = document.querySelector('.pk-box .pk-row'); return r ? r.textContent : null; });
    const creds = (await cdp.send('WebAuthn.getCredentials', { authenticatorId })).credentials;
    ok(row1 && /added [A-Z][a-z]{2} \d+/.test(row1) && /REMOVE/.test(row1) && creds.length === 1 && creds[0].isResidentCredential && creds[0].rpId === 'localhost',
      `ADD: the phone saved a discoverable passkey for this site + ACCOUNT lists it ("${row1}")`);
    await shotAll(p8, 'pf-06p-account-listed', REVIEW_SIZES.slice(0, 3));
    // clear site data (localStorage + IndexedDB = the anonymous sign-in) → a NEW device as far as the site knows; the passkey stays in the "keychain"
    const uidOf = () => p8.evaluate(() => import('/js/store.js').then(m => m.state.uid));
    const uidBefore = await uidOf();
    await cdp.send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await p8.reload();
    await p8.waitForSelector('.byc-chip .byc-chip-go', { timeout: 30000 }).catch(() => {});
    ok(!!(await p8.$('.byc-chip .byc-chip-go')), 'after clearing site data: nothing saved → ALREADY A MEMBER? BRING YOUR CARD');
    await p8.click('.byc-chip-go');
    await p8.waitForSelector('.byc-bring .pk-signin', { timeout: 8000 }).catch(() => {});
    ok(!!(await p8.$('.byc-bring .pk-signin')) && /OR PASTE YOUR KEY/.test(await p8.$eval('.byc-bring', e => e.textContent)), 'BRING YOUR CARD: SIGN IN WITH … above "OR PASTE YOUR KEY"');
    await shotAll(p8, 'pf-06p-bring-faceid', REVIEW_SIZES.slice(0, 3));
    // (CITY I: the button can still be mid-slide right after the shots — puppeteer's "not clickable": wait for its box + the sheet to settle)
    await p8.waitForSelector('.byc-bring .pk-signin', { visible: true, timeout: 8000 }).catch(() => {}); await sleep(450);
    await p8.click('.byc-bring .pk-signin');
    await p8.waitForFunction(pid => (JSON.parse(localStorage.getItem('na:f8:me') || 'null') || {}).pid === pid, { timeout: 20000 }, me0.pid).catch(() => {});
    await p8.waitForFunction(() => !document.querySelector('.byc-bring'), { timeout: 3000 }).catch(() => {});
    const m8 = await meOf(p8, 'f8');
    const uidAfter = await uidOf();
    ok(m8 && m8.pid === me0.pid && uidAfter && uidAfter !== uidBefore && !(await p8.$('.byc-bring')), `SIGN IN WITH A PASSKEY: a new sign-in (${uidBefore} → ${uidAfter}) → the SAME card (${m8 && m8.pid})`);
    const k8 = await p8.evaluate(() => localStorage.getItem('na:f8:pkey'));
    ok(!k8, 'the passkey brings no key — none written on this device');
    const still8 = await p0.evaluate(() => import('/js/profile/me.js').then(m => m.fetchMe()).then(r => r.pid, e => `ERR ${e.code}`));
    ok(still8 === me0.pid, 'the first device stays signed in');
    await p8.evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'profile' })));
    await p8.waitForSelector('.pf-kb-none', { timeout: 15000 }).catch(() => {});
    ok(/not on this device/.test((await p8.$eval('.pf-kb-none', e => e.textContent).catch(() => '')) || '') && !!(await p8.$('.pf-newkey:not([hidden])')), 'ACCOUNT: YOUR KEY "not on this device" + NEW KEY offered');
    await shotAll(p8, 'pf-06p-signed-in', REVIEW_SIZES.slice(0, 3));
    // REMOVE (a second tap) → the server forgets it → signing in with it refuses ("isn't on a card any more")
    await p8.waitForSelector('.pk-box .pk-row', { timeout: 10000 }).catch(() => {});
    await p8.click('.pk-box .pk-row'); await sleep(250); await p8.click('.pk-box .pk-row');
    await p8.waitForFunction(() => !document.querySelector('.pk-box .pk-row'), { timeout: 10000 }).catch(() => {});
    ok(!(await p8.$('.pk-box .pk-row')), 'REMOVE: gone from ACCOUNT');
    // (Chromium has the Signal API: REMOVE also tells the phone's list — the passkey goes from the authenticator itself; without it, the
    //  phone still offers it and the SERVER refuses — server.test.mjs "PASSKEYS" proves that half)
    const left = (await cdp.send('WebAuthn.getCredentials', { authenticatorId })).credentials.length;
    const gone = await p8.evaluate(() => import('/js/profile/passkey.js').then(m => m.signInWithPasskey()).then(() => 'signed in', e => e.code));
    ok(left === 0 ? gone === 'pk_cancel' : gone === 'pk_unknown', `a removed passkey no longer signs in (${left === 0 ? 'the Signal API took it off the phone too' : 'the server refuses it'} — ${gone})`);
    await cdp.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId }).catch(() => {});
    await p8.close(); }

  // ---- 7. a new key: the old one stops working
  const fresh = await p0.evaluate(() => import('/js/profile/me.js').then(m => m.regenKey()));
  ok(fresh !== JSON.parse(key0), 'a new key was issued');
  const p4 = await openPlayer(4);
  await p4.evaluate(() => localStorage.setItem('na:f4:profile', JSON.stringify({ name: 'THIEF', color: 'red', avatar: 'ghost' })));
  await p4.reload();
  await p4.waitForFunction(() => !!localStorage.getItem('na:f4:me'), { timeout: 25000 });
  const oldTry = await p4.evaluate(k => import('/js/profile/me.js').then(m => m.restoreKey(k)).then(() => 'ok', e => e.code), JSON.parse(key0));
  ok(oldTry === 'no_key', `the old key is refused (${oldTry})`);
  const newTry = await p4.evaluate(k => import('/js/profile/me.js').then(m => m.restoreKey(k)).then(r => r.pid, e => e.code), fresh);
  ok(newTry === me0.pid, 'the new key works');

  // ---- 7b. PERF-A — THE KEY ON THE DEVICE IS NEVER OVERWRITTEN (Grok 1.3): a lost guest login (a new anonymous uid) with ALICE's key +
  // name still on the device → ensure makes a NEW profile, but the device KEEPS her key + its "saved" note, the new key waits aside, the
  // membership card offers "THIS DEVICE ALREADY HAD A KEY — RESTORE IT?" and RESTORE IT brings ALICE back
  const p5 = await openPlayer(5);
  await p5.evaluate((k, me) => { localStorage.setItem('na:f5:pkey', JSON.stringify(k)); localStorage.setItem('na:f5:pnotes', JSON.stringify({ saved: true, games: 4 }));
    localStorage.setItem('na:f5:me', JSON.stringify({ uid: 'a-lost-guest-login', pid: me.pid, profile: me.profile, at: 1 })); localStorage.setItem('na:f5:profile', JSON.stringify({ name: 'ALICE', color: 'magenta', avatar: 'bolt' })); }, fresh, me0);
  await p5.reload();
  await p5.waitForFunction(() => !!JSON.parse(localStorage.getItem('na:f5:pnotes') || '{}').heldNew, { timeout: 25000 });
  { const kept = JSON.parse(await p5.evaluate(() => localStorage.getItem('na:f5:pkey'))), n5 = await p5.evaluate(() => JSON.parse(localStorage.getItem('na:f5:pnotes')));
    ok(kept === fresh && n5.saved === true && n5.heldNew && n5.heldNew !== fresh, `THE KEY KEPT: a new profile for a lost login never overwrites the device's key (kept ${kept === fresh}, "saved" ${n5.saved}, the new key aside ${!!n5.heldNew})`); }
  await p5.evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'profile' })));
  await p5.waitForSelector('.pf-note.is-offer .btn', { timeout: 15000 });
  ok(/ALREADY HAD A KEY/.test(await p5.$eval('.pf-note.is-offer', e => e.textContent)), 'the membership card offers the restore');
  await shotAll(p5, 'pf-06b-key-offer');
  await p5.click('.pf-note.is-offer .btn');
  await p5.waitForFunction(pid => { const m = JSON.parse(localStorage.getItem('na:f5:me') || 'null'); return m && m.pid === pid; }, { timeout: 20000 }, me0.pid);
  { const n5 = await p5.evaluate(() => JSON.parse(localStorage.getItem('na:f5:pnotes')));
    ok(!n5.heldNew && !(await p5.$('.pf-note.is-offer')), 'RESTORE IT: ALICE is back on this device, the offer gone'); }
  // ---- 7c. PERF-A — THE SECOND TAB (Grok 5.4) + THE SPEED PASS B's rule (the owner, Nov 4 8:56 pm: "only the VISIBLE tab acts as host"):
  // the same player opened again → ONE tab yields with a banner that stays ("… ALREADY OPEN IN ANOTHER TAB", never ?slot=2), its host loop
  // stopped — the tab OFF SCREEN yields (both on screen: the newer); bringing the yielded tab on screen swaps them (the tab you look at
  // plays); closing the other tab frees this one. (SHELL 2.0 B2 — GREEN MEANS GREEN: this step still expected the NEWER tab to yield, so it
  // timed out on `.dup-tab` and every check after it never ran — A, B1 + THE SPEED PASS B reported "63/63", the checks BEFORE it.)
  const until = async (fn, ms, what) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await fn()) return true; } catch { /* busy */ } await sleep(150); } ok(false, `timeout: ${what}`); throw new Error(`timeout: ${what}`); };
  const p6 = await openPlayer(5);
  await until(async () => !!((await p6.$('.dup-tab')) || (await p5.$('.dup-tab'))), 15000, 'one tab yields');
  const [Y, A] = (await p6.$('.dup-tab')) ? [p6, p5] : [p5, p6];
  const hid = { y: await Y.evaluate(() => document.hidden), a: await A.evaluate(() => document.hidden) };
  const rightOne = hid.y !== hid.a ? hid.y === true : Y === p6;
  const said = await Y.$eval('.dup-tab', e => e.textContent);
  ok(rightOne && /ALREADY OPEN IN ANOTHER TAB/.test(said) && !/slot=2/i.test(said), `THE SECOND TAB says so on the tab that yields — the ${Y === p6 ? 'new' : 'first'} one (hidden: it ${hid.y}, the other ${hid.a}): "${await Y.$eval('.dup-tab span', e => e.textContent)}" (no ?slot=2)`);
  ok((await Y.evaluate(() => import('/js/store.js').then(m => !!m.state.dupTab))) && !(await A.$('.dup-tab')) && !(await A.evaluate(() => import('/js/store.js').then(m => !!m.state.dupTab))), 'the yielded tab\'s host loop idle (state.dupTab); the other stays the player, no banner');
  await Y.bringToFront();
  await until(async () => !(await Y.$('.dup-tab')) && !!(await A.$('.dup-tab')), 15000, 'the swap');
  ok(true, 'THE TAB YOU LOOK AT PLAYS: the yielded tab brought on screen takes over — the other yields now');
  await A.close();
  await until(async () => !(await Y.$('.dup-tab')) && !(await Y.evaluate(() => import('/js/store.js').then(m => !!m.state.dupTab))), 20000, 'the banner gone');
  ok(true, 'the other tab closed: this one is the player again, the banner gone');
  const p5b = Y;   // (the tab left open — the later steps don't use p5 / p6)
  void p5b;
  // ---- 7d. PERF-A — THE EMPTY CARD SAYS WHY (the Oct 31 scare): no key + no profile on this address → one line, never a card that looks wiped
  const p7 = await openPlayer(7);
  // (THE CITY POLISH PASS: the view set only once the app is up — a view set mid-boot is overwritten by the boot's own route, on the old code too)
  await p7.waitForFunction(() => !!(window.__arcade && window.__arcade.state && window.__arcade.state.ready && window.__arcade.route && window.__arcade.route() === 'title'), { timeout: 45000 });
  await p7.evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'profile' })));
  await p7.waitForSelector('.pf-note', { timeout: 15000 });
  ok(/ALREADY A MEMBER\?.*Nothing is saved on this device yet .*wasn’t deleted.*BRING YOUR CARD/.test(await p7.$eval('.pf-note', e => e.textContent)), `THE EMPTY CARD SAYS WHY: "${await p7.$eval('.pf-note', e => e.textContent)}"`);

  // ---- 8. THE BOARD in the app (the floor, REAL USERNAMES — LOBBY 2.0 A, your own row, REPORT), and the opt-out
  // (BOARD 2.0 B: THE BOARD's tabs = XP · DAILIES · OVERCLOCK · PRISM DROP — the floor + the rows are read on XP; every row a SLIM CARD: the name in
  //  data-n, YOUR row the YOU chip + a frame, every other row its ⋯ REPORT; a tap on a card = THE PLAYER PAGE)
  const openBoard = async (period = 'week') => {
    await p3.evaluate(() => import('/js/profile/api.js').then(m => m.clearBoardCache()));
    await p3.evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'title' })));
    await p3.evaluate(p => import('/js/store.js').then(m => m.setState({ view: 'board', boardGame: 'xp', boardBoard: 'xp', boardPeriod: p })), period);
    await p3.waitForSelector('.bd-card.is-cascade .bd-row, .bd-card .bd-empty', { timeout: 20000 });
    await sleep(1200);
  };
  await openBoard();
  const floorNote = await p3.$eval('.bd-me', el => el.textContent).catch(() => '');
  ok(/MORE PLAY/.test(floorNote), `one match: under the floor of 3 counted plays, the pinned row says so ("${floorNote.replace(/\s+/g, ' ').trim()}")`);
  ok((await val(`lb/xp/all/${me0.pid}`)) == null, '…and no board entry is written yet');
  // top both players up to 3 matches (two earlier ones elsewhere), then a resync puts them up
  for (const [pg, m] of [[p0, me0], [p1, me1]]) {
    // (BOB's seeded match scores 0 — give him a best score elsewhere so the board has another player's row; it used to come from older runs' leftovers)
    // (PD-3 Group 0: the listing reads the COUNTED PLAYS — pstats.cp)
    await ref('/').update({ [`pstats/${m.pid}/g/slip/p`]: 2, [`pstats/${m.pid}/cp`]: 3, [`profiles/${m.pid}/m`]: 3, ...(m === me1 ? { [`pstats/${m.pid}/b/cipher-score`]: { a: 412 }, [`pstats/${m.pid}/xp`]: 520 } : {}) });
    await pg.evaluate(() => import('/js/profile/me.js').then(x => x.setShown(false)));
    await pg.evaluate(() => import('/js/profile/me.js').then(x => x.setShown(true)));
  }
  ok((await val(`lb/xp/all/${me0.pid}`)) != null, '3 matches: on the boards (THE OVERALL BOARD — XP)');
  // the board's GET is browser-cached (max-age 10 s + stale-while-revalidate 60 s): look at ALL TIME, a list this browser hasn't fetched
  await openBoard('all');
  ok(await p3.$('.bd-me.is-ranked'), 'your pinned row shows your exact rank');
  const rows = await p3.$$eval('.bd-rows .bd-row:not(.is-skel)', els => els.map(el => ({ n: el.dataset.n || '', me: el.classList.contains('is-me'), you: el.classList.contains('sb-me') || !!el.querySelector('.vl-strip.sb-me'),   /* (THE YOU ROW's glow lives on the slim card — ui/strip-board.js#markMine) */ more: !!el.querySelector('button.bd-open'), strip: !!el.querySelector('.vl-strip'), id: el.dataset.id })));
  ok(rows.length > 0 && rows.every(r => r.strip), `SLIM CARDS EVERYWHERE: every board row is its player's slim card (${rows.length})`);
  const mine = rows.find(r => r.me);
  const bid3 = await p3.evaluate(() => { for (const k of Object.keys(localStorage)) if (/:me$/.test(k)) { const v = JSON.parse(localStorage.getItem(k)); return `${k}=${v && v.profile && v.profile.bid}`; } return 'none'; });
  ok(mine && (mine.n.toUpperCase().startsWith(String(me0.profile.n).toUpperCase()) || mine.n.toUpperCase().startsWith('KATIEJO')) && mine.you, `your own row: your real name + THE YOU ROW's glow (CITY H2 — no YOU line) (${mine && mine.n}; ${bid3}; rows ${rows.map(r => r.id).join(',')})`);
  const others = rows.filter(r => !r.me);
  ok(others.length > 0 && others.every(r => r.more), `every other row: its player's username, its card a tap to THE PLAYER PAGE (CITY H2 — no ⋯ line) (${others.map(r => r.n).join(', ')})`);
  ok(!others.some(r => /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(r.n)), `no house nicknames on the board — the players' usernames (${others.map(r => r.n).join(', ')})`);
  await shotAll(p3, 'pf-07-board');
  // REPORT (CITY H2: the card → THE PLAYER PAGE → MORE → REPORT) → the sheet → SUSPICIOUS SCORE → thanks, stored for /admin
  const target = others[0];
  const flagged0 = (await val(`flags/${target.id}/why/score`)) || 0;
  await p3.click(`.bd-row[data-id="${target.id}"] .bd-open`);
  await p3.waitForFunction(() => { const e = document.querySelector('.vl-full.pp'); return e && e.dataset.state === 'card' && !!e.querySelector('.pp-more'); }, { timeout: 15000 });
  await p3.evaluate(() => document.querySelector('.vl-full.pp .pp-more').click());
  await p3.waitForSelector('.pp-more-sheet .pp-report');
  await p3.evaluate(() => document.querySelector('.pp-more-sheet .pp-report').click());
  await p3.waitForSelector('.bd-rep .bd-rep-b');
  await shotAll(p3, 'pf-07b-report');
  await p3.evaluate(() => [...document.querySelectorAll('.bd-rep-b')].find(b => /SCORE/.test(b.textContent)).click());
  await p3.waitForFunction(() => /THANKS/.test((document.querySelector('.bd-rep-msg') || {}).textContent || ''), { timeout: 10000 });
  ok((await val(`flags/${target.id}/why/score`)) === flagged0 + 1, 'REPORT: stored under flags/ for /admin');
  await p3.waitForFunction(() => !document.querySelector('.bd-rep'), { timeout: 5000 });
  await p3.evaluate(() => { const b = document.querySelector('.vl-full.pp .vl-full-x'); if (b) b.click(); });
  await p0.evaluate(() => import('/js/profile/me.js').then(m => m.setShown(false)));
  ok((await val(`lb/xp/all/${me0.pid}`)) == null, 'opted out: off the boards');
  ok((await val(`pstats/${me0.pid}/g/overclock/p`)) === 1, '…and the stats are still there');
  await p0.evaluate(() => import('/js/profile/me.js').then(m => m.setShown(true)));
  ok((await val(`lb/xp/all/${me0.pid}`)) != null, 'opted back in: on the boards again');

  // ---- 8b. BOARD 2.0 B — THE PLAYER PAGE: from a board row, a room's name tag, a friend; a hidden player + a blocker see the name + the emblem only
  {
    const pp = async (pg, want = 'card') => { await pg.waitForFunction(w => { const e = document.querySelector('.vl-full.pp'); return e && e.dataset.state === w; }, { timeout: 15000 }, want); return pg.evaluate(() => { const e = document.querySelector('.vl-full.pp'); return { text: e.textContent.replace(/\s+/g, ' ').toUpperCase(), card: !!e.querySelector('.vl-fc, .pg-card'), lv: !!e.querySelector('.pp-lv'), meds: e.querySelectorAll('.pp-med').length, dots: !!e.querySelector('.pp-more, .pp-dots'),   /* (the ⋯ = the MORE tube now — player-page.js) */ covered: document.body.classList.contains('vl-covered') }; }); };
    const ppClose = pg => pg.evaluate(() => { const b = document.querySelector('.vl-full.pp .vl-full-x'); if (b) b.click(); });
    // (a) a BOARD ROW (p3 = ALICE's second phone): tap BOB's card
    await openBoard('all');
    const bobRows = await p3.$$eval('.bd-rows .bd-row', els => els.map(e => ({ id: e.dataset.id, me: e.classList.contains('is-me') })));
    const bob = bobRows.find(r => r.id === me1.profile.bid) || bobRows.find(r => !r.me);   // (CITY I: BOB's own row by his board id — the emulators keep earlier runs' players)
    ok(!!bob, 'the board has another player\'s row to tap');
    if (bob) {
      await p3.click(`.bd-row[data-id="${bob.id}"] .bd-open`);
      const a = await pp(p3);
      const bobName = String((await val(`profiles/${me1.pid}/n`)) || me1.profile.n).toUpperCase();
      ok(a.card && a.lv && a.dots && a.covered && a.text.includes(bobName), `THE PLAYER PAGE from a board row: ${bobName}'s card + LV + ⋯, over a covered page${a.card && a.lv && a.dots && a.covered && a.text.includes(bobName) ? '' : ` [card ${a.card} lv ${a.lv} more ${a.dots} covered ${a.covered} name ${bobName} text ${a.text.slice(0, 400)}]`}`);
      ok(!/MATCHES PLAYED|WIN RATE|BEST GAME/.test(a.text) && !a.text.includes(String(me1.pid).toUpperCase()), 'NOT the stats, NOT the best game, never the profile id');
      await shotAll(p3, 'pf-07c-player-page', REVIEW_SIZES.slice(0, 1));
      await ppClose(p3);
      await p3.waitForFunction(() => !document.querySelector('.vl-full.pp') && !document.body.classList.contains('vl-covered'), { timeout: 5000 });
      ok(true, 'CLOSE: the page goes + the cover lifts');
    }
    // (b) a ROOM's NAME TAG (p0 + p1 share a room): ALICE taps BOB's tag → his page, ADD FRIEND (no friendship yet)
    const bobUid = await p1.evaluate(() => import('/js/store.js').then(m => m.state.uid));
    const tapTag = (pg, uid) => pg.evaluate(u => { const t = document.querySelector(`.rc-tag[data-uid="${u}"]`); if (!t) return false; const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; t.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true })); t.dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, bubbles: true })); return true; }, uid);
    await p0.evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'title' })));
    await p0.waitForSelector(`.rc-tag[data-uid="${bobUid}"]`, { timeout: 15000 });
    ok(await tapTag(p0, bobUid), 'the room: BOB\'s name tag tapped');
    const b = await pp(p0);
    ok(b.card && b.lv, 'THE PLAYER PAGE from a room\'s name tag');
    await p0.waitForFunction(() => /ADD FRIEND/.test((document.querySelector('.vl-full.pp .pp-main') || {}).textContent || ''), { timeout: 10000 }).catch(() => {});
    ok(/ADD FRIEND/.test(await p0.$eval('.vl-full.pp .pp-main', e => e.textContent).catch(() => '')), '…not friends yet: ADD FRIEND');
    await ppClose(p0);
    // (c) a FRIEND: ALICE asks, BOB accepts → ALICE's friends list (slim cards, BOB HERE) → his page
    await p0.evaluate(pid => import('/js/profile/friends.js').then(m => m.friendDo('add', { pid })), me1.pid);
    await p1.evaluate(pid => import('/js/profile/friends.js').then(m => m.friendDo('accept', { pid })), me0.pid);
    await p0.evaluate(() => import('/js/profile/friends.js').then(m => m.loadFriends({ fresh: true })));
    await p0.evaluate(() => import('/js/screens/profile.js').then(m => m.openCard()));   // (in a room: YOUR CARD opens over the city)
    await p0.waitForSelector(`.fr-crow[data-pid="${me1.pid}"] .fr-open .vl-strip`, { timeout: 20000 });
    ok(!!(await p0.$(`.fr-crow[data-pid="${me1.pid}"] .fr-here`)), 'YOU → FRIENDS: BOB as a slim card, HERE (in your room)');
    ok(/XP THIS WEEK/.test(await p0.$eval(`.fr-crow[data-pid="${me1.pid}"] .fr-wx`, e => e.textContent)), '…this week\'s XP under his card');
    await p0.click(`.fr-crow[data-pid="${me1.pid}"] .fr-open`);
    const c = await pp(p0);
    ok(c.card && c.dots, 'THE PLAYER PAGE from the friends list');
    ok(!(await p0.$('.vl-full.pp .pp-invite')), '…no INVITE: he\'s already in your room');
    await ppClose(p0);
    await p0.evaluate(() => import('/js/screens/profile.js').then(m => m.closeCard()));
    // (e) a BLOCKER: BOB blocks ALICE → her look at his page is limited too (never told why)
    await p1.evaluate(pid => import('/js/profile/friends.js').then(m => m.friendDo('block', { pid })), me0.pid);
    await p0.evaluate(pid => import('/js/profile/player-page.js').then(m => m.openPlayer({ pid })), me1.pid);
    const e = await pp(p0, 'limited');
    ok(!e.card && !e.dots && /PRIVATE/.test(e.text), 'BLOCKED BY THEM: the same private page — no card, no ⋯ ADD, nothing that says a block');
    await ppClose(p0);
    await p1.evaluate(pid => import('/js/profile/friends.js').then(m => m.friendDo('unblock', { pid })), me0.pid);
    // (d) HIDDEN (opted out of the boards) → the name + the emblem only, no ⋯ — VETERAN (a page nobody fetched yet: the server keeps a player's own part 30 s)
    const me2 = await meOf(p2, 'f2');
    await p2.evaluate(() => import('/js/profile/me.js').then(m => m.setShown(false)));
    await p0.evaluate(pid => import('/js/profile/player-page.js').then(m => m.openPlayer({ pid })), me2.pid);
    const d = await pp(p0, 'limited');
    ok(!d.card && !d.dots && !d.lv, 'a HIDDEN player: the name + the emblem only — no card, no ⋯');
    await ppClose(p0);
    await p2.evaluate(() => import('/js/profile/me.js').then(m => m.setShown(true)));
    await p0.evaluate(() => import('/js/store.js').then(m => m.setState({ view: 'title' })));
    // (f) CARD NAMES YOU CAN SEE (the owner, Nov 13): ALICE wears a card BOB's phone has never been told the name of (he doesn't own it) — THE PLAYER
    //  PAGE's answer carries its name (`card.cn`, the worn card only) and the full card prints it; without it the name was blank
    {
      const cd0 = await val(`profiles/${me0.pid}/cd`), it0 = await val(`pstats/${me0.pid}/it/card-velvet`);
      await ref(`pstats/${me0.pid}/it/card-velvet`).set(1);
      await ref(`profiles/${me0.pid}/cd`).set('card-velvet');
      const look = () => p1.evaluate(async pid => {
        const { api } = await import('/js/profile/api.js'), F = await import('/js/vault/full.js'), I = await import('/js/core/items.js');
        const d = await api('profile', { action: 'player', pid });
        const nm = el => ((el.querySelector('.vl-fc-card') || {}).textContent || '').trim();
        const c = d.card || {};
        return { cd: c.cd, cn: c.cn || null, known: !!(I.ITEM['card-velvet'] && I.ITEM['card-velvet'].name), served: nm(F.fullCardEl({ card: 'card-velvet', who: { name: 'ALICE', cardName: c.cn } })), bare: nm(F.fullCardEl({ card: 'card-velvet', who: { name: 'ALICE' } })), json: JSON.stringify(d) };
      }, me0.pid);
      let r = await look();
      for (let i = 0; i < 25 && r.cd !== 'card-velvet'; i++) { await sleep(2000); r = await look(); }   // (the server keeps a player's own part 30 s)
      ok(r.cd === 'card-velvet' && !r.known && !r.bare, `BOB's phone doesn't know the card's name on its own (${JSON.stringify({ cd: r.cd, known: r.known, bare: r.bare })})`);
      ok(r.cn === 'VELVET ROOM' && r.served === 'VELVET ROOM', `CARD NAMES YOU CAN SEE: the answer names the WORN card and the full card prints it (${r.cn} / ${r.served})`);
      ok(!/SILVER CHROME|EMERALD & BRASS|NEON GLASS/.test(r.json), '…and no other item\'s name rides on the answer');
      await ref(`profiles/${me0.pid}/cd`).set(cd0 == null ? null : cd0);
      await ref(`pstats/${me0.pid}/it/card-velvet`).set(it0 == null ? null : it0);
    }
  }

  // ---- 9. the public page, for anyone
  const ctx = await browser.createBrowserContext();
  const pub = await ctx.newPage();
  await pub.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await pub.goto(`${BASE}/board?g=xp&p=all`);
  await pub.waitForSelector('.bd-row:not(.is-skel)', { timeout: 20000 });
  ok(await pub.$('.bd-play'), 'neonspeakeasy.com/board: the board for anyone, with PLAY NOW');
  const pubText = await pub.$eval('.bd-rows', el => el.textContent.toUpperCase());
  // (THE SPEED PASS: the player's CURRENT username — this test renamed ALICE to KATIEJO in CUSTOMIZE above; the old check passed on a stale row)
  const nowName = String((await val(`profiles/${me0.pid}/n`)) || me0.profile.n).toUpperCase();
  ok(pubText.includes(nowName) && !pubText.includes(String(me0.pid).toUpperCase()) && !pubText.includes(String(me1.pid).toUpperCase()), `the public page: ${nowName}'s USERNAME on it — never a profile id (${pubText.slice(0, 80)})`);
  await shotAll(pub, 'pf-08-public');
  await ctx.close();

  // ---- 10. OVERCLOCK CARDS (Nov 5 night — LAST, so the checks above keep their one-match ALICE) + the owner's ADD-ON: the cards unlock from the room's OWN record of an OVERCLOCK match (the server's
  //  replay — core/match-report.js#overclockExtra), the podium's end-of-round moment reveals them (the achievement row: the REAL item's tile +
  //  "X% of players have this"); a SOLO run reads SOLO RUN · Just you and never counts as hosting a room
  {
    const ocFinal = (pts, parts = Object.keys(pts[0])) => ({ id: 'overclock', matchId: `e2eoc${Date.now().toString(36).slice(-6)}`, phase: 'final', phaseStartAt: Date.now(), phaseEndsAt: Date.now() + 60_000,
      participants: Object.fromEntries(parts.map(u => [u, true])), settings: { mode: 'quick' }, total: 6, ci: 5, order: ['trivia', 'truefalse', 'math', 'pattern', 'count', 'trivia'],
      results: Object.fromEntries(pts.map((r, ci) => [ci, Object.fromEntries(Object.entries(r).map(([u, v]) => [u, { pts: v, ok: v > 0 ? 1 : 0, parts: 1 }]))])) });
    // (FR7 FIXES B — A SEAT IS NOT A PLAY: a real match leaves each player's OWN node — the board at a challenge's open / PRISM's save; this
    //  scripted final writes them as the phones would, before the final lands)
    const proveAll = async (g) => {
      for (const u of Object.keys(g.participants || {})) {
        if (g.id === 'overclock') await ref(`rooms/${H.code}/oc/${g.matchId}/0/${u}`).set({ p: 0, ok: 0, n: 1, done: false, at: Date.now() });
        if (g.id === 'prism') await ref(`rooms/${H.code}/prism/${g.matchId}/${u}`).set({ st: 'out', at: Date.now() });
      }
    };
    // (OC10 — THE SERVER GRADES OVERCLOCK SOLO: a scripted SOLO final carries its run's proof tree — the GO, the head, a leaf a challenge — or it
    //  pays nothing; its game is the one the GO's seed made. `p` = how well it played)
    const ocSolo = (p, tag, uid = uids[0]) => {
      const go = Date.now() - 1000, m = `e2eso${tag}${Date.now().toString(36).slice(-5)}`;
      const R = playSoloRun({ code: H.code, uid, matchId: m, go, mode: 'quick', p, speed: 0.05, seedTag: m });
      return { ...R.game, phaseStartAt: Date.now(), phaseEndsAt: Date.now() + 60_000, ci: 5, proof: { t0: go - 40, [uid]: R.node }, sc: Object.values(R.phone).reduce((t, r) => t + r.pts, 0) };
    };
    const playOc = async (g0, names, label) => {
      const { proof, sc, ps, ...g } = g0;   // (the challenges' start stamps `ps` are the SERVER's (=== now) — written below as the server stamped them)
      if (proof) await ref(`rooms/${H.code}/ocs/${g.matchId}`).set(proof);
      await sleep(2500);   // (BOB's own report of the last match lands first — a reset under a running transaction aborts it)
      for (const pid of [me0.pid, me1.pid]) await ref(`pstats/${pid}`).update({ last: null, lg: null });   // (the server's 45-s gap between counted matches)
      await H.backToLobby(p0).catch(() => {}); await sleep(800);
      await proveAll(g);
      const solo = Object.keys(g.participants).length === 1;   // (a SOLO run's night points are 0 — the host writes them so; the server checks)
      const pl = Object.fromEntries(Object.keys(g.participants).map((u, i) => [u, solo ? 0 : 3 - i]));
      await p0.evaluate(async (c, gm, nm, p) => { const fb = await import('/js/firebase.js'); await fb.update(fb.dbRef(`rooms/${c}`), { game: gm, 'meta/status': 'playing', [`night/${gm.matchId}`]: { g: gm.id, at: fb.serverTimestamp(), p, n: nm } }); }, H.code, g, names, pl);
      if (ps) await ref(`rooms/${H.code}/game/ps`).set(ps);
      await p0.waitForSelector('.final', { timeout: 20000 });
      await p0.waitForSelector('.pg-moment', { timeout: 20000 });
      await p0.evaluate(() => document.querySelector('.pg-moment').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
      await sleep(1200);
      for (let i = 0; i < 3 && await p0.$('.pg-up.is-on'); i++) { await p0.evaluate(() => document.querySelector('.pg-moment').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); await sleep(900); }
      await p0.waitForSelector('.pg-moment.is-end', { timeout: 6000 });
      await p0.evaluate(() => { const m = document.querySelector('.pg-more'); if (m) m.click(); });
      await sleep(1500);   // (the tiles' pictures land a beat after the row: the vault's emblem / the card's art)
      const st = await p0.evaluate(() => ({ place: document.querySelector('.pg-place').textContent, sub: (document.querySelector('.pg-sub') || {}).textContent || '',
        ach: [...document.querySelectorAll('.pg-ach')].map(r => ({ id: r.dataset.id, name: r.querySelector('div > b').textContent, tile: (r.querySelector('.pg-sw') || {}).className || '', real: !!r.querySelector('.pg-sw .ve, .pg-sw .pg-sw-card') })) }));
      await H.shot(p0, `pf-oc-${label}-390x844`);
      await p0.click('.pg-moment .pg-btn');
      await p0.waitForFunction(() => !document.querySelector('.pg-moment'), { timeout: 4000 });
      return st;
    };
    const names = { [uids[0]]: 'ALICE', [uids[1]]: 'BOB' };
    const oc0 = Number(await val(`pstats/${me0.pid}/g/overclock/p`)) || 0;   // (CITY I: step 3's match is an OVERCLOCK one now)
    // REDLINE: ALICE alone on top of all six (2 players, QUICK)
    const a = await playOc(ocFinal(Array.from({ length: 6 }, () => ({ [uids[0]]: 150, [uids[1]]: 130 }))), names, 'redline');
    const rl = a.ach.find(x => x.id === 'redline');
    ok(!!rl && rl.name === 'REDLINE' && /is-card/.test(rl.tile) && rl.real, `REDLINE: unlocked from the room's own record + revealed on the podium — its card's tile (${a.place} · ${a.ach.map(x => x.name).join(', ')})`);
    ok(!!(await val(`pstats/${me0.pid}/it/card-redline`)) && !(await val(`pstats/${me1.pid}/it/card-redline`)), 'the server granted REDLINE to ALICE only');
    ok(/Two players/.test(a.sub), `a 2-player match reads "${a.sub}"`);
    // PHOTO FINISH: ALICE by exactly one point (BOB takes a challenge: no sweep)
    const b = await playOc(ocFinal(Array.from({ length: 6 }, (_, ci) => (ci === 0 ? { [uids[0]]: 61, [uids[1]]: 100 } : ci === 1 ? { [uids[0]]: 100, [uids[1]]: 60 } : { [uids[0]]: 50, [uids[1]]: 50 }))), names, 'photofinish');
    ok(b.ach.some(x => x.id === 'photo-finish' && x.real) && !b.ach.some(x => x.id === 'redline'), `PHOTO FINISH: won by one point → revealed (${b.ach.map(x => x.name).join(', ')})`);
    ok(!!(await val(`pstats/${me0.pid}/it/card-photofinish`)), 'the server granted PHOTO FINISH');
    // the same match reported again: nothing new
    await p0.evaluate(() => import('/js/profile/queue.js').then(m => { for (const k of Object.keys(localStorage)) if (/:rdone$/.test(k)) localStorage.removeItem(k); return m.queueReport(window.__arcade.state.code, window.__arcade.state.game); }));
    await sleep(2500);
    { const n = Number(await val(`pstats/${me0.pid}/g/overclock/p`)) || 0; ok(n === oc0 + 2, `a re-sent report is still counted once (${oc0} + 2 OVERCLOCK matches = ${n})`); }
    // THE ADD-ON: a SOLO run → SOLO RUN · Just you; hosting untouched; HOUSE WARMING (from her first hosted room) kept
    const ho0 = await val(`pstats/${me0.pid}/pa/ho`);
    // (CITY PART 1 — ONE BOARD: the earlier QUICK room matches put ALICE's BEST QUICK RUN at 900 — this solo run (155 a challenge = 930) beats it)
    const S1 = ocSolo(1, 'a');
    const s = await playOc(S1, { [uids[0]]: 'ALICE' }, 'solo');
    // (THE XP SCREEN + THE RACE, Dec 1: the mode line reads SOLO RUN alone — never a match number, never "Just you"; the line under it = the score or nothing)
    ok(s.place === 'SOLO RUN' && !/Just you|players|MATCH/.test(s.sub), `a SOLO run reads "${s.place}${s.sub ? ` · ${s.sub}` : ''}"`);
    ok((await val(`pstats/${me0.pid}/pa/ho`)) === ho0, `a SOLO run never counts as hosting (ho ${ho0} → ${await val(`pstats/${me0.pid}/pa/ho`)})`);
    ok(!!(await val(`pstats/${me0.pid}/ac/house-warming`)), 'HOUSE WARMING stays with who has it');
    ok(!!(await val(`pstats/${me0.pid}/it/card-redline`)), 'REDLINE is still hers');
    // OC5 — THE QUICK SOLO PERSONAL BEST (CITY PART 1: the ONE board, overclock-quick — solo or room): that SOLO QUICK run is on it (its total); the victory body
    // says NEW PERSONAL BEST; a lower run afterwards says YOUR SCORE + YOUR BEST (the outcome's bests)
    // (OC10 — THE SERVER GRADES OVERCLOCK SOLO: a VERIFIED solo QUICK run counts on THE ONE BOARD — was THE FIX PASS S4's "room matches only")
    const best1 = Math.max(900, S1.sc);
    const qs = await val(`pstats/${me0.pid}/b/overclock-quick`);
    ok(qs && qs.a === best1, `THE VERIFIED SOLO QUICK RUN on THE ONE BOARD — the server's ${S1.sc} against the room matches' 900 (${JSON.stringify(qs)})`);
    const v1 = await p0.evaluate(() => ({ stamp: (document.querySelector('.oc-vic-stamp b') || {}).textContent, best: (document.querySelector('.oc-vic-best') || {}).textContent }));
    ok((v1.stamp === 'NEW PERSONAL BEST') === (S1.sc > 900), `THE SOLO VICTORY claims a best only from the server's answer: "${v1.stamp}" (${v1.best})`);
    await playOc(ocSolo(0.5, 'b'), { [uids[0]]: 'ALICE' }, 'solo-lower');
    await sleep(800);
    const v2 = await p0.evaluate(() => ({ stamp: (document.querySelector('.oc-vic-stamp b') || {}).textContent, best: (document.querySelector('.oc-vic-best') || {}).textContent }));
    ok(v2.stamp !== 'NEW PERSONAL BEST', `THE SOLO VICTORY, not a best: "${v2.stamp}" + "${v2.best}"`);
    ok((await val(`pstats/${me0.pid}/b/overclock-quick`)).a === best1, `the board keeps the best (${best1})`);
    // OC5 — THE HORSESHOE: ALICE backed the winning horse of a DUMB LUCK race (the server replays the draw from the room's record), BOB didn't
    const L = await import('../../js/games/overclock/luck.js');
    const hs = ocFinal(Array.from({ length: 6 }, (_, ci) => ({ [uids[0]]: 90 + ci, [uids[1]]: 100 })));
    hs.order = ['math', 'memory', 'dumbluck', 'stroop', 'count', 'trivia'];
    hs.seed = 'e2e-horseshoe';
    const fld = L.dlField(hs.seed, 2), pk = { [uids[0]]: 4, [uids[1]]: 1 };
    let lk = Date.now();
    while (L.dlDraw(hs.seed, 2, fld, pk, lk) !== 4) lk++;
    hs.dl = { 2: { pk, lk, w: 4 } };
    hs.results[2] = L.dlResults(hs, 2, hs.dl[2]);
    const h1 = await playOc(hs, names, 'horseshoe');
    const hr = h1.ach.find(x => x.id === 'horseshoe');
    ok(!!hr && hr.name === 'HORSESHOE', `THE HORSESHOE: unlocked from the replayed race + revealed (${h1.ach.map(x => x.name).join(', ')} — its art is THE LAB's: the placeholder tile)`);
    ok(!!(await val(`pstats/${me0.pid}/it/emb-horseshoe`)) && !(await val(`pstats/${me1.pid}/it/emb-horseshoe`)), 'the server granted THE HORSESHOE to ALICE only (BOB backed a loser)');
    ok(!!(await val(`pstats/${me0.pid}/pa/gf/overclock-horseshoe`)), 'the flag is kept with a DASH (overclock-horseshoe)');

    // PD-5B — PRISM DROP's THREE CARDS, from the room's OWN record: a BATTLE ALICE wins after her stack reached the danger zone (dz), with a KO
    // (BOB's elimination credited to her) + a perfect clear → FIRST KO + PERFECT CLEAR + COMEBACK to ALICE; BOB's perfect clear in the same
    // match → his PERFECT CLEAR only (no KO, no win); COMEBACK never raises COMEBACK KID
    const now = Date.now();
    const pdFinal = { id: 'prism', matchId: `e2epd${now.toString(36).slice(-6)}`, phase: 'final', phaseStartAt: now, phaseEndsAt: null, settings: { mode: 'battle' },
      participants: { [uids[0]]: true, [uids[1]]: true }, seed: 'e2e-pd', songs: ['prism1'], sd: [188787], pl0: 0, songStartAt: now - 120_000, playStartAt: now - 110_000,
      endAt: null, n0: 2, set: 'night', winner: uids[0], ko: { [uids[0]]: 1 }, bd: {}, calls: {},
      out: { [uids[1]]: { at: now - 10_000, place: 2, rem: 1, by: uids[0], gone: false } },
      results: { [uids[0]]: { sc: 12000, ln: 30, lv: 4, mc: 3, se: 18, best: 'tsingle', ko: 1, bd: 0, pc: 1, dz: 1 }, [uids[1]]: { sc: 9000, ln: 22, lv: 3, mc: 2, se: 12, best: 'double', ko: 0, bd: 0, pc: 1 } } };
    const pd = await playOc(pdFinal, names, 'prism-cards');
    const pdIds = pd.ach.map(x => x.id);
    ok(['first-ko', 'perfect-clear', 'comeback'].every(id => pdIds.includes(id)) && !pdIds.includes('comeback-kid'), `PD-5B: FIRST KO + PERFECT CLEAR + COMEBACK unlocked from the room's own record + revealed (${pd.ach.map(x => x.name).join(', ')})`);
    ok(pd.ach.filter(x => ['first-ko', 'perfect-clear', 'comeback'].includes(x.id)).every(x => /is-card/.test(x.tile) && x.real), 'PD-5B: each one revealed with its card\'s tile');
    const has = async (pid, id) => !!(await val(`pstats/${pid}/it/${id}`));
    ok(await has(me0.pid, 'card-first-ko') && await has(me0.pid, 'card-perfect-clear') && await has(me0.pid, 'card-comeback'), 'PD-5B: the server granted all three to ALICE');
    ok(await has(me1.pid, 'card-perfect-clear') && !(await has(me1.pid, 'card-first-ko')) && !(await has(me1.pid, 'card-comeback')), 'PD-5B: BOB — his PERFECT CLEAR only (no KO, no win)');
    ok(!!(await val(`pstats/${me0.pid}/pa/gf/prism-comeback`)) && !(await val(`pstats/${me0.pid}/ac/comeback-kid`)), 'PD-5B: the flag kept as prism-comeback — never COMEBACK KID');

    // PFIX-B (FABLE REVIEW finding 6) — THE FORGED MATCH through the real server (FOUR ON THE FLOOR — neither player has it yet): BOB's "four-line
    // best" with ONE line → nothing; ALICE's four-line best in a match that lasted 8 s → nothing; then an HONEST four-line best → the card (the
    // path works — the refusals above are the checks, not a broken award). The perfect-clear forgeries: tests/profiles.test.mjs (the same code).
    const fNow = Date.now();
    const forged = (id, playMs, res) => ({ ...pdFinal, matchId: `e2epf${id}${fNow.toString(36).slice(-5)}`, phaseStartAt: fNow, playStartAt: fNow - playMs, songStartAt: fNow - playMs - 8000,
      winner: uids[0], ko: {}, out: { [uids[1]]: { at: fNow - 1000, place: 2, rem: 1, by: null, gone: false } }, results: res });
    const quad = async pid => !!(await has(pid, 'emb-prism')) || !!(await val(`pstats/${pid}/pa/gf/prism-quad`));
    await playOc(forged('a', 110_000, { [uids[0]]: { sc: 5000, ln: 30, lv: 2, mc: 1, se: 2, best: 'double', ko: 0, bd: 0, pc: 0, pn: 90 }, [uids[1]]: { sc: 900, ln: 1, lv: 1, mc: 0, se: 0, best: 'quad', ko: 0, bd: 0, pc: 0, pn: 12 } }), names, 'prism-forged');
    ok(!(await quad(me1.pid)), 'PFIX-B: a "four-line best" with one line → no FOUR ON THE FLOOR');
    await playOc(forged('b', 8000, { [uids[0]]: { sc: 4000, ln: 40, lv: 2, mc: 3, se: 0, best: 'quad', ko: 0, bd: 0, pc: 0, pn: 60 }, [uids[1]]: { sc: 900, ln: 12, lv: 1, mc: 0, se: 0, best: 'double', ko: 0, bd: 0, pc: 0, pn: 40 } }), names, 'prism-short');
    ok(!(await quad(me0.pid)), 'PFIX-B: a four-line best in an 8-second match → no FOUR ON THE FLOOR');
    await playOc(forged('c', 110_000, { [uids[0]]: { sc: 900, ln: 12, lv: 1, mc: 0, se: 0, best: 'double', ko: 0, bd: 0, pc: 0, pn: 40 }, [uids[1]]: { sc: 6000, ln: 24, lv: 2, mc: 2, se: 0, best: 'quad', ko: 0, bd: 0, pc: 0, pn: 70 } }), names, 'prism-honest-quad');
    ok(await quad(me1.pid), 'PFIX-B: an honest four-line best (24 lines, 70 pieces, 110 s) → FOUR ON THE FLOOR (the path works)');

    // THE CARD PASS — B1: AN EMPTY SOLO RUN NEVER COUNTS — ALICE alone, nothing answered, 0 points: the podium as ever, but no solo XP,
    // no streak day, no solo-lane count, no match counted (the server's skip 'empty')
    const putGame = async (g0, pl) => {
      const { proof, sc, ps, ...g } = g0;   // (OC10: a proven solo run's tree + the server's start stamps, as in playOc)
      await sleep(2500);
      for (const pid of [me0.pid, me1.pid]) await ref(`pstats/${pid}`).update({ last: null, lg: null });
      await H.backToLobby(p0).catch(() => {}); await sleep(800);
      await proveAll(g);
      if (proof) await ref(`rooms/${H.code}/ocs/${g.matchId}`).set(proof);
      await p0.evaluate(async (c, gm, nm, pp) => { const fb = await import('/js/firebase.js'); await fb.update(fb.dbRef(`rooms/${c}`), { game: gm, 'meta/status': 'playing', [`night/${gm.matchId}`]: { g: gm.id, at: fb.serverTimestamp(), p: pp, n: nm } }); }, H.code, g, Object.fromEntries(Object.keys(g.participants).map(u => [u, names[u]])), pl);
      if (ps) await ref(`rooms/${H.code}/game/ps`).set(ps);
    };
    const b1 = { xp: await val(`pstats/${me0.pid}/xp`), p: await val(`pstats/${me0.pid}/g/overclock/p`), so: await val(`pstats/${me0.pid}/day/so`) };
    await putGame(ocFinal(Array.from({ length: 6 }, () => ({ [uids[0]]: 0 })), [uids[0]]), { [uids[0]]: 0 });
    await p0.waitForSelector('.final', { timeout: 20000 });
    await sleep(5000);   // (the report's round trip: the moment would be up by now)
    const b1a = { xp: await val(`pstats/${me0.pid}/xp`), p: await val(`pstats/${me0.pid}/g/overclock/p`), so: await val(`pstats/${me0.pid}/day/so`) };
    ok(b1a.xp === b1.xp && b1a.p === b1.p && b1a.so === b1.so, `B1: an EMPTY solo run pays nothing — XP ${b1.xp} → ${b1a.xp}, matches ${b1.p} → ${b1a.p}, solo count ${b1.so} → ${b1a.so}`);
    ok(!!(await p0.$('.final')) && !(await p0.$('.pg-moment')), 'B1: the podium shows as ever, no end-of-round moment for a run that never counted');
    await H.shot(p0, 'pf-oc-empty-solo-390x844');

    // THE CARD PASS — B8: THE /api-DOWN SOLO PATH — BOB alone with /api unreachable: the run finishes cleanly (the podium, no error), the
    // result waits in the queue, and is sent + counted once /api is back (exactly once)
    const bobP = await val(`pstats/${me1.pid}/g/overclock/p`) || 0;
    const errs0 = H.errors.length;
    blockApi = true;
    await p1.evaluate(s => localStorage.removeItem(`na:${s}:rq`), slotOf(1));
    await putGame(ocSolo(0.8, 'c', uids[1]), { [uids[1]]: 0 });   // (OC10: BOB's run carries its proof tree — an unproven one pays nothing at all)
    await p1.waitForSelector('.final', { timeout: 20000 });
    await sleep(2500);
    const q8 = await p1.evaluate(s => (JSON.parse(localStorage.getItem(`na:${s}:rq`) || '[]')).length, slotOf(1));
    ok(q8 === 1, `B8: /api down — BOB's solo result waits in the queue (${q8})`);
    ok(!!(await p1.$('.final')) && !(await p1.$('.pg-moment')) && H.errors.length === errs0, `B8: /api down — the solo podium shows, no crash (${H.errors.slice(errs0).join(' | ') || 'no errors'})`);
    await H.shot(p1, 'pf-oc-solo-apidown-390x844');
    blockApi = false;
    await p1.evaluate(() => import('/js/profile/queue.js').then(m => m.flush(true)));
    await p1.waitForFunction(s => !(JSON.parse(localStorage.getItem(`na:${s}:rq`) || '[]')).length, { timeout: 20000 }, slotOf(1));
    await sleep(1500);
    const bobP2 = await val(`pstats/${me1.pid}/g/overclock/p`) || 0;
    ok(bobP2 === bobP + 1, `B8: /api back — the queued solo run was sent + counted once (${bobP} → ${bobP2})`);
    await H.backToLobby(p0).catch(() => {});
  }

  // ---- 11. THE CARD PASS — THE GIFT QUEUE: five gifts waiting → five reveals IN ORDER, "GIFT n OF 5", tap → the next; a refresh mid-line
  //  resumes at the next unseen (numbered in the same line); the line is cleared at the end
  //  (THE TWO MORE GIFTS PASS — A GIFT IS OFFERED, NOT EQUIPPED: each card offers EQUIP IT (the pink main → EQUIPPED ✓, the vault's own equip) or
  //   KEEP MY CARD (quiet — the card worn before untouched); after EQUIP IT the quiet button moves the line on)
  {
    const five = ['card-gift-playerone', 'card-gift-halloffame', 'card-gift-enforcer', 'card-gift-linebacker', 'card-gift-underlights'];
    await ref('/').update(Object.fromEntries(five.map(id => [`pstats/${me0.pid}/it/${id}`, Date.now()])));   // (granted, as the GIFT TOOL does)
    const worn0 = (await val(`profiles/${me0.pid}/cd`)) || null;
    await ref(`ppriv/${me0.pid}/gq`).set(Object.fromEntries(five.map((id, i) => [`-0e2e${i}`, { id, at: Date.now() + i }])));
    const shown = async n => {
      await p0.waitForSelector(`.vl-gift-head[data-gift="${n}/5"]`, { timeout: 20000 });
      await sleep(1600);   // (the flip lands)
      return p0.evaluate(() => ({ head: document.querySelector('.vl-gift-head small').textContent, btn: document.querySelector('.vl-full-x').textContent }));
    };
    const tapNext = async () => { await p0.click('.vl-full-x'); await sleep(250); };
    await p0.reload();
    let s1 = await shown(1);
    const equipTxt = () => p0.evaluate(() => { const b = document.querySelector('.vl-gift-equip'); return b ? b.textContent : null; });
    // (THE TRIM + GIFT PASS, Dec 16 — the owner's KID-SIMPLE reveal: EQUIP IT reads WEAR IT, KEEP MY CARD reads LATER; this check still named the old
    //  words — red since that pass on every run that reached it, fixed in OC10: the words, never the flow)
    ok(s1.head === 'GIFT 1 OF 5' && s1.btn === 'LATER' && (await equipTxt()) === 'WEAR IT', `THE GIFT QUEUE: the first of five OFFERED — WEAR IT / LATER ("${s1.head}" · "${s1.btn}")`);
    ok(((await val(`profiles/${me0.pid}/cd`)) || null) === worn0, 'A GIFT IS OFFERED, NOT EQUIPPED: the card worn before is still worn');
    await H.shot(p0, 'pf-gq-1of5-390x844');
    await p0.click('.vl-gift-equip');
    await p0.waitForFunction(() => { const b = document.querySelector('.vl-gift-equip'); return b && b.textContent === 'EQUIPPED ✓'; }, { timeout: 15000 });
    const after1 = await p0.evaluate(() => document.querySelector('.vl-full-x').textContent);
    ok((await val(`profiles/${me0.pid}/cd`)) === 'card-gift-playerone' && after1 === 'NEXT GIFT ›', `EQUIP IT → EQUIPPED ✓ (the server wears it), the quiet button → "${after1}"`);
    await H.shot(p0, 'pf-gq-equipped-390x844');
    await tapNext();
    const s2 = await shown(2);
    ok(s2.head === 'GIFT 2 OF 5', `tap → the next ("${s2.head}")`);
    await tapNext();   // (KEEP MY CARD)
    ok((await val(`profiles/${me0.pid}/cd`)) === 'card-gift-playerone', 'KEEP MY CARD: the card worn before stays on');
    await shown(3);
    await sleep(800);   // (the two 'seen' calls land)
    const seen = Object.values((await val(`ppriv/${me0.pid}/gq`)) || {}).filter(g => g.s).length;
    ok(seen === 2, `each one marked seen as it closes (${seen} of 5)`);
    await p0.reload();
    const s3 = await shown(3);
    ok(s3.head === 'GIFT 3 OF 5', `a refresh mid-line resumes at the next unseen — never a replay ("${s3.head}")`);
    await tapNext(); await shown(4); await tapNext();
    const s5 = await shown(5);
    ok(s5.head === 'GIFT 5 OF 5' && s5.btn === 'LATER', `the last one: "${s5.head}" · "${s5.btn}"`);
    await H.shot(p0, 'pf-gq-5of5-390x844');
    await tapNext();
    await sleep(1500);
    ok(!(await p0.$('.vl-gift-head')) && (await val(`ppriv/${me0.pid}/gq`)) == null, 'all five seen → the line is cleared, nothing left on screen');
  }
});
