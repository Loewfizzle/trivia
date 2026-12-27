// PLAY NOW — the dock's PLAY → THE GAMES SHELF → THE GAME CARD → a SOLO RUN IN ONE TAP (+ PLAY WITH FRIENDS, a sign tap, HOLD'EM's card),
// in Safari's engine AND Chromium (Playwright's WebKit / Chromium, 390×844 as a phone), on the emulators (scripts/serve.mjs --emu):
//   solo     PLAY → PRISM DROP → PLAY NOW: playing (the SOLO START's walk ends) within ~3 s of the tap · the room LOCKED + flagged, its code
//            NOT a hush word, never on screen / in the address bar, no hush/ entry · the run ended → the podium's foot = PLAY AGAIN + BACK TO
//            THE CITY (no BACK TO THE ROOM) · PLAY AGAIN → a new run (the 's' start) · BACK TO THE CITY → the room node GONE, no hush/
//            rested, the database line PARKED (0 sockets after the grace — CONN)
//   friends  PRISM DROP's card → PLAY WITH FRIENDS → a normal room (unlocked, not solo) with PRISM DROP's options open
//   holdem   HOLD'EM's card: no PLAY NOW — "Needs 2+ players" + PLAY WITH FRIENDS (the main) → a room with HOLD'EM's options open
//   noname   a phone without a name: PLAY NOW / PLAY WITH FRIENDS → the form that asks for it, nothing standing over it · an abandoned PLAY NOW never picks
//            the game of a PLAY WITH FRIENDS after it · the name typed → the room
//   sign     a tap on the PRISM DROP sign in the skyline → PRISM DROP's card
//   pause    THE DROP B add-on: a solo SURVIVAL hidden 60 s → its clock + engine stand still, the 3-2-1 back, the result = time PLAYED, the
//            podium's board; a SCORE RUSH hidden 20 s mid-song → the song + the clock stand where they stopped
//   (PD-6: the solo case also checks BOTH solo tubes, PLAY AGAIN keeping the mode, and the podium's XP line — runs 1, 3, 4 pay; the 5th says DONE)
//   node tests/integration/e2e-playnow.mjs [--browser webkit|chromium] [--base http://localhost:5173] [--only solo,lost,one,friends,noname,holdem,pause,sign,quit] [--shots DIR]
import { noticeSeen } from './kit/notice-seen.mjs';   // (a new week's notice never covers a test phone)
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync, readFileSync } from 'node:fs';
import { guardUrl } from './kit/live-guard.mjs';
import { planned } from './kit/planned.mjs';
planned('e2e-playnow', 50, () => results.length, { part: process.argv.some(a => a.startsWith('--only')) });   // (BUG HUNT, Dec 22: an early end is a failure)

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5173'), BROWSER = opt('browser', 'webkit'), ONLY = (opt('only', '') || '').split(',').filter(Boolean), SHOTS = opt('shots', '');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pw = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const browser = await pw[BROWSER].launch(BROWSER === 'chromium' ? { executablePath: process.env.CHROME || 'C:/Users/benja/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe' } : {});
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb';
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: { Authorization: 'Bearer owner' } }).then(r => r.json());
const HUSH = new Set(JSON.parse(readFileSync(new URL('../../data/hushwords.json', import.meta.url), 'utf8')).map(w => w.toUpperCase()));
const results = [];
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(c ? 'OK  ' : 'FAIL', `${BROWSER}: ${what}`); };
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade';

async function phone(name, { nameless = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: BROWSER === 'webkit', hasTouch: true });
  const slot = `pn${name.slice(0, 3)}${Date.now() % 1000}`;
  await ctx.addInitScript(([s, n, no]) => { try { localStorage.setItem('nd:entered', '1'); if (!no) localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: n, color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ } }, [slot, name.toUpperCase().slice(0, 8), nameless]);
  const p = await noticeSeen(await ctx.newPage());
  const errs = [];
  p.on('pageerror', e => { if (!/ResizeObserver loop/i.test(e.message)) errs.push(e.message); });   // (the browser's own benign notice — errlog.js ignores it too)
  if (process.env.PN_DEBUG) p.on('console', m => console.log(`   [${name} ${m.type()}] ${m.text().slice(0, 240)}`));
  const ev = js => p.evaluate(js);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(80); } return false; };
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2&when=2026-11-10T20:30&conngrace=4000`, 'e2e-playnow.mjs'));
  if (!await waitFor(UP, 45000)) throw new Error(`${name}: the city never came up`);
  await waitFor('!!(window.__arcade.state.ready && window.__arcade.state.uid)', 20000);
  return { ctx, p, ev, waitFor, errs, shot: async n => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${BROWSER}-${n}.png`) }); } };
}
const S = 'window.__arcade.state';
async function openCard(P, game) {
  // (THE HARDENING PASS — NO RED IS EVER CARRIED: the pause part tapped PLAY the moment the route said 'title' — on the Beelink's software-GL
  //  WebKit the city was not SHOWN yet and the tap fell on the covered city (red 2 of 3 runs). The same readiness the quit part waits for: the
  //  city shown + its PLAY tab — then the tap must open the shelf within 5 s as before)
  await P.waitFor(`!${S}.code && window.__arcade.route() === 'title' && !!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!document.querySelector('.nd-tab-play')`, 15000);
  await P.ev("document.querySelector('.nd-tab-play').click()");
  if (!await P.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row')", 5000)) throw new Error('the shelf never opened');
  await P.ev(`document.querySelector('.nd-shelf-row[data-game="${game}"]').click()`);
  if (!await P.waitFor(`!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game="${game}"]')`, 5000)) throw new Error(`${game}'s card never opened`);
}
/** the run to its end: the clock pushed past endAt (the host is this phone) → the podium */
async function endRun(P) {
  await P.ev(`(async () => { const s = ${S}, f = await import('/js/firebase.js'), g = s.game, n = f.serverNow(), sh = (g.endAt || n) - n + 2000;
    const patch = {}; for (const k of ['songStartAt', 'playStartAt', 'endAt', 'startAt', 'at']) if (typeof g[k] === 'number') patch[k] = g[k] - sh;
    await f.update(f.dbRef('rooms/' + s.code + '/game'), patch); })()`).catch(() => {});
  return P.waitFor(`${S}.game && ${S}.game.phase === 'final' && !!document.querySelector('.final .final-actions')`, 60000);
}

// PD-6 ADD-ON: the solo podium's XP line (the server's outcome — it lands a moment after the podium)
const LINE = "(document.querySelector('.final .rc-solo') || {}).textContent || ''";
const soloLine = (P, want) => P.waitFor(`${LINE} === ${JSON.stringify(want)} && !document.querySelector('.final .rc-xp')`, 75000);   // (a run within 45 s of the last credit waits for the server's retryAfter — M4)
/** the test bot plays a few seconds (a run the server can verify) · a SURVIVAL run to its podium (topOut) */
async function botPlays(P, ms = 8000) {
  await P.waitFor('!!(window.__prism && window.__prism.engine && window.__prism.engine() && window.__prism.engine().cur)', 30000);
  await P.ev('window.__prism.bot({ skill: 0.85, every: 90, seed: 7 })'); await sleep(ms);
  await P.ev('window.__prism.stopBot()');
}
async function topOut(P) {   // (a REAL top-out the server's replay accepts: a careless bot dropping fast — never injected rows)
  await P.waitFor('!!(window.__prism && window.__prism.engine && window.__prism.engine() && window.__prism.engine().cur)', 30000);
  await sleep(1500);
  await P.ev('window.__prism.bot({ skill: 0, every: 40, seed: 3 })');
  const end = await P.waitFor(`${S}.game && ${S}.game.phase === 'final' && !!document.querySelector('.final .final-actions')`, 90000);
  await P.ev('window.__prism && window.__prism.stopBot && window.__prism.stopBot()').catch(() => {});
  return end;
}

try {
  if (!ONLY.length || ONLY.includes('solo')) {
    const P = await phone('soloist');
    await openCard(P, 'prism');
    // (PD-6 — TWO SOLO BUTTONS: PRISM DROP's SOLO_RUNS → SCORE RUSH · ONE SONG (the pink MAIN) + SURVIVAL · UNTIL YOU TOP OUT (plain) + PLAY WITH FRIENDS)
    const btns = await P.ev("[...document.querySelectorAll('.nd-card-actions .btn')].map(b => [b.dataset.act, b.dataset.mode || '', (b.querySelector('span') || b).textContent.trim(), (b.querySelector('small') || {}).textContent || '', /btn-primary/.test(b.className) ? 'MAIN' : 'plain'].join(':'))");
    // (THE DROP B add-on — Ben: one pink read as "pre-selected" → all three the SAME plain white tube, no MAIN on this card; the pills → ONE plain line)
    ok(btns.length === 3 && btns[0] === 'solo:rush:SCORE RUSH:ONE SONG:plain' && btns[1] === 'solo:survival:SURVIVAL:UNTIL YOU TOP OUT:plain' && btns[2] === 'friends::PLAY WITH FRIENDS::plain', `PRISM DROP's card: SCORE RUSH · ONE SONG + SURVIVAL · UNTIL YOU TOP OUT + PLAY WITH FRIENDS — three EQUAL plain tubes (${btns.join(' | ')})`);
    const metaLine = await P.ev("(() => { const e = document.querySelector('.nd-pv-meta'); return e ? { text: e.textContent, spans: e.querySelectorAll('span').length } : null; })()");
    ok(metaLine && metaLine.spans === 0 && /^SOLO · \d–\d PLAYERS · ABOUT \d+ MIN$/.test(metaLine.text), `ONE plain info line, no pills (${metaLine && metaLine.text})`);
    await P.shot('card-prism');
    // (THE DROP B add-on: the card in Safari WITH its toolbars — 390 × 650 / 402 × 690 / 430 × 746 — then back to the phone's 390 × 844)
    if (SHOTS) { for (const [w, h] of [[390, 650], [402, 690], [430, 746]]) { await P.p.setViewportSize({ width: w, height: h }); await new Promise(r => setTimeout(r, 500)); await P.shot(`card-prism-${w}x${h}`); } await P.p.setViewportSize({ width: 390, height: 844 }); await new Promise(r => setTimeout(r, 300)); }
    const t0 = Date.now();
    await P.ev("document.querySelector('.nd-card-solo[data-mode=\"rush\"]').click()");
    const live = await P.waitFor(`(() => { const s = ${S}; const go = s.meta && s.meta.go; return !!(s.game && s.game.id === 'prism' && (s.game.phase === 'count' || s.game.phase === 'play') && go && go.m === s.game.matchId && window.__arcade.serverNow() >= go.at + 2000); })()`, 15000);
    const ms = Date.now() - t0;
    const st = await P.ev(`(() => { const s = ${S}; return { code: s.code, locked: !!(s.meta && s.meta.locked), solo: !!(s.meta && s.meta.settings && s.meta.settings.solo && s.meta.settings.solo.on), m: s.game && s.game.matchId, mode: s.game && s.game.settings && s.game.settings.mode, url: location.href, host: s.meta && s.meta.hostId === s.uid }; })()`);
    ok(live && ms <= 4000, `PLAY NOW → playing ${ms} ms after the tap (the SOLO START's walk done; ≤ ~3 s + the line)`);
    ok(st.locked && st.solo && st.host && /^s/.test(st.m || '') && st.mode === 'rush', `a PRIVATE one-seat room: locked ${st.locked}, flagged ${st.solo}, the host ${st.host}, the solo start's id ${st.m}, SCORE RUSH (${st.mode})`);
    const shown = await P.ev(`(() => { const c = ${S}.code; const txt = document.body.innerText || ''; return { inText: txt.includes(c), inUrl: location.href.includes('room=') }; })()`);
    const hushE = await dbGet(`hush/${st.code}`);
    ok(!HUSH.has(st.code) && !shown.inText && !shown.inUrl && hushE == null, `its code is no hush word (${HUSH.has(st.code) ? 'IS ONE' : 'not one'}), never on screen (${shown.inText}) or in the address bar (${shown.inUrl}), no hush/ entry`);
    await P.shot('solo-playing');
    await botPlays(P);   // (PD-6: a run the server can verify — the XP line needs a counted run)
    // the end: the podium's foot
    if (!await endRun(P)) ok(false, 'the run reached its podium');
    await sleep(800);
    const foot = await P.ev("({ again: !!document.querySelector('.final .final-again'), city: !!document.querySelector('.final .final-city'), back: !!document.querySelector('.final .final-back'), solo: document.querySelector('.final').classList.contains('is-solo') })");
    ok(foot.again && foot.city && !foot.back, `the solo podium's foot: PLAY AGAIN + BACK TO THE CITY, no BACK TO THE ROOM (${JSON.stringify(foot)})`);
    // (PD-6 ADD-ON — THE SOLO PODIUM SAYS WHAT IT PAID: the server's outcome → ONE line under the score, in place of the XP box)
    ok(await soloLine(P, '+15 XP · SOLO RUN · 1 OF 4 TODAY'), `a paying solo run: "${await P.ev(LINE)}" (want +15 XP · SOLO RUN · 1 OF 4 TODAY), no XP box (${await P.ev("!document.querySelector('.final .rc-xp')")})`);
    if (process.env.PN_DEBUG) console.log('   outcomes:', await P.ev("JSON.stringify(Object.keys(sessionStorage).filter(k => k.startsWith('rc:')).map(k => sessionStorage.getItem(k).slice(0, 300)))"), await P.ev("JSON.stringify(Object.keys(localStorage).filter(k => /queue|report|done/i.test(k)).map(k => k + '=' + localStorage.getItem(k).slice(0, 200)))"));
    await P.shot('solo-podium');
    // (the owner's add-on: SHARE YOUR RUN — the tube on the solo podium; a tap draws the card ON THE PHONE (no share sheet in a test browser →
    //  the image saved); no /api call, no error)
    { const api0 = []; const onReq = r => { if (r.url().includes('/api/')) api0.push(r.url()); }; P.p.on('request', onReq);
      const has = await P.ev("!!document.querySelector('.final .final-share')");
      // (the phone's share sheet stood in for: it receives the IMAGE + the line — a desktop / headless sheet would never answer)
      await P.ev("(() => { window.__shared = null; navigator.canShare = () => true; navigator.share = async d => { window.__shared = { files: (d.files || []).map(f => ({ n: f.name, t: f.type, s: f.size })), text: d.text }; }; })()");
      await P.ev("document.querySelector('.final .final-share').click()").catch(() => {});
      const done = await P.waitFor("!!window.__shared && !document.querySelector('.final .final-share.is-busy')", 8000);
      const sh = await P.ev('window.__shared');
      ok(!!sh && sh.files.length === 1 && sh.files[0].t === 'image/png' && sh.files[0].s > 10000 && /neonspeakeasy\.com/.test(sh.text || ''), `the share sheet gets ONE image (${sh && sh.files[0] ? `${sh.files[0].n}, ${Math.round(sh.files[0].s / 1024)} KB` : 'none'}) + the line with the site ("${sh && sh.text}")`);
      const bad = await P.ev("[...document.querySelectorAll('.toast, .tm')].some(t => /Couldn.t draw/.test(t.textContent))").catch(() => false);
      P.p.off('request', onReq);
      ok(has && done && !bad && !api0.some(u => !/\/api\/(time|log|admin)/.test(u)), `SHARE YOUR RUN on the solo podium: drawn on the phone (${has ? 'the tube' : 'NO tube'}, ${done ? 'done' : 'stuck'}${bad ? ', FAILED' : ''}) — no new /api call`); }
    // PLAY AGAIN → a new run, the solo start again
    const m1 = st.m, ta = Date.now();
    await P.ev("document.querySelector('.final .final-again').click()");
    // (the walk is over when the server clock passes the start's stamp + THE SOLO START's 2 s)
    const again = await P.waitFor(`(() => { const s = ${S}; const go = s.meta && s.meta.go; return !!(s.game && s.game.matchId !== ${JSON.stringify(m1)} && /^s/.test(s.game.matchId) && (s.game.phase === 'count' || s.game.phase === 'play') && go && go.m === s.game.matchId && window.__arcade.serverNow() >= go.at + 2000); })()`, 15000);
    ok(again && Date.now() - ta <= 4000, `PLAY AGAIN → a new run, THE SOLO START again — playing ${Date.now() - ta} ms after the tap`);
    ok(await P.ev(`${S}.game.settings.mode`) === 'rush', `PLAY AGAIN keeps the mode (${await P.ev(`${S}.game.settings.mode`)})`);
    await botPlays(P);   // (counted too — the day's 2nd solo run)
    // BACK TO THE CITY from the second podium
    if (!await endRun(P)) ok(false, 'the second run reached its podium');
    ok(await soloLine(P, '+15 XP · SOLO RUN · 2 OF 4 TODAY'), `the day's 2nd solo run: "${await P.ev(LINE)}"`);
    const code = await P.ev(`${S}.code`);
    await P.ev("document.querySelector('.final .final-city').click()");
    const gone = await P.waitFor(`!${S}.code && ${S}.view === 'title'`, 15000);
    await sleep(500);
    const node = await dbGet(`rooms/${code}/meta`), hush2 = await dbGet(`hush/${code}`);
    ok(gone && node == null && hush2 == null, `BACK TO THE CITY: back on the title (${gone}), the room node gone (${node == null}), no word rested (${hush2 == null})`);
    // the parked line: no 'room' want; the socket parks after its grace
    const parked = await P.waitFor("(() => { const l = window.__arcade.line(); return !l.wants.includes('room') && l.parked; })()", 30000);
    const L = await P.ev('window.__arcade.line()');
    ok(parked, `the database line PARKED after the grace (the grace 4 s here — 30 s live) — 0 sockets (wants: ${L.wants.join(', ') || 'none'}, parked ${L.parked})${parked ? '' : ` — touches ${L.touches} from ${JSON.stringify(L.touchFrom).slice(0, 200)} · ${JSON.stringify(L.log.slice(-6)).slice(0, 500)}`}`);
    // (PD-6 — the SECOND tube: SURVIVAL lands in a solo room with its mode; PLAY AGAIN keeps it; the day's 3rd + 4th runs pay, the 5th says DONE)
    await openCard(P, 'prism');
    await P.ev("document.querySelector('.nd-card-solo[data-mode=\"survival\"]').click()");
    const sv = await P.waitFor(`(() => { const s = ${S}; return !!(s.game && s.game.id === 'prism' && /^s/.test(s.game.matchId || '') && (s.game.phase === 'count' || s.game.phase === 'play')); })()`, 15000);
    const sst = await P.ev(`(() => { const s = ${S}; return { solo: !!(s.meta && s.meta.settings && s.meta.settings.solo && s.meta.settings.solo.on), locked: !!(s.meta && s.meta.locked), mode: s.game && s.game.settings && s.game.settings.mode }; })()`);
    ok(sv && sst.solo && sst.locked && sst.mode === 'survival', `SURVIVAL's tube → a private solo room in SURVIVAL (${JSON.stringify(sst)})`);
    const lines = [];
    for (let run = 3; run <= 5; run++) {
      if (!await topOut(P)) { ok(false, `solo run ${run} reached its podium`); break; }
      const want = run <= 4 ? `+15 XP · SOLO RUN · ${run} OF 4 TODAY` : 'TODAY’S SOLO XP DONE · MORE AT 4 AM';
      const got = await soloLine(P, want);
      if (!got && process.env.PN_DEBUG) console.log('   outcomes:', await P.ev("JSON.stringify(Object.keys(sessionStorage).filter(k => k.startsWith('rc:')).map(k => k + ' ' + sessionStorage.getItem(k).slice(0, 90)))"), await P.ev("JSON.stringify(Object.keys(localStorage).filter(k => /:rq|queue|rdone/i.test(k)).map(k => k + '=' + localStorage.getItem(k).slice(0, 300)))"), await P.ev(`JSON.stringify({ m: ${S}.game.matchId, code: ${S}.code, ph: ${S}.game.phase })`));
      if (!got && process.env.PN_DEBUG) console.log('   again:', await P.ev(`import('/js/profile/api.js').then(m => m.api('report', { code: ${S}.code, matchId: ${S}.game.matchId })).then(r => JSON.stringify(r).slice(0, 200), e => 'ERR ' + e.status + ' ' + e.code + ' ' + e.message)`), await P.ev(`import('/js/firebase.js').then(f => f.get(f.dbRef('rooms/' + ${S}.code + '/night/' + ${S}.game.matchId))).then(x => JSON.stringify(x.val()))`).catch(e => 'night ' + e.message));
      lines.push(await P.ev(LINE));
      if (run === 5) await P.shot('solo-podium-5th');
      if (!got || run === 5) { ok(got, `solo run ${run} of the day: "${lines[lines.length - 1]}" (want "${want}")`); if (!got) break; continue; }
      const m0 = await P.ev(`${S}.game.matchId`);
      await P.ev("document.querySelector('.final .final-again').click()");
      await P.waitFor(`(() => { const s = ${S}; return !!(s.game && s.game.matchId !== ${JSON.stringify(m0)} && (s.game.phase === 'count' || s.game.phase === 'play')); })()`, 15000);
      if (run === 3) ok(await P.ev(`${S}.game.settings.mode`) === 'survival', 'PLAY AGAIN after SURVIVAL keeps SURVIVAL');
    }
    ok(lines.length === 3 && lines[0].endsWith('3 OF 4 TODAY') && lines[1].endsWith('4 OF 4 TODAY'), `the 3rd + 4th runs pay (${lines.slice(0, 2).join(' | ')})`);
    await P.ev("document.querySelector('.final .final-city') && document.querySelector('.final .final-city').click()").catch(() => {});
    await P.waitFor(`!${S}.code`, 15000);
    ok(P.errs.length === 0, `no page error (${P.errs.slice(0, 2).join(' | ') || 'none'})`);
    await P.ctx.close();
  }
  if (!ONLY.length || ONLY.includes('lost')) {
    // (THE DROP A Group 0 (c) — THE LOST RUN: BACK TO THE CITY tapped AT ONCE on a SCORE RUSH podium, then on a SURVIVAL podium (that one inside
    //  the 45 s gap — the server holds it for a resend) — the solo room closed both times before any line landed; both runs still credited)
    const P = await phone('leaver');
    // (the profile links a moment after sign-in: read too early there is no pid — the count below then read nobody's stats, "0 → 0")
    const PID = "(Object.keys(localStorage).filter(k => /:me$/.test(k)).map(k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }).find(x => x && x.pid) || {}).pid";
    await P.waitFor(`!!(${PID})`, 20000);
    const pid = await P.ev(PID);
    const soloN = async () => { const d = await dbGet(`pstats/${pid}/day`); return (d && d.so) || 0; };
    const n0 = await soloN();
    const leaveNow = async () => { const code = await P.ev(`${S}.code`); await P.ev("document.querySelector('.final .final-city').click()"); const gone = await P.waitFor(`!${S}.code`, 15000); return { code, gone }; };
    await openCard(P, 'prism');
    await P.ev("document.querySelector('.nd-card-solo[data-mode=\"rush\"]').click()");
    await P.waitFor(`(() => { const s = ${S}; return !!(s.game && s.game.id === 'prism' && /^s/.test(s.game.matchId || '') && (s.game.phase === 'count' || s.game.phase === 'play')); })()`, 15000);
    await botPlays(P);
    if (!await endRun(P)) ok(false, 'the SCORE RUSH run reached its podium');
    const a = await leaveNow();
    ok(a.gone && (await dbGet(`rooms/${a.code}/meta`)) == null, `BACK TO THE CITY at once on the SCORE RUSH podium: the room closed (${a.gone})`);
    await openCard(P, 'prism');
    await P.ev("document.querySelector('.nd-card-solo[data-mode=\"survival\"]').click()");
    await P.waitFor(`(() => { const s = ${S}; return !!(s.game && s.game.id === 'prism' && /^s/.test(s.game.matchId || '') && (s.game.phase === 'count' || s.game.phase === 'play')); })()`, 15000);
    if (!await topOut(P)) ok(false, 'the SURVIVAL run reached its podium');
    const b = await leaveNow();
    ok(b.gone && (await dbGet(`rooms/${b.code}/meta`)) == null, `BACK TO THE CITY at once on the SURVIVAL podium: the room closed (${b.gone})`);
    // both credited — the server's solo count for the day moves by 2 (the second after its resend, from the held, checked extract)
    let n = 0; const end = Date.now() + 120000;
    while (Date.now() < end) { n = await soloN(); if (n >= n0 + 2) break; await sleep(1000); }
    ok(n === n0 + 2, `both runs credited after leaving at once — the day's solo count ${n0} → ${n} (want ${n0 + 2})`);
    ok(P.errs.length === 0, `no page error (${P.errs.slice(0, 2).join(' | ') || 'none'})`);
    await P.ctx.close();
  }
  if (!ONLY.length || ONLY.includes('one')) {
    // (the owner's add-on: ALONE IN A ROOM — the old way: HOST → a room of one → its podium offers PLAY AGAIN (the quick start) beside BACK TO
    //  THE ROOM, + SHARE)
    const P = await phone('lonely');
    await P.ev("document.querySelector('.nd-hostbtn').click()");
    if (!await P.waitFor(`!!(${S}.code && ${S}.meta && ${S}.meta.hostId === ${S}.uid && window.__arcade.state.presence && Object.keys(${S}.players || {}).length === 1)`, 20000)) ok(false, 'a room of one');
    await sleep(1200);
    await P.ev("import('/js/host.js').then(m => m.startGame('prism', { mode: 'rush' }))");
    await P.waitFor(`${S}.game && (${S}.game.phase === 'count' || ${S}.game.phase === 'play')`, 20000);
    await sleep(1500);
    if (!await endRun(P)) ok(false, 'the room of one reached its podium');
    await sleep(800);
    const foot = await P.ev("({ again: !!document.querySelector('.final .final-again'), back: !!document.querySelector('.final .final-back'), city: !!document.querySelector('.final .final-city'), share: !!document.querySelector('.final .final-share') })");
    ok(foot.again && foot.back && !foot.city && foot.share, `a ROOM OF ONE's podium: PLAY AGAIN + BACK TO THE ROOM + SHARE (${JSON.stringify(foot)})`);
    await P.shot('one-podium');
    const m1 = await P.ev(`${S}.game.matchId`);
    await P.ev("document.querySelector('.final .final-again').click()");
    const again = await P.waitFor(`!!(${S}.game && ${S}.game.matchId !== ${JSON.stringify(m1)} && /^q/.test(${S}.game.matchId))`, 15000);
    ok(again, 'PLAY AGAIN in a room of one → the same game again, THE QUICK START (a q… match)');
    await P.ev("import('/js/room.js').then(m => m.leaveRoom())"); await sleep(800);
    await P.ctx.close();
  }
  if (!ONLY.length || ONLY.includes('friends')) {
    const P = await phone('friendly');
    await openCard(P, 'prism');
    await P.ev("document.querySelector('.nd-card-friends').click()");
    const inRoom = await P.waitFor(`!!(${S}.code && ${S}.meta && ${S}.meta.hostId === ${S}.uid)`, 20000);
    const opts = await P.waitFor("[...document.querySelectorAll('.sh.options.is-in .sh-t b')].some(b => /PRISM DROP/.test(b.textContent))", 6000);
    if (!opts) console.log('   sheets:', await P.ev("JSON.stringify([...document.querySelectorAll('.sh')].map(e => e.className + ' :: ' + ((e.querySelector('.sh-t b') || {}).textContent || '')))"), await P.ev("(() => { try { return sessionStorage.getItem('nd:pick'); } catch { return 'x'; } })()"));
    const st = await P.ev(`(() => { const s = ${S}; return { locked: !!s.meta.locked, solo: !!(s.meta.settings && s.meta.settings.solo) }; })()`);
    ok(inRoom && opts && !st.locked && !st.solo, `PLAY WITH FRIENDS → a normal room (unlocked ${!st.locked}, not solo ${!st.solo}) with PRISM DROP's options open (${opts})`);
    await P.shot('friends-options');
    await P.ev("import('/js/room.js').then(m => m.leaveRoom())"); await sleep(800);
    await P.ctx.close();
  }
  if (!ONLY.length || ONLY.includes('noname')) {
    const P = await phone('noname', { nameless: true });
    // (what the finger meets at the name's field and at the button: the form itself; no sheet left anywhere)
    const form = "(() => { const f = document.querySelector('.setup-screen'); if (!f) return null; const at = e => { const r = e.getBoundingClientRect(), q = document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 4, r.top + r.height / 2)); return !!q && f.contains(q); }; return { title: f.querySelector('.bar-title').textContent, name: at(f.querySelector('input')), sheets: document.querySelectorAll('.sh.is-in:not(.is-out)').length }; })()";
    const back = async () => { await P.ev("document.querySelector('.setup-screen .icon-btn').click()"); await P.waitFor("!document.querySelector('.setup-screen')", 8000); await P.ev("import('/js/ui/sheet.js').then(m => m.closeAllSheets())"); await sleep(500); };
    for (const g of ['borderline', 'overclock', 'glowany']) for (const [act, want] of [['solo', 'SOLO // PLAY NOW'], ['friends', 'HOST // NEW ROOM']]) {
      await openCard(P, g); await P.ev(`document.querySelector('.nd-card-${act}').click()`); await P.waitFor("!!document.querySelector('.setup-screen')", 10000); await sleep(700);
      const r = await P.ev(form); await P.shot(`noname-${g}-${act}`); ok(r && r.title === want && r.name && !r.sheets, `no name yet, ${g}: ${act === 'solo' ? 'PLAY NOW' : 'PLAY WITH FRIENDS'} → the form stands free (${JSON.stringify(r)})`); await back();
    }
    await openCard(P, 'overclock'); await P.ev("document.querySelector('.nd-card-solo').click()"); await P.waitFor("!!document.querySelector('.setup-screen')", 10000); await back();
    const typed = async n => { await P.p.fill('.setup-screen input', n); await P.ev("document.querySelector('.setup-screen .btn-primary').click()"); };
    await openCard(P, 'borderline'); await P.ev("document.querySelector('.nd-card-friends').click()"); await P.waitFor("!!document.querySelector('.setup-screen')", 10000); await sleep(400); await typed('NEWBIE');
    const opts = await P.waitFor(`!!${S}.code && [...document.querySelectorAll('.sh.options.is-in .sh-t b')].some(b => /BORDERLINE/.test(b.textContent))`, 20000); ok(opts, `PLAY NOW left again, then PLAY WITH FRIENDS and a name: a room with the game of the second tap (${await P.ev("[...document.querySelectorAll('.sh.options .sh-t b')].map(b => b.textContent).join()")})`);
    ok(P.errs.length === 0, `no name: no page error (${P.errs.slice(0, 2).join(' | ') || 'none'})`); await P.ev("import('/js/room.js').then(m => m.leaveRoom())"); await sleep(800); await P.ctx.close();
  }
  if (!ONLY.length || ONLY.includes('holdem')) {
    const P = await phone('holder');
    await openCard(P, 'holdem');
    const c = await P.ev("({ solo: !!document.querySelector('.nd-card-solo'), main: (document.querySelector('.nd-card-actions .btn-primary') || {}).textContent, note: (document.querySelector('.nd-card-note') || {}).textContent })");
    ok(!c.solo && /PLAY WITH FRIENDS/.test(c.main || '') && c.note === 'Needs 2+ players', `HOLD'EM's card: no PLAY NOW, PLAY WITH FRIENDS the main, "${c.note}"`);
    await P.shot('card-holdem');
    await P.ev("document.querySelector('.nd-card-friends').click()");
    const opts = await P.waitFor(`!!${S}.code && [...document.querySelectorAll('.sh.options.is-in .sh-t b')].some(b => /HOLD/.test(b.textContent))`, 20000);
    ok(opts, 'PLAY WITH FRIENDS → a room with HOLD\'EM picked (its options open)');
    await P.ev("import('/js/room.js').then(m => m.leaveRoom())"); await sleep(800);
    await P.ctx.close();
  }
  // THE DROP B add-on (Ben, Nov 13 9:59 pm — "SURVIVED 2:04 · 0 LINES" after 2 minutes away): A SOLO RUN PAUSES WHILE HIDDEN — a SURVIVAL hidden
  // 60 s: the run's clock + engine stand still, the host wrote the pause; back on the page the 3-2-1, then play; the result = time PLAYED. A SCORE
  // RUSH hidden mid-song: the song + the clock come back together.
  if (!ONLY.length || ONLY.includes('pause')) {
    const P = await phone('pauser');
    const hide = on => P.ev(`(() => { for (const [k, v] of [['visibilityState', ${on} ? 'hidden' : 'visible'], ['hidden', ${on}]]) Object.defineProperty(document, k, { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); })()`);
    const played = `(() => { const g = ${S}.game, n = window.__arcade.serverNow(); return (g.pz != null ? g.pz : n) - g.playStartAt; })()`;
    await openCard(P, 'prism');
    await P.ev("document.querySelector('.nd-card-solo[data-mode=\"survival\"]').click()");
    await P.waitFor(`(() => { const g = ${S}.game; return !!(g && g.settings.mode === 'survival' && g.phase === 'play' && window.__arcade.serverNow() > g.playStartAt + 4000); })()`, 30000);
    await P.ev('window.__prism.bot({ skill: 0.85, every: 120, seed: 5 })');
    await sleep(4000);
    await P.ev('window.__prism.stopBot()');
    const w0 = Date.now(), p0 = await P.ev(played);
    await hide(true);
    const paused = await P.waitFor(`${S}.game && ${S}.game.pz != null`, 5000);
    const e0 = await P.ev('(() => { const e = window.__prism.engine(); return { n: e.n, sd: e.sd, b: JSON.stringify(Array.from(e.cells)) }; })()');
    await sleep(60_000);                                                                     // (60 s away)
    const e1 = await P.ev('(() => { const e = window.__prism.engine(); return { n: e.n, sd: e.sd, b: JSON.stringify(Array.from(e.cells)) }; })()');
    const p1 = await P.ev(played);
    ok(paused && Math.abs(p1 - p0) < 1500 && e1.n === e0.n && e1.sd === e0.sd && e1.b === e0.b, `SURVIVAL hidden 60 s: paused by the host (pz ${paused}), the run's time stood still (${(p0 / 1000).toFixed(1)} → ${(p1 / 1000).toFixed(1)} s), the engine + the rising rows too (piece ${e0.n} → ${e1.n}, rows ${e0.sd} → ${e1.sd})`);
    await hide(false);
    const back = await P.waitFor(`${S}.game && ${S}.game.pz == null && ${S}.game.rz > window.__arcade.serverNow() && !!document.querySelector('.pd-resume')`, 5000);
    const num = await P.ev("(document.querySelector('.pd-resume .pd-count-n') || {}).textContent || ''");
    const held = await P.ev(`(() => { const e = window.__prism.engine(); return e.n; })()`);
    await P.shot('pause-321');
    ok(back && /^[123]?$/.test(num), `back on the page: the 3-2-1 over the board (rz set, "${num || 'BACK IN'}")`);
    await P.waitFor(`window.__arcade.serverNow() > ${S}.game.rz + 300 && !document.querySelector('.pd-resume')`, 8000);
    const pGo = await P.ev(played);
    ok(Math.abs(pGo - p0) < 2000 && (await P.ev('window.__prism.engine().n')) >= held, `GO again: the run picks up at its ${(p0 / 1000).toFixed(1)} s (${(pGo / 1000).toFixed(1)} s now)`);
    const end = await topOut(P);
    const r = await P.ev(`(() => { const s = ${S}; const u = s.uid; return s.game && s.game.results && s.game.results[u]; })()`);
    const wall = Date.now() - w0;
    const line = await P.ev("(document.querySelector('.final .pd-fs-line span') || {}).textContent || ''");
    ok(end && r && r.t < wall - 55_000 + p0 && r.t >= p0, `the result = time PLAYED: ${(r && r.t / 1000 || 0).toFixed(1)} s, never the ${((wall + p0) / 1000).toFixed(0)} s of wall time (the podium: ${line})`);
    ok(await P.ev("!!document.querySelector('.final .pd-fs-board')"), 'the solo podium draws YOUR LAST BOARD');
    await P.shot('pause-podium');
    // SCORE RUSH hidden mid-song: the song + the clock resume together
    await P.ev("document.querySelector('.final .final-city').click()");
    await P.waitFor(`!${S}.code && ${S}.view === 'title'`, 15000);
    await openCard(P, 'prism');
    await P.ev("document.querySelector('.nd-card-solo[data-mode=\"rush\"]').click()");
    await P.waitFor(`(() => { const g = ${S}.game; return !!(g && g.settings.mode === 'rush' && g.phase === 'play' && window.__arcade.serverNow() > g.playStartAt + 6000); })()`, 30000);
    const songPos = `(() => { const g = ${S}.game; const n = g.pz != null ? g.pz : Math.max(window.__arcade.serverNow(), g.rz || 0); let t = g.songStartAt, i = 0; const st = []; for (let k = 0; k < g.songs.length; k++) { st.push(t); t += (g.sd[k] || 180000) - 0; } while (i + 1 < st.length && n >= st[i + 1]) i++; return { i, pos: n - st[i], left: g.endAt - n }; })()`;
    const before = await P.ev(songPos);
    await hide(true);
    await P.waitFor(`${S}.game && ${S}.game.pz != null`, 5000);
    const hid = await P.ev(songPos);
    await sleep(20_000);
    await hide(false);
    await P.waitFor(`${S}.game && ${S}.game.pz == null && ${S}.game.rz != null`, 5000);
    const after = await P.ev(`(() => { const g = ${S}.game; let t = g.songStartAt; const n = g.rz; return { pos: n - t, left: g.endAt - n }; })()`);
    // (SKINS 2B: `<=` — `before` and the hide's stamp are two calls a millisecond or so apart; in the SAME millisecond the strict `<` failed
    //  (2 of 4 full Chromium runs on the mini PC) though nothing was wrong: the hide never moves the clock BACK is what is asked)
    ok(Math.abs(after.pos - hid.pos) < 50 && Math.abs(after.left - hid.left) < 50 && hid.left <= before.left, `SCORE RUSH hidden 20 s mid-song: at GO again the song (${(hid.pos / 1000).toFixed(2)} → ${(after.pos / 1000).toFixed(2)} s in) and the clock (${(hid.left / 1000).toFixed(1)} → ${(after.left / 1000).toFixed(1)} s left) stand where they stopped (before the hide: ${(before.pos / 1000).toFixed(2)} s in, ${(before.left / 1000).toFixed(1)} s left)`);
    await P.waitFor(`window.__arcade.serverNow() > ${S}.game.rz + 500`, 8000);
    // (SKINS 1: by DAY the run plays the day set — a day song starts at its CUE-IN, and the heard position counts from the file's start: the cue
    //  comes off before it is compared with the song's own clock. This check had only ever run at night — it was red by day on the commit before too)
    const pl = await P.ev('(() => { const b = window.__prism.beat && window.__prism.beat(); return b ? b.pos - (b.cue || 0) : null; })()');
    ok(pl == null || Math.abs(pl - (after.pos + 500) / 1000) < 1.5, `the song plays on from there (heard at ${pl == null ? 'n/a (no audio in the test)' : pl.toFixed(2) + ' s'})`);
    await P.ctx.close();
  }
  // CITY H2 (the 3:52 pm entry) — NEVER A DEAD SCREEN: each SOLO game (PRISM DROP, OVERCLOCK, JAYWALK) mid-run → ☰ → QUIT — BACK TO THE CITY →
  // LEAVE → the city on screen + INTERACTIVE (the dock's PLAY opens the shelf) within 3 s of the tap; never a black screen
  if (!ONLY.length || ONLY.includes('quit')) {
    for (const game of ['prism', 'overclock', 'jaywalk']) {
      const P = await phone(`quit${game.slice(0, 2)}`);
      await openCard(P, game);
      await P.ev("document.querySelector('.nd-card-sheet.is-in .nd-card-solo').click()");
      const live = await P.waitFor(`(() => { const s = ${S}; return !!(s.game && s.game.id === '${game}' && window.__arcade.route().startsWith('game:${game}')); })()`, 15000);
      await sleep(1200);
      await P.ev("document.querySelector('.menu-btn').click()");
      const row = await P.waitFor("!!document.querySelector('.sh.is-in .gm-solo-quit')", 4000);
      const rooms = await P.ev("[...document.querySelectorAll('.sh.is-in .gm-quit, .sh.is-in .gm-end, .sh.is-in .gm-leave')].length");
      await P.ev("document.querySelector('.sh.is-in .gm-solo-quit').click()");
      await P.waitFor("!!document.querySelector('.lv-sheet.is-in .lv-go')", 4000);
      const t0 = Date.now();
      await P.ev("document.querySelector('.lv-sheet.is-in .lv-go').click()");
      const back = await P.waitFor(`!${S}.code && window.__arcade.route() === 'title' && !!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!document.querySelector('.nd-tab-play')`, 3000);
      const ms = Date.now() - t0;
      await P.ev("document.querySelector('.nd-tab-play').click()");
      const shelf = await P.waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row')", 3000);
      await P.shot(`quit-${game}`);
      ok(live && row && rooms === 0 && back && shelf && !P.errs.length, `${game.toUpperCase()} SOLO: ☰ → QUIT (the only way out — ${rooms} room rows) → LEAVE → the city back in ${ms} ms + interactive (the shelf ${shelf ? 'opened' : 'NOT opened'})${P.errs.length ? ` · errors: ${P.errs.join(' | ')}` : ''}`);
      await P.ctx.close();
    }
    // … and THE NET under it: a room route with nothing to render (a room code whose meta never comes — a closed room) → the city within THE
    // REJOIN LIMIT (8 s) + COUNTED (quiet kind 'dead'), never a dead screen
    { const P = await phone('deadroom');
      await P.ev("import('/js/store.js').then(m => m.setState({ code: 'ZQXW', meta: null }))");
      const boot = await P.waitFor(`${S}.code === 'ZQXW'`, 2000);
      const t0 = Date.now();
      const back = await P.waitFor(`!${S}.code && window.__arcade.route() === 'title'`, 11000);
      const ms = Date.now() - t0;
      ok(boot && back && ms <= 9500, `NEVER A DEAD SCREEN: a room code whose meta never comes (${boot ? 'set' : 'NOT set'}) → the city in ${ms} ms`);
      await P.ctx.close(); }
    // CITY I — THE FROZEN-GAME HANG (e2e-profiles' CIPHER podium): a room PLAYING a game that can never load here (a FROZEN id) looped
    // render → loadGame → null → render in microtasks and froze the page; now → the city once, the page answering all along
    { const P = await phone('frozenroom');
      const t0 = Date.now();
      await P.ev("import('/js/store.js').then(m => { m.setState({ code: 'ZQXV', meta: { status: 'playing', hostId: 'nobody', createdAt: Date.now() }, game: { id: 'cipher', matchId: 'mfrozen', phase: 'reveal' } }); return 1; })");
      const alive = await Promise.race([P.ev('1 + 1').then(v => v === 2), new Promise(r => setTimeout(() => r(false), 4000))]);
      const back = await P.waitFor(`!${S}.code && window.__arcade.route() === 'title'`, 11000);
      ok(alive && back, `NEVER A DEAD SCREEN: a room playing a FROZEN game (CIPHER) → the page keeps answering (${alive}) + the city in ${Date.now() - t0} ms`);
      await P.ctx.close(); }
  }
  if (!ONLY.length || ONLY.includes('sign')) {
    const P = await phone('signer');
    await P.ev('window.__district.idle && window.__district.idle()').catch(() => {});
    // (THE CARD + TAP FIX, Dec 1 — the red since FREEFALL joined the signs, Nov 28: six playable games share fewer named signs, so WHICH night PRISM DROP hangs
    //  is the roster's rotation (core/harbor-neon.js#assignSigns) — it had hung on this test's one hard-coded night by luck. The first night of a week it hangs)
    const signsNow = () => P.ev("window.__district.harbor().neon.signs.filter(x => x.game && x.rect).map(x => ({ id: x.id, g: x.game, r: x.rect }))");
    let r = null; const nights = [];
    for (let d = 10; d < 20 && !r; d++) {
      if (d > 10) { await P.p.goto(guardUrl(P.p.url().replace(/when=[^&]+/, `when=2026-11-${d}T20:30`), 'e2e-playnow.mjs')); await P.waitFor(UP, 45000); }
      const ss = await signsNow(), hit = ss.find(x => x.g === 'prism'); nights.push(`${d}: ${ss.map(x => x.g).join(' ')}`);
      r = hit ? hit.r : null;
    }
    ok(!!r, `PRISM DROP hangs on a named sign within ten nights (${nights[nights.length - 1]}; ${nights.length} night(s) looked at)`);
    if (!r) console.log('   ', nights.join(' | '));
    else {
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      await P.p.mouse.move(cx, cy); await P.p.mouse.down(); await sleep(60); await P.p.mouse.up();   // (pointerdown + pointerup, as a finger)
      let card = await P.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game=\"prism\"]')", 4000);
      if (!card) { await P.p.mouse.move(cx, cy); await P.p.mouse.down(); await sleep(60); await P.p.mouse.up(); card = await P.waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card[data-game=\"prism\"]')", 4000); }   // (the first touch may only wake a resting dock)
      ok(card, `a tap on the PRISM DROP sign (${Math.round(cx)}, ${Math.round(cy)}) → PRISM DROP's card`);
      await P.shot('sign-card');
    }
    await P.ctx.close();
  }
} catch (e) { ok(false, `the run: ${e.message}`); }
await browser.close();
const bad = results.filter(r => !r.ok);
console.log(`e2e-playnow (${BROWSER}): ${results.length - bad.length}/${results.length} passed`);
process.exit(bad.length ? 1 : 0);
