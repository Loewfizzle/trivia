// SIDEWAYS — THE END SCREEN's BODY in the cartridge (P4A — FREEFALL's final.js is the pattern; P5B: its layout EXACTLY — css/sideways.css "THE
// END SCREEN = FREEFALL's"): the console's podium frame (ui/final.js —
// END-SCREEN STANDARD A: its BAR in SIDEWAYS's ELECTRIC VIOLET = PLAY AGAIN, SHARE | HOME) with this body: the cause · the big number ·
// CORNERS · "N PERFECTS" · YOUR BEST n · AVG n — then THE END-SCREEN BOARD (index.js#END_BOARD — the console's shared block).
import { lazyImport } from '../../ui/lazy-import.js';
import { h } from '../../ui/dom.js';
import { endWords } from './logic.js';
import { endCard } from './endscreen.js';
import { BOARD, SRV_BEST_KEY, BEST_KEY, cleanBest, wouldLine } from './lines.js';

const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* fine */ } } };
let SH = null;
const shareMod = () => lazyImport(import('./share.js'), './share.js').then(m => (SH = m));
/** what the share card needs that the results do not carry: a new best (this phone's knowledge) + the run's look */
let extraNow = { isNew: false, look: 'night' };
const extra = () => extraNow;
export const setShareExtra = e => { extraNow = { ...extraNow, ...e }; };
const warmShare = (game, state) => shareMod().then(m => m.warmShare(game, state, extra)).catch(() => {});
/** SHARE (index.js#shareRun — the console's universal footer): the picture alone, in the tap's own turn */
export const shareNow = (game, state) => (SH ? SH.shareRun(game, state, extra) : shareMod().then(m => m.shareRun(game, state, extra)));

/** the server's answer (profile/queue.js — it REPLAYED the run): THE SWITCH OFF = WOULD COUNT (the owner's line) · counting ON = NEW BEST /
 *  YOUR BEST + THE AVERAGE (a dash under 5 counted runs). /api down = just the number. */
function serverAnswer(el, EC, game, code) {
  lazyImport(import('../../profile/queue.js'), '../../profile/queue.js').then(Q => {
    const k = Q.matchKey(code, game.matchId);
    const show = o => {
      if (!o || !el.isConnected) return;
      if (o.would) { EC.would(wouldLine(o.would)); el.dataset.would = String(o.would.corners != null ? o.would.corners : o.would.floor); return; }
      if (o.hd) EC.checked();
      const pb = (o.pbs || []).find(x => x.b === BOARD), cur = (o.bests || {})[BOARD], av = o.av && BOARD in o.av ? o.av[BOARD] : undefined;
      if (pb) { ls.set(SRV_BEST_KEY, cleanBest(pb.v)); EC.best(cleanBest(pb.v), pb.prev != null && cleanBest(pb.prev) > 0, av); setShareExtra({ isNew: pb.prev != null && cleanBest(pb.prev) > 0 }); }
      else if (cur != null) { ls.set(SRV_BEST_KEY, cleanBest(cur)); EC.best(cleanBest(cur), false, av); }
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
  const r = ((game && game.results) || {})[uid] || {}, corners = Math.max(0, Math.floor(Number(r.c) || 0));
  const EC = endCard({});
  EC.set({ words: (game.unproven && !solo) || r.bad ? 'NOT COUNTED' : r.w === 'cap' && !solo ? 'TIME’S UP' : endWords(r.w) || (solo ? 'THE RUN IS OVER' : 'NO RUN'), corners, perfects: r.p, streak: r.s });   // (P4D — r.s: BEST STREAK, the judge's own replay)
  el.replaceChildren(EC.el);
  // A MATCH's body (P5B — FREEFALL's, exactly: no place line — the block's TOP 3 + its YOU line from 4th down say it) + your call's result
  if (!solo) {
    const c = (game.calls || {})[uid];
    if (c) el.append(h('div.sw-fin-call', c.ok ? `YOUR CALL WAS RIGHT${c.bonus ? ` · +${c.bonus} POINTS` : ''}` : 'YOUR CALL MISSED'));
  }
  // YOUR BEST as this phone knows it (the server's last answer; the test page's own before counting) — the server's answer replaces it
  EC.best(cleanBest(ls.get(SRV_BEST_KEY)) || cleanBest(ls.get(BEST_KEY)), false, null);
  lazyImport(import('../../profile/public.js'), '../../profile/public.js').then(P => {
    const av = ((P.pubOf(state.players && state.players[uid]) || {}).av || {})[BOARD];
    if (av != null && el.isConnected && !EC.el.classList.contains('is-new')) EC.best(cleanBest(ls.get(SRV_BEST_KEY)) || cleanBest(ls.get(BEST_KEY)), false, av);
  }).catch(() => {});
  if (!code || game.unproven || r.bad || !(corners > 0)) return;
  serverAnswer(el, EC, game, code);
}
