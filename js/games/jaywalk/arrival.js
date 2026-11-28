// JAYWALK — THE ARRIVAL BANNER (BEFORE THE FLIP — the owner, Nov 17: "when I cross it, it plays the noise, but nothing tells me where I am";
// The long notes: docs/games/jaywalk-notes.md
import { h } from '../../ui/dom.js';
import { area } from './course.js';

/** how long the banner is on the screen (ms) — its entrance + its fade inside (css/jaywalk.css .jw-arrive: the same 2.5 s) */
export const ARRIVE_MS = 2500;

const hex = n => `#${(n >>> 0).toString(16).padStart(6, '0').slice(-6)}`;
/** a colour darkened (k < 1): the day board's paint under white letters (≥ 4.5 : 1 on every area's paint) */
export const shade = (n, k) => (Math.round(((n >> 16) & 255) * k) << 16) | (Math.round(((n >> 8) & 255) * k) << 8) | Math.round((n & 255) * k);

/** the banner's words for a gate lane (null = not a gate of an area): the area's name + LANE n (a lap: LAP 2 · LANE 450) */
export function arrivalWords(lane) {
  const a = area(lane);
  if (!a || a.index < 0 || !a.name) return null;
  return { name: a.name, sub: a.loop ? `LAP ${a.loop + 1} · LANE ${lane}` : `LANE ${lane}`, index: a.index };
}

/** the banner on `parent` (the game's / the lab's stage), the areas' colours = areas.js#LOOKS ({ accent, paint } an area) → … */
export function createArrival(parent, LOOKS) {
  const nameEl = h('b.jw-arrive-n'), subEl = h('span.jw-arrive-s');
  const el = h('div.jw-arrive', { role: 'status', 'aria-live': 'polite' }, h('div.jw-arrive-board', nameEl, subEl));
  parent.append(el);
  let t = 0, on = false, warmF = 0;
  const hide = () => { clearTimeout(t); if (!on) return; on = false; el.classList.remove('is-on'); };
  // SMOOTH 2 — THE ONE-OFF SPIKE: the FIRST banner of a page made the GPU build its paint (the glow, the board) at lane 50, mid-run: 83 ms here. It
  // paints once now, all but invisible, in each look for a few frames, while nobody is playing yet
  // THE ANTI-CHEAT PASS — THE DOCKS HITCH: the warm-up runs the REAL entrance too (is-on — its animated layer built — under a board held at
  // 0.004, .is-warm-anim) in both looks, and once more when the fonts have landed (the first one may have rastered the fallback face)
  const L0 = LOOKS[0];
  const warm = () => {
    if (!L0 || typeof requestAnimationFrame !== 'function' || on || warmF) return;
    nameEl.textContent = 'THE DOCKS'; subEl.textContent = 'LANE 50';
    el.style.setProperty('--c', hex(L0.accent)); el.style.setProperty('--p', hex(shade(L0.paint, 0.72)));
    el.dataset.look = 'night'; el.classList.add('is-warm', 'is-warm-anim', 'is-on');
    let k = 0;
    const end = () => el.classList.remove('is-warm', 'is-warm-anim', 'is-on');
    const step = () => { warmF = 0; if (on) { el.classList.remove('is-warm', 'is-warm-anim'); return; } k++; if (k === 4) el.dataset.look = 'day'; if (k >= 8) { end(); return; } warmF = requestAnimationFrame(step); };
    warmF = requestAnimationFrame(step);
  };
  warm();
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (el.isConnected) warm(); }, () => {}); } catch { /* no font API */ }
  return {
    el,
    show(lane, look) {
      const w = arrivalWords(lane);
      if (!w) return false;
      const L = LOOKS[w.index] || LOOKS[0];
      const was = on || el.classList.contains('is-on');
      if (warmF) { cancelAnimationFrame(warmF); warmF = 0; } el.classList.remove('is-warm', 'is-warm-anim');
      nameEl.textContent = w.name; subEl.textContent = w.sub;
      el.dataset.look = look === 'day' ? 'day' : 'night';
      el.style.setProperty('--c', hex(L.accent)); el.style.setProperty('--p', hex(shade(L.paint, 0.72)));
      // (THE DOCKS HITCH: a banner already off — the usual gate, 50 lanes after the last — just goes on: no forced layout of the page in the
      //  frame; only a banner still on (or the warm-up's) is restarted the old way)
      if (was) { el.classList.remove('is-on'); void el.offsetWidth; }
      el.classList.add('is-on');
      on = true; clearTimeout(t); t = setTimeout(hide, ARRIVE_MS);
      return true;
    },
    hide,
    on: () => on,
    text: () => (on ? `${nameEl.textContent} · ${subEl.textContent}` : ''),
    destroy() { clearTimeout(t); if (warmF) cancelAnimationFrame(warmF); el.remove(); },
  };
}
