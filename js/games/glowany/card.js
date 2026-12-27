// GLOW WORDS ANY TIME — the pop-up's line for your best (META CARD_LINE) (docs/glow.md "ANY TIME"): "BEST 47 POINTS · 21 WORDS" once there is one — at once from this phone, then as the
// server has it. The line is there from the first frame: only its words change, nothing moves.
import { loadMe } from '../../identity.js';
import { api } from '../../profile/api.js';
import { bestOf, keepBest, subLine } from './keep.js';

const paint = b => { const el = document.querySelector('.nd-card[data-game="glowany"] .nd-pv-line'); if (el) el.textContent = subLine(b); };
export function fillCard() {
  const me = loadMe(), pid = me && me.pid; if (!pid) return;
  paint(bestOf(pid));
  api('profile', { action: 'me' }).then(r => { const now = loadMe(); if (!r || !r.stats || !now || now.pid !== pid) return; keepBest(pid, r.stats.gwa); paint(bestOf(pid)); }).catch(() => { /* the phone's own stand */ });
}
