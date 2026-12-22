// CANDIDATE A — OVERCLOCK: the host dies between his unseal and the round's results; the next phone CLAIMS → does the match go on?
// REAL js/host.js + js/room.js + js/games/overclock on the REAL Firebase SDK over an in-process database (srv.mjs).
import { REPO } from '../kit/room-rig/boot.mjs';
const { S, at, write, put } = await import('../kit/room-rig/srv.mjs');
const sealedAlready = process.argv[2] !== 'control';
const host = await import(REPO + 'js/host.js'), room = await import(REPO + 'js/room.js'), { state, setState } = await import(REPO + 'js/store.js');
const reg = await import(REPO + 'js/games/registry.js'); await reg.loadGame('overclock');
const { createGame } = await import(REPO + 'js/games/overclock/director.js');
const fb = await import('../kit/room-rig/shim.mjs');
const now = Date.now(), old = now - 600_000;
const game = createGame({ matchId: 'm1', settings: { mode: 'quick' }, participants: { H: true, G: true }, now: now - 45_000, seed: 'seed1' });
Object.assign(game, { phase: 'play', phaseStartAt: now - 40_000, playStartAt: now - 40_000, phaseEndsAt: now - 10_000 });
if (game.order[0] === 'luck') throw new Error('pick another seed');
if (sealedAlready) game.unseal = { oc: '0' };
put('/rooms/WORD', { meta: { hostId: 'H', status: 'playing', createdAt: old, activeAt: old, hostBeat: now - 9_000 },
  players: { H: { name: 'HANK', color: 'cyan', avatar: 'ghost', joinedAt: old }, G: { name: 'GINA', color: 'pink', avatar: 'ghost', joinedAt: old + 5 } },
  presence: { H: { online: false, lastSeen: now - 9_000, v: 2 } }, game });
put('/seal/WORD/oc/m1/0', { H: { ok: 3 }, G: { ok: 4 } });
// database.rules.json seal/$code/oc/$m/$ck .read: the host only, once unsealed · $uid .read: your own
S.refuseRead = p => { const k = p.split('/').filter(Boolean); return k[0] === 'seal' && k.length === 5 && !(k[4] === 'G') && !(at('/rooms/WORD/meta/hostId') === 'G' && String(at('/rooms/WORD/game/unseal/oc')) === k[4]); };
setState({ uid: 'G', connected: true, net: 'online' });
fb.onValue(fb.dbRef('.info/connected'), s => { setState({ connected: !!s.val() }); if (s.val()) room.armPresence(); });
room.__enter('WORD'); host.startHostLoop();
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
let last = '';
const iv = setInterval(() => { const s = `host=${at('/rooms/WORD/meta/hostId')} phase=${at('/rooms/WORD/game/phase')} liveKey=${state.liveKey ? 'ready' : 'NULL'} beatAge=${Math.round((Date.now() - at('/rooms/WORD/meta/hostBeat')) / 1000)}`; if (s.replace(/beat.*/, '') !== last) { last = s.replace(/beat.*/, ''); log(s); } }, 50);
await new Promise(r => setTimeout(r, 25_000)); clearInterval(iv);
const fr = S.frames.filter(f => (f.p || '').includes('seal/WORD/oc/m1/0') && f.a !== 'n' || (f.p || '').endsWith('meta/hostId'));
console.log('frames the server got, in order:'); for (const f of fr) console.log('  ', f.a, f.p, f.d ?? '');
const phase = at('/rooms/WORD/game/phase') === 'play' && !at('/rooms/WORD/game/ci') ? 'play' : `challenge ${at('/rooms/WORD/game/ci')} ${at('/rooms/WORD/game/phase')}`;
console.log('the new host still beats (nobody else claims): beat age', Date.now() - at('/rooms/WORD/meta/hostBeat'), 'ms');
log(phase === 'play' ? 'FAIL — 25 s after the claim window the round is still in "play": the match is frozen' : `ok — went on to ${phase}`);
process.exit(phase === 'play' ? 1 : 0);
