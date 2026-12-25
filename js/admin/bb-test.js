// /admin's BOT BLITZ TEST card (P4D — docs/botblitz.md "THE PRIVATE TEST"): MAKE LINK · COPY LINK · TURN OFF · the friends who are in, each with REMOVE · a line per player · SAVE TEST RUNS.
// For the owner alone (api/admin.js checks); the secret is never written on the page, only into the clipboard.
import { h } from '../ui/dom.js';
import { tubeButton } from '../ui/components.js';
import { toast } from '../ui/toast.js';

const BASE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.origin : 'https://www.neonspeakeasy.com';
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`, many = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
const day = at => new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).toUpperCase();

/** call(action, body) · confirmBtn(label, onConfirm, cls) = admin.js's own */
export function bbTest({ call, confirmBtn, audit, count }) {
  const box = h('div.ad-bb', h('p.ad-dim', 'Loading…')); let file = null;
  const small = (label, onClick, kind = 'secondary') => tubeButton(label, { kind, size: 'sm', cls: 'ad-btn', onClick });
  const act = (a, said, body) => async () => { const r = await call(a, body); paint(r.test); toast(said); audit(); };
  const copy = async link => { try { await navigator.clipboard.writeText(`${BASE}/#test=${link}`); toast('Link copied'); } catch { toast('This browser won’t copy — tap again', 'err'); } };

  function paint(t) {
    count(t.friends.length); const on = !!t.link;
    box.replaceChildren(...[
      h('p.ad-bb-state', h('b', { class: on ? 'is-open' : 'is-closed' }, on ? 'THE LINK IS ON' : 'NO LINK'), h('span.ad-dim', on ? `${many(t.left, 'place')} left on it` : 'Friends come in by a link only.')),
      h('div.ad-row', on ? small('COPY LINK', () => copy(t.link), 'main') : small('MAKE LINK', act('bbTestMake', 'New link made — COPY LINK'), 'main'),
        on ? confirmBtn('MAKE A NEW LINK', act('bbTestMake', 'New link made. The old one is dead.')) : null, on || t.friends.length ? confirmBtn('TURN OFF', act('bbTestOff', 'Off: the link and all testers'), 'is-danger') : null),
      h('h3.ad-h3', 'FRIENDS WHO ARE IN'),
      t.friends.length ? h('ul.ad-bb-l', ...t.friends.map(f => h('li', h('span.ad-bb-n', h('b', f.nm), h('small', `in since ${day(f.at)}`)), confirmBtn('REMOVE', act('bbTestRemove', `${f.nm} is out. The link is dead too.`, { pid: f.pid }), 'is-danger')))) : h('p.ad-dim', 'Nobody yet.'),
      t.friends.length ? h('p.ad-dim', 'REMOVE also kills the link, or your friend could come back as a new player. The others stay in.') : null,
      h('h3.ad-h3', 'THE RUNS'),
      t.lines.length ? h('ul.ad-bb-l', ...t.lines.map(l => h('li', h('span.ad-bb-n', h('b', l.me ? `${l.nm} (you)` : `${l.nm} · ${l.id}`), h('small', many(l.runs, 'run'), l.left ? ` · ${l.left} left early` : '', l.runs ? ` · typical ${clock(l.typ)} · best ${clock(l.best)}` : ''),
        l.top || l.ends ? h('small', [l.top ? `best score ${l.top.toLocaleString('en-US')}` : '', l.ends ? `ended most by: ${l.ends[0]} (${l.ends[1]})` : ''].filter(Boolean).join(' · ')) : null)))) : h('p.ad-dim', 'No runs yet.'),
      saver()].filter(Boolean));
  }
  /** the file: page by page from the server, joined here · its own second tap (a phone shares a file only right after a tap) */
  function saver() {
    const line = h('span.ad-dim', 'Every run with its steering, kept 30 days. Names are in the file: don’t post it.'), row = h('div.ad-row');
    const ready = () => { row.replaceChildren(small(`SAVE THE FILE · ${file.n} RUNS`, give, 'main'), line); };
    const load = small('SAVE TEST RUNS', async () => {
      load.disabled = true;
      try {
        const rows = []; let at = 0, of = 0; do { const { kept } = await call('bbKept', { at }); rows.push(...kept.rows); at = kept.next; of = kept.of; line.textContent = `Loading ${rows.length} of ${of} …`; } while (at != null);
        if (!rows.length) { line.textContent = 'No runs yet.'; return; }
        const now = new Date(), name = `bot-blitz-test-runs-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.json`;
        file = { n: rows.length, name, text: JSON.stringify({ game: 'botblitz', v: 1, at: now.getTime(), rows }) }; line.textContent = `Ready: ${(file.text.length / 1e6).toFixed(1)} MB`; ready();
      } catch (e) { line.textContent = `Couldn’t load: ${(e && e.message) || e}`; } finally { load.disabled = false; }
    });
    row.append(load, line); if (file) ready(); return row;
  }
  async function give() {
    const f = new File([file.text], file.name, { type: 'application/json' });
    if (navigator.maxTouchPoints > 0 && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const url = URL.createObjectURL(f), a = h('a', { href: url, download: file.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  const load = async () => { file = null; try { paint((await call('bbTest')).test); } catch (e) { box.replaceChildren(h('p.ad-dim', `Couldn’t load: ${(e && e.message) || e}`)); } };
  return { el: box, load };
}
