// THE START KEY (PHONE BEHAVIOUR — BUG HUNT, Dec 23 — docs/games/passes/phone-bug-hunt.md): a START that landed and whose ANSWER was lost, asked again. The
// phone sends the same key (`k` — js/daily/again.js) until a START is answered; the server keeps it on what that START opened. The same key on a leg nobody
// played on = that leg starts over (a new GO), nothing spent, nothing ended. Another key (a fresh page), or a leg with anything on its node = read as it
// always was: an answered START's key never comes again. The server can't check that promise, so it counts: MAX_AGAIN (THE UN-MISS).
import { ref } from './fb.js';
export { keyOf, askOf, keyed, againOf, MAX_AGAIN } from './start-ask.js';
/** nothing landed on the leg's node and nobody ended it (none yet = a START that died before writing it) */
export const untouched = (node, pid) => !node || (!!node.p && node.p !== pid) || (node.e == null && !node.c);
/** the leg's node written — never an older GO over a newer one (the first START, slow, still writing after the second one's answer) */
export const putNode = (path, node) => ref(path).transaction(cur => (cur && cur.p === node.p && Number(cur.go) > Number(node.go) ? undefined : node), undefined, false);
