// THE NAME NEVER CUTS OFF (THE VAULT 1B — the owner's membership card showed "LOEWFIZZ…" for LOEWFIZZLE): a player's name is shown WHOLE,
// The long notes: docs/games/jaywalk-notes.md
const fitted = new WeakMap();
const fits = new WeakMap();   // (THE CARD PASS: each fitted element's fit — refit(el) runs it again when its box was capped from outside)
/** fit an already-fitted element again now (its container's width changed by a script — e.g. a full card's plate capped off the hero) */
export function refit(el) { const f = el && fits.get(el); if (f) f(); }
// THE SPEED PASS — A FONT THAT ARRIVES LATE (LOBBY FIXES' cloud red: 2 of 42 glowing names overflowing in the lab's GLOWS — "a font-timing …
const live = new Set();
let lateOn = false;
const weak = fn => (typeof WeakRef === 'function' ? new WeakRef(fn) : { deref: () => fn });
const anchors = new WeakMap();   // element → its late-font fit (the fit lives as long as its element, never longer)
/** re-run `fit` when a font finishes loading, while `el` lives (el: the element the fit sizes — it keeps the fit alive) */
export function onFontsLoaded(fit, el = null) {
  if (el) anchors.set(el, fit);
  if (live.size >= 256) for (const r of [...live]) if (!r.deref()) live.delete(r);   // (the refs of collected fits go too — the list stays small)
  live.add(weak(fit));
  if (lateOn || typeof document === 'undefined' || !document.fonts || !document.fonts.addEventListener) return;
  lateOn = true;
  document.fonts.addEventListener('loadingdone', () => { for (const r of [...live]) { const f = r.deref(); if (!f || f() === false) live.delete(r); } });
}
/** (tests) how many fits the late-font list still names */
export const lateFits = () => live.size;

// JAYWALK THE POLISH PASS (the owner, Nov 18 6:55 am — "a name must never wrap mid-word on a slim card"): o.one = ONE LINE ONLY (the slim …
/** fit one element's text; o.min = the smallest one-line font size (px), o.two = the largest two-line size (px; default 80 % of the CSS size); o.one = one line, then an ellipsis */
export function fitName(el, o = {}) {
  if (!el || typeof window === 'undefined') return el;
  const first = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null;
  const text = first ? first.nodeValue : null;
  let split = null, was = false;
  const unsplit = () => { if (split) { split.replaceWith(first); split = null; } };
  const fit = () => {
    if (!el.isConnected) return was ? false : undefined;   // (gone after being shown → out of the late-font list; not attached yet → kept)
    was = true;
    // (THE VAULT 2A: a NAME GLOW's little pieces — absolutely placed <i>s after the text — are out of the measure: they'd count as width)
    const deco = [...el.children].filter(c => c.tagName === 'I');
    for (const d of deco) d.style.display = 'none';
    try { fitNow(); } finally { for (const d of deco) d.style.display = ''; }
  };
  const fitNow = () => {
    unsplit();
    el.classList.remove('fit-2', 'fit-cut');
    el.style.fontSize = '';
    const base = parseFloat(getComputedStyle(el).fontSize) || 16, min = Math.min(o.min || 13, base);
    el.style.whiteSpace = 'nowrap';
    const avail = el.clientWidth, need = el.scrollWidth;
    if (!avail || need <= avail + 0.5) { el.style.whiteSpace = ''; return; }
    let size = Math.max(min, Math.floor(base * (avail / need) * 100) / 100 - 0.2);
    el.style.fontSize = `${size}px`;
    if (el.scrollWidth > el.clientWidth + 0.5 && o.one) { el.classList.add('fit-cut'); el.style.whiteSpace = ''; return; }
    if (el.scrollWidth > el.clientWidth + 0.5) {
      // two balanced lines: the name split at its middle (a line break only there), the longer half sized to fit (up to the CSS size)
      if (first && text.length >= 2) {
        const k = Math.ceil(text.length / 2);
        split = document.createElement('span'); split.className = 'fit-split';
        split.append(text.slice(0, k), document.createElement('br'), text.slice(k));
        first.replaceWith(split);
        const top = Math.min(base, o.two || base * 0.8);
        el.style.fontSize = `${top}px`;
        const w = el.scrollWidth;
        size = w > avail ? Math.max(9, Math.floor(top * (avail / w) * 100) / 100 - 0.2) : top;
        el.style.fontSize = `${size}px`;
      }
      el.classList.add('fit-2');
    }
    el.style.whiteSpace = '';
  };
  fits.set(el, fit);
  const prev = fitted.get(el); if (prev) prev.disconnect();
  // THE HARDENING PASS — ONE OWNER OF A BOX (the slim card's ResizeObserver loop, Dec 13): o.lay = the box's OWN layout (it caps the box,
  // calls refit(el), then lays what reads the fitted size — in ONE pass). The fit then keeps NO observer of its own: its own observer and
  // the box's resized each other inside one delivery (WebKit's "loop completed with undelivered notifications"). The fonts + the first
  // frame run the whole layout, never the fit alone.
  const run = o.lay ? () => { if (!el.isConnected) return was ? false : undefined; o.lay(); } : fit;
  if (!o.lay && typeof ResizeObserver !== 'undefined') { let w = -1; const ro = new ResizeObserver(es => { const nw = Math.round(es[0].contentRect.width); if (nw !== w) { w = nw; fit(); } }); ro.observe(el); fitted.set(el, ro); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
  onFontsLoaded(run, el);
  requestAnimationFrame(run);
  return el;
}
