// HUSH WORDS end to end — TODAY's join (THE HARDENING PASS, Dec 13: rewritten — the old file drove the RETIRED City 1.0 lobby screen; the room
// lives in the city now, and since THE LOCKDOWN PASS a phone that isn't seated reads NOTHING of a room: it asks the SERVER for a grant first).
// Emulators + scripts/serve.mjs --emu (run rules.test.mjs first so the emulator has the current rules).
//   node e2e-hush.mjs "<browser path>" ./shots-hush        (env SHOTS=0 skips the screenshots)
// 1. HOST: the room's code is a word from data/hushwords.json — the host card says it ("THE HUSH WORD IS …"), SHARE INVITE sends it, GUESTS → INVITE shows it.
// 2. A STRANGER reads nothing of the room (no seat, no grant) — then joins by TYPING the word in the title's JOIN: the SERVER's grant → seated.
// 3. A third phone joins by the INVITE LINK (?room=WORD → JOIN filled → one tap).
// 4. LOCK THE DOOR (GUESTS): a fourth phone is refused by the server ("The door's locked…" — no grant, no seat); a seated player refreshes and is back.
// 5. Unlocked: the fourth phone joins. KICKED: the host shows it out — its next try is refused by the server ("removed you").
// 6. An old-style random-code room (made before HUSH WORDS) still joins by typing its code.
// 7. Closing a room rests its word in hush/ (24 h); with every other word resting, a new room gets the one free word; all resting → the longest-rested.
// 8. The guards: five words that open nothing in a minute → the phone's own short wait; a uid over the SERVER's miss budget → "too many tries".
import puppeteer from './kit/puppeteer.mjs'; // (+ --mute-audio, the 60 fps fix: kit/puppeteer.mjs)
import { mkdirSync, readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { ref, get, set, update } from 'firebase/database';
import { noticeSeen } from './kit/notice-seen.mjs';   // (a new week's notice never covers a test phone)
import { planned } from './kit/planned.mjs';
planned('e2e-hush', 24, () => checks.length);   // (BUG HUNT, Dec 22: an early end is a failure)

const BROWSER = process.argv[2];
const OUT = (process.argv[3] || './shots-hush').replace(/\/?$/, '/');
const SHOTS = process.env.SHOTS !== '0';
if (SHOTS) mkdirSync(OUT, { recursive: true });
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const WORDS = JSON.parse(readFileSync(new URL('../../data/hushwords.json', import.meta.url), 'utf8'));
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
const checks = [];
const ok = (cond, what) => { checks.push({ what, ok: !!cond }); log(cond ? 'OK  ' : 'FAIL', what); if (!cond) errors.push(`check failed: ${what}`); };

const env = await initializeTestEnvironment({ projectId: 'demo-arcade', database: { host: '127.0.0.1', port: 9000 } });
// (withSecurityRulesDisabled resolves to nothing: hand the result back ourselves)
const admin = async fn => { let out; await env.withSecurityRulesDisabled(async ctx => { out = await fn(ctx.database('http://127.0.0.1:9000?ns=demo-arcade-default-rtdb')); }); return out; };
const val = path => admin(db => get(ref(db, path))).then(s => s.val());
const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'] });
const ctxs = [];
// (the expected refusals: a stranger's look at a room, a locked / kicked join's own read — never a red)
const NOISE = /favicon|ERR_|Failed to load|permission_denied|PERMISSION_DENIED|Client is offline|status of 4\d\d/i;

async function open(slot, { view = [390, 844], qs = '' } = {}) {
  const ctx = await browser.createBrowserContext(); ctxs.push(ctx);
  const p = await noticeSeen(await ctx.newPage());
  p.on('pageerror', e => { errors.push(`${slot} pageerror: ${e.message}`); log(slot, 'PAGEERROR', e.message); });
  p.on('console', m => { if (m.type() === 'error' && !NOISE.test(m.text())) { errors.push(`${slot}: ${m.text()}`); log(slot, 'console.error', m.text()); } });
  const [w, h] = view, mobile = w < 800;
  await p.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  await p.evaluateOnNewDocument(s => {
    try { localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: s.toUpperCase().slice(0, 12), color: 'cyan', avatar: 'bolt' })); localStorage.setItem('nd:entered', '1'); } catch { /* fine */ }
  }, slot);
  await p.goto(`${BASE}/?emu&slot=${slot}${qs}`);
  await waitFor(p, '!!window.__district && window.__district.phase().done && !document.getElementById("boot")', `${slot} the city`, 60000);
  await sleep(500);
  return { ctx, p, slot };
}
const ev = (p, js) => p.evaluate(js);
const code = p => ev(p, 'window.__arcade && window.__arcade.state.code');
const uidOf = p => ev(p, 'window.__arcade && window.__arcade.state.uid');
const msg = p => ev(p, `(document.querySelector('.nd-msg') || {}).textContent || ''`);
const inRoom = (p, W) => `window.__arcade && window.__arcade.state.code === '${W}' && !!document.querySelector('.title-screen.is-room')`;
async function waitFor(p, js, what, timeout = 20000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { try { if (await ev(p, js)) return true; } catch { /* navigating */ } await sleep(100); }
  throw new Error(`timeout: ${what}`);
}
// a name screen (a phone with no name yet) → its name + GO; a phone with one goes straight on
async function nameIfAsked(X) {
  await sleep(600);
  if (await X.p.$('.setup-screen input.input:not(.input-code)')) {
    await X.p.type('.setup-screen input.input:not(.input-code)', X.slot.toUpperCase().slice(0, 12));
    await X.p.click('.form-cta .btn-primary');
  }
}
// type a word into the title's JOIN (opening it first); it joins by itself on the 4th letter
async function typeWord(X, word) {
  const isOpen = await ev(X.p, `!!document.querySelector('.nd-actions.is-join')`);
  if (!isOpen) { await X.p.click('.nd-joinbtn'); await sleep(400); }
  await X.p.evaluate(() => { const i = document.querySelector('.nd-code-in'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await X.p.focus('.nd-code-in');
  await X.p.keyboard.type(word.toLowerCase(), { delay: 70 });
}
async function host(X) {
  await X.p.click('.nd-host');
  await nameIfAsked(X);
  await waitFor(X.p, `!!(window.__arcade && window.__arcade.state.code) && !!document.querySelector('.title-screen.is-room')`, `${X.slot} hosted`, 25000);
  return code(X.p);
}
// a room read AS THIS PHONE (its own rules) — 'READ' | 'REFUSED'
const readRoom = (X, path) => X.p.evaluate(pa => import('/js/firebase.js').then(f => f.firebaseReady.then(() => f.get(f.dbRef(pa)))).then(() => 'READ', e => (/permission/i.test(String(e && (e.code || e.message))) ? 'REFUSED' : `ERR ${e && e.message}`)), path);
const guests = async X => { await X.p.evaluate("document.querySelector('.rdk-guests').click()"); await waitFor(X.p, "!!document.querySelector('.rg-invite, .rg-lockbtn, .rg-night, .rg-list')", `${X.slot} GUESTS`, 8000); await sleep(400); };
const closeSheet = async X => { await X.p.keyboard.press('Escape'); await sleep(450); };
const leave = async X => { try { await X.p.evaluate(() => import('/js/room.js').then(m => m.leaveRoom())); } catch { /* gone */ } };
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${OUT}${name}.png` }); };

try {
  // ================================================================ 1. the host's room has a hush word
  const H = await open('hhost');
  const W = await host(H);
  ok(WORDS.includes(W), `HOST: the room's code is a hush word (${W})`);
  await waitFor(H.p, "!!document.querySelector('.rc-hostcard .rc-hc-w')", 'the host card', 8000).catch(() => {});
  ok((await ev(H.p, `(document.querySelector('.rc-hostcard .rc-hc-w') || {}).textContent`)) === W && /THE HUSH WORD IS/.test(await ev(H.p, `(document.querySelector('.rc-hostcard') || {}).textContent || ''`)), 'THE HOST CARD: "YOUR ROOM IS OPEN — THE HUSH WORD IS …"');
  await shot(H.p, 'hostcard-390x844');
  const shared = await H.p.evaluate(async () => { let got = null; navigator.share = async d => { got = d; }; document.querySelector('.rc-hc-share').click(); await new Promise(r => setTimeout(r, 300)); return got; });
  ok(shared && shared.text === `Get in here — the hush word is ${W}` && shared.url.endsWith(`?room=${W}`), `SHARE INVITE: "${shared && shared.text}" + the link`);
  await guests(H);
  ok((await ev(H.p, `(document.querySelector('.rg-inv-w') || {}).textContent`)) === W && (await ev(H.p, "!!document.querySelector('.rg-lockbtn') && !document.querySelector('.rg-lockbtn').closest('[hidden]')")), 'GUESTS: INVITE shows the word; the host has LOCK THE DOOR');
  await closeSheet(H);

  // ================================================================ 2. a stranger reads nothing; joins by typing (the server's grant)
  const B = await open('hbob');
  const uB = await uidOf(B.p);
  const before = await readRoom(B, `rooms/${W}/meta`);
  ok(before === 'REFUSED', `A STRANGER reads nothing of the room before its seat (meta: ${before})`);
  await typeWord(B, W);
  await nameIfAsked(B);
  await waitFor(B.p, inRoom(B.p, W), 'B joined by typing', 25000);
  const gB = await val(`rooms/${W}/grant/${uB}`), seatB = await val(`rooms/${W}/players/${uB}`);
  ok(typeof gB === 'number' && !!seatB, `JOIN: typed "${W.toLowerCase()}" → the SERVER's grant (rooms/${W}/grant) → seated`);
  ok((await readRoom(B, `rooms/${W}/meta`)) === 'READ', 'JOIN: once seated, the room reads');
  await guests(B);
  ok(await ev(B.p, "!document.querySelector('.rg-lockbtn') || !!document.querySelector('.rg-lockbtn').closest('[hidden]')"), 'GUESTS: a guest has no lock switch');
  await closeSheet(B);

  // ================================================================ 3. join by the invite link
  const C = await open('hcal', { qs: `&room=${W}` });
  await waitFor(C.p, "!!document.querySelector('.nd-go')", 'C the invite', 15000);
  ok(/hush word is/i.test(await msg(C.p)) && (await ev(C.p, `(document.querySelector('.nd-code-in') || {}).value`)) === W, `INVITE: the link opens JOIN pre-filled ("${await msg(C.p)}")`);
  await C.p.click('.nd-go');
  await nameIfAsked(C);
  await waitFor(C.p, inRoom(C.p, W), 'C joined by invite', 25000);
  ok(true, 'INVITE: one tap and in');

  // ================================================================ 4. lock the door
  await guests(H);
  await H.p.click('.rg-lockbtn');
  await waitFor(H.p, `window.__arcade.state.meta && window.__arcade.state.meta.locked === true`, 'locked', 8000);
  ok(true, 'LOCK: GUESTS → LOCK THE DOOR');
  await shot(H.p, 'guests-locked-390x844');
  await closeSheet(H);
  const D = await open('hdan');
  const uD = await uidOf(D.p);
  await typeWord(D, W);
  await nameIfAsked(D);
  await waitFor(D.p, `/door’s locked/i.test((document.querySelector('.nd-msg') || {}).textContent || '')`, 'locked message', 20000);
  ok(!(await code(D.p)), `LOCK: a new phone is refused by the server — "${await msg(D.p)}"`);
  ok(!(await val(`rooms/${W}/players/${uD}`)) && (await val(`rooms/${W}/grant/${uD}`)) == null, 'LOCK: no grant and no seat were written for it');
  await shot(D.p, 'join-locked-390x844');
  // a player already inside refreshes → straight back in (and a dropped phone coming back the same way)
  await B.p.reload();
  await waitFor(B.p, inRoom(B.p, W), 'B back after refresh', 40000);
  ok(true, 'LOCK: a player already inside refreshes and is back in the room');
  await C.p.evaluate(() => import('/js/firebase.js').then(f => f.goOffline && f.goOffline()));
  await sleep(1500);
  await C.p.evaluate(() => import('/js/firebase.js').then(f => f.goOnline && f.goOnline()));
  await sleep(2500);
  ok((await code(C.p)) === W, 'LOCK: a phone that drops and comes back keeps its seat');

  // ================================================================ 5. unlock: the fourth phone gets in; then KICKED
  await guests(H);
  await H.p.click('.rg-lockbtn');
  await waitFor(H.p, `window.__arcade.state.meta && !window.__arcade.state.meta.locked`, 'unlocked', 8000);
  await closeSheet(H);
  await typeWord(D, W);
  await waitFor(D.p, inRoom(D.p, W), 'D joined after unlock', 25000);
  ok(true, 'UNLOCK: the same phone now joins');
  await waitFor(H.p, `Object.keys(window.__arcade.state.players || {}).length === 4`, 'four players', 10000).catch(() => {});
  ok((await ev(H.p, `Object.keys(window.__arcade.state.players || {}).length`)) === 4, 'ROOM: four players');
  await H.p.evaluate(u => import('/js/room.js').then(m => m.kickPlayer(u)), uD);
  await waitFor(D.p, `!window.__arcade.state.code`, 'D shown out', 15000);
  await sleep(800);
  await typeWord(D, W);
  await waitFor(D.p, `/removed you/i.test((document.querySelector('.nd-msg') || {}).textContent || '')`, 'kicked message', 20000);
  ok(!(await code(D.p)) && !(await val(`rooms/${W}/players/${uD}`)), `KICKED: the server refuses the shown-out phone — "${await msg(D.p)}"`);

  // ================================================================ 6. an old-style random-code room still joins
  const OLD = 'QXZV';
  await admin(db => set(ref(db, `rooms/${OLD}`), {
    meta: { hostId: 'oldhost', status: 'lobby', createdAt: Date.now(), activeAt: Date.now(), hostBeat: Date.now() },
    players: { oldhost: { name: 'OLDIE', color: 'red', avatar: 'moon', joinedAt: 1 } },
    presence: { oldhost: { online: true, lastSeen: Date.now() } },
  }));
  const E = await open('heve');
  await typeWord(E, OLD);
  await nameIfAsked(E);
  await waitFor(E.p, inRoom(E.p, OLD), 'E joined the old room', 25000);
  ok(!WORDS.includes(OLD), `OLD CODES: a room made before HUSH WORDS (${OLD}) still joins by typing its code`);
  await leave(E);
  await admin(db => set(ref(db, `rooms/${OLD}`), null));

  // ================================================================ 7. closing rests the word; a new room never gets a resting word
  for (const X of [C, B]) await leave(X);
  await sleep(500);
  await leave(H); // last one out turns off the lights
  await waitFor(H.p, `!window.__arcade.state.code`, 'host out', 10000);
  await sleep(800);
  const rested = await val(`hush/${W}`);
  const roomGone = (await val(`rooms/${W}/meta`)) == null;
  ok(roomGone && rested && Math.abs(rested.closedAt - Date.now()) < 60000, `CLOSE: the room is gone and hush/${W} remembers when (${rested && new Date(rested.closedAt).toISOString()})`);
  // every word resting but one → the next room gets that one
  const FREE = WORDS.find(w => w !== W && w > 'S') || WORDS[1];
  const now = Date.now();
  await admin(db => update(ref(db, 'hush'), Object.fromEntries(WORDS.filter(w => w !== FREE).map(w => [w, { closedAt: now - 60000 }]))));
  await admin(db => set(ref(db, `rooms/${FREE}`), null));
  const G = await open('hgia');
  const G1 = await host(G);
  ok(G1 === FREE, `PICK: with every other word resting, the new room gets the one free word (${G1})`);
  await leave(G);
  await waitFor(G.p, `!window.__arcade.state.code`, 'G out', 10000);
  // and with every word resting, the longest-rested word (never a failure)
  await admin(db => update(ref(db, 'hush'), { [FREE]: { closedAt: now - 30000 }, ZEST: { closedAt: now - 23 * 3600_000 } }));
  await sleep(600);
  const G2 = await host(G);
  ok(G2 === 'ZEST', `PICK: every word resting → the longest-rested one, never a failure (${G2})`);
  await leave(G);
  await admin(db => set(ref(db, 'hush'), null));

  // ================================================================ 8. the guards — the phone's own + the server's budget
  const K = await open('hkim');
  for (const m of ['QQQZ', 'QQZQ', 'QZQQ', 'ZQQQ', 'ZZQQ']) {
    await typeWord(K, m);
    await nameIfAsked(K);
    await waitFor(K.p, `/No room behind/i.test((document.querySelector('.nd-msg') || {}).textContent || '')`, `miss ${m}`, 20000);
    await sleep(300);
  }
  await typeWord(K, 'ZQZQ');
  await waitFor(K.p, `/too many wrong words/i.test((document.querySelector('.nd-msg') || {}).textContent || '')`, 'cooldown', 15000);
  ok(true, `GUARD (the phone): after five misses in a minute — "${await msg(K.p)}"`);
  await K.p.evaluate(() => localStorage.removeItem('na:hushmiss'));
  // the SERVER's own budget: this uid over its misses → refused before any word is looked at (a fresh phone's own guard is cleared above)
  const uK = await uidOf(K.p);
  await admin(db => set(ref(db, `rl/rjm_${uK}`), { t: Date.now(), n: 999 }));
  await typeWord(K, 'ZZZQ');
  await waitFor(K.p, `/too many tries/i.test((document.querySelector('.nd-msg') || {}).textContent || '')`, 'the server budget', 20000);
  ok(true, `GUARD (the server): a uid over its miss budget — "${await msg(K.p)}"`);

  // ================================================================ screenshots: the JOIN panel at the four sizes
  if (SHOTS) {
    for (const [w, h] of [[390, 844], [430, 932], [402, 874], [1440, 900]]) {
      const J = await open(`hj${w}`, { view: [w, h] });
      await J.p.click('.nd-joinbtn'); await sleep(700);
      await shot(J.p, `join-${w}x${h}`);
      await J.ctx.close();
    }
  }
} catch (e) {
  errors.push(String(e && e.stack || e));
  log('ERROR', e);
}

// (the budgets this suite spent — the address's miss window is shared by every suite on this machine: give it back)
try { const rl = (await val('rl')) || {}; await admin(db => update(ref(db, 'rl'), Object.fromEntries(Object.keys(rl).filter(k => /^rj[am]_/.test(k)).map(k => [k, null])))); } catch { /* fine */ }
for (const c of ctxs) await c.close().catch(() => {});
await browser.close();
await env.cleanup();
const passed = checks.filter(c => c.ok).length;
log(`${passed}/${checks.length} checks passed`);
if (errors.length) { console.log('\nERRORS:\n' + errors.join('\n')); process.exit(1); }
