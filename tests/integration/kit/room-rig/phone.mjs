// ONE PHONE of the room rig's party (kit/room-rig/party.mjs): a worker thread with the REAL js/room.js + js/host.js on the REAL SDK; its socket = the parent thread
import { parentPort, workerData } from 'node:worker_threads';
import './clock.mjs';
import { REPO } from './boot.mjs';
import { createRequire } from 'node:module';
const req = createRequire(new URL('../../package.json', import.meta.url)), faye = createRequire(req.resolve('@firebase/database'))('faye-websocket');
let seq = 0; const socks = new Map();
faye.Client = class { constructor() { this.id = ++seq; socks.set(this.id, this); parentPort.postMessage({ t: 'open', id: this.id }); } send(s) { parentPort.postMessage({ t: 'send', id: this.id, s: String(s) }); } close() { socks.delete(this.id); parentPort.postMessage({ t: 'close', id: this.id }); } };
const { uid, name, store } = workerData; for (const [k, v] of Object.entries(store || {})) localStorage.setItem(k, v);
globalThis.__rigSrv = true;
const fb = await import('./shim.mjs'), S = await import(REPO + 'js/store.js'), R = await import(REPO + 'js/room.js'), Ho = await import(REPO + 'js/host.js'), I = await import(REPO + 'js/identity.js'), reg = await import(REPO + 'js/games/registry.js');
await reg.loadGame('prism'); console.warn = () => {}; console.info = () => {};
const st = S.state, me = { name, color: 'cyan', avatar: 'ghost' };
S.setState({ uid, connected: true, net: 'online', ready: true });
fb.onValue(fb.dbRef('.info/connected'), s => { S.setState({ connected: !!s.val(), net: s.val() ? 'online' : 'lost' }); if (s.val()) R.armPresence(); });
fb.onValue(fb.dbRef('.info/serverTimeOffset'), s => fb.setSkew(Number(s.val()) || 0));
Ho.startHostLoop();
// the hand: a SCORE RUSH board that grows until the end (only its own node, only while the match runs)
let sc = 0, mid = '', endSent = false;
setInterval(() => {
  const g = st.game; if (!st.code || !g || g.id !== 'prism' || !g.participants || !g.participants[uid]) return;
  if (g.matchId !== mid) { mid = g.matchId; sc = 0; endSent = false; }
  if (g.phase !== 'play' || endSent) return;
  const t = fb.serverNow(), over = t >= g.endAt; if (over) endSent = true; else sc += 10 + (Math.floor(t / 16) % 90);
  fb.set(fb.dbRef(`rooms/${st.code}/prism/${mid}/${uid}`), { st: over ? 'end' : 'play', at: Math.min(t, g.endAt || t), b: '', sc, ln: 10, lv: 3, mc: 2, se: 0, best: '', sv: { b: '', n: 60, st: [60, 0, 0, 0] } }).catch(() => {});
}, 400);
const others = () => Object.keys(st.players || {}).filter(u => u !== uid);
const DO = {
  create: async () => { await R.createRoom(me); return st.code; },
  join: async c => { await R.joinRoom(c, me); return st.code; },
  resume: () => R.resumeSession(),
  leave: () => R.leaveRoom(),
  start: () => (S.isHost() && st.meta.status === 'lobby' ? Ho.startGame('prism', { mode: 'rush', len: 'short' }) : 'no'),
  rematch: () => (S.isHost() && st.game && st.game.phase === 'final' ? Ho.rematch({ inPlace: true }) : 'no'),
  back: () => (S.isHost() && st.meta.status === 'playing' && st.game && st.game.phase === 'final' ? Ho.backToLobby() : 'no'),
  give: () => (S.isHost() && st.meta.status === 'lobby' && others()[0] ? R.makeHost(others()[0]) : 'no'),
  kick: () => (S.isHost() && others()[0] ? R.kickPlayer(others()[0]) : 'no'),
  freeze: ms => { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); },   // (ms of the wall: the whole phone stops, timers and all)
  look: () => ({ code: st.code || null, host: !!S.isHost(), hostId: st.meta && st.meta.hostId, status: st.meta && st.meta.status, mid: st.game && st.game.matchId, phase: st.game && st.game.phase, seats: Object.keys(st.players || {}).sort(), sess: (I.loadSession() || {}).code || null, store: Object.fromEntries(Array.from({ length: localStorage.length }, (_, i) => [localStorage.key(i), localStorage.getItem(localStorage.key(i))])) }),
};
parentPort.on('message', m => {
  if (m.t === 'in') { const s = socks.get(m.id); if (s && s.onmessage) s.onmessage({ data: m.s }); return; }
  if (m.t === 'up') { const s = socks.get(m.id); if (s && s.onopen) s.onopen(); return; }
  if (m.t === 'down') { const s = socks.get(m.id); socks.delete(m.id); if (s && s.onclose) s.onclose(); return; }
  Promise.resolve().then(() => DO[m.do](m.a)).then(v => parentPort.postMessage({ t: 'done', n: m.n, v: v === undefined ? null : v }), e => parentPort.postMessage({ t: 'done', n: m.n, err: String(e && e.message) }));
});
parentPort.postMessage({ t: 'ready' });
