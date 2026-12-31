// BOT BLITZ — THE BOARD's NAME, THE NEXT RIVAL, THE RECORD LINE (P4A — docs/botblitz.md "THE BOARD" · "THE NEXT RIVAL"). PURE, no imports: core/match-report.js, the
// server + the phone read it. EVERY change of the game's rules (tuning.js RULES) starts a FRESH board: the id carries the number (tests/botblitz-lines.test.mjs).
export const BOARD_RULES = 21, BOARD = `botblitz-r${BOARD_RULES}`;
/** THE BOARD's block (ui/end-board.js): the end card's BOARD opens it in a sheet */
export const END_BOARD = Object.freeze({ b: BOARD, word: 'POINTS' });
/** this phone's own memory of the best the SERVER last told it (polish: the first second of the end card) */
export const BEST_KEY = `bb:srv-best-r${BOARD_RULES}`;
/** THE HOLD (the owner): 1.5 × the best of BEN's 500 bot runs (scripts/botblitz-balance.mjs, RULES 18: 214,840; RULES 19: up to 229,087; RULES 20: 199,464; RULES 21: 276,551, a point a kill and THE GIANT's prize → the line went up from 322,260) · a run longer than 12 minutes */
export const HOLD = Object.freeze({ score: 414830, ticks: 12 * 60 * 60 });

export const num = n => String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const clean = n => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
/** a name on a line: capitals, 12 letters at most */
export const nameOf = n => String(n || '').trim().toUpperCase().slice(0, 12) || 'SOMEBODY';

/**
 * WHO IS ABOVE: the friends' bests (YOUR TABLE: /api/profile `table` → rows { id, n, v, me }) + the board of all players (/api/board → the same without `me`),
 * → { best (mine, 0 = none), friends: [{ n, v }], world: [{ n, v }], alone (nobody else at my table) } — each list the lowest first, without me; a friend is only a friend
 */
export function peopleOf({ table = null, world = null, bid = null } = {}) {
  const T = Array.isArray(table) ? table.filter(r => r && Number.isFinite(r.v)) : [], W = Array.isArray(world) ? world.filter(r => r && Number.isFinite(r.v)) : [];
  const me = T.find(r => r.me), my = bid || (me && me.id) || null, row = r => ({ n: nameOf(r.n), v: Math.floor(r.v) }), up = (a, b) => a.v - b.v;
  const friends = T.filter(r => !r.me && !(my && r.id === my)), ids = new Set(friends.map(r => r.id).filter(Boolean)), mine = me || (my && W.find(r => r.id === my));
  return { best: clean(mine && mine.v), friends: friends.map(row).sort(up), world: W.filter(r => !(my && r.id === my) && !ids.has(r.id)).map(row).sort(up), alone: !friends.length };
}
/** THE RIVAL: the friend with the lowest best above `v`; without one the next name on the board of all players → { n, v } | null */
export const rivalOf = (P, v) => (P ? P.friends.find(r => r.v > v) || P.world.find(r => r.v > v) || null : null);
/** whom a new record passed: the highest name between the old best and the score (a friend goes before a stranger) → { n, v } | null */
export function passedOf(P, was, score) {
  const last = L => { let r = null; for (const x of L) if (x.v < score && x.v >= was) r = x; return r; };
  return P ? last(P.friends) || last(P.world) : null;
}

/** the boss's own lines (P3F): his fight says how near it was · OVERTIME says how long */
export const bossLine = ({ boss = 0, fight = null, overtime = 0 }) => (boss === 1 && fight ? (fight.away ? 'HE GOT AWAY' : fight.claws === 2 ? 'BOTH CLAWS LEFT' : fight.claws === 1 ? 'ONE CLAW LEFT' : `CORE ${fight.core}% LEFT`)
  : boss === 2 ? `OVERTIME ${Math.floor(overtime / 3600)}:${String(Math.floor(overtime / 60) % 60).padStart(2, '0')}` : '');
/** what the server may say about a run that did not count, in the card's words */
export const NOT = Object.freeze({ net: 'NOT COUNTED · NO SIGNAL', again: 'NOT COUNTED · PAGE RELOADED', dup: 'NOT COUNTED · OPEN TWICE', off: 'NOT COUNTED · BOARD CLOSED', old: 'NOT COUNTED · NEW VERSION', no: 'NOT COUNTED', held: 'YOUR SCORE IS BEING CHECKED' });
/** near enough to be named on the end card: a quarter of this run */
export const NEAR = 4;

/**
 * THE RECORD LINE of the end card (the owner's list, Dec 25): ONE line, the first that fits. `state`: 'wait' (the server has not answered: nothing is claimed that
 * it could refuse) · 'ok' · a key of NOT. `best` = my best before this run, `people` = peopleOf(…) → { text, isNew, was }
 */
export function endLine({ state = 'ok', score = 0, best = 0, record = false, people = null, boss = 0, fight = null, overtime = 0 }) {
  const say = (text, isNew = false) => ({ text, isNew, was: isNew ? best : 0 });
  if (NOT[state]) return { ...say(NOT[state]), plain: true };   // (white: gold is a prize)
  const his = bossLine({ boss, fight, overtime });
  if (state === 'wait') return his || best > 0 ? say(his || `YOUR BEST ${num(best)}`) : { ...say('SENDING YOUR SCORE'), plain: true };
  if (record) {
    const over = passedOf(people, best, score); if (over) return say(`NEW RECORD · PASSED ${over.n}`, true);
    return say(best > 0 ? `NEW RECORD · WAS ${num(best)}` : 'FIRST SCORE · NOW BEAT IT', true);
  }
  if (his) return say(his);
  const top = Math.max(best, score), r = rivalOf(people, top);
  if (r && (r.v - score) * NEAR <= score) return say(`${r.n} · ${num(r.v - score)} TO GO`);
  // (no friend above me = I lead them, however far the next name on the board of all players is)
  if (people && best > 0 && (people.alone ? !r : !people.friends.some(f => f.v > top))) return say(people.alone ? 'TOP OF THE BOARD' : 'YOU LEAD YOUR FRIENDS');
  return say(best > 0 ? `YOUR BEST ${num(best)}` : 'YOUR BEST · –');
}

/** THE COUNTDOWN (during the run, in the place of the word SCORE): within NEAR_RUN points of the next name above my best: "BILL · 640 TO GO"; past it "PASSED BILL" for 3 s */
export const NEAR_RUN = 2000, PASSED_TICKS = 180;
/** createChase(() => people) → (score, tick, quiet) → { text ('' = the word SCORE), passed } — the same object every time; `quiet`: the boss, OVERTIME */
export function createChase(people) {
  let now = null, over = null, till = 0, key = '', last = null; const out = { text: '', passed: false };
  return (score, t, quiet = false) => {
    const P = people();
    if (P !== last) { last = P; now = null; key = ''; }
    if (!P) { out.text = ''; out.passed = false; return out; }
    if (!now) now = rivalOf(P, Math.max(P.best, score - 1));
    while (now && score > now.v) { over = now; till = t + PASSED_TICKS; now = rivalOf(P, Math.max(P.best, now.v)); }
    if (quiet) { till = 0; key = ''; out.text = ''; out.passed = false; return out; }
    const passed = t < till, gap = now && !passed ? now.v - score : 0, k = passed ? `p${over.v}` : now && gap <= NEAR_RUN ? `g${gap}` : '';
    if (k !== key) { key = k; out.passed = passed; out.text = passed ? `PASSED ${over.n}` : k ? `${now.n} · ${num(gap)} TO GO` : ''; }
    return out;
  };
}
