// THE PREVIEW PANEL's SHEET (THE OLD REDS, Nov 29 — out of the boot): what the owner opens from ☰ — its editing, PLAY ALL, the sheet itself.
// remote.js (every phone) keeps EVERYONE's node, the radio's feed, the hello + the countdown chip; it fetches this once the server said "admin".
import * as R from '../../core/harbor-remote.js';
import { serverNow } from '../../firebase.js';
import { h } from '../../ui/dom.js';
import { toast } from '../../ui/toast.js';
import { settings, updateSettings } from '../../audio/settings.js';
import { debugTool, setDebugTool } from '../../ui/debug-tools.js';
import { takeLayer } from '../../ui/layers.js';
import { SEEN_KEY } from '../../core/harbor-champshow.js';
import { SLOTS, PARTS, takesOf } from '../../core/city-sounds.js';
import { cityPreview, citySoundsDebug } from '../../audio/city-sound.js';
import { songInfo } from '../../audio/beat.js';
import { moodNow, fixedMoodFrom, MOOD_LABEL } from '../../audio/mood.js';
import { partyMusicDebug, leaveStation } from '../../audio/party-music.js';
import { switchNow } from '../../audio/music.js';
import { fitText, towerCapacity, WORD_FACES, FONT_ALIASES } from '../../core/harbor-windows.js';

/** createPanel(T) — moved out of remote.js#createRemote by scripts/split-closure.mjs (no behaviour change): T carries the names it shares
 *  with that closure, live (getters + setters); what it returns, the closure reads as pn.<name>. */
export function createPanel(T) {
  const { scene, api } = T;
  // ---- WIN — PLAY ALL: the sequencer (this phone, at once)
  // (the owner: one button that cycles through EVERY window moment in turn, each its full length, in its own window, a small chip saying
  // which one + n / N — tap it to skip, pause, ✕ to stop — looping until stopped, the right time of day for each without a reload;
  // reusable for the holiday moments, the wildlife, the workers: core/harbor-remote.js#PLAY_ALL / playlistOf)
  function playAll(kind) {
    const items = R.playlistOf(kind); if (!items.length) return;
    if (T.play) stopPlay(false);
    T.play = { kind, items, i: -1, paused: false, timer: 0, t0: 0, left: 0, before: T.clone(T.mine.state) };
    if (T.sheet) close();
    playStep(0);
  }
  function playStep(i) {
    if (!T.play) return;
    clearTimeout(T.play.timer);
    T.play.i = ((i % T.play.items.length) + T.play.items.length) % T.play.items.length;
    // (WIN2 — the owner: "run by day, the night moments played in a daytime room": before EACH item the city's clock jumps to the item's
    // OWN hour on today's date — the TV room ~23:00, the cash count late, the wake ~7:00, the shop by day — or its holiday's date; the
    // light, the rooms + the sky follow through the city's crossfade; the chip shows the time)
    const it = T.play.items[T.play.i], s = { ...(it.state || {}), force: [it.id] }, u = { custom: null };   // (9c: a winter row brings its snow)
    const day = it.hol ? R.holidayDay(it.hol, T.today()) : T.ymd(T.today());
    s.when = R.itemWhen(it, day); if (it.hol) s.hol = it.hol;
    u.custom = s.when; u.t = null;
    T.mode = 'me'; T.ss.set(T.MODE_KEY, 'me'); T.pend = null; T.restart.clear();
    T.mine.state = R.cleanRemote(s).state; T.mine.ui = u; T.mine.at = serverNow(); T.saveMine(); T.apply();
    T.play.t0 = performance.now(); T.play.left = it.len * 1000; T.play.paused = false;
    T.play.timer = setTimeout(() => playStep(T.play.i + 1), T.play.left);
    paintPlay(); if (T.sheet) render();
  }
  function playPause() {
    if (!T.play) return;
    if (T.play.paused) { T.play.t0 = performance.now(); T.play.timer = setTimeout(() => playStep(T.play.i + 1), T.play.left); T.play.paused = false; }
    else { clearTimeout(T.play.timer); T.play.left = Math.max(1000, T.play.left - (performance.now() - T.play.t0)); T.play.paused = true; }
    paintPlay();
  }
  function stopPlay(restore = true) {
    if (!T.play) return;
    clearTimeout(T.play.timer);
    const before = T.play.before; T.play = null; paintPlay();
    if (restore) { T.mine.state = R.cleanRemote(before).state; T.mine.ui = {}; T.mine.at = serverNow(); T.saveMine(); T.apply(); if (T.sheet) render(); }
  }
  function paintPlay() {
    if (!T.bar) return;
    if (!T.play) { if (T.paEl) { T.paEl.remove(); T.paEl = null; } T.bar.classList.remove('hr-playing'); T.paintChip(); return; }
    T.bar.classList.add('hr-playing');
    if (!T.paEl) {
      T.paEl = h('div.hr-pa', { role: 'status' },
        h('button.hr-pa-b.hr-pa-skip', { type: 'button', 'aria-label': 'Skip to the next', title: 'skip', onclick: () => playStep(T.play.i + 1) }, h('b.hr-pa-n'), h('span.hr-pa-l')),
        h('button.hr-pa-b.hr-pa-pp', { type: 'button', 'aria-label': 'Pause', onclick: playPause }),
        h('button.hr-pa-b.hr-pa-x', { type: 'button', 'aria-label': 'Stop', onclick: () => stopPlay(true) }, '×'));
      T.bar.append(T.paEl);
    }
    const it = T.play.items[T.play.i];
    T.paEl.querySelector('.hr-pa-n').textContent = `${T.play.i + 1} / ${T.play.items.length}`;
    T.paEl.querySelector('.hr-pa-l').textContent = `${it.label} · ${T.play.items[T.play.i].hour != null ? R.itemWhen(it, '2000-01-01').slice(11) : ''}`;
    T.paEl.querySelector('.hr-pa-pp').textContent = T.play.paused ? '▶' : '❚❚';
    T.paEl.querySelector('.hr-pa-pp').setAttribute('aria-label', T.play.paused ? 'Resume' : 'Pause');
    T.paEl.classList.toggle('is-paused', T.play.paused);
    T.paintChip();
  }

  // the time + the holiday → `when`
  function retime(c) {
    const { t, custom } = c.ui;
    const day = c.state.hol ? R.holidayDay(c.state.hol, T.today()) : T.ymd(T.today());
    if (custom && !c.state.hol) c.state.when = custom;
    else if (t) { const p = T.place(); c.state.when = R.timeAt(t, day, T.tz(), p.lat, p.lon); }
    else if (c.state.hol) c.state.when = `${day}T21:00`;
    else delete c.state.when;
  }
  function edit(fn, { soft = false } = {}) {
    const c = T.cur();
    fn(c.state, c.ui);
    // (an event's inputs are remembered while it is off: switched back on, it has its text, shapes, colours again)
    const mem = c.ui.mem || (c.ui.mem = {});
    for (const k of Object.keys(R.INPUTS)) if (c.state[k] != null) mem[k] = c.state[k];
    c.state = R.cleanRemote(c.state).state;
    if (soft) paintStatus(); else render();
  }
  // NEON PASS 5: a NIGHT-ONLY event (☾) or PARTY ON switched on by day, with no time picked, jumps the clock to tonight (the
  // satellite train: to dusk — it only shows in twilight), like the links do
  const dayNow = () => { const sc = scene(), L = sc && sc.look ? sc.look() : null; return !!(L && L.sun && L.sun.el > -4); };
  function toTonight(s, u, t) { if (s.when || u.custom || u.t || !dayNow()) return; u.t = t; u.autoT = true; retime({ state: s, ui: u }); }
  function forceOn(s, u, id) {
    const def = R.eventDef(id); if (!def) return;
    const f = new Set(s.force || []); f.add(id); s.force = [...f];
    for (const k of def.inputs || []) { if (s[k] == null && u.mem && u.mem[k] != null) s[k] = u.mem[k]; if (s[k] == null && R.INPUTS[k].default) s[k] = R.INPUTS[k].default; }
    // WIN3 — a WINDOW ROW jumps the clock to the moment's OWN hour (its routine's `at` / the middle of its hours — like PLAY ALL), even
    // over a chosen time: the owner's rows did nothing by day (a day moment at 3 pm, the cash count held by day by a picked time)
    const mw = R.momentWhen(id, T.ymd(T.today()));
    if (mw) { u.custom = mw; u.t = null; delete u.autoT; retime({ state: s, ui: u }); }
    else if (def.night || id === 'satellites') toTonight(s, u, id === 'satellites' ? 'dusk' : 'night');
  }
  const toggleForce = id => edit((s, u) => { if ((s.force || []).includes(id)) s.force = s.force.filter(x => x !== id); else forceOn(s, u, id); });
  // a RECENT entry back on (an event, a time, a weather …)
  function applyEntry(s, u, e) {
    if (e.k === 'ev') forceOn(s, u, e.id);
    else if (e.k === 't') { u.t = e.id; delete u.custom; delete u.autoT; retime({ state: s, ui: u }); }
    else if (e.k === 'wx') s.wx = e.id;
    else if (e.k === 'hol') { s.hol = e.id; delete u.custom; retime({ state: s, ui: u }); }
    else if (e.k === 'party') { s.party = e.id; if (e.id === 'on') toTonight(s, u, 'night'); }
    else if (e.k === 'scene') s.scene = e.id;
    else if (e.k === 'mood') s.mood = e.id;
  }
  function remember(list) {
    if (!list.length) return;
    const key = e => `${e.k}:${e.id}`, seen = new Set();
    T.recent = [...list, ...T.recent].filter(e => T.recentLabel(e) && !seen.has(key(e)) && seen.add(key(e))).slice(0, T.RECENT_MAX).map(e => ({ k: e.k, id: e.id }));
    T.ls.set(T.RECENT_KEY, T.recent);
  }
  /** JUST ME: the queued state starts now (the time jump, the sky pieces' first flights, the toggles — all from this moment) */
  function commit() {
    if (!T.pend) return;
    const old = T.mine.state, next = R.cleanRemote(T.pend.state).state, now = serverNow(), sc = scene();
    const again = [...T.restart].filter(id => (old.force || []).includes(id) && (next.force || []).includes(id));
    const fired = [...again.map(id => ({ k: 'ev', id })), ...T.firedOf(old, next, T.pend.ui)];
    T.mine.state = next; T.mine.ui = T.pend.ui; T.mine.at = now; T.pend = null; T.restart.clear();
    T.saveMine();
    // (fired again: the piece goes off for an instant, so it starts over from now)
    if (again.length && sc && sc.remote) sc.remote(R.toParams({ ...next, force: next.force.filter(id => !again.includes(id)) }), { at: now, srv: serverNow });
    T.apply();
    remember(fired);
    if (T.sheet) render();
  }
  /** JUST ME: closing the sheet (or a RECENT tap) — the countdown, or at once with NOW */
  function fire() {
    if (!T.dirtyMe()) { T.pend = null; T.restart.clear(); return; }
    const words = [...[...T.restart].map(id => ({ k: 'ev', id })), ...T.firedOf(T.mine.state, R.cleanRemote(T.pend.state).state, T.pend.ui)].map(T.recentLabel).filter(Boolean);
    const what = [...new Set(words)].join(' · ') || (R.isEmpty(R.cleanRemote(T.pend.state).state) ? 'THE REAL CITY' : 'CHANGES');
    if (!T.delay) { commit(); T.goFlash('me'); return; }
    T.countdown('me', serverNow() + T.delay * 1000, what);
  }

  async function send() {
    if (T.sendBusy || !api) return;
    const st = R.cleanRemote(T.draft.state).state, base = T.liveBase();
    if (R.isEmpty(st)) { toast('NOTHING TO SEND — PICK SOMETHING FIRST', 'warn'); return; }
    T.sendBusy = true; render();
    try {
      const r = await api('admin', { action: 'cityLive', state: st, mins: T.mins, delay: T.delay });
      // (her own phone shows what everyone sees: her JUST ME preview steps aside)
      T.mine.state = {}; T.mine.ui = {}; T.ss.set(T.ME_KEY, null); T.pend = null; T.restart.clear();
      remember(T.firedOf(base, st, T.draft.ui));
      T.draft = { state: T.clone(st), ui: T.draft.ui };
      const at = r && r.live && Number.isFinite(r.live.startAt) ? r.live.startAt : serverNow();
      T.sendBusy = false;
      close({ sent: true });
      if (at > serverNow() + 150 && (!T.cd || T.cd.at !== at)) T.countdown('all', at, R.describe(st));
      toast('SENT TO EVERYONE ON CITY 2', 'ok');
    } catch (e) { toast(`NOT SENT — ${String(e && e.message || e).toUpperCase().slice(0, 60)}`, 'err', 4000); }
    T.sendBusy = false; render(); T.apply();
  }
  // the phone's own MUSIC MOOD setting forcing a mood (the panel's AUTO + CLEAR ALL put it back to AUTO; M4)
  function autoSetting() {
    if ((settings.musicMood || 'auto') === 'auto') return;
    updateSettings({ musicMood: 'auto' });
    toast('MUSIC MOOD SETTING BACK TO AUTO', 'info');
  }
  /** CLEAR ALL — at once, no countdown (nothing to watch start): JUST ME back to the real city; EVERYONE: cityClear */
  async function clearAll() {
    autoSetting();
    const cleared = [];
    // (ATM-C — CLEAR ALL CLEARS THE READOUTS TOO (the owner, Oct 31): the frame READOUT + its LOAD log + the AUDIO panel off with
    // everything else, and a link's &debug=1 out of the address (the strips it put up go with it))
    if (debugTool('readout') || debugTool('audio')) { setDebugTool('readout', false); setDebugTool('audio', false); cleared.push('THE READOUTS'); }
    try { const q = new URLSearchParams(location.search); if (q.has('debug')) { q.delete('debug'); const s2 = q.toString(); history.replaceState(history.state, '', location.pathname + (s2 ? `?${s2}` : '') + location.hash); } } catch { /* fine */ }
    if (T.play) { stopPlay(false); cleared.push('PLAY ALL'); }
    if (T.mode === 'me') {
      // SP5 — THE REAL CITY NOW (the owner: CLEAR ALL only emptied the panel's state — a preview LINK's flags kept forcing, EVERYONE's
      // state could take over, running events kept going): JUST ME emptied, the link's own flags stripped from the URL + the scene (the
      // real clock + the live weather back, every piece in flight stopped), an active EVERYONE state ignored here — a second tap within
      // 8 s clears it for everyone too (the button says so; never a toast asking)
      if (T.clearAgainT > Date.now()) { T.clearAgainT = 0; await clearEveryone(); return; }
      if (T.cd && T.cd.mode === 'me') T.stopCd();
      if (!R.isEmpty(T.mine.state)) cleared.push(`JUST ME (${R.describe(T.mine.state).toUpperCase().slice(0, 40)})`);
      T.pend = null; T.restart.clear(); T.mine.state = {}; T.mine.ui = {}; T.mine.at = serverNow(); T.saveMine();
      if (T.liveOn()) T.ignoreLiveAt = T.live.startAt;
      const sc = scene(), gone = sc && sc.realCity ? sc.realCity() : [];
      if (gone.length) cleared.push(`THE LINK'S &${gone.join(' &').toUpperCase()}`);
      try { const r = R.realCitySearch(location.search); if (r.gone.length) history.replaceState(history.state, '', location.pathname + r.search + location.hash); } catch {}
      T.apply();
      if (T.liveOn()) T.clearAgainT = Date.now() + 8000; else T.clearAgainT = 0;
      render();
      if (T.clearAgainT) setTimeout(() => { if (T.clearAgainT && T.clearAgainT <= Date.now()) { T.clearAgainT = 0; render(); } }, 8200);
      toast(`BACK TO THE REAL CITY${cleared.length ? ` — CLEARED: ${cleared.join(' · ')}` : ' — NOTHING WAS FORCED HERE'}${T.liveOn() ? ' · EVERYONE’S STATE IS STILL ON' : ''}`, 'info', cleared.length ? 4200 : 2600);
      return;
    }
    // (NIGHT-A: CLEAR ALL in EVERYONE mode left a JUST ME state on — and JUST ME wins on this phone, so the city stayed forced. It goes too.)
    if (!R.isEmpty(T.mine.state)) { if (T.cd && T.cd.mode === 'me') T.stopCd(); T.pend = null; T.restart.clear(); T.mine.state = {}; T.mine.ui = {}; T.mine.at = serverNow(); T.saveMine(); T.apply(); }
    await clearEveryone();
  }
  async function clearEveryone() {
    T.draft = { state: {}, ui: {} };
    if (!api || T.sendBusy) { render(); return; }
    T.sendBusy = true; render();
    try { await api('admin', { action: 'cityClear' }); toast('CLEARED FOR EVERYONE', 'ok'); } catch (e) { toast(`NOT CLEARED — ${String(e && e.message || e).toUpperCase().slice(0, 60)}`, 'err', 4000); }
    T.sendBusy = false; render();
  }
  /** RECENT: one tap fires it again — JUST ME: the sheet closes + the countdown runs; EVERYONE: into the draft (SEND stays a tap) */
  function fireRecent(e) {
    if (T.mode === 'all') { edit((s, u) => applyEntry(s, u, e)); toast(`${T.recentLabel(e)} ADDED — TAP SEND TO EVERYONE`, 'info'); return; }
    const c = T.ensurePend();
    applyEntry(c.state, c.ui, e);
    c.state = R.cleanRemote(c.state).state;
    if (e.k === 'ev') T.restart.add(e.id);
    if (T.sheet) close(); else fire();
  }

  // ---- the sheet
  let hrRelease = null;
  /** o.at (the ?panel=champion link): the event whose block it opens on */
  function open(o = {}) {
    if (T.sheet) return;
    if (o.at) { const s = R.sectionOf(o.at); if (s) { T.openSecs.add(s); T.ls.set(T.OPEN_KEY, [...T.openSecs]); } T.query = ''; }
    // (reopening during JUST ME's countdown cancels it — what was queued stays queued: close again to start it)
    if (T.cd && T.cd.mode === 'me') { T.stopCd(); T.cdCancels++; }
    if (T.mode === 'all' && !T.draftDirty()) T.draft = { state: T.clone(T.liveBase()), ui: {} };
    if (T.mode === 'me') T.ensurePend();
    // (SHELL 2.0 A: a full-screen TOOL on THE LAYER STACK — ui/layers.js's one Esc closes it; Esc inside the search box stays the box's)
    T.sheet = h('div.hr-modal', { onclick: e => { if (e.target === T.sheet) close(); }, onkeydown: e => { if (e.key === 'Escape' && e.target.classList && e.target.classList.contains('hr-q')) e.preventDefault(); } },
      h('div.sheet.hr-sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Preview panel' }));
    hrRelease = takeLayer(T.sheet, { close: () => close() });
    document.body.append(T.sheet);
    document.body.classList.add('hr-sheet-open');   // (SP4: the debug strips hide while the sheet is open — they covered its controls)
    render();
    if (o.at) { const b = T.sheet.querySelector(`.hr-b[data-ev="${o.at}"]`), k = b && b.closest('.hr-k'); if (k) { k.classList.remove('is-folded'); requestAnimationFrame(() => { k.scrollIntoView({ block: 'center' }); }); } }
    musicT = setInterval(() => { paintMusic(); paintSounds(); paintChamp(); paintTier(); }, 1000);
  }
  function close(o = {}) {
    if (!T.sheet) return;
    const s = T.sheet; T.sheet = null; musicEl = null; soundsEl = null; clearInterval(musicT); s.classList.add('out'); setTimeout(() => s.remove(), 260);
    if (hrRelease) { hrRelease(); hrRelease = null; }
    document.body.classList.remove('hr-sheet-open');
    if (T.mode === 'me') fire();
    else if (!o.sent && T.draftDirty()) toast('NOT SENT — THE EVERYONE DRAFT IS KEPT', 'warn');
    T.paintChip();
  }
  // (9d: a row's hint as a line under its label — drawn by the stylesheet from data-hint, so the row's text stays its label)
  const btn = (label, on, onclick, o = {}) => h('button.hr-b', { type: 'button', class: [on ? 'is-on' : '', o.cls || '', o.hint ? 'has-hint' : ''].join(' ').trim() || null, 'aria-pressed': on ? 'true' : 'false', disabled: o.disabled || null, title: o.title || null, dataset: { ...(o.q != null ? { q: o.q } : {}), ...(o.hint ? { hint: o.hint } : {}) }, onclick },
    o.hint ? h('span.hr-bl', label, o.night ? h('span.hr-moon', { 'aria-hidden': 'true' }, '☾') : null) : label, !o.hint && o.night ? h('span.hr-moon', { 'aria-hidden': 'true' }, '☾') : null);
  const grid = (...kids) => h('div.hr-grid', ...kids);
  const opts = (...kids) => h('div.hr-grid.hr-g3', ...kids);
  let statusEl = null, musicEl = null, musicT = 0, pulseT = 0, soundsEl = null;
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  // ---- PART 8a — THE CITY SOUNDS: a slot's row (▶, its id + what it is + what calls it, FILLED / EMPTY) and what's sounding now
  function soundRow(s) {
    const t = takesOf(s.id), on = t.length > 0;
    const st = !on ? 'EMPTY' : t.length > 1 ? `${t.length} TAKES` : s.kind === 'loop' ? `LOOP ${Math.round(t[0].loop)} S` : `${t[0].d.toFixed(1)} S`;
    const play = h('button.hr-b.hr-snd-play', { type: 'button', disabled: on ? null : true, 'aria-label': on ? `Play ${s.id}` : `${s.id}: empty`,
      onclick: () => { const r = cityPreview(s.id); toast(r.ok ? `▶ ${s.id.toUpperCase()}` : `${s.id.toUpperCase()} — ${String(r.why).toUpperCase()}`, r.ok ? 'info' : 'warn'); } }, '▶');
    return h('div.hr-snd', { class: on ? 'is-filled' : null, dataset: { slot: s.id, q: `${s.id.replace(/-/g, ' ')} ${s.what} ${s.by || ''} sound` } }, play,
      h('div.hr-snd-t', h('b', s.id), h('small', `${s.kind === 'loop' ? 'LOOP' : 'ONE-SHOT'} · ${s.what}${s.by ? ` — ${s.by}` : ''}`)),
      h('span.hr-snd-st', st));
  }
  function paintSounds() {
    if (!soundsEl) return;
    let line = 'NOTHING SOUNDING — TAP THE CITY FOR SOUND, EFFECTS ON';
    try {
      const d = citySoundsDebug(), on = d.loops.filter(l => l.voices > 0 && l.gain > 0.001);
      if (on.length) line = on.map(l => `${l.slot} ${l.gain.toFixed(3)}`).join(' · ');
      const last = d.log[d.log.length - 1];
      soundsEl.replaceChildren(h('div.hr-line', h('b', 'SOUNDING NOW'), h('span', line), h('small', `${d.mb.toFixed(1)} MB decoded${last ? ` · last: ${last.slot} (${Math.round((performance.now() - last.at) / 1000)} s ago)` : ''}`)));
    } catch { /* fine */ }
  }
  function paintMusic() {
    if (!musicEl) return;
    const i = songInfo();
    const mood = MOOD_LABEL[moodNow()], f = fixedMoodFrom();
    // (M4, the owner: "music MORNING all day" — the phone's own MUSIC MOOD setting was forcing it while the panel said AUTO: say where it comes from)
    const from = !f ? 'AUTO · THE CITY’S CLOCK' : f.from === 'panel' ? 'THIS PANEL' : 'THE MUSIC MOOD SETTING ON THIS PHONE';
    const line = i ? `${i.id}${i.bpm ? ` · ${i.bpm.toFixed(1)} bpm` : ''} · ${mmss(i.at)}${i.dur ? ` / ${mmss(i.dur)}` : ''}` : 'NO SONG — TAP THE CITY FOR SOUND, MUSIC ON';
    const g = i ? `GRID ${i.grid.toUpperCase()}${i.lock != null ? ` · LOCK ${i.lock}` : ''}${i.grid === 'NOT TRUSTED' ? ' · THE KICKS LEAD' : ''}` : '';
    musicEl.replaceChildren(h('div.hr-line', h('b', `PLAYING ${mood} — ${from}`), h('span', line), g ? h('small', { class: i.grid === 'NOT TRUSTED' ? 'hr-warn' : null }, g) : null));
  }
  function statusText() {
    const now = serverNow();
    const until = ms => { const d = new Date(ms), m = Math.max(0, Math.round((ms - now) / 60000)); return `UNTIL ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} (${m} MIN)`; };
    const lines = [];
    if (!R.isEmpty(T.mine.state)) lines.push({ who: 'JUST ME', what: R.describe(T.mine.state), when: '', k: 'me' });
    if (T.mode === 'me' && T.dirtyMe()) lines.push({ who: 'QUEUED', what: R.describe(R.cleanRemote(T.pend.state).state), when: T.delay ? `STARTS ${T.delay} S AFTER YOU CLOSE` : 'STARTS AS YOU CLOSE', k: 'q' });
    if (T.liveOn()) lines.push({ who: 'EVERYONE', what: R.describe(T.live.state), when: until(T.live.until) + (!R.isEmpty(T.mine.state) ? ' · HIDDEN HERE BY JUST ME' : ''), k: 'all' });
    if (T.liveNext) lines.push({ who: 'EVERYONE NEXT', what: R.describe(T.liveNext.state), when: `STARTS IN ${Math.max(0, Math.ceil((T.liveNext.startAt - now) / 1000))} S`, k: 'all' });
    if (T.mode === 'all' && T.draftDirty()) lines.push({ who: 'NOT SENT', what: R.describe(R.cleanRemote(T.draft.state).state), when: 'TAP SEND TO EVERYONE', k: 'q' });
    if (!lines.length) lines.push({ who: 'NOTHING ON', what: R.describe(null), when: '' });
    return lines;
  }
  function paintStatus() {
    if (!statusEl) return;
    statusEl.replaceChildren(...statusText().map(l => h('div.hr-line', { class: l.k === 'q' ? 'hr-draft' : l.k ? `hr-l-${l.k}` : null }, h('b', l.who), h('span', l.what), l.when ? h('small', l.when) : null)));
  }
  // ---- THE PANEL'S OWN BLOCKS (not events): where each sits (its section; first or last in it), how many choices, what's on, its rows.
  // The ids are the old categories' (the tests + the shots find them by data-cat).
  const OWN = {
    holidays: {
      sec: 'holidays', last: false, label: 'HOLIDAY', q: 'holiday holidays date',
      n: () => R.HOLIDAYS.length,
      on: st => [st.hol ? R.HOLIDAYS.find(x => x.id === st.hol).label : null],
      kids: st => [h('p.hr-note', 'jumps to its next date (keeps the time you picked; else 21:00)'),
        opts(btn('NONE', !st.hol, () => edit((s, u) => { delete s.hol; retime({ state: s, ui: u }); }), { q: 'no holiday none' }),
          ...R.HOLIDAYS.map(hd => btn(hd.label, st.hol === hd.id, () => edit((s, u) => { s.hol = hd.id; delete u.custom; retime({ state: s, ui: u }); }), { q: `${hd.label} holiday` })))],
    },
    weather: {
      // (9d: the NOW bar holds the common weather; the rest of the states + the intensity here, none of them twice)
      sec: 'sky', last: false, label: 'MORE WEATHER', q: 'weather sky',
      n: () => R.WEATHER.length - R.NOW_WEATHER.length + R.WX_INTENSITY.length,
      on: st => [st.wx ? R.WEATHER.find(w => w.id === st.wx).label : null, st.wxk ? st.wxk.toUpperCase() : null],
      kids: st => [
        // (WIN: the rows in groups — the sky's cover, rain, storm, fog, cold)
        ...R.WEATHER_GROUPS.flatMap(g => { const ws = R.WEATHER.filter(w => w.group === g && !R.NOW_WEATHER.some(([id]) => id === w.id)); return ws.length ? [h('div.hr-gl', g), opts(...ws.map(w => btn(w.label, st.wx === w.id, () => edit(s => { if (s.wx === w.id) { delete s.wx; delete s.wxk; } else s.wx = w.id; }), { q: `${w.label} ${w.id} weather ${g}` })))] : []; }),
        // (9a: the INTENSITY of the forced state — AUTO = its own)
        h('div.hr-gl', 'HOW HARD'),
        opts(btn('AUTO', !st.wxk, () => edit(s => { delete s.wxk; }), { q: 'weather intensity auto' }), ...R.WX_INTENSITY.map(w => btn(w.label, st.wxk === w.id, () => edit(s => { s.wxk = w.id; }), { q: `${w.label} intensity weather rain` })))],
    },
    winter: {
      sec: 'winter', last: false, label: 'SNOW + THE SNOWMAN', q: 'winter snow ground snowman',
      n: () => R.SNOW_GROUND.length + R.SNOWMAN_STAGES.length + 2,
      on: st => [st.snow ? `SNOW ${st.snow.toUpperCase()}` : null, st.snowman ? `SNOWMAN ${st.snowman.toUpperCase()}` : null],
      kids: st => [
        // (9b: SNOW ON THE GROUND — the snowpack's stages; AUTO = the real ground)
        h('div.hr-gl', 'SNOW ON THE GROUND'),
        opts(btn('AUTO', !st.snow, () => edit(s => { delete s.snow; }), { q: 'snow ground auto real' }), ...R.SNOW_GROUND.map(w => btn(w.label, st.snow === w.id, () => edit(s => { s.snow = w.id; }), { q: `${w.label} snow ground winter` }))),
        // (9b: THE JANUARY SNOWMAN's stages — AUTO = the real one)
        h('div.hr-gl', 'THE SNOWMAN'),
        opts(btn('AUTO', !st.snowman, () => edit(s => { delete s.snowman; }), { q: 'snowman auto real' }), ...R.SNOWMAN_STAGES.map(w => btn(w.label, st.snowman === w.id, () => edit(s => { s.snowman = w.id; }), { q: `${w.label} snowman january` })))],
    },
    party: {
      sec: 'lightsmusic', last: false, label: 'PARTY SHOW', q: 'party show night neon',
      n: () => 2 + R.SHOW_SCENE_LIST.length,
      on: st => [st.party ? `PARTY ${st.party.toUpperCase()}` : null, st.scene ? st.scene.toUpperCase() : null],
      kids: st => [
        h('div.hr-gl', 'PARTY NIGHT'), opts(...[['', 'AUTO'], ['on', 'ON'], ['off', 'OFF']].map(([v, l]) => btn(l, (st.party || '') === v, () => edit((s, u) => { if (v) s.party = v; else delete s.party; if (v === 'on') toTonight(s, u, 'night'); }), { q: `party night ${l}` }))),
        h('div.hr-gl', 'HOLD A SCENE'), opts(btn('LET IT RUN', !st.scene, () => edit(s => { delete s.scene; }), { q: 'let it run party scene' }),
          ...R.SHOW_SCENE_LIST.map(sc => btn(sc.id.toUpperCase(), st.scene === sc.id, () => edit(s => { s.scene = sc.id; }), { cls: `hr-${sc.list}`, q: `${sc.id} scene party show ${sc.list}` })))],
    },
    music: {
      sec: 'lightsmusic', last: true, label: 'MUSIC', q: 'music mood song',
      n: () => R.MUSIC_MOODS.length,
      on: st => [st.mood ? R.MUSIC_MOODS.find(m => m.id === st.mood).label : null],
      kids: st => [h('div.hr-gl', 'MOOD'),
        // (AUTO here means AUTO: it also puts this phone's MUSIC MOOD setting back to AUTO, so the city's clock really decides)
        opts(btn('AUTO', !st.mood, () => { autoSetting(); edit(s => { delete s.mood; }); }, { q: 'auto music mood' }), ...R.MUSIC_MOODS.map(m => btn(m.label, st.mood === m.id, () => edit(s => { s.mood = m.id; }), { q: `${m.label} music mood` }))),
        musicEl = h('div.hr-status.hr-music', { 'aria-live': 'off' }),
        // (SKY-B — RADIO STATIONS: on a station SKIP steps THIS phone off it — its own shuffle from the next song (the owner's audition tool);
        // the station plays on for everyone else, and this phone tunes back in at a reload or a mood change)
        h('div.hr-row', btn('SKIP TO THE NEXT SONG', false, async () => { const pd = (() => { try { return partyMusicDebug(); } catch { return null; } })(); if (pd && pd.kind === 'station' && leaveStation()) { await new Promise(r => setTimeout(r, 300)); await switchNow(2); toast('OFF THE STATION — THIS PHONE’S OWN SONGS', 'info'); paintMusic(); return; } const ok = await switchNow(2); toast(ok ? 'NEXT SONG' : 'NOTHING TO SKIP — THE ROOM’S SONG IS THE HOST’S', ok ? 'info' : 'warn'); paintMusic(); }, { cls: 'hr-wide', title: 'this phone only — at once', q: 'skip next song music' }))],
    },
    // SCHED — THE SHOWCASE DIAL (core/harbor-showcase.js; CITY CONTROLS gives it a proper button next): how much of the city's rare stuff
    // a visitor catches — HIGH (the default now) · NORMAL · LOW; to EVERYONE it sets every phone's (the legendaries + the medium moments)
    showcase: {
      sec: 'lightsmusic', last: false, label: 'THE SHOWCASE', q: 'showcase dial legendaries rare medium prime time schedule',
      n: () => 1,
      on: st => [st.showcase ? `SHOWCASE ${st.showcase.toUpperCase()}` : null],
      kids: st => {
        const v = st.showcase || 'high', set = lv => edit(s => { if (lv === 'high') delete s.showcase; else s.showcase = lv; });
        return [h('div.hr-gl', 'HOW MUCH OF THE RARE STUFF'), h('div.hr-row', ...['high', 'normal', 'low'].map(lv => btn(lv.toUpperCase(), v === lv, () => set(lv), { q: `showcase ${lv}` }))),
          h('p.hr-note', 'HIGH: 2–3 legendaries a weeknight, one an hour on a party night, a medium moment every ~4 min in prime time · NORMAL + LOW fewer')];
      },
    },
    // 8a — PULSE STRENGTH (the owner dials it; the number she picks becomes the default: core/harbor-beat.js#PULSE_DEFAULT)
    lights: {
      sec: 'lightsmusic', last: true, label: 'PULSE STRENGTH', q: 'pulse strength beat punch lights',
      n: () => 1,
      on: st => [st.pulse ? `PULSE ${st.pulse} %` : null],
      kids: st => {
        const P = R.PULSE, v = st.pulse || P.def;
        const num = h('b.hr-pv', { 'aria-hidden': 'true' }, `${v} %`);
        const set = (n, soft) => edit(s => { if (n === P.def) delete s.pulse; else s.pulse = n; }, { soft });
        const rng = h('input.hr-range', { type: 'range', min: String(P.min), max: String(P.max), step: String(P.step), value: String(v), 'aria-label': 'Pulse strength, percent',
          oninput: e => { const n = +e.target.value; num.textContent = `${n} %`; clearTimeout(pulseT); pulseT = setTimeout(() => set(n, true), 60); },
          onchange: e => { clearTimeout(pulseT); set(+e.target.value, false); } });
        return [h('div.hr-gl', 'EVERY LIGHT ON THE BEAT'), h('div.hr-pulse', rng, num),
          h('p.hr-note', `${P.def} % = the default · ${P.min}–${P.max} % · a party night, music on: pick what feels right, then tell Claude the number`),
          h('div.hr-row', btn(`BACK TO ${P.def} %`, v === P.def, () => set(P.def, false), { cls: 'hr-wide', q: 'pulse default back' }))];
      },
    },
    // THE BOOT CLEANUP (the owner, Dec 1) — HE SEES HIS TIER: this phone's own (never a preview): the tier now, the device's own top one, the remembered step
    tier: {
      sec: 'tools', last: false, label: 'TIER', q: 'tier quality resolution soft sharp reset my tier remembered step stall',
      n: () => 1,
      on: () => { const i = tierNow(); return [i && (i.mem || i.tier < i.own || i.dprTier < i.own) ? `TIER ${i.tier} OF ${i.own}` : null]; },
      kids: () => [tierStatus()],
    },
    // FP — THE DEBUG TOOLS ON THIS PHONE: the READOUT + the AUDIO PANEL, on / off AT ONCE (no countdown: instruments, not shows),
    // remembered on this device (ui/debug-tools.js) — never sent to EVERYONE. The GRID stays a preview flag (it can go to everyone).
    tools: {
      sec: 'tools', last: false, label: 'DEBUG TOOLS', q: 'debug tools readout audio panel grid',
      n: () => 3,
      on: st => [debugTool('readout') || st.debug ? 'READOUT' : null, debugTool('audio') ? 'AUDIO PANEL' : null, st.grid ? 'GRID' : null],
      kids: st => {
        const tool = (id, label) => { const on = debugTool(id) || (id === 'readout' && !!st.debug); const b = btn(label, on, () => { const next = !on; setDebugTool(id, next); if (!next && id === 'readout' && st.debug) edit(s => { delete s.debug; }); else render(); }, { title: 'this phone only · remembered · at once', q: `${label} debug` }); b.dataset.tool = id; return b; };
        return [h('div.hr-gl', 'ON THIS PHONE — AT ONCE, REMEMBERED'), opts(tool('readout', 'READOUT'), tool('audio', 'AUDIO PANEL')),
          h('div.hr-gl', 'PREVIEW'), opts(btn('GRID', !!st.grid, () => edit(s => { if (s.grid) delete s.grid; else s.grid = true; }), { q: 'grid layout' }))];
      },
    },
    // PART 8a — THE CITY SOUNDS: every slot by part — FILLED (its takes) or EMPTY, ▶ plays it on THIS phone at once
    sounds: {
      sec: 'tools', last: true, label: 'CITY SOUNDS', q: 'city sounds sfx audio slots',
      n: () => SLOTS.length,
      on: () => [],
      kids: () => {
        const filled = SLOTS.filter(s => takesOf(s.id).length).length;
        const kids = [h('p.hr-note', `${filled} of ${SLOTS.length} filled · ▶ plays it on this phone at once (a loop ~8 s; louder than in the city) · to fill one: <slot>.wav into Downloads/city-sfx, then scripts/add-city-sfx.py`),
          soundsEl = h('div.hr-status.hr-snd-now', { 'aria-live': 'off' })];
        for (const p of PARTS) kids.push(h('div.hr-gl', p.label), h('div.hr-snds', ...SLOTS.filter(s => s.part === p.id).map(soundRow)));
        return kids;
      },
    },
  };
  // a block: `.hr-sec.hr-k` (the old hooks) — its heading (`.hr-h`), its rows
  // ATM-C — THE PANEL TIDIED (the owner, Oct 31 12:03 pm: "the SOUNDS list — every sound in one long list" + every other long list: he
  // scrolls past them): a block with more than FOLD_MIN rows FOLDS behind its own heading — closed by default, remembered on this device
  // (nd:hr-folds), its row count beside the name; a search opens every fold it finds rows in (CSS: .is-search)
  const FOLD_MIN = 12, KEEP_OPEN = new Set(['playall', 'party', 'music', 'lights', 'tools', 'tier']);
  const openFolds = (() => { const v = T.ls.get(T.FOLD_KEY); return new Set(Array.isArray(v) ? v : []); })();
  const block = (cat, head, q, kids, extra = {}) => {
    const body = h('div.hr-kb', ...kids), n = body.querySelectorAll('.hr-b, .hr-snd').length;
    // (the blocks with LIVE CONTROLS — the party's ON / OFF, the music, the beat's slider, the debug tools — keep them in view; every
    // other long list folds: the event lists, the weather's + the snow's + the holidays' lists, THE CITY SOUNDS)
    if (n <= FOLD_MIN || KEEP_OPEN.has(cat)) return h('div.hr-sec.hr-k', { dataset: { cat, q: `${head} ${q || ''}`, ...extra } }, h('h3.hr-h.hr-kh', head), body);
    const key = `${cat}|${head}`, open = openFolds.has(key);
    const el = h('div.hr-sec.hr-k.hr-fold', { class: open ? null : 'is-folded', dataset: { cat, q: `${head} ${q || ''}`, fold: key, ...extra } },
      h('h3.hr-h.hr-kh', h('button.hr-foldb', { type: 'button', 'aria-expanded': open ? 'true' : 'false', onclick: e => {
        const now = !openFolds.has(key); if (now) openFolds.add(key); else openFolds.delete(key); T.ls.set(T.FOLD_KEY, [...openFolds]);
        el.classList.toggle('is-folded', !now); e.currentTarget.setAttribute('aria-expanded', now ? 'true' : 'false'); } },
        h('span.hr-foldi', { 'aria-hidden': 'true' }), h('span', head), h('small.hr-foldn', String(n)))), body);
    return el;
  };
  function flip(id, secEl) {
    const on = !T.openSecs.has(id);
    if (on) T.openSecs.add(id); else T.openSecs.delete(id);
    T.ls.set(T.OPEN_KEY, [...T.openSecs]);
    if (!secEl) return;
    secEl.classList.toggle('is-open', on);
    secEl.querySelector('.hr-cat').setAttribute('aria-expanded', on ? 'true' : 'false');
    secEl.querySelector('.hr-body').hidden = !on;
  }
  const onLabel = (e, st) => e.label + ((e.inputs || []).includes('text') && st.text ? ` “${st.text}”` : '') + ['scheme', 'game'].filter(k => (e.inputs || []).includes(k) && st[k]).map(k => ` ${st[k].toUpperCase()}`).join('');
  const tierNow = () => { try { const sc = scene(); return sc && sc.tierInfo ? sc.tierInfo() : null; } catch { return null; } };
  function tierStatus() {
    const i = tierNow(), line = (who, what) => h('div.hr-line', h('b', who), h('span', what));
    const at = t => new Date(t).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' });
    return h('div.hr-status', { id: 'hr-tier' }, ...(i ? [
      line('NOW', `tier ${i.tier}${i.dprTier !== i.tier ? ` · the picture at ${i.dprTier}` : ''} · ${i.dpr.toFixed(2)}×${i.capped ? ` · ${i.capped} Hz` : ''}`),
      line('THIS DEVICE', `tier ${i.own}${i.weak ? ' (a small device)' : ' — its own'}`),
      line('REMEMBERED', i.mem ? `tier ${i.mem.t} · ${at(i.mem.at)} · ${i.mem.why || 'a stall'} · until 4 am` : 'nothing'),
      i.steps.length > 1 ? line('THIS VISIT', `${i.steps.join(' → ')}${i.why.length ? ` (${i.why[i.why.length - 1].slice(0, 90)})` : ''}`) : null,
    ] : [line('NOW', 'the city is not up yet')]),
      btn('RESET MY TIER', false, () => { const sc = scene(); if (sc && sc.resetTier) sc.resetTier(); else { try { localStorage.removeItem('na:tier'); } catch { /* none kept */ } } toast('This phone is back at its own tier'); render(); }, { cls: 'hr-wide', q: 'reset my tier quality' }));
  }
  function paintTier() { const el = T.sheet && T.sheet.querySelector('#hr-tier'); if (!el) return; const n = tierStatus(), a = [...el.querySelectorAll('.hr-line')], b = [...n.querySelectorAll('.hr-line')]; if (a.map(x => x.textContent).join() === b.map(x => x.textContent).join()) return; for (const x of a) x.remove(); el.prepend(...b); }
  // THE CHAMPION's STATUS (the owner, Nov 30): what THIS phone would announce, what it has seen, why one didn't play + CLEAR MY SEEN (this phone only)
  function champStatus() {
    let c = null; try { const sc = scene(), hb = sc && sc.harbor ? sc.harbor() : null; c = hb && hb.champ; } catch { c = null; }
    let seen = null; try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch { seen = null; }
    const d = v => (/^d\d{8}$/.test(v || '') ? `${+v.slice(5, 7)}/${+v.slice(7, 9)}` : 'not yet'), rec = c && c.rec, mine = rec && seen && seen.w === rec.week ? seen : {};
    const line = (who, what) => h('div.hr-line', h('b', who), h('span', what));
    return h('div.hr-status', { id: 'hr-champ' },
      line('CHAMPION', rec ? `${rec.n} · ${rec.week}` : 'no record on this phone yet'),
      line('SEEN', rec ? `day: ${d(mine.day)} · night: ${d(mine.night)}` : '—'),
      line('NOW', !c ? 'not loaded yet' : c.run ? `playing ${c.run.v} (${c.run.stage})` : c.why === 'not bare' ? 'ready — it plays on the bare city (close this panel)' : c.why === 'no answer yet' ? 'the server has not answered yet' : c.why === 'no champion' ? 'no champion in the server’s answer' : c.why || 'ready'),
      c && c.stop ? line('LAST STOP', c.stop) : null,
      btn('CLEAR MY SEEN', false, () => { try { localStorage.removeItem(SEEN_KEY); } catch { /* nothing stored */ } window.dispatchEvent(new Event('nd-champ-clear')); toast('Cleared on this phone'); render(); }, { cls: 'hr-wide', q: 'champion clear my seen announcement' }));
  }
  // (its status every second while the sheet is open — its buttons are kept under a finger: only the lines change)
  function paintChamp() { const el = T.sheet && T.sheet.querySelector('#hr-champ'); if (!el) return; const n = champStatus(), a = [...el.querySelectorAll('.hr-line')], b = [...n.querySelectorAll('.hr-line')]; if (a.map(x => x.textContent).join() === b.map(x => x.textContent).join()) return; for (const x of a) x.remove(); el.prepend(...b); }
  function section(sec, st, ui, force) {
    const own = Object.entries(OWN).filter(([, o]) => o.sec === sec.id);
    const evs = R.PANEL_EVENTS.filter(e => R.sectionOf(e.id) === sec.id);
    const n = evs.length + own.reduce((a, [, o]) => a + o.n(), 0);
    if (!n) return null;
    const onEvs = evs.filter(e => force.has(e.id));
    // (what's on, short: an event + its text / scheme / game, like the status line)
    const on = [...own.flatMap(([, o]) => o.on(st, ui)), ...onEvs.map(e => onLabel(e, st))].filter(Boolean);
    const body = [];
    // (WIN: PLAY ALL at the top of its section — this phone, at once; EVERYONE can't sequence)
    const pa = R.PLAY_ALL.find(x => x.sec === sec.id);
    if (pa) { const on = !!(T.play && T.play.kind === pa.kind);
      body.push(block('playall', 'PLAY ALL', `${pa.label} loop every ${pa.kind}`, [h('p.hr-note', R.shortHint(pa.hint)),
        grid(btn(on ? `■ STOP — ${pa.label}` : `▶ ${pa.label}`, on, () => (on ? stopPlay(true) : playAll(pa.kind)), { cls: 'hr-wide', title: 'this phone only · at once', q: `${pa.label} play all loop every`, disabled: T.mode === 'all' || null }))], { play: pa.kind })); }
    if (evs.some(e => e.night)) body.push(h('p.hr-note.hr-legend', '☾ = night only: by day it jumps to tonight'));
    const ownBlock = ([id, o]) => block(id, o.label, o.q, o.kids(st, ui));
    for (const ob of own.filter(([, o]) => !o.last)) body.push(ownBlock(ob));
    for (const head of [...new Set(evs.map(e => R.blockOf(e.id)))]) {
      const list = evs.filter(e => R.blockOf(e.id) === head);
      // the inputs of this block's events that are on (shared between events like the links' flags)
      const inputs = [...new Set(list.filter(e => force.has(e.id)).flatMap(e => e.inputs || []))];
      body.push(block(list[0].cat, head, '', [
        head === 'THE CHAMPION' ? champStatus() : null,
        inputs.length ? h('div.hr-opts', { dataset: { q: list.filter(e => force.has(e.id)).map(e => `${e.label} ${(e.inputs || []).join(' ')}`).join(' ') } }, ...inputs.map(k => input(k, st, force))) : null,
        grid(...list.map(e => { const b = btn(e.label, force.has(e.id), () => toggleForce(e.id), { night: e.night, title: e.hint, hint: R.shortHint(e.hint) || null, q: R.eventText(e.id) }); b.dataset.ev = e.id; return b; }))], { block: head }));
    }
    for (const ob of own.filter(([, o]) => o.last)) body.push(ownBlock(ob));
    const isOpen = T.openSecs.has(sec.id), id = `hr-s-${sec.id}`;
    return h('section.hr-sec.hr-s', { class: isOpen ? 'is-open' : null, dataset: { sec: sec.id, q: sec.label } },
      h('button.hr-cat', { type: 'button', 'aria-expanded': isOpen ? 'true' : 'false', 'aria-controls': id, onclick: e => { if (!T.query.trim()) flip(sec.id, e.currentTarget.parentNode); } },
        h('span.hr-cat-t', h('span.hr-h', sec.label), on.length ? h('small.hr-cat-on', on.join(' · ')) : null),
        on.length ? h('span.hr-cat-dot', { 'aria-label': `${on.length} on` }) : null,
        h('span.hr-cat-n', { 'aria-label': `${n} previews`, dataset: { n: String(n) } }, String(n)),
        h('span.hr-chev', { 'aria-hidden': 'true' })),
      h('div.hr-body', { id, hidden: !isOpen }, ...body));
  }
  // ---- 9d — THE NOW BAR (pinned at the top, always open): TIME first, the WEATHER's chips (the mode + CLEAR ALL follow in header())
  const timeLabel = (st, ui) => { const t = ui.t && R.TIMES.find(x => x.id === ui.t); return t ? t.label : st.when && !st.hol ? `${+st.when.slice(5, 7)}/${+st.when.slice(8, 10)} ${st.when.slice(11)}` : null; };
  function nowBar(st, ui) {
    const tb = id => { const t = R.TIMES.find(x => x.id === id); return btn(t.label, ui.t === id, () => edit((s, u) => { if (u.t === id) { delete s.when; delete u.t; delete u.custom; delete u.autoT; return; } u.t = id; delete u.autoT; delete u.custom; retime({ state: s, ui: u }); }), { cls: 'hr-chip', q: `${t.label} ${t.id} time` }); };
    const real = !st.when && !st.hol;
    const todayB = btn('TODAY', real, () => edit((s, u) => { delete s.when; delete s.speed; delete s.hol; delete u.t; delete u.autoT; delete u.custom; }), { cls: 'hr-chip hr-today', title: 'the real clock', q: 'today now real time back' });
    const dt = h('input.input.hr-dt', { type: 'datetime-local', value: st.when || '', 'aria-label': 'Date and time',
      onchange: e => edit((s, u) => { const v = String(e.target.value || '').slice(0, 16); u.t = null; delete u.autoT; delete s.hol; if (v) { u.custom = v; s.when = v; } else { delete u.custom; delete s.when; } retime({ state: s, ui: u }); }) });
    const hols = R.nearHolidays(T.today()).map(hd => btn(hd.label, st.hol === hd.id, () => edit((s, u) => { if (s.hol === hd.id) delete s.hol; else { s.hol = hd.id; delete u.custom; } retime({ state: s, ui: u }); }), { cls: 'hr-chip hr-holc', q: `${hd.label} holiday` }));
    const wx = R.NOW_WEATHER.map(([id, l]) => btn(l, st.wx === id, () => edit(s => { if (s.wx === id) { delete s.wx; delete s.wxk; } else s.wx = id; }), { cls: 'hr-chip', q: `${l} ${id} weather` }));
    const more = h('details.hr-more', { open: T.moreOpen || null, ontoggle: e => { T.moreOpen = e.currentTarget.open; } },
      h('summary.hr-more-s', 'MORE TIME', h('small', 'sunrise · sunset · the power-up · speed')),
      opts(...R.TIMES.filter(t => !R.NOW_TIMES.includes(t.id)).map(t => tb(t.id))),
      h('div.hr-gl', 'CLOCK SPEED'), opts(...R.SPEEDS.map(v => btn(`${v}×`, (st.speed || 1) === v, () => edit(s => { if (v === 1) delete s.speed; else s.speed = v; }), { q: `${v}x ${v}× clock speed fast` }))));
    const tl = real ? 'THE REAL CLOCK' : st.hol ? `${(R.HOLIDAYS.find(x => x.id === st.hol) || {}).label || ''} · ${st.when ? st.when.slice(11) : ''}` : timeLabel(st, ui) || '';
    return h('div.hr-now', { dataset: { cat: 'time' } },
      h('div.hr-now-h', h('b', 'TIME'), h('span', tl), st.speed > 1 ? h('small', `${st.speed}×`) : null),
      h('div.hr-now-dt', dt),
      h('div.hr-chips', todayB, ...R.NOW_TIMES.map(tb)),
      hols.length ? h('div.hr-chips.hr-hols', ...hols) : null,
      more,
      h('div.hr-now-h', h('b', 'WEATHER'), h('span', st.wx ? R.WEATHER.find(w => w.id === st.wx).label : 'THE REAL WEATHER')),
      h('div.hr-chips', ...wx));
  }
  function header(st, ui) {
    const qx = h('button.hr-qx', { type: 'button', 'aria-label': 'Clear the search', hidden: !T.query, onclick: () => { T.query = ''; qi.value = ''; qx.hidden = true; filter(); qi.focus(); } }, h('span', '×'));
    const qi = h('input.input.hr-q', { type: 'text', value: T.query, placeholder: 'Search…', 'aria-label': 'Search the previews', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'search',
      oninput: e => { T.query = e.target.value; qx.hidden = !T.query; filter(); const b = T.sheet && T.sheet.firstChild; if (b) b.scrollTop = 0; },
      onkeydown: e => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { T.query = ''; e.target.value = ''; qx.hidden = true; filter(); } } });
    return [h('div.hr-top',
      h('div.hr-head',
        h('div.hr-title', h('h2.sheet-title', 'ADMIN'), h('div.hr-who', h('span.hr-who-dot'), T.mode === 'me' ? 'JUST ME — ONLY THIS PHONE' : 'EVERYONE — EVERY PHONE ON CITY 2')),
        h('button.icon-btn.hr-close', { type: 'button', 'aria-label': 'Close the admin panel', onclick: () => close() }, '×')),
      // (the search at the top, then the pinned NOW bar — TIME first)
      h('div.hr-find',
        h('div.hr-search', h('span.hr-mag', { 'aria-hidden': 'true' }), qi, qx),
        h('div.hr-delay', { role: 'radiogroup', 'aria-label': 'Start after closing the panel' },
          h('span.hr-delay-l', { 'aria-hidden': 'true' }, 'START'),
          ...R.DELAYS.map(v => h('button.hr-dl', { type: 'button', role: 'radio', 'aria-checked': T.delay === v ? 'true' : 'false', class: T.delay === v ? 'is-on' : null, 'aria-label': v ? `${v} seconds after closing` : 'As soon as it closes',
            onclick: () => { T.delay = v; T.ls.set(T.DELAY_KEY, v); render(); } }, v ? `${v} S` : 'NOW'))))),
      // (9d: the NOW bar under the sticky title + search — open always, first in the scroll: a sticky one would fill the phone)
      h('div.hr-pin', nowBar(st, ui),
      h('div.hr-mode', { role: 'radiogroup', 'aria-label': 'Who sees it' },
        ...[['me', 'JUST ME'], ['all', 'EVERYONE ON CITY 2']].map(([v, l]) => h('button.hr-b.hr-modeb', { type: 'button', role: 'radio', 'aria-checked': T.mode === v ? 'true' : 'false', class: T.mode === v ? 'is-on' : null, dataset: { m: v },
          onclick: () => { if (T.mode === v) return; T.mode = v; T.ss.set(T.MODE_KEY, v); if (v === 'all' && !T.draftDirty()) T.draft = { state: T.clone(T.liveBase()), ui: {} }; if (v === 'me') T.ensurePend(); render(); } }, l))),
      h('div.hr-stat',
        statusEl = h('div.hr-status', { 'aria-live': 'polite' }),
        h('button.btn.btn-ghost.hr-clear', { type: 'button', disabled: T.sendBusy || null, class: T.clearAgainT > Date.now() ? 'is-again' : null, 'aria-label': T.mode === 'me' ? (T.clearAgainT > Date.now() ? 'Everyone’s state is still on — tap again to clear it for everyone too' : 'Clear all — back to the real city') : 'Clear all for everyone', onclick: clearAll },
          h('span', T.clearAgainT > Date.now() ? 'TAP AGAIN' : 'CLEAR ALL'), h('small', T.mode === 'me' ? (T.clearAgainT > Date.now() ? 'EVERYONE TOO' : 'REAL CITY') : 'EVERYONE'))))];
  }
  function recentRow() {
    if (!T.recent.length) return null;
    return h('div.hr-recent',
      h('div.hr-gl', T.mode === 'me' ? 'RECENT — ONE TAP FIRES IT AGAIN' : 'RECENT — ONE TAP ADDS IT TO THE DRAFT'),
      h('div.hr-rcs', ...T.recent.map(e => h('button.hr-b.hr-rc', { type: 'button', dataset: { rk: `${e.k}:${e.id}` }, 'aria-label': `Fire ${T.recentLabel(e)} again`, onclick: () => fireRecent(e) },
        h('small', T.recentKind(e)), h('span', T.recentLabel(e))))));
  }
  function render() {
    if (!T.sheet) return;
    const box = T.sheet.firstChild, top = box.scrollTop, c = T.cur(), st = c.state, ui = c.ui, force = new Set(st.force || []);
    const focused = document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('hr-q');
    musicEl = null; soundsEl = null;
    const kids = [...header(st, ui), recentRow()];
    for (const sec of R.SECTIONS) kids.push(section(sec, st, ui, force));
    kids.push(h('p.hr-empty', { 'aria-live': 'polite' }));
    if (T.mode === 'all') {
      kids.push(h('div.hr-send',
        // (7a §0: one row of durations + the button that names the one picked — the bar stays short under the categories)
        h('div.hr-mins', { role: 'radiogroup', 'aria-label': 'For how long, minutes' }, h('span.hr-mins-l', { 'aria-hidden': 'true' }, 'MIN'), ...R.DURATIONS.map(m => h('button.hr-dl', { type: 'button', role: 'radio', 'aria-checked': T.mins === m ? 'true' : 'false', class: T.mins === m ? 'is-on' : null, 'aria-label': `${m} minutes`, onclick: () => { T.mins = m; render(); } }, String(m)))),
        h('button.btn.btn-primary.hr-go', { type: 'button', disabled: T.sendBusy || null, onclick: send }, T.sendBusy ? h('span', 'SENDING…') : [h('span', 'SEND'), h('small', 'TO EVERYONE')])));
    }
    box.replaceChildren(...kids.filter(Boolean));
    box.dataset.mode = T.mode;
    paintStatus(); paintMusic(); paintSounds(); filter();
    box.scrollTop = top;
    if (focused) { const q = box.querySelector('.hr-q'); if (q) { q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch { /* fine */ } } }
  }
  // ---- SEARCH: every row with its text in data-q; a block or a section whose own name matches shows whole
  function filter() {
    const box = T.sheet && T.sheet.firstChild;
    if (!box) return;
    const on = !!R.normQ(T.query);
    box.classList.toggle('is-search', on);
    for (const el of box.querySelectorAll('.hr-nohit')) el.classList.remove('hr-nohit');
    let total = 0;
    for (const sec of box.querySelectorAll('.hr-s')) {
      const nEl = sec.querySelector('.hr-cat-n');
      if (!on) { nEl.textContent = nEl.dataset.n; continue; }
      const sm = R.matchQuery(T.query, sec.dataset.q);
      let n = 0;
      for (const blk of sec.querySelectorAll('.hr-k')) {
        const bm = sm || R.matchQuery(T.query, blk.dataset.q);
        let bn = 0;
        for (const it of blk.querySelectorAll('[data-q]')) {
          if (bm || R.matchQuery(T.query, it.dataset.q)) { if (it.matches('.hr-b, .hr-snd')) bn++; } else it.classList.add('hr-nohit');
        }
        // (labels + notes between the rows: only with their block)
        if (!bm) for (const ch of blk.querySelector('.hr-kb').children) if (ch.dataset.q == null && !ch.querySelector('[data-q]:not(.hr-nohit)')) ch.classList.add('hr-nohit');
        if (!bm && !bn) blk.classList.add('hr-nohit');
        n += bn;
      }
      if (!n && !sm) sec.classList.add('hr-nohit');
      nEl.textContent = String(n);
      total += n;
    }
    const empty = box.querySelector('.hr-empty');
    if (empty) empty.textContent = on && !total ? `NOTHING MATCHES “${T.query.trim().toUpperCase()}”` : '';
  }
  function input(k, st, force) {
    const def = R.INPUTS[k], users = R.EVENTS.filter(e => force.has(e.id) && (e.inputs || []).includes(k)).map(e => e.label).join(' · ');
    const lab = h('div.hr-gl', `${def.label} — ${users}`);
    if (def.kind === 'text') {
      const max = R.textMax([...force].filter(id => (R.eventDef(id).inputs || []).includes('text')));
      const el = h('input.input.hr-text', { type: 'text', value: st.text || '', maxlength: String(max), placeholder: `up to ${max} letters`, autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', 'aria-label': def.label,
        oninput: e => { const v = e.target.value; for (const o of T.sheet ? T.sheet.querySelectorAll('.hr-text') : []) if (o !== e.target) o.value = v; for (const o of T.sheet ? T.sheet.querySelectorAll('.hr-fit') : []) paintFit(o, v, T.cur().state.tower); clearTimeout(T.typeT); T.typeT = setTimeout(() => edit(s => { if (v.trim()) s.text = v; else delete s.text; }, { soft: true }), 150); },
        onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } });
      // (7a §0: THE WORD TOWERS — what the message does on them, live while she types)
      const fit = force.has('spell') ? h('div.hr-fit', { 'aria-live': 'polite' }) : null;
      if (fit) { towerFaces = null; paintFit(fit, st.text || '', st.tower); }
      return h('div.hr-opt', lab, el, fit);
    }
    if (def.kind === 'bool') return h('div.hr-opt', lab, opts(btn(st[k] ? 'ON' : 'OFF', !!st[k], () => edit(s => { if (s[k]) delete s[k]; else s[k] = true; }))));
    if (def.kind === 'select') return h('div.hr-opt', lab, swatchesOr(def, k, st));
    // multi / colours: up to def.max picked, in the order picked
    const picked = String(st[k] || '').split(',').filter(Boolean);
    return h('div.hr-opt', lab, h(def.kind === 'colours' ? 'div.hr-swg' : 'div.hr-grid.hr-g3', ...def.options.map(o => btn(def.kind === 'colours' ? '' : o.replace('mark:', '★ ').toUpperCase(), picked.includes(o), () => edit(s => {
      const p = String(s[k] || '').split(',').filter(Boolean), i = p.indexOf(o);
      if (i >= 0) p.splice(i, 1); else if (p.length < def.max) p.push(o);
      if (p.length) s[k] = p.join(','); else delete s[k];
    }), { cls: def.kind === 'colours' ? 'hr-sw' : '' })).map((b, i) => { if (def.kind === 'colours') { b.style.setProperty('--sw', `#${def.options[i]}`); b.setAttribute('aria-label', `#${def.options[i]}`); } return b; })));
  }
  // ---- THE WORD TOWERS' readout (7a §0): each tower's room on this screen and what the typed message does on them
  let towerFaces = null;
  function liveFaces() {
    if (towerFaces) return towerFaces;
    let f = null;
    try { const sc = scene(), hb = sc && sc.harbor ? sc.harbor() : null; f = hb && hb.windows && hb.windows.faces; } catch { f = null; }
    const ok = f && Object.keys(WORD_FACES).every(id => f[id] && f[id].cols);
    towerFaces = ok ? Object.fromEntries(Object.keys(WORD_FACES).map(id => [id, { cols: f[id].cols, rows: f[id].rows, word: f[id].word }])) : WORD_FACES;
    return towerFaces;
  }
  const TW = { wordA: 'A', wordB: 'B', wordV: 'V' };
  const CHARS = `A–Z 0–9 ! ? - . ' ${Object.entries(FONT_ALIASES).map(([c, a]) => `${c} (${a})`).join(' ')}`;
  function paintFit(el, text, tower) {
    const faces = liveFaces(), cap = towerCapacity(faces), fit = fitText(text, faces, tower || '');
    const room = Object.entries(cap).map(([id, c]) => `${TW[id]} ${c.letters}${c.word === 'v' ? ' DOWN' : c.lines > 1 ? ` × ${c.lines} LINES` : ''}`).join(' · ');
    const rows = fit ? fit.plan.map(p => h('div.hr-fit-row', { class: p.scroll ? 'is-scroll' : null }, h('b', TW[p.tower]), h('span', p.text),
      h('small', p.scroll ? `${p.letters} of ${p.cap} — SCROLLS` : `${p.letters} of ${p.cap}`))) : [h('div.hr-fit-row', h('span', 'TYPE A MESSAGE — ONE WORD PER TOWER'))];
    el.replaceChildren(...[...rows,
      h('small.hr-fit-n', `ROOM (LETTERS): ${room}`),
      fit && fit.bad.length ? h('small.hr-fit-n.hr-warn', `NOT IN THE WINDOW FONT (SKIPPED): ${fit.bad.join(' ')}`) : null,
      h('small.hr-fit-n', `WORKS: ${CHARS}`)].filter(Boolean));
  }
  // a select: one choice (a colour shows as its swatch)
  function swatchesOr(def, k, st) {
    return h(def.options.some(o => /^[0-9a-f]{6}$/.test(o)) ? 'div.hr-swg' : 'div.hr-grid.hr-g3', ...def.options.map(o => {
      const b = btn(def.labels && def.labels[o] != null ? def.labels[o] : o === '' ? 'DEFAULT' : /^[0-9a-f]{6}$/.test(o) ? '' : o.toUpperCase(), (st[k] || def.default || '') === o, () => edit(s => { if (o === '') delete s[k]; else s[k] = o; }), { cls: /^[0-9a-f]{6}$/.test(o) ? 'hr-sw' : '' });
      if (/^[0-9a-f]{6}$/.test(o)) { b.style.setProperty('--sw', `#${o}`); b.setAttribute('aria-label', `#${o}`); }
      return b;
    }));
  }
  return {
    get clearAll() { return clearAll; },
    get close() { return close; },
    get commit() { return commit; },
    get hrRelease() { return hrRelease; }, set hrRelease(v) { hrRelease = v; },
    get musicT() { return musicT; },
    get open() { return open; },
    get paintStatus() { return paintStatus; },
    get playAll() { return playAll; },
    get playStep() { return playStep; },
    get render() { return render; },
    get stopPlay() { return stopPlay; },
  };
}
