// GLOW WORDS DAILY B — the look preview's database (tests/integration/glow-preview.html): fake-firebase.js, with `set` HEARD — the run's word
// chunks + its `e` reach the page's local judge (window.__gwSet), so the preview's FINISH judges the words the screen really sent.
export * from './fake-firebase.js';
export const set = (r, v) => { try { if (typeof window !== 'undefined' && window.__gwSet) window.__gwSet(r && r.path, v); } catch { /* the preview's own */ } return Promise.resolve(); };
