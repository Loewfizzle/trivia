// THE SHORT PAGE's scripted /api (daily-tall.html, through its import map in js/profile/api.js's place): a daily's calls go to the page's own tiny
// server (window.__tallApi[game][action] — the server's own pure rules on a fixed test board); everything else = fake-daily-api.js.
export * from './fake-daily-api.js';
import { api as base } from './fake-daily-api.js';
export async function api(name, body = {}, o) {
  const G = name === 'daily' && window.__tallApi && window.__tallApi[body.game];
  if (G && typeof G[body.action] === 'function') { await new Promise(r => setTimeout(r, 20)); return JSON.parse(JSON.stringify(await G[body.action](body))); }
  return base(name, body, o);
}
