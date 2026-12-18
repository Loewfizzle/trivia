// BREACH — THE TUNING PANEL (P2 PLAYABLE, THE LAB ONLY — docs/breach.md "THE LAB"): a small square-cornered TUNE button opens it
// (NO PILLS). NEW CODE · the code's length · each speed (the start speed + each step) · the tap clock · mute · THE RUN LOG (this phone's
// localStorage: each run's date, layer, taps, points, settings) with ONE COPY button for the owner to paste his runs into chat.
// A change is kept on this phone and plays from the NEXT code (a run never changes under the player).
const el = (tag, cls, attrs, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
const END = { wrong: 'wrong key', clock: 'the clock', left: 'left twice', granted: 'ACCESS GRANTED' };

/** one run as one line of text (the COPY line) */
export function logLine(r) {
  const d = new Date(r.at), two = n => String(n).padStart(2, '0');
  const when = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
  return `${when} · LAYER ${two(r.layer)} · ${r.taps} taps · ${r.points} pts · ${END[r.end] || r.end} · length ${r.cfg.max} · clock ${(r.cfg.tapMs / 1000).toFixed(1)} s · speeds ${r.cfg.speeds}`;
}

export function createPanel({ host, button, base, over, setOver, newCode, muted, setMuted, log, clearLog }) {
  let sheet = null;
  const open = () => { if (sheet) return; build(); button.setAttribute('aria-expanded', 'true'); };
  function close() { if (!sheet) return; sheet.remove(); sheet = null; button.setAttribute('aria-expanded', 'false'); button.focus({ preventScroll: true }); }
  button.addEventListener('click', () => (sheet ? close() : open()));
  // (no Escape key of its own: the site keeps ONE Esc — ui/layers.js; CLOSE + a tap outside close it)

  function value() {
    const o = over(), c = { ...base, ...o };
    return { max: c.max, tapMs: c.tapMs, speeds: (o.speeds || base.speeds).map(s => ({ ...s })) };
  }
  /** only what differs from the owner's numbers is kept */
  function keep(v) {
    const o = {};
    if (v.max !== base.max) o.max = v.max;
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
    nums.append(number('CODE LENGTH', v.max, base.start, 40, 1, n => { v.max = n; keep(v); }, 'symbols'));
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
    card.append(head, go, note, nums, sp, reset, mute, lg);
    sheet.append(card);
    sheet.addEventListener('pointerdown', e => { if (e.target === sheet) close(); });
    host.append(sheet); go.focus({ preventScroll: true });
  }
  return { isOpen: () => !!sheet, refresh: () => { if (sheet) { close(); open(); } } };
}
