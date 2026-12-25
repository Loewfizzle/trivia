// BORDERLINE — HOW TO PLAY (js/ui/help.js: a game being built gives its own words).
import { h } from '../../../ui/dom.js';
const list = l => h('ul.help-list', l.map(t => h('li', t))), part = (t, l) => h('section.help-section', h('h3.help-h', t), list(l));
export const rulesOf = () => [
  h('p.help-goal', 'Twenty questions about the map. Most right answers win.'),
  part('THE WORLD', ['The globe stops at a country. Name it: 10 seconds.', 'Then name its capital: 8 seconds. Five countries.']),
  part('AMERICA', ['Tap five states on the map: 45 seconds for all five. Hold or pinch to zoom.', 'LOCK IN when all five are placed. Then name their capitals.']),
  part('TOGETHER', ['Everyone gets the same question at the same moment.', 'The squares on top show who has locked in, never what they picked.', 'Time only counts when two players have the same score.', 'On the map, the last one still placing gets 10 seconds, or 15 with two players.']),
];
