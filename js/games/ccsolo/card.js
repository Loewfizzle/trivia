// COAST CLEAR ANY TIME — the pop-up's small lines (docs/coastclear.md "ANY TIME"): "12 LIGHTS · BEST 0:48" once there is a best — at once from this phone,
// then as the server has them. The line is there from the first frame: only its words change, nothing moves.
import { loadMe } from '../../identity.js';
import { api } from '../../profile/api.js';
import { bestsOf, keepBests, subLine } from './keep.js';
import { LEVELS } from './logic.js';

const paint = b => { for (const lv of Object.keys(LEVELS)) { const el = document.querySelector(`.nd-card[data-game="ccsolo"] [data-mode="${lv}"] .nd-card-sub`); if (el) el.textContent = subLine(lv, b); } };
export function fillCard() {
  const me = loadMe(), pid = me && me.pid; if (!pid) return;
  paint(bestsOf(pid));
  api('profile', { action: 'me' }).then(r => { const now = loadMe(); if (!r || !r.stats || !now || now.pid !== pid) return; keepBests(pid, r.stats.ccb); paint(bestsOf(pid)); }).catch(() => { /* the phone's own stand */ });
}
