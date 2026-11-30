// THIS WEEK — the tab's words (PURE — js/daily/week-tab.js draws them; tests/weekly.test.mjs)
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
/** 'w20261117' → "NOV 17 – 23" · across a month "NOV 30 – DEC 6" (its own calendar days — never the phone's zone) */
export function weekLabel(wk) {
  const m = /^w(\d{4})(\d{2})(\d{2})$/.exec(String(wk || ''));
  if (!m) return '';
  const a = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])), b = new Date(a.getTime() + 6 * 864e5);
  return `${MON[a.getUTCMonth()]} ${a.getUTCDate()} – ${a.getUTCMonth() === b.getUTCMonth() ? '' : `${MON[b.getUTCMonth()]} `}${b.getUTCDate()}`;
}
export const RACE_LINE = 'BEST 5 OF 7 DAYS · RESETS MONDAY 4 AM';
export const ordOf = n => { const t = n % 100; return `${n}${t >= 11 && t <= 13 ? 'TH' : ['TH', 'ST', 'ND', 'RD'][n % 10] || 'TH'}`; };
/** YOUR place on a closed row (PURE) */
export const youLine = mine => (mine && mine.rank ? `YOU ${ordOf(mine.rank)}` : 'NOT PLAYED');
