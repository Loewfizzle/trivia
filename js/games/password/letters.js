// THE PASSWORD — THE LETTERS ON THE GLASS (LOOK PASS 1 — docs/password.md "THE NEW LOOK"): each tile's glass face carries ONE small canvas,
// at the phone's full pixel density (3x on an iPhone), and its letter is PAINTED there — a typed letter, a flip's landing mark, a resume —
// so typing + flipping never touch the page's layout ("no layout in play" — the PERF check counts it). The serif is the phone's own (Georgia
// on an iPhone, Noto Serif on Android — no font file shipped); the ink follows the glass (cream on dark glass, dark in a lit one, dim on a
// ruled-out one — the CSS's own colours, kept here in one table). A canvas's size comes from a ResizeObserver (never a layout read).
//   createLetters() → { canvas(), paint(cv, ch, st), watch(el), destroy() }   st = '' | 'typed' | 'hit' | 'near' | 'miss'
export const SERIF = "Georgia, 'Noto Serif', 'DejaVu Serif', 'Times New Roman', serif";
export const INK = Object.freeze({ '': '#f3ead6', typed: '#f7ecd4', hit: '#04150b', near: '#1f1300', miss: '#9a948a' });

export function createLetters() {
  const all = new Set();
  let size = 0, dpr = 1, ro = null;
  const draw = cv => {
    const s = cv.__pw || { ch: '', st: '' };
    const W = Math.max(1, Math.round(size * dpr));
    if (cv.width !== W) { cv.width = W; cv.height = W; }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W);
    if (!s.ch || !size) return;
    const px = size * 0.58 * dpr;
    g.font = `700 ${px.toFixed(1)}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const m = g.measureText(s.ch), asc = m.actualBoundingBoxAscent || px * 0.7, desc = m.actualBoundingBoxDescent || 0;
    let x = W / 2, y = (W + asc - desc) / 2;
    if (s.st === 'near') { x -= 2.5 * dpr; y += 1.5 * dpr; }          // (the letter nudged down-left, off the corner's dot)
    if (s.st === 'hit' || s.st === 'near') { g.fillStyle = 'rgba(255, 255, 255, 0.35)'; g.fillText(s.ch, x, y + dpr); }   // a lit glass: a hair of light under the dark letter
    if (s.st === 'typed' || s.st === '') { g.shadowColor = s.st === 'typed' ? 'rgba(255, 196, 120, 0.5)' : 'rgba(0, 0, 0, 0.7)'; g.shadowBlur = (s.st === 'typed' ? 10 : 3) * dpr; }
    g.fillStyle = INK[s.st] || INK['']; g.fillText(s.ch, x, y);
  };
  return {
    canvas() { const cv = document.createElement('canvas'); cv.className = 'pw-ltr'; cv.setAttribute('aria-hidden', 'true'); cv.__pw = { ch: '', st: '' }; all.add(cv); return cv; },
    /** the letter `ch` in the glass's state `st` (nothing is drawn again when nothing changed) */
    paint(cv, ch = '', st = '') {
      const s = cv.__pw || (cv.__pw = { ch: '', st: '' });
      if (s.ch === ch && s.st === st && cv.width === Math.round(size * dpr)) return;
      s.ch = ch; s.st = st; draw(cv);
    },
    /** the tile's size from a ResizeObserver on one tile (all thirty are the same) — every letter re-drawn at the new size */
    watch(el) {
      if (ro) ro.disconnect();
      ro = new ResizeObserver(([e]) => {
        const s = (e.borderBoxSize && e.borderBoxSize[0] && e.borderBoxSize[0].inlineSize) || e.contentRect.width;
        dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
        if (Math.abs(s - size) < 0.01) return;
        size = s; for (const cv of all) draw(cv);
      });
      ro.observe(el);
    },
    destroy() { if (ro) ro.disconnect(); ro = null; all.clear(); },
  };
}
