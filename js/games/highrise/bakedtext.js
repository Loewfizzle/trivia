// HIGH RISE — THE BAKED NUMBER (S5 — THE EFFECTS REBUILD; docs/highrise.md "THE EFFECTS REBUILD"). The owner's iPhone A/B: ?lean=1 halved
// Safari's slow frames — half of them were OUR over-the-game effects: the browser re-rasterising glowing text (a text-shadow's blur) at
// every landing. The bisect (tests/integration/highrise-paint.mjs --bisect) ranked THE FLOOR NUMBER first: its 84 px digits under a
// 34 px pink glow, repainted at every floor.
// The cure, SAME LOOK: each digit is drawn WITH ITS GLOW ONCE (from the number's own computed style — its font, colour, every
// text-shadow: the CSS stays the one source of the look, the gold, the day's ink, ?lean's switches included) into a small bitmap; a
// landing then only COPIES the 1 – 3 digits' bitmaps into ONE canvas over the number (drawImage — no blur, no text layout). The digit
// boxes underneath keep the layout + the reading (aria-label) with transparent, shadowless text. A style change (gold, the sky's tone,
// a resize) picks another baked set: the plain + the gold one of the look on screen are WARMED behind the welcome (stage.js#warmHud —
// THE CLOSE's review: a NEW BEST must bake nothing in its frame); at most SETS_KEPT sets are kept, an evicted one's canvases zeroed.
// DOM + canvas only — no rules, nothing counts.

/** "rgb(255, 0, 0) 0px 0px 14px, rgba(…) 0px 3px 0px" → [{ color, x, y, blur }] (the computed style's own order: the FIRST on top) */
export function parseShadows(s) {
  const out = [];
  if (!s || s === 'none') return out;
  let depth = 0, cur = '';
  const push = () => {
    const t = cur.trim(); cur = '';
    if (!t) return;
    const col = (t.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b|\b[a-z]+\b/i) || ['transparent'])[0], nums = t.replace(col, '').trim().split(/\s+/).map(parseFloat).filter(Number.isFinite);
    out.push({ color: col, x: nums[0] || 0, y: nums[1] || 0, blur: nums[2] || 0 });
  };
  for (const ch of s) { if (ch === '(') depth++; else if (ch === ')') depth--; if (ch === ',' && !depth) push(); else cur += ch; }
  push();
  return out;
}
const DIG = '0123456789';
/** THE TAP FRAME (Nov 28): TWO CANVASES, FLIPPED — a landing's number + its call are KNOWN before it (the next floor; the streak's next perfect):
 *  in a quiet frame after a landing they are drawn on the HIDDEN canvas (its store sized, its bitmaps copied) and the landing only shows it — two
 *  `visibility` writes, nothing drawn. A word nobody guessed (a cut's next call, NEW BEST, a friend) is drawn as it comes, as before. Each canvas is
 *  the one the old single one was: the same size, the same place, the same pixels. */
function pair(node, cls) {
  const mk = () => { const cv = document.createElement('canvas'); cv.className = cls; cv.setAttribute('aria-hidden', 'true'); node.append(cv); return { cv, c: null, w: 0, h: 0, pad: -1, key: '' }; };
  const P = { a: mk(), b: mk(), flip() { const t = P.a; P.a = P.b; P.b = t; P.a.cv.style.visibility = ''; P.b.cv.style.visibility = 'hidden'; },
    /** a canvas sized w × h (CSS px — kept while it is within half a pixel), cleared → its context */
    open(q, w, h, pad, dpr) {
      if (Math.abs(w - q.w) > 0.5 || Math.abs(h - q.h) > 0.5) {
        q.w = w; q.h = h;
        q.cv.width = Math.ceil(w * dpr); q.cv.height = Math.ceil(h * dpr);
        q.cv.style.width = `${w}px`; q.cv.style.height = `${h}px`; q.cv.style.marginTop = `${-pad}px`;
      }
      if (!q.c) q.c = q.cv.getContext('2d');
      q.c.setTransform(1, 0, 0, 1, 0, 0); q.c.clearRect(0, 0, q.cv.width, q.cv.height);
      return q.c;
    },
    /** a new style / dpr: both are sized again at their next drawing, the guess is void */
    stale() { P.a.w = P.b.w = 0; P.b.key = ''; },
    remove() { for (const q of [P.a, P.b]) { q.cv.width = q.cv.height = 0; q.cv.remove(); } } };
  P.b.cv.style.visibility = 'hidden';
  return P;
}
/** the digit sets kept (each ≈ 9 MB of canvas at 3× — the plain + the gold of the look on screen) */
export const SETS_KEPT = 2;
/** document.fonts.check, never throwing (an empty font string — a detached node's computed style — is a SyntaxError) */
const fontReady = f => { try { return !document.fonts || !document.fonts.check || document.fonts.check(f); } catch { return true; } };
const zero = list => { for (const g of list) { g.width = 0; g.height = 0; } };
/** THE TAP FRAME — a bitmap is BAKED only once it has been DRAWN: a browser records a canvas's blurred letters + paints them at their first
 *  use — which was a landing's frame (≈ 7 ms a new digit at a phone's speed). Each is drawn once into one throwaway pixel: AT ONCE in a
 *  warm (behind the welcome), else — a style met in a run (the sky's tone) — one a quiet frame (primeNext: the stage's) */
let primer = null, warming = false;
const primeQ = [];
const primeNow = g => { try { if (!primer) { const p = document.createElement('canvas'); p.width = p.height = 1; primer = p.getContext('2d'); } primer.drawImage(g, 0, 0, 1, 1); } catch { /* at its first use, then */ } };
const prime = g => { if (warming) primeNow(g); else primeQ.push(g); };
/** one bitmap still waiting is painted (a quiet frame: stage.js) → true = there was one. Nothing waits = one length read */
export function primeNext() { if (!primeQ.length) return false; const g = primeQ.pop(); if (g.width) primeNow(g); return true; }
/** the number's overlay: `node` = .hi-num (its digit boxes stay for the layout + the reading) → { set(n), dirty(), destroy() } */
export function bakedNumber(node, mark) {
  const P2 = pair(node, 'hi-numc');
  node.classList.add('is-baked');
  let key = '', glyphs = null, adv = 0, gap = 0, pad = 0, lh = 0, dpr = 1, shown = -1, em = 84, ahead = -1, gw = null;
  const sets = new Map();   // style key → { glyphs, gw, adv, gap, pad, lh, em, dpr } (most recent last)
  // (each digit keeps its OWN advance — the face's numerals are proportional; the DOM's tabular-nums finds no tabular set in it: the
  //  shots before / after prove a 1 sits narrow there too)
  /** the ten digits, baked from the number's OWN computed style (read once a style — never in a plain landing) */
  function bake() {
    const cs = getComputedStyle(node), probe = cs;   // (the digits inherit the number's font + colour; the text-shadow is the number's)
    const font = `${probe.fontStyle} ${probe.fontWeight} ${probe.fontSize} ${probe.fontFamily}`, fill = probe.color, sh = probe.getPropertyValue('--hi-num-shadow').trim() || probe.textShadow;
    const k = `${font}|${fill}|${sh}|${Math.min(window.devicePixelRatio || 1, 3)}`;
    if (k === key && glyphs) return false;
    // (the font not here yet: bake now, and once more the moment it lands — never a fallback face left on screen)
    const ready = fontReady(font);
    if (!ready) document.fonts.load(font).then(() => { for (const S of sets.values()) zero(S.glyphs); sets.clear(); key = ''; api.dirty(); }).catch(() => {});
    const had = sets.get(k);
    if (had) { sets.delete(k); sets.set(k, had); ({ glyphs, gw, adv, gap, pad, lh, em, dpr } = had); key = k; shown = ahead = -1; P2.stale(); return true; }
    key = k; dpr = Math.min(window.devicePixelRatio || 1, 3); ahead = -1; P2.stale();   // (a new dpr = a new backing size — the review)
    const px = parseFloat(probe.fontSize) || 84, lhV = parseFloat(probe.lineHeight);
    lh = Number.isFinite(lhV) ? lhV : px * 0.92;
    const shadows = parseShadows(sh);
    pad = Math.ceil(shadows.reduce((m, s) => Math.max(m, s.blur * 1.25 + Math.max(Math.abs(s.x), Math.abs(s.y))), 2));
    const m = document.createElement('canvas').getContext('2d');
    m.font = font;
    gw = new Float64Array(10); adv = 0; for (let i = 0; i < 10; i++) { gw[i] = m.measureText(DIG[i]).width; adv = Math.max(adv, gw[i]); }
    em = px;
    gap = px * 0.07;
    const met = m.measureText('0'), fa = met.fontBoundingBoxAscent || px * 0.95, fd = met.fontBoundingBoxDescent || px * 0.25, base = (lh - (fa + fd)) / 2 + fa;
    glyphs = [];
    for (const d of DIG) {
      const g = document.createElement('canvas'), w = adv + 2 * pad + px * 0.3, hh = lh + 2 * pad;   // (+0.3 em: the italic's lean past its box)
      g.width = Math.ceil(w * dpr); g.height = Math.ceil(hh * dpr);
      const c = g.getContext('2d');
      c.scale(dpr, dpr); c.font = font; c.textBaseline = 'alphabetic';
      const x = pad + px * 0.15, y = pad + base;
      // the shadows under the digit, the LAST of the list at the bottom (CSS paints the first on top) — each alone: the digit itself drawn
      // far off the canvas, only its shadow offset back onto it
      for (let i = shadows.length - 1; i >= 0; i--) {
        const s = shadows[i], off = 10000;
        c.save(); c.shadowColor = s.color; c.shadowBlur = s.blur * dpr; c.shadowOffsetX = (s.x + off) * dpr; c.shadowOffsetY = s.y * dpr; c.fillStyle = '#000';
        c.fillText(d, x - off, y); c.restore();
      }
      c.fillStyle = fill; c.fillText(d, x, y);
      prime(g); glyphs.push(g);
    }
    if (ready) { sets.set(k, { glyphs, gw, adv, gap, pad, lh, em, dpr }); while (sets.size > SETS_KEPT) { const [k0, S0] = sets.entries().next().value; sets.delete(k0); if (S0.glyphs !== glyphs) zero(S0.glyphs); } }
    shown = -1;
    return true;
  }
  function draw(n, q) {
    const s = String(n), count = s.length;
    let span = 0; for (let i = 0; i < count; i++) span += gw[s.charCodeAt(i) - 48] + (i ? gap : 0);
    const c = P2.open(q, span + 2 * pad + em * 0.3, lh + 2 * pad, pad, dpr);
    let x = 0;
    for (let i = 0; i < count; i++) { const d = s.charCodeAt(i) - 48; c.drawImage(glyphs[d], Math.round(x * dpr), 0); x += gw[d] + gap; }
  }
  const api = {
    /** the floor number (a landing: 1 – 3 bitmaps copied — no blur, no text) */
    set(n) { if (!glyphs) bake(); if (n === shown) return; shown = n; if (mark) mark('dom'); if (n === ahead) P2.flip(); else draw(n, P2.a); ahead = -1; },
    /** the next floor's number, drawn on the hidden canvas (a quiet frame) → true = it was drawn now */
    prep(n) { if (!glyphs || n === ahead || n === shown) return false; draw(n, P2.b); ahead = n; return true; },
    /** the number's style changed (gold · the sky's tone · a resize · ?lean): the ten digits are baked again, then drawn */
    dirty() { if (!glyphs) return; if (bake() && shown >= 0) { const n = shown; shown = -1; api.set(n); } },
    /** bake the set of the number's CURRENT style now (the warm-up: the stage dresses the stage, asks, and dresses it back) */
    warm() { warming = true; bake(); warming = false; },
    /** (the checks) */
    info: () => ({ key, pad, adv, dpr, glyphs: glyphs ? glyphs.length : 0, sets: sets.size, w: P2.a.cv.width, h: P2.a.cv.height, ahead }),
    destroy() { P2.remove(); node.classList.remove('is-baked'); },
  };
  return api;
}

/** a style read off an element's computed style → the font, the fill, the shadows, the spacing, the line height (+ the pad its glow needs) */
function styleOf(el) {
  const cs = getComputedStyle(el), px = parseFloat(cs.fontSize) || 20, lhV = parseFloat(cs.lineHeight), ls = parseFloat(cs.letterSpacing);
  const shadows = parseShadows(cs.textShadow);
  return { font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, fill: cs.color, shadows, px, lh: Number.isFinite(lhV) ? lhV : px * 1.1, ls: Number.isFinite(ls) ? ls : 0,
    pad: Math.ceil(shadows.reduce((m, s) => Math.max(m, s.blur * 1.25 + Math.max(Math.abs(s.x), Math.abs(s.y))), 2)), key: `${cs.fontStyle}|${cs.fontWeight}|${cs.fontSize}|${cs.fontFamily}|${cs.color}|${cs.textShadow}|${cs.letterSpacing}` };
}
/** a piece of text WITH its glow, drawn once into a bitmap (letter by letter — the CSS letter-spacing kept on every engine) */
function bakePiece(S, text, dpr) {
  const m = document.createElement('canvas').getContext('2d');
  m.font = S.font;
  let w = 0; for (const ch of text) w += m.measureText(ch).width + S.ls;
  w -= S.ls;
  const met = m.measureText('M'), fa = met.fontBoundingBoxAscent || S.px * 0.95, fd = met.fontBoundingBoxDescent || S.px * 0.25, base = (S.lh - (fa + fd)) / 2 + fa, lean = S.px * 0.25;
  const g = document.createElement('canvas');
  g.width = Math.ceil((w + 2 * S.pad + lean) * dpr); g.height = Math.ceil((S.lh + 2 * S.pad) * dpr);
  const c = g.getContext('2d');
  c.scale(dpr, dpr); c.font = S.font; c.textBaseline = 'alphabetic';
  const line = (x0, y, paint) => { let x = x0; for (const ch of text) { paint(ch, x, y); x += c.measureText(ch).width + S.ls; } };
  const x0 = S.pad + lean / 2, y = S.pad + base;
  for (let i = S.shadows.length - 1; i >= 0; i--) {
    const s = S.shadows[i], off = 10000;
    c.save(); c.shadowColor = s.color; c.shadowBlur = s.blur * dpr; c.shadowOffsetX = (s.x + off) * dpr; c.shadowOffsetY = s.y * dpr; c.fillStyle = '#000';
    line(x0 - off, y, (ch, x, yy) => c.fillText(ch, x, yy)); c.restore();
  }
  c.fillStyle = S.fill; line(x0, y, (ch, x, yy) => c.fillText(ch, x, yy));
  prime(g);
  return { g, w, lean };
}
const SPLIT = /(\d)/;
/** THE BAKED LINE (S5 — the announcer's lane: PERFECT ×7 under a 26 px glow was re-rasterised at every perfect): `node` = the lane (its
 *  text node stays — the reading + the checks — transparent + shadowless: css .hi-call.is-baked) → { set(text, styleKey), info() }. A call
 *  = its pieces' bitmaps copied into ONE canvas: the words ("PERFECT ×", "NEW BEST", "FASTER" …) and each digit baked ONCE a style. */
export function bakedLine(node) {
  const P2 = pair(node, 'hi-callc');
  node.classList.add('is-baked');
  const styles = new Map(), pieces = new Map(), parts = [];
  let shownKey = '', dpr = 1, fontWait = false, lastText = '', lastSk = '';
  /** a call's pieces → on canvas q; `known` = only from pieces already baked (the guess: nothing is baked for it) → false = not all are */
  function compose(text, S, q, known) {
    parts.length = 0;
    for (const p of text.split(SPLIT)) if (p) parts.push(p);
    let w = 0, lean = 0;
    for (let i = 0; i < parts.length; i++) {
      const pk = `${S.key}|${dpr}|${parts[i]}`;
      let P = pieces.get(pk);
      if (!P) { if (known) return false; P = bakePiece(S, parts[i], dpr); pieces.set(pk, P); if (pieces.size > 96) { const first = pieces.keys().next().value; zero([pieces.get(first).g]); pieces.delete(first); } }
      parts[i] = P; w += P.w + (i ? S.ls : 0); lean = P.lean;
    }
    const c = P2.open(q, w + 2 * S.pad + lean, S.lh + 2 * S.pad, S.pad, dpr);
    let x = 0;
    for (let i = 0; i < parts.length; i++) { const P = parts[i]; c.drawImage(P.g, Math.round(x * dpr), 0); x += P.w + S.ls; }
    return true;
  }
  const api = {
    /** the lane now says `text` in its current class; `sk` = what its style depends on (its class + the sky's tone + the size) */
    set(text, sk) {
      const k = `${sk}|${text}`;
      if (k === shownKey) return;
      shownKey = k; lastText = text; lastSk = sk;
      if (!text) { const q = P2.a; if (q.w && q.c) q.c.clearRect(0, 0, q.cv.width, q.cv.height); return; }
      const d = Math.min(window.devicePixelRatio || 1, 3);
      if (d !== dpr) { dpr = d; P2.stale(); }   // (a new dpr = a new backing size — the review)
      let S = styles.get(sk);
      if (!S) { S = styleOf(node); styles.set(sk, S); if (styles.size > 24) styles.delete(styles.keys().next().value); }
      if (!fontWait && !S.here && !(S.here = fontReady(S.font))) { fontWait = true; document.fonts.load(S.font).then(() => { for (const P of pieces.values()) zero([P.g]); pieces.clear(); P2.b.key = ''; shownKey = ''; fontWait = false; if (lastText) api.set(lastText, lastSk); }).catch(() => {}); }   // (the call on screen redrawn in the face — the review)
      if (P2.b.key === k) P2.flip(); else compose(text, S, P2.a, false);
      P2.b.key = '';
    },
    /** the call the next landing will most likely make, drawn on the hidden canvas (a quiet frame) → true = it was drawn now */
    prep(text, sk) {
      const k = `${sk}|${text}`, S = styles.get(sk);
      if (!S || !S.here || P2.b.key === k || k === shownKey || Math.min(window.devicePixelRatio || 1, 3) !== dpr) return false;
      P2.b.key = '';
      if (!compose(text, S, P2.b, true)) return false;
      P2.b.key = k;
      return true;
    },
    /** WARM (behind the welcome — the review: a first PERFECT / STREAK / NEW BEST bakes nothing in its frame): `words` in the lane's
     *  CURRENT class (`sk` = the key say() will use), + the ten digits; nothing shown */
    warm(sk, words) {
      const d = Math.min(window.devicePixelRatio || 1, 3);
      let S = styles.get(sk);
      if (!S) { S = styleOf(node); styles.set(sk, S); }
      warming = true;
      for (const w of words) for (const p of w.split(SPLIT)) if (p) { const pk = `${S.key}|${d}|${p}`; if (!pieces.has(pk)) pieces.set(pk, bakePiece(S, p, d)); }
      warming = false;
    },
    info: () => ({ styles: styles.size, pieces: pieces.size, w: P2.a.cv.width, h: P2.a.cv.height, ahead: P2.b.key }),
    destroy() { P2.remove(); node.classList.remove('is-baked'); },
  };
  return api;
}
