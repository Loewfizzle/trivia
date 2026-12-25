// Host / join form: name, color, avatar (+ the hush word when joining).
import { h } from '../ui/dom.js';
import { avatar } from '../ui/components.js';
import { toast } from '../ui/toast.js';
import { sfx } from '../audio/sfx.js';
import { COLORS, AVATAR_IDS, NAME_MAX, colorHex } from '../config.js';
import { setState } from '../store.js';
import { loadProfile, saveProfile } from '../identity.js';
import { hostRoom, joinRoom } from '../room.js';
import { firebaseReady } from '../firebase.js';
import { normalizeCode, sanitizeName } from '../core/room-logic.js';
import { lazyImport } from '../ui/lazy-import.js';

export function createSetup() {
  let profile, mode, busy = false;
  let els = {};

  let game = null;   // (PLAY NOW: the game the card was for — 'solo' plays it after; 'host' opens the room with it picked)
  let test = null, soloWant = null;   // (PD-6: the solo button's settings — { mode })
  function mount(el, st) {
    mode = st.setupMode;
    game = st.setupGame || null;
    soloWant = st.setupSolo || null;   // (PD-6: the GAME CARD's solo button that sent a guest here — its mode)
    test = st.setupTest || null;   // (BOT BLITZ P4D — A FRIEND'S SIGN-UP inside his invitation: { done(profile) })
    const saved = loadProfile() || {};
    // THE VAULT 2C — ONE EMBLEM SYSTEM, ONE PLACE: the shape is picked here ONCE (sign-up — nothing saved on this device yet); afterwards it
    // changes only in CUSTOMIZE (the profile's CUSTOMIZE YOUR CARD). EDIT PROFILE = the name + the colour.
    const pickShape = !saved.name && mode !== 'edit';
    profile = {
      name: saved.name || '',
      color: saved.color || COLORS[Math.floor(Math.random() * COLORS.length)].id,
      avatar: saved.avatar || AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)],
    };
    el.classList.add('setup-screen');

    els.code = h('input.input.input-code', {
      type: 'text', inputmode: 'text', autocapitalize: 'characters', autocomplete: 'off', autocorrect: 'off', spellcheck: false,
      maxLength: 4, placeholder: '····', 'aria-label': 'Hush word', value: st.invite || '',
      oninput: e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); },
    });
    els.name = h('input.input.input-name', {
      type: 'text', maxLength: NAME_MAX, placeholder: 'Callsign', autocomplete: 'nickname', autocapitalize: 'off',
      spellcheck: false, value: profile.name, 'aria-label': 'Display name',
      oninput: e => { profile.name = e.target.value; renderPreview(); },
      onkeydown: e => { if (e.key === 'Enter') e.target.blur(); },
    });
    els.colors = h('div.swatches', { role: 'radiogroup', 'aria-label': 'Color' });
    for (const c of COLORS) {
      els.colors.append(h('button.swatch', {
        type: 'button', role: 'radio', 'aria-label': c.id, dataset: { id: c.id }, style: { '--c': c.hex },
        onclick: () => { profile.color = c.id; renderPicks(); },
      }));
    }
    els.avatars = h('div.avatars', { role: 'radiogroup', 'aria-label': 'Avatar' });
    for (const id of AVATAR_IDS) {
      els.avatars.append(h('button.avatar-pick', {
        type: 'button', role: 'radio', 'aria-label': id, dataset: { id },
        onclick: () => { profile.avatar = id; renderPicks(); },
      }));
    }
    els.preview = h('div.preview');
    els.go = h('button.btn.btn-primary.btn-xl.btn-block', { type: 'button', onclick: submit },
      h('span', mode === 'host' ? 'CREATE ROOM' : mode === 'solo' ? 'PLAY NOW' : mode === 'edit' ? 'SAVE' : test ? 'JOIN THE TEST' : 'CONNECT'));

    el.append(
      test ? '' : h('header.bar',
        h('button.icon-btn', { type: 'button', 'aria-label': 'Back', onclick: () => { try { sessionStorage.setItem('nd:back', '1'); } catch { /* fine */ } setState({ view: 'title' }); } }, '‹'),
        h('div.bar-title', mode === 'host' ? 'HOST // NEW ROOM' : mode === 'solo' ? 'SOLO // PLAY NOW' : mode === 'edit' ? 'PROFILE // EDIT' : 'JOIN // ENTER CODE')),
      h('div.form',
        els.byc = h('div.setup-byc'),
        mode === 'join' ? h('label.field', h('span.label', 'HUSH WORD'), els.code) : null,
        h('label.field', h('span.label', 'CALLSIGN'), els.name, h('small.setup-public', 'This name shows on the public board — don’t use your full real name.')),
        h('div.field', h('span.label', 'SIGNAL COLOR'), els.colors),
        pickShape ? h('div.field', h('span.label', 'AVATAR'), els.avatars) : null,
        els.preview),
      h('div.form-cta', els.err = h('p.form-error', { role: 'alert', hidden: true }), els.go));
    renderPicks();
    // (THE VAULT 1A — BRING YOUR CARD: nothing saved on this device → a member brings their card instead of starting over)
    lazyImport(import('../profile/bring.js'), '../profile/bring.js', import.meta.url).then(B => {
      if (test || !B.nothingSaved() || !els.byc) return;
      B.bringCss();
      els.byc.replaceChildren(h('button.byc-chip-go.setup-byc-go', { type: 'button', onclick: () => B.openBring({ onDone: r => { profile = { name: r.profile.n, color: r.profile.c || profile.color, avatar: r.profile.a || profile.avatar }; els.name.value = profile.name; renderPicks(); els.byc.replaceChildren(); } }) }, h('span', 'ALREADY A MEMBER?'), h('b', 'BRING YOUR CARD ›')));
    }).catch(() => {});
    if (mode === 'join' && !st.invite) setTimeout(() => els.code.focus(), 350);
  }

  function renderPicks() {
    for (const b of els.colors.children) b.setAttribute('aria-checked', String(b.dataset.id === profile.color));
    for (const b of els.avatars.children) {
      b.replaceChildren(avatar(b.dataset.id, profile.color, 38));
      b.setAttribute('aria-checked', String(b.dataset.id === profile.avatar));
    }
    els.avatars.style.setProperty('--c', colorHex(profile.color));
    renderPreview();
  }

  function renderPreview() {
    const name = sanitizeName(profile.name, NAME_MAX) || 'CALLSIGN';
    els.preview.replaceChildren(
      h('span.mono.dim', 'ID PREVIEW'),
      h('div.preview-card', { style: { '--c': colorHex(profile.color) } }, avatar(profile.avatar, profile.color, 44), h('strong', name)));
  }

  async function submit() {
    if (busy) return;
    els.err.hidden = true;
    const name = sanitizeName(profile.name, NAME_MAX);
    if (!name) { toast('ENTER A CALLSIGN', 'err'); els.name.focus(); return; }
    let code = null;
    if (mode === 'join') {
      code = normalizeCode(els.code.value);
      if (!code) { toast('THE HUSH WORD IS 4 LETTERS', 'err'); els.code.focus(); return; }
    }
    const p = { ...profile, name };
    saveProfile(p);
    if (test) { sfx('lock'); test.done(p); return; }
    lazyImport(import('../profile/me.js'), '../profile/me.js', import.meta.url).then(m => m.syncMe()).catch(() => {}); // the global profile follows (renames: once a day)
    if (mode === 'edit') { sfx('lock'); try { sessionStorage.setItem('nd:back', '1'); } catch { /* fine */ } setState({ view: 'title' }); return; }
    // (PLAY NOW — a guest's first PLAY NOW: the name saved, then straight into the solo run — host.js#playSolo opens its own room)
    if (mode === 'solo' && game) { const want = soloWant; sfx('lock'); setState({ view: 'title', setupGame: null, setupSolo: null }); lazyImport(import('../host.js'), '../host.js', import.meta.url).then(m => m.playSolo(game, want ? { settings: want } : {})).catch(() => {}); return; }   // (PD-6: the solo button's mode kept)
    busy = true;
    els.go.classList.add('is-busy');
    els.go.firstChild.textContent = mode === 'host' ? 'ALLOCATING…' : 'CONNECTING…';
    try {
      // Firebase loads in the background while the title screen is up; wait for it here if needed.
      await Promise.race([firebaseReady, new Promise((_, rej) => setTimeout(() => rej(new Error('network')), 20000))]);
      if (mode === 'host' && game) { try { sessionStorage.setItem('nd:pick', game); } catch { /* the host picks by hand */ } }   // (PLAY WITH FRIENDS)
      if (mode === 'host') await hostRoom(p);   // (BEFORE-LAUNCH — REVIEW B3 F2: ONE create at a time + the city-full line, as the dock)
      else await joinRoom(code, p);
      setState({ invite: '' });
    } catch (e) {
      const msg = String((e && e.message) || e);
      // Firebase errors are cryptic; our own messages are written for people.
      const friendly = /city-full/.test(msg) ? 'The city’s full tonight — try again in a minute.' : /permission|network|unavailable/i.test(msg) ? 'Couldn’t reach the game servers. Check your connection and try again.' : msg;
      els.err.textContent = friendly;
      els.err.hidden = false;
      sfx('invalid');
      busy = false;
      els.go.classList.remove('is-busy');
      els.go.firstChild.textContent = mode === 'host' ? 'CREATE ROOM' : 'CONNECT';
    }
  }

  return { mount, update() {} };
}
