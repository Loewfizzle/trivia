// BORDERLINE — THE 50 STATES, WHAT THEY ARE MIXED UP WITH (docs/borderline.md "THE 50 STATES"): PURE data, the owner's own list. One row a state: [its key, the three wrong names it is asked with, who shares a border with it].
// The borders count the two corners as well (Arizona + Colorado, New Mexico + Utah) and Delaware + New Jersey, who meet in the water: the map's own borders (usa.bin) are lines on land and miss them (tests/borderline-states.test.mjs holds the rest against the map).
const ROWS = [
  ['AL', 'MS GA LA', 'FL GA MS TN'], ['AK', 'HI WA MT', ''], ['AZ', 'NM UT NV', 'CA CO NV NM UT'], ['AR', 'LA MO AL', 'LA MS MO OK TN TX'], ['CA', 'OR NV WA', 'AZ NV OR'],
  ['CO', 'WY UT KS', 'AZ KS NE NM OK UT WY'], ['CT', 'RI MA NJ', 'MA NY RI'], ['DE', 'MD NJ RI', 'MD NJ PA'], ['FL', 'GA AL LA', 'AL GA'], ['GA', 'AL SC MS', 'AL FL NC SC TN'],
  ['HI', 'AK FL CA', ''], ['ID', 'MT OR WY', 'MT NV OR UT WA WY'], ['IL', 'IN IA MO', 'IN IA KY MO WI'], ['IN', 'IL OH KY', 'IL KY MI OH'], ['IA', 'NE MO IL', 'IL MN MO NE SD WI'],
  ['KS', 'NE OK CO', 'CO MO NE OK'], ['KY', 'TN VA IN', 'IL IN MO OH TN VA WV'], ['LA', 'MS AR AL', 'AR MS TX'], ['ME', 'NH VT NY', 'NH'], ['MD', 'DE WV NJ', 'DE PA VA WV'],
  ['MA', 'CT NH RI', 'CT NH NY RI VT'], ['MI', 'WI OH MN', 'IN OH WI'], ['MN', 'WI ND MI', 'IA ND SD WI'], ['MS', 'AL LA TN', 'AL AR LA TN'], ['MO', 'AR IL KS', 'AR IL IA KS KY NE OK TN'],
  ['MT', 'WY ND ID', 'ID ND SD WY'], ['NE', 'KS SD IA', 'CO IA KS MO SD WY'], ['NV', 'UT AZ OR', 'AZ CA ID OR UT'], ['NH', 'VT ME MA', 'ME MA VT'], ['NJ', 'DE CT MD', 'DE NY PA'],
  ['NM', 'AZ CO UT', 'AZ CO OK TX UT'], ['NY', 'PA OH MA', 'CT MA NJ PA VT'], ['NC', 'SC VA TN', 'GA SC TN VA'], ['ND', 'SD MT NE', 'MN MT SD'], ['OH', 'IN PA IL', 'IN KY MI PA WV'],
  ['OK', 'KS AR NE', 'AR CO KS MO NM TX'], ['OR', 'WA ID NV', 'CA ID NV WA'], ['PA', 'NY OH WV', 'DE MD NJ NY OH WV'], ['RI', 'CT DE MA', 'CT MA'], ['SC', 'NC GA VA', 'GA NC'],
  ['SD', 'ND NE WY', 'IA MN MT NE ND WY'], ['TN', 'KY NC AR', 'AL AR GA KY MS MO NC VA'], ['TX', 'NM OK LA', 'AR LA NM OK'], ['UT', 'CO NV WY', 'AZ CO ID NV NM WY'], ['VT', 'NH MA CT', 'MA NH NY'],
  ['VA', 'NC WV KY', 'KY MD NC TN WV'], ['WA', 'OR ID MT', 'ID OR'], ['WV', 'VA KY PA', 'KY MD OH PA VA'], ['WI', 'MN MI IA', 'IL IA MI MN'], ['WY', 'CO UT SD', 'CO ID MT NE SD UT'],
];
const keys = w => Object.freeze(w ? w.split(' ') : []);
/** state → the three it is asked with · state → who touches it */
export const WRONG = Object.freeze(Object.fromEntries(ROWS.map(([k, w]) => [k, keys(w)]))), BESIDE = Object.freeze(Object.fromEntries(ROWS.map(([k, , b]) => [k, keys(b)])));
