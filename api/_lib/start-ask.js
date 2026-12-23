// THE START KEY's rules (PURE — the unit tests; the whole story + the database half: ./start-key.js)
/** the call's `k`: '<key>.<n>' — n = which ask of that START this is (js/daily/again.js counts them) → { k, n } | null */
export const keyOf = v => { const m = typeof v === 'string' && /^([a-z0-9]{8,32})(?:\.(\d{1,9}))?$/.exec(v); return m ? { k: m[1], n: Number(m[2]) || 1 } : null; };
/** a run / a try starts a leg over at most this often once that leg's GO had passed (before it nothing can have been played): the server can't tell a lost
 *  answer from a phone that says so, and each one is a leg played again from its start (THE UN-MISS). Past it: read as it always was */
export const MAX_AGAIN = 3;
/** the ask `K` of the START that opened `leg` (PURE; `kr` = the run's / the try's count so far) → 'late' (an ask OLDER than one already answered: the phone
 *  plays by the newer answer — its GO never moves under it) | 'again' (the leg starts over) | null (another START, or its three are used up) */
export function askOf(leg, K, { now, kr = 0 } = {}) {
  if (!K || !leg || leg.k !== K.k) return null;
  if (K.n <= (Number(leg.kn) || 0)) return 'late';
  return now < Number(leg.go) || (Number(kr) || 0) < MAX_AGAIN ? 'again' : null;
}
/** what a START leaves on the leg it opened */
export const keyed = K => (K ? { k: K.k, kn: K.n } : {});
/** the run's / the try's count after leg `leg` started over at `now` */
export const againOf = (leg, now, kr = 0) => (now < Number(leg.go) ? {} : { kr: (Number(kr) || 0) + 1 });
