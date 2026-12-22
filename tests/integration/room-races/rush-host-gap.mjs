// SCORE RUSH — the HOST's signal is gone over the end of the song (a gap shorter than the 10-s claim): whose scores make the podium?
// REAL host.js + room.js + prism on the REAL SDK over srv.mjs. argv[2] = gap start (ms before endAt), argv[3] = gap length ms.
import { REPO } from '../kit/room-rig/boot.mjs';
const { S, at, write, put, gap } = await import('../kit/room-rig/srv.mjs');
const before = Number(process.argv[2] ?? 2000), len = Number(process.argv[3] ?? 7000);
const host = await import(REPO + 'js/host.js'), room = await import(REPO + 'js/room.js'), { state, setState } = await import(REPO + 'js/store.js');
const reg = await import(REPO + 'js/games/registry.js'); await reg.loadGame('prism');
const { createGame } = await import(REPO + 'js/games/prism/director.js'), { standings } = await import(REPO + 'js/games/prism/logic.js');
const fb = await import('../kit/room-rig/shim.mjs');
const now = Date.now(), old = now - 600_000, endAt = now + 5000;
const game = createGame({ matchId: 'm1', settings: { mode: 'rush' }, participants: { H: true, G: true }, now: now - 60_000, seed: 's', songs: ['a'], sd: [60_000], pl0: 0, songStartAt: now - 60_000, playStartAt: now - 56_000, endAt });
Object.assign(game, { phase: 'play', phaseStartAt: now - 56_000, phaseEndsAt: endAt });
const b = (sc, n) => ({ st: 'play', at: Date.now(), b: '', sc, ln: 10, lv: 3, mc: 2, se: 0, best: '', sv: { b: '', n, st: [n, 0, 0, 0] } });
put('/rooms/WORD', { meta: { hostId: 'H', status: 'playing', createdAt: old, activeAt: old, hostBeat: now },
  players: { H: { name: 'HANK', color: 'cyan', avatar: 'ghost', joinedAt: old }, G: { name: 'GINA', color: 'pink', avatar: 'ghost', joinedAt: old + 5 } },
  presence: { G: { online: true, lastSeen: now, v: 2, c: { x: now } } }, game, prism: { m1: { H: b(7000, 60), G: b(3000, 60) } } });
setState({ uid: 'H', connected: true, net: 'online' });
fb.onValue(fb.dbRef('.info/connected'), s => { setState({ connected: !!s.val() }); if (s.val()) room.armPresence(); });
room.__enter('WORD'); host.startHostLoop();
let sc = 3000, maxStale = 0;
const g = setInterval(() => { if (Date.now() > endAt + 100) { clearInterval(g); return; } sc += 200; write('/rooms/WORD/prism/m1/G', b(sc, 70)); }, 200);
const m = setInterval(() => { maxStale = Math.max(maxStale, Date.now() - at('/rooms/WORD/meta/hostBeat')); }, 50);
setTimeout(() => gap(true), endAt - before - now); setTimeout(() => gap(false), endAt - before + len - now);
await new Promise(r => setTimeout(r, 5000 + Math.max(0, len - before) + 6000)); clearInterval(m);
const f = at('/rooms/WORD/game'), own = at('/rooms/WORD/prism/m1');
console.log(`gap: from ${before} ms before the end, ${len} ms long; the host's beat was at most ${maxStale} ms old (another phone claims from 10 000)`);
console.log('own boards on the server: H', own.H.sc, 'G', own.G.sc, '| results:', f.phase, 'H', f.results?.H?.sc, 'G', f.results?.G?.sc);
const win = f.results && standings(f).find(r => r.rank === 1).uid, right = own.G.sc > own.H.sc ? 'G' : 'H';
console.log('night', JSON.stringify(at('/rooms/WORD/night/m1/p')), 'winner', win, 'should be', right);
const bad = f.phase !== 'final' || f.results.G.sc !== own.G.sc; console.log(bad ? 'FAIL — the podium is not the players\' own last boards' : 'ok'); process.exit(bad ? 1 : 0);
