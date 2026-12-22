// FRIENDS A — INVITES THAT WAIT (the owner, Nov 7 9:48 pm): a friend's INVITE is a web push AND a card waiting on the server; on this phone's
// next open (the title, a moment after the reveal) the card shows "BEN invited you · JOIN ROOM XXXX" — JOIN · NOT NOW — while that room is
// still open; it expires when the room closes or after ~30 min (the server's inviteCheck prunes). NEVER DURING A MATCH: held, shown after it.
// ONE /api call (never a socket — a parked title stays parked: CONN); it also brings the requests badge's count.
import { h } from '../ui/dom.js';
import { avatar, tubeButton } from '../ui/components.js';
import { state, subscribe } from '../store.js';
import { testMode } from '../identity.js';
import { api } from './api.js';
import { myPid } from './me.js';
import { setBadge } from './friends.js';
import { frSheet } from './friends-ui.js';
import { lazyImport } from '../ui/lazy-import.js';
import { onCloseAll, layersOpen } from '../ui/layers.js';

let card = null, waitT = 0, checking = null, lastReq = null;
/** CITY C — the newest waiting friend request the last check saw → { n, at } | null (the city's one-line note) */
export const lastRequest = () => lastReq;
const inMatch = () => !!(state.code && state.meta && state.meta.status === 'playing');
// (BUG HUNT, Dec 22: never over a room on its way either — an invite LINK's JOIN, the join panel, the name page, a start's walk inside, any open sheet)
const coming = () => inMatch() || !!state.invite || state.view === 'setup' || layersOpen() > 0 || !!document.querySelector('.rc-going, .nd-actions.is-join, .vl-full');
let aside = null;   // the shown card's "step aside, back later" (a match starting, a room left)
onCloseAll(() => { if (aside) aside(); });

/** → the waiting invites (shown one at a time, newest first) — o.busy(): a legendary on screen (the card waits for it) */
export function checkInvites(o = {}) {
  if (testMode || !myPid()) return Promise.resolve([]);
  if (checking) return checking;
  checking = (async () => {
    try {
      const r = await api('profile', { action: 'inviteCheck' });
      if (typeof r.frIn === 'number') setBadge(r.frIn);
      lastReq = r.frName && r.frAt ? { n: r.frName, at: r.frAt } : null;
      const list = (r.invites || []).filter(x => x.room !== state.code);
      for (const x of (r.invites || []).filter(y => y.room === state.code)) api('profile', { action: 'inviteDismiss', pid: x.pid }).catch(() => {});   // (already in that room)
      if (list.length) showWhenFree(list, o);
      return list;
    } catch { return []; }
    finally { checking = null; }
  })();
  return checking;
}

function showWhenFree(list, o) {
  clearTimeout(waitT);
  const now = Date.now(), live = list.filter(x => x.until > now && x.room !== state.code);
  if (!live.length) return;
  if (coming() || card || (o.busy && o.busy())) { waitT = setTimeout(() => showWhenFree(live, o), 4000); return; }
  show(live[0], () => showWhenFree(live.slice(1), o), () => { clearTimeout(waitT); waitT = setTimeout(() => showWhenFree(live, o), 4000); });
}

function show(x, next, later0 = null) {
  frSheet();
  const close = (dismiss = true) => {
    if (!card) return;
    const el = card; card = null; aside = null; off();
    el.classList.add('is-out'); setTimeout(() => el.remove(), 300);
    if (dismiss) api('profile', { action: 'inviteDismiss', pid: x.pid }).catch(() => {});
    setTimeout(next, 600);
  };
  const join = tubeButton('JOIN', { kind: 'main', cls: 'fr-wait-join', onClick: async () => {
    close(true);
    // (the normal join: the title dock's knock — LOCK THE DOOR, kicked, a full room answer as for any join; a closed room says so)
    const { setState } = await lazyImport(import('../store.js'), '../store.js', import.meta.url);
    if (state.code) { try { const R = await lazyImport(import('../room.js'), '../room.js', import.meta.url); await R.leaveRoom(); } catch { /* the join below still knocks */ } }
    setState({ invite: x.room, autoJoin: x.room });   // (title.js knocks once it sees it — dk.join)
  } });
  const later = tubeButton('NOT NOW', { kind: 'secondary', cls: 'fr-wait-later', onClick: () => close(true) });
  const left = Math.max(1, Math.round((x.until - Date.now()) / 60e3));
  card = h('div.fr-wait', { role: 'dialog', 'aria-label': `${x.n} invited you` },
    h('div.fr-wait-top', avatar(x.card && x.card.a, x.card && x.card.c, 38),
      h('div.fr-wait-t', h('small', 'A FRIEND’S INVITE'), h('b', `${String(x.n || 'A friend').toUpperCase()} invited you · JOIN ROOM ${x.room}`),
        h('small.fr-wait-left', { style: { letterSpacing: '0.08em', color: 'rgba(226,232,255,0.76)' } }, `the invite waits ${left} more min`))),
    h('div.fr-wait-acts', later, join));
  document.body.append(card);
  const off = subscribe(() => { if (card && state.code === x.room) close(true); });   // (in that room already, by another door)
  aside = () => { const el = card; card = null; aside = null; off(); if (el) el.remove(); if (later0) later0(); };   // (never dismissed: it comes back when nothing is in its way)
  // (a closed room or the 30 min: the card goes by itself)
  setTimeout(() => { if (card && Date.now() >= x.until) close(false); }, Math.max(0, x.until - Date.now()) + 50);
}

/** the preview / the tests: the card for a scripted invite (nothing is sent) */
export function previewInvite(x) { show({ pid: 'preview', n: 'BEN', room: 'MOON', at: Date.now(), until: Date.now() + 30 * 60e3, ...x }, () => {}); }
