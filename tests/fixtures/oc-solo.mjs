// OC10 — THE SERVER GRADES OVERCLOCK SOLO: honest play, as the screens play it (tests/overclock-oc10.test.mjs · server.test.mjs · the E2E's
// forged cases). PURE (Node): the seeded player sims (each type's own screen accounting — what it adds to `ok`, what it keeps as the proof
// value) + ONE WHOLE SOLO RUN as the phone writes it: the GO's seed, the head's order, the run's deal, a start + a leaf for every challenge.
import { rngFrom } from '../../js/core/rng.js';
import { generate, partsFor, REFLEX_TIMEOUT_MS, reflexCredit, rewirePower, rewireOk, normWord, compassFace, clashAnswer, closestCredit, timelineCorrect, sortOk } from '../../js/games/overclock/challenges.js';
import { RX_FLOOR_MS, rxMs, foldCredits, hlDir, OC_SCRIPT, soloFloorMs } from '../../js/games/overclock/grade.js';
import { ocSeedOf, soloOrder, makeLeaf, makeHead } from '../../js/games/overclock/proof.js';
import { computeResults, levelOf, MODES, CHALLENGE_MS } from '../../js/games/overclock/logic.js';
import { dealMatch } from '../../js/games/overclock/deal.js';
import { BANK_TYPES } from '../../js/games/overclock/banks.js';
import { ocBank, ocWords } from '../../api/_lib/oc-banks.js';

export const W = ocWords();
export const deps = type => ({ ...(BANK_TYPES.includes(type) ? { [type]: ocBank(type) } : {}), ...(type === 'unscramble' ? { answersFor: W.answersFor } : {}) });
// ------------------------------------------------------------------------------------------------ THE SCREENS' OWN ACCOUNTING (honest play)
// Each sim plays a challenge the way its ui/*.js screen does — what it adds to `ok` (view.js#part / #progress / #step) and what it keeps as the
// proof value (the picks api.pick keeps · the taps / the turns api.proof keeps) — p = how likely a part is right, `stop` = the clock ran out
const pickOf = (rand, arr) => arr[Math.floor(rand() * arr.length)];
export function playHonest(type, spec, rand, { p = 0.6, solo = true } = {}) {
  const fold = cs => foldCredits(cs);
  const stopAt = rand() < 0.2 ? Math.floor(rand() * (spec.parts + 1)) : spec.parts;   // (one in five: the 30 s ran out part way)
  const right = () => rand() < p;
  const list = (items, rightOf, wrongOf) => {
    const picks = [], cs = [];
    items.forEach((it, i) => { if (i >= stopAt) return; const r = right(); picks[i] = r ? rightOf(it) : wrongOf(it); cs.push(r ? 1 : 0); });
    return { ok: fold(cs), pv: picks };
  };
  switch (type) {
    case 'trivia': return list(spec.questions, q => q.c, q => (q.c + 1) % 4);
    case 'truefalse': return list(spec.items, it => it.truth, it => !it.truth);
    case 'math': return list(spec.problems, pr => pr.ans, pr => pr.ans + 1);
    case 'pattern': return list(spec.seqs, sq => sq.ans, sq => sq.ans - 3);
    case 'spellcheck': return list(spec.items, it => it.ans, it => (it.ans + 1) % 4);
    case 'stroop': return list(spec.items, it => clashAnswer(spec, it), it => pickOf(rand, ['red', 'blue', 'green', 'yellow'].filter(c => c !== it.color)));
    case 'oddone': return list(spec.grids, g => g.idx, g => (g.idx + 1) % (g.size * g.size));
    case 'count': {
      const picks = [], cs = [];
      spec.items.forEach((it, i) => { if (i >= stopAt) return; const v = it.ans + pickOf(rand, [0, 0, 0, 1, -1, 2, -2]); picks[i] = v; cs.push(v === it.ans ? 1 : Math.abs(v - it.ans) === 1 ? 0.5 : 0); });
      return { ok: fold(cs), pv: picks };
    }
    case 'sortit': {
      // (sortit.js: each card swiped right / wrong, or missed — null; step(sortOk(right, wrong)))
      let r = 0, w = 0; const picks = [];
      spec.cards.forEach((c, i) => { if (i >= stopAt) return; const x = rand(); if (x < 0.1) { picks[i] = null; return; } const ok = x < 0.1 + p * 0.9; picks[i] = ok ? c.s : 1 - c.s; if (ok) r++; else w++; });
      return { ok: Math.round(sortOk(r, w) * 100) / 100, pv: picks };
    }
    case 'timeline': {
      if (stopAt < 4) return { ok: 0, pv: '' };   // (never locked in: no order sealed — 0)
      const o = [0, 1, 2, 3].sort(() => rand() - 0.5).join('');
      return { ok: timelineCorrect(spec, [...o].map(Number)), pv: o };
    }
    case 'closest': {
      if (stopAt < 1) return { ok: 0, pv: null };
      const g = Math.round(spec.answer * (0.4 + rand() * 1.2) * 10) / 10;
      return { ok: Math.round(closestCredit(g, spec.answer) * 100) / 100, pv: g };
    }
    case 'reflex': {
      // (reflex.js: a tap's time kept in whole ms; the credit read from THAT number; SOLO — under THE REACTION FLOOR = TOO EARLY, a miss)
      const picks = [], cs = [];
      for (let i = 0; i < spec.parts; i++) {
        if (i >= stopAt) break;
        const x = rand();
        if (x < 0.12) { picks[i] = null; cs.push(0); continue; }                     // too early / too slow
        const raw = x < 0.2 ? 40 + rand() * 100 : 140 + rand() * 1000;                // (an anticipation — a tap in flight at the flash — or a reaction)
        const ms = rxMs(raw);
        if (solo && ms < RX_FLOOR_MS) { picks[i] = null; cs.push(0); continue; }
        picks[i] = ms; cs.push(reflexCredit(ms));
      }
      return { ok: fold(cs), pv: picks };
    }
    case 'memory': {
      // (memory.js: each right tap a part; the first slip ends the turn — every tap kept, in order)
      const taps = [];
      for (let i = 0; i < spec.seq.length && i < stopAt; i++) { if (right() || rand() < 0.5) taps.push(spec.seq[i]); else { taps.push((spec.seq[i] + 1) % 9); break; } }
      let ok = 0; for (let i = 0; i < taps.length; i++) { if (taps[i] !== spec.seq[i]) break; ok++; }
      return { ok, pv: taps };
    }
    case 'unscramble': {
      // (unscramble.js: the last word tried kept; solved = the word or another real word of the same letters)
      if (stopAt < 1) return { ok: 0, pv: [] };
      const x = rand();
      const guess = x < p ? spec.word : [...spec.word].reverse().join('');
      const okW = guess === spec.word || ([...guess].sort().join('') === [...spec.word].sort().join('') && W.isValid(guess));
      return { ok: okW ? 1 : 0, pv: [guess] };
    }
    case 'missinglink': {
      // (missinglink.js: solved = the answer kept; a wrong GO = the guess kept; SKIP (the first only) = part(false), its last guess stays)
      const picks = []; let ok = 0;
      spec.puzzles.forEach((pz, i) => { if (i >= stopAt) return; const x = rand(); if (x < p) { picks[i] = normWord(pz.answer); ok++; } else if (x < p + 0.2) picks[i] = 'ZZZQ'; });
      return { ok, pv: picks };
    }
    case 'higherlower': {
      const picks = []; let k = 0;
      for (; k < spec.pairs.length && k < stopAt; k++) { const r = right() || rand() < 0.5; picks[k] = r ? hlDir(spec.pairs[k]) : (hlDir(spec.pairs[k]) === 'up' ? 'down' : 'up'); if (!r) break; }
      let ok = 0; for (let i = 0; i < picks.length; i++) { if (picks[i] !== hlDir(spec.pairs[i])) break; ok++; }
      return { ok, pv: picks };
    }
    case 'compass': return list(spec.rounds, R => compassFace(R.start, R.turns), R => (compassFace(R.start, R.turns) + 1 + Math.floor(rand() * 3)) % 4);
    case 'rewire': {
      // (rewire.js: ok = rewireOk(solved, reach) set at each progress — the turns KEPT at the same moments (api.proof); none = 0)
      const pv = [];
      const [p0, p1] = spec.puzzles;
      const randomTurns = pz => pz.start.map(t => (rand() < 0.3 ? (t + 1 + Math.floor(rand() * 3)) % 4 : t));
      if (stopAt === 0) return { ok: 0, pv };
      const s0 = right();
      const t0 = s0 ? p0.solution.slice() : randomTurns(p0);
      const w0 = rewirePower(p0, t0);
      pv[0] = t0.join('');
      if (!w0.solved) return { ok: rewireOk(0, w0.reach), pv };
      if (rand() < 0.2) return { ok: rewireOk(1, 0), pv };   // (the second circuit never touched)
      const t1 = right() ? p1.solution.slice() : randomTurns(p1);
      const w1 = rewirePower(p1, t1);
      pv[1] = t1.join('');
      return { ok: w1.solved ? 2 : rewireOk(1, w1.reach), pv };
    }
    default: throw new Error(type);
  }
}

// ---------------------------------------------------------------------------------------------------- WHOLE RUNS through the server's judge

/**
 * one SOLO run played honestly, as the phone writes it: the GO's seed + the head's order, the run's own deal (the night memory's items), each
 * challenge started (ps = the server's stamp, playStartAt = the host's ≈ it) and ended (the leaf rides the done write: at = doneAt), its proof
 * value + its own ok. → { node, game (the room's, as the host wrote it), phone (the phone's own results), order, seed }
 */
export function playSoloRun({ code = 'MOON', uid = 'uOc10Player00000000000000001', mode = 'quick', go = 1_766_300_000_000, matchId = 'socten1', p = 0.7, used = {}, speed = 0.3, seedTag = '' } = {}) {
  const CODE = code, UID = uid;
  const total = MODES[mode], head = makeHead(mode, Object.keys(used).filter(k => k.startsWith('t-')).map(k => k.slice(2)));
  const seed = ocSeedOf(CODE, matchId, go), order = soloOrder(seed, mode, head.pl);
  const banks = Object.fromEntries(BANK_TYPES.map(t => [t, ocBank(t)]));
  const { deal } = dealMatch({ seed, order, total, banks, words: W.answersFor, used });
  const node = { h: head, go, c: {} }, phone = {}, ps = {};
  let t = go + 9000;
  const rand = rngFrom(`run:${matchId}:${seedTag}`);
  order.forEach((type, ci) => {
    const level = levelOf(ci, total), occ = order.slice(0, ci).filter(x => x === type).length, parts = partsFor(type, level);
    const spec = generate(type, { seed, ci, level, occ, deal: deal[ci] || null }, deps(type));
    const { ok, pv } = playHonest(type, spec, rand, { p });
    const start = t; ps[ci] = start + 40;                              // (the host's playStartAt ≈ the server's ps stamp — 40 ms of latency)
    const floor = soloFloorMs(type, spec, parts);
    // (SIGNAL LOCK's honest wall time IS its script: the first wait, each round's seeded wait + its tap (a miss: up to the timeout), the gaps)
    const rxTook = type === 'reflex' ? OC_SCRIPT.rxFirst + (spec.parts - 1) * OC_SCRIPT.rxNext + spec.delays.reduce((t, d, i) => t + d + (pv[i] != null ? pv[i] : rand() < 0.5 ? 300 : REFLEX_TIMEOUT_MS), 0) + Math.round(rand() * 900) : 0;
    const took = type === 'reflex' ? rxTook : Math.round(floor + 200 + (CHALLENGE_MS - floor - 400) * speed * rand());
    const done = ok >= 0 && rand() < 0.85, at = start + (done ? took : CHALLENGE_MS + 300);
    node.c[ci] = { ...makeLeaf({ pv, deal: deal[ci] || null, start, ok, done }), at };
    phone[ci] = computeResults({ id: 'overclock', order, total, ci, participants: { [UID]: true }, playStartAt: start }, { [UID]: { ok, done, ...(done ? { doneAt: at } : {}) } }, null)[UID];
    t = at + 3000 + 3200 + Math.round(rand() * 4000);
  });
  const game = { id: 'overclock', matchId, phase: 'final', seed, order, total, settings: { mode }, participants: { [UID]: true }, ps, results: Object.fromEntries(Object.entries(phone).map(([ci, r]) => [ci, { [UID]: r }])) };
  return { node, game, phone, order, seed, total, code, uid, matchId };
}
