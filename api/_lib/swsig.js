// SIDEWAYS FIX A — THE SCRIPT'S SIGNATURE LOG (the review's M1 (b); the owner, Dec 9: "LOG it on every judged run for a week — NO enforcement
// yet"). api/report.js#credit writes one row a counted SIDEWAYS run of 40+ corners (its judge's ACE-AGREE / ACE-WANT — js/games/sideways/
// signature.js); /admin → SIDEWAYS SIGNATURES lists them (api/admin.js 'swSig' — owner-only). SERVER-ONLY: the rules' root is closed, no
// client reads or writes swsig/. A DURABLE node (api/_lib/backup-pure.js) — the week's measure survives a restore; rows past KEEP_MS go at the
// owner's next read. Nothing here is ever paid, held or ranked on.
import { ref, val } from './fb.js';
import { heldId } from '../../js/core/match-report.js';
import { sigFlag } from '../../js/games/sideways/signature.js';

export const KEEP_MS = 21 * 24 * 3600 * 1000;
/** a counted match's signatures (ex.sig — { uid: { c, p, rs, n, a, w } }) → swsig/{key_pid} (once each: a resend finds its row) · never throws */
export async function recordSig({ key, ex, pids, at, now }) {
  const sig = (ex && ex.sig) || {};
  await Promise.all(Object.entries(sig).map(async ([u, g]) => {
    const pid = pids[u];
    if (!pid || !g) return;
    const name = await val(`profiles/${pid}/n`).catch(() => null);
    await ref(`swsig/${heldId(key, pid)}`).transaction(cur => cur || {
      pid, nm: String(name || '?').slice(0, 24), key, at: Math.min(Number(at) || now, now), so: ex.solo ? 1 : 0,
      c: Math.floor(Number(g.c) || 0), p: Math.floor(Number(g.p) || 0), rs: String(g.rs || '').slice(0, 4), n: Math.floor(Number(g.n) || 0), a: Math.floor(Number(g.a) || 0), w: Math.floor(Number(g.w) || 0),
      ...(sigFlag(Number(g.c) || 0, g) ? { fl: 1 } : {}),
    });
  })).catch(e => console.warn('swsig', key, (e && e.message) || e));
}
/** the owner's list: newest first (≤ 300) + the week's summary; rows older than KEEP_MS are removed */
export async function sigList(now = Date.now()) {
  const all = (await val('swsig')) || {}, old = {}, rows = [];
  for (const [id, x] of Object.entries(all)) { if (!x || !(x.at > now - KEEP_MS)) old[`swsig/${id}`] = null; else rows.push({ id, ...x }); }
  if (Object.keys(old).length) await ref('/').update(old).catch(() => {});
  rows.sort((a, b) => (b.at || 0) - (a.at || 0));
  const wk = rows.filter(x => x.at > now - 7 * 24 * 3600 * 1000);
  const pctl = (arr, p) => { const s = [...arr].sort((q, r) => q - r); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : null; };
  return {
    rows: rows.slice(0, 300),
    week: { runs: wk.length, players: new Set(wk.map(x => x.pid)).size, flagged: wk.filter(x => x.fl).length,
      a: [pctl(wk.map(x => x.a), 0.5), pctl(wk.map(x => x.a), 0.9), wk.length ? Math.max(...wk.map(x => x.a)) : null],
      w: [pctl(wk.map(x => x.w), 0.5), pctl(wk.map(x => x.w), 0.9), wk.length ? Math.max(...wk.map(x => x.w)) : null] },
  };
}
