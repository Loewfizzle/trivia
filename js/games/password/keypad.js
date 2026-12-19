// THE PASSWORD — THE BRASS KEYPAD (LOOK PASS 1 — the owner, Dec 19; docs/password.md "THE NEW LOOK"). THE PASSWORD's own keys: the shared kit
// keyboard (kit/keyboard.js) stays as it is for every other game. A brass plate mounted on the door under the panel (a rendered picture,
// nine-sliced — css/password.css `.pw-kp`), each key a dark glass button in a brass bezel (a rendered ring + the page's glass), a serif letter;
// right = a green glow + the bar, wrong spot = a gold glow + the dot, ruled out = darker glass, a dim letter (still readable) — the marks never by
// colour alone (THE KEYS' MARKS, the colour-blind swap rides --good / --close). ENTER + DEL are the wide keys at the ends of the bottom row.
// KEY SIZE = TODAY'S KEYBOARD: a key's tap area is its whole cell (10 % of the row — 39 pt at 390) × 54 pt; the face is drawn inset.
// The SAME API + the same hooks as the kit's (createKeyboard): the view, the preview and the E2E drive both alike (`.gk-kb-key[data-k]`,
// `.gk-go`, `.is-back`). The delete key READS "DEL" (the owner's mock-up — no ⌫ glyph anywhere; KB_BACK stays the key's code).
//   createKeypad({ go, maxLen, onChange(v), onGo(v), onKey(k, changed) }) → { el, value, set, clear, lock, key(e), setKeyStates(map), destroy }
import { h } from '../../ui/dom.js';
import { KB_ROWS, KB_BACK, KB_GO, KEY_STATES, keyboardReduce } from '../kit/keyboard.js';
import { flash } from '../kit/numpad.js';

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
  const key = (k, label = k, cls = '') => {
    const b = h(`button.gk-key.gk-kb-key.pw-key${cls}`, { type: 'button', dataset: { k, sfx: 'none' }, 'aria-label': k === KB_BACK ? 'Delete' : k === KB_GO ? label : k },
      h('span.gk-key-face.pw-key-face', h('span.pw-key-glass'), h('span.pw-key-glow')), h('span.gk-key-label.pw-key-label', label));
    b.addEventListener('pointerdown', e => { e.preventDefault(); flash(b); if (k === KB_GO) fire(); else press(k); });
    b.addEventListener('click', e => { if (e.detail === 0) { if (k === KB_GO) fire(); else press(k); } });
    return b;
  };
  const rows = KB_ROWS.map((r, i) => h(`div.gk-kb-row.pw-kp-row.pw-kp-r${i}`,
    i === 2 ? key(KB_GO, go, '.gk-go.is-wide') : null,
    [...r].map(ch => key(ch)),
    i === 2 ? key(KB_BACK, 'DEL', '.is-back.is-wide') : null));
  const el = h('div.gk-keyboard.pw-kp', rows);
  return {
    el,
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
