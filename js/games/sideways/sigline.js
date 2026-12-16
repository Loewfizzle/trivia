// SIDEWAYS — THE SIGNATURE's LINE (THE HOLD + THE CAP, Dec 16 — docs/sideways.md "THE SIGNATURE HOLDS"). PURE, NO IMPORTS: the numbers alone,
// so the report (core/match-report.js — it reaches phones) can name the line without the bots (signature.js measures; it imports bot.js and is
// the SERVER's — tests/sideways-no-bot.test.mjs keeps it off every live page).
/** from: a run of fewer corners is not measured · cap: the changes asked at most · agree / want: THE LINE (‰ — ACE-AGREE ≥ 40 % or ACE-WANT ≥ 80 %)
 *  · changes: the fewest changes asked for a verdict */
export const SIG = Object.freeze({ from: 40, cap: 300, agree: 400, want: 800, changes: 60 });
/** does THE SIGNATURE hold this run? (SIG.from+ corners, SIG.changes+ changes asked, ACE-AGREE ≥ SIG.agree or ACE-WANT ≥ SIG.want) */
export const sigFlag = (corners, s) => !!s && corners >= SIG.from && s.n >= SIG.changes && (s.a >= SIG.agree || s.w >= SIG.want);
