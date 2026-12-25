// BORDERLINE — THE FINGERS ON THE MAP (docs/borderline.md "PLAYING AMERICA"): PURE. One finger AIMS (what it means is lit; lifting it places), two fingers PINCH (the lens opens round
// their middle and stays), and nothing is ever placed until every finger is up and a new one comes. The same in THE OPEN BOX (the Northeast's), with a zoom of its own. The stage hands in what the phone said; this says what it means.
/** how near the map comes: while one finger rests on it · once two have opened it */
export const LENS = 1.8, ZOOM = 2, REST = 170;
/** THE BOX (the Northeast's): how long it grows + shrinks · how long a state that was placed in it stands there before it goes by itself */
export const GROW = 250, STAND = 400;
/** a pinch that opened it this far stays open; one that closed it this far shuts it */
const OPENS = 1.18, SHUTS = 1.72;
export function createFingers() {
  const down = new Map(), F = {
    /** the lens is open and stays (a pinch) · its place on the page · how near a pinch wants it · `near`: how near it IS (the stage says so: a pinch goes on from there) */
    open: false, x: 0, y: 0, k: 1, near: 1,
    /** the one finger that aims: { id, x, y, since, main (it came down on the big map), zooms (there, or in the open box: resting, it brings the map nearer) } or null */
    aim: null, blocked: false, pinch: null,
    /** a finger comes down: `on` = 'map' (the big one), 'side' (Alaska, Hawaii), 'sheet' (in the open box), 'off' (a button, the header, a box that is still moving), 'box' (the small box) → true: THE BOX OPENS.
     *  That first touch only opens it, whatever it turns into (a tap, a hold, a pinch): nothing it does is meant until every finger is up. `spot`: the Northeast's place on the big map, while that is not zoomed:
     *  two fingers with their middle in it open the box too */
    down(id, x, y, at, on = 'map', first = false, spot = null) {
      if (first) F.clear();      // (the phone's own first finger: whatever was left over from before is gone)
      const opens = on === 'box' && !down.size && !F.blocked; down.set(id, { x, y, on }); if (down.size > 1 || on === 'box' || on === 'off') { F.aim = null; F.blocked = true; } if (opens) { F.shut(); return true; }
      if (down.size === 1 && !F.blocked) F.aim = { id, x, y, since: at, main: on === 'map', zooms: on === 'map' || on === 'sheet' };
      if (down.size === 2) { const [a, b] = [...down.values()], x_ = (a.x + b.x) / 2, y_ = (a.y + b.y) / 2; if (spot && a.on !== 'off' && b.on !== 'off' && x_ >= spot.x && x_ <= spot.x + spot.w && y_ >= spot.y && y_ <= spot.y + spot.h) { F.shut(); return true; } if (a.on === b.on && (a.on === 'map' || a.on === 'sheet')) { F.pinch = { d: Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)), from: F.open ? ZOOM : F.near }; if (!F.open) { F.x = x_; F.y = y_; } F.k = F.pinch.from; } }
      if (down.size > 2) end(); return false;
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
    /** how near the map should be at `now` */
    want(now, calm = false) { return F.pinch ? (calm ? (opened() ? ZOOM : 1) : F.k) : F.open ? ZOOM : F.aim && F.aim.zooms && now - F.aim.since > REST ? LENS : 1; },
    count: () => down.size,
  };
  /** the pinch is over: open or shut, never half way */
  const opened = () => F.k > (F.open ? SHUTS : Math.max(OPENS, F.pinch.from * 1.08));
  function end() { if (!F.pinch) return; F.open = opened(); F.pinch = null; F.k = F.open ? ZOOM : 1; }
  return F;
}
/** THE BOX OF THE NORTHEAST, open or shut (docs/borderline.md "PLAYING AMERICA"). It never opens by itself. `leg(now)` = how far the way it is on has gone (0 … 1); the stage draws it */
export function createBox(calm = false) {
  let at = -1e9, due = 0; const B = {
    on: false,
    leg: now => (calm ? 1 : Math.max(0, Math.min(1, (now - at) / GROW))),
    /** it stands open: fingers mean something in it */
    ready: now => B.on && B.leg(now) >= 1,
    open(now) { if (B.on) return false; B.on = true; at = now; due = 0; return true; },
    shut(now) { if (!B.on) return false; B.on = false; at = now; due = 0; return true; },
    /** something was tapped in it: a state placed (or two changed places) stands a moment, then the box goes; a lifted one keeps it open */
    did(what, now) { if (B.on && what) due = what === 'lift' ? 0 : now + STAND; },
    /** the player goes on in it (a name chosen in the panel): it stays */
    stay() { due = 0; },
    /** once a frame → true: it is time to go (never under a finger) */
    goes: (now, busy) => B.on && due > 0 && now >= due && !busy,
    /** shut, at once (another size, the page is left, a new run) */
    clear() { B.on = false; at = -1e9; due = 0; },
  }; return B;
}
