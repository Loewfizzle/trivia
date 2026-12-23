// Keeps the screen on during games where the Screen Wake Lock API exists.
// The console's rule (app.js): a room whose game is playing, or a daily's run on the screen. HE8 — a running game may narrow it with its OWN rule
// (`gameAwake(true | false)`; `null` = back to the console's): HOLD'EM keeps the screen on only while you're SEATED in a live match — never while you
// spectate, after you leave, once it ends; a daily from its START to its finish (js/screens/daily.js).
// THE PHONE TAKES IT BACK (PHONE BEHAVIOUR — BUG HUNT, Dec 23): hidden · low battery · a refusal · a request that never answers. Asked again while the
// page is up and it is still wanted — after 1, 5, 15, then every 30 s — and at once when the page comes back. Before: only the page's return did.
let sentinel = null, heldAt = 0;
let appWants = false;
let gameWants = null;
let ask = 0, asking = false, misses = 0, timer = 0;
const ASK_MS = 5000, AGAIN_MS = [1000, 5000, 15_000, 30_000];

const wanted = () => appWants && gameWants !== false;
const can = () => typeof navigator !== 'undefined' && 'wakeLock' in navigator && document.visibilityState === 'visible';

function later() {
  clearTimeout(timer);
  if (wanted() && !sentinel && can()) timer = setTimeout(acquire, AGAIN_MS[Math.min(misses++, AGAIN_MS.length - 1)]);
}
function take(s) {
  if (!wanted() || sentinel) { s.release().catch(() => {}); return; }
  sentinel = s; heldAt = Date.now();
  s.addEventListener('release', () => { if (sentinel !== s) return; sentinel = null; if (Date.now() - heldAt > 30_000) misses = 0; later(); });
}
async function acquire() {
  clearTimeout(timer);
  if (!wanted() || sentinel || asking || !can()) return;
  const n = ++ask;
  asking = true;
  const hung = setTimeout(() => { if (n === ask && asking) { asking = false; ask++; later(); } }, ASK_MS);
  let s = null;
  try { s = await navigator.wakeLock.request('screen'); } catch { /* refused: low battery, no permission */ }
  clearTimeout(hung);
  if (s) take(s);   // (a late answer counts too: kept while still wanted, else handed back)
  if (n !== ask) return;
  asking = false;
  if (!sentinel) later();
}

function apply() {
  if (wanted()) { acquire(); return; }
  clearTimeout(timer); misses = 0;
  if (sentinel) { const s = sentinel; sentinel = null; s.release().catch(() => {}); }
}

/** the console's rule: on while a room's game plays, or a daily's run is up */
export function keepAwake(on) {
  on = !!on;
  if (on === appWants) return;
  appWants = on;
  apply();
}

/** HE8 — a game's own rule while its screen is up: true / false narrows the console's; null hands it back */
export function gameAwake(on) {
  const v = on == null ? null : !!on;
  if (v === gameWants) return;
  gameWants = v;
  apply();
}

/** (the tests: what this page wants + whether it holds a lock now) */
export const awakeState = () => ({ wanted: wanted(), held: !!sentinel, app: appWants, game: gameWants });

// The lock is dropped whenever the page is hidden; take it back on return — a request still hanging from before is no reason to wait.
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { clearTimeout(timer); return; }
  ask++; asking = false; misses = 0;
  acquire();
});
