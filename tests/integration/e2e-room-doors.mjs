// THE DOORS OF A ROOM (ROOMS & MATCHES — BUG HUNT, Dec 22 — docs/games/passes/rooms-bug-hunt.md), real pages on the LOCAL EMULATORS + scripts/serve.mjs --emu:
//   link     a phone that still remembers one room opens an INVITE LINK to another → JOIN for the new one (it resumed the old room, the invite thrown away);
//            it joins → the old room keeps no ghost of it
//   card     a friend's invite card, the phone gets into that room by another door → the card goes; a start never leaves one standing over the match
//   quiet    SAVE YOUR KEY + a gift never open over an invite link's JOIN
//   start    in the room: a dock sheet whose chunk comes late (LEAVE, CHAT) + the SPOTTED moment never open over the match that began meanwhile
//   dead     JOIN / LEAVE while the signal is gone, by the real buttons: LEAVE lands in the city at once; back online the room keeps no ghost
//   (the races a browser never lands on purpose — the 8th seat, a late room, a host's silent line: room-races.test.mjs)
//   node tests/integration/e2e-room-doors.mjs "<chromium>" [outDir] [--only=link,card,quiet,start,dead]
const { createHarness, NAMES } = await import('./kit/harness.mjs');
const { planned } = await import('./kit/planned.mjs');
const { settle } = await import('./kit/settle.mjs');
const OUT = process.argv.slice(3).find(a => !a.startsWith('--')) || './shots-doors';
const all = 'link,card,quiet,start,dead', ONLY = ((process.argv.find(a => a.startsWith('--only=')) || '').slice(7) || all).split(',');
const DB = 'http://127.0.0.1:9000', AUTH = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?ns=demo-arcade-default-rtdb`, { headers: AUTH }).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 45000) => { const end = Date.now() + ms; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* busy */ } await sleep(120); } return null; };
const H = await createHarness({ name: 'doors', slot: `dr${Date.now() % 100000}`, sizes: [[390, 844]], out: OUT });
planned('e2e-room-doors', 19, () => H.checks.length, { part: ONLY.length < 5 });
const st = p => p.evaluate(() => { const s = window.__arcade.state; return { code: s.code || null, invite: s.invite || '', view: s.view, status: s.meta ? s.meta.status : null, game: s.game ? s.game.phase : null }; });
const seats = async code => Object.values((await dbGet(`rooms/${code}/players`)) || {}).map(p => p.name).sort();
const booted = p => p.waitForFunction(() => !document.getElementById('boot') && window.__arcade && window.__arcade.state.ready, { timeout: 60000 });
const seen = (p, sel) => p.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.getBoundingClientRect().width > 0 && !e.classList.contains('is-out')).length, sel);
const line = (p, on) => p.evaluate(o => import('/js/firebase.js').then(F => (o ? F.goOnline() : F.goOffline())), on);
const sheetNames = p => p.evaluate(() => [...document.querySelectorAll('.sh:not(.is-out), .vl-full, .pf-overlay, .sg-modal, .fr-wait')].map(e => (e.className + ' ' + (e.innerText || '').replace(/\s+/g, ' ').slice(0, 40)).trim()));
await H.run(async () => {
  const host = await H.createRoom(), A = H.code, bob = await H.join(1);
  // a second room, another host (CARA's phone)
  const cara = await H.openPlayer(2); await booted(cara);
  await cara.evaluate(async n => { const R = await import('/js/room.js'), I = await import('/js/identity.js'); const me = { name: n, color: 'lime', avatar: 'ghost' }; I.saveProfile && I.saveProfile(me); await R.createRoom(me); }, NAMES[2]);
  const B = await until(async () => (await st(cara)).code);
  H.log('rooms', A, B);
  if (ONLY.includes('link')) {
    const url = bob.url().replace(/([?&])room=[A-Z]+/, `$1room=${B}`);
    await bob.goto(url); await booted(bob); await sleep(2500);
    const s = await settle(() => st(bob), x => x.code === null && x.invite === B);
    H.ok(s.code === null && s.invite === B, `LINK: a link to ${B} on a phone that remembers ${A} → JOIN for ${B} (in ${s.code || 'no room'}, the invite ${s.invite || 'gone'})`);
    await until(() => seen(bob, '.nd-go')); await bob.click('.nd-go').catch(() => {});
    await until(async () => (await st(bob)).code || (await bob.$('.form-cta .btn-primary'))); if (await bob.$('.form-cta .btn-primary')) await bob.click('.form-cta .btn-primary');
    const inB = await until(async () => (await st(bob)).code === B);
    H.ok(inB, `LINK: … and JOIN sits it down in ${B}`);
    const left = await until(async () => !(await seats(A)).includes(NAMES[1]));
    H.ok(left, `LINK: no ghost left in ${A} (${(await seats(A)).join(', ')})`);
    // the same link again on a phone IN that room: it is simply back in
    await bob.reload(); await booted(bob); H.ok(await until(async () => (await st(bob)).code === B), 'LINK: a refresh on that link → back in the same seat'); H.ok((await settle(() => seats(B), l => l.filter(n => n === NAMES[1]).length === 1)).filter(n => n === NAMES[1]).length === 1, 'LINK: … one seat');
    // a DEAD link on a phone that still sits in a room: the word is asked on JOIN; its own room is a tap on REJOIN away (under the JOIN panel), its seat kept
    await bob.goto(bob.url().replace(/([?&])room=[A-Z]+/, '$1room=QQZX')); await booted(bob);
    await until(async () => (await st(bob)).invite === 'QQZX' && bob.$('.nd-actions.is-join')); await until(() => seen(bob, '.nd-rejoin-btn'), 60000);
    // (the cloud's red, Dec 22 — A TAP LOST: the JOIN panel lies over REJOIN and kept catching taps until its 0.4 s fade was over (on a phone that hardly paints, far
    //  longer): the tap did nothing, for good. Asked in the very moment JOIN closes, before any frame: what is under a finger on REJOIN?)
    await bob.focus('.nd-actions input');
    const under = await bob.evaluate(() => {
      document.querySelector('.nd-actions input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      const r = document.querySelector('.nd-rejoin-btn').getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { open: !!document.querySelector('.nd-actions.is-join'), ok: !!(e && e.closest('.nd-rejoin-btn')), hit: e ? String(e.className || e.tagName) : 'nothing' };
    });
    H.ok(!under.open && under.ok, `LINK: JOIN put away → a tap on REJOIN in that same moment is REJOIN's (it hits ${under.hit})`);
    await bob.click('.nd-rejoin-btn');
    const told = () => bob.evaluate(() => { const n = document.querySelector('.nd-note.is-on'); return n && n.dataset.kind === 'warn' ? n.textContent : ''; });   // (the dock's line that it could not = red at once)
    const end = await until(async () => ((await st(bob)).code === B ? 'in' : await told()), 60000);
    H.ok(end === 'in', `LINK: a link to a room that is gone → JOIN put away, REJOIN is there: one tap back into its own seat in ${B} (${end || 'no answer: the tap was lost'})`);
    await bob.evaluate(() => import('/js/room.js').then(R => R.leaveRoom()));
    await until(async () => !(await st(bob)).code);
  }
  const dave = await H.openPlayer(3); await booted(dave); await sleep(1500);
  if (ONLY.includes('card')) {
    await dave.evaluate(r => import('/js/profile/invites.js').then(V => V.previewInvite({ room: r })), A);
    H.ok(await until(() => seen(dave, '.fr-wait')), 'CARD: the friend\'s invite card is up in the city');
    await dave.evaluate(async (r, n) => { const R = await import('/js/room.js'); await R.joinRoom(r, { name: n, color: 'gold', avatar: 'ghost' }); }, A, NAMES[3]);
    await until(async () => (await st(dave)).code === A);
    H.ok(await until(async () => !(await seen(dave, '.fr-wait'))), 'CARD: in that room by another door → the card is gone');
    await dave.evaluate(() => import('/js/room.js').then(R => R.leaveRoom())); await until(async () => !(await st(dave)).code);
  }
  if (ONLY.includes('quiet')) {
    await dave.goto(`${dave.url().replace(/&room=[A-Z]+/, '')}&room=${A}`); await booted(dave); await until(() => seen(dave, '.nd-go'));
    H.ok((await settle(() => st(dave), x => x.invite === A)).invite === A, 'QUIET: an invite link\'s JOIN is on screen');
    await dave.evaluate(async () => {
      const I = await import('/js/identity.js'), M = await import('/js/profile/me.js'), K = await import('/js/profile/keypop.js'), G = await import('/js/profile/gift-reveal.js');
      if (I.saveKey) I.saveKey('ABCD-EFGH-JKLM-NPQR'); M.setNotes({ games: 3, saved: false, kp: null }); window.__due = K.keyPopState();
      K.maybeKeyPop({ why: 'open' }); G.playLine([{ k: 'a', id: 'gift-1' }], 0, { pid: 'p', profile: {} }, {});
    });
    await sleep(3500);
    const up = await sheetNames(dave);
    H.ok(await dave.evaluate(() => !!window.__due), 'QUIET: SAVE YOUR KEY is due on this phone');
    H.ok(!up.length, `QUIET: nothing opened over JOIN (${up.join(' | ') || 'nothing'})`);
    await dave.focus('.nd-actions input'); await dave.keyboard.press('Escape');
    H.ok(await until(async () => (await st(dave)).invite === '', 30000), 'QUIET: JOIN waved away → the invite is over (later cards are not held back)');
    await dave.goto('about:blank');
  }
  if (ONLY.includes('start')) {
    await H.waitFor(host, s => s.code && s.meta.status === 'lobby', 'the host in its room');
    if ((await st(bob)).code !== A) { await bob.goto(bob.url().replace(/([?&])room=[A-Z]+/, `$1room=${A}`)); await booted(bob); await bob.evaluate(async (r, n) => { const R = await import('/js/room.js'); await R.joinRoom(r, { name: n, color: 'pink', avatar: 'ghost' }); }, A, NAMES[1]); await until(async () => (await st(bob)).code === A); }
    await until(() => seen(bob, '.rdk-dock'));
    // the chunks of LEAVE + CHAT arrive late (a slow line): held until the match is on
    await bob.setRequestInterception(true); const held = [];
    bob.on('request', r => { if (/leave-sheet\.js|chat\/ui\.js/.test(r.url())) held.push(r); else r.continue().catch(() => {}); });
    const rings = await bob.evaluate(() => [...document.querySelectorAll('.rdk-dock button, .rdk-dock [role=button]')].map(b => (b.getAttribute('aria-label') || b.innerText || b.className).trim()));
    H.log('dock', rings.join(' | '));
    for (const re of [/leave/i, /chat/i]) { const i = rings.findIndex(r => re.test(r)); if (i >= 0) await bob.evaluate(k => { const b = [...document.querySelectorAll('.rdk-dock button, .rdk-dock [role=button]')][k]; const r = b.getBoundingClientRect(), o = { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 1, pointerType: 'touch', isPrimary: true }; b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); b.click(); }, i); await sleep(250); }
    // … and a photo of the UFO is parked in the corner
    await bob.evaluate(() => import('/js/progress/sighting.js').then(S => { window.__sg = S; window.__boxes = [{ id: 'ufo', key: 'ufo', x: 200, y: 200, rx: 20, ry: 20 }]; S.onSighting({ id: 'ufo', key: 'ufo', x: 200, y: 200, t: Date.now(), live: true }, { reduced: true, scene: { sightBoxes: () => window.__boxes, snapshot: async () => null } }); }));
    await sleep(3800); await until(() => held.length > 0);
    H.ok(held.length > 0, `START: LEAVE + CHAT asked for, their chunks still on the way (${held.length})`);
    await H.startGame(host, 'overclock', { mode: 'quick' });
    await H.waitFor(bob, s => s.meta && s.meta.status === 'playing' && s.game, 'BOB: the match is on', 30000);
    await bob.evaluate(() => { window.__boxes = []; }); held.splice(0).forEach(r => r.continue().catch(() => {}));
    await sleep(5000);
    const up = await sheetNames(bob);
    H.ok(!up.length, `START: nothing opened over the match (${up.join(' | ') || 'nothing'})`);
    await bob.setRequestInterception(false);
    await H.backToLobby(host); await H.waitFor(host, s => s.meta.status === 'lobby', 'back in the room');
  }
  if (ONLY.includes('dead')) {
    // CARA hosts B; DAVE comes in; DAVE's signal dies; the real LEAVE
    await dave.goto(`${host.url().split('?')[0]}?emu&slot=${new URL(host.url()).searchParams.get('slot').slice(0, -1)}3`); await booted(dave);
    await dave.evaluate(async (r, n) => { const R = await import('/js/room.js'); await R.joinRoom(r, { name: n, color: 'gold', avatar: 'ghost' }); }, B, NAMES[3]);
    await until(async () => (await st(dave)).code === B); await sleep(1500);
    await line(dave, false); await sleep(500);
    // (the cloud's red, Dec 24 — 7771 ms once, ~2560 in every other run: 6 s of the TEST's clock also counted a page that stood still, a slow machine's own freeze.
    //  Asked in the phone now: how long LEAVE took on ITS clock, less the time its page stood still — the same 6 s. A LEAVE that waits for the dead line never ends)
    await dave.evaluate(async () => {
      const [R, S] = await Promise.all([import('/js/room.js'), import('/js/store.js')]), L = window.__leave = { ms: null, still: 0 }, t0 = performance.now(); let last = t0;
      const step = () => { const t = performance.now(); L.still += Math.max(0, t - last - 100); last = t; }, tick = setInterval(step, 25);
      S.subscribe(() => { if (L.ms === null && !S.state.code) { step(); clearInterval(tick); L.ms = performance.now() - t0; } });
      R.leaveRoom().catch(() => {});
    });
    const out = await until(() => dave.evaluate(() => (window.__leave.ms === null ? null : window.__leave))), own = out ? Math.round(out.ms - out.still) : null;
    H.ok(out && own <= 6000, `DEAD: LEAVE with no signal → ${out ? `the city after ${own} ms of the phone's own time (its page stood still ${Math.round(out.still)} ms on top)` : 'it never left'}`);
    H.ok(await until(() => seen(dave, '.nd-host')), 'DEAD: … the city\'s HOST button is there');
    await line(dave, true);
    H.ok(await until(async () => !(await seats(B)).includes(NAMES[3])), `DEAD: the line back → no ghost in the room (${(await seats(B)).join(', ')})`);
    H.ok(!(await st(dave)).code, 'DEAD: … and it is not pulled back in');
  }
});
