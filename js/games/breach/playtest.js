// BREACH — THE PLAYTEST LINK (P3c — /breach-test; docs/breach.md "THE PLAYTEST"): the real game (lab.js in its playtest mode — the same
// code + rules: 15 layers, the tap clock, one life, THE GRACE, all the sound, the room) for the owner's friends to tune the difficulty.
// Unlimited runs, nothing saved, results shared by SCREENSHOT; no TUNE / NEW CODE / WIN NOW / file; never a secret file. Linked from
// nowhere (noindex). THE ONE FLAG below turns the page off — a plain CLOSED screen, nothing of the game loaded: **P4b: false from BREACH's
// go-live** (its switch day's 4 am — js/core/alt-pairs.js#BREACH_SWITCH: the daily replaces the playtest; docs/breach.md). This module is the
// page's gate: it loads the game only while the flag is open.
import { turnAt } from '../../core/week.js';
import { BREACH_SWITCH } from '../../core/alt-pairs.js';

/** THE ONE FLAG (the owner: one config flag turns the page off) — P4b: open until BREACH's go-live (the switch day's 4 am New York), CLOSED from it */
export const PLAYTEST_OPEN = !BREACH_SWITCH || Date.now() < turnAt(BREACH_SWITCH);

const app = document.getElementById('app');
if (document.documentElement.dataset.page === 'test' && app) {
  if (!PLAYTEST_OPEN) {
    app.replaceChildren();
    const p = document.createElement('p'); p.className = 'br-wait br-closed'; p.textContent = 'CLOSED'; app.append(p);
    document.body.dataset.closed = '1';
  } else {
    // (a classic module script, not an import(): the game module runs as the page's own — the same file the lab loads)
    const s = document.createElement('script'); s.type = 'module'; s.src = new URL('./lab.js', import.meta.url).href;
    s.onerror = () => { const w = app.querySelector('.br-wait'); if (w) w.textContent = 'Can’t open the playtest — check the connection, then reload.'; };
    document.body.append(s);
  }
}
