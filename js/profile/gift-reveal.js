// SHELL 2.0 B2 — THE GIFT's REVEAL (the owner, Nov 4 5:47 pm): a gift card given by the owner's GIFT TOOL (api/_lib/gifts.js) waits on the
// server until its player next opens the site: a few seconds after the title is up, ONE light /api call ('giftCheck');
// a gift → "A GIFT FROM THE HOUSE" over the full card FLIPPING IN (vault/full.js#openFullCard — the cover holds everything behind it); closing it
// says so to the server ('giftSeen') so it shows once. /api down → nothing (polish).
// THE TWO MORE GIFTS PASS — A GIFT IS OFFERED, NOT EQUIPPED (the owner, Dec 12): the server GRANTS the card (owned, in the collection) and never
// wears it for them; the reveal OFFERS it — EQUIP IT (the screen's one pink main: the vault's own equip, `style`) → EQUIPPED ✓, or KEEP MY CARD
// (quiet: closes, the card stays owned — wear it any time from CUSTOMIZE YOUR CARD). In a line each card is its own choice.
// THE CARD PASS — THE GIFT QUEUE (the owner, Nov 7): several gifts wait in a LINE — the reveal plays ONE CARD AT A TIME, "GIFT 1 OF 5" over
// each (its quiet button KEEP MY CARD — after EQUIP IT: NEXT GIFT ›, the last one DONE); each is marked seen as it closes ('giftSeen' { k }), so a refresh mid-line
// resumes at the next unseen ("GIFT 3 OF 5"). Never over a match: a match starting mid-line stops it (the rest waits for the next open).
// THE TRIM + GIFT PASS — THE REVEAL MADE KID-SIMPLE (the owner, Dec 16 — the same flow, clearer): "YOU GOT A GIFT" + the CARD's NAME big, the
// card flipping in, ONE big WEAR IT (the screen's pink main — it IS EQUIP IT) + a small LATER (= KEEP MY CARD). CAN'T BE MISSED: a reveal
// closed by something else (a match starting, a kick — vault/full.js's 'forced' / 'replaced') is NOT seen: no 'giftSeen', the line stops, the
// gift plays again next open (as with /api down). The close tells the server the CHOICE ('giftSeen' { c: 'worn' | 'kept' }) → the gift's
// lasting record (/admin → GIFTS: SEEN · WORN · KEPT). A gift the owner already EQUIPPED FOR THEM (giftCheck's `on`) opens on EQUIPPED ✓.
import { api } from './api.js';
import { loadMe, saveMe } from '../identity.js';
import { state, setState } from '../store.js';
import { h } from '../ui/dom.js';
import { tubeButton } from '../ui/components.js';
import { lazyImport } from '../ui/lazy-import.js';

const inMatch = () => !!(state.game && state.meta && state.meta.status === 'playing');
// (BUG HUNT, Dec 22: a room on its way — an INVITE LINK's JOIN, the join panel, the name page, a start's walk inside: the gift waits, never over them)
const coming = () => inMatch() || !!state.invite || state.view === 'setup' || !!document.querySelector('.rc-going, .nd-actions.is-join');
let checked = false;
export async function checkGift() {
  if (checked) return; checked = true;
  const m = loadMe();
  if (!m || !m.pid) return;
  let r; try { r = await api('profile', { action: 'giftCheck' }); } catch { return; }
  // (an old server answers only `gift`: a line of one)
  const line = r && Array.isArray(r.gifts) ? r.gifts.filter(g => g && g.id) : (r && r.gift && r.gift.id ? [{ k: '', id: r.gift.id }] : []);
  if (!line.length) return;
  while (coming()) await new Promise(ok => setTimeout(ok, 2500));
  await playLine(line, (r && r.done) || 0, m);
}

/** THE GIFT QUEUE: the line one card at a time — resolves when the last one closes (or a match stops it) */
export function playLine(line, done = 0, m = loadMe(), o = {}) {
  const total = done + line.length;
  return new Promise(resolve => {
    const next = i => {
      if (i >= line.length || (!o.preview && coming())) { resolve(i); return; }
      const g = line[i], last = i === line.length - 1;
      revealGift(g.id, m, { ...o, k: g.k, cardName: g.name, on: !!g.on, n: total > 1 ? done + i + 1 : 0, of: total, last,
        after: () => setTimeout(() => next(i + 1), 420), stop: () => resolve(i) });
    };
    next(0);
  });
}

/** the reveal itself (also the lab's preview: who = { name, lv, … }); o.n / o.of = "GIFT n OF m" in a line; o.after = the next one */
export async function revealGift(id, m = loadMe(), o = {}) {
  const [{ openFullCard }, { levelOf }, { memberLabel }] = await Promise.all([lazyImport(import('../vault/full.js'), '../vault/full.js', import.meta.url), lazyImport(import('../core/levels.js'), '../core/levels.js', import.meta.url), lazyImport(import('../core/member.js'), '../core/member.js', import.meta.url)]);
  if (!o.preview && coming()) { if (o.stop) o.stop(); return; }   // (asked again once its chunks are in: not SEEN, it plays next open)
  const p = (m && m.profile) || {};
  const head = h('div.vl-gift-head',
    o.n ? h('small.vl-gift-count', `GIFT ${o.n} OF ${o.of}`) : '',
    h('strong.vl-gift-hl', 'YOU GOT A GIFT'),
    o.cardName ? h('b.vl-gift-name', o.cardName) : h('b', h('span.vl-gift-one', 'ONE OF ONE'), h('i.vl-gift-dot', ' · '), h('span.vl-gift-yours', 'IT’S YOURS')),
    h('small.vl-gift-sub', o.cardName ? 'ONE OF ONE · FROM THE HOUSE' : 'FROM THE HOUSE'));
  if (o.n) head.dataset.gift = `${o.n}/${o.of}`;
  const more = !!(o.n && !o.last);
  let worn = !!o.on;
  const onClose = why => {
    if (why === 'forced' || why === 'replaced') { if (o.stop) o.stop(); return; }   // (not SEEN: it plays again next open)
    if (!o.preview) api('profile', { action: 'giftSeen', k: o.k || '', c: worn ? 'worn' : 'kept' }).catch(() => {});
    if (o.after) o.after();
  };
  // WEAR IT (= EQUIP IT): the vault's own equip (the server checks it is theirs — owner-only rules unchanged); then the quiet button moves the line on
  let busy = false;
  const equip = tubeButton(worn ? 'EQUIPPED ✓' : 'WEAR IT', { kind: 'main', size: 'xl', disabled: worn, cls: `vl-gift-equip${worn ? ' is-on' : ''}`, onClick: async () => {   // (already on — the owner's EQUIP FOR THEM: the same settled look as after a tap)
    if (busy || equip.classList.contains('is-on')) return;
    busy = true; equip.disabled = true; equip.firstChild.textContent = 'EQUIPPING…';
    try {
      if (!o.preview) {
        const r = await api('profile', { action: 'style', card: id });
        const me = loadMe();
        if (me && r && r.profile) { me.profile = { ...me.profile, ...r.profile }; saveMe(me); setState({ me: { pid: me.pid, profile: me.profile } }); }
      }
      worn = true;
      equip.classList.add('is-on'); equip.firstChild.textContent = 'EQUIPPED ✓';
      const x = document.querySelector('.vl-full .vl-full-x');   // (the sheet's own quiet button: LATER → NEXT GIFT › / DONE)
      if (x) x.textContent = more ? 'NEXT GIFT ›' : 'DONE';
    } catch { equip.disabled = false; equip.firstChild.textContent = 'TRY AGAIN'; }
    busy = false;
  } });
  return openFullCard(id, { name: o.name || p.n || 'MEMBER', lv: o.lv || levelOf(p.x || 0), avatar: p.a, color: p.c, at: p.at, no: memberLabel(p.mn), fd: !!p.fd, pr: !!p.pr, shape: p.es, tube: p.tb, glow: p.g, pub: p,
    head, flip: true, foot: h('div.vl-gift-foot', equip), closeWord: worn ? (more ? 'NEXT GIFT ›' : 'DONE') : 'LATER', onClose });
}
