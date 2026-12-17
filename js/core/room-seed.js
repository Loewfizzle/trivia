// THE CONFIRM (Dec 17) — TWO GUESTS NEVER DRESSED ALIKE (PURE). A room figure's LOOK seed was 3000 + uidSeed(uid) % 997 alone, so one room
// in 997 gave two players the same seed: two identical figures on every phone (harbor lobbyfix2 › THE LEAVER ONCE, run 50061926756).
// Its own module, never a new export of room-lines.js: that one is in the boot graph (room.js) and the city is a lazy chunk (THE
// STALE-MODULE RULE). screens/harbor/people.js passes the seeds its room figures wear now. tests/room-seed.test.mjs.
import { uidSeed } from './room-lines.js';

/** the uid's own seed (3000–3996) — stepped past any seed a room-mate already wears (taken: a Set) */
export function roomSeed(uid, taken) {
  const b = uidSeed(uid) % 997;
  for (let i = 0; i < 997; i++) { const s = 3000 + (b + i) % 997; if (!taken || !taken.has(s)) return s; }
  return 3000 + b;
}
