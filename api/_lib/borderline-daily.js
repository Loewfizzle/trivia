// BORDERLINE on the server (docs/borderline.md "THE DAILY"): THE DAILY CARTRIDGE that hands out ONE STEP AT A TIME and judges every answer. The day's set: borderline-deck.js (THE DAILY SECRET, never
// the date); the judge: borderline-run.js; both PURE. Here: where they are kept, and what the daily module asks of a cartridge.
//   dsched/borderline           = the deck (what was dealt, the newest day's own set) — server only, never in the nightly backup
//   dly/borderline/{day}/b      = the day's set, written once on its first call; a day dealt never changes
//   dly/borderline/{day}/p/{pid}= a run's record (borderline-run.js)
//   start → { run: the way so far + the open step } · open { k } · answer { k, i | put } · finish → the score from THIS record. Nothing a phone says about its score or its time is read
import { ref, val } from './fb.js';
import { dailySecret } from './daily-secret.js';
import { streakDay } from '../../js/core/streak.js';
import { dealDay } from './borderline-deck.js';
import { POINTS, BL_HOLD, act, newRun, paceOf, sound, sumOf, tidy, told, viewOf, FIND_AT, STEPS } from './borderline-run.js';

export const DECK_PATH = 'dsched/borderline';
const DAYS = new Map(), ok = v => !!(v && v.v === 1 && Array.isArray(v.w) && v.w.length === 5 && Array.isArray(v.s) && v.s.length === 5);
/** THE DAY's set: memory → the stored one → the next five + five of the deck. Never a day that has not come */
export async function blDay(day, now = Date.now()) {
  if (DAYS.has(day)) return DAYS.get(day);
  const path = `dly/borderline/${day}/b`; let set = await val(path);
  if (!ok(set)) {
    if (day > streakDay(now)) throw new Error('borderline: that day has not come');
    const secret = await dailySecret(day); let own = null;
    const tx = await ref(DECK_PATH).transaction(cur => { own = null; if (cur && cur.day === day && ok(cur.set)) return undefined; const d = dealDay(cur && cur.day > day ? { ...cur, set: null } : cur, day, secret); own = d.set; return cur && cur.day > day ? undefined : d.deck; });      // (a day before the newest one, never played: dealt beside the deck)
    const deck = tx.snapshot.val(), made = deck && deck.day === day && ok(deck.set) ? deck.set : own;
    const kept = (await ref(path).transaction(cur => (ok(cur) ? undefined : made))).snapshot.val(); set = ok(kept) ? kept : made;
  }
  DAYS.set(day, set); for (const k of [...DAYS.keys()].slice(0, -3)) DAYS.delete(k);
  return set;
}
export const forgetBlDays = () => DAYS.clear();

/** the finished run, for its end card (part B draws it): the four rows, and every question with what was right and what was picked */
export function endOf(record, set) {
  if (!record || !sound(record, set)) return null; const t = record.a.map((_, k) => told(record, set, k)), v = viewOf(record, set), five = t[FIND_AT].ok, caps = v.order.map((i, j) => [i, t[FIND_AT + 1 + j]]).sort((a, b) => a[0] - b[0]);
  return { v: 1, right: v.right, of: POINTS, ms: v.ms, rows: [0, 1].map(q => set.w.map((_, i) => t[i * 2 + q].ok)).concat([five, caps.map(c => c[1].ok)]),
    list: set.w.map((s, i) => ({ key: s.key, name: s.name, capital: s.capital, said: s.asks.map((a, q) => (t[i * 2 + q].pick < 0 ? null : a.choices[t[i * 2 + q].pick])) })), states: set.s.map((s, i) => ({ key: s.key, name: s.name, capital: s.capital, put: t[FIND_AT].put[i], said: caps[i][1].pick < 0 ? null : s.ask.choices[caps[i][1].pick] })) };
}

export const BORDERLINE_DAILY = {
  id: 'borderline', name: 'BORDERLINE', better: 'high', buckets: POINTS + 1, bucket: s => s,
  judged: true, answerStart: true,                                 // (the first country is handed out as the START is ANSWERED: a slow server is never on the player's time)
  moves: ['open', 'answer', 'pause', 'resume'],
  load: (day, now) => blDay(day, now),
  /** START on a run that goes on: a question whose time ran out while nobody was there is settled now, and the next one handed out */
  begin: ({ record, startedAt, now, data }) => (data ? (record ? tidy(record, now) : newRun(startedAt)) : record),
  resume: ({ record, startedAt, data }) => (data ? viewOf(record || newRun(startedAt), data) : null),
  act: ({ action, body, record, startedAt, now, data, room = false }) => act(action, body, { record, startedAt, now, set: data, room: !!room }),
  /** THE HOLD: XP + the streak day paid; the row, the points and the cards wait for /admin's RELEASE */
  heldDay: ({ record }) => !!(record && record.hh),
  heldRow: (record, pid) => { const ms = record && record.a ? Math.round([...record.a].filter((_, k) => k !== FIND_AT).reduce((t, l) => t + (Number(String(l).split(',')[1]) || 0), 0) / (STEPS - 1)) : 0; return { uid: pid, board: 'borderline-daily', v: 'held', g: 'borderline', f: ms, ff: '', so: 0, hm: ms, hl: BL_HOLD.avgMs }; },
  /** THE SCORE: right answers, 0 to 20, from the server's record alone */
  verify(seed, result, { record, data } = {}) { return record && data && sound(record, data) ? sumOf(record, data).right : null; },
  /** a tie goes to the shorter answering time (borderline-run.js#timeOf — THE TWO STAMPS), then to the earlier finish */
  tieData: true,
  tie: ({ record, data } = {}) => (record && data && sound(record, data) ? { t: sumOf(record, data).ms, at: Number(record.e) } : null),
  /** a finished run read back (`ended`) · SHARE TODAY's numbers (no country, no state) */
  endView: ({ record, data }) => endOf(record, data),
  share: ({ record, data }) => { const v = endOf(record, data); return v ? { right: v.right, of: v.of, rows: v.rows } : null; },
};
export { paceOf };
