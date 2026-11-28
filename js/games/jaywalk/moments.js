// JAYWALK J1 — THE MATCH MOMENTS, the PURE half (docs/jaywalk.md "THE MATCH MOMENTS"; the screen: moments-view.js). Every "out" keys off
// The long notes: docs/games/jaywalk-notes.md
export const OUT_MERGE_MS = 1000;
export const BANNER_MS = 1500;
export const X_MS = 1500;
export const H2H_STRIP_MS = 3000;
export const H2H_MS = 5000;
export const LAST_MS = 2600;           // (LAST ONE STANDING's card)

/** THE GRAVESTONES — LIGHT near the kid (PURE; JT2's add-on — the owner, Nov 22: "they read as faded"): a mark at p = [x, y, cell] (stage px) … */
export const GRAVE_NEAR = 0.5, GRAVE_AHEAD = 1.5;
export function graveAhead(p, kid) {
  if (!p || !kid) return false;
  const c = Math.max(8, Number(kid[2]) || 40);
  return p[1] > kid[1] - c * GRAVE_AHEAD && p[1] <= kid[1] - c * GRAVE_NEAR;
}

export const createMoments = () => ({ base: false, seen: {}, h2h: false, last: false });

/** a player's end as the moments read it: null (still in) · { out: bool (false = THE MOTHERSHIP took them), l (lanes) } */
// (JAYWALK FIXES + MATCH: a LEAVER's end (`w: 'left'` — view.js#leaveEnd) is no OUT: nothing got them — they left. THE ANTI-CHEAT PASS
//  (the owner, Nov 28): a leaver gets its OWN moment — a `left` event, the banner's "MIA LEFT" form, no gravestone — and HEAD TO HEAD + LAST
//  ONE STANDING react to it exactly as to an out)
const endOf = e => (e && typeof e === 'object' ? { out: e.w !== 'taken' && e.w !== 'quiet' && e.w !== 'left', gone: e.w === 'left', l: Math.max(0, Math.floor(Number(e.l) || 0)) } : null);

/** … */
export function stepMoments(M, { ids, me, ends = {}, mine = null, lanes = {} }) {
  const end = u => endOf(u === me ? mine : ends[u]);
  const alive = ids.filter(u => !end(u)), n0 = ids.length, events = [];
  if (!M.base) {
    M.base = true;
    for (const u of ids) if (end(u)) M.seen[u] = 1;
    M.h2h = alive.length <= 2; M.last = alive.length <= 1;
    return { events, alive, duel: duelOf(M, alive, n0) };
  }
  let outs = 0;
  for (const u of ids) {
    const e = end(u);
    if (!e || M.seen[u]) continue;
    M.seen[u] = 1;
    if (!e.out && !e.gone) continue;
    outs++;
    if (u !== me) events.push({ k: e.gone ? 'left' : 'out', uid: u, l: e.l, left: alive.length });
  }
  if (outs && !M.h2h && n0 >= 3 && alive.length === 2) { M.h2h = true; events.push({ k: 'h2h', a: alive[0], b: alive[1] }); }
  if (alive.length < 2) M.h2h = true;
  if (outs && !M.last && n0 >= 2 && alive.length === 1 && alive[0] === me) {
    M.last = true;
    const other = Math.max(0, ...ids.filter(u => u !== me).map(u => Number(lanes[u]) || 0));
    events.push({ k: 'last', lead: (Number(lanes[me]) || 0) - other });
  }
  if (alive.length < 1 || (alive.length === 1 && alive[0] !== me)) M.last = true;
  return { events, alive, duel: duelOf(M, alive, n0) };
}
/** the duel strip's two (null = none): exactly two still in — a 2-player match always, a 3+ match once it has narrowed (its HEAD TO HEAD) */
const duelOf = (M, alive, n0) => (alive.length === 2 && n0 >= 2 && (n0 === 2 || M.h2h) ? [alive[0], alive[1]] : null);

/** the OUT banner's words: names → "MIA IS OUT" · "MIA + LIAM OUT"; the line under it: one out "87 LANES · 3 LEFT", merged "2 LEFT".
 *  THE LEFT FORM (a `gone` entry — a player who LEFT): "MIA LEFT" · "MIA + LIAM LEFT" (every one of them left; a mix = OUT) */
export const bannerVerb = list => (list.length && list.every(x => x.gone) ? 'LEFT' : list.length === 1 ? 'IS OUT' : 'OUT');
export function bannerWords(list, left) {
  const names = list.map(x => x.name), one = list.length === 1;
  const sub = `${one ? `${list[0].l} ${list[0].l === 1 ? 'LANE' : 'LANES'} · ` : ''}${left} LEFT`;
  return { head: `${one ? names[0] : names.join(' + ')} ${bannerVerb(list)}`, sub };
}
/** LAST ONE STANDING's line: "+23 LANES AHEAD · KEEP GOING" — behind the farthest out: "12 LANES TO THE LEAD · KEEP GOING" */
export const lastWords = lead => (lead > 0 ? `+${lead} ${lead === 1 ? 'LANE' : 'LANES'} AHEAD · KEEP GOING` : lead === 0 ? 'LEVEL WITH THE LEAD · KEEP GOING' : `${-lead} ${lead === -1 ? 'LANE' : 'LANES'} TO THE LEAD · KEEP GOING`);
