// OVERCLOCK, REMATCH IN PLACE: each phone's never-met list (ocnext/{m}/new/{uid}, written ONCE at the view's mount) vs host.js#startGameNow's
// late wipe of the whole `ocnext` node (after the match write's ack). REAL host.js/room.js/overclock; the two VIEWS' one write is scripted
// (view.js#tellFresh: at the mount — 50 ms after the phone hears the new match). argv[2] = round trip ms, argv[3] = the guest's one-way ms
import { REPO } from '../kit/room-rig/boot.mjs';
const { S, at, write, put } = await import('../kit/room-rig/srv.mjs'); S.lat = Number(process.argv[2] ?? 80); const gl = Number(process.argv[3] ?? 40);
const host = await import(REPO + 'js/host.js'), room = await import(REPO + 'js/room.js'), { state, setState, subscribe } = await import(REPO + 'js/store.js');
const reg = await import(REPO + 'js/games/registry.js'); await reg.loadGame('overclock'); const fb = await import('../kit/room-rig/shim.mjs');
const { createGame } = await import(REPO + 'js/games/overclock/director.js');
const now = Date.now(), old = now - 600_000;
put('/rooms/WORD', { meta: { hostId: 'H', status: 'playing', createdAt: old, activeAt: old, hostBeat: now }, players: { H: { name: 'HANK', color: 'cyan', avatar: 'ghost', joinedAt: old }, G: { name: 'GINA', color: 'pink', avatar: 'ghost', joinedAt: old + 5 } }, presence: { G: { online: true, lastSeen: now, v: 2, c: { x: now } }, H: { online: true, lastSeen: now, v: 2, c: { x: now } } },
  game: { ...createGame({ matchId: 'm1', settings: { mode: 'quick' }, participants: { H: true, G: true }, now, seed: 's' }), phase: 'final', phaseStartAt: now, phaseEndsAt: now + 120_000 } });
setState({ uid: 'H', connected: true, net: 'online' }); room.__enter('WORD'); host.startHostLoop();
await new Promise(r => setTimeout(r, 300 + 4 * S.lat));
const told = { H: null, G: null };
subscribe(() => { const g = state.game; if (g && g.matchId !== 'm1' && !told.H) { told.H = g.matchId; setTimeout(() => fb.update(fb.dbRef(`rooms/WORD/ocnext/${g.matchId}/new/H`), { u: g.order.join(' '), at: fb.serverTimestamp() }), 50); } });
const iv = setInterval(() => { const m = at('/rooms/WORD/game/matchId'); if (m && m !== 'm1' && !told.G) { told.G = m; const u = Object.values(at('/rooms/WORD/game/order')).join(' '); setTimeout(() => write(`/rooms/WORD/ocnext/${m}/new/G`, { u, at: Date.now() }), gl * 2 + 50); } }, 2);
await host.rematch({ inPlace: true });
await new Promise(r => setTimeout(r, 2500 + 4 * S.lat)); clearInterval(iv);
const g = at('/rooms/WORD/game'), m = g.matchId, left = Object.keys(at(`/rooms/WORD/ocnext/${m}/new`) || {});
console.log(`round trip ${S.lat} ms, guest one way ${gl} ms: match ${m} kind ${m[0]} · lists still in the room: [${left}] of [H,G] · the card waits (fw): ${g.fw ?? 'NO'} · card ${(g.phaseEndsAt - g.phaseStartAt) / 1000} s`);
process.exit(left.length === 2 && g.fw === 0 ? 0 : 1);
