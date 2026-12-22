// THE LID PASS — THE LID TEST (docs/testing.md "THE LID TEST"): a page put to SLEEP the way a closed Chromebook lid does it, mid-room-game,
// mid-daily-try and with a chat message pending, then woken — on the LOCAL EMULATORS + scripts/serve.mjs --emu (NEVER THE LIVE SITE; the
// dailies need DAILY_TEST=1 DAILY_TEST_PAIR=off on that server).
//   THE LID = the radio goes first (the SDK's line off — the socket closed, writes queue), the page HIDDEN (visibilitychange: a daily try's
//   own end), then FROZEN (CDP Page.setWebLifecycleState 'frozen': its timers + frames stop). THE WAKE = resumed + visible, while THE SLOW RADIO
//   keeps the line down RADIO_S more seconds (a Chromebook's Wi-Fi after a resume — longer than THE WAKE HOLD's 30-s quiet window), then up.
//   N MINUTES: "1" is a real minute asleep; "10" + "65" sleep LID_S real seconds and AGE the server's own stamps by N minutes (the room's
//   activeAt / hostBeat, a try's go / z / its chunks' `at`) — what the server would hold after N minutes (--real: real minutes, slow).
//   G1 THE HOST BEAT (inbox 10:26 am (1)) — a SIDEWAYS room of two in play:
//      g1-1 · g1-10  the HOST's lid (the guest awake claims the host) → woken: a guest now, in the room, NO RULES REFUSED row (the quiet not-host)
//      g1-65         both lids shut, the room aged 65 min, THE SWEEP (its own plan on the real meta) → woken: ROOM CLOSED, the city, no row
//      g1-live       the host's lid, the guest awake: THE SWEEP's plan on the room's REAL meta keeps it (a live game is never closed under its players)
//   G2 THE DAILY CHUNK (inbox 10:26 am (2)) — a JAYWALK daily try, hops played with the radio down, the lid:
//      g2-1 · g2-10  woken, the page's own `today` while the radio is still down → the try is NOT closed under its queued chunks: they land, the
//                    try = every hop played (the server's lanes = the phone's), no row
//      g2-65         the try's window passed while asleep → the stale chunk is a QUIET count ('late-daily'), never a row; the card = the server's try
//   G3 THE CHAT (inbox 12:07 pm) — a FREEFALL room of two in play:
//      g3-host       the HOST's lid → woken (the slow radio): its chat's system lines never written as a host it no longer is — no row
//      g3-send       the GUEST's lid; two messages typed + sent while the radio is still down → both land (the outbox sends them one by one), no row
//      g3-new        the room closed under the guest (seat-lost) → a NEW room: the chat follows it, a message lands, no row
//   G4 THE RUN THAT WAITS FOR FRAMES (JAYWALK's LEFTOVERS, Dec 21) — a JAYWALK match of two:
//      g4-match      the GUEST's lid, woken ON SCREEN with NO animation frame (kit/frames.mjs): his run catches up + ends by the clock, its end is
//                    written, the room reaches the podium, counted once, no row
//   node tests/integration/e2e-lid.mjs "<chromium>" [outDir] [--only=g1-1,g2-10,…] [--real]
if (process.env.GPU === 'off') delete process.env.GPU; else process.env.GPU = process.env.GPU || '1';
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
const { createHarness, NAMES } = await import('./kit/harness.mjs');
const { guardUrl } = await import('./kit/live-guard.mjs');
const { roomSweepPatch } = await import('../../js/core/room-logic.js');
const { streakDay } = await import('../../js/core/streak.js');
const { holdFrames, framesQueued } = await import('./kit/frames.mjs');
const { hopsThenStand } = await import('./kit/jaywalk-stand.mjs');

const argv = process.argv.slice(2);
const OUTDIR = argv.slice(1).find(a => !a.startsWith('--')) || './shots-lid';
const ALL = ['g1-1', 'g1-10', 'g1-65', 'g1-live', 'g2-short', 'g2-1', 'g2-10', 'g2-65', 'g3-host', 'g3-send', 'g3-new', 'g4-match'];
const ONLY = ((argv.find(a => a.startsWith('--only=')) || '').slice(7) || ALL.join(',')).split(',').filter(Boolean);
const REAL = argv.includes('--real');
const LID_S = Number(process.env.LID_S || 20), RADIO_S = Number(process.env.RADIO_S || 35), SHORT_S = 20;
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: AUTH }).then(r => r.json());
const dbPut = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const dbPatch = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PATCH', headers: AUTH, body: JSON.stringify(v) }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 30000, step = 150) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(step); } return null; };

const BOOK = [];
let H = null, pages = [], section = '';
const say = (...a) => (H ? H.log : console.log)(...a);
const ok = (c, what) => { BOOK.push({ section, what, ok: !!c }); say(c ? 'OK  ' : 'FAIL', `[${section}] ${what}`); return !!c; };
const note = (...a) => say('    ·', ...a);
const all = fn => Promise.all(pages.map((p, i) => fn(p, i)));
const KINDS = ['gone', 'not-host', 'seat-lost', 'late-proof', 'resent', 'late-daily'];

/** what a phone says about itself: its room, its view, the rows it rang (RULES REFUSED + any rules-kind row), its quiet counts */
const look = p => p.evaluate(k => import('/js/firebase.js').then(F => {
  const s = window.__arcade.state, E = window.__errlog, q = (E && E.quiet && E.quiet()) || {};
  const rows = ((E && E.seen && E.seen()) || []).map(String).filter(x => /RULES REFUSED|proof log could not|could not be completed/i.test(x));
  return { code: s.code || null, view: s.view, host: !!(s.meta && s.meta.hostId === s.uid), phase: s.game ? s.game.phase : null, alarm: [...F.refusals(), ...rows.filter(r => !/RULES REFUSED/.test(r))], q: Object.fromEntries(k.map(x => [x, q[x] || 0])) };
}), KINDS).catch(e => ({ err: String(e && e.message), alarm: [], q: {} }));
const qs = x => Object.entries(x.q || {}).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';

// ---------------------------------------------------------------- THE LID
const lineOf = (p, on) => p.evaluate(o => import('/js/firebase.js').then(F => (o ? F.goOnline() : F.goOffline())), on);
const hide = (p, hidden) => p.evaluate(hd => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hd ? 'hidden' : 'visible') });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hd });
  document.dispatchEvent(new Event('visibilitychange'));
}, hidden);
async function freeze(p, frozen) { const c = await p.createCDPSession(); await c.send('Page.setWebLifecycleState', { state: frozen ? 'frozen' : 'active' }); await c.detach().catch(() => {}); }
/** the lid closes: the radio first, the page hidden, then frozen */
async function lidShut(p, { before } = {}) {
  await lineOf(p, false);
  if (before) await before();
  await hide(p, true);
  await sleep(300);
  await freeze(p, true);
}
/** a woken device PAINTS its page. A page thawed by setWebLifecycleState gets NO animation frame again, brought to the front or not (measured: 0 in
 *  4.5 s) — a SIDEWAYS run then never steps, writes nothing, is refused nothing, and waits in a swept room for ever: red one run in three. Focus emulation
 *  switched on again brings the frames back; waited for, never assumed */
async function paints(p) {
  const c = await p.createCDPSession();   // (left open: the emulation ends with its session)
  await c.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const drawn = await p.evaluate(() => new Promise(r => { const t = setTimeout(() => r(false), 5000); requestAnimationFrame(() => { clearTimeout(t); r(true); }); }));
  if (!drawn) ok(false, 'THE RIG: the woken page got no frame in 5 s');
}
/** the lid opens: resumed + visible; THE SLOW RADIO keeps the line down `radio` s more (`during` runs then), then up */
async function lidOpen(p, { radio = RADIO_S, during, dark = false } = {}) {   // (dark: a scene that holds the frames itself)
  await freeze(p, false);
  await p.bringToFront().catch(() => {});
  await hide(p, false);
  if (!dark) await paints(p);
  const t = Date.now();
  if (during) await during();
  const left = radio * 1000 - (Date.now() - t);
  if (left > 0) await sleep(left);
  await lineOf(p, true);
}
const asleep = minutes => sleep((REAL || minutes <= 1 ? minutes * 60 : LID_S) * 1000);

async function close(fatal) {
  if (fatal) ok(false, `FATAL ${fatal.stack || fatal.message || fatal}`);
  if (H) await H.browser.close().catch(() => {});
  H = null;
}
/** a room of two, its game in play (hook = the view's test hook) */
async function room(name, game, hook) {
  H = await createHarness({ name, slot: `${name}${Date.now() % 10000}l`, hook, sizes: [[390, 844]], out: OUTDIR, extraArgs: ['--enable-webgl', '--ignore-gpu-blocklist'] });
  pages = H.pages;
  const host = await H.joinAll(2);
  await until(() => host.evaluate("!document.getElementById('boot') && !!(window.__arcade && window.__arcade.state.ready && window.__arcade.state.meta)"), 60000);
  // (THE ACE, never `great`: a run must still be ON ~80 s later — `great` crashes inside 90 s on half the roads (38 of 80 simulated), the ace on none of 80)
  if (game === 'sideways') await all(p => p.evaluate(() => { const u = new URL(location.href); u.searchParams.set('swbot', 'ace'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }));
  let started = await H.startGame(host, game, {});
  if (started === false) { await host.evaluate(() => { window.__nsPreview = true; }); await sleep(1200); started = await H.startGame(host, game, {}); }
  await all(p => H.waitFor(p, s => s.game && s.game.phase === 'play', 'the match is on', 60000));
  if (game === 'freefall') await until(async () => (await all(p => p.evaluate(() => { if (!window.__ffStage) return false; window.__ffStage.auto = 'safe'; return true; }))).every(Boolean), 30000);
  await sleep(6000);   // (the runs going: past the 3 · 2 · 1, chunks landing)
  const L = await all(look);
  ok(L.every(x => x.phase === 'play' && x.code === H.code && !x.alarm.length), `${game}: a room of two in play (${H.code}), no row yet (${L.map(x => `${x.phase}${x.code === H.code ? '' : ' code ' + x.code} rows ${x.alarm.join(' | ') || 'none'}${x.err ? ' ' + x.err : ''}`).join(' · ')})`);
  return host;
}
/** after the wake: let the settle + the fresh checks run, then the phone's own words */
async function settled(i, ms = 9000) { await sleep(ms); return look(pages[i]); }

// ---------------------------------------------------------------- G1 — THE HOST BEAT REFUSED MID-SIDEWAYS
async function g1Handover(min) {
  section = `G1 the host's lid ${min} min`;
  await room(`lid1h${min}`, 'sideways', '__swGame');
  await lidShut(pages[0]);
  const B = await until(async () => { const x = await look(pages[1]); return x.host ? x : null; }, 60000);
  ok(!!B, 'BOB (awake) claims the host while ALICE sleeps');
  await asleep(min);
  const L0 = await look(pages[1]);
  ok(L0.phase === 'play', `… the game still in play under BOB (${L0.phase})`);
  await lidOpen(pages[0]);
  const A = await settled(0), B2 = await look(pages[1]);
  ok(A.code === H.code && !A.host, `ALICE woke: still in the room, a guest now (${A.code}, host ${A.host}, ${A.phase})`);
  ok(!A.alarm.length && !B2.alarm.length, `… NO RULES REFUSED row (ALICE: ${A.alarm.join(' | ') || 'none'} — quiet ${qs(A)}; BOB: ${B2.alarm.join(' | ') || 'none'})`);
  await close();
}
async function g1Swept() {
  section = 'G1 both lids 65 min — the sweep';
  await room('lid1s', 'sideways', '__swGame');
  await lidShut(pages[1]);
  await lidShut(pages[0]);
  await asleep(65);
  const meta = await dbGet(`rooms/${H.code}/meta`), aged = { ...meta, activeAt: meta.activeAt - 65 * 60_000, hostBeat: meta.hostBeat - 65 * 60_000 };
  await dbPatch(`rooms/${H.code}/meta`, { activeAt: aged.activeAt, hostBeat: aged.hostBeat });
  const plan = roomSweepPatch({ [H.code]: { meta: aged } }, Date.now());
  ok(plan.codes.length === 1, `THE SWEEP's own plan takes the room nobody stamped for 65 min (${plan.codes.join(',') || 'kept'})`);
  await dbPatch('', plan.patch);
  await Promise.all([lidOpen(pages[0]), lidOpen(pages[1], { radio: 2 })]);
  const L = await Promise.all([settled(0), look(pages[1])]);
  ok(L.every(x => !x.code), `both woke onto the swept room → the city (${L.map(x => `${x.view}${x.code ? ' IN ' + x.code : ''}`).join(' · ')})`);
  ok(L.every(x => !x.alarm.length), `… no RULES REFUSED row (${L.map((x, j) => `${NAMES[j]}: ${x.alarm.join(' | ') || 'none'}; quiet ${qs(x)}`).join(' · ')})`);
  await close();
}
async function g1Live() {
  section = 'G1 a live game is never swept';
  await room('lid1v', 'sideways', '__swGame');
  await lidShut(pages[0]);
  const B = await until(async () => { const x = await look(pages[1]); return x.host ? x : null; }, 60000);
  ok(!!B, 'BOB claims the host while ALICE sleeps');
  await sleep(4000);
  const meta = await dbGet(`rooms/${H.code}/meta`);
  const plan = roomSweepPatch({ [H.code]: { meta } }, Date.now());
  ok(meta.status === 'playing' && !plan.codes.length && Date.now() - meta.activeAt < 60_000, `THE SWEEP keeps the room in play — its new host stamped it (activeAt ${Math.round((Date.now() - meta.activeAt) / 1000)} s ago)`);
  // (the fixed clock, both sides: the same meta 59 min on is kept; 61 min + its minute's grace on, with nobody stamping, it goes)
  ok(!roomSweepPatch({ [H.code]: { meta } }, meta.activeAt + 59 * 60_000).codes.length && roomSweepPatch({ [H.code]: { meta } }, meta.activeAt + 61 * 60_000 + 1).codes.length === 1, '… the idle test both sides (59 min kept · 61 min + 1 ms swept)');
  await lidOpen(pages[0], { radio: 2 });
  await close();
}

// ---------------------------------------------------------------- G2 — THE DAILY CHUNK AFTER A SLEEP
let D = null;
async function dailyApp(slot, name) {
  H = await createHarness({ name: `lid2${slot}`, slot: `l2${slot}`, sizes: [[390, 844]], out: OUTDIR });
  const ctx = await H.browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(guardUrl(`${H.BASE}/?emu&slot=${slot}`, 'e2e-lid'));
  await page.evaluate((s, n) => { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: n, color: 'orange', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); }, slot, name);
  await page.reload();
  await page.waitForFunction(`!document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem('na:${slot}:me') || 'null') || {}).pid`, { timeout: 40000, polling: 100 });
  const pid = await page.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
  pages = [page];
  return { page, pid };
}
async function g2(min) {
  section = `G2 the daily try, lid ${min ? min + ' min' : 'a short sleep (20 s + 8 s)'}`;
  const slot = `j${min}${Date.now() % 1000}`;
  const { page: p, pid } = await dailyApp(slot, `LID${min}`);
  const { ref, val } = await import('../../api/_lib/fb.js');
  await ref('testJwAntiCheat').set(false);
  await ref(`ppriv/${pid}/at`).set(Date.now() - 8 * 864e5);
  const day = streakDay(Date.now());
  await ref('progress/dlive/jaywalk').set({ from: day, at: Date.now(), by: 'e2e-lid' });
  await until(async () => ((await p.evaluate(() => import('/js/profile/api.js').then(m => m.api('daily', { action: 'today' })))).dailies || []).some(d => d.id === 'jaywalk'), 45000, 1000);
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
  await p.waitForFunction(`!!document.querySelector('.dy-ticket[data-id="jaywalk"] .dy-play')`, { timeout: 30000, polling: 100 });
  await (await p.$('.dy-ticket[data-id="jaywalk"] .dy-play')).tap();
  await p.waitForFunction(`!!window.__jwGame && (window.__jwGame.state().waiting || window.__jwGame.state().mode === 'run')`, { timeout: 30000, polling: 100 });
  for (let k = 0; k < 6 && (await p.evaluate(() => window.__jwGame.state().waiting)); k++) {
    const at = await p.evaluate(() => { const e = document.querySelector('.jw-game .jw-play') || document.querySelector('.jw-game canvas.jw-canvas'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.55]; });
    await p.touchscreen.tap(...(at || [195, 520]));
    await sleep(1500);
  }
  await p.waitForFunction(`window.__jwGame.state().mode === 'run' && window.__jwGame.state().proven`, { timeout: 30000, polling: 100 });
  await p.evaluate(() => window.__jwGame.bot(true));
  await p.waitForFunction('window.__jwGame.state().t > 300 || window.__jwGame.state().over', { timeout: 60000, polling: 100 });
  const recP = () => val(`dly/jaywalk/${day}/p/${pid}`);
  const r0 = await recP();
  const ti = Object.keys((r0 && r0.t) || {}).map(Number).sort((a, b) => b - a)[0];
  const uid = r0.t[ti].u, node = `dly/jaywalk/${day}/w/${uid}/${ti}`;
  // THE LID: the radio drops, the bot hops on for a beat (chunks queued, never sent), hidden (the try's own end), frozen
  let atStop = null;
  // (the phone's own copy of the window's end ages with the server's — what N minutes on its clock would read)
  if (min > 1 && !REAL) await p.evaluate(back => { const n = globalThis.__nsDailyNode && globalThis.__nsDailyNode.jaywalk; if (n) n.z -= back; }, min * 60_000);
  await lidShut(p, { before: async () => { await sleep(1800); atStop = await p.evaluate(() => { const s = window.__jwGame.state(); return { best: s.best, t: s.t }; }); } });
  const before = await val(node);
  note(`asleep at lane ${atStop && atStop.best} (tick ${atStop && atStop.t}); the server holds ${Object.keys((before && before.c) || {}).length} chunks`);
  if (min > 0) await asleep(min); else await sleep(SHORT_S * 1000);
  if (min > 1 && !REAL) {
    // N minutes on the server's clock: the try's go / z + every chunk's `at` (the node + the record) moved back N minutes
    const back = min * 60_000, n = await val(node), rec = await recP(), patch = {};
    patch[`${node}/go`] = n.go - back; patch[`${node}/z`] = n.z - back;
    for (const [k, c] of Object.entries(n.c || {})) patch[`${node}/c/${k}/at`] = c.at - back;
    patch[`dly/jaywalk/${day}/p/${pid}/t/${ti}/go`] = rec.t[ti].go - back; patch[`dly/jaywalk/${day}/p/${pid}/t/${ti}/z`] = rec.t[ti].z - back;
    await ref('/').update(patch);
  }
  const zPast = Date.now() > (await val(node)).z;
  note(`the try's window ${zPast ? 'PASSED' : 'still open'} while asleep`);
  // THE WAKE: the page's own `today` (the dock's visibility re-read) while the radio is still down — then the radio
  await lidOpen(p, { radio: min > 0 ? RADIO_S : 8, during: () => p.evaluate(() => import('/js/daily/today.js').then(m => m.loadToday({ fresh: true }))).catch(() => null) });
  await p.waitForFunction(`!!document.querySelector('.dy-jw-end') && /LANE/.test((document.querySelector('.dy-jw-big') || {}).textContent || '') || /TRY ENDED|SIGNAL/.test((document.querySelector('.dy-jw-end-rec') || {}).textContent || '')`, { timeout: 60000, polling: 200 }).catch(() => {});
  const L = await settled(0, 6000);
  await p.screenshot({ path: `${OUTDIR}/g2-${min}-wake.png` }).catch(() => {});
  const rec = await recP(), t = rec.t[ti], card = await p.evaluate(() => ({ big: (document.querySelector('.dy-jw-big') || {}).textContent || '', note: (document.querySelector('.dy-jw-end-rec') || {}).textContent || '' }));
  note(`the server's try: ${JSON.stringify({ e: !!t.e, l: t.l, why: t.why })} · the card: ${card.big} · ${card.note}`);
  ok(!L.alarm.length, `NO RULES REFUSED row (${L.alarm.join(' | ') || 'none'}; quiet ${qs(L)})`);
  // (a sleep inside THE DROPPED SIGNAL's window (75 s — tuning.js#CLOCK.drop): every hop counts. Longer, the hops that had not reached the server
  //  before the lid are CUT by THE CHUNK CLOCK (replay.js#clockProblem — a late burst can't be told from a forged one): the try is never closed
  //  under its chunks by this phone (closed by its own FINISH — 'fin'), it scores what the clock can verify)
  if (min === 0) ok(!!t.e && t.why === 'fin' && Number(t.l) >= Number(atStop.best), `a short sleep: the try counts EVERY hop played before the lid (the server's ${t.l} lanes ≥ the phone's ${atStop.best}, closed '${t.why}')`);
  else if (!zPast) ok(!!t.e && t.why === 'fin', `the try is closed by the phone's own FINISH, never QUIET under its queued chunks (closed '${t.why}'; ${t.l} lanes — the hops past THE DROPPED SIGNAL's 75 s cut by THE CHUNK CLOCK)`);
  else ok(!!t.e && (L.q['late-daily'] || 0) + (L.q['late-proof'] || 0) + (L.q.resent || 0) >= 1, `the stale chunk (the window passed) = a QUIET count (${qs(L)}), the try closed as the server held it (${t.l} lanes)`);
  ok(/LANE/.test(card.big) && Number((card.big.match(/\d+/) || [])[0]) === Number(t.l), `the card on wake = the try as the server holds it (${card.big} — the server's ${t.l})`);
  await close();
}

// ---------------------------------------------------------------- G3 — THE CHAT MESSAGE REFUSED
const chatSend = (p, t) => p.evaluate(x => import('/js/chat/chat.js').then(() => window.__chat.rawSend(x)), t);
const chatMsgs = p => p.evaluate(() => (window.__chat ? window.__chat.msgs() : []));
async function g3Host() {
  section = 'G3 the host\'s lid, the chat';
  await room('lid3h', 'freefall', '__ffGame');
  await all(p => p.evaluate(() => import('/js/chat/chat.js')));
  await lidShut(pages[0]);
  const B = await until(async () => { const x = await look(pages[1]); return x.host ? x : null; }, 60000);
  ok(!!B, 'BOB claims the host while ALICE sleeps');
  await asleep(1);
  await lidOpen(pages[0]);
  const A = await settled(0), B2 = await look(pages[1]);
  ok(A.code === H.code && !A.host, `ALICE woke: a guest in the room (${A.code})`);
  ok(!A.alarm.length && !B2.alarm.length, `… NO RULES REFUSED row — no system line from a host it no longer is (ALICE: ${A.alarm.join(' | ') || 'none'} — quiet ${qs(A)}; BOB: ${B2.alarm.join(' | ') || 'none'})`);
  await close();
}
async function g3Send() {
  section = 'G3 a message sent on wake';
  await room('lid3s', 'freefall', '__ffGame');
  await all(p => p.evaluate(() => import('/js/chat/chat.js')));
  await lidShut(pages[1]);
  note('BOB asleep');
  await asleep(1);
  const sent = [];
  const tm = (p, ms) => Promise.race([p, sleep(ms).then(() => 'TIMEOUT')]);
  await lidOpen(pages[1], { during: async () => { note('BOB awake, the radio still down'); await sleep(1500); sent.push(await tm(chatSend(pages[1], 'back from the lid'), 15000)); await sleep(1200); sent.push(await tm(chatSend(pages[1], 'second one'), 15000)); note(`sent: ${sent.join(', ')}`); } });
  note('the radio is back');
  const got = await until(async () => { const m = await chatMsgs(pages[0]); return m.some(x => x.t === 'back from the lid') && m.some(x => x.t === 'second one') ? m : null; }, 25000);
  const L = await settled(1, 4000);
  ok(!!got, `both messages typed during the slow radio landed (sent: ${sent.join(', ')})`);
  ok(!L.alarm.length, `… NO RULES REFUSED row (BOB: ${L.alarm.join(' | ') || 'none'}; quiet ${qs(L)})`);
  await close();
}
async function g3New() {
  section = 'G3 a new room after seat-lost';
  // (SIDEWAYS, not FREEFALL: a FREEFALL match run woken from a CDP freeze stays `live` with its tick stuck — THE RUN HOLD then never lets go;
  //  handed to the FREEFALL chat with its intermittent S15 red (the inbox). The chat under test is the same in any game)
  await room('lid3n', 'sideways', '__swGame');
  await all(p => p.evaluate(() => import('/js/chat/chat.js')));
  const old = H.code;
  await lidShut(pages[1]);
  await sleep(3000);
  const meta = await dbGet(`rooms/${old}/meta`);
  await dbPatch('', roomSweepPatch({ [old]: { meta: { ...meta, activeAt: 1 } } }, Date.now()).patch);
  await lidOpen(pages[1], { radio: 3 });
  const out = await until(async () => { const x = await look(pages[1]); return !x.code ? x : null; }, 30000);
  ok(!!out, `BOB woke onto the closed room → the city (quiet ${out ? qs(out) : '?'})`);
  // BOB hosts a NEW room; ALICE (out too) joins it
  await until(async () => !(await look(pages[0])).code, 20000);
  const code = await pages[1].evaluate(() => import('/js/room.js').then(m => m.hostRoom({ name: 'BOB', color: 'cyan', avatar: 'bolt' })).then(() => window.__arcade.state.code)).catch(e => String(e && e.message));
  const inNew = await until(async () => { const x = await look(pages[1]); return x.code && x.code !== old ? x.code : null; }, 20000);
  ok(!!inNew, `BOB in a new room (${inNew || code})`);
  await pages[1].evaluate(() => import('/js/chat/chat.js'));
  const att = await until(() => pages[1].evaluate(c => window.__chat && window.__chat.state().code === c && window.__chat.state().loaded, inNew), 15000);
  ok(!!att, `… the chat follows the new room (${inNew}), never the old (${old})`);
  const r = await chatSend(pages[1], 'new room hello');
  await sleep(4000);
  const m = await chatMsgs(pages[1]), L = await look(pages[1]);
  ok(r === 'ok' && m.some(x => x.t === 'new room hello'), `… a message lands in the new room (${r})`);
  ok(!L.alarm.length, `… NO RULES REFUSED row (${L.alarm.join(' | ') || 'none'}; quiet ${qs(L)})`);
  await close();
}

// ---------------------------------------------------------------- G4 — THE RUN THAT WAITS FOR FRAMES (JAYWALK's LEFTOVERS)
async function g4Match() {
  section = 'G4 the guest\'s lid, woken with no frame';
  await dbPut('testJwAntiCheat', false);
  await room('lid4m', 'jaywalk', '__jwGame');
  const g = p => p.evaluate("(() => { const s = window.__jwGame.state(); return { m: s.matchId, t: s.t, best: s.best, over: s.over, proven: s.proven, cause: s.cause }; })()");
  const plays = async i => { const x = await dbGet(`pstats/${await dbGet(`uids/${H.uids[i]}`)}/g/jaywalk`); return (x && x.p) || 0; };
  await all(p => hopsThenStand(p));
  await holdFrames(pages[1], true);   // (from here his browser draws nothing: what the woken Chromebook did)
  const b0 = await g(pages[1]), n0 = await Promise.all([0, 1].map(plays)), node = `rooms/${H.code}/jw/${b0.m}/${H.uids[1]}`;
  await lidShut(pages[1]);
  await sleep(3000);
  const eShut = await dbGet(`${node}/e`);
  await lidOpen(pages[1], { radio: 3, dark: true });
  const b1 = await until(async () => { const s = await g(pages[1]); return s.over ? s : null; }, 60000);
  const e = await until(async () => (await dbGet(`${node}/e`)) || null, 20000);
  ok(!b0.over && b0.proven && !eShut && !!b1 && await framesQueued(pages[1]) >= 1, `BOB woke ON SCREEN with no frame: his run went on by the clock and ENDED (tick ${b0.t} → ${b1 ? b1.t : `${(await g(pages[1])).t}, still in`})`);
  ok(!!e && !!b1 && e.l === b1.best, `… its end is written (${JSON.stringify(e)} — the phone's ${b1 && b1.best})`);
  const fin = await until(async () => { const x = await dbGet(`rooms/${H.code}/game`); return x && x.matchId === b0.m && x.phase === 'final' ? x : null; }, 45000, 300);
  ok(!!fin && !!b1 && fin.results[H.uids[1]].l === b1.best, `… the room reaches the podium with his real result (${fin ? fin.results[H.uids[1]].l : 'never'})`);
  const r = await until(async () => { const x = await dbGet(`results/${H.code}_${b0.m}`); return x && x.st === 'done' ? x : null; }, 40000, 300);
  await holdFrames(pages[1], false);
  const L = await settled(1, 4000), n1 = await Promise.all([0, 1].map(plays));
  ok(!!r && n1.every((n, i) => n === n0[i] + 1), `… counted, once each (plays ${n0.join(' / ')} → ${n1.join(' / ')})`);
  ok(!L.alarm.length, `… NO RULES REFUSED row (BOB: ${L.alarm.join(' | ') || 'none'}; quiet ${qs(L)})`);
  await close();
}

const RUN = {
  'g1-1': () => g1Handover(1), 'g1-10': () => g1Handover(10), 'g1-65': g1Swept, 'g1-live': g1Live,
  'g2-short': () => g2(0), 'g2-1': () => g2(1), 'g2-10': () => g2(10), 'g2-65': () => g2(65),
  'g3-host': g3Host, 'g3-send': g3Send, 'g3-new': g3New,
  'g4-match': g4Match,
};
for (const k of ONLY) {
  if (!RUN[k]) { console.log(`unknown scene ${k}`); continue; }
  try { await RUN[k](); } catch (e) { await close(e).catch(() => {}); }
}
try { const { ref } = await import('../../api/_lib/fb.js'); await ref('progress/dlive/jaywalk').remove().catch(() => {}); } catch { /* fine */ }
const bad = BOOK.filter(x => !x.ok);
for (const x of bad) console.log(`FAIL [${x.section}] ${x.what}`);
console.log(`e2e-lid: ${BOOK.length - bad.length}/${BOOK.length} checks`);
process.exit(bad.length ? 1 : 0);
