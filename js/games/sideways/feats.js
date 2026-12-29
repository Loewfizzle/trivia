// SIDEWAYS — THE CARDS' FEATS (THE CARDS PASS, Dec 18 — docs/sideways.md "THE CARDS"; the owner's picks: docs/games/plan.md). PURE (no
// view, no DOM): the SERVER's own replay of a run (proof.js#judgeNode's answer — solo, a match's node, a daily try) → the feat words its
// row carries (`ft`). Only a run judged on rule set v13 or later earns one (GOLD GEMS are v13's; nothing retroactive — a stored try is never
// re-read for a feat it did not carry). The words become the flags `sideways-<word>` (core/achievements.js · core/progress.js) → the cards
// (api/_lib/catalog.js): GOLD RUSH · SHAKEDOWN · END OF THE LINE. The client never writes a card. No import (core/match-report.js reads
// FEAT_WORDS: never the rules' tables through it).

/** goldrush = 8+ GOLD GEMS in one run · shakedown = 2+ cops WRECKED in one run (THE SHAKE) · endofline = reached THE TUNNEL CITY (road
 *  stage 12 from 0, shown as stage 13: the 120th corner — U10, Dec 29: judged for new runs only, no stored row is ever re-read — districts.js#TUNNEL_FROM, held to it by tests/sideways-cards.test.mjs) */
export const FEATS = Object.freeze({ goldrush: 8, shakedown: 2, endofline: 12 });
export const FEAT_WORDS = Object.freeze(Object.keys(FEATS));
/** the judge's answer → 'goldrush shakedown endofline' ('' = none) */
export function featsOf(v) {
  const m = v && v.ok ? /^v(\d+)$/.exec(String(v.rules || '')) : null;   // (the rule set's name — 'v13': tuning.js#RULE_SETS' keys)
  if (!m || !(Number(m[1]) >= 13)) return '';
  const n = x => Math.max(0, Math.floor(Number(x) || 0));
  return [n(v.gems) >= FEATS.goldrush ? 'goldrush' : '', n(v.wrecks) >= FEATS.shakedown ? 'shakedown' : '', n(v.stage) >= FEATS.endofline ? 'endofline' : ''].filter(Boolean).join(' ');
}
/** a row's `ft` read back: only the known words (a row is the server's own, but a word it never wrote is never a flag) */
export const featWords = ft => String(ft || '').split(' ').filter(k => FEAT_WORDS.includes(k));
