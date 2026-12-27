// SIDEWAYS — THE END SCREEN's BODY in the cartridge (P4A — FREEFALL's final.js is the pattern; P5B: its layout EXACTLY — css/sideways.css "THE
// END SCREEN = FREEFALL's"): the console's podium frame (ui/final.js —
// END-SCREEN STANDARD A: its BAR in SIDEWAYS's ELECTRIC VIOLET = PLAY AGAIN, SHARE | HOME) with this body: the cause · the big number ·
// CORNERS · "N PERFECTS" · YOUR BEST n · AVG n — then THE END-SCREEN BOARD (index.js#END_BOARD — the console's shared block).
import { lazyImport } from '../../ui/lazy-import.js';
import { h } from '../../ui/dom.js';
import { endWords } from './logic.js';
import { endCard } from './endscreen.js';
import { BOARD, SRV_BEST_KEY, BEST_KEY, cleanBest, wouldLine, hintFor, closeLine, ownsFrom, longestStreak, STREAK_KEY } from './lines.js';

const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* fine */ } } };
let SH = null;
const shareMod = () => lazyImport(import('./share.js'), './share.js').then(m => (SH = m));
/** what the share card needs that the results do not carry: a new best (this phone's knowledge) + the run's look */
let extraNow = { isNew: false, look: 'night' };
const extra = () => extraNow;
export const setShareExtra = e => { extraNow = { ...extraNow, ...e }; };
/** FIX A — S7 (a): an UNPROVEN solo run (no GO — offline at the tap, a second tab, a refused node) has no row: the phone's own count + WHY
 *  (screen.js#over) — the end screen says NOT COUNTED + that line, never "THE RUN IS OVER · 0 CORNERS" */
let runNote = { matchId: '', corners: 0, why: '' };
export const setRunNote = n => { runNote = { matchId: String((n && n.matchId) || ''), corners: Math.max(0, Math.floor(Number(n && n.corners) || 0)), why: String((n && n.why) || '') }; };
/** FIX A — S7 (c): a CUT run (the judge counted it up to a point — the row's `cw`: director.js) → its line */
export const CUT_WORDS = Object.freeze({ behind: 'COUNTED TO WHERE THE SIGNAL DROPPED', pause: 'COUNTED TO THE PAUSE', hold: 'COUNTED TO THE PAUSE', thumb: 'COUNTED TO THE BURST OF TAPS' });
export const cutWords = cw => (Object.prototype.hasOwnProperty.call(CUT_WORDS, cw) ? CUT_WORDS[cw] : 'COUNTED UP TO WHERE THE PROOF STOPPED');
/** FIX A — S7 (d): the server kept the run off THE BOARD (its answer's `rjw` — api/report.js) → ONE line ('held' has its own: checked()) */
const REFUSED = Object.freeze({ thumb: 'A BURST OF TAPS THE CHECK REFUSED', after: 'THE CHECK MET A DIFFERENT ROAD', rules: 'AN OLD VERSION OF THE GAME', copy: 'A COPY OF ANOTHER RUN', 'late go': 'IT STARTED TOO LATE', 'no go': 'IT NEVER STARTED' });
export const boardWords = v => `NOT ON THE BOARD — ${Object.prototype.hasOwnProperty.call(REFUSED, v) ? REFUSED[v] : 'THE CHECK REFUSED IT'}`;
const warmShare = (game, state) => shareMod().then(m => m.warmShare(game, state, extra)).catch(() => {});
/** SHARE (index.js#shareRun — the console's universal footer): the picture alone, in the tap's own turn */
export const shareNow = (game, state) => (SH ? SH.shareRun(game, state, extra) : shareMod().then(m => m.shareRun(game, state, extra)));

/** the server's answer (profile/queue.js — it REPLAYED the run): THE SWITCH OFF = WOULD COUNT (the owner's line) · counting ON = NEW BEST /
 *  YOUR BEST + THE AVERAGE (a dash under 5 counted runs). /api down = just the number. */
function serverAnswer(el, EC, game, code, state, near) {
  lazyImport(import('../../profile/queue.js'), '../../profile/queue.js').then(Q => {
    const k = Q.matchKey(code, game.matchId);
    const show = o => {
      if (!o || !el.isConnected) return;
      if (o.would) { EC.close(''); EC.would(wouldLine(o.would)); el.dataset.would = String(o.would.corners != null ? o.would.corners : o.would.floor); return; }
      if (o.hd) { EC.checked(); near = () => ''; EC.close(''); }
      if (o.items) EC.cards(o.items);   // (THE CARDS PASS: a card this run unlocked — the server's own answer)
      { const why = (Array.isArray(o.rjw) ? o.rjw : []).find(v => v && v !== 'held'); if (why) { EC.close(''); EC.note(boardWords(why)); return; } }   // (FIX A — S7 (d))
      const pb = (o.pbs || []).find(x => x.b === BOARD), cur = (o.bests || {})[BOARD], av = o.av && BOARD in o.av ? o.av[BOARD] : undefined;
      if (pb) {
        ls.set(SRV_BEST_KEY, cleanBest(pb.v)); EC.best(cleanBest(pb.v), pb.prev != null && cleanBest(pb.prev) > 0, av);
        // (FIX B — S11: NEW BEST on the card = the server's own answer — the card is drawn again with it)
        const nb = pb.prev != null && cleanBest(pb.prev) > 0;
        if (nb !== extraNow.isNew) { setShareExtra({ isNew: nb }); shareMod().then(m => { m.redraw(game); m.warmShare(game, state, extra); }).catch(() => {}); }
      }
      else if (cur != null) { ls.set(SRV_BEST_KEY, cleanBest(cur)); EC.best(cleanBest(cur), false, av); EC.close(near(cleanBest(cur))); }
    };
    show(Q.outcomeFor(k));
    const off = Q.onOutcome((kk, o) => { if (kk === k) show(o); });
    const iv = setInterval(() => { if (!el.isConnected) { clearInterval(iv); off(); } }, 3000);
  }).catch(() => {});
}

export function finalScene(el, game, state) {
  const uid = state && state.uid, code = state && state.code, solo = !game || game.mode === 'solo';
  el.classList.add('sw-fin'); el.dataset.mode = solo ? 'solo' : 'match';
  if (!solo) el.dataset.podium = 'all';
  if (!(game && game.participants && game.participants[uid])) return;   // (a watcher — a late joiner: the frame's block shows the match)
  warmShare(game, state);
  const r = ((game && game.results) || {})[uid] || {};
  // (FIX A — S7 (a): a solo run with no GO is NOT COUNTED — the phone's own count + why, never "THE RUN IS OVER · 0 CORNERS")
  const unproven = solo && !(Number(r.go) > 0) && !r.bad && runNote.matchId === game.matchId && !!runNote.why;
  const corners = unproven ? runNote.corners : Math.max(0, Math.floor(Number(r.c) || 0));
  const EC = endCard({});
  // U1 — SO CLOSE + YOUR STREAK: SOLO and counted only (a match's end stays as it was) — the judge's own numbers (`gm` · `wk`: director.js)
  const counted = solo && !unproven && !r.bad && !game.unproven, gems = Math.max(0, Number(r.gm) || 0);
  const near = best => (counted ? closeLine({ corners, best, gems, wrecks: Number(r.wk) || 0, road: corners - gems, owns: ownsFrom(ls.get('ns:show')) }) : '');
  let longest = solo ? false : null;
  if (counted) { const k = longestStreak(ls.get(STREAK_KEY), r.s, game.matchId); if (k.mark !== ls.get(STREAK_KEY)) ls.set(STREAK_KEY, k.mark); longest = k.longest; }
  EC.set({ words: (game.unproven && !solo) || r.bad || unproven ? 'NOT COUNTED' : r.w === 'cap' && !solo ? 'TIME’S UP' : endWords(r.w) || (solo ? 'THE RUN IS OVER' : 'NO RUN'), corners, perfects: unproven ? 0 : r.p, streak: unproven ? 0 : r.s, longest, reached: unproven ? -1 : r.g });   // (P4D — r.s: BEST STREAK, the judge's own replay)
  // (FIX B — S20: a run over in under 5 s — the one calm line, until this phone / account has learnt it)
  if (Number(r.e) >= 0 && !r.bad) EC.hint(hintFor({ ticks: r.e, store: ls, accountBest: cleanBest(ls.get(SRV_BEST_KEY)) }));
  if (unproven) EC.note(runNote.why);
  else if (r.bad) EC.note(boardWords(r.bad).replace('NOT ON THE BOARD — ', ''));
  else if (r.cut) EC.note(cutWords(r.cw));
  el.replaceChildren(EC.el);
  // A MATCH's body (P5B — FREEFALL's, exactly: no place line — the block's TOP 3 + its YOU line from 4th down say it) + your call's result
  if (!solo) {
    const c = (game.calls || {})[uid];
    if (c) el.append(h('div.sw-fin-call', c.ok ? `YOUR CALL WAS RIGHT${c.bonus ? ` · +${c.bonus} POINTS` : ''}` : 'YOUR CALL MISSED'));
  }
  // YOUR BEST as this phone knows it (the server's last answer; the test page's own before counting) — the server's answer replaces it
  { const b = cleanBest(ls.get(SRV_BEST_KEY)) || cleanBest(ls.get(BEST_KEY)); EC.best(b, false, null); EC.close(near(b)); }
  lazyImport(import('../../profile/public.js'), '../../profile/public.js').then(P => {
    const av = ((P.pubOf(state.players && state.players[uid]) || {}).av || {})[BOARD];
    if (av != null && el.isConnected && !EC.el.classList.contains('is-new')) EC.best(cleanBest(ls.get(SRV_BEST_KEY)) || cleanBest(ls.get(BEST_KEY)), false, av);
  }).catch(() => {});
  if (!code || game.unproven || r.bad || unproven || !(corners > 0)) return;
  serverAnswer(el, EC, game, code, state, near);
}
