// A SOLO GAME's PRIVATE BEST PER LEVEL (COAST CLEAR ANY TIME — docs/coastclear.md "ANY TIME"). PURE, tiny, no imports: core/progress.js runs it inside the
// one transaction that counts a run. Kept in the account's own stats (pstats/{pid}/ccb = { e?, n?, x? } in whole seconds), told to its owner alone — never a
// board (core/boards.js has no row for it: that would make it public).
/**
 * `cur` = the bests so far · { k: the level's letter, lv: its name, s: this run's seconds as shown | null (it was no clear) }
 * → { next, r: { lv, s?, best, nb? (a new best), first? (the first clear), was? (the best before) } } — an EQUAL time is not a new best
 */
export function bestStep(cur, { k, lv, s = null }) {
  const was = Number(cur && cur[k]) > 0 ? Number(cur[k]) : null;
  if (!(s > 0)) return { next: cur || null, r: { lv, best: was } };
  const nb = was == null || s < was;
  return { next: nb ? { ...(cur || {}), [k]: s } : cur, r: { lv, s, best: nb ? s : was, ...(nb ? { nb: 1 } : {}), ...(was == null ? { first: 1 } : { was }) } };
}
/**
 * GLOW WORDS ANY TIME (docs/glow.md): one best, the more the better — the points, then the words (pstats/{pid}/gwa = { p, n }). `run` = { p, n, hh? (held: paid, never a best) }
 * → { next, r: { p, n, best: { p, n } | null, nb?, first?, was? } }
 */
export function wordBestStep(cur, { p, n, hh = 0 }) {
  const was = Number(cur && cur.p) > 0 ? { p: Number(cur.p), n: Number(cur.n) || 0 } : null, run = { p: Number(p) || 0, n: Number(n) || 0 };
  const nb = !hh && run.p > 0 && (!was || run.p > was.p || (run.p === was.p && run.n > was.n));
  return { next: nb ? run : cur || null, r: { ...run, best: nb ? run : was, ...(nb ? { nb: 1 } : {}), ...(nb && !was ? { first: 1 } : {}), ...(nb && was ? { was } : {}) } };
}
