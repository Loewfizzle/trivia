// GETTING IN + OUT (BUG HUNT, Dec 22) — the REAL js/room.js on the REAL SDK over srv.mjs. argv[2] = the scene:
//   leave-guest · leave-host   LEAVE while the signal is gone: out within 3.5 s (it never left); the line back → its node goes, a host's room is handed on
//   join-silent                JOIN on a line that never answers: "network" after 20 s (it knocked for ever) — and no ghost guest once the line is back
//   last-seat                  another phone takes the 8th seat between this one's look and its write: 8 in the room, this one told it is full (nine sat down)
//   old-seat                   JOIN elsewhere while an older room is still remembered: no ghost left in the old one
//   overtaken                  a HOST that hangs, then a JOIN that lands: the late room never takes this phone out of its friend's (and is closed again)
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
} else throw new Error('which scene?');
console.log(ok ? 'ok   ' : 'FAIL ', scene, '—', say); process.exit(ok ? 0 : 1);
