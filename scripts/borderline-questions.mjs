// BORDERLINE — THE WHOLE TABLE, PRINTED (docs/borderline-questions.md, for the owner to read): node scripts/borderline-questions.mjs   (js/games/borderline/countries.js + states.js are the source)
import { writeFileSync } from 'node:fs';
import { STATES } from '../js/games/borderline/states.js';
import { STOPS, GROUPS, TIERS } from '../js/games/borderline/questions.js';
import { WRONG } from '../js/games/borderline/state-names.js';
const row = a => `| ${a.join(' | ')} |`, table = (head, rows) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n'), nameOf = t => (STATES.find(s => s.key === (t.key || t)) || t).name;
const out = `# BORDERLINE — every question (GENERATED: \`node scripts/borderline-questions.mjs\`)

1 = nearly everybody knows it · 5 = hardly anybody. The ratings are Claude's own guess: change any number, name or city in \`js/games/borderline/states.js\` or \`js/games/borderline/countries.js\` and print again.

## America: the fifty states

FIND = finding it on a map without names. CAPITAL = naming its capital. The three wrong answers are real cities of the same state.

${table(['State', 'Capital', 'The three wrong answers', 'Find', 'Capital'], STATES.map(s => [s.name, `**${s.capital}**`, s.cities.slice(1).join(', '), s.find, s.cap]))}

A run takes one state from each of these five groups (both ratings together), then asks the five from the easiest to find to the hardest; their capitals from the easiest to the hardest.

${TIERS.map((T, i) => `${i + 1}. ${T.map(nameOf).join(', ')}`).join('\n')}

## THE 50 STATES: the round

A state lights up on the map: name it from four, then its capital from four (the three wrong cities are the ones above). A round takes one state from each of the five groups, from the easiest to the hardest. No two of a round touch, and none is an answer in another one's question.

${table(['State', 'The three wrong states'], STATES.map(s => [s.name, WRONG[s.key].map(nameOf).join(', ')]))}

## The world: ${STOPS.length} countries

NAME = naming the country from its shape and its place. CAPITAL = naming its capital. The three wrong cities: the country's own big cities first, then capitals nearby.

A run takes one country from each of the five groups, from the easiest to the hardest. None of the five touches another, and none is an answer in another one's question.

${GROUPS.map((G, i) => `### Group ${i + 1}${['  (the easiest)', '', '', '', '  (the hardest)'][i]}: ${G.length} countries\n\n${table(['Country', 'The three wrong countries', 'Capital', 'The three wrong cities', 'Name', 'Capital'], [...G].sort((a, b) => a.find + a.cap - b.find - b.cap || (a.name < b.name ? -1 : 1)).map(s => [s.name, s.countries.slice(1).join(', '), `**${s.capital}**`, s.cities.slice(1).join(', '), s.find, s.cap]))}`).join('\n\n')}
`;
writeFileSync(new URL('../docs/borderline-questions.md', import.meta.url), out); console.log(`${STATES.length} states, ${STOPS.length} countries -> docs/borderline-questions.md`);
