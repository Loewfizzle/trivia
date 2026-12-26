// THE HOTFIX PASS — NO LOBBY SONG ON A SOLO START (docs/audio.md "MOOD MUSIC"): a phone that has never been here, the site's caching (kit/site-line.mjs), 4G: PLAY NOW on every solo game; every
// song asked for from the tap on, who asked, how many MB; the city's music through the walk (is a voice running, the biggest hole). `friends`: a room with a friend who joins later still has its song.
//   node tests/integration/solo-songs.mjs "<chromium>" [--games jaywalk,highrise,…] [--site http://localhost:5173] [--secs 25] [--only solo,friends] [--measure]      (--measure: the numbers only, nothing is judged)
//   E2E_DB_PORT / E2E_AUTH_PORT = the emulators' own ports (never the live site)
import puppeteer from './kit/puppeteer.mjs';
import { startSite, trust } from './kit/site-line.mjs';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true; }, sleep = ms => new Promise(r => setTimeout(r, ms));
const GAMES = String(opt('games', 'jaywalk,highrise,freefall,sideways,prism,overclock,borderline')).split(','), SECS = Number(opt('secs', 25)), ONLY = String(opt('only', 'solo,friends')), MEASURE = !!opt('measure', false);
const DBP = Number(process.env.E2E_DB_PORT) || 9000, AUP = Number(process.env.E2E_AUTH_PORT) || 9099;
const site = await startSite({ port: 0, to: String(opt('site', 'http://localhost:5173')), db: DBP, auth: AUP });
let made = 0, bad = 0; const ok = (c, what) => { made++; if (!c && !MEASURE) bad++; console.log(c ? 'OK  ' : MEASURE ? 'BUT ' : 'FAIL', what); }; planned('solo-songs', GAMES.length * 2 + 3, () => made, { part: A.some(a => a === '--only' || a === '--games') || MEASURE });
const b = await puppeteer.launch({ executablePath: A[0], headless: true, protocolTimeout: 300000, args: [trust(), '--autoplay-policy=no-user-gesture-required'] });
async function phone(name, path = '/') {
  const ctx = await b.createBrowserContext(), p = await noticeSeen(await ctx.newPage()), slot = `ss${Math.random().toString(36).slice(2, 7)}`, errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((s, n) => {
    try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: n, color: 'cyan', avatar: 'bolt' })); } catch { /* fine */ }
    // who asks for a song: the code on the stack (a bundled page keeps its files' names)
    const W = window.__songs = { asked: [], t0: 0, holes: [], last: 0 }, real = window.fetch; Error.stackTraceLimit = 60;
    window.fetch = function (u, o) { const s = String((u && u.url) || u); if (/\/audio\//.test(s) || /\.mp3/.test(s)) { const st = window.__arcade && window.__arcade.state; W.asked.push({ u: s.replace(/^https?:\/\/[^/]+/, '').split('?')[0], at: performance.now(), range: !!(o && o.headers && (o.headers.Range || o.headers.range)), lobby: !!(st && st.code && (!st.meta || st.meta.status !== 'playing' || !st.game)), who: (new Error().stack || '').split('\n').slice(2).map(l => (/([\w-]+)\.js/.exec(l) || [])[1]).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).slice(0, 6).join(' < ') }); } return real.apply(this, arguments); };
  }, slot, name);
  await p.goto(`${site.url}${path}${path.includes('?') ? '&' : '?'}emu&slot=${slot}&city=2`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  const cdp = await p.target().createCDPSession(); await cdp.send('Network.enable');
  return { p, ctx, cdp, errs, ev: js => p.evaluate(js), until: (js, ms = 60000) => p.waitForFunction(js, { timeout: ms, polling: 80 }) };
}
const UP = "!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!(window.__arcade && window.__arcade.state.uid)";
/** what is heard, frame by frame (the site's own meters: a synced voice, the page's own player) */
const HEAR = () => { const W = window.__songs; W.hear = []; const on = l => !!(l && l.some(v => !v.paused && v.gain > 0.02)), f = () => { try { const A = window.__arcade, q = A.partyMusicDebug && A.partyMusicDebug(), l = A.lobbyMusicDebug && A.lobbyMusicDebug(), m = A.musicDebug && A.musicDebug(); W.hear.push([performance.now(), on(q && q.player && q.player.slots), on(l && l.slots), on(m && m.voices), A.state.game ? A.state.game.id : '']); } catch (e) { W.err = String(e); } setTimeout(f, 50); }; f(); };
const table = [];
if (ONLY.includes('solo')) for (const g of GAMES) {
  const X = await phone('BENNO'), { p } = X; await X.until(UP, 240000); await p.touchscreen.tap(195, 260); await sleep(1500);   // (the first tap: the city's music starts — and it is HEARD before PLAY NOW, however slow the machine)
  await X.until("((q, m) => (((q && q.player && q.player.slots) || []).concat((m && m.voices) || [])).some(v => !v.paused && v.gain > 0.02))(window.__arcade.partyMusicDebug && window.__arcade.partyMusicDebug(), window.__arcade.musicDebug && window.__arcade.musicDebug())", 90000); await sleep(3000);
  await X.cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 70, downloadThroughput: 9 * 125000, uploadThroughput: 4.5 * 125000 });
  await X.ev(`(() => { window.__nsGameCard(${JSON.stringify(g)}); return 1; })()`); await X.until("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')"); await sleep(2500);
  await X.ev('performance.setResourceTimingBufferSize(4000); window.__songs.t0 = performance.now()'); await p.evaluate(HEAR); if (process.env.SS_DEBUG) console.log(await X.ev("JSON.stringify([window.__arcade.partyMusicDebug(), window.__arcade.musicDebug()])"));
  await X.ev("document.querySelector('.nd-card-solo').click()"); await X.until(`window.__arcade.state.game && window.__arcade.state.game.id === ${JSON.stringify(g)}`, 60000).catch(async e => { console.log('NEVER STARTED', await X.ev("JSON.stringify([window.__arcade.state.code, window.__arcade.state.view, window.__arcade.state.net, document.body.innerText.slice(0, 300)])"), X.errs); throw e; }); await sleep(SECS * 1000);
  const r = await X.ev("(() => { const W = window.__songs; return { asked: W.asked.filter(a => a.at >= W.t0).map(a => ({ ...a, at: Math.round(a.at - W.t0) })), res: performance.getEntriesByType('resource').filter(e => e.name.includes('.mp3') && e.startTime >= W.t0 - 50).map(e => [new URL(e.name).pathname, e.encodedBodySize || e.transferSize || 0]), hear: W.hear.filter(x => x[0] >= W.t0).map(x => [Math.round(x[0] - W.t0), ...x.slice(1)]), err: W.err }; })()");
  const size = async u => Number((await fetch(`${String(opt('site', 'http://localhost:5173'))}${u}`, { method: 'HEAD' })).headers.get('content-length')) || 0;   // (still on its way when the watch ends: its whole length — it was asked for whole)
  const got = {}; for (const [u, n] of r.res) got[u] = (got[u] || 0) + n; for (const a of r.asked) if (!got[a.u]) got[a.u] = a.range ? 0 : await size(a.u); const bytes = u => got[u] || 0, files = [...new Set(r.asked.map(a => a.u))].map(u => ({ u, mb: bytes(u) / 1048576, who: r.asked.find(a => a.u === u).who, at: r.asked.find(a => a.u === u).at, lobby: r.asked.some(a => a.u === u && /lobby-music/.test(a.who)) }));
  const lob = files.filter(f => f.lobby), all = Object.values(got).reduce((s, n) => s + n, 0) / 1048576;
  // the music before the match: the longest stretch with no voice (a match has its own sound)
  let hole = 0, since = null; for (const [t, q, l, m, id] of r.hear) { if (id) break; if (q || l || m) since = null; else { since ??= t; hole = Math.max(hole, t - since); } }
  table.push({ g, lobby: lob.reduce((s, f) => s + f.mb, 0), n: lob.length, all, hole });
  ok(lob.length === 0, `${g}: ${lob.length} lobby songs asked for, ${lob.reduce((s, f) => s + f.mb, 0).toFixed(2)} MB (every sound file from the tap: ${all.toFixed(2)} MB)`); for (const f of files.filter(x => x.lobby || x.mb > 0.15)) console.log(`       ${String(f.at).padStart(6)} ms  ${f.mb.toFixed(2)} MB  ${f.u}  ${f.who}`);
  ok(hole <= 400 && !X.errs.length, `${g}: the city's music through the walk, the longest hole ${hole} ms${r.err ? ` (${r.err})` : ''} ${X.errs.slice(0, 2).join(' | ')}`); await X.ctx.close();
}
if (ONLY.includes('friends')) {
  const X = await phone('HOST'); await X.until(UP, 240000); await X.p.touchscreen.tap(195, 260); await sleep(3000); await X.ev("(() => { window.__nsGameCard('overclock'); return 1; })()"); await X.until("!!document.querySelector('.nd-card-sheet.is-in .nd-card-friends')"); await sleep(700);
  await X.ev("document.querySelector('.nd-card-friends').click()"); await X.until("!!window.__arcade.state.code && !!(window.__arcade.state.meta || {}).lm", 60000); const code = await X.ev('window.__arcade.state.code');
  const lm = await X.ev('JSON.stringify(window.__arcade.state.meta.lm)'); ok(/"songs":\["/.test(lm), `a room with friends: its queue of songs is there (${lm.slice(0, 90)})`);
  await sleep(6000); const Y = await phone('LATE'); await Y.until("!!(window.__arcade && window.__arcade.state.uid)", 240000);   // (joining needs no finished city: two of them at once are too much for one core)
  await Y.p.touchscreen.tap(195, 260); await sleep(1500);
  await Y.p.evaluate(c => import('/js/room.js').then(m => m.joinRoom(c, { name: 'LATE', color: 'cyan', avatar: 'bolt' })).then(() => 1, e => { window.__joinErr = String(e && e.message); }), code);
  await Y.until(`window.__arcade.state.code === ${JSON.stringify(code)} && !!window.__arcade.state.meta`, 30000).catch(async () => console.log('NEVER JOINED', await Y.ev('window.__joinErr')));
  await Y.p.touchscreen.tap(195, 260); const song = "(() => { const d = window.__arcade.lobbyMusicDebug(); return !!d && (d.slots || []).some(v => !v.paused && v.gain > 0.02); })()"; const heard = await Y.until(song, 60000).then(() => true, () => false);   // (once heard = heard: a fade a moment later says nothing)
  ok(heard, `the friend who joins later hears the room's song (${await Y.ev("JSON.stringify(window.__arcade.lobbyMusicDebug())").then(s => String(s).slice(0, 900))})`); ok(!X.errs.length && !Y.errs.length, `no page error ${[...X.errs, ...Y.errs].slice(0, 2).join(' | ')}`); await X.ctx.close(); await Y.ctx.close();
}
if (table.length) { console.log('\ngame        lobby songs   MB   every sound file, MB'); for (const t of table) console.log(`${t.g.padEnd(12)}${String(t.n).padStart(6)}      ${t.lobby.toFixed(2)}   ${t.all.toFixed(2)}`); }
console.log(bad ? `FAILED: ${bad} of ${made}` : `ALL ${made} DONE`); await b.close(); await site.close(); process.exit(bad ? 1 : 0);
