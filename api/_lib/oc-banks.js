// THE BEFORE-LAUNCH PASS — OVERCLOCK's pools for THE SERVER's RE-GRADE (js/games/overclock/regrade.js): the same BUILT files the phones fetch
// (js/games/overclock/banks.js — data/oc/*.json, each under its key), read from this deployment's own copy, once per warm function.
// Each file by its own literal URL (Vercel's file tracing follows `new URL('<literal>', import.meta.url)` — a computed name it can't see).
import { readFileSync } from 'node:fs';
import { BANK_FILES } from '../../js/games/overclock/banks.js';

const URLS = {
  trivia: new URL('../../data/oc/trivia.json', import.meta.url),
  truefalse: new URL('../../data/oc/truefalse.json', import.meta.url),
  timeline: new URL('../../data/oc/timeline.json', import.meta.url),
  closest: new URL('../../data/oc/closest.json', import.meta.url),
  missinglink: new URL('../../data/oc/missinglink.json', import.meta.url),
  spellcheck: new URL('../../data/oc/spellcheck.json', import.meta.url),
  sortit: new URL('../../data/oc/sortit.json', import.meta.url),
  higherlower: new URL('../../data/oc/higherlower.json', import.meta.url),
};
const cache = {};
/** the pool a type deals from ({} for a type with none) — null when the file can't be read (the re-grade then refuses nothing it can't check) */
export function ocBank(type) {
  if (!BANK_FILES[type]) return {};
  if (cache[type] !== undefined) return cache[type];
  try { const d = JSON.parse(readFileSync(URLS[type], 'utf8')); cache[type] = d[BANK_FILES[type].key] || null; } catch (e) { console.warn('oc bank', type, e.message); cache[type] = null; }
  return cache[type];
}

// OC10 — THE SERVER GRADES OVERCLOCK SOLO: UNSCRAMBLE's word lists (the deal's index + "any real word") — the same built files the phones fetch
// (js/games/cipher/words.js — data/words/{answers,valid}-{5,6,7}.json), each by its literal URL (Vercel's file tracing), read once per warm function
import { setLists, answersFor as wordsFor, isValidGuess, isLoaded } from '../../js/games/cipher/words.js';
const WORDS = {
  5: [new URL('../../data/words/answers-5.json', import.meta.url), new URL('../../data/words/valid-5.json', import.meta.url)],
  6: [new URL('../../data/words/answers-6.json', import.meta.url), new URL('../../data/words/valid-6.json', import.meta.url)],
  7: [new URL('../../data/words/answers-7.json', import.meta.url), new URL('../../data/words/valid-7.json', import.meta.url)],
};
/** → { answersFor(len), isValid(word) } — the lists loaded once (a length the server can't read answers null: that UNSCRAMBLE is not rebuilt) */
export function ocWords() {
  for (const [n, [a, v]] of Object.entries(WORDS)) {
    if (isLoaded(Number(n))) continue;
    try { setLists(Number(n), JSON.parse(readFileSync(a, 'utf8')), JSON.parse(readFileSync(v, 'utf8'))); } catch (e) { console.warn('oc words', n, e.message); }
  }
  return { answersFor: wordsFor, isValid: isValidGuess };
}
