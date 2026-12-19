// BREACH — THE TUNING PANEL (P2 PLAYABLE, P3 — THE LAB ONLY — docs/breach.md "THE LAB"): a small square-cornered TUNE button opens it
// (NO PILLS). NEW CODE · THE LAST LAYER (the code's length: ONE number) · each speed (the start speed + each step) · the tap clock · mute ·
// P3's previews: WIN NOW (the whole win, from ACCESS GRANTED) · FILE n (which of the six the next win opens) · SHOW LOCKED (LOSS) +
// SHOW LOCKED (WIN) (THE LOCKED SCREEN from a saved result) · THE RUN LOG (this phone's localStorage: each run's date, layer, taps,
// points, settings — the TAPS are the owner's eyes only: the player never sees them) with ONE COPY button for the owner's chat.
// P3b: THE ROOM · JUMP TO LAYER 01 … 15 (each layer's room stage at once — never logged).
// A change is kept on this phone and plays from the NEXT code (a run never changes under the player).
import { BREACH_CREDITS } from './credits.js';
const el = (tag, cls, attrs, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
const END = { wrong: 'wrong key', clock: 'the clock', left: 'left twice', granted: 'ACCESS GRANTED' };

/** one run as one line of text (the COPY line) */
export function logLine(r) {
  const d = new Date(r.at), two = n => String(n).padStart(2, '0');
  const when = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
  return `${when} · LAYER ${two(r.layer)} · ${r.taps} taps · ${r.points} pts · ${END[r.end] || r.end} · ${r.cfg.layers ? `last layer ${r.cfg.layers}` : `length ${r.cfg.max}`} · clock ${(r.cfg.tapMs / 1000).toFixed(1)} s · speeds ${r.cfg.speeds}`;
}

export function createPanel({ host, button, base, over, setOver, newCode, muted, setMuted, log, clearLog, winNow, showLocked, file, setFile, files = 6, jumpTo, layers }) {
  let sheet = null;
  const open = () => { if (sheet) return; build(); button.setAttribute('aria-expanded', 'true'); };
  function close() { if (!sheet) return; sheet.remove(); sheet = null; button.setAttribute('aria-expanded', 'false'); button.focus({ preventScroll: true }); }
  button.addEventListener('click', () => (sheet ? close() : open()));
  // (no Escape key of its own: the site keeps ONE Esc — ui/layers.js; CLOSE + a tap outside close it)

  function value() {
    const o = over(), c = { ...base, ...o };
    const layers = o.layers ?? (o.max != null ? o.max - base.start + 1 : base.layers);
    return { layers, tapMs: c.tapMs, speeds: (o.speeds && o.speeds.length === base.speeds.length ? o.speeds : base.speeds).map(s => ({ ...s })) };
  }
  /** only what differs from the owner's numbers is kept */
  function keep(v) {
    const o = {};
    if (v.layers !== base.layers) o.layers = v.layers;
    if (v.tapMs !== base.tapMs) { o.tapMs = v.tapMs; o.warnMs = Math.round(v.tapMs * base.warnMs / base.tapMs); }
    if (v.speeds.some((s, i) => s.lit !== base.speeds[i].lit || s.gap !== base.speeds[i].gap)) o.speeds = v.speeds;
    setOver(o);
  }
  function number(label, val, min, max, stepv, onset, unit) {
    const row = el('label', 'br-p-row'), inp = el('input', 'br-p-num', { type: 'number', inputmode: 'decimal', min: String(min), max: String(max), step: String(stepv) });
    inp.value = String(val);
    inp.addEventListener('change', () => { const n = Number(inp.value); if (Number.isFinite(n)) { const v = Math.min(max, Math.max(min, n)); inp.value = String(v); onset(v); } });
    row.append(el('span', 'br-p-label', null, label), inp, el('span', 'br-p-unit', null, unit || ''));
    return row;
  }
  function build() {
    const v = value();
    sheet = el('div', 'br-panel', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Tuning' });
    const card = el('div', 'br-p-card'), head = el('div', 'br-p-head');
    const x = el('button', 'br-p-btn is-close', { type: 'button', 'aria-label': 'Close' }, 'CLOSE'); x.addEventListener('click', close);
    head.append(el('h2', 'br-p-title', null, 'TUNING'), x);
    const go = el('button', 'br-p-btn is-main', { type: 'button' }, 'NEW CODE'); go.addEventListener('click', () => { close(); newCode(); });
    const note = el('p', 'br-p-note', null, 'Changes play from the next code.');
    const nums = el('div', 'br-p-group');
    nums.append(number('LAST LAYER', v.layers, 1, 30, 1, n => { v.layers = n; keep(v); }, `layers`));
    nums.append(number('TAP CLOCK', v.tapMs / 1000, 1.5, 15, 0.5, n => { v.tapMs = Math.round(n * 1000); keep(v); }, 's a tap'));
    const sp = el('div', 'br-p-group'); sp.append(el('h3', 'br-p-sub', null, 'SPEED · lit / dark between (ms)'));
    const edges = [base.start, ...base.steps.map(s => s + 1)];
    v.speeds.forEach((s, i) => {
      const from = edges[i], to = i < base.steps.length ? base.steps[i] : null, row = el('div', 'br-p-speed');
      row.append(el('span', 'br-p-label', null, to ? `${from}–${to}` : `${from}+`));
      for (const [kk, lo, hi] of [['lit', 80, 1500], ['gap', 20, 800]]) {
        const inp = el('input', 'br-p-num', { type: 'number', inputmode: 'numeric', min: String(lo), max: String(hi), step: '5', 'aria-label': `${kk} ${from}` });
        inp.value = String(s[kk]);
        inp.addEventListener('change', () => { const n = Math.round(Number(inp.value)); if (Number.isFinite(n)) { s[kk] = Math.min(hi, Math.max(lo, n)); inp.value = String(s[kk]); keep(v); } });
        row.append(inp);
      }
      sp.append(row);
    });
    const reset = el('button', 'br-p-btn', { type: 'button' }, 'THE OWNER’S NUMBERS'); reset.addEventListener('click', () => { setOver({}); close(); open(); });
    const mute = el('button', 'br-p-btn', { type: 'button', 'aria-pressed': String(muted()) }, muted() ? 'SOUND: OFF' : 'SOUND: ON');
    mute.addEventListener('click', () => { setMuted(!muted()); mute.textContent = muted() ? 'SOUND: OFF' : 'SOUND: ON'; mute.setAttribute('aria-pressed', String(muted())); });
    // P3's previews (the lab only): the win, which file it opens, the two locked screens
    const pv = el('div', 'br-p-group'); pv.append(el('h3', 'br-p-sub', null, 'THE ENDINGS'));
    const act = (label, fn) => { const b2 = el('button', 'br-p-btn', { type: 'button' }, label); b2.addEventListener('click', () => { close(); fn(); }); return b2; };
    if (winNow) pv.append(act('WIN NOW', winNow));
    if (showLocked) pv.append(act('SHOW LOCKED (LOSS)', () => showLocked('loss')), act('SHOW LOCKED (WIN)', () => showLocked('win')));
    if (file) {
      const fr = el('div', 'br-p-files'); fr.append(el('span', 'br-p-label', null, 'NEXT FILE'));
      for (let n = 1; n <= files; n++) {
        const b2 = el('button', 'br-p-btn is-file', { type: 'button', 'aria-pressed': String(file() === n) }, `FILE ${n}`);
        b2.addEventListener('click', () => { setFile(n); for (const x of fr.querySelectorAll('.is-file')) x.setAttribute('aria-pressed', String(x === b2)); });
        fr.append(b2);
      }
      pv.append(fr);
    }
    // P3b — THE ROOM: jump to any LAYER (its line begins at once, its room stage with it) — the owner sees each stage without playing there
    const rm = el('div', 'br-p-group is-room');
    if (jumpTo) {
      rm.append(el('h3', 'br-p-sub', null, 'THE ROOM · JUMP TO LAYER'), el('p', 'br-p-note', null, '1–2 quiet · 3–6 signs + cables · 7–9 sparks + dust · 10–12 lights fail · 13–15 the eye'));
      const row = el('div', 'br-p-files'), most = layers ? layers() : base.layers;
      for (let n = 1; n <= most; n++) { const b2 = el('button', 'br-p-btn is-file is-layer', { type: 'button', 'aria-label': `Jump to layer ${n}` }, String(n).padStart(2, '0')); b2.addEventListener('click', () => { close(); jumpTo(n); }); row.append(b2); }
      rm.append(row);
    }
    const lg = el('div', 'br-p-group is-log'); lg.append(el('h3', 'br-p-sub', null, 'THE RUN LOG'));
    const list = el('ol', 'br-p-log', { reversed: '' }), runs = log();
    if (!runs.length) list.append(el('li', 'br-p-empty', null, 'No runs yet.'));
    for (const r of runs.slice().reverse().slice(0, 30)) list.append(el('li', null, null, logLine(r)));
    const row = el('div', 'br-p-actions'), copy = el('button', 'br-p-btn', { type: 'button' }, 'COPY'), wipe = el('button', 'br-p-btn', { type: 'button' }, 'CLEAR');
    copy.disabled = wipe.disabled = !runs.length;
    copy.addEventListener('click', async () => {
      const txt = runs.map(logLine).join('\n');
      try { await navigator.clipboard.writeText(txt); copy.textContent = 'COPIED'; }
      catch { const ta = el('textarea', 'br-p-copy', { readonly: '' }); ta.value = txt; lg.append(ta); ta.select(); copy.textContent = 'SELECT + COPY'; }
    });
    let armed = false;
    wipe.addEventListener('click', () => { if (!armed) { armed = true; wipe.textContent = 'CLEAR? TAP AGAIN'; return; } clearLog(); close(); open(); });
    row.append(copy, wipe); lg.append(list, row);
    // THE CREDITS (credits.js — what a licence asks to be shown where it is served: the lab serves the photos + the sounds)
    const cr = el('div', 'br-p-group is-credits'); cr.append(el('h3', 'br-p-sub', null, 'CREDITS'));
    const cl = el('ul', 'br-p-credits');
    for (const c of BREACH_CREDITS) { const li = el('li', null, null, `${c.title} — ${c.by} · ${c.licence}`); cl.append(li); }
    cr.append(cl);
    card.append(head, go, note, nums, sp, reset, mute, pv, rm, lg, cr);
    sheet.append(card);
    sheet.addEventListener('pointerdown', e => { if (e.target === sheet) close(); });
    host.append(sheet); go.focus({ preventScroll: true });
  }
  return { isOpen: () => !!sheet, refresh: () => { if (sheet) { close(); open(); } } };
}
