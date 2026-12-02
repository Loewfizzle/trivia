// LIGHTS OUT — THE LAB (P1, THE NETWORK SPIKE — docs/lightsout.md "THE LAB"): /lightsout-lab — noindex, linked from nowhere. NO ART: a
// plain top-down canvas over the real engine + the real lockstep net, to FEEL the input delay and MEASURE the net on real phones.
//   HOST A ROOM / JOIN by code (real phones) · ADD A BOT / ?bots=N (1 … 3; 4 with &watch=1): each bot = its own anonymous Firebase
//   connection in a Web Worker (lab-bot.worker.js) — real round trips through the database, never a local shortcut.
//   ?delay=N (2 … 8) the input delay · ?desync=1 bends THIS phone's world 10 s in (the alarm must fire) · ?drop=N seat N's bot vanishes
//   10 s in (IDLE must follow; &back=8 → it returns 8 s later and is woken) · ?drop=me this phone goes silent (&back=8 the same way) ·
//   ?auto=1 this phone's player is the bot brain · ?watch=1 this phone takes no seat · ?seed=N · ?skill=0|1|2 the bots' ·
//   ?mins=M a measured session: runs follow each other until M minutes were played; the totals land in window.__lo.result.
// NOTHING COUNTS: no profile, no XP, no board. The only server call is the replay's verdict (/api/report { lo }) at the end of a run.
import { installWsMeter, FRAME_OVERHEAD } from './wsmeter.js';
import { h } from '../../ui/dom.js';
import { initFirebase, isConfigured, want, goOffline, goOnline } from '../../firebase.js';
import { useEmulator } from '../../identity.js';
import { api } from '../../profile/api.js';
import { reportError } from '../../errlog.js';
import { pageDb } from './lab-db-page.js';
import { createNet, createHist, hostMatch, takeSeat, startMatch, clampDelay, MATCH_RE, loRoot } from './net.js';
import { replayTree } from './replay.js';
import { botInput, botMemory } from './bot.js';
import { packInput, lockHalves, LOCK_RELEASE, STOP, STOP_BYTE, UP } from './engine.js';
import { IDLE, WAKING } from './lockstep.js';
import { createView, SEAT_COLORS, SEAT_NAMES } from './lab-view.js';
import { FP, ALIEN, NET, TICK_MS, TICK_HZ } from './tuning.js';

const meter = installWsMeter();   // (before initFirebase() loads the SDK: the socket it opens is the counted one)
const P = new URLSearchParams(location.search);
const num = (k, d) => (P.has(k) && Number.isFinite(Number(P.get(k))) ? Number(P.get(k)) : d);
const OPT = {
  bots: Math.max(0, Math.min(4, Math.floor(num('bots', 0)))), delay: clampDelay(num('delay', NET.delay)), watch: P.get('watch') === '1', auto: P.get('auto') === '1',
  desync: P.get('desync') === '1', drop: P.get('drop'), back: Math.max(0, num('back', 0)) * 1000, mins: Math.max(0, num('mins', 0)), skill: Math.max(0, Math.min(2, Math.floor(num('skill', 2)))),
  seed: P.has('seed') ? num('seed', 1) >>> 0 : -1, run: P.get('run') === '1' || P.has('mins'),
};
if (!OPT.watch) OPT.bots = Math.min(3, OPT.bots);
const app = document.getElementById('app');
const fmtClock = ticks => { const s = Math.floor(ticks / TICK_HZ); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const code = () => 'bcdfghjklmnpqrstvwxz'.split('').sort(() => Math.random() - 0.5).slice(0, 5).join('');   // (the lab's room code — the view's own dice, never the rules')

let db = null, uid = '', net = null, view = null, match = '', isHost = false, seats = {}, raf = 0, beat = 0, panelOn = P.get('net') === '1', lastFrame = 0, dropped = false, silent = false;
const bots = [];   // { w, id, uid, seat, stats, over, ready }
const mem = botMemory(), lockQ = [];
let move = STOP;
const stick = { on: false, id: -1, x0: 0, y0: 0, x: 0, y: 0, at: 0, moved: false };
const keys = new Set();
// (a measured session: the runs + every client's totals)
const session = { started: 0, runs: [], clients: {}, rtt: createHist(), ack: createHist(), verifyDown: 0, verifyUp: 0, done: false, gaveUp: false };
window.__lo = { session, get net() { return net; }, get match() { return match; }, bots, meter, result: null, opt: OPT };

// ---- the input: the floating stick (lower half) + a tap on an alien (the top two-thirds) + the keys
function input() {
  const L = net && net.L, me = net ? net.stats.me : -1;
  if (!L || me < 0) return STOP_BYTE;
  if (OPT.auto) return botInput(L.S, me, mem, OPT.skill);
  return packInput(move, lockQ.length ? lockQ.shift() : 0);
}
function tapAt(px, py) {
  const L = net && net.L, me = net ? net.stats.me : -1;
  if (!L || me < 0 || L.S.tst[me] !== UP) return;
  const [wx, wy] = view.toWorld(px, py), S = L.S, reach = (60 / view.scale()) * FP;
  let best = -1, bd = reach * reach;
  for (let a = 0; a < ALIEN.max; a++) { if (!S.aon[a]) continue; const dx = S.ax[a] - wx, dy = S.ay[a] - wy, d2 = dx * dx + dy * dy; if (d2 <= bd) { bd = d2; best = a; } }
  lockQ.length = 0;
  lockQ.push(...lockHalves(best >= 0 ? best : LOCK_RELEASE));
}
function wireInput(canvas) {
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.height]; };
  canvas.addEventListener('pointerdown', e => {
    const [x, y, hh] = pos(e);
    if (y > hh / 2 && !stick.on) { stick.on = true; stick.id = e.pointerId; stick.x0 = stick.x = x; stick.y0 = stick.y = y; stick.at = performance.now(); stick.moved = false; try { canvas.setPointerCapture(e.pointerId); } catch { /* fine */ } }
    else if (y <= hh * 2 / 3) tapAt(x, y);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (!stick.on || e.pointerId !== stick.id) return;
    const [x, y] = pos(e), dx = x - stick.x0, dy = y - stick.y0, d = Math.hypot(dx, dy);
    stick.x = d > 44 ? stick.x0 + dx / d * 44 : x; stick.y = d > 44 ? stick.y0 + dy / d * 44 : y;
    if (d > 10) { stick.moved = true; move = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 8)) % 16) + 16) % 16; } else move = STOP;
  });
  const up = e => {
    if (!stick.on || e.pointerId !== stick.id) return;
    const [x, y, hh] = pos(e);
    // (a quick touch that never moved, in the band where the stick's half and the tap's two-thirds overlap = a tap)
    if (!stick.moved && performance.now() - stick.at < 250 && y <= hh * 2 / 3) tapAt(x, y);
    stick.on = false; move = keyMove();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
}
const KEY_DIR = { '1,0': 0, '1,1': 2, '0,1': 4, '-1,1': 6, '-1,0': 8, '-1,-1': 10, '0,-1': 12, '1,-1': 14 };
function keyMove() {
  const x = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0), y = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
  return x || y ? KEY_DIR[`${x},${y}`] : STOP;
}
addEventListener('keydown', e => { keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key); if (!stick.on) move = keyMove(); });
addEventListener('keyup', e => { keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); if (!stick.on) move = keyMove(); });

// ---- the bots
function addBot() {
  if (bots.length >= (OPT.watch ? 4 : 3)) return null;
  const b = { w: new Worker(new URL('./lab-bot.worker.js', import.meta.url), { type: 'module' }), id: bots.length + 1, uid: '', seat: -1, stats: null, over: null, ready: false };
  b.w.onmessage = e => {
    const m = e.data || {};
    if (m.ev === 'ready') { b.ready = true; b.uid = m.uid; if (match) b.w.postMessage({ cmd: 'play', match }); }
    else if (m.ev === 'seat') { b.seat = m.seat; renderRoom(); maybeStart(); }
    else if (m.ev === 'stats') b.stats = m.stats;
    else if (m.ev === 'event') { if (m.name === 'over') { b.over = m.data; b.stats = m.data.stats; } else if (m.name === 'desync') alarm(m.data, `bot ${b.id}`); }
    else if (m.ev === 'error') console.warn('[lightsout-lab] bot', b.id, m.message);
  };
  b.w.postMessage({ cmd: 'boot', id: b.id, emu: useEmulator, skill: OPT.skill });
  bots.push(b);
  return b;
}
const botsSeated = () => bots.every(b => b.seat >= 0);
function maybeStart() { if (OPT.run && isHost && bots.length >= OPT.bots && botsSeated() && net && net.stats.state === 'wait') startMatch(db, match); }

// ---- the screens
const say = (cls, ...kids) => h(`div.${cls}`, ...kids);
function lobby(note = '') {
  cancelAnimationFrame(raf); clearInterval(beat);
  const inp = h('input.lo-code-in', { type: 'text', maxlength: 5, placeholder: 'CODE', autocapitalize: 'characters', autocomplete: 'off', spellcheck: false, 'aria-label': 'Room code' });
  app.replaceChildren(h('section.lo-lobby',
    say('lo-k', 'LIGHTS OUT · P1'), h('h1.lo-h', 'THE NET LAB'),
    h('p.lo-p', 'No art yet — circles and lines. This page tests the network: everyone runs the same world from the same inputs.'),
    note ? h('p.lo-note', note) : null,
    h('button.lo-btn.lo-main', { type: 'button', onclick: () => host() }, 'HOST A ROOM'),
    h('div.lo-join', inp, h('button.lo-btn', { type: 'button', onclick: () => join(inp.value) }, 'JOIN')),
    h('p.lo-p.lo-dim', 'Move: drag your thumb on the lower half. Tap an alien to lock on; tap the floor to let go. Keys: WASD / arrows.'),
    h('p.lo-p.lo-dim', `Input delay: ${OPT.delay} ticks (${OPT.delay * TICK_MS} ms) — add ?delay=2 … 8 to the address to feel another.`)));
}
function renderRoom() {
  if (!net || net.stats.state !== 'wait') return;
  const rows = [0, 1, 2, 3].map(i => {
    const u = Object.keys(seats).find(k => seats[k] === String(i));
    return h('div.lo-seat', { style: { '--c': SEAT_COLORS[i] } }, h('span.lo-dot'), h('span.lo-seat-n', SEAT_NAMES[i]),
      h('span.lo-seat-w', !u ? 'open' : u === uid ? 'YOU' : bots.some(b => b.uid === u) ? 'BOT' : 'PLAYER'));
  });
  const n = Object.keys(seats).length;
  app.replaceChildren(h('section.lo-room',
    say('lo-k', 'ROOM CODE'), h('div.lo-code', match.toUpperCase()),
    h('div.lo-seats', ...rows),
    h('p.lo-p.lo-dim', `Input delay ${net.info().delay} ticks (${net.info().delay * TICK_MS} ms)${OPT.watch ? ' · this phone only watches' : ''}`),
    isHost && bots.length < (OPT.watch ? 4 : 3) && n < 4 ? h('button.lo-btn', { type: 'button', onclick: () => { addBot(); renderRoom(); } }, 'ADD A BOT') : null,
    n ? h('button.lo-btn.lo-main', { type: 'button', onclick: () => startMatch(db, match) }, 'START') : null,
    h('button.lo-btn.lo-quiet', { type: 'button', onclick: () => leave() }, 'BACK')));
}
let hud = null;
function runScreen() {
  const canvas = h('canvas.lo-canvas'), top = say('lo-top'), banner = say('lo-banner'), alarmEl = say('lo-alarm'), panel = h('pre.lo-panel');
  const btn = h('button.lo-net-btn', { type: 'button', onclick: () => { panelOn = !panelOn; panel.hidden = !panelOn; } }, 'NET');
  panel.hidden = !panelOn; alarmEl.hidden = true; banner.hidden = true;
  app.replaceChildren(h('section.lo-run', canvas, top, btn, banner, alarmEl, panel));
  view = createView(canvas); wireInput(canvas);
  hud = { top, banner, alarmEl, panel, at: 0, wRate: null };
  cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  clearInterval(beat);
  // (a frame loop sleeps in a hidden tab — the net must not: this beat pumps it whenever no frame did)
  //  A HIDDEN page on a phone pumps nothing — a tab the browser lets run once a second would hold the whole room to its beat; silent, it is
  //  marked idle after 3 s and woken when the player looks again (a measured session keeps going: its page is the meter)
  beat = setInterval(() => { if (document.hidden && !OPT.mins) return; if (performance.now() - lastFrame > 80) step(performance.now(), false); }, 50);
}
function alarm(d, who = 'this phone') {
  if (!hud) return;
  hud.alarmEl.hidden = false;
  hud.alarmEl.textContent = `DESYNC at tick ${d.tick} (${who}): ${d.mine} ≠ ${d.theirs} (${SEAT_NAMES[d.seat] || 'seat ' + d.seat})`;
  if (!alarm.sent) { alarm.sent = true; reportError(new Error(`LIGHTS OUT DESYNC — tick ${d.tick}: ${d.mine} ≠ ${d.theirs} (seat ${d.seat}, ${who}, delay ${net ? net.info().delay : '?'})`), 'lightsout'); }
}

// ---- the loop
function step(now, draw) {
  if (!net || !net.L || !view) return;
  const L = net.L, S = L.S;
  // (?drop: 10 s in, a seat vanishes — the IDLE proof)
  if (OPT.drop && !dropped && S.tick >= 200) {
    dropped = true;
    if (OPT.drop === 'me') { silent = true; goOffline(); if (OPT.back) setTimeout(() => { silent = false; goOnline(); }, OPT.back); }
    else { const b = bots.find(x => x.seat === Number(OPT.drop)); if (b) b.w.postMessage({ cmd: 'drop', back: OPT.back }); }
  }
  // (a measured session's time is up: every bot stands still — the run ends by itself within a minute and is verified like any other)
  if (OPT.mins && !session.gaveUp && playedMs() >= OPT.mins * 60000) { session.gaveUp = true; OPT.skill = 0; for (const b of bots) b.w.postMessage({ cmd: 'skill', skill: 0 }); }
  if (!silent) { view.hold(S); net.pump(); view.stepped(S, now); }
  if (draw) view.draw(S, { me: net.stats.me, now, stick: stick.on ? stick : null, countdown: net.countdown(), stalled: !net.stats.live });
  if (now - hud.at > 250) { hud.at = now; renderHud(now); }
}
/** a measured session's played time: the finished runs + the one that is on */
const playedMs = () => session.runs.reduce((a, r) => a + r.tick * TICK_MS, 0) + (net && net.L && !net.L.S.over ? net.L.S.tick * TICK_MS : 0);
function frame(t) { raf = requestAnimationFrame(frame); lastFrame = performance.now(); step(lastFrame, true); void t; }

function panelText(now) {
  const s = net.stats, L = net.L, mins = Math.max(1 / 600, s.liveMs() / 60000), secs = Math.max(0.1, s.liveMs() / 1000);
  const all = [{ name: 'this phone', stalls: s.stalls, lates: s.lates, longest: s.longest, liveMs: s.liveMs(), writes: s.writes, up: meter.up + meter.upN * FRAME_OVERHEAD, down: meter.down + meter.downN * FRAME_OVERHEAD }];
  for (const b of bots) if (b.stats) all.push({ name: `bot ${b.id}`, stalls: b.stats.stalls, lates: b.stats.lates, longest: b.stats.longest, liveMs: b.stats.liveMs, writes: b.stats.writes, up: b.stats.meter.up + b.stats.meter.upN * FRAME_OVERHEAD, down: b.stats.meter.down + b.stats.meter.downN * FRAME_OVERHEAD });
  const room = all.reduce((a, c) => ({ writes: a.writes + c.writes, up: a.up + c.up, down: a.down + c.down }), { writes: 0, up: 0, down: 0 });
  const rate = (hud.wRate && now - hud.wRate.at > 900) ? { w: (room.writes - hud.wRate.w) * 1000 / (now - hud.wRate.at), d: (room.down - hud.wRate.d) * 60000 / (now - hud.wRate.at), u: (room.up - hud.wRate.u) * 60000 / (now - hud.wRate.at), own: (s.writes - hud.wRate.own) * 1000 / (now - hud.wRate.at) } : (hud.rate || { w: 0, d: 0, u: 0, own: 0 });
  if (!hud.wRate || now - hud.wRate.at > 900) hud.wRate = { at: now, w: room.writes, d: room.down, u: room.up, own: s.writes };
  hud.rate = rate;
  const lines = [
    `ROOM ${match.toUpperCase()} · ${s.seats} seats · you: ${s.me < 0 ? 'watching' : SEAT_NAMES[s.me]}`,
    `INPUT DELAY  ${s.delay} ticks (${s.delay * TICK_MS} ms)`,
    `TICK         ${s.tick} / clock ${s.wall} · ${s.live ? 'LIVE' : 'BEHIND'}`,
    `STALLS       ${s.stalls} (${(s.stalls / mins).toFixed(2)} / min) · longest ${Math.round(s.longest)} ms`,
    `  late (under a tick) ${s.lates} · waited on ${s.bySeat.slice(0, s.seats).map((n, i) => `${SEAT_NAMES[i][0]}${n}`).join(' ')}`,
    `ROUND TRIP   p50 ${s.rtt.pct(0.5)} ms · p95 ${s.rtt.pct(0.95)} ms (${s.rtt.count()})${s.over2s ? ` · over 2 s: ${s.over2s}` : ''}`,
    `OWN ACK      p50 ${s.ack.pct(0.5)} ms · p95 ${s.ack.pct(0.95)} ms`,
    `HASHES       ${s.hashBad ? `MISMATCH ${s.hashBad}` : 'OK'} (${s.hashOk} compared)`,
    `WRITES / S   you ${rate.own.toFixed(1)}${bots.length ? ` · room ${rate.w.toFixed(1)}` : ''} · refused ${s.refused}`,
    `BYTES / MIN  ${bots.length ? 'room' : 'you'}: down ${(rate.d / 1024).toFixed(0)} KB · up ${(rate.u / 1024).toFixed(0)} KB`,
    `  = ${(rate.d * 60 / 1048576).toFixed(1)} MB down an hour`,
    `IDLE         ${Array.from(L.idleFrom).slice(0, s.seats).map((t, i) => (L.mode[i] === IDLE ? `${SEAT_NAMES[i]} from ${t}` : L.mode[i] === WAKING ? `${SEAT_NAMES[i]} wakes at ${L.wakeAt[i]}` : '')).filter(Boolean).join(' · ') || 'nobody'}`,
    `REPLAY       ${hud.verdict || 'at the end of the run'}`,
  ];
  for (const c of all.slice(1)) lines.push(`  ${c.name}: stalls ${c.stalls} (${(c.stalls / Math.max(1 / 600, c.liveMs / 60000)).toFixed(2)} / min) · longest ${Math.round(c.longest)} ms`);
  return lines.join('\n');
}
function renderHud(now) {
  const s = net.stats, L = net.L, S = L.S, me = s.me;
  hud.top.textContent = `WAVE ${S.wave}   ${fmtClock(S.tick)}   ${match.toUpperCase()}`;
  const late = (s.wall - s.tick) * TICK_MS;
  let b = '';
  if (me >= 0 && L.mode[me] === IDLE) b = 'YOU WERE AWAY — ASKING TO COME BACK…';
  else if (me >= 0 && L.mode[me] === WAKING) b = 'BACK IN A MOMENT…';
  else if (!S.over && late > 250 && L.stall >= 0) b = `WAITING FOR ${L.stall === me ? 'YOUR OWN LINE' : SEAT_NAMES[L.stall]} — ${(late / 1000).toFixed(1)} s`;
  hud.banner.hidden = !b; if (b) hud.banner.textContent = b;
  if (panelOn) hud.panel.textContent = panelText(now);
}

// ---- a run's end: the bots' totals, the replay on this phone, the server's verdict
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function finish() {
  const L = net.L, mine = { tick: L.S.tick, hash: L.hash(), wave: L.S.wave }, m = match;
  for (let t = 0; t < 60 && bots.some(b => b.seat >= 0 && !b.over); t++) await sleep(100);
  await sleep(600);   // (every phone's own end has landed)
  const d0 = meter.down, u0 = meter.up, dn0 = meter.downN, un0 = meter.upN;
  let local = 'unread', server = 'not asked';
  try {
    const v = replayTree(await db.get(loRoot(m)));
    local = v.ok && v.over && v.tick === mine.tick && v.hash === mine.hash && v.wave === mine.wave ? 'same' : `differs (${v.ok ? `${v.tick} · ${v.hash} · wave ${v.wave}` : v.why})`;
    if (v.ok && v.hashes.bad) local += ` · ${v.hashes.bad} hashes differ from tick ${v.hashes.first}`;
  } catch (e) { local = `unread (${e && e.message || e})`; }
  try {
    const r = await api('report', { lo: m }, { timeout: 14000 });
    server = r && r.ok ? (r.over && r.tick === mine.tick && r.hash === mine.hash && r.wave === mine.wave ? `same (wave ${r.wave}, ${r.ms} ms${r.same ? ', every phone agrees' : ', A PHONE DISAGREES'})` : `differs (${r.tick} · ${r.hash} · wave ${r.wave})`) : `not answered (${r && r.code})`;
  } catch (e) { server = `not reachable (${e && (e.code || e.message) || e})`; }
  session.verifyDown += (meter.down - d0) + (meter.downN - dn0) * FRAME_OVERHEAD; session.verifyUp += (meter.up - u0) + (meter.upN - un0) * FRAME_OVERHEAD;
  const run = { match: m, seats: net.stats.seats, delay: net.stats.delay, ...mine, local, server, ok: local.startsWith('same'), clients: [] };
  const take = (name, s, hash, liveMs, rtt, ack) => {
    run.clients.push({ name, stalls: s.stalls, lates: s.lates, longest: Math.round(s.longest), liveMs: Math.round(liveMs), hashOk: s.hashOk, hashBad: s.hashBad, desync: s.desync, writes: s.writes, refused: s.refused, idleMarks: s.idleMarks, over2s: s.over2s, hash });
    const c = session.clients[name] || (session.clients[name] = { stalls: 0, lates: 0, longest: 0, liveMs: 0, hashOk: 0, hashBad: 0, desyncs: 0, writes: 0, over2s: 0 });
    c.stalls += s.stalls; c.lates += s.lates; c.longest = Math.max(c.longest, s.longest); c.liveMs += liveMs; c.hashOk += s.hashOk; c.hashBad += s.hashBad; c.desyncs += s.desync ? 1 : 0; c.writes += s.writes; c.over2s += s.over2s;
    const hr = createHist(), ha = createHist(); hr.load(rtt); ha.load(ack); session.rtt.merge(hr); session.ack.merge(ha);
  };
  if (net.stats.me >= 0) take('this phone', net.stats, mine.hash, net.stats.liveMs(), net.stats.rtt.raw(), net.stats.ack.raw());
  for (const b of bots) if (b.stats && b.seat >= 0) take(`bot ${b.id}`, b.stats, b.stats.hash, b.stats.liveMs, b.stats.rtt, b.stats.ack);
  run.agree = run.clients.every(c => c.hash === mine.hash);
  session.runs.push(run);
  hud.verdict = `this phone ${local} · the server ${server}`;
  return run;
}
function result() {
  const names = Object.keys(session.clients), cs = names.map(n => session.clients[n]), secs = Math.max(1, cs.reduce((a, c) => Math.max(a, c.liveMs), 0) / 1000);
  const perMin = cs.map(c => c.stalls / Math.max(1 / 600, c.liveMs / 60000));
  let up = 0, down = 0;
  for (const b of bots) if (b.stats) { up += b.stats.meter.up + b.stats.meter.upN * FRAME_OVERHEAD; down += b.stats.meter.down + b.stats.meter.downN * FRAME_OVERHEAD; }
  const pageUp = meter.up + meter.upN * FRAME_OVERHEAD - session.verifyUp, pageDown = meter.down + meter.downN * FRAME_OVERHEAD - session.verifyDown;
  if (!OPT.watch) { up += pageUp; down += pageDown; }
  const elapsed = (performance.now() - session.started) / 1000;
  return {
    players: names.length, delay: OPT.delay, emu: useEmulator, runs: session.runs.length, playedSec: Math.round(secs), elapsedSec: Math.round(elapsed),
    stallsPerMin: { mean: +(perMin.reduce((a, b) => a + b, 0) / Math.max(1, perMin.length)).toFixed(2), worst: +Math.max(0, ...perMin).toFixed(2) },
    stalls: cs.map(c => c.stalls), lates: cs.map(c => c.lates), longestMs: Math.round(Math.max(0, ...cs.map(c => c.longest))),
    rtt: { p50: session.rtt.pct(0.5), p95: session.rtt.pct(0.95), n: session.rtt.count(), over2s: cs.reduce((a, c) => a + c.over2s, 0) }, ack: { p50: session.ack.pct(0.5), p95: session.ack.pct(0.95) },
    desyncs: cs.reduce((a, c) => a + c.desyncs, 0), hashOk: cs.reduce((a, c) => a + c.hashOk, 0), hashBad: cs.reduce((a, c) => a + c.hashBad, 0),
    replaySame: session.runs.filter(r => r.ok).length, serverSame: session.runs.filter(r => String(r.server).startsWith('same')).length, allAgree: session.runs.every(r => r.agree),
    writesPerSec: +(cs.reduce((a, c) => a + c.writes, 0) / secs).toFixed(1), upBytes: Math.round(up), downBytes: Math.round(down),
    downMBperHour: +(down / 1048576 / (elapsed / 3600)).toFixed(1), upMBperHour: +(up / 1048576 / (elapsed / 3600)).toFixed(1), watcher: OPT.watch ? { up: Math.round(pageUp), down: Math.round(pageDown) } : null,
    runList: session.runs.map(r => ({ match: r.match, tick: r.tick, wave: r.wave, local: r.local, server: r.server, agree: r.agree })),
  };
}
async function over() {
  cancelAnimationFrame(raf);
  const run = await finish();
  if (OPT.mins && !session.gaveUp && playedMs() < OPT.mins * 60000 && isHost) {
    // (a measured session goes on: the old match is removed, a new one hosted, the same bots seated again)
    const old = match;
    net.close(); net = null;
    db.remove(loRoot(old)).then(null, () => {});
    await host(true);
    return;
  }
  session.done = true;
  window.__lo.result = result();
  clearInterval(beat);
  const res = window.__lo.result, c0 = run.clients[0] || {};
  app.replaceChildren(h('section.lo-end',
    say('lo-k', 'RUN OVER'), h('h1.lo-h', `WAVE ${run.wave}`),
    h('p.lo-p', `${fmtClock(run.tick)} · ${run.seats} ${run.seats === 1 ? 'player' : 'players'} · delay ${run.delay} ticks`),
    h('p.lo-line', { class: run.ok ? 'lo-ok' : 'lo-bad' }, `REPLAY ON THIS PHONE = LIVE ${run.ok ? '✓' : '✗'}  (${run.local})`),
    h('p.lo-line', { class: String(run.server).startsWith('same') ? 'lo-ok' : 'lo-dim' }, `THE SERVER'S REPLAY: ${run.server}`),
    h('p.lo-line', { class: res.desyncs || res.hashBad ? 'lo-bad' : 'lo-ok' }, res.desyncs || res.hashBad ? `DESYNC: ${res.hashBad} hashes differed` : `HASHES OK (${res.hashOk} compared)`),
    h('p.lo-p', `Stalls: ${c0.stalls ?? 0} (longest ${c0.longest ?? 0} ms) · round trip p50 ${res.rtt.p50} ms, p95 ${res.rtt.p95} ms`),
    session.runs.length > 1 || OPT.mins ? h('pre.lo-panel.lo-result', JSON.stringify(res, null, 1)) : null,
    h('button.lo-btn.lo-main', { type: 'button', onclick: () => leave(true) }, 'BACK TO THE LAB')));
}

// ---- host / join / leave
function onEvent(name, data) {
  if (name === 'seats') { seats = data || {}; renderRoom(); maybeStart(); }
  else if (name === 'start') runScreen();
  else if (name === 'desync') alarm(data);
  else if (name === 'over') over();
  else if (name === 'gone') lobby('That room is not there (any more).');
}
async function open(m) {
  match = m; dropped = false; silent = false;
  if (!OPT.watch) await takeSeat(db, m, uid);
  net = createNet({ db, match: m, uid, input, watch: OPT.watch, onEvent, bendAt: OPT.desync ? 200 : -1 });
  await net.start();
  for (const b of bots) { b.seat = -1; b.over = null; if (b.ready) b.w.postMessage({ cmd: 'play', match: m }); }
  renderRoom();
}
async function host(again = false) {
  const m = code();
  isHost = true;
  if (!session.started) session.started = performance.now();
  try { await hostMatch(db, m, uid, { seed: OPT.seed >= 0 && !again ? OPT.seed : (Math.random() * 0x100000000) >>> 0, delay: OPT.delay }); } catch (e) { lobby(`The room could not be opened (${e && e.message || e}). Are the database rules published?`); return; }
  await open(m);
  while (bots.length < OPT.bots) addBot();
  renderRoom();
}
async function join(raw) {
  const m = String(raw || '').trim().toLowerCase();
  if (!MATCH_RE.test(m)) { lobby('A room code is 5 letters.'); return; }
  isHost = false;
  if (!session.started) session.started = performance.now();
  await open(m);
}
function leave(clean = false) {
  if (net) { net.close(); net = null; }
  if (clean && isHost && match) db.remove(loRoot(match)).then(null, () => {});
  for (const b of bots) b.w.terminate();
  bots.length = 0; match = ''; seats = {};
  if (view) { view.close(); view = null; }
  lobby();
}

(async () => {
  if (!isConfigured) { app.replaceChildren(h('p.lo-p', 'Firebase is not configured.')); return; }
  try {
    uid = await initFirebase();
    want('lightsout-lab');
    db = pageDb();
    if (P.get('join')) await join(P.get('join')); else if (OPT.bots || OPT.run) await host(); else lobby();
  } catch (e) { app.replaceChildren(h('p.lo-p', `The lab could not open: ${e && e.message || e}. Check the connection, then reload.`)); }
})();
