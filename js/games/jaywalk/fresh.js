// PHONE BEHAVIOUR — PLAY AGAIN AFTER A RUN THAT COULD NOT COUNT (docs/games/passes/phone-bug-hunt.md): a solo run whose GO never got through
// kept its match, so every PLAY AGAIN after it was NOT COUNTED too, the line long back. HIGH RISE's way (view.js#again) now: THE LINE FIRST (a
// read only the server can answer, ≤ 3 s; nothing is written on a dead line) → this match marked ended (`game.x/{uid}` — director.js → `final`)
// → THE INSTANT AGAIN deals the next one, whose own GO counts. A LAZY chunk: it reads only what the boot graph already has.
import { dbRef, get as dbGet, set as dbSet, expectRefusal } from '../../firebase.js';
import { state, isHost } from '../../store.js';
import { lineBack, QUICK_GO_MS } from '../highrise/line.js';
import { instantAgain } from '../kit/again.js';

/** may this phone end the match on its screen and deal the next? (a solo run in a room of one, its own, this phone the host) */
const alone = (g, { matchId, uid, players, host }) => !!g && g.matchId === matchId && g.mode === 'solo' && !!host
  && Object.keys(g.participants || {}).length === 1 && !!g.participants[uid] && Object.keys(players || {}).length === 1;

/** → true: the next run is dealt (its screen comes by itself) · false: no line, or not possible here — the caller plays on NOT COUNTED */
export async function freshRun({ matchId, uid, gone = () => false }) {
  const code = state.code, on = () => !gone() && state.code === code && !!state.game && state.game.matchId === matchId;
  if (!alone(state.game, { matchId, uid, players: state.players, host: isHost() })) return false;
  const now = () => performance.now(), t0 = now(), over = () => state.game.phase === 'final';
  if (!await lineBack({ ask: () => dbGet(dbRef(`rooms/${code}/jw/0`)), now, timer: (fn, ms) => setTimeout(fn, ms), stale: () => !on() }) || !on()) return false;
  if (!over()) {
    expectRefusal(`rooms/${code}/game`, 'jaywalk: ending an unproven run\'s match — this phone is no longer the host', 9000, 'not-host');
    dbSet(dbRef(`rooms/${code}/game/x/${uid}`), 1).catch(() => {});
  }
  const till = now() + Math.max(1500, QUICK_GO_MS - (now() - t0));
  while (on() && !over() && now() < till) await new Promise(r => setTimeout(r, 60));
  return on() && over() ? (await instantAgain()) === true : false;
}
