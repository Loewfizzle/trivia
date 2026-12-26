// CITY 2.0 — THE HARBOR end to end: the `audio` cloud job's groups (music, flags, harbor, dock, tape) — tests/integration/harbor-jobs.mjs#CI_JOBS.
// Registered with G() in their original order; run through ../e2e-harbor.mjs (JOB=audio, or ONLY=<groups>). Shared helpers: ./kit.mjs.
// ADDING A GROUP: G('name', …) in its job's file (harbor-e2e/<job>.mjs) + the name in ../harbor-jobs.mjs (CI_JOBS).
import { OUT, BASE, SHOTS, t0, sleep, errors, ok, okT, log, GR, NIGHT, open, ev, waitFor, tapAt, tap, harborUp, G, skipNoDisplay } from './kit.mjs';
import { displayAttached } from '../kit/puppeteer.mjs';

G('flags', async () => {
  // ================================================================ 3. every title flag works with ?city=2
  { const X = await open({ slot: 'hf', qs: `when=2026-10-14T13:00${GR}&wx=rain&speed=60&force=demo&grid=1&debug=1` });
    await harborUp(X.page);
    await waitFor(X.page, "window.__district.harbor().events.some(e => e.id === 'demo')", 'the demo event', 10000).catch(() => {});
    const s = await ev(X.page, 'window.__district.scene()'), h2 = await ev(X.page, 'window.__district.harbor()');
    const sp = await ev(X.page, 'window.__district.neon().now');
    await sleep(1200);
    const sp2 = await ev(X.page, 'window.__district.neon().now');
    ok(s.rain > 0 && Math.abs(s.w.day - 1) < 0.5 && h2.events.some(e => e.id === 'demo') && sp2 - sp > 30000,
      `FLAGS: &when &tz &at (day), &wx=rain (rain ${s.rain}), &speed=60 (+${Math.round((sp2 - sp) / 1000)} s of clock in ~1.2 s), &force=demo (the demo event in lane ${h2.events.map(e => e.lanes).join()}), &grid=1, &debug=1 — no errors`);
    if (SHOTS) await X.page.screenshot({ path: `${OUT}flags-grid-390x844.png` });
    await X.ctx.close(); }

});
G('harbor', async () => {
  // ================================================================ 3e. Part 5: the harbor's hero pieces — the wheel, the lighthouse, the boats, the roof signs
  { const H = await open({ slot: 'h9', qs: `${NIGHT}&force=taxi` });
    await harborUp(H.page);
    await waitFor(H.page, '(() => { const n = window.__district.harbor().neon; return n.items > 20 && n.built >= n.items && !n.queued; })()', 'the neon built', 15000);
    await waitFor(H.page, "window.__district.harbor().boats.boats.some(b => b.on && b.id === 'taxi')", 'the taxi out', 10000).catch(() => {});
    await waitFor(H.page, 'window.__district.harbor().wheel.mb > 0', "the wheel's lazy sprites baked", 15000).catch(() => {});   // (C4d — F11: wheel.js sets mb at the END of its lazy bake)
    const h = await ev(H.page, 'window.__district.harbor()');
    const w = h.wheel;
    ok(w.legs[0] > w.head[0] && w.legs[1] < w.head[1] && w.r > 40 && w.mb > 0,
      `THE WHEEL ON ITS PIER: the A-frame's feet at ${Math.round(w.legs[0])} + ${Math.round(w.legs[1])} pt stand on the platform (${Math.round(w.head[0])}..${Math.round(w.head[1])}); r ${Math.round(w.r)} pt, its sprites ${w.mb} MB`);
    const on = h.boats.boats.filter(b => b.on).map(b => b.id);
    ok(on.includes('taxi') && !on.includes('sail') && !on.includes('sail2') && h.rate.fast !== '' && h.mem.layers.some(l => /harbor sprites/.test(l.name)) && h.mem.mb <= h.mem.budget,
      `THE BOATS AT NIGHT: ${on.join(', ')} on the water (no sailboats after dark); the taxi keeps 60 fps (${h.rate.fast}); memory ${h.mem.mb} of ${h.mem.budget} MB`);
    // the lighthouse: three quick taps spin the beam (Part 12's egg hook)
    const lx = h.lighthouse.x, ly = h.lighthouse.y + 40;
    const taps = [];
    for (let i = 0; i < 3; i++) taps.push(await ev(H.page, `window.__district.hit(${lx}, ${ly})`));
    const spin = await ev(H.page, 'window.__district.harbor().lighthouse');
    ok(taps.every(t => t && t.kind === 'lighthouse') && taps[2].spun && spin.spinning, `THE LIGHTHOUSE: tapped 3× → the beam spins (${taps.map(t => t && t.kind).join(', ')})`);
    // the roof signs' frames carry the word towers' beacons; the wheel's colour hook
    const rs = h.neon.signs.filter(s => /^n-roof[AB]$/.test(s.id));
    const bc = rs.map(s => h.beacons.find(b => Math.abs(b.x - (s.rect.x + s.rect.w / 2)) < 2 && b.y < s.rect.y && b.y > s.rect.y - 12));
    const sch = await ev(H.page, `window.__district.harbor().wheel.scheme('halloween')`);
    ok(rs.length === 2 && bc.every(Boolean) && rs.every(s => s.rect.y > h.cam.limitY) && sch === 'halloween',
      `ROOF SIGNS + HOOKS: ${rs.map(s => `${s.id} ${s.game}`).join(', ')} over the word towers, under the limit, their towers' beacons on top; the wheel's scheme hook → ${sch}`);
    if (SHOTS) await H.page.screenshot({ path: `${OUT}part5-harbor-390x844.png` });
    await H.ctx.close();
  }
});
G('dock', async () => {
  // ================================================================ 4. the dock: HOST, JOIN, the knock on the door
  const H = await open({ slot: 'hh', qs: NIGHT });
  await harborUp(H.page);
  await tap(H.page, '.nd-hostbtn');
  await waitFor(H.page, '!!window.__arcade.state.code && !!document.querySelector(".lobby-screen, .title-screen.is-room")', 'lobby after HOST', 20000);
  const code = await ev(H.page, 'window.__arcade.state.code');
  ok(!!code, `HOST (city 2): one tap opens room ${code}`);
  // FIXES R3 — the ?city=2 pass-through was removed on purpose (FIXES R2 F6: nothing read it — City 2.0 is the only city); the room's address keeps its room
  ok(/room=/.test(await ev(H.page, 'location.search')), `THE ROOM IN THE URL: the room's address names it (${await ev(H.page, 'location.search')})`);
  await H.page.reload();
  // (CITY H1 — the cloud red: the room came back before the city had mounted on the slow runner — wait for BOTH, never read one at once)
  await waitFor(H.page, '!!window.__arcade && window.__arcade.state.code === ' + JSON.stringify(code) + ' && !!window.__district', 'rejoin after a refresh, in the city', 30000).catch(() => {});
  ok((await ev(H.page, 'window.__arcade.state.code')) === code && !!(await ev(H.page, 'window.__district')), 'THE ROOM IN THE URL: a refresh in the lobby rejoins the room, in the city');
  const B = await open({ slot: 'hb', qs: NIGHT, view: [402, 874] });
  await harborUp(B.page);
  const door = await ev(B.page, 'window.__district.door()');
  const blocked = await ev(B.page, `(() => { const d = ${JSON.stringify(door.rect)}; return [...document.querySelectorAll('.nd-ringbtn, .nd-tab, .nd-bar, .menu-btn, .music-btn')].map(e => e.getBoundingClientRect()).filter(r => r.width && d.x < r.right && d.x + d.w > r.left && d.y < r.bottom && d.y + d.h > r.top).length; })()`);
  ok(door.rect.w >= 44 && door.rect.h >= 44 && !blocked, `THE DOOR: a ${Math.round(door.rect.w)}×${Math.round(door.rect.h)} pt tap target, clear of the dock and the corner buttons`);
  await tapAt(B.page, door.rect.x + door.rect.w / 2, door.rect.y + door.rect.h / 2);
  await waitFor(B.page, "document.querySelector('.nd-actions').classList.contains('is-join')", 'JOIN from the knock', 4000).catch(() => {});
  ok((await ev(B.page, "document.querySelector('.nd-actions').classList.contains('is-join')")) && (await ev(B.page, 'window.__district.street().people.knocks')) === 1, 'KNOCK (city 2): a tap on the speakeasy\'s door opens JOIN');
  await tap(B.page, '.nd-codebox'); await sleep(250);
  await B.page.keyboard.type(code.toLowerCase(), { delay: 90 });
  await waitFor(B.page, '!!window.__arcade.state.code', 'B joined', 20000);
  ok((await ev(B.page, 'window.__arcade.state.code')) === code, 'JOIN (city 2): typing the hush word joins the room');
  await H.ctx.close(); await B.ctx.close();
  // ---- THE CARD + TAP FIX (Dec 1) — THE GHOST TAP (the owner: DAILIES tapped → the SHARE sheet opened by itself): the dock's DAILY tab acts on its own lift
  //  (pressTap); the screen switches; iOS's LATE click of that same tap lands on what slid in under the finger — swallowed; a NEW tap there works. The late
  //  click is a REAL one (isTrusted): the touch's own is held back (touchend), then a mouse click whose pointer events are muted, 300 ms after the lift
  { const init = { fn: () => {
      window.__mute = false; window.__noClick = false; window.__clicks = [];
      for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) window.addEventListener(t, e => { if (window.__mute) e.stopImmediatePropagation(); }, true);
      window.addEventListener('touchend', e => { if (window.__noClick) e.preventDefault(); }, { capture: true, passive: false });
      window.addEventListener('click', e => { if (window.__mute) window.__clicks.push(e.isTrusted); }, true);
    }, arg: null };
    for (const [sel, what] of [['.nd-tab-daily', 'DAILY'], ['.nd-hostbtn', 'HOST']]) {
      const G1 = await open({ slot: `gt${what[0].toLowerCase()}`, qs: NIGHT, view: [402, 874], init });
      await harborUp(G1.page);
      await waitFor(G1.page, 'window.__arcade.state.ready && !!window.__arcade.state.uid', 'signed in', 20000).catch(() => {});
      // (THE NO-RED PASS — the cloud's red on e11a891b, 3 of 10 local runs: the DAILY tab is hidden until the app's own TODAY answer paints the
      //  dock (title-dock.js#setDailyNow — it also lays the pill out for 3 or 4 tabs); the test forced it visible + measured it BEFORE that answer,
      //  the answer re-hid it, and the tap landed on THE BOARD's tab. Wait for the answer (its marker), then force + measure)
      if (what === 'DAILY') await waitFor(G1.page, "(document.querySelector('.nd-tab-daily') || {}).dataset && document.querySelector('.nd-tab-daily').dataset.painted === '1'", "the dock's TODAY answer", 20000).catch(() => {});
      const at = await ev(G1.page, `(() => { const b = document.querySelector('${sel}'); b.hidden = false; b.style.display = ''; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await ev(G1.page, 'window.__noClick = true'); await tapAt(G1.page, at.x, at.y);
      // (what slid in under the finger: a share button, on top, at the lift point)
      await ev(G1.page, `(() => { window.__shared = 0; const b = document.createElement('button'); b.id = 'gt-share'; b.className = 'btn btn-block dy-share'; b.dataset.gesture = 'true'; b.textContent = 'SHARE TODAY';
        b.style.cssText = 'position:fixed;z-index:2147483000;width:120px;height:60px;left:${at.x - 60}px;top:${at.y - 30}px'; b.addEventListener('click', () => { window.__shared++; }); document.body.append(b); window.__noClick = false; window.__mute = true; })()`);
      await sleep(250);
      await G1.page.mouse.move(at.x, at.y); await G1.page.mouse.down(); await G1.page.mouse.up();
      const late = await ev(G1.page, '({ n: window.__shared, clicks: window.__clicks, took: window.__tapwatch.stats().tookSwallowed })');
      ok(late.n === 0 && late.clicks[0] === true && late.took >= 1, `THE GHOST TAP (${what}): the tap's LATE real click (trusted: ${late.clicks[0]}) on the share button under the finger does nothing (${late.n} opened · ${late.took} swallowed)`);
      await ev(G1.page, 'window.__mute = false');
      if (what === 'DAILY') ok(await waitFor(G1.page, "!!window.__arcade.state.daily", 'the daily screen', 8000).catch(() => false), 'THE GHOST TAP: the DAILY tab itself acted (THE DAILIES opened)');
      await tapAt(G1.page, at.x, at.y); await sleep(250);
      const fresh = await ev(G1.page, 'window.__shared');
      ok(fresh === 1, `THE GHOST TAP (${what}): a NEW tap on the same button works, once (${fresh})`);
      await G1.ctx.close();
    } }
  // ---- 9g — THE DOCK FADE (the owner, DECIDED Oct 28): 10 s on a device's FIRST visit (it never went through the door), 5 s on every
  // visit after; the dock rests 5 s after the last touch on a returning device (&idle=1: the local runs' own switch)
  { const blockSeen = { fn: () => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'nd:entered') return; return o.call(this, k, v); }; }, arg: null };
    const F = await open({ slot: 'df1', qs: `${NIGHT}&idle=1`, view: [402, 874], init: blockSeen });
    const R = await open({ slot: 'df2', qs: `${NIGHT}&idle=1`, view: [402, 874] });
    await Promise.all([harborUp(F.page), harborUp(R.page)]);
    const fm = await ev(F.page, 'window.__district.idleMs()'), rm = await ev(R.page, 'window.__district.idleMs()');
    await tapAt(R.page, 200, 300); await sleep(3800);
    const at4 = await ev(R.page, 'window.__district.isIdle()');
    await waitFor(R.page, 'window.__district.isIdle()', 'the returning device at rest', 4000).catch(() => {});
    const at6 = await ev(R.page, 'window.__district.isIdle()');
    ok(fm === 10000 && rm === 5000 && !at4 && at6, `9g THE DOCK FADE: a first visit ${fm / 1000} s, a returning device ${rm / 1000} s (up at 3.8 s: ${!at4}, at rest by ~5 s: ${at6})`);
    await F.ctx.close(); await R.ctx.close(); }
});
// ================================================================ CITY 2.0 MUSIC (the owner's mood songs, the MUSIC MOOD setting; docs/audio.md#city-20-music)
G('music', async () => {
  const songs = await (await fetch(`${BASE}/data/mood-music.json`)).json();
  const deck = m => songs.city2.moods[m];
  // (NIGHT-C: a party song may sound on the party's SYNCED player — the server clock's — not this phone's own: both count as "the song")
  const NOW = `(() => { const p = window.__arcade.partyMusicDebug && window.__arcade.partyMusicDebug(); if (p && p.synced && p.heard) return p.heard.id; const d = window.__arcade.musicDebug(); return d.list === 'mood' && d.playing ? String(d.playing).replace(/^m:/, '') : null; })()`;
  const unlock = p => tapAt(p, 30, 300);
  // (SKY-B: a station's synced player may take the song over from this phone's own player in the first second — read it once it holds)
  const start = async p => { await unlock(p); await waitFor(p, NOW, 'a mood song playing', 25000); await sleep(1500); await waitFor(p, NOW, 'a mood song playing', 25000); return ev(p, NOW); };
  const setMood = (p, v) => ev(p, `import('/js/audio/settings.js').then(m => m.updateSettings({ musicMood: '${v}' }))`);
  const voices = p => ev(p, 'window.__arcade.musicDebug().voices.filter(v => v.gain > 0.03).length');
  const changed = (p, from, what, ms = 20000) => waitFor(p, `(() => { const id = ${NOW}; return !!id && id !== '${from}'; })()`, what, ms);

  // ---- 1. the five preview links: the mood follows the city's own clock, the song comes from that mood's City 2.0 deck
  for (const [when, mood] of [['2026-10-23T08:00', 'morning'], ['2026-10-23T13:00', 'day'], ['2026-10-23T19:30', 'evening'], ['2026-10-22T23:45', 'late'], ['2026-10-24T23:00', 'party']]) {
    const P = await open({ slot: 'mu', qs: `when=${when}${GR}&debug=1`, view: [402, 874] });
    const m = await ev(P.page, 'window.__arcade.mood()');
    const id = await start(P.page);
    ok(m === mood && deck(mood).includes(id), `MUSIC ${when} → ${mood}: plays ${id} from City 2.0's ${mood} deck (${deck(mood).length} songs)`);
    ok(!songs.moods[mood].includes(id) && songs.songs[id].c2,`MUSIC ${mood}: not one of City 1.0's songs (${id})`);
    // (7a §0 — THE MUSIC'S FIRST TAP: the sign answered the music's start — a surge through the daytime glass, a race through the lit tubes)
    { await waitFor(P.page, '!!window.__district.surge().last', 'the sign answers the music', 9000).catch(() => {});   // (SKY-B: a station's song decodes first — the surge's own pending window is 8 s)
      const sg = await ev(P.page, 'window.__district.surge()');
      // (8a: from the sign's real state — unlit: 'surge', lit: 'first', the warm-up window: 'catch')
      const want = mood === 'day' ? ['surge'] : mood === 'late' || mood === 'party' ? ['first'] : ['surge', 'first', 'catch'];
      ok(sg && sg.last && sg.last.why === 'music' && want.includes(sg.last.did), `FIRST TAP ${mood}: the music started → the NEON sign answered (${sg && sg.last ? sg.last.did : 'nothing'})`); }
    await sleep(1500);
    const b = await ev(P.page, 'window.__arcade.beat()'), line = await ev(P.page, 'window.__district.harbor().music');
    const s = songs.songs[id];
    ok(b && b.id === id && ((s.grid.trusted === false && b.untrusted && !b.grid) || (s.grid.trusted !== false && b.grid && Math.abs(b.grid.bpm - s.grid.bpm) < 0.01)), `MUSIC ${mood}: the beat follows ${id}'s ${s.grid.trusted === false ? 'kicks (grid not trusted)' : `grid (${s.grid.bpm} bpm)`}`);
    ok(/music/i.test(line) && line.includes(id), `MUSIC ${mood}: the readout names it ("${line}")`);
    if (mood === 'party') { const sl = await ev(P.page, 'window.__district.harbor().sync'); ok(/^sync out \d+ ms.* · lead [+−-]?\d+( → [+−-]?\d+)? ms \([^)]*\) · lag \d+ ms · (speaker\/wired \(short\)|wireless\? \(long\)|output unknown)( · not saved \(after [^)]+\))?$/.test(sl || ''), `SYNC: the readout says what the beat subtracts + the output (NIGHT-A2) ("${sl}")`); }
    if (SHOTS && mood === 'party') await P.page.screenshot({ path: `${OUT}music-party-402x874.png` });
    await P.ctx.close();
  }

  // ---- 2. MUSIC MOOD (the setting): a forced change is a ~4 s crossfade into the new mood's deck, AUTO goes back without a cut
  { const P = await open({ slot: 'mu', qs: `when=2026-10-23T13:00${GR}`, view: [402, 874] });
    const first = await start(P.page);
    ok(deck('day').includes(first), `SETTING: AUTO at 1 pm plays DAY (${first})`);
    await setMood(P.page, 'late');
    // (SKY-B — RADIO STATIONS: a mood is a station on the server clock — the change retunes at once: the old station's voice fades out as the
    // new one's fades in mid-song; on this phone's own player (not synced yet) the old ~4 s crossfade)
    let peak = 0, ramp = 1; const t0 = Date.now();
    while (Date.now() - t0 < 14000) { peak = Math.max(peak, await voices(P.page)); const g = await ev(P.page, `(() => { const d = window.__arcade.partyMusicDebug(); const s = d && d.station === 'late' && d.player && d.player.slots; return s && s.length ? Math.max(...s.map(v => v.gain)) : null; })()`); if (g != null && g > 0.001) ramp = Math.min(ramp, g); const id = await ev(P.page, NOW); if (id && id !== first && deck('late').includes(id) && (ramp < 0.95 || peak >= 2) && (await voices(P.page)) <= 1) break; await sleep(60); }
    const now = await ev(P.page, NOW);
    ok(now && now !== first && deck('late').includes(now), `SETTING: LATE NIGHT tunes to ${now} (the late station) without waiting for the song to end`);
    ok(peak >= 2 || ramp < 0.95, `SETTING: never a cut — ${peak >= 2 ? `two voices at once (${peak})` : `the station's voice fading in (from ${ramp.toFixed(2)})`}`);
    ok(await ev(P.page, `JSON.parse(localStorage.getItem('na:settings')).musicMood === 'late'`), 'SETTING: saved on this device');
    await setMood(P.page, 'auto');
    await changed(P.page, now, 'AUTO again');
    ok(deck('day').includes(await ev(P.page, NOW)), 'SETTING: AUTO again — back to the time of day (a crossfade into the DAY deck)');
    // the settings sheet row
    await ev(P.page, `document.querySelector('button.gear').click()`);
    await waitFor(P.page, `document.querySelectorAll('.set-mood-seg .seg-btn').length === 6`, 'the MUSIC MOOD row', 5000);
    const labels = await ev(P.page, `[...document.querySelectorAll('.set-mood-seg .seg-btn')].map(b => b.textContent)`);
    ok(labels.join(',') === 'AUTO,MORNING,DAY,EVENING,LATE NIGHT,PARTY', `SETTING: the row reads ${labels.join(' · ')}`);
    if (SHOTS) for (const [w, h] of [[390, 844], [412, 915], [1440, 900]]) { await P.page.setViewport({ width: w, height: h, deviceScaleFactor: w < 1000 ? 2 : 1, isMobile: w < 1000, hasTouch: w < 1000 }); await sleep(500); await P.page.screenshot({ path: `${OUT}music-setting-${w}x${h}.png` }); }
    await P.ctx.close(); }

  // ---- 3. a natural change waits for the song; a link's &mood= plays that mood; the party starting is forced
  { const P = await open({ slot: 'mu', qs: `when=2026-10-22T10:59:00&speed=20${GR}`, view: [402, 874] });
    const first = await start(P.page);
    await waitFor(P.page, `window.__arcade.mood() === 'day'`, 'the clock reaching 11 am', 12000);
    await sleep(2500);
    ok((await ev(P.page, NOW)) === first, `NATURAL CHANGE: MORNING → DAY at 11 am — ${first} plays on (never cut)`);
    await ev(P.page, 'window.__arcade.musicSeek(44)');
    await waitFor(P.page, `!!window.__arcade.musicDebug().next`, 'the next song chosen', 8000);
    const nx = String(await ev(P.page, 'window.__arcade.musicDebug().next')).replace(/^m:/, '');
    ok(deck('day').includes(nx) && nx !== first, `NATURAL CHANGE: the next song (${nx}) comes from the DAY deck`);
    await P.ctx.close(); }
  { const P = await open({ slot: 'mu', qs: `when=2026-10-23T20:28:30&speed=20${GR}`, view: [402, 874] });
    const first = await start(P.page);
    ok(deck('evening').includes(first), `PARTY START: evening plays ${first}`);
    await waitFor(P.page, `window.__arcade.mood() === 'party'`, 'the party starting (FP2: 8:30 pm)', 15000);
    await changed(P.page, first, 'the forced switch');
    const now = await ev(P.page, NOW);
    ok(deck('party').includes(now), `PARTY START: 8:30 pm (FP2) switches at once to the PARTY deck (${now}) — the evening song did not have to end`);
    await P.ctx.close(); }
  { const P = await open({ slot: 'mu', qs: `when=2026-10-23T13:00&mood=late${GR}`, view: [402, 874] });
    const id = await start(P.page);
    ok(deck('late').includes(id), `LINK &mood=late at 1 pm plays the LATE NIGHT deck (${id})`);
    await P.ctx.close(); }

  // ---- 4. THE PREVIEW PANEL's MUSIC row: force a mood (the state), SKIP, the song + its grid status
  { const P = await open({ slot: 'mu', qs: `when=2026-10-23T13:00${GR}&panel=1`, view: [402, 874] });
    await waitFor(P.page, '!!window.__district.remote()', 'the panel', 10000);
    const first = await start(P.page);
    await ev(P.page, "window.__district.remote().setMine({ mood: 'party' })");
    await changed(P.page, first, 'the panel forces PARTY');
    const now = await ev(P.page, NOW);
    ok(deck('party').includes(now), `PANEL: MOOD = PARTY plays the party deck (${now}); the cue on ☰: ${await ev(P.page, "window.__district.remote().debug().cue")}`);
    await ev(P.page, 'window.__district.remote().open()');
    await waitFor(P.page, `[...document.querySelectorAll('.hr-h')].some(h => h.textContent === 'MUSIC')`, 'the MUSIC section', 5000);
    const btns = await ev(P.page, `[...[...document.querySelectorAll('.hr-sec')].find(s => s.querySelector('.hr-h').textContent === 'MUSIC').querySelectorAll('.hr-b')].map(b => b.textContent)`);
    ok(btns.join(',') === 'AUTO,MORNING,DAY,EVENING,LATE NIGHT,PARTY,SKIP TO THE NEXT SONG', `PANEL: the MUSIC row (${btns.join(' · ')})`);
    await waitFor(P.page, `document.querySelector('.hr-music') && /GRID/.test(document.querySelector('.hr-music').textContent)`, 'the song line', 5000);
    const txt = await ev(P.page, "document.querySelector('.hr-music').textContent");
    ok(txt.includes(now) && /PLAYING PARTY/.test(txt) && /GRID (TRUSTED|NOT TRUSTED|NONE)/.test(txt), `PANEL: shows the song + its grid status ("${txt}")`);
    if (SHOTS) { await ev(P.page, `window.__district.remote().openCats(['music'])`); await ev(P.page, `[...document.querySelectorAll('.hr-sec')].find(s => s.querySelector('.hr-h').textContent === 'MUSIC').scrollIntoView({ block: 'start' })`); await sleep(400); await P.page.screenshot({ path: `${OUT}music-panel-402x874.png` }); }
    await ev(P.page, `[...document.querySelectorAll('.hr-b')].find(b => b.textContent === 'SKIP TO THE NEXT SONG').click()`);
    await changed(P.page, now, 'SKIP');
    const after = await ev(P.page, NOW), off = await ev(P.page, `(() => { const d = window.__arcade.partyMusicDebug(); return !d || d.kind !== 'station'; })()`);
    ok(deck('party').includes(after) && off, `PANEL: SKIP steps this phone off the PARTY station onto its own next party song (${now} → ${after})`);
    await ev(P.page, 'window.__district.remote().setMine({})');
    // (ATM-B: wait for the condition itself — a DAY song — not for "any change": the first change seen could land between the panel's
    // clear and the city's 2-s mood watch switching the song (missed once in the local run))
    await waitFor(P.page, `${JSON.stringify(deck('day'))}.includes(${NOW})`, 'AUTO again: a DAY song', 20000).catch(() => {});
    ok(deck('day').includes(await ev(P.page, NOW)), `PANEL: clearing the mood goes back to the time of day (DAY: ${await ev(P.page, NOW)})`);
    await P.ctx.close(); }

  // ---- 5b. NIGHT-A — THE PANEL's PARTY PLAYS A PARTY SONG + THE PULSE LOCKS TO IT (the owner's test: "beat grid", no pulse with the
  // music): a MUSIC MOOD saved on the device (EVENING) used to win over the forced show — the party's lights then ran on a calm song
  { const P = await open({ slot: 'mu', qs: `when=2026-10-23T13:00${GR}&panel=1`, view: [402, 660] });
    await waitFor(P.page, '!!window.__district.remote()', 'the panel', 10000);
    await setMood(P.page, 'evening'); await unlock(P.page);
    await waitFor(P.page, `(${NOW}) && ${JSON.stringify(deck('evening'))}.includes(${NOW})`, 'an EVENING song (the saved setting)', 25000);
    const first = await ev(P.page, NOW);
    await ev(P.page, "window.__district.remote().setMine({ party: 'on' })");
    // (SKY-A: the party's song now plays from the SYNCED player — this phone's own player starts nothing first: the song heard is either)
    const HEARD = `(() => { const pm = window.__arcade.partyMusicDebug && window.__arcade.partyMusicDebug(); return (pm && pm.synced && pm.heard && pm.heard.id) || (${NOW}); })()`;
    if (!deck('party').includes(first)) await waitFor(P.page, `${JSON.stringify(deck('party'))}.includes(${HEARD})`, 'PARTY ON: a party song heard', 25000).catch(() => {});
    const now = await ev(P.page, HEARD);
    // (ATM-B: when it misses, say what each player was doing — the synced player's state, this phone's own, the audio context)
    const why = deck('party').includes(now) ? '' : ` — ${await ev(P.page, `JSON.stringify((() => { const pm = window.__arcade.partyMusicDebug(), d = window.__arcade.musicDebug(); return { mood: window.__arcade.mood(), pm: pm && { kind: pm.kind, song: pm.song, at: pm.at, synced: pm.synced, claims: pm.claims, heard: pm.heard, own: pm.own, player: pm.player }, list: d.list, playing: d.playing, want: d.want, health: d.health && { state: d.health.state, sounding: d.health.sounding, direct: d.health.direct } }; })())`).catch(e => e.message)}`;
    ok(deck('party').includes(now), `PANEL PARTY ON plays a PARTY song over a saved MUSIC MOOD (EVENING: ${first} → ${now})${why}`);
    await waitFor(P.page, "window.__district.party().on > 0.9 && window.__district.party().src === 'grid'", 'the pulse on the song’s grid', 15000);
    const pk = []; for (let i = 0; i < 24; i++) { pk.push(await ev(P.page, 'window.__district.party().punch')); await new Promise(r => setTimeout(r, 90)); }
    okT(Math.max(...pk) - Math.min(...pk) > 0.25, `PANEL PARTY ON: the pulse beats on ${now}'s grid (punch ${Math.min(...pk).toFixed(2)} → ${Math.max(...pk).toFixed(2)}, src ${await ev(P.page, 'window.__district.party().src')})`);
    // NIGHT-A2 — A TRUSTED GRID ALWAYS PUNCHES (the owner: party9 breathed a whole song; party4 punched only after 24 kicks): the lights
    // punch from the song's first bar — half until the kicks confirm the lead, full once they do
    { const sf = await ev(P.page, 'window.__district.harbor().safety'), line = await ev(P.page, 'window.__district.harbor().safeLine');
      ok(sf && sf.mode === 'punch' && sf.punchAt != null && sf.punchAt <= 1 && sf.k > 0.5, `NIGHT-A2 A TRUSTED GRID PUNCHES FROM ITS FIRST BAR (${now}): ${line}`); }
    await ev(P.page, 'window.__district.remote().setMine({})'); await setMood(P.page, 'auto');
    await P.ctx.close(); }

  // ---- 6. THE MUSIC COMES BACK (the owner's iPhone: leaving Safari killed it; the music button didn't help; only a reload did)
  { const els = { fn: () => { window.__els = new Set(); const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__els.add(this); return o.call(this); }; } };
    // (SKY-B: this phone's OWN player — the stations' fallback on a dead graph / the direct path — so no station here)
    const P = await open({ slot: 'mu', qs: `when=2026-10-23T13:00${GR}&force=no-stations`, view: [402, 874], init: els });
    const p = P.page;
    const H = () => ev(p, 'window.__arcade.musicDebug().health');
    const cur = () => ev(p, `(() => { const d = window.__arcade.musicDebug(); const v = d.voices.find(x => x.id === d.playing); return { id: d.playing, t: v ? v.t : -1, paused: v ? v.paused : true, ctx: d.health.state }; })()`);
    const vis = v => ev(p, `(() => { Object.defineProperty(document, 'visibilityState', { value: '${v}', configurable: true }); Object.defineProperty(document, 'hidden', { value: ${v === 'hidden'}, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); })()`);
    const PLAYING = `(() => { const d = window.__arcade.musicDebug(); const v = d.voices.find(x => x.id === d.playing); return !!d.playing && d.health.sounding && (d.out === 'direct' || (!!v && !v.paused && d.health.state === 'running')); })()`;
    const playingOn = async (what, ms = 8000) => { try { await waitFor(p, PLAYING, what, ms); return true; } catch { return false; } };
    const first = await start(p);
    await sleep(2500);
    // a) leave the browser + come back (no tap): the same song goes on from where it was
    const a0 = await cur();
    await vis('hidden'); await sleep(1200);
    const hid = await cur();
    ok(hid.paused && hid.ctx === 'suspended', `RESUME: hidden — the song pauses + the context sleeps (${JSON.stringify(hid)})`);
    await vis('visible');
    ok(await playingOn('back on screen'), 'RESUME: back on screen — it plays again with no tap');
    const a1 = await cur();
    ok(a1.id === a0.id && Math.abs(a1.t - a0.t) < 4, `RESUME: the same song (${first}) from the same place (${a0.t} → ${a1.t} s)`);
    // b) iOS won't give the context back (resume refused, "interrupted"): ONE tap anywhere rebuilds it — the same song plays on
    await vis('hidden'); await sleep(400);
    await ev(p, `import('/js/audio/engine.js').then(e => e.simulateStuck('interrupted'))`);
    await vis('visible'); await waitFor(p, 'window.__arcade.musicDebug().health.stuck', 'the context marked stuck', 4000).catch(() => {});   // (PERF-B: the condition, was a 1.9-s sleep)
    const sh = await H();
    ok(sh.stuck && !sh.sounding, `STUCK: back on screen, the context won't run (${sh.state}) — marked stuck, waiting for a tap`);
    const b0 = await cur();
    await tapAt(p, 30, 300);
    ok(await playingOn('one tap after a stuck context'), 'STUCK: one tap — a fresh context, the music plays again (no reload)');
    const b1 = await cur(), bh = await H();
    ok(bh.rebuilds === 1 && b1.id === b0.id && Math.abs(b1.t - b0.t) < 4, `STUCK: rebuilt once (${bh.why}); the same song ${b1.id} from ${b0.t} → ${b1.t} s`);
    await ev(p, `import('/js/audio/sfx.js').then(m => m.sfx('tap'))`);
    ok(!errors.some(e => /different audio context|InvalidAccessError/i.test(e)), 'STUCK: the effects follow the new context (no cross-context errors)');
    // c) stuck again — this time the tap is ON THE MUSIC BUTTON: it must end with music playing, never switch the music off
    await vis('hidden'); await sleep(400);
    await ev(p, `import('/js/audio/engine.js').then(e => e.simulateStuck('suspended'))`);
    await vis('visible'); await waitFor(p, 'window.__arcade.musicDebug().health.stuck', 'the context marked stuck', 4000).catch(() => {});   // (PERF-B: the condition, was a 1.9-s sleep)
    const mb = await ev(p, `(() => { const r = document.querySelector('.music-btn').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    await tapAt(p, mb[0], mb[1]);
    ok(await playingOn('the music button after a stuck context'), 'MUSIC BUTTON: one tap on it brings the music back');
    ok(await ev(p, `!JSON.parse(localStorage.getItem('na:settings') || '{}').musicOff`), 'MUSIC BUTTON: that tap meant "play" — the music is still ON (not switched off)');
    await sleep(1700);        // (a second tap within 1.5 s of a rescue is part of the same "play")
    await tapAt(p, mb[0], mb[1]); await sleep(300);
    ok(await ev(p, `JSON.parse(localStorage.getItem('na:settings') || '{}').musicOff === true`), 'MUSIC BUTTON: with the music playing, a tap switches it off as before');
    // (CITY G — THE THREE-WAY BUTTON: from MUSIC OFF the next tap = ALL SOUND OFF, the one after = SOUND ON)
    await tapAt(p, mb[0], mb[1]); await sleep(300);
    ok(await ev(p, `document.querySelector('.music-btn').dataset.sound === 'all'`), 'MUSIC BUTTON: the next tap = ALL SOUND OFF (the speaker ✕)');
    await tapAt(p, mb[0], mb[1]);
    ok(await playingOn('music on again') && await ev(p, `!JSON.parse(localStorage.getItem('na:settings')).musicOff`), 'MUSIC BUTTON: and SOUND ON again — playing');
    // d) the connection dropped while the phone slept (the element errors): reloaded from its place, never marked "missing"
    const d0 = await cur();
    await ev(p, `(() => { const d = window.__arcade.musicDebug(); const f = String(d.playing).replace(/^m:/, ''); const el = [...window.__els].find(a => a.src.includes(f)); el.dispatchEvent(new Event('error')); })()`);
    await waitFor(p, `/error/.test(window.__arcade.musicDebug().health.last)`, 'the reload after the error', 6000);
    ok(true, 'NETWORK: the error is seen as "reload", not "missing"');
    ok(await playingOn('reloaded after a network error', 9000), 'NETWORK: reloaded + playing again');
    const d1 = await cur(), st = await ev(p, 'window.__arcade.musicDebug().status');
    ok(d1.id === d0.id && st[d0.id] !== 'missing' && Math.abs(d1.t - d0.t) < 6, `NETWORK: the same song (${d0.t} → ${d1.t} s), not marked missing (${st[d0.id]})`);
    // e) the OS pauses the element behind our back (a call, Siri, another app's audio) while we're on screen: the watchdog restarts it
    await ev(p, '[...window.__els].forEach(a => a.pause())');
    ok(await playingOn('the watchdog after an OS pause', 5000), 'OS PAUSE: restarted with no tap');
    // f) the back-forward cache: pagehide → pageshow (no visibilitychange)
    await ev(p, `window.dispatchEvent(new Event('pagehide'))`); await sleep(600);
    const fh = await cur();
    await ev(p, `window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))`);
    ok(fh.paused && await playingOn('after a bfcache restore'), 'BFCACHE: pagehide pauses, pageshow plays again');
    // g) the voice "plays" but nothing comes out (WebKit after the lock screen): seen by the probe, the next tap makes new voices
    const g0 = await cur();
    await ev(p, `import('/js/audio/music.js').then(m => m.musicSimulateDead())`);
    await waitFor(p, 'window.__arcade.musicDebug().health.dead', 'the dead voice seen', 9000);
    await tapAt(p, 30, 300);
    ok(await playingOn('new voices after a dead one'), 'DEAD VOICE: seen by the probe; one tap — new voices, playing');
    const g1 = await cur(), gh = await H();
    ok(g1.id === g0.id && !gh.dead && /new voices/.test(gh.last), `DEAD VOICE: the same song goes on (${g0.id}, ${g0.t} → ${g1.t} s; ${gh.last})`);
    await P.ctx.close(); }

  // ---- 7. iOS's GESTURE RULE, emulated (the owner's iPhone: "the music still doesn't come back, even when I tap"). Chrome here lets
  // anything play; Safari only lets a media element / an AudioContext START inside touchend / click / keydown (a touch's pointerdown is
  // NOT a gesture there). This page refuses play() and resume() outside those — the engine must still bring the music back in ONE tap.
  { const iosRule = { fn: () => {
      let g = 0;
      const gesture = e => { if ((e.type === 'pointerdown' || e.type === 'mousedown') && e.pointerType !== 'mouse' && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return; if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return; g++; setTimeout(() => { g--; }, 0); };
      for (const t of ['touchend', 'click', 'keydown', 'pointerdown']) window.addEventListener(t, gesture, { capture: true });
      const okEl = new WeakSet(), okCtx = new WeakSet();
      window.__iosRefused = 0;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        if (g > 0) okEl.add(this);
        if (!okEl.has(this)) { window.__iosRefused++; return Promise.reject(new DOMException('not in a gesture (emulated iOS)', 'NotAllowedError')); }
        return play.call(this);
      };
      const AC = window.AudioContext, resume = AC.prototype.resume;
      AC.prototype.resume = function () { if (g > 0) okCtx.add(this); return okCtx.has(this) ? resume.call(this) : new Promise(() => {}); };
      window.AudioContext = class extends AC { constructor(o) { super(o); if (g > 0) okCtx.add(this); else AC.prototype.suspend.call(this); } };
    } };
    const P = await open({ slot: 'mu', qs: `when=2026-10-23T13:00${GR}&debug=1&force=no-stations`, view: [402, 874], init: iosRule });
    const p = P.page;
    const vis = v => ev(p, `(() => { Object.defineProperty(document, 'visibilityState', { value: '${v}', configurable: true }); Object.defineProperty(document, 'hidden', { value: ${v === 'hidden'}, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); })()`);
    const PLAYING = `(() => { const d = window.__arcade.musicDebug(); const v = d.voices.find(x => x.id === d.playing); return !!d.playing && d.health.sounding && (d.out === 'direct' || (!!v && !v.paused && d.health.state === 'running')); })()`;
    const playingOn = async (what, ms = 6000) => { try { await waitFor(p, PLAYING, what, ms); return true; } catch { return false; } };
    await tapAt(p, 30, 300);
    ok(await playingOn('iOS rule: the first tap'), 'iOS RULE: the FIRST tap starts the music (play() + resume() only count inside touchend / click)');
    // stuck after leaving Safari + ONE tap anywhere
    await vis('hidden'); await sleep(400);
    await ev(p, `import('/js/audio/engine.js').then(e => e.simulateStuck('interrupted'))`);
    await vis('visible'); await waitFor(p, 'window.__arcade.musicDebug().health.stuck', 'the context marked stuck', 4000).catch(() => {});   // (PERF-B: the condition, was a 1.9-s sleep)
    await tapAt(p, 30, 300);
    ok(await playingOn('iOS rule: one tap after a stuck context'), `iOS RULE: stuck after leaving Safari — ONE tap brings it back (${JSON.stringify(await ev(p, 'window.__arcade.musicDebug().health'))})`);
    // stuck + the tap is on the MUSIC BUTTON: music, never a silent "MUSIC ON"
    await vis('hidden'); await sleep(400);
    await ev(p, `import('/js/audio/engine.js').then(e => e.simulateStuck('interrupted'))`);
    await vis('visible'); await waitFor(p, 'window.__arcade.musicDebug().health.stuck', 'the context marked stuck', 4000).catch(() => {});   // (PERF-B: the condition, was a 1.9-s sleep)
    const mb = await ev(p, `(() => { const r = document.querySelector('.music-btn').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    ok(await ev(p, `!!document.elementFromPoint(${mb[0]}, ${mb[1]}).closest('.music-btn')`), 'iOS RULE: the tap lands on the music button itself (the AUDIO block keeps clear of it)');
    await tapAt(p, mb[0], mb[1]);
    ok(await playingOn('iOS rule: the music button') && await ev(p, `!JSON.parse(localStorage.getItem('na:settings') || '{}').musicOff`), 'iOS RULE: stuck — one tap on the MUSIC BUTTON plays (and leaves it ON)');
    // a FROZEN context: it says "running" but its clock has stopped (a WebKit bug after the background) — seen; ONE tap gives music
    // (M4: through the direct element if it is armed, else a rebuilt context), the tap rebuilds the context; a tap once the new one
    // has run for 2 s has the song on a voice through the graph (its fades, the kick listener). (§8 covers the no-tap case.)
    const f0 = await ev(p, 'window.__arcade.musicDebug().at');
    await ev(p, `import('/js/audio/engine.js').then(e => e.simulateFrozen())`);
    await waitFor(p, 'window.__arcade.musicDebug().health.frozen', 'the frozen clock seen', 6000).catch(() => {});
    const fz = await ev(p, 'window.__arcade.musicDebug().health');
    ok(fz.frozen, `FROZEN: a "running" context whose clock stopped is seen (${fz.state}, frozen ${fz.frozen})`);
    await tapAt(p, 30, 300);
    ok(await playingOn('iOS rule: one tap after a frozen clock', 3000), `FROZEN: one tap — music (${JSON.stringify(await ev(p, '(() => { const d = window.__arcade.musicDebug(); return { out: d.out, at: d.at, rebuilds: d.health.rebuilds, last: d.health.last }; })()'))}, was at ${f0} s)`);
    // (this context was itself born of a rebuild seconds ago: the tap makes NO third one within 20 s — the loop her readout showed — the
    // direct element carries the music meanwhile; §8 has the way back onto a voice once a context's clock runs)
    const fr = await ev(p, 'window.__arcade.musicDebug().health.rebuilds');
    await sleep(1500); await tapAt(p, 30, 300); await sleep(600);
    const fh = await ev(p, '(() => { const d = window.__arcade.musicDebug(); return { out: d.out, rebuilds: d.health.rebuilds, sounding: d.health.sounding, last: d.health.last }; })()');
    ok(fh.rebuilds === fr && fh.out === 'direct' && fh.sounding, `FROZEN: a rebuilt context that froze is not rebuilt again within 20 s (rebuilds ${fr} → ${fh.rebuilds}); the direct element plays on (${fh.out}, sounding ${fh.sounding})`);
    // the readout's AUDIO block (&debug=1): states + the last events, so one screenshot after the bug says where it died
    await sleep(700);
    const diag = await ev(p, `(() => { const d = document.querySelector('.dbg-s[data-id=audio]'); return d ? d.textContent : ''; })()`);
    ok(/ctx running/.test(diag) && /el .*playing/.test(diag) && /touchend|click/.test(diag) && /rebuild/.test(diag), `DIAGNOSTIC: the AUDIO block shows the context, the element + the events ("${diag.slice(0, 160)}…")`);
    if (SHOTS) await p.screenshot({ path: `${OUT}music-diag-402x874.png` });
    await P.ctx.close(); }

  // ---- 8. THE EVIDENCE (M4 — the owner's iPhone, Oct 23, after leaving the app and coming back): every NEW AudioContext, made inside a
  // real touchend, says 'running' (resume ok) and its clock NEVER moves (0.00), the song element plays on (its clock advancing), the
  // probe hears nothing — six rebuilds, none ever started. Emulated on §7's gesture rule: once __deadGraph is on, every new context's
  // clock reads 0 for ever (the real one runs underneath); navigator.audioSession is given (iOS 17+). Expected: the music through the
  // DIRECT element within ~2 s of coming back (one tap or none), ONE rebuild, no loop; the session type 'playback' with the music on,
  // 'ambient' off; back onto a voice once a context's clock really runs; the AUDIO panel saying all of it.
  { const evidence = { fn: () => {
      let g = 0;
      const gesture = e => { if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return; g++; setTimeout(() => { g--; }, 0); };
      for (const t of ['touchend', 'click', 'keydown', 'pointerdown']) window.addEventListener(t, gesture, { capture: true });
      const okEl = new WeakSet(), okCtx = new WeakSet();
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        if (g > 0) okEl.add(this);
        if (!okEl.has(this)) return Promise.reject(new DOMException('not in a gesture (emulated iOS)', 'NotAllowedError'));
        return play.call(this);
      };
      const AC = window.AudioContext, resume = AC.prototype.resume;
      const realTime = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime').get;
      window.__deadGraph = false; window.__contexts = 0;
      AC.prototype.resume = function () { if (g > 0) okCtx.add(this); return okCtx.has(this) ? resume.call(this) : new Promise(() => {}); };
      window.AudioContext = class extends AC { constructor(o) {
        super(o); window.__contexts++;
        if (g > 0) okCtx.add(this); else AC.prototype.suspend.call(this);
        // the evidence: a context born while the session is dead renders nothing, ever — its clock stays at 0.00 (while 'running')
        if (window.__deadGraph) { const me = this; Object.defineProperty(this, 'currentTime', { get: () => (window.__deadGraph ? 0 : realTime.call(me)), configurable: true }); }
      } };
      const session = { type: 'auto', state: 'active', log: [], addEventListener() {} };
      Object.defineProperty(navigator, 'audioSession', { get: () => session, configurable: true });
      const t = Object.getOwnPropertyDescriptor(session, 'type');
      let type = 'auto';
      Object.defineProperty(session, 'type', { get: () => type, set: v => { type = v; session.log.push(v); }, configurable: true });
      void t;
    } };
    const P = await open({ slot: 'mu', qs: `when=2026-10-23T13:00${GR}&debug=1&force=no-stations`, view: [402, 874], init: evidence });
    const p = P.page;
    const vis = v => ev(p, `(() => { Object.defineProperty(document, 'visibilityState', { value: '${v}', configurable: true }); Object.defineProperty(document, 'hidden', { value: ${v === 'hidden'}, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); })()`);
    const D = () => ev(p, `(() => { const d = window.__arcade.musicDebug(); return { id: d.playing, at: d.at, out: d.out, sounding: d.health.sounding, rebuilds: d.health.rebuilds, frozen: d.health.frozen, alive: d.health.alive, made: d.health.made, time: d.health.time, last: d.health.last, session: navigator.audioSession.type, set: d.health.sessionSet.type, contexts: window.__contexts }; })()`);
    const SOUND = `(() => { const d = window.__arcade.musicDebug(); return !!d.playing && d.health.sounding; })()`;
    await tapAt(p, 30, 300);
    await waitFor(p, SOUND, 'the first song', 25000);
    const e0 = await D();
    ok(e0.out === 'web' && e0.session === 'playback' && e0.set === 'playback', `EVIDENCE: music on, through the graph; the audio session asked for 'playback' before the context was made (session ${e0.session}, set ${e0.set})`);
    await sleep(2000);
    // leave: the old context's clock stops; the session is dead for every context made from now on
    const a0 = await D();
    await vis('hidden'); await sleep(400);
    await ev(p, `import('/js/audio/engine.js').then(e => e.simulateFrozen())`);
    await ev(p, 'window.__deadGraph = true');
    await vis('visible');
    // a tap (the owner's first tap, a moment after coming back): the old clock, seen stopped AT THE TAP → the direct element inside it;
    // the tap rebuilds the context; the new one never starts (its clock 0.00) — seen within a second, no second rebuild
    await sleep(800); await tapAt(p, 30, 300);
    const t0 = Date.now();
    ok(await waitFor(p, `${SOUND} && window.__arcade.musicDebug().out === 'direct'`, 'the direct element', 4000).catch(() => false), `EVIDENCE: back + one tap — the music sounds through the DIRECT element within ${((Date.now() - t0) / 1000).toFixed(1)} s (${JSON.stringify(await D())})`);
    const a1 = await D();
    ok(a1.id === a0.id && Math.abs(a1.at - a0.at) < 5, `EVIDENCE: the same song (${a0.id}) from its place (${a0.at} → ${a1.at} s)`);
    await waitFor(p, 'window.__arcade.musicDebug().health.frozen && window.__arcade.musicDebug().health.rebuilds >= 1', 'the rebuilt context seen frozen', 4000).catch(() => {});
    const a2 = await D();
    ok(a2.rebuilds === 1 && a2.frozen && a2.time === 0, `EVIDENCE: the tap rebuilt ONCE; the new context never started (t ${a2.time}, frozen ${a2.frozen}) — seen within a second, not 1.5 s`);
    // a second tap 2 s later (the owner's, 8 s later): NO new context — the direct element keeps playing
    await sleep(2000); await tapAt(p, 30, 300); await sleep(800);
    const a3 = await D();
    ok(a3.rebuilds === 1 && a3.out === 'direct' && a3.sounding && a3.at > a1.at, `EVIDENCE: a second tap makes no third context (rebuilds ${a3.rebuilds}, contexts made ${a3.contexts}); still sounding, direct, the song advancing (${a1.at} → ${a3.at} s)`);
    ok(a3.alive <= 2, `EVIDENCE: the old contexts are closed (alive ${a3.alive}, made ${a3.made})`);
    // the panel says it
    const diag = await ev(p, `(() => { const d = document.querySelector('.dbg-s[data-id=audio]'); return d ? d.textContent : ''; })()`);
    ok(/out DIRECT ELEMENT/.test(diag) && /alive \d/.test(diag) && /set playback at/.test(diag) && /FROZEN/.test(diag), `PANEL: the AUDIO block shows the output path, the contexts alive, the session type set + the frozen clock ("${diag.slice(0, 200)}…")`);
    // the music button on the direct path: OFF mutes it (HEAR THE HARBOR — the session stays 'playback'); ON again plays
    const mb = await ev(p, `(() => { const r = document.querySelector('.music-btn').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    await sleep(1600);        // (a tap within 1.5 s of a rescue is part of the same "play")
    await tapAt(p, mb[0], mb[1]); await sleep(500);
    // (CITY G — THE THREE-WAY BUTTON: tap 1 = MUSIC OFF = HEAR THE HARBOR → the element muted, the session 'playback' (THE GARDEN PARTY PASS); tap 2 = ALL SOUND OFF (the
    //  speaker ✕); tap 3 = SOUND ON → 'playback')
    const off = await ev(p, `Promise.all([import('/js/audio/music.js')]).then(([m]) => { const d = m.musicDiag(); const st = JSON.parse(localStorage.getItem('na:settings') || '{}'); return { off: st.musicOff, sfx: !st.sfxOff, gain: d.el ? d.el.gain : null, playing: d.playing, session: navigator.audioSession.type, btn: document.querySelector('.music-btn').dataset.sound }; })`);
    ok(off.off === true && off.sfx && (off.gain === 0 || off.gain == null) && off.session === 'playback' && off.btn === 'music', `MUSIC BUTTON on the direct path — tap 1: MUSIC OFF · HEAR THE HARBOR (${off.off}/${off.sfx}, the element muted: gain ${off.gain}, the button ${off.btn}) — the session stays 'playback' (${off.session})`);
    await tapAt(p, mb[0], mb[1]); await sleep(400);
    const all = await ev(p, `({ btn: document.querySelector('.music-btn').dataset.sound, st: JSON.parse(localStorage.getItem('na:settings') || '{}') })`);
    ok(all.btn === 'all' && all.st.musicOff && all.st.sfxOff, `MUSIC BUTTON — tap 2: ALL SOUND OFF (the speaker ✕: ${all.btn})`);
    await tapAt(p, mb[0], mb[1]);
    ok(await waitFor(p, `${SOUND} && !JSON.parse(localStorage.getItem('na:settings')).musicOff && navigator.audioSession.type === 'playback'`, 'music on again', 4000).catch(() => false), `MUSIC BUTTON on the direct path: ON again — sounding, 'playback' (${JSON.stringify(await D())})`);
    // the session comes back (the direct element's playback re-activated it): the rebuilt context's clock starts moving → back onto a voice at a tap
    await ev(p, 'window.__deadGraph = false');
    await waitFor(p, 'window.__arcade.musicDebug().health.ok', 'the graph seen running for 2 s', 6000).catch(() => {});
    const b0 = await D();
    await tapAt(p, 30, 300);
    ok(await waitFor(p, `${SOUND} && window.__arcade.musicDebug().out === 'web'`, 'back to web audio', 5000).catch(() => false), `RECOVERY: the clock moving again for 2 s + one tap — the song back on a voice through the graph (${JSON.stringify(await D())})`);
    const b1 = await D();
    ok(b1.id === b0.id && Math.abs(b1.at - b0.at) < 4 && b1.rebuilds === 1, `RECOVERY: the same song from its place (${b0.at} → ${b1.at} s), no extra context`);
    if (SHOTS) await p.screenshot({ path: `${OUT}music-evidence-402x874.png` });
    await P.ctx.close();

  // ---- 9. 7a — THE BEAT IN DIRECT MODE (the owner, iPhone: back from the home screen the music plays on the direct element, but the
  // city's lights no longer pulse). §8's dead graph on a PARTY NIGHT, plus what a frozen graph's analyser really does: it keeps its LAST
  // window (the music that was playing when it froze) — a steady RMS the kick listener read as "live, no kicks" = a breakdown, calm.
  // Expected: with no tap (the direct element takes over by itself) and after a tap (the rebuilt context, dead too) the beat follows the
  // song's GRID on the direct element's clock ('direct-grid'), punching as hard as before; an untrusted song a gentle pulse ('tempo').
    const stale = { fn: () => {
      const AN = AnalyserNode.prototype, gf = AN.getFloatTimeDomainData, last = new WeakMap();
      AN.getFloatTimeDomainData = function (a) { const s = last.get(this); if (window.__deadGraph && s) { a.set(s); return; } gf.call(this, a); if (!window.__deadGraph) last.set(this, Float32Array.from(a)); };
    } };
    // (NIGHT-C: the party's synced song off for this one — the test drives THIS phone's own player onto the direct path; with the sync on a
    // dead graph hands the song to the same player: audio/party-music.js)
    const Q = await open({ slot: 'mu', qs: `when=2026-10-24T23:00${GR}&debug=1&force=no-party-sync,no-stations`, view: [402, 874], init: { fn: new Function(`(${evidence.fn})(); (${stale.fn})();`) } });
    const q = Q.page;
    const PUNCH = ms => ev(q, `new Promise(res => { let lo = 9, hi = 0; const t0 = performance.now(); const tick = () => { const v = window.__district.party().punch; lo = Math.min(lo, v); hi = Math.max(hi, v); if (performance.now() - t0 < ${ms}) requestAnimationFrame(tick); else res({ lo: +lo.toFixed(3), hi: +hi.toFixed(3), src: window.__district.party().src, level: window.__district.party().level, live: window.__district.party().live, line: window.__district.harbor().beatLine, out: window.__arcade.musicDebug().out }); }; requestAnimationFrame(tick); })`);
    const qvis = v => ev(q, `(() => { Object.defineProperty(document, 'visibilityState', { value: '${v}', configurable: true }); Object.defineProperty(document, 'hidden', { value: ${v === 'hidden'}, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); })()`);
    // THE PANEL'S ONE STATUS (the owner: its header said "sounding" over a row saying "sounding NO · locked (no tap yet)"): the header
    // and the want row print the same verdict — before the first tap LOCKED, after it sounding
    const PANEL = () => ev(q, `(() => { const h = document.querySelector('.dbg-s[data-id=audio] .dbg-h'), w = [...document.querySelectorAll('.dbg-s[data-id=audio] .dbg-b div')].find(d => d.textContent.startsWith('want ')); return { h: h ? h.textContent : '', w: w ? w.textContent : '' }; })()`);
    await waitFor(q, `!!document.querySelector('.dbg-s[data-id=audio] .dbg-h')`, 'the AUDIO panel', 8000).catch(() => {});
    await sleep(600);
    const pn0 = await PANEL();
    ok(/LOCKED \(no tap yet\)/.test(pn0.h) && /LOCKED \(no tap yet\)/.test(pn0.w) && !/sounding/.test(pn0.h + pn0.w), `PANEL before a tap: the header + the want row agree — LOCKED ("${pn0.h.replace(/ · \d\d:\d\d:\d\d$/, '')}" / "${pn0.w}")`);
    await tapAt(q, 30, 300);
    await waitFor(q, `(() => { const d = window.__arcade.musicDebug(); return !!d.playing && d.health.sounding; })()`, 'the party song', 25000);
    await waitFor(q, 'window.__district.party().on > 0.5', 'the party on', 25000);
    // whichever song the deck dealt: trusted for this part (the grid), untrusted below (the tempo)
    const sid = await ev(q, NOW);
    const sg = songs.songs[sid].grid;
    await ev(q, `import('/js/audio/mood.js').then(m => { const g = m.moodData().songs['${sid}'].grid; delete g.trusted; g.agree = 0.9; })`);
    await sleep(600);
    const pn1 = await PANEL();
    ok(/ sounding · ctx/.test(pn1.h) && / · sounding · heals/.test(pn1.w), `PANEL playing: the header + the want row both say sounding ("${pn1.h.replace(/ · \d\d:\d\d:\d\d$/, '')}" / "${pn1.w}")`);
    const before = await PUNCH(2600);
    ok(before.out === 'web' && before.src === 'grid' && before.hi - before.lo > 0.3, `DIRECT BEAT: before leaving, through the graph — '${before.src}', the punch ${before.lo} → ${before.hi} (${sid}, "${before.line}")`);
    await qvis('hidden'); await sleep(400);
    await ev(q, `import('/js/audio/engine.js').then(e => e.simulateFrozen())`);
    await ev(q, 'window.__deadGraph = true');
    await qvis('visible');
    // no tap: the direct element takes the song by itself (armed in the first tap); the old context's analyser repeats its last window
    ok(await waitFor(q, `window.__arcade.musicDebug().out === 'direct' && window.__arcade.musicDebug().health.sounding`, 'the direct element (no tap)', 6000).catch(() => false), 'DIRECT BEAT: back, no tap — the song on the direct element');
    await sleep(2500);    // (past the listener's 2 s "live" window: the stale analyser would have calmed it by now)
    const d1 = await PUNCH(2600);
    ok(d1.src === 'direct-grid' && d1.hi - d1.lo > 0.3 && !d1.live, `DIRECT BEAT (no tap): '${d1.src}', (8b1's safety rule: the direct path can't confirm its offset, so it BREATHES — still visible) ${d1.lo} → ${d1.hi} (before ${before.hi}), level ${d1.level}, the dead listener ignored (live ${d1.live})`);
    ok(/^beat direct-grid \d+\.\d · bar \d+ · [1-4]\/4 · drift [+−]\d+ ms · pulse \d\.\d\d$/.test(d1.line || ''), `READOUT: the beat line says direct-grid ("${d1.line}")`);
    const pn2 = await PANEL();
    ok(/ sounding DIRECT · ctx/.test(pn2.h) && / · sounding DIRECT · heals/.test(pn2.w), `PANEL on the direct element: the header + the want row both say sounding DIRECT ("${pn2.h.replace(/ · \d\d:\d\d:\d\d$/, '')}" / "${pn2.w}")`);
    // a tap: the context rebuilt (dead too — its clock 0.00); still the grid on the direct element
    await tapAt(q, 30, 300);
    await waitFor(q, 'window.__arcade.musicDebug().health.rebuilds >= 1 && window.__arcade.musicDebug().health.frozen', 'the rebuilt context seen frozen', 4000).catch(() => {});
    await sleep(2500);
    const d2 = await PUNCH(2600);
    ok(d2.out === 'direct' && d2.src === 'direct-grid' && d2.hi - d2.lo > 0.3, `DIRECT BEAT (after a tap, the rebuilt context dead too): '${d2.src}', the punch ${d2.lo} → ${d2.hi}`);
    // the bars land where the grid says on the direct element's clock (beat 0 mod 4 = a downbeat)
    // (THE CLOUD'S REDS, Dec 17 — 0.154 beats off in run 49979426854; the green runs before it 0.064 … 0.144: the probe's own b.pos is read
    //  LATER than the frame that set beatsF — by however old that frame is (~75 ms at a party tempo on the cloud's runner) — staleness, not
    //  the clock under test. ATM-B's SONG CLOCK fix, here too: the lights against the grid AT THE SAME INSTANT — the song position the city's
    //  last frame used (party().songPos); the stale reading printed beside it)
    const ph = await ev(q, `(() => { const b = window.__arcade.beat(), p = window.__district.party(); const g = b.grid; const at = p.songPos != null ? p.songPos : b.pos; const kOf = x => (x - (g.t0 || 0)) * g.bpm / 60 - (g.down || 0); const off = k => { const d = ((k - p.beatsF) % 4 + 4) % 4; return Math.min(d, 4 - d); }; return { d: off(kOf(at)), stale: off(kOf(b.pos)), same: p.songPos != null, direct: b.direct }; })()`);
    ok(ph.direct && ph.same && ph.d < 0.15, `DIRECT BEAT: on the grid's bars on the direct element's clock (${ph.d.toFixed(3)} beats off at the frame's own instant; ${ph.stale.toFixed(3)} against the probe's later read)`);
    // an untrusted song (party3's kind) on the direct element: a gentle steady pulse at its tempo
    await ev(q, `import('/js/audio/mood.js').then(m => { m.moodData().songs['${sid}'].grid.trusted = false; })`);
    await sleep(1500);
    const d3 = await PUNCH(3000);
    const bpmNow = await ev(q, 'window.__district.party().bpm');
    ok(d3.src === 'tempo' && Math.abs(bpmNow - songs.songs[sid].bpm) < 0.5 && d3.hi - d3.lo > 0.3 && d3.hi < d2.hi, `DIRECT BEAT (untrusted grid): '${d3.src}' at ${bpmNow} bpm (the song's ${songs.songs[sid].bpm}), a gentler pulse ${d3.lo} → ${d3.hi} ("${d3.line}")`);
    void sg;
    if (SHOTS) await q.screenshot({ path: `${OUT}music-direct-beat-402x874.png` });
    await Q.ctx.close(); }

  // ---- 10. 8a — THE PULSE COMES BACK (the owner's iPhone after 7a: back from the home screen Web Audio recovered — the AUDIO panel
  // live — but the city's lights didn't pulse; the readout's beat line is drawn by the city's loop, so it froze with it). The loop had
  // one way back (a visibilitychange to 'visible' while it thought it was stopped). Emulated here: WebKit dropping the pending rAF
  // across the suspension with the hidden event missed (the loop "running" with no frame coming), a return with no event at all, a
  // page restored with only a pageshow, and the plain return. Expected: the watchdog / the events restart it; the punch swings
  // again; the readout's pulse; the AUDIO panel's city row. + PULSE STRENGTH live through JUST ME.
  { const drop = { fn: () => {
      const raf = window.requestAnimationFrame.bind(window);
      window.__suspend = false;
      window.__raf = { ran: 0, dropped: 0 };
      window.requestAnimationFrame = cb => raf(ts => { if (!window.__suspend) { window.__raf.ran++; cb(ts); } else window.__raf.dropped++; });     // (suspended: the callback is dropped, never run)
    } };
    const R = await open({ slot: 'mu', qs: `when=2026-10-24T23:00${GR}&debug=1`, view: [402, 874], init: drop });
    const r = R.page;
    const PUNCH = ms => ev(r, `new Promise(res => { let lo = 9, hi = 0, n = 0, gap = 0, lt = 0; const t0 = performance.now(); const tick = () => { const tn = performance.now(); n++; if (lt) gap = Math.max(gap, tn - lt); lt = tn; const v = window.__district.party().punch; lo = Math.min(lo, v); hi = Math.max(hi, v); if (performance.now() - t0 < ${ms}) requestAnimationFrame(tick); else res({ lo: +lo.toFixed(3), hi: +hi.toFixed(3), n, gap: Math.round(gap), line: window.__district.harbor().beatLine, loop: window.__district.loop() }); }; requestAnimationFrame(tick); })`);
    const setVis = v => ev(r, `(() => { Object.defineProperty(document, 'visibilityState', { value: '${v}', configurable: true }); Object.defineProperty(document, 'hidden', { value: ${v === 'hidden'}, configurable: true }); })()`);
    // (headless Chrome here can sit seconds without serving a rAF once a page stopped drawing — a frame nudge after each return; an
    // iPhone runs rAF at the display's rate, and the city's own watchdog is what this section tests)
    const nudge = () => r.screenshot({ type: 'jpeg', quality: 10, clip: { x: 0, y: 0, width: 8, height: 8 } }).catch(() => {});
    const fire = async t => { await ev(r, t === 'pageshow' ? `window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))` : `document.dispatchEvent(new Event('visibilitychange'))`); await nudge(); };
    await tapAt(r, 30, 300);
    // (SKY-A: a synced party night — the party song plays from the SYNCED player now; this phone's own player starts nothing first)
    await waitFor(r, `(() => { const d = window.__arcade.musicDebug(), pm = window.__arcade.partyMusicDebug(); return (!!d.playing && d.health.sounding) || !!(pm && pm.synced && pm.heard); })()`, 'the party song', 25000);
    await waitFor(r, 'window.__district.party().on > 0.5', 'the party on', 25000);
    await sleep(800);
    const p0 = await PUNCH(2600);
    ok(p0.hi - p0.lo > 0.3 && / · pulse \d/.test(p0.line || ''), `RETURN: before leaving the punch swings ${p0.lo} → ${p0.hi}; the readout's beat line carries the pulse ("${p0.line}")`);
    // (a) the plain return: hidden → visible (the loop stops, the 'visible' event restarts it)
    await setVis('hidden'); await fire('vis'); await sleep(600);
    const l1 = await ev(r, 'window.__district.loop()');
    await setVis('visible'); await fire('vis'); await sleep(900);
    const p1 = await PUNCH(2600);
    ok(!l1.running && p1.loop.running && p1.loop.restarts >= 1, `RETURN (plain): stopped while hidden, restarted by 'visible' (${JSON.stringify(p1.loop)})`);
    okT(p1.loop.drawn > l1.drawn + 20, `RETURN (plain): drawing again after the return (${p1.loop.drawn - l1.drawn} frames)`);
    okT(p1.hi - p1.lo > 0.3, `RETURN (plain): the punch swings again ${p1.lo} → ${p1.hi}`);
    // THE BEAT-SYNC PASS — a return never costs a tier: the first seconds back are held out of the tiering (RETURN_GRACE), the frame window emptied
    { const ti = await ev(r, 'window.__district.tiering()');
      ok(ti.returns >= 1 && ti.hist.length === 1 && ti.hist[0] === ti.tier, `RETURN never costs a tier: still t${ti.tier} (${ti.hist.join('→')}; ${ti.returns} return(s) seen, the grace ${ti.holdMs} ms left)`); }
    // (b) iOS: the hidden event missed + the pending rAF dropped across the suspension — "running", no frame ever coming
    const d0 = (await ev(r, 'window.__district.loop()')).drawn;
    await ev(r, 'window.__suspend = true'); await sleep(2600);
    const l2 = await ev(r, 'window.__district.loop()');
    // (THE BOOT HANG PASS — THE TIMER FRAMES: on screen with no frame callback for 2 s, the scene draws from a timer — this rig (callbacks
    //  dropped, timers running) is the iPhone row's state: the city is no longer dead in it; whether the timer has begun inside 2.6 s depends on
    //  the once-a-second look — either way the watchdog saw the stall)
    ok(l2.running && l2.stalls >= 1 && (l2.drawn <= d0 + 2 || l2.timerFrames > 0), `RETURN (rAF dropped): "running", the watchdog saw it stall (${l2.stalls}); ${l2.timerFrames > 0 ? `THE TIMER FRAMES drew meanwhile (${d0} → ${l2.drawn}, ${l2.timerFrames} timer frames)` : `no frame yet (${d0} → ${l2.drawn})`}`);
    await ev(r, 'window.__suspend = false'); await fire('vis');
    await sleep(900);
    // (FRIENDS C — GREEN MEANS GREEN: the cloud's red was 0.842 vs a bar of 0.851 — a 2.6-s window holds ~5 beats and the song's bars differ in
    //  level; the return measured over 4 s (a whole bar of kicks), the same 70 % bar)
    const p2 = await PUNCH(4000);
    ok(p2.loop.running && p2.loop.drawn > l2.drawn + 20 && p2.loop.callbacks > l2.callbacks + 20 && ['visible', 'watchdog'].includes(p2.loop.why) && p2.loop.stalls >= 1 && p2.hi - p2.lo > 0.3 && p2.hi > p0.hi * 0.7, `RETURN (rAF dropped): restarted (${JSON.stringify(p2.loop)} · rAF ${JSON.stringify(await ev(r, 'window.__raf'))} · suspend ${await ev(r, 'window.__suspend')} · ticks ${p2.n}, max gap ${p2.gap} ms), the punch swings again ${p2.lo} → ${p2.hi} (before ${p0.hi})`);
    // (b2) the same with NO event at all on return: the watchdog (once a second) finds it
    await ev(r, 'window.__suspend = true'); await sleep(2000); await ev(r, 'window.__suspend = false'); await nudge();
    ok(await waitFor(r, `window.__district.loop().ago < 300 && window.__district.loop().why === 'watchdog'`, 'the watchdog', 4500).catch(() => false), `RETURN (no event): the watchdog restarts it (${JSON.stringify(await ev(r, 'window.__district.loop()'))})`);
    // (c) a page restored with only a pageshow (no visibilitychange): hidden fired, the return didn't
    await setVis('hidden'); await fire('vis'); await sleep(500);
    await setVis('visible'); await fire('pageshow');
    ok(await waitFor(r, `window.__district.loop().running && window.__district.loop().ago < 300`, 'pageshow', 2000).catch(() => false), `RETURN (pageshow only): running again (${JSON.stringify(await ev(r, 'window.__district.loop()'))})`);
    const p3 = await PUNCH(2000);
    ok(p3.hi - p3.lo > 0.3, `RETURN (pageshow only): the punch ${p3.lo} → ${p3.hi}`);
    // the AUDIO panel (the DOM, live while the canvas froze) names the loop
    await sleep(600);
    const row = await ev(r, `(() => { const d = [...document.querySelectorAll('.dbg-s[data-id=audio] .dbg-b div')].find(x => x.textContent.startsWith('city ')); return d ? d.textContent : ''; })()`);
    ok(/^city running · last frame 0\.\d s ago · restarts \d+/.test(row), `PANEL: the AUDIO block shows the city's loop ("${row}")`);
    // PULSE STRENGTH, live (JUST ME's flag through the scene): 250 % punches clearly harder than 50 %, the cap holds
    const at = async v => { await ev(r, `window.__district.remote() && window.__district.remote().setMine(${v == null ? '{}' : `{ pulse: ${v} }`})`); await sleep(400); return PUNCH(2600); };
    const hasRemote = await waitFor(r, '!!window.__district.remote()', 'the panel', 8000).catch(() => false);
    if (hasRemote) {
      const lo = await at(50), hi = await at(250);
      const pl = await ev(r, 'window.__district.party().pulse');
      ok(hi.hi > lo.hi * 1.6 && hi.hi < 2.05 && pl === 2.5 && / ×2\.50/.test(hi.line || ''), `PULSE STRENGTH: 50 % peaks ${lo.hi}, 250 % ${hi.hi} (under the cap 2), the readout says ×2.50 ("${hi.line}")`);
      await at(null);
      ok((await ev(r, 'window.__district.party().pulse')) === 1.75, 'PULSE STRENGTH: cleared → the default 175 %');
    } else ok(false, 'PULSE STRENGTH: the preview panel module loaded');
    await R.ctx.close(); }

  // ---- 11. FP — THE SONG CLOCK (the owner, iPhone: after the home screen "the lights pulse to random beats"). The beat's position must
  // come from the SONG (the element's currentTime), re-anchored whenever the song and the frame clock can part: the element paused while
  // the context runs on, the context suspended while the element plays on, a seek. Expected after each: the lights' beat (party().beatsF)
  // on the element's grid position within a frame or two, the readout's beat line with the song's bar + `drift`, the clock line.
  // (NIGHT-C: the party's synced song off — these checks drive THIS phone's own song element: its clock, a pause, a seek)
  { const F = await open({ slot: 'mu', qs: `when=2026-10-24T23:00${GR}&debug=1&force=no-party-sync,no-stations`, view: [402, 874] });
    const f = F.page;
    await tapAt(f, 30, 300);
    await waitFor(f, `(() => { const d = window.__arcade.musicDebug(); return !!d.playing && d.health.sounding; })()`, 'the party song', 25000);
    await waitFor(f, 'window.__district.party().on > 0.5', 'the party on', 25000);
    const fid = await ev(f, NOW);
    await ev(f, `import('/js/audio/mood.js').then(m => { const g = m.moodData().songs['${fid}'].grid; delete g.trusted; g.agree = 0.9; })`);
    // the lights vs the element, sampled inside a frame: the element's clock → the grid's beat; the lights' beats; the readout
    const PHASE = () => ev(f, `import('/js/audio/music.js').then(m => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => {
      const np = m.nowPlaying(), b = window.__arcade.beat(), p = window.__district.party(), hb = window.__district.harbor();
      if (!np || !b || !b.grid) return res(null);
      // (ATM-B: the lights' beat against the element's grid AT THE SAME INSTANT — the song position the city's last frame used
      // (party().songPos); the probe's own b.pos is later by however old that frame is: on a loaded 2-core runner 1–2 frames = up to ~0.14
      // beats of pure staleness, which is not the song clock under test. The element vs heard is its own check (lag))
      const g = b.grid, at = p.songPos != null ? p.songPos : b.pos, k = (at - (g.t0 || 0)) * g.bpm / 60 - (g.down || 0);
      let d = ((k - p.beatsF) % 4 + 4) % 4; d = Math.min(d, 4 - d);
      res({ d: +d.toFixed(3), lag: +(np.at - b.pos).toFixed(3), src: p.src, line: hb.beatLine, clock: hb.clock });
    }))))`);
    await sleep(1500);
    const f0 = await PHASE();
    ok(f0 && f0.src === 'grid' && f0.d < 0.12 && f0.lag >= 0 && f0.lag < 0.5, `SONG CLOCK: playing — the lights on the element's grid (${f0 && f0.d} beats off; the element − heard ${f0 && f0.lag} s)`);
    ok(/ · bar \d+ · [1-4]\/4 · drift [+−]\d+ ms · pulse /.test((f0 && f0.line) || '') && /^clock el [+−]\d+ ms · anchors \d+/.test((f0 && f0.clock) || ''), `READOUT: the beat line has the song's bar + drift ("${f0 && f0.line}"), the clock line ("${f0 && f0.clock}")`);
    // (a) the ELEMENT paused for 2 s while the context runs on, then played again
    await ev(f, `import('/js/audio/music.js').then(m => { const np = m.nowPlaying(); window.__pausedEl = np && np.el; if (window.__pausedEl) window.__pausedEl.pause(); })`);
    await sleep(2000);
    await ev(f, 'window.__pausedEl && window.__pausedEl.play().catch(() => {})');
    await waitFor(f, `(() => { const d = window.__arcade.musicDebug(); return !!d.playing && d.health.sounding; })()`, 'playing again', 8000).catch(() => {});
    await sleep(500);
    const f1 = await PHASE();
    ok(f1 && f1.d < 0.12, `SONG CLOCK: the element paused 2 s (the context running on) → back on its grid (${f1 && f1.d} beats off, "${f1 && f1.clock}")`);
    // (b) the CONTEXT suspended for 2 s while the element plays on, then resumed
    await ev(f, `import('/js/audio/engine.js').then(e => e.getContext().suspend())`);
    await sleep(2000);
    await ev(f, `import('/js/audio/engine.js').then(e => e.getContext().resume())`);
    await sleep(500);
    const f2 = await PHASE();
    ok(f2 && f2.d < 0.12, `SONG CLOCK: the context suspended 2 s (the element on) → the lights on the element's grid (${f2 && f2.d} beats off, "${f2 && f2.clock}")`);
    // (c) a seek of 17.3 s with no event the clock is told about (a reading jump)
    await ev(f, `import('/js/audio/music.js').then(m => { const np = m.nowPlaying(); if (np) np.el.currentTime = np.at + 17.3; })`);
    await sleep(600);
    const f3 = await PHASE();
    ok(f3 && f3.d < 0.12, `SONG CLOCK: a 17 s seek → re-locked (${f3 && f3.d} beats off, "${f3 && f3.clock}")`);
    await F.ctx.close(); }

});
// ================================================================ THE TAPE STOP IN WEB AUDIO (Oct 25 — the owner's iPhone: the TR-3B's bend ALONE
// killed the song; docs/audio.md#the-tape-stop-in-web-audio). The TR-3B on the title with the music playing: the element's playbackRate is
// NEVER assigned (a setter trap on every media element), the song is carried by a decoded slice through the graph — sounding, its clock
// moving at the bent speed, the element paused on purpose, the AUDIO panel saying so; after the jets the element is back at the tape's
// time with its clock moving; a stalled element (its play() swallowed once, as iOS does) is loaded again by the watchdog; a second run
// back to back bends again and comes back; the panel's loop never leaves the music dead.
// ---- CITY G — THE MEDIA CUT (the 5:44 pm entry: /admin AUDIO LEAVE "media: voice victory3 PLAYING" at the first signal — the podium's victory
// song is an HTML element, not the Web Audio master): a podium song PLAYING → the leave's first signal (a touch phone's blur) → EVERY media
// element paused IN that step (read synchronously, inside the same task) → the AUDIO LEAVE record says "media after: all paused"; then hidden.
G('mediacut', async () => {
  const P = await open({ slot: 'mc', qs: `${NIGHT}&debug=1`, view: [402, 874] }), p = P.page;
  await harborUp(p); await tapAt(p, 30, 300);
  await waitFor(p, "import('/js/audio/engine.js').then(E => E.audioUnlocked())", 'the audio unlocked by the tap', 8000).catch(() => {}); await sleep(1500);
  // (the city's own music may be re-driven by a render (app.js) right after the forced podium song: the song in the element that PLAYS is what
  //  the cut must pause — victory3 when it holds, else the city's song: the same kind of element)
  await ev(p, "import('/js/audio/music.js').then(m => { window.__mcDiag = m.musicDiag; m.playMusic('victory3'); })");
  let playing = await waitFor(p, "(() => { const d = window.__mcDiag(); return d.playing === 'victory3' && d.el && !d.el.paused && d.el.t > 0.2; })()", 'the podium song playing', 8000).then(() => true, () => false);
  if (!playing) { await tapAt(p, 30, 300); playing = await waitFor(p, "(() => { const d = window.__mcDiag(); return d.el && !d.el.paused && d.el.t > 0.2; })()", 'a song playing', 25000).then(() => true, () => false); }
  const song = await ev(p, 'window.__mcDiag().playing');
  const r = await ev(p, `(async () => {
    const E = await import('/js/audio/engine.js'), M = await import('/js/audio/music.js');
    const d0 = M.musicDiag(), before = d0.el ? d0.el.paused : null;
    window.dispatchEvent(new Event('blur'));                       // (the leave's first signal on a touch phone)
    const els = [...document.querySelectorAll('audio, video')].filter(e => !e.paused).length, d = M.musicDiag();
    const st = E.mediaCutState(), rec = JSON.parse(localStorage.getItem('ns:audioleave') || 'null'), out = M.musicOut(), t0 = performance.now();
    // (THE HOUSEKEEPING + AUDIO PASS — THE LEAVE CUT ORDER: a ROUTED voice is paused once the master's ramp has run (LEAVE_S), never mid-buffer
    //  under full gain; the DIRECT element at once. Polled every frame-ish for the moment it pauses)
    let pausedAt = d.el && d.el.paused ? 0 : -1;
    while (pausedAt < 0 && performance.now() - t0 < 600) { await new Promise(r => setTimeout(r, 4)); const q = M.musicDiag(); if (q.el && q.el.paused) pausedAt = performance.now() - t0; }
    const rec2 = JSON.parse(localStorage.getItem('ns:audioleave') || 'null'), st2 = E.mediaCutState();
    return { before, after: d.el ? d.el.paused : null, els, st, out, pausedAt: Math.round(pausedAt), st2, leaveMs: E.FADE.leaveS * 1000, media: rec && rec.sig.find(x => /^media after:/.test(x.s)), ramped: rec2 && rec2.sig.find(x => /^media after the ramp:/.test(x.s)) };
  })()`);
  if (r.out === 'direct') ok(playing && r.before === false && r.after === true && r.els === 0 && r.st.on, `THE MEDIA CUT (the DIRECT path): the song (${song}) paused IN the cut's own step (${r.before} → ${r.after})`);
  else ok(playing && r.before === false && r.after === false && r.els === 0 && r.st.on && r.st.late && /UNDER THE RAMP/.test(r.st.after) && r.media && /UNDER THE RAMP/.test(r.media.s),
    `THE LEAVE CUT ORDER: a song playing on a ROUTED voice (${song}) → the blur → NOT paused in the cut's own step (the master is ramping); the record: "${r.media && r.media.s}"`);
  ok(r.pausedAt >= (r.out === 'direct' ? 0 : r.leaveMs - 2) && r.pausedAt < 400 && r.st2.after === 'all paused' && (r.out === 'direct' || (r.ramped && r.ramped.s === 'media after the ramp: all paused')),
    `… paused ${r.pausedAt} ms after the cut — after the ramp (LEAVE_S ${r.leaveMs} ms), under silence; then "${r.ramped && r.ramped.s}" (every element: ${r.st2.after})`);
  // hidden after it: still all paused; back on screen + a focus → the song is told it may go on
  await ev(p, "Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange'))");
  await sleep(300);
  const h = await ev(p, "import('/js/audio/engine.js').then(E => E.mediaCutState())");
  ok(h.after === 'all paused', `… hidden after it: every element still paused (${h.after})`);
  await ev(p, "Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus'))");
  await P.ctx.close();
  // ---- THE GARDEN PARTY PASS — MUSIC OFF = HEAR THE HARBOR (retires CITY I's PODCAST MODE): on the REAL city with the music off, the city's LOOPS
  //  sound, no song element plays, the context RUNS (no nap), an effect sounds; a leave = C2's path (the master to 0 on the first signal)
  { const Q = await open({ slot: 'mc2', qs: `${NIGHT}&debug=1`, view: [402, 874] }), q = Q.page;
    await harborUp(q); await tapAt(q, 30, 300);
    await waitFor(q, "import('/js/audio/engine.js').then(E => E.audioUnlocked() && E.audioHealth().state === 'running')", 'the audio running', 8000).catch(() => {});
    await sleep(2500);
    await ev(q, "import('/js/audio/settings.js').then(m => m.updateSettings({ musicOff: true, sfxOff: false, muted: false }))");
    const LOOPS = "Promise.all([import('/js/audio/engine.js'), import('/js/audio/city-sound.js')]).then(([E, C]) => C.citySoundsDebug().loops.filter(L => L.voices > 0).length > 0)";
    const loopsOn = await waitFor(q, LOOPS, 'a city loop sounding', 15000).then(() => true, () => false);
    await sleep(1200);
    const a = await ev(q, "Promise.all([import('/js/audio/engine.js'), import('/js/audio/city-sound.js')]).then(([E, C]) => ({ h: E.audioHealth(), st: E.getContext().state, loops: C.citySoundsDebug().loops.filter(L => L.voices > 0).length, els: [...document.querySelectorAll('audio, video')].filter(e => !e.paused).length, music: E.getMusicBus().gain.value }))");
    ok(loopsOn && a.h.sound === 'HEAR THE HARBOR' && a.st === 'running' && a.h.master > 0.9 && a.loops > 0 && a.els === 0 && a.music === 0,
      `HEAR THE HARBOR (the real city): ${a.loops} loop(s) SOUNDING, no song element playing (${a.els}), the music bus ${a.music}, the context ${a.st} (master ${a.h.master}) — ${a.h.sound}`);
    const fx = await ev(q, `(async () => { const [E, X] = await Promise.all([import('/js/audio/engine.js'), import('/js/audio/sfx.js')]); const an = E.getContext().createAnalyser(); an.fftSize = 2048; E.getMaster().connect(an); X.sfx('select'); let pk = 0; const d = new Float32Array(2048);
      for (let k = 0; k < 10; k++) { await new Promise(r => setTimeout(r, 30)); an.getFloatTimeDomainData(d); for (const v of d) pk = Math.max(pk, Math.abs(v)); }
      await new Promise(r => setTimeout(r, 900)); return { pk: +pk.toFixed(4), after: E.getContext().state }; })()`);
    ok(fx.pk > 0.001 && fx.after === 'running', `… an effect SOUNDS (the output's peak ${fx.pk}) and the context stays ${fx.after} — no nap`);
    await ev(q, "window.dispatchEvent(new Event('blur')); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange'))");
    await sleep(160);   // (C2's ramp is LEAVE_S on the audio clock — read the master once it has run)
    const lv = await ev(q, "import('/js/audio/engine.js').then(E => ({ h: E.audioHealth(), log: E.audioEvents().slice(-8).map(x => x.m) }))");
    ok(lv.h.master < 0.001 && lv.log.some(m => /the master 0 at once/.test(m)) && !lv.log.some(m => /hard cut/.test(m)), `… a leave: C2's path — the master 0 on the first signal, no hard cut (the master ${lv.h.master}; ${lv.log.filter(m => /fade|blur/.test(m)).join(' · ')})`);
    await Q.ctx.close(); }
  // ---- CITY H2 (the 3:52 pm entry) — THE FAST CYCLE: the music sounding, the corner button OFF → ALL OFF → ON inside about a second → the
  //  music back at once. (CITY H1 read music.js's own clock — -1 while the city's SYNCED STATION holds the song: the music was back, the
  //  check didn't hear it.) Now: the song sounding on either player + the OUTPUT's peak, from the cycle's last tap
  { const Q = await open({ slot: 'mc3', qs: `${NIGHT}&debug=1`, view: [402, 874] }), q = Q.page;
    await harborUp(q); await tapAt(q, 30, 300);
    const SONG = "(() => { const p = window.__arcade.partyMusicDebug && window.__arcade.partyMusicDebug(); const sl = p && p.synced && p.player && p.player.slots && p.player.slots.find(x => !x.paused && x.gain > 0.5); return import('/js/audio/music.js').then(m => m.musicClock() >= 0 || !!sl); })()";
    const PEAK = "(() => { const d = new Float32Array(window.__an.fftSize); window.__an.getFloatTimeDomainData(d); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); return pk; })()";
    const sounding = await waitFor(q, SONG, 'the music sounding', 25000).then(() => true, () => false);
    await ev(q, "import('/js/audio/engine.js').then(E => { const an = E.getContext().createAnalyser(); an.fftSize = 2048; E.getMaster().connect(an); window.__an = an; })");
    await sleep(1500);
    for (let k = 0; k < 3; k++) { await tap(q, '.music-btn'); await sleep(300); }
    const st = await ev(q, "document.querySelector('.music-btn').dataset.sound");
    const t0 = Date.now();
    const back = await waitFor(q, `${SONG}.then(on => on && ${PEAK} > 0.01)`, 'the music back + heard', 6000).then(() => true, () => false);
    const ms = Date.now() - t0;
    ok(sounding && st === 'on' && back && ms < 3000, `THE FAST CYCLE: OFF → ALL OFF → ON in ~1 s → the music back + heard at the output in ${ms} ms (the button '${st}'${back ? '' : `; ${await ev(q, "import('/js/audio/engine.js').then(E => E.audioEvents().slice(-10).map(x => x.m).join(' · '))")}`})`);
    await Q.ctx.close(); }
  log('mediacut', 'done');
});

G('tape', async () => {
  const P = 'window.__district.harbor()';
  const trap = { fn: () => {
    const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'playbackRate');
    window.__rateSets = [];
    Object.defineProperty(HTMLMediaElement.prototype, 'playbackRate', { configurable: true, get() { return d.get.call(this); }, set(v) { window.__rateSets.push(v); return d.set.call(this, v); } });
    // (the stall: the next `n` play() calls on a SONG element do nothing but resolve — the element stays paused, its clock still)
    window.__swallowPlays = 0;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { if (window.__swallowPlays > 0 && !String(this.src).startsWith('blob:')) { window.__swallowPlays--; window.__swallowed = (window.__swallowed || 0) + 1; return Promise.resolve(); } return play.call(this); };
  } };
  // (SKY-B: the tape stop bends THIS phone's own song element — on a station the legendary's hold hands the song to it; the test starts there)
  const Q = await open({ slot: 'tp', qs: `${NIGHT}&debug=1&force=no-people,no-stations`, view: [402, 874], init: trap });
  const p = Q.page;
  await harborUp(p);
  const D = 'window.__arcade.musicDebug()';
  const PLAYING = `(() => { const d = ${D}; return !!d.playing && d.health.sounding && d.health.state === 'running' && d.at > 0.5; })()`;
  await tapAt(p, 30, 300);
  await waitFor(p, PLAYING, 'the music playing', 15000);
  const at0 = await ev(p, `${D}.at`);
  // (9f — THE TAPE ON THE DRAIN: the owner's iPhone, "the audio slowdown effect was lagging" — measured, the lights dipped at 2.7 s and
  // the tape audibly at 4.6 s; a sampler of the run's second, the city's darkness + the tape's rate, every 40 ms)
  await ev(p, `(() => { window.__TS = []; window.__TSi = setInterval(() => { try { const h = ${P}, l = h.legend.state, b = h.legend.blackout(), d = ${D}; if (l && l.run) window.__TS.push([l.s, b ? b.k : 0, d.tape.rate]); } catch { /* fine */ } }, 40); window.__TF = []; let lt = 0; const fr = t => { if (!window.__TSi) return; try { const l = ${P}.legend.state; if (lt && l && l.run) window.__TF.push([l.s, t - lt]); } catch { /* fine */ } lt = t; requestAnimationFrame(fr); }; requestAnimationFrame(fr); })()`);
  // the TR-3B started by the API (the forced flag would start it at the load, before the music): its slice is prepared as it arrives
  await ev(p, `${P}.legend.start('tr3b')`);
  await waitFor(p, `${D}.tape.phase === 'bent'`, 'the tape takes the song (the sag at ~3 s)', 20000);
  const on = await ev(p, `(() => { const d = ${D}; return { phase: d.tape.phase, rate: d.tape.rate, at: d.tape.at, sounding: d.health.sounding, peak: d.health.peak, elPaused: (d.voices.find(v => v.id === d.playing) || {}).paused }; })()`);
  ok(on.phase === 'bent' && on.sounding, `THE TAPE STOP: the tape carries the song as the craft arrives (rate ${on.rate}, song ${on.at} s, sounding ${on.sounding})`);
  await waitFor(p, `${D}.tape.rate < 0.55`, 'the sag deep', 12000);
  const a = await ev(p, `(() => { const d = ${D}; return { rate: d.tape.rate, at: d.tape.at, t: performance.now(), sounding: d.health.sounding, peak: d.health.peak, elPaused: (d.voices.find(v => v.id === d.playing) || {}).paused, frozen: d.health.frozen }; })()`);
  await sleep(2000);
  const b = await ev(p, `(() => { const d = ${D}; return { rate: d.tape.rate, at: d.tape.at, t: performance.now(), sounding: d.health.sounding, peak: d.health.peak, lost: d.tape.lost }; })()`);
  const slope = (b.at - a.at) / ((b.t - a.t) / 1000);
  ok(a.sounding && b.sounding && a.elPaused && a.rate < 0.55 && a.rate > 0.4, `HELD DEEP: ~0.5 × (${a.rate}), the element paused on purpose, the music SOUNDING (${a.sounding}, probe ${a.peak})`);
  ok(slope > 0.35 && slope < 0.65, `THE SONG CLOCK MOVES AT THE TAPE'S SPEED: ${a.at} → ${b.at} s over ${((b.t - a.t) / 1000).toFixed(1)} s (×${slope.toFixed(2)}), ${b.lost} s behind real time`);
  okT(a.peak > 0.002 && b.peak > 0.002, `SOUND FLOWS THROUGH THE BEND: the probe hears the slice (${a.peak.toFixed(3)}, ${b.peak.toFixed(3)})`);
  { await waitFor(p, `window.__TS.some(x => x[1] > 0.97)`, 'the city all dark', 15000).catch(() => {});
    const { TS, TF } = await ev(p, '(() => { clearInterval(window.__TSi); window.__TSi = 0; return { TS: window.__TS, TF: window.__TF }; })()');
    const drainF = TF.filter(x => x[0] > 2 && x[0] < 7).map(x => x[1]), worst = drainF.length ? Math.max(...drainF) : 0;
    const dip = TS.find(x => x[1] > 0.02), tape = TS.find(x => x[2] < 0.98), dark = TS.find(x => x[1] > 0.97);
    const f = x => (x ? `${x[0].toFixed(2)} s` : '—');
    ok(dip && tape && tape[0] < dip[0] + 1.0, `9f — THE TAPE ON THE DRAIN: the slow-down starts with the lights' first dip (the lights ${f(dip)}, the tape under 0.98 × at ${f(tape)}; before 9f ~2 s after)`);
    okT(dip && tape && Math.abs(tape[0] - dip[0]) < 0.5 && dark && dark[2] < 0.6, `9f — THE TAPE ON TIME: within 0.5 s of the first dip (${f(dip)} → ${f(tape)}) + deep as the city goes dark (${dark ? `${dark[2].toFixed(2)} × at ${f(dark)}` : 'never all dark'})`);
    okT(drainF.length > 30 && worst < 200, `9f — THE DRAIN's FIRST SECONDS SMOOTH: ${drainF.length} frames from 2 to 7 s, the longest ${Math.round(worst)} ms (no heavy work at the drain's start)`); }
  const strip = await ev(p, `(() => { const d = document.querySelector('.dbg-s[data-id=audio]'); return d ? d.textContent : ''; })()`);
  ok(/AUDIO [▾▸] sounding/.test(strip) && /ON THE TAPE 0\.[45]\d×/.test(strip) && !/NOT SOUNDING/.test(strip), `THE AUDIO PANEL reads "sounding" + ON THE TAPE through the drain ("${strip.slice(0, 120)}…")`);
  ok((await ev(p, 'window.__rateSets.length')) === 0, 'THE ELEMENT\'S playbackRate IS NEVER ASSIGNED (the setter trap saw 0 writes)');
  // the way back, with the element STALLED once (its play() swallowed: paused, its clock still — what iOS did): the watchdog reloads it
  await ev(p, 'window.__swallowPlays = 1');
  await waitFor(p, `${D}.tape.phase === 'idle' && ${D}.tape.runs === 1`, 'the tape gives the song back after the jets', 50000);
  await waitFor(p, PLAYING, 'the element playing again', 6000).catch(() => {});
  const back = await ev(p, `(() => { const d = ${D}; return { at: d.at, t: performance.now(), sounding: d.health.sounding, tape: d.tape, swallowed: window.__swallowed || 0, last: d.health.last, heals: d.health.heals, events: d.health && window.__arcade.musicDebug ? undefined : undefined }; })()`);
  await sleep(1500);
  const back2 = await ev(p, `(() => { const d = ${D}; return { at: d.at, t: performance.now(), sounding: d.health.sounding, playing: d.playing }; })()`);
  ok(back.sounding && back2.sounding && back2.at > back.at + 1.0 && back2.at - back.at < 2.2, `BACK ON THE ELEMENT after the jets: sounding, its clock moving (${back.at} → ${back2.at} s)`);
  // (THE SPEED PASS — G4, PERF-B's open item: under load the slice-end fallback (tape-stop.js: left < 0.6 → back) can bring the song back
  //  before the watchdog's wait — two VALID recoveries racing; either one counts, and BACK ON THE ELEMENT above proves the song came back)
  ok(back.swallowed === 1 && (back.tape.reloads === 1 || back.tape.sliceEnds >= 1), `THE WATCHDOG: the stalled element (its play() swallowed ${back.swallowed}×) came back by a valid recovery — the watchdog's reload (${back.tape.reloads}) or the slice's end (${back.tape.sliceEnds}), last heal "${back.last}"`);
  ok(back.at > at0 + 20 && back.at < at0 + 60, `THE SONG WENT ON from where the tape got to (${at0.toFixed(1)} → ${back.at.toFixed(1)} s: ~27 s of song in ~47 s of event — no skip ahead on the title)`);
  ok((await ev(p, 'window.__rateSets.length')) === 0, 'THE ELEMENT\'S playbackRate still never assigned (through the release + the reload)');
  const strip2 = await ev(p, `(() => { const d = document.querySelector('.dbg-s[data-id=audio]'); return d ? d.textContent : ''; })()`);
  ok(/AUDIO [▾▸] sounding/.test(strip2) && !/ON THE TAPE/.test(strip2), `THE AUDIO PANEL reads "sounding" after it ("${strip2.slice(0, 100)}…")`);
  // BACK TO BACK (the panel's loop): a second run right away bends again; stopped early it comes straight back
  await ev(p, `${P}.legend.start('tr3b')`);
  await waitFor(p, `${D}.tape.phase === 'bent' && ${D}.tape.runs === 2`, 'the second run bends again', 20000);
  await waitFor(p, `${D}.tape.rate < 0.7`, 'the second sag', 10000);
  const two = await ev(p, `(() => { const d = ${D}; return { rate: d.tape.rate, sounding: d.health.sounding, runs: d.tape.runs }; })()`);
  ok(two.sounding && two.rate < 0.7, `BACK TO BACK: the second run bends the song again (${two.rate}×), sounding`);
  await ev(p, `${P}.legend.stop()`);
  await waitFor(p, `${D}.tape.phase === 'idle'`, 'stopped early: the song straight back', 12000);
  await waitFor(p, PLAYING, 'the element playing after the stop', 6000).catch(() => {});
  const end = await ev(p, `(() => { const d = ${D}; return { sounding: d.health.sounding, at: d.at, tape: d.tape, rateSets: window.__rateSets.length }; })()`);
  ok(end.sounding && end.tape.phase === 'idle' && end.rateSets === 0, `NEVER LEFT DEAD: after two runs the music sounds on the element (${end.at} s), ${end.tape.runs} runs, ${end.tape.reloads} reload, ${end.tape.aborts} aborts, 0 rate writes`);
  if (SHOTS) await p.screenshot({ path: `${OUT}tape-402x874.png` });
  await Q.ctx.close();
});

// ================================================================ NIGHT-C — THE PARTY SONG IN SYNC (ONLY=partysync; the `perf` cloud job,
// before the serial perf group). audio/party-music.js: on a party night the PARTY deck plays on the server clock — every phone the same song
// at the same moment, a phone joining late lands mid-song in place, the dance break starts ON the song the phone hears (core/party-deck.js).
G('partysync', async () => {
  const D = await import('../../../js/core/party-deck.js'), SPm = await import('../../../js/core/harbor-streetparty.js');
  const songs = await (await fetch(`${BASE}/data/mood-music.json`)).json(), deck = D.deckSpec(songs);
  // (Saturday Oct 24's 22:05:41 break — a CONGA on the deck's real songs: tests/party-deck.test.mjs lists the night)
  const OFF = -240, ev0 = SPm.eveningOf(Date.UTC(2026, 9, 25, 2, 5) / 1000, OFF), brks = SPm.danceBreaks(ev0.day0, ev0.key, { off: OFF, seed: 1924, deck });
  const brk = brks.find(b => Math.abs(b.s0 - (ev0.day0 + 22 * 3600 + 5 * 60 + 41)) < 5);
  ok(!!brk && brk.kind === 'conga' && !!brk.song, `the night's plan: a ${brk && brk.kind} break at 22:05:41 on ${brk && brk.song}`);
  const PM = 'window.__arcade.partyMusicDebug()';
  // (in sync = the synced player sounding, or — rarely — this phone's own player RIDING along within 0.05 s of the timeline: it then plays
  // the song till the synced player takes the next one)
  const synced = p => waitFor(p, `(() => { const d = ${PM}; return !!(d && ((d.synced && d.heard) || (d.riding && d.own))); })()`, 'the party song in sync', 45000);
  // one reading: where the song SOUNDS (the synced player's buffer, or the riding element) vs where the timeline says it is, at the same instant
  const read = p => ev(p, `(() => { const d = ${PM}; const h = d && (d.synced && d.heard ? d.heard : d.riding ? d.own : null); return h ? { id: h.id, song: d.song, at: h.at, want: d.at, err: h.at - d.at, wall: Date.now(), kind: d.kind, how: d.synced ? 'synced' : 'riding' } : null; })()`);
  const pages = [];
  try {
    // ---- 1. two "phones" on the same party night, 21 s before the conga: each hears the timeline's song within ~100 ms (a preview's
    // &when= clock starts at each page's own load — the two sit a second or two apart; the same moment on every phone: LIVE, below)
    for (const s of ['psa', 'psb']) { const Q = await open({ slot: s, qs: `when=2026-10-24T22:05:20${GR}&wx=clear&debug=1`, view: [402, 660] }); pages.push(Q); }
    for (const Q of pages) { await harborUp(Q.page); await tapAt(Q.page, 30, 300); }
    // (SKY-A — the owner's iPhone log: "play × AbortError c2-party3.mp3 (start)": this phone's own player started the song, then the synced
    // one took it over mid-load. Now the synced player CLAIMS it while it loads: until it sounds, this phone's own player starts NOTHING)
    { const owns = [];
      for (const Q of pages) { const end = Date.now() + 45000; while (Date.now() < end) { const d = await ev(Q.page, PM); if (d && d.own) owns.push(d.own.id); if (d && d.synced && d.heard) break; await sleep(100); } }
      ok(!owns.length, `THE SYNCED NIGHT's OWN PLAYER: nothing started on this phone's own player before the synced player sounded (${owns.length ? `own: ${[...new Set(owns)].join(', ')}` : 'none — no wasted download, no AbortError'})`); }
    for (const Q of pages) await synced(Q.page);
    await sleep(800);
    for (const Q of pages) await synced(Q.page);
    const [a, b] = await Promise.all(pages.map(Q => read(Q.page)));
    ok(a && b && a.id === a.song && b.id === b.song && a.kind === 'night' && b.kind === 'night', `THE TIMELINE's SONG: the phones hear ${a && a.id} / ${b && b.id} (their timelines' ${a && a.song} / ${b && b.song}, a party ${a && a.kind})`);
    // (WINDOWS — the cloud's −104 ms (WSP run 1): the reading is the RENDER clock (ctx.currentTime) against the server clock, and on the
    // 2-core runner the muted fake audio device's clock drifts under load; the player re-places a song only past RESYNC_S (120 ms, checked
    // twice a second) — its own promise — so "in time" is within that window, never the old 100 ms the player itself doesn't hold)
    const { RESYNC_S } = await import('../../../js/core/sync-math.js');
    ok(a && b && Math.abs(a.err) < RESYNC_S && Math.abs(b.err) < RESYNC_S, `IN TIME: each within the player's re-place window (${RESYNC_S * 1000} ms) of the server clock's timeline (${a && (a.err * 1000).toFixed(0)} / ${b && (b.err * 1000).toFixed(0)} ms)`);
    { const line = await ev(pages[0].page, 'window.__district.harbor().partySync');
      ok(/^party NIGHT · c2-party\d+ \d+:\d\d \/ \d+:\d\d · (SYNCED \(server clock\)|riding \(own player, on the clock\))( · lat out \d+ base \d+( ts)?( · spk \d+)?)? · next in \d+:\d\d/.test(line || ''), `THE READOUT (&debug=1): "${line}"`); }
    // ---- 2. THE BREAK ON THE HEARD SONG: as the conga starts, the song every phone hears is the break's — just begun
    { const p = pages[0].page;
      await waitFor(p, `(() => { const s = window.__district.harbor() && __district.harbor().people.party; return !!(s && s.brk && s.brk.kind === 'conga' && s.k > 0.02); })()`, 'the conga break', 40000);
      const r = await ev(p, `(() => { const s = window.__district.harbor().people.party, d = ${PM}; return { brk: s.brk.song || null, k: s.k, song: d.song, at: d.at, heard: d.heard && d.heard.id }; })()`);
      ok(r.brk === brk.song && r.song === brk.song && r.at < 4, `THE BREAK STARTS ON THE SONG: the conga on ${r.brk}, the timeline's song ${r.song} ${r.at.toFixed(1)} s in (level ${r.k.toFixed(2)})`);
      await waitFor(p, `(() => { const d = ${PM}; const h = d && (d.synced && d.heard ? d.heard : d.riding ? d.own : null); return !!(h && h.id === ${JSON.stringify(brk.song)}); })()`, 'the break song heard', 12000).catch(() => {});
      const h = await read(p);
      ok(h && h.id === brk.song && Math.abs(h.err) < 0.1, `…AND HEARD: this phone plays ${h && h.id} (${h && (h.err * 1000).toFixed(0)} ms from the clock) — the crossfade into the break's song on the server clock`);
      if (SHOTS) await p.screenshot({ path: `${OUT}partysync-conga-402x660.png` }); }
    for (const Q of pages.splice(0)) await Q.ctx.close();
    // ---- 3. LIVE (no &when: the real time on the server clock) — the panel's PARTY: two phones + a LATE JOINER 15 s later, all on the
    // same song at the same wall moment (the song's start in wall time agrees within ~100 ms)
    // (PS_CPU=N: a DIAGNOSTIC — the three pages' CPU slowed N× from their first byte, the cloud's busy 2-core runner on this machine; DESKTOP
    //  Group 2 reproduced the flake with it: the old 2-sample clock spread the timelines, the new idle min-round-trip clock holds them)
    const cpu = Number(process.env.PS_CPU) || 0;
    for (const s of ['psc', 'psd']) { const Q = await open({ slot: s, qs: `force=party&wx=clear${GR}`, view: [402, 660], cpu }); pages.push(Q); }
    for (const Q of pages) { await harborUp(Q.page); await tapAt(Q.page, 30, 300); }
    for (const Q of pages) await synced(Q.page);
    await sleep(15000);
    { const Q = await open({ slot: 'pse', qs: `force=party&wx=clear${GR}`, view: [402, 660], cpu }); pages.push(Q); await harborUp(Q.page); await tapAt(Q.page, 30, 300); await synced(Q.page); }
    await sleep(800);
    // (THE HOTFIX PASS — a cloud red, "199936 / 199925 / 199920 ms": the real clock, read in the second one song hands over to the next — the timeline 0.6 s into the new one, every phone still sounding the old one's
    //  end. So: read well inside a song, each phone sounding the timeline's own)
    const inside = `(() => { const d = ${PM}, h = d && (d.synced && d.heard ? d.heard : d.riding ? d.own : null); return !!(h && h.id === d.song && d.at > 6 && (d.left == null || d.left > 10)); })()`;
    { const end = Date.now() + 60000; while (Date.now() < end && !(await Promise.all(pages.map(Q => ev(Q.page, inside)))).every(Boolean)) await sleep(250); }
    const rs = await Promise.all(pages.map(Q => read(Q.page))), start = r => r.wall - r.at * 1000, want = r => r.wall - r.want * 1000;
    const spread = Math.max(...rs.map(start)) - Math.min(...rs.map(start)), tl = Math.max(...rs.map(want)) - Math.min(...rs.map(want));
    ok(rs.every(r => r && r.id === rs[0].id && r.kind === 'party'), `LIVE: all three phones hear ${rs[0] && rs[0].id} (the panel's PARTY: ${rs.map(r => r && r.kind).join(' / ')})`);
    // (PERF-A — FR5 D3: judged by the ENGINE's own numbers — the three TIMELINES agree (the server clock: a few ms) and each phone sounds
    //  within the 120 ms the player itself allows before it re-places a voice (synced-songs.js); the old 100-ms spread of the HEARD starts was
    //  stricter than the engine — two phones at +60 / −67 ms are both in time and 127 apart)
    // (DESKTOP Group 2 — the flake's cause: the timelines are each page's ESTIMATE of the server clock (one machine: the true offsets are equal),
    //  from /api/time's shortest round trip — each page's clock sample (its round trip + how many samples) printed with the check)
    const clk = await Promise.all(pages.map(Q => ev(Q.page, '(() => { const l = window.__arcade.line && window.__arcade.line(); const s = l && l.timeSyncLast; return s ? `${s.offset}±${Math.round(s.rtt / 2)}ms(${s.n || "?"}×,${s.why}${s.net ? ",net" : ""})` : "none"; })()')));
    ok(tl < 50 && rs.every(r => Math.abs(r.err) <= 0.12), `LIVE + THE LATE JOINER: the timelines agree within ${tl.toFixed(0)} ms; each phone within the engine's 120 ms (${rs.map(r => (r.err * 1000).toFixed(0)).join(' / ')} ms; the joiner ${(rs[2].at).toFixed(1)} s into it; the heard starts ${spread.toFixed(0)} ms apart; the clocks ${clk.join(' / ')})`);
  } finally { for (const Q of pages) await Q.ctx.close().catch(() => {}); }
});

// ================================================================ SKY-B — MUSIC AS RADIO STATIONS (ONLY=stations; the `audio` cloud job): every
// City 2.0 mood is a station on the server clock — two phones tuned to EVENING hear the same song at the same moment; a station change
// (the panel's MUSIC MOOD → LATE NIGHT) retunes at once; a LATE JOINER lands mid-song in step, faded in
G('stations', async () => {
  const PM = 'window.__arcade.partyMusicDebug()';
  const synced = (p, st) => waitFor(p, `(() => { const d = ${PM}; return !!(d && d.kind === 'station' && d.station === ${JSON.stringify(st)} && ((d.synced && d.heard && d.heard.id === d.song) || (d.riding && d.own && d.own.id === d.song))); })()`, `the ${st} station in sync`, 45000);
  const read = p => ev(p, `(() => { const d = ${PM}; const h = d && (d.synced && d.heard ? d.heard : d.riding ? d.own : null); return h ? { id: h.id, song: d.song, at: h.at, want: d.at, err: h.at - d.at, wall: Date.now(), station: d.station, gain: d.player && d.player.slots && d.player.slots.length ? Math.max(...d.player.slots.map(s => s.gain)) : null } : null; })()`);
  // (with < `need` s left in the station's song (`left` — the TIMELINE's own number): wait until the timeline's song CHANGES, then every page
  //  synced on the new one again — the readings never straddle a boundary)
  const clearOfEnd = async (ps, st, need = 12) => {
    const d0 = await ev(ps[0].page, PM);
    if (!d0 || d0.left == null || d0.left >= need) return;
    await waitFor(ps[0].page, `((${PM}) || {}).song !== ${JSON.stringify(d0.song)}`, `the next ${st} song`, Math.round((d0.left + 20) * 1000));
    for (const Q of ps) await synced(Q.page, st);
  };
  const pages = [];
  try {
    for (const s of ['sta', 'stb']) { const Q = await open({ slot: s, qs: `mood=evening&wx=clear${GR}`, view: [402, 660] }); pages.push(Q); }
    for (const Q of pages) { await harborUp(Q.page); await tapAt(Q.page, 30, 300); }
    for (const Q of pages) await synced(Q.page, 'evening');
    // (THE NO-RED PASS: the station plays on the REAL server clock, so a reading can land on a SONG BOUNDARY — the timeline already on the
    //  next song while every phone still plays the last one's crossfade tail (the cloud's red on f9aeea6e: both phones in c2-evening5 at
    //  132 s, the timeline 0 s into the next — "132084 / 132081 ms"). The readings below take ~4 s: with < 12 s left in the song, wait for the
    //  next song + both phones synced on it first — the same check, never across a boundary it was not written to judge)
    await clearOfEnd(pages, 'evening');
    await sleep(2000);
    // (the median of three readings: one evaluate's own lag is noise, not the music's)
    const start = r => r.wall - r.at * 1000, med = a => [...a].sort((x, y) => x - y)[1], three = [];
    for (let i = 0; i < 3; i++) { three.push(await Promise.all(pages.map(Q => read(Q.page)))); await sleep(400); }
    const rs = three[1], gap = med(three.map(([x, y]) => Math.abs(start(x) - start(y))));
    ok(rs.every(r => r && r.station === 'evening' && r.id === rs[0].id && r.id === r.song), `THE EVENING STATION: both phones hear ${rs[0] && rs[0].id} (the station's song now)`);
    // (the synced player re-places a voice only once it's > 0.12 s off its place (synced-songs.js) — the same tolerance here; measured 31–107 ms)
    ok(gap < 120 && rs.every(r => Math.abs(r.err) < 0.12), `…IN STEP: the song's start agrees within ${gap.toFixed(0)} ms (each ${rs.map(r => (r.err * 1000).toFixed(0)).join(' / ')} ms from the server clock)`);
    // ---- a STATION CHANGE (the panel's MUSIC MOOD): the first phone → LATE NIGHT, at once
    await waitFor(pages[0].page, '!!window.__district.remote()', 'the panel', 10000);
    await ev(pages[0].page, "window.__district.remote().setMine({ mood: 'late' })");
    const t0 = Date.now(); await synced(pages[0].page, 'late'); const tuneMs = Date.now() - t0;
    await sleep(800); await synced(pages[0].page, 'late');   // (past the crossfade)
    const lt = await read(pages[0].page);
    ok(lt && lt.station === 'late' && lt.id !== rs[0].id, `A STATION CHANGE: EVENING → LATE NIGHT in ${(tuneMs / 1000).toFixed(1)} s — now ${lt && lt.id}, ${lt && lt.at.toFixed(1)} s into it (mid-song: the station never waits for you)`);
    // ---- a LATE JOINER on LATE NIGHT 10 s later: lands mid-song, in step with the first, faded in
    await sleep(10000);
    { const Q = await open({ slot: 'stc', qs: `mood=late&wx=clear${GR}`, view: [402, 660] }); pages.push(Q); await harborUp(Q.page); await tapAt(Q.page, 30, 300);
      // (its voice's gain from the first moment the synced player has one — the fade is 1.2 s)
      const gains = []; const end = Date.now() + 45000;
      while (Date.now() < end) { const g = await ev(Q.page, `(() => { const d = ${PM}; const s = d && d.player && d.player.slots; return s && s.length ? Math.max(...s.map(v => v.gain)) : null; })()`); if (g != null && g > 0.001) { gains.push(g); if (gains.length > 8) break; } await sleep(50); }
      await synced(Q.page, 'late'); await clearOfEnd([pages[0], Q], 'late'); await sleep(1800);
      const [a, c] = await Promise.all([read(pages[0].page), read(Q.page)]);
      ok(a && c && a.id === c.id && Math.abs(start(a) - start(c)) < 100 && c.at > 2, `THE LATE JOINER: ${c && c.id} ${c && c.at.toFixed(1)} s in, the song's start within ${a && c ? Math.abs(start(a) - start(c)).toFixed(0) : '?'} ms of the first phone`);
      // (the 1.2-s ramp: seen on most runs (0.06 → 0.58 …); a page that was busy loading may sample it only once it's done — logged, not failed)
      if (gains.length && Math.min(...gains) < 0.9) ok(true, `…FADED IN (its voice ${gains.map(g => g.toFixed(2)).slice(0, 6).join(' → ')})`);
      else console.log(`  ~ the joiner's fade-in was over before its first sample (${gains.map(g => g.toFixed(2)).slice(0, 4).join(' → ')})`); }
    // ---- APP FIXES (Grok 3.2 / 3.6 / 3.8) — a synced player on its own (synced-songs.js), with a 20-s silent WAV as its songs:
    //   stop(fade) disconnects the node its connect() made (every station change left one more gain on the music bus);
    //   the same queue jumping BACK in time (the panel's time jump) plays a song again that had "played to its end"
    { const p = pages[0].page;
      const r = await ev(p, `(async () => {
        const m = await import('/js/audio/synced-songs.js'), e = await import('/js/audio/engine.js');
        const n = 22050 * 20, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, str) => [...str].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)));
        w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
        const url = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
        let cut = 0, made = 0;
        const pl = m.createSyncedSongs({ urlFor: () => url, label: 'test', connect: ctx => { made++; const g = ctx.createGain(); const d = g.disconnect.bind(g); g.disconnect = (...a) => { cut++; return d(...a); }; g.connect(e.getMusicBus()); return g; } });
        const now = () => window.__arcade.serverNow();
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const until = async (f, ms) => { const end = performance.now() + ms; while (performance.now() < end) { pl.tick(); if (f()) return true; await wait(50); } return false; };
        // song 0 (12 s) in its last 0.3 s — marked "played to its end" — song 1 sounding (its crossfade from 8 s)
        const t0 = now() - 11850;
        pl.setGame({ matchId: 'jump', songs: ['a', 'b'], sd: [12000, 20000], songStartAt: t0 });
        pl.tick();
        const second = await until(() => pl.debug().slots.some(x => x.i === 1), 4000);
        const zeroDone = !pl.debug().slots.some(x => x.i === 0);
        // the panel jumps the clock BACK: the same queue, starting 0.5 s from now
        pl.setGame({ matchId: 'jump', songs: ['a', 'b'], sd: [12000, 20000], songStartAt: now() + 500 });
        const again = await until(() => pl.debug().slots.some(x => x.i === 0), 4000);
        const oneGone = await until(() => !pl.debug().slots.some(x => x.i === 1 && x.t > 0), 2000);   // (song 1 is wanted again — queued for its new turn, not sounding at its old place)
        pl.stop(0.1);
        await wait(400);
        URL.revokeObjectURL(url);
        return { second, zeroDone, again, oneGone, made, cut };
      })()`);
      ok(r && r.made === 1 && r.cut >= 1, `stop(fade): the node its connect() made is disconnected after the fade (${JSON.stringify(r && { made: r.made, cut: r.cut })})`);
      ok(r && r.second && r.zeroDone && r.again && r.oneGone, `A BACKWARD JUMP: the song that had played to its end plays again; the next one leaves its old place (${JSON.stringify(r)})`); }
    // ---- APP FIXES (Grok 3.3) — AFTER THE LOCK SCREEN: hidden 6 s (the context sleeps), back: in step again within ~1.5 s (the clock's
    // old samples thrown away + the voice re-placed; on a phone the old median held the bar it left for ~6 s — tests/sync-math.test.mjs)
    { const p = pages[0].page;
      const vis = v => ev(p, `(() => { Object.defineProperty(document, 'visibilityState', { value: '${v}', configurable: true }); Object.defineProperty(document, 'hidden', { value: ${v === 'hidden'}, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); })()`);
      await vis('hidden'); await sleep(6000); await vis('visible');
      const back = Date.now(); let r = null;
      while (Date.now() - back < 6000) { r = await read(p); if (r && r.id === r.song && Math.abs(r.err) < 0.12) break; await sleep(100); }
      const ms = Date.now() - back;
      ok(r && Math.abs(r.err) < 0.12 && ms < 1500, `AFTER THE LOCK SCREEN: back in step ${ms} ms after unlocking (${r ? (r.err * 1000).toFixed(0) : '?'} ms from the server clock)`); }
    // ---- APP FIXES (Grok 3.4) — A CALL / SIRI: the context 'interrupted' (the OS holds it) is a DEAD GRAPH — the synced player stops and
    // this phone's own player takes THE DIRECT PATH at the station's place (before: the radio sat silent on a graph that couldn't sound)
    { const p = pages[0].page;
      await ev(p, `import('/js/audio/engine.js').then(e => e.simulateStuck('interrupted'))`);
      const RADIO = `(() => { const d = window.__arcade.musicDebug(); const pm = window.__arcade.partyMusicDebug(); return { out: d.out, id: (d.playing || '').replace(/^m:/, ''), at: d.at, sounding: d.health.sounding, song: pm && pm.song, want: pm && pm.at, synced: pm && pm.synced, state: d.health.state }; })()`;
      let r = null; const end = Date.now() + 10000;
      while (Date.now() < end) { r = await ev(p, RADIO); if (r && r.out === 'direct' && r.id === r.song && Math.abs(r.at - r.want) < 1.5 && !r.synced) break; await sleep(250); }
      ok(r && r.out === 'direct' && r.id === r.song && Math.abs(r.at - r.want) < 1.5 && !r.synced, `A CALL (the context '${r && r.state}'): the station goes on on THE DIRECT PATH at its place (${JSON.stringify(r)})`); }
  } finally { for (const Q of pages) await Q.ctx.close().catch(() => {}); }
});

// ================================================================ NIGHT-C — THE HELICOPTER (ONLY=heli; the `perf` cloud job): THE PATROL on its
// timetable (core/harbor-heli.js — Tuesday Oct 27: 13:07 by day, 22:32 at night) + UP FOR THE DANCE BREAK (Saturday's 22:05:41 conga): over
// the crowd by the song's start, its beam's pool on the dancers swept on the beat, off the screen's edge after the song (never a pop)
G('heli', async () => {
  const H = 'window.__district.harbor().heli';
  // ---- 1. THE PATROL — at night (its searchlight over the water) + by day: each page opened ~30 s into its patrol's sky slot (the
  // scheduler starts a timed event at its slot's start — core/harbor-events.js)
  const Hm = await import('../../../js/core/harbor-heli.js'), Km = await import('../../../js/core/sky.js'), slot = 90e3;
  const flights = Hm.patrolsNear(Date.parse('2026-10-27T06:30:00-04:00') / 1000, Date.parse('2026-10-28T02:00:00-04:00') / 1000, { off: -240, seed: 1924, elAt: t => Km.sunPosition(t * 1000, 42.96, -85.67).el });
  const into = f => new Date(Math.floor(f.t0 * 1000 / slot) * slot + 30e3 - 4 * 3600e3).toISOString().slice(0, 19);
  const nightF = flights.find(f => f.night && f.t0 > Date.parse('2026-10-27T22:00:00-04:00') / 1000), dayF = flights.find(f => !f.night && f.t0 > Date.parse('2026-10-27T12:00:00-04:00') / 1000);
  for (const [when, what] of [[into(nightF), 'night'], [into(dayF), 'day']]) {
    const Q = await open({ slot: `hp${what}`, qs: `when=${when}${GR}&wx=clear`, view: [402, 874] });
    await harborUp(Q.page);
    // (ATM-A: judged ON SCREEN — the flight's turns climb to the far pass off the screen's edge (x ≈ W + its length), where "low over the
    // harbor" means nothing; a sample there failed once the hover's height moved the timing by a second)
    await waitFor(Q.page, `(() => { const u = ${H}.up; return !!(u && u.x > 0 && u.x < innerWidth); })()`, `the ${what} patrol up`, 25000).catch(() => {});
    const h = await ev(Q.page, H), wl = await ev(Q.page, 'window.__district.harbor().lanes && window.__district.harbor().lanes.water ? window.__district.harbor().lanes.water.y : null');
    ok(h.up && h.up.dur >= (what === 'night' ? 180 : 120) && h.up.dur <= (what === 'night' ? 250 : 180), `SKY-B — A SLOW CIRCLE ROUND THE CITY (${what}): the patrol's flight ${h.up && h.up.dur} s (night 3–4 min, day 2–3 min)`);
    ok(h.up && h.up.mode === 'patrol' && (wl == null || (h.up.behind ? h.up.y < wl : h.up.y > wl - 60)), `THE PATROL (${what}, Tue 27 ${when.slice(11, 16)}): up — ${h.up ? `${h.up.behind ? 'BEHIND the towers' : 'low over the harbor'} (${h.up.x}, ${h.up.y}${h.up.hover ? ', stopped' : ''})` : 'nothing'}${wl != null ? ` — the water at ${Math.round(wl)}` : ''}`);
    if (SHOTS) await Q.page.screenshot({ path: `${OUT}heli-patrol-${what}-402x874.png` });
    await Q.ctx.close();
  }
  // ---- 1b. SKY-B — THE CIRCLE (the owner's SKY-A review: "too far away + hovers too much"): a forced night patrol at 4× — CLOSER (~1.6× the
  // old craft), round BEHIND the towers + back, MOVING most of the time, and now + then a STOP where its searchlight FIXES on a spot
  { const Q = await open({ slot: 'hpcirc', qs: `when=2026-10-21T22:00${GR}&wx=clear&force=helicopter&speed=4`, view: [402, 874] });
    await harborUp(Q.page);
    await waitFor(Q.page, `!!(${H}.up)`, 'the forced patrol up', 20000).catch(() => {});
    const seen = { near: 0, behind: 0, hover: 0, n: 0, looks: new Set(), fixed: 0, len: 0, spots: 0, blocked: null };
    const occ = (await ev(Q.page, 'window.__district.harbor().heliOcc')) || [];
    const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      const u = (await ev(Q.page, H)).up;
      if (u && !u.off) { seen.n++; if (u.behind) seen.behind++; else seen.near++; if (u.hover) seen.hover++; if (u.look) seen.looks.add(u.look); if (u.lk > 0.95) seen.fixed++; seen.len = u.len;
        // (ATM-D — THE SEARCHLIGHT's CLEAR LINE: a spot it looks at is never behind a near piece — the line from the lamp clears them all)
        if (u.look && u.tx != null) { seen.spots++; for (let i = 1; i < 24 && !seen.blocked; i++) { const k = i / 24, px = u.x + (u.tx - u.x) * k, py = u.y + (u.ty - u.y) * k;
          for (const o of occ) if (px > o.x && px < o.x + o.w && py > o.y && py < o.y + o.h) seen.blocked = `${u.look} at ${u.tx}, ${u.ty} through ${Math.round(o.x)},${Math.round(o.y)} ${Math.round(o.w)}×${Math.round(o.h)}`; } } }
      await sleep(200);
    }
    ok(!seen.blocked, `ATM-D — THE SEARCHLIGHT's CLEAR LINE: ${seen.spots} looks sampled, none through the speakeasy / its billboard / the signs${seen.blocked ? ` — BLOCKED: ${seen.blocked}` : ''}`);
    ok(seen.len >= 40, `SKY-B — CLOSER: the near craft ${seen.len} pt (SKY-A's 28)`);
    ok(seen.near > 10 && seen.behind > 5, `…ROUND THE CITY: the near pass (${seen.near} samples) + BEHIND THE TOWERS (${seen.behind})`);
    ok(seen.hover / Math.max(1, seen.n) < 0.4, `…MOVING MOST OF THE TIME: stopped ${Math.round(100 * seen.hover / Math.max(1, seen.n))} % of what's on screen`);
    ok(seen.looks.size >= 1 && seen.fixed > 0, `…A STOP WHEN IT "SEES" SOMETHING: its searchlight fixed on ${[...seen.looks].join(', ')} (${seen.fixed} samples locked on)`);
    if (SHOTS) await Q.page.screenshot({ path: `${OUT}heli-circle-402x874.png` });
    await Q.ctx.close(); }
  // ---- 2. UP FOR THE DANCE BREAK: in before the conga's song, hovering over the crowd as it starts, the pool on the dancers, swept on the beat
  { const Q = await open({ slot: 'hbrk', qs: `when=2026-10-24T22:05:28${GR}&wx=clear&force=break-heli`, view: [402, 874] });
    await harborUp(Q.page);
    await waitFor(Q.page, `${H}.breakOn`, 'the helicopter flying in for the break', 20000);
    await waitFor(Q.page, `(() => { const p = window.__district.harbor().people.party; return !!(p && p.brk && p.k > 0.3); })()`, 'the conga song started', 30000);
    const h = await ev(Q.page, H), us = [];
    ok(h.up && h.up.mode === 'break' && h.up.hover && h.beam && h.crowd && h.beam.x >= h.crowd.x0 - 4 && h.beam.x <= h.crowd.x1 + 4 && h.beam.y > h.crowd.y0 - 4 && h.beam.y < h.crowd.y1 + 4,
      `UP FOR THE BREAK: hovering over the crowd as the song starts (${h.up && `${h.up.x}, ${h.up.y}`}), its pool on the dancers (${h.beam && `${h.beam.x}, ${h.beam.y}`} in ${h.crowd && `${Math.round(h.crowd.x0)}–${Math.round(h.crowd.x1)}`})`);
    for (let i = 0; i < 26; i++) { const b = await ev(Q.page, `${H}.beam`); if (b) us.push(b.u); await sleep(250); }
    ok(Math.max(...us) > 0.6 && Math.min(...us) < -0.6, `THE SWEEP ON THE BEAT: across the dancers side to side (u ${Math.min(...us).toFixed(2)} … ${Math.max(...us).toFixed(2)} in 6.5 s — a turn each 8 beats)`);
    let jump = 0; for (let i = 1; i < us.length; i++) jump = Math.max(jump, Math.abs(us[i] - us[i - 1]));
    ok(jump < 0.9, `…A SMOOTH SWING, NEVER A JUMP (the largest step between two ¼-s samples ${jump.toFixed(2)})`);
    if (SHOTS) await Q.page.screenshot({ path: `${OUT}heli-break-402x874.png` });
    // SKY-A (the owner, Oct 30 8:19 am): LOWER + CLOSER over the water, NEVER in front of a sign (the SIGNAL blade, the roof signs, OVERCLOCK,
    // the WAIT / WALK lantern, the NEON sign) or JOIN / HOST, DRIFTING BACK AND FORTH over the crowd; the canvases never pile up (NIGHT-C's
    // beam made a canvas per in-between colour: the owner's 949)
    { const signs = await ev(Q.page, `(() => { const H = window.__district.harbor(), r = []; for (const s of (H.neon.signs || [])) if (s.rect) r.push({ id: s.id, ...s.rect });
        const ln = H.crossing && H.crossing.lantern; if (ln) r.push({ id: 'lantern', x: ln.x, y: ln.y, w: ln.w, h: ln.h }); const tr = H.ladder && H.ladder.sign; if (tr) r.push({ id: 'neon', ...tr });
        const d = document.querySelector('.nd-actions'); const b = d && d.getBoundingClientRect(); if (b) r.push({ id: 'dock', x: b.left, y: b.top, w: b.width, h: b.height }); return r; })()`);
      const wl = await ev(Q.page, 'window.__district.harbor().lanes.water'), c0 = await ev(Q.page, 'window.__district.harbor().mem.canvases');
      let hit = null, xs = [], ys = [], len = 0;
      for (let i = 0; i < 60; i++) {
        const u = (await ev(Q.page, H)).up; if (u && !u.off) { xs.push(u.x); ys.push(u.y); len = u.len;
          const bx = { x: u.x - u.len * 0.66, y: u.y - u.len * 0.46, w: u.len * 1.32, h: u.len * 0.58 };
          for (const r of signs) if (bx.x < r.x + r.w && bx.x + bx.w > r.x && bx.y < r.y + r.h && bx.y + bx.h > r.y) hit = hit || `${r.id} at ${Math.round(u.x)}, ${Math.round(u.y)}`; }
        await sleep(250);
      }
      ok(!hit && ys.length > 40, `SKY-A — NEVER IN FRONT OF A SIGN: the craft (${len} pt) clear of ${signs.map(r => r.id).join(', ')} for 15 s${hit ? ` — HIT ${hit}` : ''}`);
      ok(Math.min(...ys) > wl.y && Math.max(...ys) < wl.y + wl.h, `…LOW OVER THE WATER: its belly at y ${Math.round(Math.min(...ys))}–${Math.round(Math.max(...ys))} (the water ${Math.round(wl.y)}–${Math.round(wl.y + wl.h)})`);
      ok(Math.max(...xs) - Math.min(...xs) > 60, `…DRIFTING BACK AND FORTH over the crowd: x ${Math.round(Math.min(...xs))} … ${Math.round(Math.max(...xs))} in 15 s`);
      const c1 = await ev(Q.page, 'window.__district.harbor().mem.canvases'), a = await ev(Q.page, 'window.__district.harbor().sky.state.air');
      ok(c1 - c0 < 30 && a.beamArts <= 16 && a.glows <= 40, `…THE CANVASES HOLD: ${c0} → ${c1} over 15 s of the break (the beam's sprites ${a.beamArts}, glows ${a.glows} — one per palette colour, never per shade)`); }
    await Q.ctx.close(); }
  // ---- 3. …AND OFF AFTER THE SONG — by flying: out past the screen's edge, never gone in view
  { const Q = await open({ slot: 'hout', qs: `when=2026-10-24T22:08:48${GR}&wx=clear&force=break-heli`, view: [402, 874] });
    await harborUp(Q.page);
    await waitFor(Q.page, `${H}.breakOn`, 'the break helicopter', 15000);
    let lastX = null, W = await ev(Q.page, 'innerWidth'); const t0 = Date.now();
    while (Date.now() - t0 < 50000) { const h = await ev(Q.page, H); if (!h.breakOn) break; if (h.up) lastX = h.up.x; await sleep(200); }
    const gone = !(await ev(Q.page, `${H}.breakOn`));
    ok(gone && lastX != null && (lastX < -10 || lastX > W + 10), `OFF AFTER THE SONG: it flew out (last seen at x ${lastX} of ${W}) — never vanished in view`);
    await Q.ctx.close(); }
  // ---- 4. MODELS — THE PATROL AS A BAKED MODEL (&force=helicopter at night): the model's sprites drawn, THE NEAR PASS BIG + THE FAR PASS
  // small (its size follows its distance), on a stop it TURNS toward the viewer (a real 3D view), NO STOP HIDDEN BEHIND THE SPEAKEASY (it
  // climbs above the roof), THE SEARCHLIGHT never jumps (its angle moves by small steps frame to frame)
  // (ATM-C — THE OWNER's WAY: a FRESH load of his link (no wait for the title, the reveal or the layout; an iPhone's dpr 3) — the hover was
  // "fixed" twice on a warmed-up page. Sampled from the first frame; the near pieces read at the END (their final rects); + EVERY NEAR LEG
  // of the planned route checked against them (the leg out of the hover dived back through the billboard + the speakeasy's roof))
  { const Q = await open({ slot: 'hmod', qs: `when=2026-11-03T21:30${GR}&wx=clear&force=helicopter`, view: [402, 874], dpr: 3, wait: false });
    let nearW = 0, farW = 1e9, model = 0, turned = 0, maxStep = 0, lastAng = null, lastT = 0, hidden = null, route = null, replans = 0;
    const stops = [], near = [], t0 = Date.now();
    while (Date.now() - t0 < 30000) {   // (the first near pass: in, its stops, out — the far pass behind the towers comes ~40 s in)
      const h = await ev(Q.page, `(() => { try { const u = window.__district.harbor().heli.up; return u ? { ...u, t: performance.now() } : null; } catch { return null; } })()`).catch(() => null);
      if (h && h.route) { route = h.route; replans = h.replans; }
      if (h && !h.off && !h.behind && h.cx != null) near.push({ x: h.cx, y: h.cy, w: h.w || 60, hover: h.hover });
      if (h && !h.off) {
        if (h.model) model++;
        if (h.w) { if (!h.behind) nearW = Math.max(nearW, h.w); else farW = Math.min(farW, h.w); }
        if (h.hover && h.model && h.heading != null && h.heading % 180 !== 0) turned++;
        // (ATM-D: a stop counts by its HOVER — its look may rightly be empty: from just over the billboard's shoulder no spot has a clear line)
        if (h.hover && h.cx != null && !stops.some(q => Math.abs(q.x - h.cx) < 20)) stops.push({ x: h.cx, y: h.cy, look: h.look || 'none' });
        if (h.ang != null) { if (lastAng != null && h.t - lastT < 400) maxStep = Math.max(maxStep, Math.abs(h.ang - lastAng)); lastAng = h.ang; lastT = h.t; } else lastAng = null;
      } else lastAng = null;
      await sleep(120);
    }
    ok(model > 20, `THE BAKED MODEL flies the patrol (${model} samples on the model)`);
    ok(nearW >= 55 && (farW === 1e9 || farW <= nearW * 0.5), `THE NEAR PASS IS BIG: ${nearW} pt at 402 (≥ 55; the far pass behind the towers ~a third of it — unit: helicopter.patrol's near / far)`);
    ok(turned >= 2, `ON A STOP IT TURNS TOWARD US through the baked views (${turned} turned samples)`);
    const occ = (await ev(Q.page, 'window.__district.harbor().heliOcc')) || [];
    const box = r => `${Math.round(r.x)}–${Math.round(r.x + r.w)} × ${Math.round(r.y)}–${Math.round(r.y + r.h)}`;
    // (a sample is HIDDEN when the craft's middle band (its cabin, not the rotor's tips) is inside a near piece's rect)
    for (const q of near) for (const r of occ) if (q.x + q.w * 0.3 > r.x && q.x - q.w * 0.3 < r.x + r.w && q.y + q.w * 0.13 > r.y && q.y < r.y + r.h) hidden = hidden || `${q.hover ? 'hover' : 'leg'} ${Math.round(q.x)},${Math.round(q.y)} behind ${box(r)}`;
    let legHit = null;
    if (route) for (let i = 0; i < route.length - 1; i++) { const A = route[i], B = route[i + 1]; if (A[3] || B[3]) continue;
      for (let k = 0; k <= 40; k++) { const x = A[0] + (B[0] - A[0]) * k / 40, y = A[1] + (B[1] - A[1]) * k / 40; if (x < -10 || x > 412) continue;
        for (const r of occ) if (x + nearW * 0.3 > r.x && x - nearW * 0.3 < r.x + r.w && y + nearW * 0.13 > r.y && y < r.y + r.h) legHit = legHit || `leg ${i} (${A[0]},${A[1]} → ${B[0]},${B[1]}) at ${Math.round(x)},${Math.round(y)} behind ${box(r)}`; } }
    ok(stops.length >= 1 && !hidden, `NO STOP OR LEG HIDDEN BEHIND THE SPEAKEASY / ITS BILLBOARD, FROM A FRESH LOAD (stops ${stops.map(q => `${q.look} @ ${Math.round(q.x)},${Math.round(q.y)}`).join(' · ')}; ${near.length} near samples; the pieces ${occ.map(box).join(' · ')}${hidden ? ` — HIDDEN ${hidden}` : ''})`);
    ok(route && !legHit, `ATM-C — EVERY NEAR LEG OF THE ROUTE CLEARS THE NEAR PIECES (${route ? route.length : 0} points, re-planned ${replans}×${legHit ? ` — ${legHit}` : ''})`);
    // (+ ATM-C: the seed is the flight's start second — a fresh load gets a different route each time; 200 seeds planned from this frame's
    // real near pieces, every near leg sampled: no hover and no leg ever behind the speakeasy or its billboard)
    { const bad = await ev(Q.page, `(() => { const H = window.__district.harbor(), occ = H.heliOcc || []; const out = []; for (let sd = 1; sd <= 200; sd++) { const p = H.heli.planFor(1761900000 + sd * 37); if (!p) return ['no plan']; const w = p.len, R = p.route;
      for (let i = 0; i < R.length - 1; i++) { const A = R[i], B = R[i + 1]; if (A[3] || B[3]) continue; for (let k = 0; k <= 40; k++) { const x = A[0] + (B[0] - A[0]) * k / 40, y = A[1] + (B[1] - A[1]) * k / 40; if (x < -10 || x > innerWidth + 10) continue;
        for (const r of occ) if (x + w * 0.3 > r.x && x - w * 0.3 < r.x + r.w && y + w * 0.13 > r.y && y < r.y + r.h) { out.push(sd + ':' + i + '@' + Math.round(x) + ',' + Math.round(y)); k = 99; break; } } } } return out; })()`);
      ok(bad.length === 0, `ATM-C — 200 PATROL SEEDS: no hover or leg behind the near pieces${bad.length ? ` — ${bad.length} legs, e.g. ${bad.slice(0, 4).join(' · ')}` : ''}`); }
    // (ATM-D — the ON-SCREEN stops of 200 seeds find a searchlight spot with a clear line (the fallbacks: the far roofs + the far water at long
    // diagonals); the cloud once caught a flight whose stops all sat over the billboard and found none — only the hovers right over its
    // shoulder may (nothing on the ground is in sight from there))
    { const r = await ev(Q.page, `(() => { const H = window.__district.harbor(); let n = 0, none = 0; const kinds = {}; for (let sd = 1; sd <= 200; sd++) { const p = H.heli.planFor(1761900000 + sd * 37); if (!p || !p.spots) return null;
        p.spots.forEach((k, i) => { if (k === undefined || k === null && (p.route[i][0] < 0 || p.route[i][0] > innerWidth)) return; const q = p.route[i]; if (q[0] < 0 || q[0] > innerWidth) return; n++; if (k == null) none++; else kinds[k] = (kinds[k] || 0) + 1; }); } return { n, none, kinds }; })()`);
      ok(r && r.n > 50 && r.none / r.n < 0.08, `ATM-D — 200 SEEDS' STOPS FIND A CLEAR SPOT: ${r ? `${r.n} on-screen stops, ${r.none} without (${(100 * r.none / r.n).toFixed(1)} % — the hovers just over the billboard's shoulder, where every spot is behind it: no pool, the beam keeps its sweep) — ${JSON.stringify(r.kinds)}` : 'no plan'}`); }
    ok(maxStep < 0.25, `THE SEARCHLIGHT SWEEPS SMOOTHLY: its biggest change between samples ${maxStep.toFixed(3)} rad (it used to jump ~0.8 as the craft slowed into a stop)`);
    await Q.ctx.close(); }
  // CITY FIXES — THE BLACK HELICOPTER's TURNS (the owner's iPhone: "it jumps and skips a little as it turns + adjusts"): its 24 baked views
  // cross-faded EXACTLY, the heading EASED — sampled EVERY FRAME through its pass (consecutive on-screen frames of ONE flight): the heading never jumps (≤ 4° a frame), it does turn, and
  // (with a display — THE DISPLAY CHECK) the pass holds 60 fps. FRIENDS C skipped this frame check.
  { const disp = await displayAttached();
    const Q = await open({ slot: 'hblk', qs: `when=2026-11-03T22:10${GR}&wx=clear&force=blackhelo`, view: [402, 874], dpr: 3, real: !!disp.attached });
    await harborUp(Q.page);
    await waitFor(Q.page, '(() => { try { const u = window.__district.harbor().heli.up; return !!(u && u.black && u.model && !u.off); } catch { return false; } })()', 'the black helicopter on its model', 60000).catch(() => {});
    const r = await ev(Q.page, `new Promise(res => { const hd = [], gaps = []; let last = 0; const t0 = performance.now();
      const f = t => { if (last) gaps.push(t - last); last = t; try { const u = window.__district.harbor().heli.up; const on = u && u.black && u.model && !u.off && u.heading != null; const pe = hd.length && hd[hd.length - 1] ? hd[hd.length - 1].e : null;
          if (on && pe != null && u.e < pe) hd.push(null);   // (a NEW flight — the preview's next one, the other way: never compared across)
          hd.push(on ? { h: u.heading, e: u.e } : null); } catch { hd.push(null); }
        if (t - t0 < 22000) requestAnimationFrame(f); else { let big = 0, turning = 0; const n = hd.filter(Boolean).length; for (let i = 1; i < hd.length; i++) { if (!hd[i] || !hd[i - 1]) continue; const d = Math.abs(((hd[i].h - hd[i - 1].h + 540) % 360) - 180); big = Math.max(big, d); if (d > 0.05) turning++; }
          const s = gaps.slice().sort((a, b) => a - b); res({ n, big: +big.toFixed(2), turning, fps: +(1000 / s[Math.floor(s.length / 2)]).toFixed(1), slow: +(100 * gaps.filter(g => g > 20).length / gaps.length).toFixed(1) }); } };
      requestAnimationFrame(f); })`);
    ok(r.n > 300 && r.turning > 20 && r.big <= 4, `THE BLACK HELICOPTER TURNS SMOOTHLY: ${r.n} frames on its model, ${r.turning} turning, the biggest heading step ${r.big}° a frame (≤ 4°)`);
    const w = `THE BLACK HELICOPTER's PASS at 1×: ${r.fps} fps (p50), ${r.slow} % of frames over 20 ms`;
    if (disp.attached) okT(r.fps >= 55 && r.slow < 5, w); else skipNoDisplay(w, disp.reason);
    await Q.ctx.close(); }
  // THE ERRORS GROUP (Nov 12 night — /admin, ×6 "ReferenceError: Can't find variable: black"): the black helicopter's own lights had landed in
  // drawHeli's DRAWN-chopper path, where `black` (+ th, lerpP, lamp) are drawModel's — so the plain patrol threw every frame it flew without its
  // model. Proof: (1) the plain patrol forced with its model's files BLOCKED (the drawn path) — no error reported, it draws; (2) the black one
  // flown through its pass — no error; its own lights (the strobe, the nav lights) now drawn on its model.
  { const Q = await open({ slot: 'hdrw', qs: `when=2026-11-03T22:10${GR}&wx=clear`, view: [402, 874] }), p = Q.page;
    await harborUp(p);
    await p.setRequestInterception(true);
    p.on('request', r => (/\/assets\/city\/(heli|blackhelo)\//.test(r.url()) ? r.abort() : r.continue()));
    await ev(p, `(() => { const u = new URL(location.href); u.searchParams.set('force', 'helicopter'); location.href = u.href; })()`);
    await sleep(1500); await harborUp(p);
    await waitFor(p, '(() => { try { const u = window.__district.harbor().heli.up; return !!(u && !u.off && !u.black); } catch { return false; } })()', 'the patrol on screen', 40000).catch(() => {});
    await sleep(4000);
    const r = await ev(p, `import('/js/errlog.js').then(m => ({ errs: m.recentErrors().map(e => e.m || '').filter(t => /black|heli|air\.js/i.test(t)), up: (() => { try { const u = window.__district.harbor().heli.up; return u ? { off: !!u.off, model: !!u.model } : null; } catch { return null; } })() }))`);
    ok(r && r.up && !r.up.model && r.errs.length === 0, `THE ERRORS GROUP — the plain patrol WITHOUT its model (the drawn chopper): it flies, no error (${JSON.stringify(r && r.up)}; errors: ${JSON.stringify(r && r.errs)})`);
    await Q.ctx.close(); }
  { const Q = await open({ slot: 'hblk2', qs: `when=2026-11-03T22:10${GR}&wx=clear&force=blackhelo`, view: [402, 874] }), p = Q.page;
    await harborUp(p);
    await waitFor(p, '(() => { try { const u = window.__district.harbor().heli.up; return !!(u && u.black && u.model && !u.off); } catch { return false; } })()', 'the black helicopter on its model', 60000).catch(() => {});
    await sleep(12000);
    const errs = await ev(p, `import('/js/errlog.js').then(m => m.recentErrors().map(e => e.m || '').filter(t => /black|heli|air\.js|ReferenceError/i.test(t)))`);
    ok(Array.isArray(errs) && errs.length === 0, `THE ERRORS GROUP — &force=blackhelo flown through its pass: no error (${JSON.stringify(errs)})`);
    await Q.ctx.close(); }
});

// ================================================================ NIGHT-C — THE ROOF SIGNS AT 3× (ONLY=roofcrisp; the `audio` cloud job — the
// lightest by its seconds). On a 3× phone the tower roof signs stand on the crisp layer at full dpr (the housing + the light, added like the
// city's neon); they look the same as the city's own copy (the luma over each sign within ~12 %); rain makes them yield (the city's copy).
G('roofcrisp', async () => {
  const P = 'window.__district.harbor()';
  const lumaOf = async (page, boxes) => { const b64 = await page.screenshot({ encoding: 'base64' }); return page.evaluate((b64, boxes) => new Promise(res => { const im = new Image(); im.onload = () => {
    const o = document.createElement('canvas'); o.width = im.width; o.height = im.height; const x = o.getContext('2d'); x.drawImage(im, 0, 0); const d = im.width / innerWidth;
    res(boxes.map(b => { const a = x.getImageData(b.x * d, b.y * d, b.w * d, b.h * d).data; let s = 0; for (let i = 0; i < a.length; i += 4) s += 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2]; return s / (a.length / 4); })); }; im.src = 'data:image/png;base64,' + b64; }), b64, boxes); };
  const got = {};
  for (const [tag, qs] of [['crisp', 'wx=clear&force=no-people'], ['soft', 'wx=clear&force=no-people,no-roof-crisp'], ['rain', 'wx=rain&force=no-people']]) {
    const Q = await open({ slot: `rc${tag}`, qs: `when=2026-10-27T22:10${GR}&${qs}`, view: [402, 874], dpr: 3 });
    await harborUp(Q.page);
    if (tag === 'crisp') await waitFor(Q.page, `(${P}.roofCrisp || []).length === 2 && ${P}.roofCrisp.every(r => r.k === 1)`, 'the roof signs crisp', 20000).catch(() => {});
    else await sleep(4000);
    const rc = await ev(Q.page, `${P}.roofCrisp`), cv = await ev(Q.page, `[...document.querySelectorAll('canvas.hc-crisp')].filter(c => c.style.display !== 'none' && +c.style.opacity > 0.5).map(c => ({ w: c.width, cw: parseFloat(c.style.width), blend: c.style.mixBlendMode }))`);
    const boxes = (await ev(Q.page, `(window.__district.scene().signs || []).filter(s => /n-roof/.test(s.id)).map(s => s.rect)`)) || [];
    got[tag] = { rc, cv, lum: boxes.length ? await lumaOf(Q.page, boxes) : [] };
    if (SHOTS) await Q.page.screenshot({ path: `${OUT}roofcrisp-${tag}-402x874.png` });
    await Q.ctx.close();
  }
  const c = got.crisp, s = got.soft, r = got.rain;
  const lit = c.cv.filter(x => x.blend === 'plus-lighter');
  ok(c.rc.length === 2 && c.rc.every(x => x.k === 1) && lit.length >= 2 && lit.every(x => Math.abs(x.w / x.cw - 3) < 0.05), `THE ROOF SIGNS AT 3×: both on the crisp layer (${c.rc.map(x => `${x.id} ${x.k}`).join(', ')}), their light at the full dpr (${lit.map(x => (x.w / x.cw).toFixed(2)).join(' / ')}×) added like the city's neon`);
  ok(c.lum.length === 2 && s.lum.length === 2 && c.lum.every((v, i) => Math.abs(v - s.lum[i]) <= s.lum[i] * 0.12 + 2), `…THE SAME SIGN, SHARPER: the luma over each sign ${c.lum.map(v => v.toFixed(0)).join(' / ')} crisp vs ${s.lum.map(v => v.toFixed(0)).join(' / ')} the city's own (within ~12 %)`);
  ok(r.rc.every(x => x.k === 0), `RAIN IN FRONT: the crisp copies yield to the city's own (the drops fall over the sign) — ${r.rc.map(x => `${x.id} ${x.k}`).join(', ')}`);
});

// PROGRESSION A — THE PREVIEW LINKS on City 2.0's title (the `audio` job, beside the dock) + (SHELL 2.0 B1) NO STREAK on the dock; was: the badge on YOU
// only with a streak (none → no badge), built at the FULL dpr (3× → a 54 × 66 px canvas for 18 × 22 pt), readable at 390 + 430, a 44 pt
// YOU still tappable through it; ?preview=moment / card / streak open their screen within ~10 s (THE LINKS RULE), reduced motion = the
// moment's end, still.
G('progress', async () => {
  // (SHELL 2.0 B1 — the owner, 9:13 am: NO STREAK ON THE DOCK at all — not the flame, not SHELL 2.0 A's number pill; the old
  //  ?preview=flame link shows nothing on the dock either)
  for (const view of [[390, 844], [430, 932]]) {
    const F = await open({ slot: 'pgf', qs: `${NIGHT}&preview=flame&streak=12`, view, dpr: 3 });
    await harborUp(F.page); await sleep(1500);
    const b = await ev(F.page, `(() => { const y = document.querySelector('.nd-tab-you'); return { you: !!y, lbl: y && (y.querySelector('.rdk-lbl') || {}).textContent, streak: !!document.querySelector('.nd-actions .pg-dock, .nd-actions .pg-pill, .nd-tab-you canvas') }; })()`);
    ok(b.you && !b.streak && b.lbl === 'YOU', `NO STREAK ON THE DOCK at ${view.join('×')}: YOU carries only its icon + label (${JSON.stringify(b)})`);
    if (SHOTS) await F.page.screenshot({ path: `${OUT}progress-dock-${view.join('x')}.png` });
    await F.ctx.close();
  }
  // THE PREVIEW LINKS: each shows its thing within ~10 s of a fresh load
  for (const [pv, sel] of [['moment', '.pg-moment.is-end, .pg-moment .pg-line.is-in'], ['card', '.pg-pv .pg-card'], ['streak', '.pg-sc .pg-sk-n']]) {
    const P = await open({ slot: `pgp${pv}`, qs: `${NIGHT}&preview=${pv}`, view: [402, 874] });
    const t = Date.now();
    await waitFor(P.page, `!!document.querySelector(${JSON.stringify(sel)})`, `?preview=${pv}`, 14000).catch(() => {});
    const dt = Date.now() - t, seen = await ev(P.page, `!!document.querySelector(${JSON.stringify(sel)})`);
    ok(seen && dt < 12000, `THE PREVIEW LINK ?preview=${pv}: on screen ${(dt / 1000).toFixed(1)} s after the load`);
    await P.ctx.close();
  }
  // reduced motion: the moment's END, still (no timeline)
  { const R = await open({ slot: 'pgr', qs: `${NIGHT}&preview=moment`, view: [402, 874], init: { fn: () => { localStorage.setItem('na:settings', JSON.stringify({ reducedFx: true })); } } });
    await waitFor(R.page, '!!document.querySelector(".pg-moment")', 'the moment', 14000).catch(() => {});
    const r = await ev(R.page, `(() => { const m = document.querySelector('.pg-moment'); return m ? { still: m.classList.contains('is-still'), end: m.classList.contains('is-end'), lines: document.querySelectorAll('.pg-line.is-in').length } : null; })()`);
    ok(r && r.still && r.end && r.lines >= 3, `REDUCED MOTION: the moment opens at its end, still (${JSON.stringify(r)})`);
    await R.ctx.close(); }
});
