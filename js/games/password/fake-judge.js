// THE PASSWORD — THE PRACTICE JUDGE (PW1's preview; its own module since NORDHOUSE, Dec 30): fixed practice words + the same pure rules the server runs (logic.js), a record in memory. No account,
// no /api, nothing saved, and never a real day's word. The preview (tests/integration/password-preview.html) + THE LOOK PAGE (/password-look) mount the real view on it.
//   fakeJudge({ words, valid, day, startedAt, startMs, dead, marks }) → a judge (judge.js's shape) + { record, answers, score, startedAt }
//   playTo(judge, d1, d2)   the record played forward with the rules (each door's list stops the moment that door closes)
import { dayStartAt } from '../../core/streak.js';
import { createRun, serverGuess, runView, recordOf, canGuess, cleanWord } from './logic.js';

export const PRACTICE = Object.freeze(['CRANE', 'LIGHT']);
export const ENDS = Object.freeze({
  crack: w => [['TRAIN', 'CRATE', w[0]], ['STORM', w[1]]],
  fail1: () => [['TRAIN', 'CRATE', 'PLUMB', 'STORK', 'MOUND', 'FIGHT'], []],
  fail2: w => [['TRAIN', w[0]], ['STORM', 'PLUMB', 'STORK', 'MOUND', 'FIGHT', 'CHAIR']],
});
/** the public spelling list + the practice words */
export async function practiceList(words = PRACTICE) {
  const V = new Set(await fetch(new URL('../../../data/words/valid-5.json', import.meta.url)).then(r => r.json()).then(s => s.toUpperCase().match(/.{5}/g)).catch(() => []));
  for (const w of words) V.add(w);
  return V;
}
const tick = (ms = 30) => new Promise(r => setTimeout(r, ms));
const no = (message, code, status) => Object.assign(new Error(message), { code, status });
export function fakeJudge({ words = PRACTICE, valid = new Set(words), day, startedAt = Date.now(), startMs = 0, dead = 0, marks = run => run }) {
  const T1 = Date.now(), now = () => dayStartAt(day) + 10 * 3600e3 + (Date.now() - T1);   // (the server's clock: 2 pm of the practice day, so the countdown runs whatever today is)
  const W = words, view = o => runView(judge.record, W, { startedAt: judge.startedAt, ...o });
  const judge = {
    kind: 'fake', record: null, startedAt, answers: W, score: null, dead,   // (dead = so many first starts lost on the line)
    async start() { await tick(); if (startMs) await tick(startMs); if (this.dead > 0) { this.dead--; throw no('offline', 'offline', 0); } return { startedAt: this.startedAt, done: this.score, run: marks(view({ day, uid: 'me' })), day, now: now() }; },
    async guess(word) {
      await tick();
      const g = cleanWord(word);
      if (!g || !valid.has(g)) throw no('Not in the word list.', 'not_a_word', 422);
      const run = view(), why = canGuess(run);
      if (why) throw no('closed', why === 'done' ? 'finished' : 'closed', 409);
      const { run: next, resp } = serverGuess(run, g, W, Date.now());
      this.record = recordOf(next);
      if (resp.done) resp.finishedAt = next.finishedAt;
      return resp;
    },
    async finish() { await tick(); const run = view(); if (!run.done) throw no('not done', 'not_done', 409); const again = this.score != null; this.score = (2 - run.doors.filter(d => d.state === 'solved').length) * 100 + run.doors.reduce((s, d) => s + d.guesses.length, 0); return { score: this.score, again }; },
    canType: w => valid.has(cleanWord(w) || ''),
  };
  return judge;
}
export function playTo(judge, d1 = [], d2 = []) {
  let run = createRun({ startedAt: judge.startedAt });
  const play = (ws, di) => { for (const w of ws) if (!canGuess(run) && run.door === di) run = serverGuess(run, w, judge.answers, Date.now() - 2000).run; };
  play(d1, 0);
  if (run.door === 1 && !run.done) play(d2, 1);
  judge.record = recordOf(run);
  return run;
}
