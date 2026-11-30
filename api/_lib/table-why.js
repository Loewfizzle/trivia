// THE FRIENDS FIX (Nov 29) — WHY ISN'T A FRIEND ON MY TABLE (/admin → Friends): the reason for ONE player, PURE (no fb.js — tests/table-why.test.mjs
// runs it in Node). The reads are api/_lib/friends.js#tableCheck's; nothing here writes, and no answer carries a profile id.
//   f = { mine (in YOUR friends), theirs (you are in THEIR friends), asked 'in' | 'out' | null, over (past the table's 12), gone (no profile),
//         hidden, v (pstats b/{board}/a as stored), rows { all, week } (their own board rows: sort value | null), sortV (v as the board sorts it),
//         held (held runs waiting on this board), plays, min (the listing's counted plays), twin (a board row of ANOTHER account with this name) }
//   → { on, why, words: [the plain lines, the reason first] }
export function tableWhy(f) {
  const num = typeof f.v === 'number' && Number.isFinite(f.v), row = f.rows || {}, words = [];
  const has = row.all != null || row.week != null;
  const out = (why, ...w) => ({ on: false, why, words: [...w, ...words] });
  if (!f.mine) {
    const w = f.theirs ? 'YOU ARE ON THEIR LIST, THEY ARE NOT ON YOURS' : f.asked === 'in' ? 'THEY ASKED YOU — NOT ACCEPTED YET' : 'YOU ASKED THEM — NOT ACCEPTED YET';
    return out(f.theirs ? 'one-side' : 'asked', `NOT A FRIEND: ${w}`);
  }
  if (!f.theirs) words.push('ONE SIDE ONLY: THEY DO NOT HAVE YOU AS A FRIEND');
  if (f.gone) return out('gone', 'THEIR PROFILE IS GONE');
  if (f.over) return out('over', 'PAST THE TABLE’S FRIENDS LIMIT (THE ONES YOU PLAY WITH COME FIRST)');
  if (f.hidden) return out('hidden', 'HIDDEN FROM THE BOARDS');
  if (f.v != null && !num) return out('shape', 'THE STORED BEST IS NOT A NUMBER');
  if (!num) {
    if (f.held) words.push('HELD: A RUN WAITS ON YOUR HELD LIST');
    if (has) return out('missing', `THE BOARD HAS A ROW (${[row.all != null ? 'ALL TIME' : '', row.week != null ? 'THIS WEEK' : ''].filter(Boolean).join(' + ')}), THE STORED BEST IS MISSING`);
    if (f.twin) return out('twin', `ANOTHER ACCOUNT: THE BOARD’S ROW WITH THIS NAME IS A DIFFERENT PLAYER (${f.twin})`);
    if (f.held) return out('held');
    return out('none', 'NO BEST STORED FOR THIS BOARD');
  }
  if (row.all == null) words.push(Number(f.plays) < Number(f.min) ? `NOT ON THE BOARD YET: ${Number(f.plays) || 0} OF ${f.min} COUNTED PLAYS` : 'NO ALL TIME ROW ON THE BOARD');
  else if (f.sortV != null && row.all !== f.sortV) words.push('THE BOARD’S ROW IS A DIFFERENT NUMBER');
  if (f.twin) words.push(`ALSO ON THE BOARD: ANOTHER ACCOUNT WITH THIS NAME (${f.twin})`);
  return { on: true, why: 'on', words: ['ON YOUR TABLE', ...words] };
}
