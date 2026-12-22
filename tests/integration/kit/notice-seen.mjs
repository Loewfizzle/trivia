// A TEST PHONE HAS SEEN THIS WEEK's NOTICE (js/ui/notice.js — the harbor kit's own rule, harbor-e2e/kit.mjs, for every other suite; THE DAILIES — BUG HUNT,
// Dec 21): from a notice's first 4 am its sheet opens ~5 s after the reveal on every fresh phone and takes the next tap — e2e-jaywalk-daily-clock red on
// the week's dates alone. The id is read from notice.js, never a date. const page = await noticeSeen(await ctx.newPage());
import { readFileSync } from 'node:fs';
export const NOTICE_ID = (/\bid: '([^']+)'/.exec(readFileSync(new URL('../../../js/ui/notice.js', import.meta.url), 'utf8')) || [])[1] || '';
export const noticeSeen = async page => { await (page.addInitScript ? page.addInitScript : page.evaluateOnNewDocument).call(page, id => { try { if (id && !localStorage.getItem('ns:notice')) localStorage.setItem('ns:notice', id); } catch { /* a page with no storage */ } }, NOTICE_ID); return page; };
