// THE DAILY KIT — THE JUDGE on the phone (DM1 — FABLE REVIEW #1, 10): ONE factory for a SERVER-JUDGED daily's calls (THE PASSWORD, COAST
// CLEAR): start (the run's own day asked for — DFIX1, js/daily/run-day.js), its moves (each carries the run's day), finish (then the next start
// opens today's). Everything goes through js/profile/api.js (fetch + the ID token — no database socket: THE PARKED DATABASE never wakes).
//   const j = createDailyJudge('coastclear', { moves: { dig: cell => ({ cell }), pause: () => ({}) } })
//   j.start() → { startedAt, done, run, day, now, owner? } · j.dig(cell) → the server's answer · j.finish() → { score, stand, outcome, counted }
import { api } from '../profile/api.js';
import { runDay } from './run-day.js';
import { todayNow } from './today.js';

export function createDailyJudge(game, { moves = {}, start = null } = {}) {
  const rd = runDay(game);
  const call = (action, extra) => api('daily', rd.with({ action, game, ...extra }));
  const judge = {
    kind: 'api',
    game,
    /** the day the start will ask for: the run in flight's, else the day today's list says this account started → a day key, or null = today's (THE PASSWORD dresses for it before the answer) */
    expects() { const t = todayNow(); return rd.asked() || (t && t.startedDay && t.startedDay[game]) || null; },
    async start() {
      // (THE BUG HUNT, Dec 21: a run still going on YESTERDAY's day, opened on ANOTHER phone — the server's `today` names its day; without it RESUME
      //  started today's run, its clock running)
      const asked = judge.expects();
      const r = await api('daily', { action: 'start', game, ...(start || {}), ...(asked ? { day: asked } : {}) });   // (J2: `start` — a cartridge's own START fields: JAYWALK's `cvs`)
      rd.started(r);
      return { startedAt: r.startedAt, done: r.done, run: r.run, day: r.day, now: r.now, ...(r.took ? { took: r.took } : {}), ...(r.owner ? { owner: true } : {}), ...(r.ended ? { ended: r.ended, fin: r.fin || null } : {}) };   // (DFIX5 — the owner's readout: the server's word · HIGH RISE DAILY A: a held run the START ended — its finish)
    },
    async finish(x = null) { const r = await call('finish', { result: null, ...(x || {}) }); rd.scored(); return r; },
  };
  // (THE DROP A: a move body may ask for `$ka` — sent with keepalive, so it lands though the page is going: THE DROP's checkpoint on pagehide)
  for (const [name, body] of Object.entries(moves)) judge[name] = (...a) => {
    const b = { ...(body(...a) || {}) }, ka = !!b.$ka;
    delete b.$ka;
    return ka ? api('daily', rd.with({ action: name, game, ...b }), { keepalive: true }) : call(name, b);
  };
  return judge;
}
