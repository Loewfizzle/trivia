// THE PASSWORD — THE LETTERS ON THE GLASS (LOOK PASS 1; THE LOOK REDO — docs/password.md): each tile carries ONE small canvas at the phone's
// full pixel density (3x on an iPhone) and its letter is PAINTED there — a typed letter, a flip's landing mark, a resume — so typing + flipping
// never touch the page's layout ("no layout in play" — the PERF check counts it). BIGGER TILES (the owner, Dec 20 — "the serif fonts are
// tougher to use"): the letter is the site's bold SANS UI font (Chakra Petch 700 — base.css `--font-ui`; no serif on THE PASSWORD's play
// screen), sized by its CAP HEIGHT to the redo2 stills' (70 px on a 156 px tile = 0.449 of the tile — the font ≈ 60 % of the slot — its middle
// 4 px low: measured on the four approved stills); the ink = the stills' (cream while typing, white on a lit glass, a dim grey on a ruled-out
// one). The webfont may land after the first paint: every letter is painted again once it is in (`fonts.load` — never a fallback face kept).
//   createLetters() → { canvas(), paint(cv, ch, st), watch(el), destroy() }   st = '' | 'typed' | 'hit' | 'near' | 'miss'
export const SANS_FACE = 'Chakra Petch';
export const SANS = `'${SANS_FACE}', system-ui, -apple-system, 'Segoe UI', sans-serif`;
/** the webfont, once (a Promise — resolves when it is IN). An empty answer is never the last word (Dec 28): the Google Fonts stylesheet may not be in yet, and then nobody knows
 *  the face. So it is asked again whenever a stylesheet or a face lands, never on a clock; what never comes (offline) leaves the fallback standing + nothing running. */
let fontIn = null;
export const sansReady = () => fontIn || (fontIn = new Promise(done => {
  const F = globalThis.document && document.fonts;
  if (!F || !F.load) return;
  let asking = false, again = false;
  const ask = () => {
    if (asking) { again = true; return; }
    asking = true;
    F.load(`${LTR_WEIGHT} 100px '${SANS_FACE}'`).catch(() => []).then(got => {   // (600: the tiles, the keys + the tag)
      asking = false;
      if (got.length) { listen('removeEventListener'); done(got); } else if (again) { again = false; ask(); }
    });
  };
  const sheet = e => { if (e.target.nodeName === 'LINK') ask(); };   // (a link's `load` does not bubble: heard on its way down)
  const listen = how => { document[how]('load', sheet, true); if (F[how]) F[how]('loadingdone', ask); };
  listen('addEventListener'); ask();
}));
// the redo2 stills' inks (sampled — BIGGER TILES' review): a typed letter #fefcf0 · a lit glass's letter #ffffff · a ruled-out letter #a4a09a
// (on its #141416 glass: 7.4 : 1)
export const INK = Object.freeze({ '': '#fefcf0', typed: '#fefcf0', hit: '#ffffff', near: '#ffffff', miss: '#a4a09a' });
export const CAP = 0.449, DROP = 0.026;
// (THE REVIEW: the stills' letters carry less ink than Chakra Petch 700 (the I's stem 14 px against 17 at 3x) — 600 + a hairline of its own
//  colour, as the keys + the tag: measured against the stills)
export const LTR_WEIGHT = 600, LTR_STROKE = 0.034;
// BRIGHTER GOLD + GREEN (the owner, Dec 20): a white letter on a LIT glass (hit / near) carries a soft dark shadow so it stays crisp on the
// stills' brighter colours — CSS's 0 1px 2px rgba(0,0,0,0.45), in CSS px (× the canvas's pixel density); painted with the letter, never animated
export const SHADOW = Object.freeze({ y: 1, blur: 2, color: 'rgba(0, 0, 0, 0.45)' });
const LIT = { hit: 1, near: 1 };

export function createLetters() {
  const all = new Set();
  let w = 0, hh = 0, dpr = 1, ro = null, capK = 0;
  /** the face's cap height a px of font (measured once a face: Chakra Petch 0.70) */
  const capOf = g => { if (capK) return capK; g.font = `${LTR_WEIGHT} 100px ${SANS}`; const a = g.measureText('H').actualBoundingBoxAscent; capK = a > 30 && a < 95 ? a / 100 : 0.7; return capK; };
  const draw = cv => {
    const s = cv.__pw || { ch: '', st: '' };
    const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(hh * dpr));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if (!s.ch || !w) return;
    // (the hairline adds its width to the cap — the letter sized so letter + hairline = the stills' cap, centred on the same middle)
    const cap = CAP * H, px = cap / (capOf(g) + LTR_STROKE);
    g.font = `${LTR_WEIGHT} ${px.toFixed(1)}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const y = H / 2 + (px * capOf(g)) / 2 + DROP * H;
    g.fillStyle = g.strokeStyle = INK[s.st] || INK['']; g.lineWidth = px * LTR_STROKE; g.lineJoin = 'round';
    // (the shadow under the FILL only — the hairline drawn after it without one, so the two never stack into a darker shadow)
    if (LIT[s.st]) { g.shadowColor = SHADOW.color; g.shadowOffsetX = 0; g.shadowOffsetY = SHADOW.y * dpr; g.shadowBlur = SHADOW.blur * dpr; }
    g.fillText(s.ch, W / 2, y);
    g.shadowColor = 'transparent'; g.shadowOffsetY = 0; g.shadowBlur = 0;
    g.strokeText(s.ch, W / 2, y);
  };
  // (the webfont landing after the first paint: measured again + every letter painted again in it)
  sansReady().then(() => { if (!all.size) return; capK = 0; for (const cv of all) draw(cv); });
  return {
    canvas() { const cv = document.createElement('canvas'); cv.className = 'pw-ltr'; cv.setAttribute('aria-hidden', 'true'); cv.__pw = { ch: '', st: '' }; all.add(cv); return cv; },
    /** the letter `ch` in the glass's state `st` (nothing is drawn again when nothing changed) */
    paint(cv, ch = '', st = '') {
      const s = cv.__pw || (cv.__pw = { ch: '', st: '' });
      if (s.ch === ch && s.st === st && cv.width === Math.max(1, Math.round(w * dpr)) && cv.height === Math.max(1, Math.round(hh * dpr))) return;
      s.ch = ch; s.st = st; draw(cv);
    },
    /** the tile's size from a ResizeObserver on one tile (all thirty are the same on a picture) — every letter re-drawn at the new size */
    watch(el) {
      if (ro) ro.disconnect();
      ro = new ResizeObserver(([e]) => {
        const b = e.borderBoxSize && e.borderBoxSize[0];
        const nw = (b && b.inlineSize) || e.contentRect.width, nh = (b && b.blockSize) || e.contentRect.height;
        dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
        if (Math.abs(nw - w) < 0.01 && Math.abs(nh - hh) < 0.01) return;
        w = nw; hh = nh; for (const cv of all) draw(cv);
      });
      ro.observe(el);
    },
    destroy() { if (ro) ro.disconnect(); ro = null; all.clear(); },
  };
}
