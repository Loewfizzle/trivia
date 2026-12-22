// GETTING IN + OUT (BUG HUNT, Dec 22) — the REAL js/room.js on the REAL SDK over srv.mjs. argv[2] = the scene:
//   leave-guest · leave-host   LEAVE while the signal is gone: out within 3.5 s (it never left); the line back → its node goes, a host's room is handed on
//   join-silent                JOIN on a line that never answers: "network" after 20 s (it knocked for ever) — and no ghost guest once the line is back
//   last-seat                  another phone takes the 8th seat between this one's look and its write: 8 in the room, this one told it is full (nine sat down)
//   old-seat                   JOIN elsewhere while an older room is still remembered: no ghost left in the old one
//   overtaken                  a HOST that hangs, then a JOIN that lands: the late room never takes this phone out of its friend's (and is closed again)
// (the cold review's:)
//   solo-timer                 PLAY NOW, left, then a JOIN 20 s after the first tap: it lands (PLAY NOW's own 20 s timer threw it out); no old invite left in the address bar
//   two-tabs                   the old tab, put out because this browser sat down elsewhere, never forgets the new room
//   host-twice                 HOST again after one that hung: its own room, never the overtaken attempt's refusal
//   late-ghost · join-hang     a JOIN given up on writes nothing more; the seat check on a dead line says so after 20 s
//   live-twice                 two listeners taken away at once: the match's data is heard once, not twice
import { REPO } from '../kit/room-rig/boot.mjs';
const { S, at, write, put, gap } = await import('../kit/room-rig/srv.mjs');
const room = await import(REPO + 'js/room.js'), I = await import(REPO + 'js/identity.js'), { state, setState } = await import(REPO + 'js/store.js');
const fb = await import('../kit/room-rig/shim.mjs');
const scene = process.argv[2], sleep = ms => new Promise(r => setTimeout(r, ms)), old = Date.now() - 60_000;
const P = (name, t = 0) => ({ name, color: 'cyan', avatar: 'ghost', joinedAt: old + t });
const mk = (code, hostId, players, more = {}) => put(`/rooms/${code}`, { meta: { hostId, status: 'lobby', createdAt: old, activeAt: Date.now(), hostBeat: Date.now() }, players, presence: Object.fromEntries(Object.keys(players).filter(u => u !== 'ME').map(u => [u, { online: true, lastSeen: Date.now(), v: 2, c: { x: Date.now() } }])), ...more });
const me = { name: 'MIA', color: 'pink', avatar: 'ghost' };
const ran = async (p, ms) => { const t0 = Date.now(), r = await Promise.race([p.then(() => 'resolved', e => `rejected: ${e.message}`), sleep(ms).then(() => 'STILL PENDING')]); return { r, ms: Date.now() - t0 }; };
setState({ uid: 'ME', connected: true, net: 'online' });
fb.onValue(fb.dbRef('.info/connected'), s => { setState({ connected: !!s.val() }); if (s.val()) room.armPresence(); });
let ok = false, say = '';
if (scene === 'leave-guest' || scene === 'leave-host') {
  mk('MINT', scene === 'leave-host' ? 'ME' : 'H', { H: P('HANK'), ME: P('MIA', 5) });
  room.__enter('MINT'); await sleep(900);
  gap(true); const L = await ran(room.leaveRoom(), 3500), out = state.code === null;
  gap(false); await sleep(1500);
  const r = at('/rooms/MINT');
  ok = out && L.r === 'resolved' && !!r && !(r.players || {}).ME && r.meta.hostId === 'H';
  say = `LEAVE ${L.r} after ${L.ms} ms, out ${out}; the room then: ${Object.keys((r && r.players) || {})} hosted by ${r && r.meta.hostId}`;
} else if (scene === 'join-silent') {
  mk('MINT', 'H', { H: P('HANK') }); await sleep(300); gap(true);
  const J = await ran(room.joinRoom('MINT', me), 24_000), out = state.code === null;
  gap(false); await sleep(1500);
  ok = /network/.test(J.r) && out && !(at('/rooms/MINT/players') || {}).ME; say = `JOIN ${J.r} after ${J.ms} ms; in the room: ${Object.keys(at('/rooms/MINT/players'))}`;
} else if (scene === 'last-seat') {
  mk('MINT', 'H', Object.fromEntries(['H', 'a', 'b', 'c', 'd', 'e', 'f'].map((u, i) => [u, P(u.toUpperCase(), i)]))); S.lat = 400;
  const p = ran(room.joinRoom('MINT', me), 12_000);
  await new Promise(r => { const iv = setInterval(() => { if (S.frames.some(f => f.a === 'g' || f.a === 'q')) { clearInterval(iv); r(); } }, 5); }); await sleep(60);
  write('/rooms/MINT/players/RIVAL', { ...P('RIVAL'), joinedAt: Date.now() });
  const J = await p; await sleep(1500); const U = Object.keys(at('/rooms/MINT/players'));
  ok = U.length === 8 && !U.includes('ME') && /full/.test(J.r) && state.code === null; say = `${U.length} seats; JOIN ${J.r}`;
} else if (scene === 'old-seat') {
  mk('OLDR', 'H', { H: P('HANK'), ME: P('MIA', 5) }); mk('BAND', 'B', { B: P('BEN') }); I.saveSession('OLDR');
  const J = await ran(room.joinRoom('BAND', me), 8000); await sleep(1200);
  ok = state.code === 'BAND' && !(at('/rooms/OLDR/players') || {}).ME && !!at('/rooms/BAND/players/ME'); say = `JOIN ${J.r}; the old room: ${Object.keys(at('/rooms/OLDR/players'))} · the new one: ${Object.keys(at('/rooms/BAND/players'))}`;
} else if (scene === 'overtaken') {
  mk('BAND', 'B', { B: P('BEN') });
  // (the create's own room write waits; everything else flows)
  let held = null; const send = S.refuseWrite; S.lat = 40;
  const C = [...S.conns]; await sleep(200);
  for (const c of S.conns) { const recv = c.recv.bind(c); c.recv = s => { if (!held && /"a":"p"/.test(s) && /\/meta"/.test(s) && !/BAND/.test(s)) { held = () => recv(s); return; } recv(s); }; } void C; void send;
  const H = room.hostRoom(me, 1500).then(() => 'opened', e => e.message); const said = await H;
  const J = await ran(room.joinRoom('BAND', me), 8000), inBand = state.code;
  if (held) held(); await sleep(2500);
  const late = Object.keys(S.root.rooms || {}).filter(c => c !== 'BAND');
  ok = !!held && inBand === 'BAND' && state.code === 'BAND' && !late.length; say = `HOST ${said}; JOIN ${J.r} → in ${inBand}; the late room answers → in ${state.code}; rooms left over: ${late.join(' ') || 'none'}`;
} else if (scene === 'solo-timer') {
  const host = await import(REPO + 'js/host.js'), reg = await import(REPO + 'js/games/registry.js'); await reg.loadGame('prism');
  let url = globalThis.location.search = '?room=MINT'; history.replaceState = (x, y, u) => { url = String(u); };   // (an old invite still in the address bar: a refresh mid-run read it as a NEW one)
  I.saveProfile(me); mk('BAND', 'B', { B: P('BEN') }); host.startHostLoop(); S.lat = 200; await sleep(600);
  const t0 = Date.now(), solo = await host.playSolo('prism'), bar = url; await sleep(3000); await room.leaveRoom();
  await sleep(19_750 - (Date.now() - t0)); const J = await ran(room.joinRoom('BAND', me), 8000);
  ok = solo === true && !/MINT/.test(bar) && J.r === 'resolved' && state.code === 'BAND'; say = `PLAY NOW ${solo} (the address bar ${bar}), left; JOIN over the 20 s mark: ${J.r} → in ${state.code}`;
} else if (scene === 'two-tabs') {
  mk('OLDR', 'H', { H: P('HANK'), ME: P('MIA', 5) }); I.saveSession('OLDR'); room.__enter('OLDR'); await sleep(600);
  I.saveSession('BAND'); write('/rooms/OLDR/players/ME', null); await sleep(600);   // (the other tab sits down in BAND + gives this seat back)
  const kept = (I.loadSession() || {}).code; ok = state.code === null && kept === 'BAND'; say = `this tab in ${state.code}; the browser remembers ${kept}`;
} else if (scene === 'host-twice') {
  await sleep(300); gap(true); const one = await ran(room.hostRoom(me, 1500), 5000); room.joinRoom('ZZZZ', me).catch(() => {}); await sleep(500);
  const p = ran(room.hostRoom(me, 15_000), 16_000); await sleep(50); gap(false); const two = await p; await sleep(2500);
  const rooms = Object.keys(S.root.rooms || {}); ok = two.r === 'resolved' && rooms.length === 1 && state.code === rooms[0]; say = `HOST 1 ${one.r}; HOST again as the line comes back: ${two.r} → in ${state.code}; rooms: ${rooms}`;
} else if (scene === 'late-ghost' || scene === 'join-hang') {
  mk('MINT', 'H', { H: P('HANK') }); I.saveMe({ uid: 'ME', pid: 'pid1' }); S.lat = scene === 'late-ghost' ? 60 : 100; await sleep(500);
  if (scene === 'late-ghost') S.refuseWrite = (q, d) => /players\/ME$/.test(q) && d && d.pid;   // (the rules refuse this pid: a stale link)
  const due = scene === 'late-ghost' ? () => S.frames.some(f => f.a === 'p' && /seats/.test(f.p)) : () => S.frames.filter(f => /^[gq]$/.test(f.a) && /MINT\/(meta|players|kicked)/.test(f.p)).length >= 3;
  const iv = setInterval(() => { if (due()) { clearInterval(iv); setTimeout(() => gap(true), scene === 'late-ghost' ? 25 : 55); } }, 1);
  const J = await ran(room.joinRoom('MINT', me), 24_000); gap(false); await sleep(1500);
  ok = /network/.test(J.r) && state.code === null && !(at('/rooms/MINT/players') || {}).ME; say = `JOIN ${J.r} after ${J.ms} ms; seated: ${Object.keys(at('/rooms/MINT/players'))}`;
} else if (scene === 'live-twice') {
  const reg = await import(REPO + 'js/games/registry.js'), D = await import(REPO + 'js/games/sideways/director.js'), now = Date.now(); await reg.loadGame('sideways'); S.lat = 40;
  mk('MINT', 'H', { H: P('HANK'), ME: P('MIA', 5) }, { game: { ...D.createGame({ matchId: 'm1', settings: {}, participants: { H: true, ME: true }, now }), phase: 'play', seed: 's', g0: now, playAt: now + 2000 }, sw: { m1: { H: { go: now, c: { 0: { at: now, d: 'a' } } } } } });
  put('/rooms/MINT/meta/status', 'playing'); I.saveSession('MINT'); room.__enter('MINT'); await sleep(900);
  for (const c of S.conns) for (const q of ['/rooms/MINT/sw/m1', '/rooms/MINT/night']) { c.listens.delete(q); c.push({ t: 'd', d: { a: 'c', b: { p: q.slice(1) } } }); }   // (the server takes two listeners away at once)
  await sleep(2500); globalThis.__nsLiveStat = { ms: 0, n: 0 }; write('/rooms/MINT/sw/m1/H/c/1', { at: Date.now(), d: 'b' }); await sleep(500);
  ok = globalThis.__nsLiveStat.n === 1 && state.code === 'MINT'; say = `one chunk written, handled ${globalThis.__nsLiveStat.n} time(s)`;
} else throw new Error('which scene?');
console.log(ok ? 'ok   ' : 'FAIL ', scene, '—', say); process.exit(ok ? 0 : 1);
