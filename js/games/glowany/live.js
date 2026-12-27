// GLOW WORDS ANY TIME — THE FRIENDS' SQUARES (docs/glow.md "THE SQUARES"): one small square per player in the empty strip above the machine, on the corner buttons' line. When its
// player finds a word it grows above its neighbours and fills with HIS colour, then it is dark again (half a second). No number, never a word. `rooms/{CODE}/gwl/{match}/{r}/{uid}` = how many words that player has: his own phone writes it, once a word.
// The rules for it are published by hand: until then the FIRST refusal stops the writing for this page, nothing is reported, and no square ever shows. The match knows nothing of all this.
import { h } from '../../ui/dom.js';
import { finInk } from '../../core/fin-ink.js';
import { dbRef, set as dbSet, serverNow, expectRefusal } from '../../firebase.js';
import { RUN_MS } from '../glow/rules.js';
import { shorts } from './logic.js';
import { REDUCED } from './table.js';

/** a pop: so much bigger, for so long (ms); a coloured layer with its own letters comes and goes over the dark square (opacity), never its background · the first count of a round waits until the server's clock is surely past the GO · MOST = the rule's bound */
export const POP = Object.freeze({ by: 1.2, ms: 520 }), SURE_MS = 600, MOST = 254, AWAY_MS = 8000;

/** o = { path: 'rooms/{CODE}/gwl/{match}', me, playing, people: [{ uid, name, color }] } */
export function createSquares(host, { path, me, playing, people, can = () => true }) {
  const short = shorts(people), word = p => (p.uid === me ? 'YOU' : short[p.uid]), line = [...people].sort((a, b) => (b.uid === me) - (a.uid === me)), row = h('div.ga-who', { role: 'list', 'aria-label': 'the players' });
  const at = line.map(p => { const el = h('span.ga-sq', { role: 'listitem', class: p.uid === me ? 'is-me' : null, style: { '--c': p.color, '--ink': finInk(p.color) } }, h('b', word(p)), h('i.ga-sq-on', { 'aria-hidden': 'true' }, h('b', word(p)))); row.append(el); return { ...p, el, on: el.lastElementChild, n: 0, since: null, was: '' }; });
  let off = !playing, r = -1, go = 0, mine = 0, sent = 0, busy = false, wait = 0, shown = false, gone = false, first = true, top = 0;
  host.append(row);
  /** `late` = the row itself is only now fading in */
  function pop(p, late) {
    if (!p.el.animate) return; for (const a of p.moves || []) a.cancel(); p.el.style.zIndex = String(++top); const o = { duration: POP.ms, delay: late ? 200 : 0 };
    p.moves = [p.on.animate([{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], o)];
    if (!REDUCED()) p.moves.push(p.el.animate([{ transform: 'none', easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' }, { transform: `scale(${POP.by})`, offset: 0.24 }, { transform: `scale(${POP.by})`, offset: 0.55, easing: 'ease-in-out' }, { transform: 'none' }], o));
  }
  function push() {
    if (off || gone || busy || mine <= sent || r < 0 || !can(r)) return; const t = serverNow() - go;
    if (t < SURE_MS) { clearTimeout(wait); wait = setTimeout(push, SURE_MS - t + 20); return; } if (t > RUN_MS) return;
    const n = Math.min(MOST, mine), p = `${path}/${r}/${me}`, of = r, end = go + RUN_MS; busy = true;
    expectRefusal(p, 'glow words: a player’s square (rules not published yet, or the round is over)', 90_000, 'late-round');
    dbSet(dbRef(p), n).then(() => { if (of === r) sent = Math.max(sent, n); }, () => { if (serverNow() < end) off = true; }).then(() => { busy = false; if (of !== r) sent = 0; push(); });
  }
  return {
    el: row,
    /** a round is on the screen: every square dark again */
    round(k, board, n) { r = k; go = Number(board.go) || 0; mine = n; sent = 0; for (const p of at) p.n = 0; push(); },
    /** this phone's player has n words */
    say(n) { mine = n; push(); },
    /** what the room says: counts = gwl/{match} · online(uid) */
    paint(counts, online) {
      push(); let late = false;
      const C = (counts && counts[r]) || {}; /* (this phone's own count stands in its copy before the database has taken it: with the old rules it never does) */ if (!shown && !off && (sent > 0 || Object.keys(C).some(u => u !== me))) { shown = true; late = true; row.classList.add('is-on'); }
      const t = performance.now(), calm = first; if (r >= 0) first = false; if (!shown && !calm) return;   // (calm = the first look at a round, after a reload too: what was found before it is no news)
      for (const p of at) {
        const n = Math.max(p.n, Number(C[p.uid]) || 0), on = online(p.uid); if (on) p.since = null; else p.since ??= t;
        if (n > p.n) { p.n = n; if (!calm) pop(p, late); }
        const s = `${n > 0} ${on} ${!on && t - p.since >= AWAY_MS}`; if (s === p.was) continue; p.was = s;
        p.el.classList.toggle('is-in', n > 0); p.el.classList.toggle('is-off', !on); p.el.classList.toggle('is-gone', !on && t - p.since >= AWAY_MS); p.el.setAttribute('aria-label', `${p.uid === me ? 'You' : p.name}: ${!on ? 'offline' : n > 0 ? 'has found words' : 'no word yet'}`);
      }
    },
    test: () => ({ shown, off, sent, mine, r }),
    off() { gone = true; clearTimeout(wait); row.remove(); },
  };
}
