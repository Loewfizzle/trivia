// BORDERLINE — THE WHOLE TABLE, PRINTED (docs/borderline-questions.md, for the owner to read): node scripts/borderline-questions.mjs   (js/games/borderline/questions.js + states.js are the source)
import { writeFileSync } from 'node:fs';
import { STATES } from '../js/games/borderline/states.js';
import { STOPS, TIERS } from '../js/games/borderline/questions.js';
const row = a => `| ${a.join(' | ')} |`, table = (head, rows) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n'), nameOf = t => (STATES.find(s => s.key === (t.key || t)) || t).name;
const out = `# BORDERLINE — every question (GENERATED: \`node scripts/borderline-questions.mjs\`)

1 = nearly everybody knows it · 5 = hardly anybody. The ratings are Claude's own guess: change any number (or city) in \`js/games/borderline/states.js\` and print again.

## America: the fifty states

FIND = finding it on a map without names. CAPITAL = naming its capital. The three wrong answers are real cities of the same state.

${table(['State', 'Capital', 'The three wrong answers', 'Find', 'Capital'], STATES.map(s => [s.name, `**${s.capital}**`, s.cities.slice(1).join(', '), s.find, s.cap]))}

A run takes one state from each of these five groups (both ratings together), then asks the five from the easiest to find to the hardest; their capitals from the easiest to the hardest.

${TIERS.map((T, i) => `${i + 1}. ${T.map(nameOf).join(', ')}`).join('\n')}

## The world: the twelve test countries

${table(['Country', 'The three wrong countries', 'Capital', 'The three wrong cities', 'How hard'], STOPS.map(s => [s.name, s.countries.slice(1).join(', '), `**${s.capital}**`, s.cities.slice(1).join(', '), s.hard]))}
`;
writeFileSync(new URL('../docs/borderline-questions.md', import.meta.url), out); console.log(`${STATES.length} states, ${STOPS.length} countries -> docs/borderline-questions.md`);
