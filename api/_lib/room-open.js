// THE HARDENING PASS — B6 THE HOST TICKET (THE SERVER REVIEW, Dec 12: "one visitor can hold every room word — 300 rooms in ONE write, no cap; the
// same uid rests every word for 24 h"; and every HOST tap read hush/ WHOLE): a phone about to open a room asks HERE (/api/profile { action:
// 'roomOpen', kind: 'word' | 'solo', not?: [codes it just lost] } — no new function, the count stays 8). The server:
//   · BUDGETS the open by the uid AND the caller's ADDRESS (peppered hash — a fresh anonymous uid is not a fresh budget): OPEN_LIMITS;
//   · PICKS the code itself — a free hush word (no room on it, not resting — the free ones first, then the longest-rested: core/hush.js), or a
//     solo room's random non-word code — so no phone reads hush/ whole any more;
//   · writes the TICKET hosting/{uid} = { c: CODE, at } (server-only). The rules take a NEW room's meta only for the ticket's code, while it is
//     10 minutes fresh (database.rules.json rooms/$code/meta) — ONE ticket a uid: one room a uid at a time; 300 rooms in one write → refused.
// THE RULES-LAG: on the rules before the publish the meta create still works without a ticket (the phone's old path stays its fallback when
// /api can't be reached); on the new ones a room opens only through here.
import { readFileSync } from 'node:fs';
import { ref, val, fb } from './fb.js';
import { take } from './limit.js';
import { addrHash, isLoopbackAddr } from './seen-pure.js';
import { OPEN_LIMITS } from './room-join-pure.js';
import { hushCandidates, staleHush } from '../../js/core/hush.js';
import { soloCode } from '../../js/core/room-logic.js';

const keyOf = s => String(s).replace(/[.#$[\]/]/g, '_');
let WORDS = null;
const words = () => WORDS || (WORDS = JSON.parse(readFileSync(new URL('../../data/hushwords.json', import.meta.url), 'utf8')));
// (hush/ read fresh on every open — small (a word's rest a few dozen bytes; resting one needs a room this uid opened through a ticket) and every
//  open is budgeted; the opening phone no longer reads it at all)
async function hushNow(now) {
  const v = (await val('hush')) || {};
  // (the hush/ entries past their 24 h rest are no use to anyone — the server sweeps a few here, as the opening phone used to)
  const old = staleHush(v, now, 50);
  if (old.length) ref().update(Object.fromEntries(old.map(w => [`hush/${w}`, null]))).catch(() => {});
  return v;
}

export async function roomOpen(uid, body, ip = '', now = Date.now()) {
  const kind = body && body.kind === 'solo' ? 'solo' : 'word';
  const h = isLoopbackAddr(ip) ? '' : addrHash(ip, fb().pepper);   // (the machine itself — the emulators, the test runs — is never an address budget)
  const slow = { ok: false, code: 'slow_down', retryAfter: 60_000 };
  if (!(await take(`ro_${keyOf(uid)}`, OPEN_LIMITS.uid.max, OPEN_LIMITS.uid.windowMs, now))) return slow;
  if (h && !(await take(`roa_${h}`, OPEN_LIMITS.addr.max, OPEN_LIMITS.addr.windowMs, now))) return slow;
  const not = new Set(Array.isArray(body && body.not) ? body.not.filter(c => typeof c === 'string' && /^[A-Z]{4}$/.test(c)).slice(0, 12) : []);
  const W = words();
  const hush = kind === 'solo' ? {} : await hushNow(now);
  const cands = kind === 'solo' ? Array.from({ length: 8 }, () => soloCode(W)) : hushCandidates(W, hush, now, { tried: not }).slice(0, 30);
  for (const c of cands) {
    if (not.has(c)) continue;
    if ((await val(`rooms/${c}/meta/hostId`)) != null) continue;   // (a room stands on it — the create-only write would refuse anyway)
    await ref(`hosting/${keyOf(uid)}`).set({ c, at: now });
    return { ok: true, code: c };
  }
  return { ok: false, code: 'no_word' };
}
