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
