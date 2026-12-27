// BORDERLINE — THE LAB (/borderline-lab; docs/borderline.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), NEVER COUNTS, ZERO SERVER CALLS — no Firebase, no /api, nothing kept but SOUND ON / OFF and which countries + states this phone has had (the others are dealt first).
//   SWITCHES   ?room=2 … 8 (a whole match with pretend players: lab-room.js; &at=picked|chance|reveal|states|final: it stands there; &step=0 … 19: at which question (picked); &picks=mix|one|right|tie|none · &gone=1 · &tell=0 … 5 · &mine=AR · &line=dead: this phone's line is cut for 30 s in question 3) · ?solo=1 (solo as in a room: solo.js) · with either: ?what=full|world|africa|asia|europe|americas|states (what is played: choices.js; solo with what=states: &state=rhode-island leads every round) · ?study=1 (solo: STUDY of that continent; &won=0 … 1 = begins with that share won and a few owed; its record is this tab's, with &won= this visit's; never the phone's) · ?look=hologram|aurora|candy|blackout|sunrise|ice (without it AGAIN moves on to the next look) · ?part=all|world|america · ?country=<name> (any of them: it leads) · ?state=<name> (it is among the five) · ?sound=0 · ?stops=1|5 · ?aside=0 (a name may lie on what was offered) · ?wide=0 (the view before Dec 26) · ?fingers=0 (the view of that morning, and no finger moves the globe) · ?slow=1 · ?autoplay=right|wrong|mix · ?fps=1 · ?tier=0|1|2 · ?panel=1 · ?seed=<word>
import { h, HTML } from '../../ui/dom.js';
import { createStage } from './stage.js';
import { labRoom, corners } from './lab-room.js';
import { mountSolo } from './solo.js';
import { STOPS, rng } from './questions.js';
import { phoneHad } from './had.js';
import { LIST } from './choices.js';
import { STATES } from './states.js';
import { partly } from './study.js';
import { HOLOGRAM, LOOKS, lookBy } from './look.js';
import { installAudio, audioHushed } from '../../audio/engine.js';
import { createSfx } from './sfx.js';
import { createSound } from './sound.js';

const q = new URLSearchParams(location.search), app = document.getElementById('app');
// THE DOOR (the other labs'): a shared module may ask the server for something — on THIS page every request to /api/ stops here
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));

const word = (k, list) => { const v = (q.get(k) || '').toLowerCase(); return list.includes(v) ? v : null; };
const plain = n => n.normalize('NFD').toLowerCase().replace(/[^a-z]/g, ''), countryKey = v => { const s = STOPS.find(x => x.key === plain(v) || plain(x.name) === plain(v)); return s ? s.key : null; };
const stateKey = v => { const s = STATES.find(x => [x.key, x.name].some(n => n.toLowerCase().replace(/[^a-z]/g, '') === v.toLowerCase().replace(/[^a-z]/g, ''))); return s ? s.key : null; };
const opt = { part: word('part', ['world', 'america']) || 'all', state: stateKey(q.get('state') || ''), country: countryKey(q.get('country') || ''), stops: q.get('stops') === '1' ? 1 : 5, slow: q.get('slow') === '1', autoplay: word('autoplay', ['right', 'wrong', 'mix']), fps: q.get('fps') === '1', tier: /^[012]$/.test(q.get('tier') || '') ? Number(q.get('tier')) : null, seed: /^[a-z0-9-]{1,24}$/i.test(q.get('seed') || '') ? q.get('seed') : null };

// THE SOUND (docs/borderline.md "THE SOUND"): the site's own engine (the first touch wakes it) + the game's player on it. ON / OFF is remembered on this phone; ?sound=0: silent, this visit
/** STUDY's record in the lab: this tab's own, a refresh keeps it; with &won= this visit's */
const tabs = v => { try { return v === undefined ? sessionStorage.getItem('bl:lab:study') : sessionStorage.setItem('bl:lab:study', v); } catch { return null; } };
const KEY = 'bl:sound', kept = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
let sfx = null, sound = null, soundOn = q.has('sound') ? q.get('sound') !== '0' : kept() !== '0';
try { installAudio(); sfx = createSfx(); sfx.on = soundOn; sound = createSound(sfx); } catch { sfx = sound = null; }
const word_ = h('span'), siteOff = h('p.bl-credits', { hidden: true }, 'The site’s own sound is off on this phone: turn it on in the city.');
const soundBtn = h('button.bl-sw', { type: 'button', onclick: () => { soundOn = !soundOn; try { localStorage.setItem(KEY, soundOn ? '1' : '0'); } catch { /* private mode: this visit */ } if (sfx) sfx.on = soundOn; paint(); } }, h('i.bl-sw-m', { 'aria-hidden': 'true' }), word_);
function paint() { word_.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF'; soundBtn.classList.toggle('is-on', soundOn); soundBtn.setAttribute('aria-pressed', String(soundOn)); try { siteOff.hidden = !(soundOn && audioHushed()); } catch { /* polish */ } }
paint();

const link = (label, params) => {
  const u = new URLSearchParams(location.search); let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== v) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  return h(`a.bl-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, h('i.bl-sw-m', { 'aria-hidden': 'true' }), label);
};
const group = (name, ...links) => h('div.bl-sw-g', h('h3', name), h('div.bl-sw-row', ...links));
// WHAT THIS PHONE HAS HAD: only for real runs (no seed, nobody else playing); private mode: this visit
const forget = h('button.bl-sw', { type: 'button', onclick: () => H.forget() }, h('i.bl-sw-m', { 'aria-hidden': 'true' }), h('span')), real = !opt.seed && !opt.autoplay;
const H = phoneHad(had => { forget.lastChild.textContent = `${had.c.size} COUNTRIES, ${had.s.size} STATES: FORGET THEM`; }); H.keep();
// THE LOOK: it changes under your eyes, nothing is loaded for it. Chosen (?look=, the row, the switch) = it stays; else AGAIN brings the next one. The browser's own bar takes its colour
let look = lookBy((q.get('look') || '').toLowerCase()) || HOLOGRAM, chosen = !!lookBy((q.get('look') || '').toLowerCase()), stage = null;
const bar = document.querySelector('meta[name="theme-color"]'), nameOf = h('b'), lookBtns = LOOKS.map(l => h('button.bl-sw', { type: 'button', onclick: () => choose(l) }, h('i.bl-sw-m', { 'aria-hidden': 'true' }), l.name));
function showLook() { nameOf.textContent = look.name; bar.setAttribute('content', look.a.ink); LOOKS.forEach((l, i) => { lookBtns[i].classList.toggle('is-on', l === look); lookBtns[i].setAttribute('aria-pressed', String(l === look)); }); } showLook();
const nextLook = by => LOOKS[(LOOKS.indexOf(look) + by + LOOKS.length) % LOOKS.length];
function choose(l, keep = true) { look = l; showLook(); if (keep) { chosen = true; const u = new URL(location.href); u.searchParams.set('look', l.id); history.replaceState(null, '', u); if (stage) stage.wear(l); } return l; }
const arrow = (by, words, d) => h('button.bl-flip-b', { type: 'button', 'aria-label': words, onclick: () => choose(nextLook(by)), [HTML]: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>` });
const flip = h('div.bl-flip.bl-lab', { role: 'group', 'aria-label': 'The look' }, arrow(-1, 'The look before', 'M12.5 4 6.5 10l6 6'), nameOf, arrow(1, 'The next look', 'M7.5 4 13.5 10l-6 6'));
const pickCountry = h('select.bl-pick', { 'aria-label': 'The country that leads', onchange: e => { const u = new URLSearchParams(location.search); if (e.target.value) u.set('country', e.target.value); else u.delete('country'); location.search = `?${u}`; } }, h('option', { value: '' }, 'Any country'), ...[...STOPS].sort((a, b) => (a.name < b.name ? -1 : 1)).map(s => h('option', { value: s.key, selected: s.key === opt.country || null }, s.name)));
const panel = h('div.bl-panel-lab.bl-lab', { id: 'bl-panel', hidden: q.get('panel') !== '1' },
  group('LOOK', ...lookBtns),
  group('SOUND', soundBtn), siteOff,
  group('COUNTRY', pickCountry),
  group('WHAT IS PLAYED', link('ALL 20', { part: null }), link('THE WORLD', { part: 'world' }), link('AMERICA', { part: 'america' })),
  group('TOGETHER', link('ALONE', { room: null, solo: null }), link('2 PLAYERS', { room: '2', solo: null }), link('4 PLAYERS', { room: '4', solo: null }), link('8 PLAYERS', { room: '8', solo: null }), link('SOLO', { solo: '1', room: null })),
  group('TOGETHER OR SOLO: WHAT', ...LIST.map(c => link(c.name, { what: c.id }))),
  group('STOPS', link('5', { stops: null }), link('1', { stops: '1' })),
  group('SPEED', link('NORMAL', { slow: null }), link('SLOW', { slow: '1' })),
  group('WHO PLAYS', link('YOU', { autoplay: null }), link('ALL RIGHT', { autoplay: 'right' }), link('ALL WRONG', { autoplay: 'wrong' }), link('A MIX', { autoplay: 'mix' })),
  group('STATE', link('ANY', { state: null }), ...STATES.map(s => link(s.key, { state: s.key.toLowerCase() }))),
  group('SEEN ON THIS PHONE', forget),
  group('READOUT', link('OFF', { fps: null }), link('FPS', { fps: '1' })),
  group('QUALITY', link('BY ITSELF', { tier: null }), link('LOW', { tier: '0' }), link('MIDDLE', { tier: '1' }), link('HIGH', { tier: '2' })),
  h('p.bl-credits', 'Borders and cities: made with Natural Earth, five small cities from the U.S. Census Bureau. City lights: NASA Earth Observatory, Black Marble 2016. Hills: imagery by Jesse Allen, NASA’s Earth Observatory, using data from the General Bathymetric Chart of the Oceans (GEBCO) produced by the British Oceanographic Data Centre. The sounds: generated with ElevenLabs. Lab page: nothing here counts.'));
const tab = h('button.bl-tab.bl-lab', { type: 'button', 'aria-expanded': String(!panel.hidden), 'aria-controls': 'bl-panel', onclick: () => { panel.hidden = !panel.hidden; tab.setAttribute('aria-expanded', String(!panel.hidden)); } }, h('span', 'LAB'));

(async () => {
  app.replaceChildren(); const picked = q.get('look') ? look : null, what = word('what', LIST.map(c => c.id)), back = () => { location.href = 'borderline-lab'; }, people = Number(/^[2-8]$/.test(q.get('room') || '') ? q.get('room') : 0), page = { autoplay: opt.autoplay, fps: opt.fps, tier: opt.tier, slow: opt.slow, sound, fingers: q.get('fingers') !== '0', paintOn: document.documentElement, onGold: on => document.body.classList.toggle('bl-gold', on) };
  if (people || q.get('solo') === '1') {
    document.body.append(...corners());
    if (people) { const L = labRoom(app, { n: people, what, seed: opt.seed || String(Date.now()), look: picked && picked.id, stage: page, onBack: back, at: word('at', ['picked', 'chance', 'reveal', 'states', 'final']), picks: word('picks', ['one', 'right', 'tie', 'none']) || 'mix', gone: q.get('gone') === '1', tell: Math.min(5, Number(q.get('tell')) || 0), mine: stateKey(q.get('mine') || ''), step: Number(q.get('step')) || 0, line: word('line', ['dead']) }); window.__blRoom = L; stage = L.stage; } else { const { paintOn, ...rest } = page; const study = q.get('study') === '1', share = Math.max(0, Math.min(1, Number(q.get('won')) || 0)), id = what && ['land', 'states'].includes(LIST.find(c => c.id === what).kind) ? what : null, lead = study && what === 'states' ? opt.state : null; let kept = study && id && (share || lead) ? JSON.stringify({ [id]: partly(id, share, opt.seed ? rng(`won ${opt.seed}`) : Math.random, lead) }) : null; stage = mountSolo(app, { look: picked, what, paintOn, onBack: back, study: q.has('study') ? study : null, records: q.has('won') || lead ? { get: () => kept, set: v => { kept = v; } } : { get: () => tabs(), set: v => tabs(v) }, stage: { ...rest, seed: opt.seed, ...(what === 'states' && opt.state ? { state: opt.state } : {}) } }); }
    window.__bl = stage; stage.sfx = sfx; await stage.ready; if (people && q.has('at')) await window.__blRoom.stand(); document.body.dataset.ready = '1'; return;
  }
  stage = createStage(app, { ...opt, look, aside: q.get('aside') !== '0', wider: q.get('wide') !== '0', fingers: q.get('fingers') !== '0', paintOn: document.documentElement, onAgain: () => (chosen ? null : choose(nextLook(1), false)), sound, had: real ? () => H.had : null, onHad: real ? H.add : null, keep: () => { const b = tab.getBoundingClientRect(); return b.width ? [[b.left, b.top, b.right, b.bottom]] : []; }, onHome: () => { location.href = '/'; } }); app.append(tab, flip, panel); window.__bl = stage; stage.sfx = sfx;
  await stage.ready; document.body.dataset.ready = '1';
})();
