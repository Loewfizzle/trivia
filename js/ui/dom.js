import { settings } from '../audio/settings.js';

// Tiny DOM helpers. h('div.card.big', { onclick, dataset, style }, ...children)
// THE LOCKDOWN PASS (THE SERVER REVIEW A1 + B17): markup goes in ONLY through the code-only key `[HTML]` (a Symbol — no database value,
// JSON or string can carry one): h('i', { [HTML]: ICON }). A plain `html` key is IGNORED, and an `on…` key only takes a FUNCTION (a
// string is never an inline handler) — so a database object that lands in second place is never markup or script. Lazy chunks use
// Symbol.for('ns.html') themselves (THE STALE-MODULE RULE — no new export imported from a boot module).
export const HTML = Symbol.for('ns.html');
const DENY = new Set(['html', 'innerhtml', 'outerhtml', 'srcdoc']);
export function h(sel, props, ...children) {
  if (props == null || typeof props !== 'object' || props instanceof Node || Array.isArray(props)) {
    if (props != null) children.unshift(props);
    props = {};
  }
  const [tag, ...classes] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className += (el.className ? ' ' : '') + v;
    else if (k === 'style' && typeof v === 'object') {
      // custom properties (--x) only work through setProperty
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith('--')) el.style.setProperty(sk, sv);
        else el.style[sk] = sv;
      }
    }
    else if (k === 'dataset') { if (typeof v === 'object') Object.assign(el.dataset, v); }
    else if (/^on/i.test(k)) { if (typeof v === 'function') el.addEventListener(k.slice(2), v); }
    else if (DENY.has(k.toLowerCase())) continue;
    else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  if (props[HTML] != null) el.innerHTML = props[HTML];
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function svgEl(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstChild;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function clear(el) {
  while (el.firstChild) el.firstChild.remove();
  return el;
}

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Re-trigger a CSS animation class.
export function pulseClass(el, cls, ms) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  if (ms) setTimeout(() => el.classList.remove(cls), ms);
}

// Light haptics where supported (Android); iOS Safari has no Vibration API — skipped silently.
export function vibrate(pattern) {
  if (!settings.haptics) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; // before the first tap Chrome refuses (and logs it)
  try { navigator.vibrate && navigator.vibrate(pattern); } catch { /* unsupported */ }
}
