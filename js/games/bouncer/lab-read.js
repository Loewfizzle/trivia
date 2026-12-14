// THE BOUNCER — THE READABILITY TEST (B2a — /bouncer-lab?read; docs/bouncer.md "THE READABILITY TEST"): the owner plays it on his
// phone and it decides which prop goes on which body (tuning.js BAN). No engine run, no score, ZERO SERVER CALLS.
//   A ROUND  flashes ONE guest — a body + ONE rule prop (every one the pack has a sprite for: the 17 props, and the four OUTFITS once
//            their overlays are packed), never a pair THE BAN TABLE forbids, sometimes NOTHING —
//            for `?ms=` (250) at the size the game shows them: AT THE ROPE, or AS THE NEXT GUEST (behind a plain guest at the rope).
//            Then the guest is gone and a grid of answers is up: the prop's name, or NOTHING. Right = green + ✓ · wrong = red + ✕
//            (the right one is marked too). The cell shown least so far comes next: the table fills evenly.
//   THE TALLY per prop × body, kept on this phone ('bn:read:v1' — shown / right a cell, one table a position): rows = the props,
//            columns = the seven guests; a cell under 70 % is framed + "!". RESET · COPY (the table as text, for the pass's notes).
// The stage is the game's own (view.js: the same camera, the same sprites); the top box sits where the rule sign does in play.
import { h } from '../../ui/dom.js';
import { PROPS, BODIES, BAN, SL_TORSO, P_LEATHER } from './tuning.js';
import { createNight, LM } from './night.js';
import { createView } from './view.js';
import { createPack, loadPack, packInfo, NK, PRN, NO, NF, SPN, NEED_ALL } from './sprites.js';

const KEY = 'bn:read:v1', LOW = 70, CUE_MS = 650, MARK_MS = 850;
const ID = i => (i < 0 ? 'nothing' : PROPS[i].id);
/** an answer's words (ONE guest's thing: the singular; a wristband is called by its colour) */
const WORDS = { cap: 'CAP', cowboy: 'COWBOY HAT', headphones: 'HEADPHONES', sunglasses: 'SUNGLASSES', umbrella: 'UMBRELLA', skateboard: 'SKATEBOARD', balloon: 'BALLOON', boombox: 'BOOMBOX',
  leather: 'LEATHER JACKET', hoodie: 'HOODIE', hawaiian: 'HAWAIIAN SHIRT', tracksuit: 'TRACKSUIT',
  glow: 'GLOW STICKS', phone: 'PHONE', ticket: 'TICKET', parrot: 'PARROT', green: 'GREEN BAND', pink: 'PINK BAND', blue: 'BLUE BAND', orange: 'ORANGE BAND', vip: 'VIP BAND', nothing: 'NOTHING' };
const WORD = i => WORDS[ID(i)];
const MODES = [['rope', 'AT THE ROPE'], ['next', 'AS THE NEXT GUEST']];

export function startRead(app, q) {
  const msQ = q.get('ms'), ms = msQ != null && /^\d{2,4}$/.test(msQ) ? Math.min(2000, Math.max(50, Number(msQ))) : 250;
  let tally = { v: 1, rope: {}, next: {} };
  try { const t = JSON.parse(localStorage.getItem(KEY) || 'null'); if (t && t.v === 1 && t.rope && t.next) tally = t; } catch { /* private mode / a broken store: a fresh tally */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tally)); } catch { /* private mode */ } };

  // ---- the page
  const stage = h('div.bn-stage'), title = h('b.bn-read-h', 'THE READABILITY TEST'), sub = h('span.bn-read-s', '');
  const modeBtns = MODES.map(([id, label]) => h('button.bn-read-mode', { type: 'button', 'data-mode': id }, label));
  const tallyBtn = h('button.bn-read-tool', { type: 'button' }, 'THE TALLY'), labBtn = h('a.bn-read-tool', { href: '?' }, 'BACK TO THE LAB');
  const top = h('div.bn-read-top', title, sub, h('div.bn-read-modes', modeBtns), h('div.bn-read-tools', tallyBtn, labBtn));
  const goBar = h('button.final-bar', { type: 'button' }, h('span.final-bar-t', 'START')), go = h('div.bn-read-go', { hidden: true }, goBar);
  const cue = h('div.bn-read-cue', { hidden: true }, 'WATCH…');
  const grid = h('div.bn-read-grid', { hidden: true }, h('p.bn-read-q', 'WHAT DID THEY HAVE?'));
  /** the answers (made when the pack is in): every rule prop SOME guest of the pack can show (the engine's index) + NOTHING (−1) */
  let ANSWERS = [], ansBtns = [];
  const table = h('table.bn-read-table'), tMsg = h('p.bn-read-msg', ''), tHead = h('p.bn-line-p', '');
  const tClose = h('button.bn-read-tool', { type: 'button' }, 'CLOSE'), tCopy = h('button.bn-read-tool', { type: 'button' }, 'COPY'), tReset = h('button.bn-read-tool', { type: 'button' }, 'RESET');
  const tText = h('textarea.bn-line-in', { rows: 6, readOnly: true, hidden: true, spellcheck: false });
  const tallyEl = h('div.bn-read-tally', { hidden: true }, h('h3.bn-panel-h', 'THE TALLY — right / shown'), tHead, table, h('div.bn-read-btns', tClose, tCopy, tReset), tMsg, tText);
  const wait = h('p.bn-wait', 'LOADING THE GUESTS…');
  app.replaceChildren(stage, top, cue, go, grid, tallyEl, wait);

  const pack = createPack(), view = createView(stage, document.createElement('canvas'), pack, { dpr: 2 }), N = createNight();
  N.seed = 7; N.weather = 3;   // (a dry night: nothing falls across the guest)
  let mode = 'rope', phase = 'load', t0 = 0, round = 0, i0 = 0, curProp = -1, curBody = 0, bodies = [], markAt = 0;
  const cellKey = (prop, body) => `${ID(prop)}|${BODIES[body]}`;
  const cellOf = (m, prop, body) => tally[m][cellKey(prop, body)] || [0, 0];
  /** can this body show this prop: THE BAN TABLE + the pack has its sprite (an OUTFIT: its overlay on the arms-down idle) */
  const has = (prop, body) => (PROPS[prop].slot === SL_TORSO ? pack.OV[(body * NO + prop - P_LEATHER) * NF * SPN] : pack.PR[(body * NK + prop) * PRN]) >= 0;
  const can = (prop, body) => prop < 0 || (!(BAN[body] & (1 << prop)) && has(prop, body));

  function paintTop() {
    for (const b of modeBtns) { const on = b.dataset.mode === mode; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); b.textContent = `${on ? '● ' : ''}${MODES.find(x => x[0] === b.dataset.mode)[1]}`; }
    let shown = 0, right = 0;
    for (const k of Object.keys(tally[mode])) { shown += tally[mode][k][0]; right += tally[mode][k][1]; }
    sub.textContent = `${ms} ms a guest · ${right} right of ${shown} shown`;
  }
  function relayout() { view.layout(top.getBoundingClientRect().bottom); view.night(N); still(phase === 'show' ? 2 : phase === 'cue' ? 1 : 0); }
  /** the picture: 0 nobody · 1 the cue (next: the plain guest at the rope already stands there) · 2 the guest is up */
  function still(what) {
    if (mode === 'rope') view.pose(N, i0, what === 2 ? 1 : 0);
    else view.pose(N, i0, what === 2 ? 2 : what === 1 ? 1 : 0);
  }

  /** the next round: the cell (prop × body) shown least in this position, a random one among those */
  function next() {
    let low = 1e9, n = 0;
    for (const body of bodies) for (const prop of ANSWERS) { if (!can(prop, body)) continue; const s = cellOf(mode, prop, body)[0]; if (s < low) { low = s; n = 1; } else if (s === low) n++; }
    let pick = Math.floor(Math.random() * n);
    for (const body of bodies) for (const prop of ANSWERS) { if (!can(prop, body) || cellOf(mode, prop, body)[0] !== low) continue; if (pick-- === 0) { curProp = prop; curBody = body; } }
    round++;
    // the guest's place in a line of our own: at the rope (either side of the queue, in turn) — or "next", behind a plain guest
    i0 = (round & 1) + 2;
    const at = mode === 'rope' ? i0 : i0 + 1, m = at & LM, other = bodies[(bodies.indexOf(curBody) + 1 + Math.floor(Math.random() * Math.max(1, bodies.length - 1))) % bodies.length];
    N.gF[i0 & LM] = 0; N.gP0[i0 & LM] = 0; N.gT0[i0 & LM] = 0; N.gL0[i0 & LM] = other;
    N.gF[m] = 0; N.gP0[m] = curProp < 0 ? 0 : 1 << curProp; N.gT0[m] = 0; N.gL0[m] = curBody;
    for (const b of ansBtns) { b.classList.remove('is-right', 'is-wrong'); b.disabled = false; }
    grid.hidden = true; go.hidden = true; cue.hidden = false;
    phase = 'cue'; t0 = 0; still(1);
  }
  function answer(k) {
    if (phase !== 'ask') return;
    const want = ID(curProp), ok = k === want, key = cellKey(curProp, curBody), c = tally[mode][key] || (tally[mode][key] = [0, 0]);
    c[0]++; if (ok) c[1]++;
    save();
    for (const b of ansBtns) { b.disabled = true; if (b.dataset.k === want) b.classList.add('is-right'); else if (b.dataset.k === k) b.classList.add('is-wrong'); }
    paintTop();
    phase = 'mark'; markAt = 0;
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (phase === 'cue') { if (!t0) t0 = now; else if (now - t0 >= CUE_MS) { still(2); cue.hidden = true; phase = 'show'; t0 = now; } }
    else if (phase === 'show') { if (now - t0 >= ms - 8) { still(0); grid.hidden = false; phase = 'ask'; } }   // (− half a frame: 250 ms is 15 frames, not 16)
    else if (phase === 'mark') { if (!markAt) markAt = now; else if (now - markAt >= MARK_MS) next(); }
  }

  // ---- THE TALLY
  function tallyText(m) {
    const pad = (s, n) => String(s).padEnd(n), rows = [`THE BOUNCER — THE READABILITY TEST · ${ms} ms · ${MODES.find(x => x[0] === m)[1]} · right/shown (! = under ${LOW} %, — = banned, · = not in the pack)`, pad('prop', 12) + BODIES.map(b => pad(b, 9)).join('')];
    for (const prop of ANSWERS) rows.push(pad(ID(prop), 12) + BODIES.map((_, body) => pad(cellText(m, prop, body), 9)).join(''));
    return rows.join('\n');
  }
  function cellText(m, prop, body) {
    if (!bodies.includes(body)) return '·';
    if (!can(prop, body)) return '—';
    const c = cellOf(m, prop, body);
    return c[0] ? `${c[1]}/${c[0]}${c[1] * 100 < LOW * c[0] ? '!' : ''}` : '0/0';
  }
  function paintTally() {
    tHead.textContent = `${MODES.find(x => x[0] === mode)[1]} · ${ms} ms a guest · a cell under ${LOW} % is framed + "!" · — = that body never wears it`;
    table.replaceChildren(h('tr', h('th', 'prop'), BODIES.map(b => h('th', b.slice(0, 4)))),
      ...ANSWERS.map(prop => h('tr', h('th', ID(prop)), BODIES.map((_, body) => { const t = cellText(mode, prop, body); return h(`td${t.endsWith('!') ? '.is-low' : t === '—' || t === '·' ? '.is-ban' : ''}`, t); }))));
  }
  tallyBtn.addEventListener('click', () => { paintTally(); tMsg.textContent = ''; tText.hidden = true; tallyEl.hidden = false; });
  tClose.addEventListener('click', () => { tallyEl.hidden = true; });
  tReset.addEventListener('click', () => { tally = { v: 1, rope: {}, next: {} }; save(); paintTally(); paintTop(); tMsg.textContent = 'The tally is empty again.'; });
  tCopy.addEventListener('click', () => {
    const text = `${tallyText('rope')}\n\n${tallyText('next')}`;
    // (the text is shown too: a phone that refuses the clipboard still lets it be selected)
    tText.value = text; tText.hidden = false;
    const done = () => { tMsg.textContent = '✓ Copied — both positions, as text.'; }, fail = () => { tMsg.textContent = 'Select the text below and copy it.'; tText.focus(); tText.select(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fail); else fail();
  });
  for (const b of modeBtns) b.addEventListener('click', () => {
    if (b.dataset.mode === mode || phase === 'load') return;
    mode = b.dataset.mode; paintTop();
    phase = 'idle'; grid.hidden = true; cue.hidden = true; go.hidden = false; still(0);
  });
  goBar.addEventListener('click', () => { if (phase === 'idle') next(); });

  window.__bn = { sprites: pack, packInfo: () => packInfo(pack), view,
    read: { get phase() { return phase; }, get mode() { return mode; }, get round() { return round; }, get cur() { return { prop: ID(curProp), body: BODIES[curBody], at: mode === 'rope' ? i0 : i0 + 1 }; }, get tally() { return tally; }, ms, text: tallyText } };
  paintTop();
  // the test shows every prop, so it loads the whole pack — HANDS NIGHT's + JACKET NIGHT's atlases too
  loadPack(pack, NEED_ALL).then(() => {
    bodies = BODIES.map((n, b) => (pack.names.includes(n) ? b : -1)).filter(b => b >= 0);
    ANSWERS = PROPS.map((_, i) => i).filter(i => bodies.some(b => can(i, b))).concat(-1);
    ansBtns = ANSWERS.map(i => h(`button.bn-ans${i < 0 ? '.is-none' : ''}`, { type: 'button', 'data-k': ID(i) }, WORD(i)));
    for (const b of ansBtns) b.addEventListener('click', () => answer(b.dataset.k));
    grid.append(...ansBtns);
    wait.remove(); go.hidden = false; phase = 'idle';
    relayout(); new ResizeObserver(relayout).observe(stage);
    requestAnimationFrame(loop);
  }, () => { wait.textContent = `Can’t load the guests (${pack.error}) — check the connection, then reload.`; });
}
