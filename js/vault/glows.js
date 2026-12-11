// THE VAULT 2A — NAME GLOWS (the owner, Nov 3 7:46 am: "NAME GLOWS light the NAME ONLY (never the level line), always readable; tiered:
// COMMON still colours → rarer with movement"). A glow is a class on the name element (+ for a moving one, a few small aria-hidden
// pieces that TOUCH the letters — a glint, an arc — never over them); motion on transform + opacity only (css/vault.css .vg-*); still
// under reduced motion; the name's own text node stays its first child (ui/fit.js#fitName keeps working: LOEWFIZZLE fits, then two lines).
// 2A built three (EMBER · GOLD LEAF · ELECTRIC); 2B the rest — every glow item has a look now (css/vault.css .vg-*).
//   applyGlow(nameEl, id) → nameEl   ·   glowLook(id) → 'ember' | 'goldleaf' | 'electric' | null
import { ITEM } from '../core/items.js';
import { vaultSheet } from './sheet.js';

export const GLOW_ART = Object.freeze({
  'glow-ember': { look: 'ember' },
  'glow-gold': { look: 'goldleaf', deco: 'glint', n: 3 },
  'glow-spark': { look: 'electric', deco: 'arc', n: 4 },
  // THE VAULT 2B — the rest (COMMON still → rarer moving; `dup`: a copy of the name as a layer of its own — data-t → ::before / ::after —
  // that only fades / shifts: the compositor's work, nothing repaints)
  'glow-afterglow': { look: 'afterglow' },
  'glow-ice': { look: 'ice' },
  'glow-neon': { look: 'neon', dup: true },
  'glow-candle': { look: 'candle', dup: true },
  'glow-frost': { look: 'frost', deco: 'xtal', n: 4 },
  'glow-fire': { look: 'fire', deco: 'tongue', n: 5 },
  'glow-starlight': { look: 'starlight', deco: 'star', n: 5 },
  'glow-tinsel': { look: 'tinsel', deco: 'tin', n: 6 },
  'glow-champagne': { look: 'champagne', deco: 'bub', n: 5 },
  'glow-prism': { look: 'prism', deco: 'pglint', n: 3, dup: true },
  'glow-glitch': { look: 'glitch', dup: true },
  // THE NO-RED PASS — THE SMOKE GLOW (epic, THE SMOKE TUBE's twin) — CENTRED + BILLOWY (THE TWO GIFTS PASS): four round puffs billowing up
  // across the name's MEASURED width + a soft base along its top edge, BEHIND the letters; `swisp`: the one still puff shown wherever the glow
  // holds still (reduced motion, a legendary card, the grid) — css/vault.css .vg-smoke; `measure` = the text box (below)
  'glow-smoke': { look: 'smoke', deco: 'puff', n: 4, extra: ['sbase', 'swisp'], measure: true },
});
export const glowLook = id => (GLOW_ART[id] ? GLOW_ART[id].look : null);
/** a glow on a name element (a glow without 2A art: today's still look; nothing for no glow) */
export function applyGlow(el, id) {
  if (!el || !id) return el;
  const art = GLOW_ART[id];
  if (!art) {
    const it = ITEM[id];
    if (it && it.kind === 'glow') el.classList.add('is-plain-ink', `nm-glow-${it.old || 'neon'}`);
    return el;
  }
  vaultSheet();
  el.classList.add('vg', `vg-${art.look}`);
  // (the pieces sit along the TEXT, not the box: --n = its letters → --w ≈ its width in em, so they follow fitName's size + its two lines)
  const txt = (el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.nodeValue : el.textContent) || '';
  el.style.setProperty('--n', String(Math.max(2, txt.trim().length)));
  if (art.dup) el.dataset.t = txt;
  for (let i = 0; i < (art.n || 0); i++) { const d = document.createElement('i'); d.className = `vg-${art.deco} vg-${art.deco}${i}`; d.setAttribute('aria-hidden', 'true'); el.append(d); }
  for (const x of art.extra || []) { const d = document.createElement('i'); d.className = `vg-${x}`; d.setAttribute('aria-hidden', 'true'); el.append(d); }
  if (art.measure) watchText(el);
  return el;
}
// THE TWO GIFTS PASS — THE SMOKE GLOW CENTRED (the owner, Dec 10 6:13 pm: "centred on the name's own width — the measured text box, not the plate's
// or a fixed offset"): the text's left + width in em (--tx / --wr) from a Range over its text, read once it is laid out and again only when its box
// changes (fitName's size, its two lines — a ResizeObserver; never in a frame loop). In em, so a later font size keeps it true. Clipped to the box
// (a slim card's ellipsis). Until it is read: --wr's estimate (0.62 em a letter) keeps the smoke on the name.
let textRo = null;
function measure(el) {
  if (!el.isConnected) { if (textRo) textRo.unobserve(el); return; }
  const t = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null, fs = parseFloat(getComputedStyle(el).fontSize) || 0;
  if (!t || !fs) return;
  const r = document.createRange(); r.selectNodeContents(t);
  const a = r.getBoundingClientRect(), b = el.getBoundingClientRect(); if (!a.width || !b.width) return;
  const x0 = Math.max(a.left, b.left), x1 = Math.min(a.right, b.right);
  el.style.setProperty('--tx', ((x0 - b.left) / fs).toFixed(3)); el.style.setProperty('--wr', (Math.max(0.5, x1 - x0) / fs).toFixed(3));
}
function watchText(el) {
  const n = el.style.getPropertyValue('--n'); el.style.setProperty('--wr', (Math.max(2, +n || 3) * 0.62).toFixed(2));
  if (typeof ResizeObserver === 'undefined') return;
  if (!textRo) textRo = new ResizeObserver(es => { for (const e of es) measure(e.target); });
  textRo.observe(el);   // (its first callback comes once it is laid out)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measure(el)).catch(() => {});
}
