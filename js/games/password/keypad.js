// THE PASSWORD — THE BRASS KEYPAD (LOOK PASS 1; THE LOOK REDO — the owner, Dec 19; docs/password.md "THE LOOK REDO"). THE PASSWORD's own keys,
// drawn ON the painted brass plate exactly where the approved stills have them (art.js#KEYS — the stills' keys, measured): dark glass keys in
// a thin brass edge, a bold SANS letter (BIGGER TILES, Dec 20 — the redo2 stills: the keys spread across the WHOLE plate, 10 px side margins,
// ~12 px gaps, three rows filling it); ENTER + DEL the wide keys (1.5 x) at the two ends of the bottom row. The marks = the tiles': right = lit GREEN,
// wrong spot = lit GOLD (each with a soft glow), ruled out = clearly darker glass with a dim letter (still 4.5 : 1); the colour-blind setting
// adds the bar + the dot (body[data-cb] — the stills show none). The shared kit keyboard (kit/keyboard.js) stays as it is for every other game.
// A key's TAP AREA = its whole cell — the PLATE CUT INTO THIRDS top to bottom (each row's face inside its third: the cells ≥ 44 pt even at
// 375 × 548) and, along a row, half the gap each side, the end keys out to the plate's sides (no dead strip anywhere on the plate); the face
// is drawn inset. The keypad is
// laid out in the plate's own pt (× the fit's scale — `--u` on the keypad, set by the view; nothing moves in play).
// The SAME API + the same hooks as the kit's (createKeyboard): the view, the preview and the E2E drive both alike (`.gk-kb-key[data-k]`,
// `.gk-go`, `.is-back`). The delete key READS "DEL" (the owner's mock-up — no ⌫ glyph anywhere; KB_BACK stays the key's code).
//   createKeypad({ go, maxLen, onChange(v), onGo(v), onKey(k, changed) }) → { el, value, set, clear, lock, key(e), setKeyStates(map), destroy }
import { h } from '../../ui/dom.js';
import { KB_ROWS, KB_BACK, KB_GO, KEY_STATES, keyboardReduce } from '../kit/keyboard.js';
import { flash } from '../kit/numpad.js';
import { KEYS, PLATE, PX_PT } from './art.js';

/** every key's face + its cell, in pt from the plate's top-left: { k, row, face: [x, y, w, h], cell: [x, y, w, h] } — PURE (the unit test) */
export function keyBoxes() {
  const out = [], pt = v => v / PX_PT;
  KEYS.rows.forEach((r, i) => {
    const faces = [];
    if (r.go) faces.push([KB_GO, r.go[0], r.go[1]]);
    [...KB_ROWS[i]].forEach((ch, j) => faces.push([ch, r.left + j * r.pitch, KEYS.w]));
    if (r.back) faces.push([KB_BACK, r.back[0], r.back[1]]);
    const top = r.top - PLATE.y, third = PLATE.h / KEYS.rows.length, c0 = i * third;   // (the row's third of the plate — its face inside it)
    const up = top - c0, down = c0 + third - (top + r.h);
    faces.forEach(([k, x, w], j) => {
      const L = j ? (x - (faces[j - 1][1] + faces[j - 1][2])) / 2 : x - PLATE.x, R = j < faces.length - 1 ? (faces[j + 1][1] - (x + w)) / 2 : PLATE.x + PLATE.w - (x + w);
      const fx = x - PLATE.x;
      out.push({ k, row: i, face: [fx, top, w, r.h].map(pt), cell: [fx - L, top - up, w + L + R, r.h + up + down].map(pt) });
    });
  });
  return out;
}

/**
 * THE JAPANESE MORNING, run B (the owner: "wider keys, like the iPhone's own") — BY DAY the same 28 keys run over the whole tray: the rows from 7 pt inside its left edge to 7 pt
 * inside its right (at 402: a letter 34.6 wide, ~4.7 between), ENTER + DEL fill the bottom row's ends; tops + heights stay the plate's (night's). The tap cells meet, and reach the
 * tray's sides. PURE → the same list in px from the plate's left / top: tray = { x, w } (fit.js#trayOf), left = the plate's own left on the screen, s = the fit's scale.
 */
export const DAY_KEYS = Object.freeze({ of: 402, side: 7, gap: 4.7 });
export function dayKeyBoxes({ x, w, left, s }) {
  const z = w / DAY_KEYS.of, side = DAY_KEYS.side * z, gap = DAY_KEYS.gap * z, kw = (w - 2 * side - 9 * gap) / 10, x0 = x - left, x1 = x0 + w, base = keyBoxes();
  const faces = base.map(b => {
    const row = base.filter(o => o.row === b.row), i = row.indexOf(b), letters = row.filter(o => o.k.length === 1 && /[A-Z]/.test(o.k)).length, lead = (row.length - letters) / 2;
    const l0 = x0 + (w - letters * kw - (letters - 1) * gap) / 2, at = j => l0 + (j - lead) * (kw + gap);
    if (b.k === KB_GO) return [x0 + side, l0 - gap - x0 - side];
    if (b.k === KB_BACK) return [at(i), x1 - side - at(i)];
    return [at(i), kw];
  });
  return base.map((b, i) => {
    const [fx, fw] = faces[i], L = i && base[i - 1].row === b.row ? fx - gap / 2 : x0, r = i < base.length - 1 && base[i + 1].row === b.row ? fx + fw + gap / 2 : x1;
    return { k: b.k, row: b.row, face: [fx, b.face[1] * s, fw, b.face[3] * s], cell: [L, b.cell[1] * s, r - L, b.cell[3] * s] };
  });
}

/** a wide key for the end screen (SHARE / BACK TO THE DAILIES): the keypad's own parts — the glass, its brass edge, the lettering, the press —
 *  in a `.pw-kp` (css/password.css); its cell = its face (view.js places it: fit.js#endKeysOf) */
export const wideKey = (label, attrs = {}) => h('button.pw-key.is-wide.pw-end-key', attrs,
  h('span.pw-key-face', h('span.pw-key-glow'), h('span.pw-key-glass'), h('span.pw-key-label', { dataset: { t: label } }, label)));

export function createKeypad({ go = 'ENTER', maxLen = 5, onChange = null, onGo = null, onKey = null } = {}) {
  let value = '', locked = false;
  const press = k => {
    if (locked) return;
    const next = keyboardReduce(value, k, maxLen);
    if (onKey) onKey(k, next !== value);
    if (next === value) return;
    value = next;
    if (onChange) onChange(value);
  };
  const fire = () => { if (!locked && onGo) onGo(value); };
  const px = v => `calc(var(--u, 1) * ${v.toFixed(2)}px)`;
  const boxes = keyBoxes(), made = new Map();
  const spot = (b, u) => { const [cx, cy, cw, ch] = b.cell, [fx, fy, fw, fh] = b.face; return [{ left: u(cx), top: u(cy), width: u(cw), height: u(ch) }, { left: u(fx - cx), top: u(fy - cy), width: u(fw), height: u(fh) }]; };
  const key = b => {
    const { k } = b, label = k === KB_GO ? go : k === KB_BACK ? 'DEL' : k;
    const [cell, face] = spot(b, px);
    const el = h(`button.gk-key.gk-kb-key.pw-key${k === KB_GO ? '.gk-go.is-wide' : k === KB_BACK ? '.is-back.is-wide' : ''}`, {
      type: 'button', dataset: { k, sfx: 'none' }, 'aria-label': k === KB_BACK ? 'Delete' : k === KB_GO ? label : k,
      style: cell,
    }, h('span.gk-key-face.pw-key-face', { style: face }, h('span.pw-key-glow'), h('span.pw-key-glass'), h('span.gk-key-label.pw-key-label', { dataset: { t: label } }, label)));
    made.set(k, el);
    el.addEventListener('pointerdown', e => { e.preventDefault(); flash(el); if (k === KB_GO) fire(); else press(k); });
    el.addEventListener('click', e => { if (e.detail === 0) { if (k === KB_GO) fire(); else press(k); } });
    return el;
  };
  const rows = KEYS.rows.map((r, i) => h(`div.gk-kb-row.pw-kp-row.pw-kp-r${i}`, boxes.filter(b => b.row === i).map(key)));
  const el = h('div.gk-keyboard.pw-kp', rows);
  let wide = false;
  return {
    el,
    /** where the keys lie (a resize or a look change only — the same elements): dayKeyBoxes' list, or null = the painted plate's own places */
    place(list) {
      if (!list && !wide) return;
      wide = !!list;
      for (const b of list || boxes) { const e = made.get(b.k), [cell, face] = spot(b, list ? v => `${v.toFixed(2)}px` : px); Object.assign(e.style, cell); Object.assign(e.firstElementChild.style, face); }
    },
    get value() { return value; },
    set(v) { value = String(v || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, maxLen); },
    clear() { value = ''; },
    lock(on = true) { locked = !!on; el.classList.toggle('is-locked', locked); },
    key(e) {
      if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase());
      else if (e.key === 'Backspace') press(KB_BACK);
      else if (e.key === 'Enter') fire();
      else return false;
      e.preventDefault();
      return true;
    },
    /** the letter keys' marks: { A: 'hit' | 'near' | 'miss', … }; a letter not in the map = default */
    setKeyStates(map = {}) {
      for (const b of el.querySelectorAll('.pw-key[data-k]')) {
        const k = b.dataset.k;
        if (!/^[A-Z]$/.test(k)) continue;
        const st = map && KEY_STATES.includes(map[k]) ? map[k] : null;
        if (st) { if (b.dataset.st !== st) b.dataset.st = st; } else if (b.dataset.st) delete b.dataset.st;
      }
    },
    destroy() {},
  };
}
