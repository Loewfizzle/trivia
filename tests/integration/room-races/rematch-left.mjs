// REMATCH: the host taps REMATCH, its report is still unanswered (settle ≤ 6 s), and meanwhile the host LEAVES the room (or another phone is made host).
import { REPO } from '../kit/room-rig/boot.mjs';
const { S, at, write, put } = await import('../kit/room-rig/srv.mjs');
const host = await import(REPO + 'js/host.js'), room = await import(REPO + 'js/room.js'), { state, setState } = await import(REPO + 'js/store.js');
const reg = await import(REPO + 'js/games/registry.js'); await reg.loadGame('overclock'); const fb = await import('../kit/room-rig/shim.mjs'), Q = await import(REPO + 'js/profile/queue.js'), I = await import(REPO + 'js/identity.js');
const { createGame } = await import(REPO + 'js/games/overclock/director.js');
const mk = (code, m) => { const now = Date.now(), old = now - 600_000; put(`/rooms/${code}`, { meta: { hostId: 'H', status: m ? 'playing' : 'lobby', createdAt: old, activeAt: old, hostBeat: now }, players: { H: { name: 'HANK', color: 'cyan', avatar: 'ghost', joinedAt: old }, G: { name: 'GINA', color: 'pink', avatar: 'ghost', joinedAt: old + 5 } }, presence: { G: { online: true, lastSeen: now, v: 2, c: { x: now } }, H: { online: true, lastSeen: now, v: 2, c: { x: now } } },
  ...(m ? { game: { ...createGame({ matchId: m, settings: { mode: 'quick' }, participants: { H: true, G: true }, now, seed: 's' }), phase: 'final', phaseStartAt: now, phaseEndsAt: now + 120_000 } } : {}) }); };
mk('OLDR', 'm1'); mk('NEWR', null);
setState({ uid: 'H', connected: true, net: 'online' }); room.__enter('OLDR'); host.startHostLoop();
await new Promise(r => setTimeout(r, 900));
globalThis.fetch = () => new Promise(() => {});   // /api never answers
I.saveQueue([{ k: 'OLDR_m1', code: 'OLDR', matchId: 'm1', snap: null, at: Date.now(), n: 0, next: Date.now() + 1e6 }]);
const t0 = Date.now(); const p = host.rematch({ inPlace: true }).then(v => ['resolved', v], e => ['REJECTED', e.message]);
setTimeout(() => { if (process.argv[2] === 'leave') { room.exitRoom('', 'info'); } else { room.exitRoom('', 'info'); room.__enter('NEWR'); } }, 1500);
const r = await Promise.race([p, new Promise(r => setTimeout(() => r(['still pending']), 20_000))]);
console.log(`rematch() in OLDR after ${((Date.now() - t0) / 1000).toFixed(1)} s:`, r, '| this phone is in', state.code, '| OLDR go', JSON.stringify(at('/rooms/OLDR/meta/go')), '| NEWR status', at('/rooms/NEWR/meta/status'), 'game', at('/rooms/NEWR/game/id'), at('/rooms/NEWR/game/matchId'));
const bad = r[0] === 'REJECTED' || !!at('/rooms/NEWR/game'); console.log(bad ? 'FAIL' : 'ok'); process.exit(bad ? 1 : 0);
