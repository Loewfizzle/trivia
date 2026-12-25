// Gear button (fixed, every screen) + settings sheet: music / SFX volume, mute,
// haptics, and — while in a room — the hush word and LEAVE ROOM.
import { h } from './dom.js';
import { onCloseAll } from './layers.js';
import { toast } from './toast.js';
import { settings, updateSettings, onSettings } from '../audio/settings.js';
import { sfx } from '../audio/sfx.js';
import { state, isHost, setState } from '../store.js';
import { dbRef, update } from '../firebase.js';
import { leaveRoom } from '../room.js';
import { colorHex, GAMES } from '../config.js';
import { openHelp } from './help-open.js';
import { segmented, row, tubeButton } from './components.js';
import { openSheet } from './sheet.js';
import { loadProfile } from '../identity.js';
import { MOOD_CHOICES, MOOD_LABEL, moodNow } from '../audio/mood.js';
import { musicNeedsRescue } from '../audio/music.js';
import { metaOf, loadGame } from '../games/registry.js';
import { lookLockOf } from '../games/cartridge.js';
import { lazyImport } from './lazy-import.js';
import { wireSoundButton } from '../audio/sound-state.js';
const HTML = Symbol.for('ns.html');   // (THE LOCKDOWN PASS — A1 / B17: markup only through this code-only key — js/ui/dom.js#HTML)

const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';


let gear;
let musicBtn;
let sheet = null;

function slider(label, key) {
  const out = h('span.set-val');
  const input = h('input.range', {
    type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(settings[key] * 100)), 'aria-label': label,
    oninput: e => { updateSettings({ [key]: Number(e.target.value) / 100 }); paint(); },
    onchange: () => { if (key === 'sfx') sfx('shimmer'); },
  });
  const paint = () => {
    out.textContent = String(Math.round(settings[key] * 100)).padStart(2, '0');
    input.style.setProperty('--p', `${settings[key] * 100}%`);
  };
  paint();
  return h('label.set-row', h('span.label', label), out, input);
}

// MODELS — SPEAKER DELAY: a TV, a soundbar or a Bluetooth speaker adds its own delay the browser can't see; two devices on the same
// station (the same song on the server clock) then sound a beat apart. This device's songs play that much earlier (audio/synced-songs.js).
function speakerRow() {
  const seg = segmented([0, 50, 100, 200, 300].map(v => ({ value: String(v), label: v ? String(v) : 'OFF' })), String(settings.speakerDelay || 0), v => updateSettings({ speakerDelay: Number(v) || 0 }));
  return h('div.set-row.set-mood', h('span.label', 'SPEAKER DELAY (MS)'), seg, h('span.set-hint', 'ON A TV OR SOUNDBAR? IF ITS MUSIC LAGS A PHONE’S, RAISE THIS'));
}
// MUSIC MOOD (both cities): AUTO follows the time of day; a chosen mood plays from that mood's deck in the city that's showing.
// In a lobby the room's song follows the HOST's choice.
function moodRow() {
  const seg = segmented(MOOD_CHOICES.map(v => ({ value: v, label: MOOD_LABEL[v] })), settings.musicMood || 'auto', v => { updateSettings({ musicMood: v }); hint.textContent = hintText(); });
  seg.classList.add('set-mood-seg');
  const hintText = () => (state.code && !isHost() ? 'IN A ROOM THE HOST’S MOOD PLAYS FOR EVERYONE' : (settings.musicMood || 'auto') === 'auto' ? `AUTO FOLLOWS THE TIME OF DAY · NOW ${MOOD_LABEL[moodNow()]}` : 'AUTO GOES BACK TO THE TIME OF DAY');
  const hint = h('span.set-hint', hintText());
  return h('div.set-row.set-mood', h('span.label', 'MUSIC MOOD'), seg, hint);
}

// (SHELL 2.0 A — THE ROW's toggle: the pink neon switch)
function toggle(label, key, invert = false, icon = null) {
  return row({ icon, label, toggle: next => updateSettings({ [key]: invert ? !next : next }), on: invert ? !settings[key] : !!settings[key] });
}

// Host-only chat moderation: "Filter language" (masks profanity on every phone) and "Clear chat" (a second tap confirms — the button itself).
function chatHostRows() {
  if (!state.code || !isHost()) return [];
  const filterOn = () => !!(state.meta && state.meta.settings && state.meta.settings.chat && state.meta.settings.chat.filter);
  const sw = row({ icon: 'chat', label: 'Filter language', on: filterOn(), toggle: next => {
    update(dbRef(`rooms/${state.code}/meta/settings`), { chat: { filter: next } }).catch(e => toast(String(e.message || e), 'err'));
  } });
  const clear = tubeButton('CLEAR CHAT', { kind: 'danger', block: true, confirm: 'TAP AGAIN TO CLEAR THE CHAT', onClick: () => {
    clear.firstChild.textContent = 'CLEARING…';
    lazyImport(import('../chat/chat.js'), '../chat/chat.js', import.meta.url).then(m => m.clearChat()).then(() => { clear.firstChild.textContent = 'CHAT CLEARED'; });
  } });
  return [h('div.sh-sub', 'CHAT · HOST'), sw, clear];
}

// SETTINGS (SHELL 2.0 A — THE SHEET + THE ROWS): sound first, then this phone, the playable games' own controls, the host's chat, the hush
// word, CREDITS last. The menu's rows (LEAVE ROOM, QUIT, END GAME, HOW TO PLAY) live in the ☰ menu only.
/** THE GAME LOOK (games/kit/look.js — lazy: the row fills in once the tiny module is in; AUTO until then) */
function gameLookRow() {
  // (OC1 — THE LOOKS: a game with ONE look plays in it whatever this says — while it's on screen the row says LOCKED + why, never hidden)
  const g = state.game, on = !!(g && state.meta && state.meta.status === 'playing' && state.quit !== g.matchId);
  const lock = on ? lookLockOf(metaOf(g.id)) : null;
  if (lock) {
    const name = (GAMES.find(x => x.id === g.id) || {}).name || 'THIS GAME';
    return h('div.set-row.set-seg.set-look.is-locked',
      h('span.label', 'GAME LOOK'),
      h('span.set-val.set-look-lock', `${lock.toUpperCase()} · LOCKED`),
      h('span.set-hint.set-look-note', `${name} plays at ${lock}`));
  }
  const el = h('div.set-row.set-seg.set-look', h('span.label', 'GAME LOOK'));
  lazyImport(import('../games/kit/look.js'), '../games/kit/look.js', import.meta.url).then(LK => {
    el.append(segmented(LK.LOOKS.map(v => ({ value: v, label: LK.LOOK_LABEL[v] })), LK.currentLook(), v => LK.saveLook(v)));
  }).catch(() => {});
  return el;
}
function open() {
  if (sheet) return;
  const playable = id => GAMES.some(g => g.id === id && g.playable);
  const lookRow = gameLookRow();
  sheet = openSheet({ title: 'SETTINGS', cls: 'settings', label: 'Settings', onClose: () => { sheet = null; }, body: [
    h('div.sh-sub', 'SOUND'),
    toggle('Music', 'musicOff', true, 'music'),
    slider('MUSIC VOLUME', 'music'),
    h('div.set-row.set-seg', h('span.label', 'MENU MUSIC'), segmented([{ value: 'mood', label: 'BY TIME' }, { value: 'classic', label: 'CLASSIC' }], settings.menuMusic || 'mood', v => updateSettings({ menuMusic: v }))),
    moodRow(),
    speakerRow(),
    toggle('Sound effects', 'sfxOff', true, 'sound'),
    slider('EFFECTS VOLUME', 'sfx'),
    toggle('Mute everything', 'muted', false, 'sound'),
    h('div.sh-sub', 'THIS PHONE'),
    toggle('Haptics', 'haptics'),
    toggle('Reduced effects', 'reducedFx'),
    toggle('Colour-blind colours', 'colorBlind'),   // (SHELL 2.0 B1 — right in BLUE, close in ORANGE in every game: ui/colorblind.js)
    // (SHELL 2.0 B2 — THE GAME LOOK: AUTO = the real sun · DAY · NIGHT, this phone only, no lock — a change mid-game re-themes at once)
    lookRow,
    // (FRIENDS B — B5: while a ONE-look game locks the row (NIGHT · LOCKED), the city's "Always night" switch is not shown under it — a locked
    //  row with a live toggle beside it read as two controls for one thing; back in the city it's there again)
    ...(lookRow.classList.contains('is-locked') ? [] : [toggle('Always night', 'alwaysNight')]),
    ...(playable('prism') ? [
      h('div.sh-sub', 'PRISM DROP'),
      h('div.set-row.set-seg', h('span.label', 'CONTROLS'), segmented([{ value: 'gesture', label: 'GESTURES' }, { value: 'buttons', label: 'BUTTONS' }], settings.prismScheme || 'gesture', v => updateSettings({ prismScheme: v }))),
      slider('SWIPE SENSITIVITY', 'prismSens'),
      slider('BUTTON SIZE', 'prismBtn'),
      h('div.set-row.set-seg', h('span.label', 'SLAM BUTTON'), segmented([{ value: 'left', label: 'LEFT' }, { value: 'right', label: 'RIGHT' }], settings.prismSlam || 'right', v => updateSettings({ prismSlam: v }))),
      toggle('Swipe-down slam', 'prismFlick'),
      // (SKINS 1 — THE SKINS: a DAY row + a NIGHT row, each ROTATE or one owned skin, as small live tiles; a look with one owned skin has no row)
      skinsRows()] : []),
    // (HE3 — HOLD'EM's card faces: the FOUR-COLOUR deck (spades black · hearts red · diamonds blue · clubs green) or the CLASSIC two —
    //  this phone only; shown while its match is on screen until it's playable)
    ...(playable('holdem') || (state.game && state.game.id === 'holdem') ? [
      h('div.sh-sub', 'HOLD’EM'),
      tableRow(),
      h('div.set-row.set-seg', h('span.label', 'CARD COLOURS'), segmented([{ value: 'four', label: 'FOUR' }, { value: 'two', label: 'CLASSIC' }], settings.heDeck || 'four', v => updateSettings({ heDeck: v })))] : []),
    ...(playable('slip') ? [h('div.sh-sub', 'SLIPSTREAM'), row({ label: 'Your ride', onClick: () => { close(); const me = state.players && state.players[state.uid]; lazyImport(import('../games/slip/ride.js'), '../games/slip/ride.js', import.meta.url).then(m => m.openRidePicker({ color: colorHex(me ? me.color : 'cyan') })); } })] : []),
    ...(playable('pulse') ? [h('div.sh-sub', 'PULSE'), toggle('Hit sounds', 'pulseHits'), row({ label: 'Recalibrate audio sync', onClick: () => { close(); lazyImport(import('../games/pulse/calibrate.js'), '../games/pulse/calibrate.js', import.meta.url).then(m => m.openCalibration({ reason: 'PULSE · RECALIBRATE (DO THIS AFTER SWITCHING HEADPHONES)' })); } })] : []),
    ...chatHostRows(),
    state.code ? h('div.set-room', h('span.label', 'HUSH WORD'), h('strong', state.code)) : null,
    h('div.sh-sub', 'ABOUT'),
    row({ icon: 'credits', label: 'Credits', onClick: () => { lazyImport(import('./credits.js'), './credits.js', import.meta.url).then(m => m.openCredits()).catch(() => {}); } }),
  ] });
}

// (HE6 — THE TABLE: HOLD'EM's skin picker — three live mini tables (games/holdem/picker.js, loaded lazily: the boot graph never names a game);
//  a tap changes the table live, this phone only)
function tableRow() {
  const body = h('div.set-pick');
  lazyImport(import('../games/holdem/picker.js'), '../games/holdem/picker.js', import.meta.url)
    .then(m => body.replaceChildren(m.tablePicker(settings.heSkin, id => updateSettings({ heSkin: id })))).catch(() => {});
  return h('div.set-row.set-table', h('span.label', 'TABLE'), body);
}

// (SKINS 1 — PRISM DROP's SKINS: live tiles drawn with each skin's own blocks (games/prism/picker.js, loaded lazily: the boot graph never names a
//  game); a tap changes the board live, this phone only — settings.prismSkinDay / prismSkinNight)
function skinsRows() {
  const box = h('div.set-skins');
  // (PFIX-3 — K4: the picker + every skin's code (25 modules) load once the sheet is UP and the page is idle — never in the tap that opens
  //  Settings; its tiles then paint one a frame — games/prism/picker.js#queuePaint)
  const load = () => lazyImport(import('../games/prism/picker.js'), '../games/prism/picker.js', import.meta.url)
    .then(m => box.replaceChildren(...m.skinRows(settings, (look, id) => updateSettings(look === 'day' ? { prismSkinDay: id } : { prismSkinNight: id }))
      .map(r => h('div.set-row.set-table.set-skin', { 'data-look': r.look }, h('span.label', r.label), h('div.set-pick', r.el))))).catch(() => {});
  if (typeof requestIdleCallback === 'function') requestIdleCallback(load, { timeout: 900 }); else setTimeout(load, 320);
  return box;
}

function close() { if (sheet) sheet.close(); }

export function installSettingsPanel() {
  gear = h('button.gear', { type: 'button', 'aria-label': 'Settings', onclick: open, [HTML]: GEAR });
  document.body.append(gear);
  // one-tap music on/off: next to the gear on the title, setup and lobby; under the chat button in a game (components.css)
  // CITY G — THE THREE-WAY CORNER BUTTON (audio/sound-state.js — the ONE builder): on → MUSIC OFF · EFFECTS ON → ALL SOUND OFF → SOUND ON, a short
  // toast each tap (the owner's call, Nov 16–17 — POLISH 5's no-toast rule ends here); the music meant on but gone quiet (iOS after leaving
  // Safari, a call, the lock screen): the tap brings it back (audio/music.js#musicNeedsRescue, inside the tap) instead of switching it off
  musicBtn = h('button.music-btn', { type: 'button' });
  const tap = wireSoundButton(musicBtn, { toast, rescue: musicNeedsRescue, say });
  musicBtn.addEventListener('click', tap);
  document.body.append(musicBtn);
  installGameMenu();
  const paint = () => { gear.classList.toggle('is-muted', settings.muted); };
  onSettings(paint);
  paint();
}

export function closeSettings() { close(); }

// POLISH 5 — the music button's words for screen readers only (visually hidden)
let sr = null;
function say(text) {
  if (!sr) { sr = h('div.mh-sr', { role: 'status', 'aria-live': 'polite' }); document.body.append(sr); }
  sr.textContent = '';
  requestAnimationFrame(() => { if (sr) sr.textContent = text; });
}

// ---- the in-game menu
// In a game the corner holds two buttons: ☰ (this menu) and the music on/off. The menu drops down a glass panel with
// CHAT (unread count; locked during play in some games), HOW TO PLAY, SETTINGS and THIS GAME (QUIT TO LOBBY, and for
// the host END GAME FOR EVERYONE). Outside games the title, lobby and THE BOARD keep the gear + music pair.
let menuBtn = null, menuPanel = null, chatMod = null, chatUi = null, cueEl = null, cueKind = null;
// 9d — EXTRA ROWS at the menu's BOTTOM + a CUE on ☰ (the owner: "move the TEST pill into the menu … at the bottom, call it ADMIN —
// that way it's not taking up anything on my screen"): the Harbor's preview panel registers its ADMIN row here (admins only), and
// while a preview is on, a small coloured dot on ☰ says so (JUST ME green, EVERYONE pink) — never a forced city mistaken for the real one
const menuExtras = new Map();
const EXTRA_ORDER = id => ({ stats: 1, lab: 2, adminpage: 3, admin: 4 }[id] || 0);   // (CITY G: FIXES R3's LEAVE MODE row gone)   // (CITY C: + STATS, the owner's)
/** a row for the menu's bottom: render({ close }) → an element (or null), or null to remove it */
export function setMenuExtra(id, render) { if (render) menuExtras.set(id, render); else menuExtras.delete(id); }
/** the cue on ☰: 'me' | 'all' | null */
export function setMenuCue(kind) { cueKind = kind || null; if (cueEl) { cueEl.hidden = !cueKind; cueEl.dataset.k = cueKind || ''; } if (menuBtn) menuBtn.setAttribute('aria-label', cueKind ? `Menu — a preview is on (${cueKind === 'me' ? 'just me' : 'everyone'})` : 'Menu'); }
function installGameMenu() {
  const dot = h('i.mb-dot', { hidden: true });
  cueEl = h('i.mb-cue', { hidden: !cueKind, dataset: { k: cueKind || '' }, 'aria-hidden': 'true' });
  menuBtn = h('button.menu-btn', { type: 'button', 'aria-label': 'Menu', 'aria-expanded': 'false', onclick: () => (menuPanel ? closeMenu() : openMenu()) },
    h('span.mb-bars', h('i'), h('i'), h('i')), dot, cueEl);
  document.body.append(menuBtn);
  lazyImport(import('../chat/chat.js'), '../chat/chat.js', import.meta.url).then(m => {
    chatMod = m;
    const paintDot = () => { dot.hidden = !m.chat.unread || m.locked(); };   // (THE CHAT LOCK: no unread dot for a chat you can't open)
    m.onChat(paintDot);
    paintDot();
  }).catch(() => {});
  lazyImport(import('../chat/ui.js'), '../chat/ui.js', import.meta.url).then(m => { chatUi = m; }).catch(() => {});
}

// THE ☰ MENU (SHELL 2.0 A — docs/harbor/refs/shell/shell-look.png): THE SHEET with big glass rows — Your card (your name on the right) ·
// How to play · Settings · Sound effects (a toggle) · The Lab (admins: "N need you") · Admin (admins — the server said so) · Leave room (in a
// room: the red-edged danger row, a second tap confirms). In a game: CHAT (HIDDEN while the game locks chat — never greyed) + the game's rows
// (QUIT TO THE ROOM, the host's END GAME).
function myName() {
  const p = state.code && state.players && state.players[state.uid];
  if (p && p.name) return String(p.name).toUpperCase();
  const lp = loadProfile();
  return lp && lp.name ? String(lp.name).toUpperCase() : '';
}
function openMenu() {
  menuReturn = false;
  if (menuPanel) return;
  const inRoom = !!state.code;
  const playing = inRoom && state.meta && state.meta.status === 'playing' && state.game && state.quit !== state.game.matchId;
  const rows = [];
  // (CITY H1 — LEAVE AT THE VERY TOP (the owner): in a room — a game or not — LEAVE opens THE LEAVE SHEET (ui/leave-sheet.js: LEAVE <WORD>? ·
  //  LEAVE · STAY — no more "TAP AGAIN TO LEAVE"); a SOLO room keeps ONE way out: QUIT — BACK TO THE CITY (the same sheet), no room rows)
  const solo = inRoom && !!(globalThis.__nsPlayNow && globalThis.__nsPlayNow.isSolo());
  //  (a game whose place is kept says so on the page — BORDERLINE's STUDY: nothing is lost, so nothing asks)
  const askLeave = () => { closeMenu(); if (solo && document.body.hasAttribute('data-leave-free')) { globalThis.__nsPlayNow.leave(); return; } lazyImport(import('./leave-sheet.js'), './leave-sheet.js', import.meta.url).then(m => m.openLeave({ solo, inGame: playing, onLeave: () => (solo ? globalThis.__nsPlayNow.leave() : leaveRoom()) })).catch(() => {}); };
  if (inRoom) rows.push(row({ icon: solo ? 'quit' : 'leave', ic: solo ? '#ffc23d' : null, label: solo ? 'Quit — back to the city' : 'Leave', danger: !solo, cls: solo ? 'gm-solo-quit' : 'gm-leave', onClick: askLeave }));
  // (THE CHAT LOCK — SHELL 2.0 A: a game that locks chat HIDES the row for the match; DOUBLE AGENT's same-room mode has its own chat)
  if (playing && !document.body.classList.contains('da-inline-chat') && chatMod && chatUi && !chatMod.locked()) {
    const n = chatMod.chat.unread;
    rows.push(row({ icon: 'chat', label: 'Chat', value: n ? `${Math.min(99, n)} new` : null, cls: 'gm-chat', onClick: () => { closeMenu(); chatUi.openChat(); } }));
  }
  // (SHELL 2.0 B1 — ‹ BACK ON EVERY NESTED SHEET, the owner 9:15 am: SHELL 2.0 A closed the menu before opening these, so they came up
  //  top-level with only an ×. HOW TO PLAY + SETTINGS now open ON the menu (‹ = back to it, × = everything); YOUR CARD is a full screen —
  //  the menu steps aside and the card's own ‹ BACK brings it back (backToMenu))
  rows.push(row({ icon: 'card', label: 'Your card', value: myName(), cls: 'gm-card', onClick: () => { closeMenu(); menuReturn = true; if (inRoom) lazyImport(import('../screens/profile.js'), '../screens/profile.js', import.meta.url).then(m => m.openCard()); else setState({ view: 'profile' }); } }));
  rows.push(row({ icon: 'help', ic: '#5fe3ff', label: 'How to play', cls: 'gm-help', onClick: () => { openHelp(playing ? state.game.id : undefined); } }));
  rows.push(row({ icon: 'settings', ic: '#b48cff', label: 'Settings', cls: 'gm-settings', onClick: () => { open(); } }));
  rows.push(row({ icon: 'sound', ic: '#4dff9a', label: 'Sound effects', cls: 'gm-sfx', on: !settings.sfxOff && !settings.muted, toggle: next => updateSettings(next ? { sfxOff: false, muted: false } : { sfxOff: true }) }));
  // (9d: the registered extras — THE LAB, ADMIN, the CITY PREVIEW (admins only, after the server said so) — outside a game)
  // (FR7 FIXES A: a FIXED order — the players' rows first, the admins' LAB · ADMIN · the CITY PREVIEW always last; they used to show in the
  //  order their /api answers came back, so the DAILIES row could land under the admin row)
  if (!playing) for (const [, render] of [...menuExtras.entries()].sort((a, b) => EXTRA_ORDER(a[0]) - EXTRA_ORDER(b[0]))) { let el = null; try { el = render({ close: closeMenu }); } catch { el = null; } if (el) rows.push(el); }
  if (playing && !solo) {
    rows.push(row({ icon: 'quit', ic: '#ffc23d', label: 'Quit to the room', sub: 'The others keep playing', cls: 'gm-quit', confirm: 'TAP AGAIN TO QUIT', onClick: () => { closeMenu(); setState({ quit: state.game.matchId }); toast('You left the game', 'info', { ms: 3200, sub: 'You’ll be dealt into the next one.' }); } }));
    if (isHost()) {
      // (FR7 FIXES A — decision 5: a game whose result is the SERVER's (HOLD'EM's dealer) ends THROUGH it — the confirm says what happens:
      //  places by chips, or NO RESULT under its hands; the podium follows. Every other game: the console's END GAME, as before)
      const meta = metaOf(state.game.id) || {};
      const line = typeof meta.endGameLine === 'function' ? meta.endGameLine(state.live && state.live.table) : null;
      const viaGame = () => loadGame(state.game.id).then(mod => mod.endGame({ code: state.code }))
        .catch(e => toast(e && e.code === 'ended' ? 'The game is already over' : 'Could not end it — try again', 'err'));
      rows.push(row({ icon: 'end', label: 'End game for everyone', sub: line || undefined, danger: true, cls: 'gm-end', confirm: line ? 'TAP AGAIN — END IT NOW' : 'TAP AGAIN TO END IT',
        onClick: () => { closeMenu(); if (line) viaGame(); else lazyImport(import('../host.js'), '../host.js', import.meta.url).then(m => m.backToLobby()); } }));
    }
  }
  // (THE CHAMPION LOOK PASS — a row tapped while the menu still slides: the browser sends no click for a control that moved under the finger —
  //  the row under the finger acts on its own press + lift: EVERY TAP ACTS)
  for (const r of rows) if (r && r.matches && r.matches('.sh-row')) r.dataset.press = '';
  menuPanel = openSheet({ title: 'MENU', cls: 'gm', label: 'Menu', onClose: () => { menuPanel = null; paintBtn(false); }, body: h('div.sh-row-list', ...rows) });
  paintBtn(true);
}
function paintBtn(on) { if (!menuBtn) return; menuBtn.setAttribute('aria-expanded', String(on)); menuBtn.classList.toggle('is-open', on); }
function closeMenu() { if (menuPanel) menuPanel.close(); }
export { closeMenu };
// (a full screen opened from the menu — YOUR CARD — calls this from its ‹ BACK: true = the menu is back on top)
let menuReturn = false;
export function backToMenu() { if (!menuReturn) return false; menuReturn = false; openMenu(); return true; }
export function forgetMenuReturn() { menuReturn = false; }
onCloseAll(() => { closeMenu(); forgetMenuReturn(); });   // (FR6 FIXES A — B1: the ☰ menu closes at the game start)
