// GLOW WORDS ANY TIME — THE SCREEN (docs/glow.md "ANY TIME"): the daily's painted machine (table.js) with one of two things round it: a run alone (solo.js) or a match (match.js).
// Nothing of the daily's own words is here: no day, no ticket, no share.
import { h } from '../../ui/dom.js';
import { matchKey } from '../../profile/queue.js';
import { seenHeight, footColour, veiled } from '../../daily/foot.js';
import { END_VEIL } from '../glow/fit.js';
import { createTable, lookNow } from './table.js';
import { mountSolo } from './solo.js';
import { mountMatch } from './match.js';

const TEST = typeof location !== 'undefined' && ((/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu(?:&|=|$)/.test(location.search || '')) || !!globalThis.__glowPreview);

/** the end of a match lies over the whole machine (css/glow.css .ga-final) */
const FINAL_VEIL = [4, 6, 14, 0.975];

export function createView() {
  let host = null, T = null, P = null, st = null, gone = false, el = null, mo = null, cover = null, bodyWas = '';
  /** NOTHING CUT OFF (js/daily/foot.js): laid out only in the height the phone shows; the strip under a short page takes the picture's own foot */
  const vv = globalThis.visualViewport || null;
  const seen = () => { if (gone) return; const hh = seenHeight({ layer: el.offsetHeight, inner: innerHeight, visual: vv ? vv.height * (vv.scale || 1) : NaN }), v = hh ? `${hh}px` : ''; if (host.style.maxHeight !== v) host.style.maxHeight = v; };
  const again = () => { seen(); setTimeout(seen, 600); };
  /** the strip's colour = what stands at the foot of the screen: the machine, or the dark over it (the end of a match · a card: a run alone at its end, between two rounds).
   *  The page itself is never stretched to the screen's bottom: that cut the buttons off (Dec 23) */
  const paintFoot = () => {
    const F = T && T.fit(); if (!F || gone) return; const z = F.slices[F.slices.length - 1], k = lookNow(), c = footColour('glow', k, z.a + (F.H - z.y) / F.s);
    const over = host.classList.contains('is-final') ? FINAL_VEIL : host.querySelector(':scope > .gl-end') ? END_VEIL[k] : null; if (c) document.body.style.backgroundColor = over ? veiled(c, over) : c;
  };
  const back = () => { if (document.visibilityState !== 'hidden') { again(); if (P) P.update(st); } };
  return {
    mount(e, s) {
      el = e; st = s; el.classList.add('ga-screen'); host = h('div.gl-host.ga-host', { style: { visibility: 'hidden' } }); el.append(host); bodyWas = document.body.style.backgroundColor; seen();
      T = createTable(host, { onWord: (w, n) => P && P.onWord(w, n), onOver: () => P && P.onOver(), onFit: () => { if (P) P.onFit(); paintFoot(); } });
      addEventListener('resize', again); if (vv) vv.addEventListener('resize', again); document.addEventListener('visibilitychange', back);
      mo = new MutationObserver(() => { paintFoot(); if (P) P.onLook(); }); mo.observe(document.body, { attributes: true, attributeFilter: ['data-look'] });
      cover = new MutationObserver(paintFoot); cover.observe(host, { childList: true, attributes: true, attributeFilter: ['class'] });   // (a card, the end screen: come or gone)
      // (its sheet and its faces first, then the painting: the clock of a round never runs ahead of the picture)
      T.ready.then(() => { if (gone) return; paintFoot(); host.style.visibility = ''; return Promise.race([T.machine.ready(), new Promise(r => setTimeout(r, 3000))]); }).then(() => {
        const g = st && st.game; if (gone || !g) return;
        const o = { code: st.code, uid: st.uid, matchId: g.matchId, key: matchKey(st.code, g.matchId), state: st };
        P = Object.keys(g.participants || {}).length === 1 && g.participants[st.uid] ? mountSolo(host, T, o) : mountMatch(host, T, o);
        if (TEST) globalThis.__glowAny = { T, P, state: () => st };
      });
    },
    update(s) { st = s; if (P) P.update(s); },
    /** a run that is on is never taken off the screen by the room (alone) */
    holdsRun: () => !!P && !gone && P.holdsRun() && !(st && st.dupTab),
    unmount() {
      gone = true; if (P) P.unmount(); if (T) T.destroy(); if (mo) mo.disconnect(); if (cover) cover.disconnect(); removeEventListener('resize', again); if (vv) vv.removeEventListener('resize', again); document.removeEventListener('visibilitychange', back);
      document.body.style.backgroundColor = bodyWas; if (TEST) delete globalThis.__glowAny; if (host) host.remove();
    },
  };
}
