// CITY 2.0 — THE PREVIEW PANEL: the owner's test remote — its header (9d, NEON PASS 5, C2's rework, the DOM's hooks) lives in docs/harbor.md
// "THE BOOT TRIM (CITY H1)", verbatim (moved out of the boot bytes).
import { row, tubeButton } from '../../ui/components.js';
import { h } from '../../ui/dom.js';
import { toast } from '../../ui/toast.js';
import { serverNow, firebaseReady, onValue, dbRef, want, release } from '../../firebase.js';
import { localParts, cleanZone } from '../../core/sky.js';
import { api as apiCall } from '../../profile/api.js';
import * as R from '../../core/harbor-remote.js';
import { setMenuExtra, setMenuCue } from '../../ui/settings-panel.js';
import { setServerShowcase } from '../../core/harbor-showcase.js';
import { setOwnerMessages, setIntercomHead as setBillboardHead } from '../../core/harbor-billboard.js';
import { setHoldem } from '../../core/harbor-holdem.js';
import { setJaywalk, setDrop } from '../../core/harbor-trivision.js';
import { intercomFeed, setIntercomBusy, setIntercomHead } from '../../audio/intercom.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { reportError } from '../../errlog.js';

const FOLD_KEY = 'nd:hr-folds';   // (ATM-C: the long blocks the owner opened — remembered on this device)
const ME_KEY = 'nd:hr-me', MODE_KEY = 'nd:hr-mode', ADMIN_KEY = 'nd:hr-admin', OPEN_KEY = 'nd:hr-open', DELAY_KEY = 'nd:hr-delay', RECENT_KEY = 'nd:hr-recent';
const RECENT_MAX = 6;
const ss = {
  get(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch { return null; } },
  set(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: fine */ } },
};
// this device's conveniences (localStorage — it may throw or come back empty: then the defaults)
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* fine */ } },
};
const SEC_IDS = R.SECTIONS.map(s => s.id);
function loadOpen() { const v = ls.get(OPEN_KEY); return new Set(Array.isArray(v) ? v.map(R.toSection).filter(Boolean) : []); }
const loadDelay = () => { const v = ls.get(DELAY_KEY); return R.DELAYS.includes(v) ? v : R.DEFAULT_DELAY; };
const loadRecent = () => { const v = ls.get(RECENT_KEY); return Array.isArray(v) ? v.filter(x => x && typeof x.k === 'string' && typeof x.id === 'string' && recentLabel(x)).slice(0, RECENT_MAX) : []; };
const clone = v => JSON.parse(JSON.stringify(v || {}));
const same = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});
// RECENT: what a fired row was (an event, a time, a weather, a holiday, the party, a held scene, a music mood) + its two-line chip
const RECENT_KIND = { t: 'TIME', wx: 'WEATHER', hol: 'HOLIDAY', party: 'PARTY', scene: 'SCENE', mood: 'MUSIC' };
function recentLabel(e) {
  if (e.k === 'ev') { const d = R.eventDef(e.id); return d && d.ready !== false ? d.label : null; }
  if (e.k === 't') return (R.TIMES.find(x => x.id === e.id) || {}).label || null;
  if (e.k === 'wx') return (R.WEATHER.find(x => x.id === e.id) || {}).label || null;
  if (e.k === 'hol') return (R.HOLIDAYS.find(x => x.id === e.id) || {}).label || null;
  if (e.k === 'party') return e.id === 'on' || e.id === 'off' ? `PARTY ${e.id.toUpperCase()}` : null;
  if (e.k === 'scene') return R.SHOW_SCENE_LIST.some(s => s.id === e.id) ? e.id.toUpperCase() : null;
  if (e.k === 'mood') return (R.MUSIC_MOODS.find(x => x.id === e.id) || {}).label || null;
  return null;
}
const recentKind = e => (e.k === 'ev' ? (R.SECTIONS.find(s => s.id === R.sectionOf(e.id)) || {}).label || 'EVENT' : RECENT_KIND[e.k] || '');
/** what a change switched ON (old state → new): the RECENT entries + the countdown's words */
function firedOf(a, b, ui) {
  const out = [], af = new Set((a && a.force) || []);
  for (const id of b.force || []) if (!af.has(id)) out.push({ k: 'ev', id });
  if (b.wx && b.wx !== a.wx) out.push({ k: 'wx', id: b.wx });
  if (b.hol && b.hol !== a.hol) out.push({ k: 'hol', id: b.hol });
  else if (ui && ui.t && !ui.autoT && b.when && b.when !== a.when) out.push({ k: 't', id: ui.t });
  if (b.party && b.party !== a.party) out.push({ k: 'party', id: b.party });
  if (b.scene && b.scene !== a.scene) out.push({ k: 'scene', id: b.scene });
  if (b.mood && b.mood !== a.mood) out.push({ k: 'mood', id: b.mood });
  return out;
}
/** the link's own preview flags (not the tools: &debug, &grid) — a fresh link with any of them wins over a stored JUST ME */
const linkForces = () => { try { return !!new URLSearchParams(location.search).get('force'); } catch { return false; } };
const linkFlags = () => { try { const q = new URLSearchParams(location.search); return R.REMOTE_KEYS.filter(k => k !== 'debug' && k !== 'grid' && q.has(k)); } catch { return []; } };
const navType = () => { try { const e = performance.getEntriesByType('navigation')[0]; return (e && e.type) || 'navigate'; } catch { return 'navigate'; } };
let linkChecked = false;
let cssReady = null;             // (the panel's stylesheet, loaded once a page: the pill waits for it)
// (test-only: the panel without an admin profile — the previews and the emulator E2E; never on the real site's pages)
// CONN: how often a visitor re-reads EVERYONE's node (the /api answer is edge-cached 15 s); the emulator E2E reads every 1.5 s.
// THE CDN HOTFIX (Nov 12 — Vercel's edge requests hit the free 1M): 45 s → 5 MIN, only while the tab is VISIBLE + FOCUSED; coming back on
// screen polls at once only when the last read is older than BACK_MIN_MS (an app switch every few seconds never re-asks). A preview /
// a radio moment / the intercom reaches a visitor's phone within ~5 min (the owner's own phone listens live — at once)
const EMU_POLL = typeof location !== 'undefined' && /[?&]emu(?:[=&]|$)/.test(location.search);
const POLL_MS = EMU_POLL ? 1500 : 300_000;
const BACK_MIN_MS = EMU_POLL ? 0 : 60_000;
/** THE CDN HOTFIX: a poll / a hello only from a tab on screen AND focused (a desktop window behind another app never asks) */
export const onScreen = () => { try { return document.visibilityState === 'visible' && (typeof document.hasFocus !== 'function' || document.hasFocus()); } catch { return false; } };
const TEST_PANEL = typeof location !== 'undefined' && /[?&]panel=1(?:&|$)/.test(location.search)
  && (location.pathname.includes('/tests/') || /[?&]emu(?:[=&]|$)/.test(location.search));

export function createRemote({ scene, api = apiCall }) {
  let destroyed = false, live = null, liveNext = null, nextT = 0, unsub = null, admin = false, bar = null, cdEl = null, sheet = null, sendBusy = false, typeT = 0, moreOpen = false;
  let mode = ss.get(MODE_KEY) === 'all' ? 'all' : 'me';
  let clearAgainT = 0, ignoreLiveAt = null;   // (SP5: CLEAR ALL's second tap clears EVERYONE's state; a live state this phone cleared away stays ignored here until a new one)
  let stored = ss.get(ME_KEY);
  if (!linkChecked) {
    linkChecked = true;
    if (stored && linkFlags().length && navType() !== 'reload') { ss.set(ME_KEY, null); stored = null; }
  }
  const mine = { state: R.cleanRemote(stored && stored.state).state, ui: (stored && stored.ui) || {}, at: serverNow() };
  // NIGHT-A — A STORED STATE NEVER SILENTLY BEATS A LINK (the owner's 'harvest-model' row stayed on his phone + showed the model on the
  // plain link): a JUST ME state kept in this tab (a reload keeps it) gives way to the link's OWN flags for the keys the link names —
  // until the panel sets a new state (mine.at moves). A link's &prop / &light are not panel keys: the scene reads the link's first.
  const storeAt = mine.at, linkOwn = !R.isEmpty(mine.state) ? linkFlags() : [];
  function mineParams() {
    const p = R.toParams(mine.state);
    if (mine.at === storeAt && linkOwn.length) { const lq = new URLSearchParams(location.search); for (const k of linkOwn) if (lq.has(k)) p[k] = lq.get(k); }
    return p;
  }
  let pend = null;                 // JUST ME's queued state while the sheet is open (null = nothing queued)
  const restart = new Set();       // events already on that a RECENT tap fires again (they start over)
  let draft = { state: {}, ui: {} }, mins = R.DEFAULT_MINS, delay = loadDelay(), query = '', recent = loadRecent();
  let cd = null;                   // the countdown: { mode, at (server ms), what, n, iv }
  let cdCancels = 0, cdFired = 0;  // (CITY A — PFIX-3's cloud red "THE DELAY": how many countdowns a reopen cancelled / ran to the end — the test's proof)
  let play = null, paEl = null;    // WIN — PLAY ALL: { kind, items, i, paused, timer, t0, left (ms), before (the JUST ME state to restore) }
  const openSecs = loadOpen();
  const saveMine = () => ss.set(ME_KEY, R.isEmpty(mine.state) ? null : { state: mine.state, ui: mine.ui });

  // ---- what this phone shows
  const liveOn = () => !!(live && live.until > serverNow());
  function promote() {
    clearTimeout(nextT);
    if (!liveNext) return;
    const wait = liveNext.startAt - serverNow();
    if (wait > 25) { nextT = setTimeout(promote, Math.min(wait, 5000)); return; }
    live = liveNext; liveNext = null;
    apply();
    if (sheet && pn) pn.render();
  }
  // C4d (the owner's harvest-model links looked identical on his iPhone; a clean load draws the model): a panel state REPLACES every
  // preview flag of the page's own link (&when, &wx, &force… — scene.js#applyRemote), silently. Now it says so, once per state a page
  let overNote = '';
  function noteOver(who, at) {
    const own = linkFlags(); if (!own.length) return;
    const k = who === 'me' ? 'me' : `all|${at}`; if (k === overNote || (k === 'me' && overNote.startsWith('me'))) return; overNote = k;   // (JUST ME: once a page — the owner taps rows; EVERYONE: once a state)
    toast(`${who === 'all' ? 'EVERYONE’S' : 'YOUR JUST ME'} PREVIEW IS ON — IT REPLACES THIS LINK’S &${own.join(' &').toUpperCase()}${admin ? ' · ☰ → ADMIN → CLEAR ALL FOR THE LINK' : ''}`, 'warn', 5200);
  }
  let yieldNote = -1;
  function noteYield(at) { if (at === yieldNote) return; yieldNote = at; toast(`EVERYONE’S PREVIEW IS ON — THIS LINK’S &${linkFlags().join(' &').toUpperCase()} WINS ON THIS PAGE`, 'info', 4200); }
  function apply() {
    const sc = scene();
    if (liveNext && liveNext.startAt <= serverNow()) { live = liveNext; liveNext = null; }
    if (destroyed || !sc || !sc.remote) return;
    if (!R.isEmpty(mine.state)) { sc.remote(mineParams(), { at: mine.at, srv: serverNow, who: mine.at === storeAt ? 'me-stored' : 'me' }); noteOver('me', mine.at); }
    // (MODELS — THE LINKS RULE: the owner waited ~90 s on a TR-3B link and gave up — an EVERYONE state on the server REPLACED the link's
    // own &force, silently but for a 5 s toast. A page whose own link FORCES something (&force=…) is an explicit ask to see it: EVERYONE's
    // state yields to it on that page (a toast says so, once a state); a link with only a clock / weather (&when, &wx) still takes
    // EVERYONE's state, as before; JUST ME — chosen in this tab — still wins)
    else if (liveOn() && live.startAt !== ignoreLiveAt && !linkForces()) { sc.remote(R.toParams(live.state), { at: live.startAt, srv: serverNow, who: 'all' }); noteOver('all', live.startAt); }
    else { if (liveOn() && live.startAt !== ignoreLiveAt) noteYield(live.startAt); sc.remote(null, { srv: serverNow }); }
    paintChip();
  }
  const tick = setInterval(() => { apply(); if (sheet && pn) pn.paintStatus(); }, 4000);

  // EVERYONE's node (only the server writes it). A startAt still ahead (the DELAY) waits: the phone keeps what it shows until then —
  // the owner's phone counts it down beside the pill.
  // CONN: everyone reads it through the cached GET /api/admin?live=1 (no database socket on the title: the free plan's 100 connections)
  // every ~5 min while the page is visible + focused (THE CDN HOTFIX); an ADMIN listens live (want('admin') — the panel sends + sees it at once). Each
  // answer carries the server time it was read (`at`): an older one (a cached poll after a newer answer) is ignored.
  let liveSeen = -Infinity, pollT = 0, pollOn = true, polledAt = -Infinity;
  function onLiveNode(v, at) {
    if (destroyed || !(at >= liveSeen)) return;
    liveSeen = at;
    const ok = v && typeof v === 'object' && Number.isFinite(v.startAt) && Number.isFinite(v.until);
    let node = ok ? { state: R.cleanRemote(v.state).state, startAt: v.startAt, until: v.until, by: v.by || null } : null;
    if (node && R.isEmpty(node.state)) node = null;
    const same = (a, b) => (!a && !b) || (a && b && a.startAt === b.startAt && a.until === b.until && JSON.stringify(a.state) === JSON.stringify(b.state));
    if (same(node, liveNext || live)) return;                 // (a poll repeating what's on: nothing to redo)
    clearTimeout(nextT);
    if (node && node.startAt > serverNow() + 25) {
      liveNext = node; promote();
      if (admin && (!cd || cd.mode !== 'all' || cd.at !== node.startAt)) countdown('all', node.startAt, R.describe(node.state));
    } else { live = node; liveNext = null; if (cd && cd.mode === 'all') stopCd(); }
    apply();
    if (sheet && pn) pn.render();
  }
  async function poll() {
    clearTimeout(pollT); pollT = 0;
    if (destroyed || !pollOn) return;
    if (onScreen()) {
      polledAt = Date.now();
      try {
        const r = await fetch('/api/admin?live=1', { headers: { Accept: 'application/json' } });
        if (r.ok) { const j = await r.json(); if (j && Number.isFinite(j.at)) { onLiveNode(j.live || null, j.at); onRadio(j.radio || null, j.at); if (Array.isArray(j.order)) try { localStorage.setItem('nd:gorder', JSON.stringify(j.order)); } catch { /* fine */ } } }   // (CITY H2: THE GAMES LIST ORDER — core/game-order.js)
      } catch { /* offline / no /api here: keep what's on */ }
    }
    if (!destroyed && pollOn && !pollT) pollT = setTimeout(poll, POLL_MS * (0.9 + Math.random() * 0.2));
  }
  // (back on screen / focused: a read at once only when the last one is older than BACK_MIN_MS — the timer carries on otherwise)
  const onVis = () => { if (pollOn && onScreen() && Date.now() - polledAt >= BACK_MIN_MS) poll(); };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('focus', onVis);
  poll();
  function listenLive() {
    // (CITY CONTROLS A: the polls go on for THE RADIO's part — the listener's answers still win for city2/live: onLiveNode ignores an
    //  older read once the listener has answered)
    want('admin');
    // (the listener is the truth: its answers always win — the polls stop for good)
    try { unsub = onValue(dbRef('city2/live'), snap => onLiveNode(snap && snap.val ? snap.val() : null, Infinity), () => {}); } catch (e) { console.warn('city2/live', e); }
  }

  // ---- CITY CONTROLS A — THE RADIO's feed (every phone)
  // the city's fired moments + the billboard's messages + the dial (the cached GET); the owner's desk adds its own at once (deskMoments)
  let radioCity = [], radioDesk = [], radioLocal = [], radioRoom = [], radioStopped = new Set(), radioSeen = -Infinity;   // (LOBBY 2.0 B: radioRoom — the room's own LOBBY ONLY moments, from rooms/{CODE}/radio)   // (PROGRESSION B: radioLocal — this phone's own: the birthday skywrite, a favor's JUST ME preview)
  function feedRadio() {
    const sc = scene(); if (destroyed || !sc || !sc.radio) return;
    const m = new Map(); for (const x of [...radioCity, ...radioDesk, ...radioLocal, ...radioRoom]) if (x && x.id && !radioStopped.has(x.id)) m.set(x.id, x);
    try { sc.radio([...m.values()]); } catch (e) { console.warn('[harbor] radio feed', e); }
  }
  function onRadio(r, at) {
    if (destroyed || !r || !(at >= radioSeen)) return;
    radioSeen = at;
    radioCity = Array.isArray(r.moments) ? r.moments : [];
    radioStopped = new Set(Array.isArray(r.stopped) ? r.stopped : []);
    setServerShowcase(r.showcase || null);
    setOwnerMessages(Array.isArray(r.board) ? r.board : []);
    setHoldem(r.base && r.base.holdem);   // (CITY FIXES + HOLD'EM: the owner's /admin switch — absent = the timetable's default, ON)
    setJaywalk(r.base && r.base.jaywalk);   // (THE TRI-VISION: JAYWALK's switch — absent = the timetable's default: ON, COMING SOON)
    setDrop(r.drop);   // (CITY B: THE DROP's face — its go-live day + the owner's mode, from the same cached feed)
    feedRadio();
    // CC-B — THE INTERCOM to EVERYONE: the city's copy (audio/intercom.js decides when — a title phone plays it as it arrives)
    intercomFeed('feed', Array.isArray(r.intercom) ? r.intercom : [], r.stopped || []);
  }
  // (the intercom waits for a legendary's own audio; its headline goes up on the speakeasy's billboard while it plays)
  setIntercomBusy(() => { const sc = scene(); return !!(sc && sc.legendBusy && sc.legendBusy()); });
  setIntercomHead(lines => setBillboardHead(lines));
  // THE NIXIE's count (an estimate until Vercel Analytics): a visible + focused city says hello every ~5 min (no socket — the API; THE CDN
  // HOTFIX, Nov 12: was ~2 min — the server's NIXIE window + the sightings' city-open trail follow it: api/_lib/radio.js#HERE_MS,
  // core/sightings.js#OPEN_TRAIL_MS)
  const HELLO_MS = 300e3, HELLO_BACK_MS = 60e3;
  let helloAt = -Infinity;
  let helloT = 0;
  // (FR7 FIXES B — THE QUEUE + THE STAMP AGREE: after a hello the server's city-open stamp covers now — a sighting queued meanwhile goes;
  //  the queue's module is loaded only when something waits in it)
  const sgQueued = () => { try { return (localStorage.getItem('nd:sg-q') || '[]').length > 2; } catch { return false; } };
  const afterHello = () => { if (sgQueued()) lazyImport(import('../../profile/sightings.js'), '../../profile/sightings.js', import.meta.url).then(m => m.flushSightings()).catch(() => {}); };
  // (PLAY NOW — WHO'S ON: the hello says where this phone is — a room (the server reads which from the rooms), a daily run, or the city.
  //  The app's state through its hub (window.__arcade — app.js), never a new import: no new call, the same ~5-min hello)
  const whereNow = () => { try { const s = (window.__arcade && window.__arcade.state) || {}; if (s.code) return { k: 'room' }; if (s.daily && s.daily.v === 'run' && s.daily.id) return { k: 'daily', d: String(s.daily.id) }; } catch { /* the city */ } return { k: 'city' }; };
  const hello = () => { clearTimeout(helloT); if (destroyed) return; if (onScreen() && api) { helloAt = Date.now(); api('admin', { action: 'radioHello', w: whereNow() }).then(afterHello, () => {}); } helloT = setTimeout(hello, HELLO_MS * (0.9 + Math.random() * 0.2)); };
  firebaseReady.then(() => { if (!destroyed && !TEST_PANEL) helloT = setTimeout(hello, 4000); }).catch(() => {});
  // (FR7 FIXES B — SIGHTINGS NEED THE CITY OPEN: back on screen = a hello at once — the server's city-open stamp starts again then, not ~5 min later)
  //  (1.5 s after the return — never inside the city's own re-fit at that moment: wk-double's resize-hidden caught a frame's work there)
  //  (THE CDN HOTFIX: only when the last hello is older than HELLO_BACK_MS — the stamp's trail still covers a quick app switch)
  const helloBack = () => { if (!destroyed && !TEST_PANEL && onScreen() && helloT && Date.now() - helloAt >= HELLO_BACK_MS) { clearTimeout(helloT); helloT = setTimeout(hello, 1500); } };
  document.addEventListener('visibilitychange', helloBack);
  window.addEventListener('focus', helloBack);

  // ---- the owner's pill (admins only)
  // (PERF-A — FR5 E2 + Grok: a "no" was pinned 6 h in the tab — asked before this login was linked to its profile, it stayed after a key
  //  restore. Now ONLY a yes with a real profile id is kept; a whoami with no profile yet waits for this device's profile sync + asks
  //  once more; every profile change (me.js 'nd:me': a restore, a first link) asks again)
  async function checkAdmin() {
    if (TEST_PANEL) return true;
    const c = ss.get(ADMIN_KEY);
    if (c && c.admin && c.pid && c.at > Date.now() - 6 * 3600e3) return true;
    if (c && !c.admin) ss.set(ADMIN_KEY, null);   // (an old pinned "no" from before PERF-A)
    if (!api) return false;
    // (THE VAULT 2C: + a HINT for THE WRONG DOOR — /404.html suggests /lab + /admin only on a device the server called an admin; nothing secret,
    //  the doors themselves still ask the server)
    const ask = async () => { const r = await api('admin', { action: 'whoami' }); if (r.admin && r.pid) ss.set(ADMIN_KEY, { admin: true, pid: r.pid, at: Date.now() }); try { if (r.admin) localStorage.setItem('nd:adm', '1'); else if (r.pid) localStorage.removeItem('nd:adm'); } catch { /* fine */ } return r; };
    try {
      await firebaseReady;
      let r = await ask();
      if (!r.pid) { try { const { syncMe } = await lazyImport(import('../../profile/me.js'), '../../profile/me.js', import.meta.url); await syncMe(); } catch { /* fine */ } r = await ask(); }
      return r.admin ? true : r.pid ? false : null;
    } catch { return null; }                      // (null = NOT KNOWN — a lost call is never a "no": the owner's device asks again)
  }
  // (PLAY NOW: ONE whoami at a time — the profile's 'nd:me' landing while the first check was still out asked the server twice a visit)
  let adminAsk = null;
  const checkAdminOnce = () => adminAsk || (adminAsk = checkAdmin().finally(() => { adminAsk = null; }));
  // THE CHAMPION + PANEL FIX (Nov 30 — the owner: the CITY PREVIEW row "shows only sometimes"): FOR THE OWNER THE ROW IS ALWAYS THERE — at once on a device
  // the server has called an admin (nd:adm: only a disabled LOADING… until the server says yes again), TAP TO RETRY when the question or the panel's code was
  // lost (+ reported), never silently absent. (Its cause: the row stepped aside whenever THE RADIO's button was on the page — always, on his phone, once the
  // radio had loaded; a lost whoami was a "no" for the visit, and a slow panel chunk held all four rows back.) A server "no" takes the row away.
  const hinted = () => { try { return localStorage.getItem('nd:adm') === '1'; } catch { return false; } };
  let pnState = 'load', whoN = 0, whoT = 0, rowEl = null;         // 'load' · 'ready' · 'fail'
  const WHO_WAITS = [3000, 10000, 30000];
  const askWho = () => { clearTimeout(whoT); return checkAdminOnce().then(a => {
    if (destroyed || admin) return;
    if (a) { adminOn(); return; }
    if (a === false) { if (!hinted()) { rowGone(); } return; }
    if (hinted() && whoN < WHO_WAITS.length) whoT = setTimeout(askWho, WHO_WAITS[whoN++]);
    else if (hinted()) setPn('fail');
  }).catch(() => {}); };
  const onMe = () => { if (!destroyed && !admin) askWho(); };
  window.addEventListener('nd:me', onMe);
  function setPn(v) { pnState = v; paintRow(); }
  function rowGone() { setMenuExtra('admin', null); if (rowEl) { rowEl.remove(); rowEl = null; } }
  /** the panel's code (fetched after the server's yes): slow = LOADING…, 15 s or a failure = TAP TO RETRY — the late answer still counts */
  function readyPanel() {
    setPn(pn ? 'ready' : 'load');
    const slow = setTimeout(() => { if (!pn && !destroyed) { setPn('fail'); reportError(new Error('not loaded in 15 s'), 'CITY PREVIEW panel'); } }, 15e3);
    return loadPanel().then(() => { clearTimeout(slow); if (!destroyed) setPn('ready'); return true; }, e => { clearTimeout(slow); console.warn('[harbor] the panel', e); if (!destroyed) { setPn('fail'); reportError(e, 'CITY PREVIEW panel'); } return false; });
  }
  /** TAP TO RETRY */
  function retryRow() { setPn('load'); if (admin) { readyPanel(); return; } whoN = 0; askWho(); }
  const adminOn = () => {
    if (destroyed || admin) return;
    admin = true;
    firebaseReady.then(() => { if (!destroyed) listenLive(); }).catch(() => {});
    if (!cssReady) cssReady = new Promise(res => { const l = h('link', { rel: 'stylesheet', href: '/css/harbor-remote.css', 'data-hr': '1' }); const done = () => res(true); l.onload = l.onerror = done; setTimeout(done, 3000); document.head.append(l); });
    readyPanel().then(() => directOpen());
    // (9d: no pill on the screen — the ☰ menu's ADMIN row opens the sheet; the bar only carries the countdown + PLAY ALL chips while
    // they run, where the pill was, beside the ☰)
    bar = h('div.hr-bar');
    document.body.append(bar);
    // (THE VAULT 2C — THE LAB in the ☰ menu: admins only — the same server yes (whoami) as the ADMIN row; nobody else gets the row;
    //  registered first: ADMIN stays the menu's last row)
    setMenuExtra('lab', ({ close: closeMenu }) => (destroyed || !admin ? null : row({ icon: 'lab', ic: '#ffc23d', label: 'The Lab', value: labNeed(), cls: 'gm-lab', attrs: { 'aria-label': 'The Card Lab' }, onClick: () => { closeMenu(); location.href = '/lab'; } })));
    // (LOBBY FIXES — the owner, Nov 4 3:01 pm "where is /admin?": an ADMIN row beside THE LAB → /admin — the same server yes; the old
    //  preview-panel row below reads CITY PREVIEW so the two never share a name)
    // (CITY C — STATS: an owner-only row → THE SHEET over the city (js/admin/stats-view.js — the same builder as /admin); the page never changes)
    setMenuExtra('stats', ({ close: closeMenu }) => (destroyed || !admin ? null : row({ icon: 'admin', ic: '#7dd8ff', label: 'Stats', sub: 'The history · the owner only', cls: 'gm-stats', onClick: () => { Promise.all([lazyImport(import('../../admin/stats-view.js'), '../../admin/stats-view.js', import.meta.url), lazyImport(import('../../ui/sheet.js'), '../../ui/sheet.js', import.meta.url)]).then(([m, Sh]) => m.openStatsSheet({ api: apiCall, openSheet: Sh.openSheet })).catch(() => {}); } })));
    setMenuExtra('adminpage', ({ close: closeMenu }) => (destroyed || !admin ? null : row({ icon: 'admin', ic: '#ffc23d', label: 'Admin', cls: 'gm-admpage', attrs: { 'aria-label': 'Admin — players, reports, test players' }, onClick: () => { closeMenu(); location.href = '/admin'; } })));
    setMenuExtra('admin', adminRow);
    if (liveNext && !cd) countdown('all', liveNext.startAt, R.describe(liveNext.state));
    paintChip(); paintCd();
  };
  // A DIRECT LINK (Nov 30): ?panel=1 opens the panel once the city is up, ?panel=champion straight on SKY EVENTS → THE CHAMPION — the owner only (after the
  // server's yes; anyone else: ignored). ?panel=open = the tests' spelling of 1 (on the emulators =1 is the test panel). Once a page: the address is cleaned.
  let direct = TEST_PANEL ? null : (/[?&]panel=(1|open|champion)(?:&|$)/.exec(location.search) || [])[1] || null, directT = 0;
  function directOpen() {
    clearTimeout(directT);
    if (!direct || destroyed || !admin) return;
    const sc = scene(); let up = false; try { up = !!(sc && sc.loadProbe && sc.loadProbe().shown); } catch { up = false; }
    if (!up || pnState === 'load') { directT = setTimeout(directOpen, 400); return; }
    if (pnState === 'fail') { directT = setTimeout(directOpen, 1500); return; }      // (TAP TO RETRY in ☰ brings it)
    const at = direct; direct = null;
    try { const u = new URL(location.href); u.searchParams.delete('panel'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch { /* fine */ }
    Promise.resolve(cssReady).then(() => { if (!destroyed) withPanel(p => p.open({ at: at === 'champion' ? 'champ-day' : null })); });
  }
  if (hinted()) setMenuExtra('admin', adminRow);
  askWho();
  const effective = () => (!R.isEmpty(mine.state) ? 'me' : liveOn() ? 'all' : '');
  /** "10/27 22:30" (the state's clock) or what it forces, short */
  const nowWords = st => (st && st.when ? `${+st.when.slice(5, 7)}/${+st.when.slice(8, 10)} ${st.when.slice(11, 16)}` : R.describe(st).slice(0, 30));
  /** 9d — THE ADMIN ROW at the ☰ menu's bottom: ADMIN · what's on; CLEAR beside it while JUST ME is on */
  const labNeed = () => { try { const n = Number(localStorage.getItem('nd:lab-need')); return n > 0 ? `${n} need you` : null; } catch { return null; } };
  function adminRow(env) {
    if (destroyed || (!admin && !hinted())) return null;
    rowEl = h('div.gm-adm');
    fillRow(rowEl, env.close);
    rowEl.__close = env.close;
    return rowEl;
  }
  function paintRow() { if (rowEl && rowEl.__close) fillRow(rowEl, rowEl.__close); }
  function fillRow(el, closeMenu) {
    const ready = admin && pnState === 'ready', fail = pnState === 'fail', on = ready ? effective() : '';
    const sub = fail ? 'TAP TO RETRY' : !ready ? 'LOADING…' : on === 'me' ? `JUST ME · ${nowWords(mine.state)}` : on === 'all' ? `EVERYONE · ${nowWords(live.state)}` : 'Preview panel';
    // (SHELL 2.0 A: a ROW — CITY PREVIEW + what's on; CLEAR (a small tube) beside it while JUST ME is on. Nov 30: beside THE RADIO's own WORKSHOP button
    //  too — CITY CONTROLS A's ONE WAY IN hid the row whenever the radio was on the page)
    const main = row({ icon: 'settings', ic: on === 'all' ? '#ff7ccb' : '#7dff9c', label: 'City preview', sub, attrs: { 'aria-label': ready ? `Admin — the preview panel${on ? ` (${sub})` : ''}` : `Admin — the preview panel: ${sub}`, disabled: (!ready && !fail) || null, dataset: { press: '' } },
      onClick: () => { if (fail) { retryRow(); return; } closeMenu(); withPanel(p => p.open()); } });
    el.dataset.on = on; el.dataset.pn = fail ? 'fail' : ready ? 'ready' : 'load';
    el.replaceChildren(...[main,
      on === 'me' ? tubeButton('CLEAR', { kind: 'secondary', size: 'sm', cls: 'gm-adm-x', attrs: { 'aria-label': 'Clear — back to the real city' }, onClick: () => { closeMenu(); mode = 'me'; ss.set(MODE_KEY, 'me'); withPanel(p => p.clearAll()); } }) : null].filter(Boolean));
  }
  function paintChip() {
    if (!admin) return;
    setMenuCue(effective() || null);
  }

  // ---- THE COUNTDOWN (C2): a 3-2-1 chip under the pill, then it starts
  function countdown(m, at, what) {
    stopCd();
    cd = { mode: m, at, what, n: -1, iv: setInterval(cdTick, 100) };
    cdTick();
  }
  function stopCd() { if (cd) clearInterval(cd.iv); cd = null; paintCd(); }
  function cdTick() {
    if (!cd) return;
    const left = cd.at - serverNow();
    if (left <= 0) { const m = cd.mode; stopCd(); cdFired++; if (m === 'me') withPanel(p => p.commit()); else promote(); goFlash(m); return; }
    const n = Math.ceil(left / 1000);
    if (n !== cd.n) { cd.n = n; paintCd(); }
  }
  let goT = 0;
  function paintCd(go) {
    if (!bar) return;
    clearTimeout(goT);
    bar.classList.toggle('hr-counting', !!(cd || go));
    if (!cd && !go) { if (cdEl) { cdEl.remove(); cdEl = null; } return; }
    if (!cdEl) { cdEl = h('div.hr-cd', { role: 'status', 'aria-live': 'polite' }, h('b.hr-cd-n'), h('span.hr-cd-l')); bar.append(cdEl); }
    const m = cd ? cd.mode : go;
    cdEl.dataset.mode = m;
    cdEl.classList.toggle('is-go', !cd);
    cdEl.firstChild.textContent = cd ? String(cd.n) : 'GO';
    cdEl.lastChild.textContent = `${m === 'me' ? 'JUST ME' : 'EVERYONE'}${cd && cd.what ? ` · ${cd.what}` : ''}`;
    // (the number pops on each new second: transform + opacity only)
    cdEl.classList.remove('is-pop'); void cdEl.offsetWidth; cdEl.classList.add('is-pop');
    if (!cd) goT = setTimeout(() => { if (cdEl && !cd) { cdEl.remove(); cdEl = null; if (bar) bar.classList.remove('hr-counting'); } }, 900);
  }
  const goFlash = m => paintCd(m);

  // ---- editing: JUST ME queues (pend), EVERYONE drafts (draft)
  const ensurePend = () => pend || (pend = { state: clone(mine.state), ui: clone(mine.ui) });
  const cur = () => (mode === 'me' ? ensurePend() : draft);
  const dirtyMe = () => !!pend && (!same(R.cleanRemote(pend.state).state, mine.state) || restart.size > 0);
  const liveBase = () => (liveNext ? liveNext.state : liveOn() ? live.state : {});
  const draftDirty = () => !same(R.cleanRemote(draft.state).state, liveBase());
  const tz = () => cleanZone(new URLSearchParams(location.search).get('tz')).tz;
  function today() { const lp = localParts(Date.now(), tz()); return { y: lp.y, m: lp.m, d: lp.d }; }
  const place = () => { const sc = scene(), L = sc && sc.look ? sc.look() : null; return L ? { lat: L.lat, lon: L.lon } : { lat: 42.96, lon: -85.67 }; };
  const ymd = t => `${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`;
  // (remote-panel.js: moved out by scripts/split-closure.mjs — T carries the names it shares with this closure, live)
  // THE OLD REDS (Nov 29) — THE PANEL's SHEET IS THE OWNER'S: ~53 KB no visitor ever opens left the boot. It is fetched once the server has said
  // "admin" (adminOn — before the ☰ rows appear, so a tap finds it there), through THE SKEW WRAPPER; a failed fetch is tried again at the tap.
  let pn = null, pnLoad = null, pnN = 0;   // (Safari keeps a failed import for the page: a retry asks under a new address — help-open.js's ?again)
  const loadPanel = () => pnLoad || (pnLoad = (pnN++ ? lazyImport(import(`./remote-panel.js?retry=${pnN}`), './remote-panel.js', import.meta.url) : lazyImport(import('./remote-panel.js'), './remote-panel.js', import.meta.url)).then(m => (pn = m.createPanel(panelCtx))).catch(e => { pnLoad = null; throw e; }));
  const withPanel = fn => { if (pn) { fn(pn); return; } loadPanel().then(p => { if (!destroyed) fn(p); }).catch(e => { console.warn('[harbor] the panel', e); toast('THE PANEL DID NOT LOAD — TAP AGAIN', 'warn'); }); };
  const panelCtx = {
    scene, api,
    get apply() { return apply; },
    get bar() { return bar; },
    get cd() { return cd; },
    get cdCancels() { return cdCancels; }, set cdCancels(v) { cdCancels = v; },
    get clearAgainT() { return clearAgainT; }, set clearAgainT(v) { clearAgainT = v; },
    get clone() { return clone; },
    get countdown() { return countdown; },
    get cur() { return cur; },
    get delay() { return delay; }, set delay(v) { delay = v; },
    get DELAY_KEY() { return DELAY_KEY; },
    get dirtyMe() { return dirtyMe; },
    get draft() { return draft; }, set draft(v) { draft = v; },
    get draftDirty() { return draftDirty; },
    get ensurePend() { return ensurePend; },
    get firedOf() { return firedOf; },
    get FOLD_KEY() { return FOLD_KEY; },
    get goFlash() { return goFlash; },
    get ignoreLiveAt() { return ignoreLiveAt; }, set ignoreLiveAt(v) { ignoreLiveAt = v; },
    get live() { return live; },
    get liveBase() { return liveBase; },
    get liveNext() { return liveNext; },
    get liveOn() { return liveOn; },
    get ls() { return ls; },
    get ME_KEY() { return ME_KEY; },
    get mine() { return mine; },
    get mins() { return mins; }, set mins(v) { mins = v; },
    get mode() { return mode; }, set mode(v) { mode = v; },
    get MODE_KEY() { return MODE_KEY; },
    get moreOpen() { return moreOpen; }, set moreOpen(v) { moreOpen = v; },
    get OPEN_KEY() { return OPEN_KEY; },
    get openSecs() { return openSecs; },
    get paEl() { return paEl; }, set paEl(v) { paEl = v; },
    get paintChip() { return paintChip; },
    get pend() { return pend; }, set pend(v) { pend = v; },
    get place() { return place; },
    get play() { return play; }, set play(v) { play = v; },
    get query() { return query; }, set query(v) { query = v; },
    get recent() { return recent; }, set recent(v) { recent = v; },
    get RECENT_KEY() { return RECENT_KEY; },
    get RECENT_MAX() { return RECENT_MAX; },
    get recentKind() { return recentKind; },
    get recentLabel() { return recentLabel; },
    get restart() { return restart; },
    get saveMine() { return saveMine; },
    get sendBusy() { return sendBusy; }, set sendBusy(v) { sendBusy = v; },
    get sheet() { return sheet; }, set sheet(v) { sheet = v; },
    get ss() { return ss; },
    get stopCd() { return stopCd; },
    get today() { return today; },
    get typeT() { return typeT; }, set typeT(v) { typeT = v; },
    get tz() { return tz; },
    get ymd() { return ymd; },
  };

  const repaint = () => { if (pn) pn.render(); };

  apply();
  return {
    /** the scene was re-created (title.js) or the state should be re-applied */
    apply: () => { apply(); feedRadio(); },
    /** CITY CONTROLS A — THE RADIO's desk: its moments (JUST ME + what it just fired) played at once on this phone; poll the city now */
    deskMoments(list) { radioDesk = Array.isArray(list) ? list : []; feedRadio(); },
    /** LOBBY 2.0 B — the room's LOBBY ONLY moments (THE CREW, a FAVOR, the owner's) — only while this phone is IN that room */
    roomMoments(list) { radioRoom = Array.isArray(list) ? list : []; feedRadio(); },
    /** PROGRESSION B — this phone's OWN moments (played once, like a fired one, on this city only): the birthday's HAPPY BDAY skywrite, a
     *  favor's JUST ME preview — [{ id, jack, at (server ms), until, text?, colour? }] (added to what's there) */
    localMoments(list) { const add = (Array.isArray(list) ? list : []).filter(x => x && x.id); radioLocal = [...radioLocal.filter(x => !add.some(y => y.id === x.id) && x.until > Date.now() - 6e5), ...add.map(x => ({ aud: 'me', state: 'q', by: 'me', ...x }))]; feedRadio(); },
    radioNow: () => poll(),
    open: () => withPanel(p => p.open()), close: o => { if (pn) pn.close(o); },
    /** (tests) the ☰ row's state */
    rowState: () => (admin || hinted() ? (admin && pnState === 'ready' ? 'ready' : pnState === 'fail' ? 'fail' : 'load') : null),
    /** (tests) the panel's own chunk is in */
    panelReady: () => !!pn,
    /** (tests + shots) the mode, and this phone's JUST ME state — at once (no countdown, nothing queued) */
    setMode(v) { mode = v === 'all' ? 'all' : 'me'; ss.set(MODE_KEY, mode); if (mode === 'all') draft = { state: clone(liveBase()), ui: {} }; repaint(); },
    setMine(st) { if (cd && cd.mode === 'me') stopCd(); pend = null; restart.clear(); mode = 'me'; mine.state = R.cleanRemote(st).state; mine.ui = {}; mine.at = serverNow(); saveMine(); apply(); repaint(); },
    /** (tests + shots) open exactly these sections (section ids or the old category ids, or '*' = all); remembered like a tap */
    openCats(ids) { openSecs.clear(); for (const id of ids === '*' ? SEC_IDS : ids || []) { const s = R.toSection(id); if (s) openSecs.add(s); } ls.set(OPEN_KEY, [...openSecs]); repaint(); },
    /** (tests + shots) the search box's text; the delay (0 / 3 / 5 s, remembered) */
    search(q) { query = String(q || ''); repaint(); },
    delay(v) { if (v != null && R.DELAYS.includes(v)) { delay = v; ls.set(DELAY_KEY, v); repaint(); } return delay; },
    /** WIN — PLAY ALL (tests + the owner's console): start a catalogue's loop, skip, stop; playing() → { kind, i, id, n, paused } | null */
    playAll: kind => withPanel(p => p.playAll(kind)), playSkip: () => { if (play && pn) pn.playStep(play.i + 1); }, playStop: () => { if (pn) pn.stopPlay(true); }, playing: () => (play ? { kind: play.kind, i: play.i, id: play.items[play.i].id, n: play.items.length, paused: play.paused, when: mine.state.when || null, hour: play.items[play.i].hour } : null),
    /** (shots) a countdown chip on show, as if the sheet had just closed */
    previewCountdown(m = 'me', s = 3, what = 'AURORA · DUSK') { countdown(m, serverNow() + s * 1000 + 400, what); setTimeout(() => { if (cd && cd.what === what) clearInterval(cd.iv); }, 450); },
    debug: () => ({ cue: effective() || null, what: R.describe(mine.state), words: nowWords(mine.state), mode, admin, mine: mine.state, pend: pend && pend.state, queued: dirtyMe(), live, liveNext, delay, query, recent: recent.slice(), countdown: cd && { mode: cd.mode, at: cd.at, n: cd.n, what: cd.what }, cdCancels, cdFired, open: [...openSecs], effective: !R.isEmpty(mine.state) ? 'me' : liveOn() ? 'all' : null }),
    destroy() {
      destroyed = true; clearTimeout(helloT); clearTimeout(whoT); clearTimeout(directT); clearInterval(tick); if (pn) clearInterval(pn.musicT); clearTimeout(typeT); clearTimeout(nextT); clearTimeout(goT);
      if (cd) clearInterval(cd.iv);
      if (play) clearTimeout(play.timer);
      if (unsub) { try { unsub(); } catch { /* fine */ } release('admin'); }
      clearTimeout(pollT); pollOn = false; document.removeEventListener('visibilitychange', onVis); document.removeEventListener('visibilitychange', helloBack); window.removeEventListener('focus', onVis); window.removeEventListener('focus', helloBack); window.removeEventListener('nd:me', onMe);
      if (bar) bar.remove();
      if (sheet) sheet.remove(); if (pn && pn.hrRelease) { pn.hrRelease(); pn.hrRelease = null; }
      setMenuExtra('admin', null); setMenuExtra('adminpage', null); setMenuExtra('lab', null); setMenuExtra('stats', null); setMenuCue(null);
      sheet = bar = cdEl = null;
    },
  };
}
