// OVERCLOCK — THE FIRST-TIME RULES CARD (OC9 — the owner, Nov 29: "help new players"): which challenges THIS DEVICE has met (localStorage
// `oc:seen`, the types joined by spaces). Blocked storage / a private window = everything counts as new; what this page itself has shown is
// remembered for its life either way. A type is met once its challenge opened on this phone (view.js — its rules card came before it).
// The list goes to the room at a match's start (rooms/{CODE}/ocnext/{match}/new/{uid}) so the HOST decides — director.js 'ready'.
const KEY = 'oc:seen';
const here = new Set();
const read = () => { try { return new Set([...String(localStorage.getItem(KEY) || '').split(' ').filter(Boolean), ...here]); } catch { return new Set(here); } };
export const hasSeen = type => read().has(type);
export function markSeen(type) {
  const s = read();
  if (s.has(type) && here.has(type)) return;
  here.add(type);
  s.add(type);
  try { localStorage.setItem(KEY, [...s].join(' ')); } catch { /* this page's own memory */ }
}
/** the match's types this device has never met, in order, each once ('' = none) */
export const unseenOf = order => [...new Set(order || [])].filter(t => !hasSeen(t)).join(' ');
