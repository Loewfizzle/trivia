// BORDERLINE — THE FINGERS ON THE MAP (docs/borderline.md "PLAYING AMERICA"): PURE. One finger AIMS (what it means is lit; lifting it places), two fingers PINCH (the lens opens round
// their middle and stays), and nothing is ever placed until every finger is up and a new one comes. The stage hands in what the phone said; this says what it means.
/** how near the map comes: while one finger rests on it · once two have opened it */
export const LENS = 1.8, ZOOM = 2, REST = 170;
/** a pinch that opened it this far stays open; one that closed it this far shuts it */
const OPENS = 1.18, SHUTS = 1.72;
export function createFingers() {
  const down = new Map(), F = {
    /** the lens is open and stays (a pinch) · its place on the page · how near a pinch wants it · `near`: how near it IS (the stage says so: a pinch goes on from there) */
    open: false, x: 0, y: 0, k: 1, near: 1,
    /** the one finger that aims: { id, x, y, since, main (it came down on the big map) } or null */
    aim: null, blocked: false, pinch: null,
    /** a finger comes down: `on` = 'map' (the big one), 'side' (the Northeast's box, Alaska, Hawaii), 'off' (a button, the header) */
    down(id, x, y, at, on = 'map', first = false) {
      if (first) F.clear();      // (the phone's own first finger: whatever was left over from before is gone)
      down.set(id, { x, y, on }); if (down.size > 1) { F.aim = null; F.blocked = true; }
      if (down.size === 1 && !F.blocked && on !== 'off') F.aim = { id, x, y, since: at, main: on === 'map' };
      if (down.size === 2) { const [a, b] = [...down.values()], x_ = (a.x + b.x) / 2, y_ = (a.y + b.y) / 2; if (a.on === 'map' && b.on === 'map') { F.pinch = { d: Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)), from: F.open ? ZOOM : F.near }; if (!F.open) { F.x = x_; F.y = y_; } F.k = F.pinch.from; } }
      if (down.size > 2) end();
    },
    move(id, x, y) {
      const p = down.get(id); if (!p) return; p.x = x; p.y = y; if (F.aim && F.aim.id === id) { F.aim.x = x; F.aim.y = y; }
      if (F.pinch) { const [a, b] = [...down.values()]; F.k = Math.max(1, Math.min(ZOOM, F.pinch.from * Math.hypot(a.x - b.x, a.y - b.y) / F.pinch.d)); }
    },
    /** a finger is gone (`ok`: lifted, not taken away by the phone) → true: it aimed, and what it aimed at is meant */
    up(id, ok = true) {
      if (!down.has(id)) return false; const aimed = !!F.aim && F.aim.id === id; if (F.pinch) end(); down.delete(id); if (aimed) F.aim = null; if (!down.size) F.blocked = false; return aimed && ok;
    },
    /** the lens shuts (a state is placed, zero, another size, the page is left) */
    shut() { F.open = false; F.pinch = null; F.k = 1; },
    /** no finger is on the page any more */
    clear() { down.clear(); F.aim = null; F.blocked = false; if (F.pinch) end(); },
    /** how near the map should be at `now`, and is only the big map meant */
    want(now, calm = false) { return F.pinch ? (calm ? (opened() ? ZOOM : 1) : F.k) : F.open ? ZOOM : F.aim && F.aim.main && now - F.aim.since > REST ? LENS : 1; },
    count: () => down.size,
  };
  /** the pinch is over: open or shut, never half way */
  const opened = () => F.k > (F.open ? SHUTS : Math.max(OPENS, F.pinch.from * 1.08));
  function end() { if (!F.pinch) return; F.open = opened(); F.pinch = null; F.k = F.open ? ZOOM : 1; }
  return F;
}
