// THE PASSWORD — THE LETTERS ON THE GLASS (LOOK PASS 1; THE LOOK REDO — docs/password.md): each tile carries ONE small canvas at the phone's
// full pixel density (3x on an iPhone) and its letter is PAINTED there — a typed letter, a flip's landing mark, a resume — so typing + flipping
// never touch the page's layout ("no layout in play" — the PERF check counts it). The serif is the phone's own (Georgia on an iPhone, Noto
// Serif on Android — no font file shipped), sized by its CAP HEIGHT to the stills' (0.485 of the tile's height, its middle 1 % low — measured
// on the four approved stills); the ink = the stills' (art: cream while typing, white on a lit glass, a dim grey on a ruled-out one). A tile may
// be wider than tall (THE BACK ROOM by night): the canvas follows the tile's box (a ResizeObserver — never a layout read).
//   createLetters() → { canvas(), paint(cv, ch, st), watch(el), destroy() }   st = '' | 'typed' | 'hit' | 'near' | 'miss'
export const SERIF = "Georgia, 'Noto Serif', 'DejaVu Serif', 'Times New Roman', serif";
// the stills' inks (sampled): a typed letter #f4e8cd · a lit glass's letter #fffff5 · a ruled-out letter #96918a (on its #141416 glass: 6.0 : 1)
export const INK = Object.freeze({ '': '#f4e8cd', typed: '#f4e8cd', hit: '#fffff5', near: '#fffff5', miss: '#96918a' });
export const CAP = 0.485, DROP = 0.012;

export function createLetters() {
  const all = new Set();
  let w = 0, hh = 0, dpr = 1, ro = null, capK = 0;
  /** the serif's cap height a px of font (measured once: Georgia 0.69, Noto Serif 0.71 …) */
  const capOf = g => { if (capK) return capK; g.font = `700 100px ${SERIF}`; const a = g.measureText('H').actualBoundingBoxAscent; capK = a > 30 && a < 95 ? a / 100 : 0.7; return capK; };
  const draw = cv => {
    const s = cv.__pw || { ch: '', st: '' };
    const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(hh * dpr));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if (!s.ch || !w) return;
    const cap = CAP * H, px = cap / capOf(g);
    g.font = `700 ${px.toFixed(1)}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const y = H / 2 + cap / 2 + DROP * H;
    g.fillStyle = INK[s.st] || INK['']; g.fillText(s.ch, W / 2, y);
  };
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
