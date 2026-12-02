// "X% OF PLAYERS HAVE THIS" — the short form (PURE; THE XP SCREEN + THE RACE, Dec 1 — WHERE IT CAME FROM): whole percents, UNDER 1 % = "<1%" (the
// server keeps one decimal there — api/_lib/owners.js#pctOf). progress/look.js#pctLine (the trophy case's words) + vault/source.js read it.
export const pctShort = p => (!p ? '' : p < 1 ? '<1%' : `${Math.round(p)}%`);
