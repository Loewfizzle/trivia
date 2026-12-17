// THE BOARD in the app (the title's third door). The hall and the scoreboard are js/board/view.js; this screen adds
// the player's own profile (their pinned row, exact ranks from the server) and the way back to the title.
import { createBoardView, isDailyLink } from './view.js';
import { setState } from '../store.js';
import { loadMe } from '../identity.js';
import { lazyImport } from '../ui/lazy-import.js';

export function createView() {
  let view = null, unsub = null, lastMe = '';
  const me = () => {
    const m = loadMe();
    return m && m.pid ? { pid: m.pid, profile: m.profile } : null;
  };
  return {
    mount(el, st) {
      // (THE BOARD TIDY, Dec 2: a route meant for the old DAILIES tab → THE DAILIES → SCORES — the board opens on THE RACE under it for the moment it takes)
      if (isDailyLink(st.boardGame) || isDailyLink(st.boardBoard)) queueMicrotask(() => setState({ view: 'title', boardGame: null, boardBoard: null, boardPeriod: null, daily: { v: 'screen', tab: 'scores' } }));
      el.classList.add('bd-screen');
      document.body.classList.add('bd-on');
      view = createBoardView({
        mode: 'app',
        me,
        ranks: async boards => (await lazyImport(import('../profile/me.js'), '../profile/me.js', import.meta.url)).myRanks(boards),
        onBack: () => { try { sessionStorage.setItem('nd:back', '1'); } catch { /* fine */ } setState({ view: 'title' }); },
        onProfile: () => setState({ view: 'profile' }),
        // (BOARD 2.0 B — a tap on a card = THE PLAYER PAGE (js/profile/player-page.js); your own card = YOUR CARD)
        onPlayer: who => lazyImport(import('../profile/player-page.js'), '../profile/player-page.js', import.meta.url).then(m => m.openPlayer(who)).catch(() => {}),
        initial: { game: st.boardGame || undefined, board: st.boardBoard || undefined, period: st.boardPeriod || undefined },
      });
      el.append(view.el);
      view.start();
      window.__board = { state: () => view.state(), pick: (g, c, p) => view.pick(g, c, p) };
      lastMe = JSON.stringify(st.me || null);
    },
    update(st) {
      const s = JSON.stringify(st.me || null);
      if (s !== lastMe) { lastMe = s; view && view.meChanged(); }
    },
    unmount() {
      document.body.classList.remove('bd-on');
      if (unsub) unsub();
      view && view.destroy();
      delete window.__board;
    },
  };
}
