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
/** THE TAP FRAME (Nov 28): THE KEPT CANVAS — every landing used to set the overlay canvas's WIDTH (each number is as wide as its digits): a new
 *  backing store a floor, the dearest thing a tap did (≈ 6 ms at a phone's speed, spikes to 33). Now ONE store, only ever grown (made behind the
 *  welcome: `room`), inside a box of exactly the old canvas's size (`cls` keeps its place + its CSS): the same pixels at the same place — a
 *  landing clears + copies bitmaps, nothing is made. size(w, h, dpr) → the 2D context, clipped to the old store's ceil(w·dpr) × ceil(h·dpr) */
function keptCanvas(node, cls) {
  const box = document.createElement('span'), cv = document.createElement('canvas');
  box.className = cls; box.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;display:block';
  box.append(cv); node.append(box);
  cv.width = cv.height = 1;
  let c = null, usedW = 0, usedH = 0, sx = 0, sy = 0;
  const room = (W, H) => { if (W > cv.width || H > cv.height) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); usedW = usedH = 0; sx = sy = 0; } };
  return {
    box, cv, room,
    /** the box is w × h (CSS px), the store's corner W × H device px is stretched over it — as the old canvas's own store was */
    place(w, h, dpr, pad) {
      const W = Math.ceil(w * dpr), H = Math.ceil(h * dpr);
      room(W, H);
      box.style.width = `${w}px`; box.style.height = `${h}px`; box.style.marginTop = `${-pad}px`;
      const x = w / W, y = h / H;
      if (x !== sx || y !== sy) { sx = x; sy = y; cv.style.width = `${cv.width * x}px`; cv.style.height = `${cv.height * y}px`; }
    },
    /** … the corner W × H, cleared (+ what the last one drew past it) */
    begin(W, H) {
      if (!c) c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, Math.max(W, usedW), Math.max(H, usedH));
      usedW = W; usedH = H;
      c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
      return c;
    },
    end() { c.restore(); },
    clear() { if (c && usedW) { c.clearRect(0, 0, usedW, usedH); usedW = usedH = 0; } },
    remove() { cv.width = cv.height = 0; box.remove(); },
  };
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
  const KC = keptCanvas(node, 'hi-numc');
  node.classList.add('is-baked');
  let key = '', glyphs = null, adv = 0, gap = 0, pad = 0, lh = 0, dpr = 1, shown = -1, cssW = 0, cssH = 0, em = 84, gw = null;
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
    if (had) { sets.delete(k); sets.set(k, had); ({ glyphs, gw, adv, gap, pad, lh, em, dpr } = had); key = k; shown = -1; cssW = 0; return true; }
    key = k; dpr = Math.min(window.devicePixelRatio || 1, 3); cssW = 0;   // (cssW: a new dpr = a new backing size — the review)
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
    KC.room(Math.ceil((3 * adv + 2 * gap + 2 * pad + em * 0.3) * dpr), Math.ceil((lh + 2 * pad) * dpr));   // (THE TAP FRAME: three digits' room, made with the bake)
    return true;
  }
  function draw(n) {
    const s = String(n), count = s.length;
    let span = 0; for (let i = 0; i < count; i++) span += gw[s.charCodeAt(i) - 48] + (i ? gap : 0);
    const wNeed = span + 2 * pad + em * 0.3;
    if (Math.abs(wNeed - cssW) > 0.5 || Math.abs(lh + 2 * pad - cssH) > 0.5) {
      cssW = wNeed; cssH = lh + 2 * pad;
      KC.place(cssW, cssH, dpr, pad);
    }
    const c = KC.begin(Math.ceil(cssW * dpr), Math.ceil(cssH * dpr));
    let x = 0;
    for (let i = 0; i < count; i++) { const d = s.charCodeAt(i) - 48; c.drawImage(glyphs[d], Math.round(x * dpr), 0); x += gw[d] + gap; }
    KC.end();
  }
  const api = {
    /** the floor number (a landing: 1 – 3 bitmaps copied — no blur, no text) */
    set(n) { if (!glyphs) bake(); if (n === shown) return; shown = n; if (mark) mark('dom'); draw(n); },
    /** the number's style changed (gold · the sky's tone · a resize · ?lean): the ten digits are baked again, then drawn */
    dirty() { if (!glyphs) return; if (bake() && shown >= 0) { const n = shown; shown = -1; api.set(n); } },
    /** bake the set of the number's CURRENT style now (the warm-up: the stage dresses the stage, asks, and dresses it back) */
    warm() { warming = true; bake(); warming = false; },
    /** (the checks) */
    info: () => ({ key, pad, adv, dpr, glyphs: glyphs ? glyphs.length : 0, sets: sets.size, w: KC.cv.width, h: KC.cv.height }),
    destroy() { KC.remove(); node.classList.remove('is-baked'); },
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
  const KC = keptCanvas(node, 'hi-callc');
  node.classList.add('is-baked');
  const styles = new Map(), pieces = new Map(), parts = [];
  let shownKey = '', cssW = 0, cssH = 0, dpr = 1, fontWait = false, lastText = '', lastSk = '';
  const api = {
    /** the lane now says `text` in its current class; `sk` = what its style depends on (its class + the sky's tone + the size) */
    set(text, sk) {
      const k = `${sk}|${text}`;
      if (k === shownKey) return;
      shownKey = k; lastText = text; lastSk = sk;
      if (!text) { KC.clear(); return; }
      const d = Math.min(window.devicePixelRatio || 1, 3);
      if (d !== dpr) { dpr = d; cssW = 0; }   // (a new dpr = a new backing size — the review)
      let S = styles.get(sk);
      if (!S) { S = styleOf(node); styles.set(sk, S); if (styles.size > 24) styles.delete(styles.keys().next().value); }
      if (!fontWait && !S.here && !(S.here = fontReady(S.font))) { fontWait = true; document.fonts.load(S.font).then(() => { for (const P of pieces.values()) zero([P.g]); pieces.clear(); shownKey = ''; fontWait = false; if (lastText) api.set(lastText, lastSk); }).catch(() => {}); }   // (the call on screen redrawn in the face — the review)
      // the pieces: the words between digits + each digit alone (a digit's bitmap serves every PERFECT ×n)
      parts.length = 0;
      for (const p of text.split(SPLIT)) if (p) parts.push(p);
      let w = 0, lean = 0;
      for (let i = 0; i < parts.length; i++) {
        const pk = `${S.key}|${dpr}|${parts[i]}`;
        let P = pieces.get(pk);
        if (!P) { P = bakePiece(S, parts[i], dpr); pieces.set(pk, P); if (pieces.size > 96) { const first = pieces.keys().next().value; zero([pieces.get(first).g]); pieces.delete(first); } }
        parts[i] = P; w += P.w + (i ? S.ls : 0); lean = P.lean;
      }
      const W = w + 2 * S.pad + lean, H = S.lh + 2 * S.pad;
      if (Math.abs(W - cssW) > 0.5 || Math.abs(H - cssH) > 0.5) {
        cssW = W; cssH = H;
        KC.place(cssW, cssH, dpr, S.pad);
      }
      const c = KC.begin(Math.ceil(cssW * dpr), Math.ceil(cssH * dpr));
      let x = 0;
      for (let i = 0; i < parts.length; i++) { const P = parts[i]; c.drawImage(P.g, Math.round(x * dpr), 0); x += P.w + S.ls; }
      KC.end();
    },
    /** WARM (behind the welcome — the review: a first PERFECT / STREAK / NEW BEST bakes nothing in its frame): `words` in the lane's
     *  CURRENT class (`sk` = the key say() will use), + the ten digits; nothing shown */
    warm(sk, words) {
      const d = Math.min(window.devicePixelRatio || 1, 3);
      let S = styles.get(sk);
      if (!S) { S = styleOf(node); styles.set(sk, S); }
      warming = true;
      for (const w of words) {
        let wide = 0, dg = 0;
        for (const p of w.split(SPLIT)) if (p) { const pk = `${S.key}|${d}|${p}`; let P = pieces.get(pk); if (!P) { P = bakePiece(S, p, d); pieces.set(pk, P); } if (p >= '0' && p <= '9') dg = Math.max(dg, P.w + S.ls); else wide += P.w + S.ls; }
        KC.room(Math.ceil((wide + 3 * dg + 2 * S.pad + S.px * 0.25) * d), Math.ceil((S.lh + 2 * S.pad) * d));   // (THE TAP FRAME: the widest call's room — its words + three digits)
      }
      warming = false;
    },
    info: () => ({ styles: styles.size, pieces: pieces.size, w: KC.cv.width, h: KC.cv.height }),
    destroy() { KC.remove(); node.classList.remove('is-baked'); },
  };
  return api;
}
