// BORDERLINE — THE QUESTIONS (docs/borderline.md "THE QUESTIONS"): PURE. The test countries of P1, right answer first; `deal` picks the stops and shuffles the four choices.
// It knows no map, no clock and no daily: a daily's (or a match's) wrapper hands in its own seed. Names = the buttons' own; `map` = the name in assets/borderline/maps.json.
const S = (key, name, countries, cities) => Object.freeze({ key, name, countries: Object.freeze([name, ...countries]), capital: cities[0], cities: Object.freeze(cities) });
export const STOPS = Object.freeze([
  S('australia', 'Australia', ['New Zealand', 'Papua New Guinea', 'Indonesia'], ['Canberra', 'Sydney', 'Melbourne', 'Perth']),
  S('brazil', 'Brazil', ['Argentina', 'Colombia', 'Peru'], ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador']),
  S('chad', 'Chad', ['Niger', 'Sudan', 'Mali'], ['N’Djamena', 'Niamey', 'Bamako', 'Khartoum']),
  S('chile', 'Chile', ['Argentina', 'Peru', 'Ecuador'], ['Santiago', 'Concepción', 'Lima', 'Buenos Aires']),
  S('japan', 'Japan', ['Philippines', 'South Korea', 'Indonesia'], ['Tokyo', 'Osaka', 'Kyoto', 'Seoul']),
  S('mongolia', 'Mongolia', ['Kazakhstan', 'Kyrgyzstan', 'Bhutan'], ['Ulaanbaatar', 'Astana', 'Almaty', 'Bishkek']),
  S('nepal', 'Nepal', ['Bhutan', 'Bangladesh', 'Myanmar'], ['Kathmandu', 'Pokhara', 'Thimphu', 'Dhaka']),
  S('norway', 'Norway', ['Sweden', 'Finland', 'Iceland'], ['Oslo', 'Bergen', 'Stockholm', 'Helsinki']),
  S('qatar', 'Qatar', ['Bahrain', 'Kuwait', 'United Arab Emirates'], ['Doha', 'Manama', 'Abu Dhabi', 'Muscat']),
  S('rwanda', 'Rwanda', ['Burundi', 'Uganda', 'Malawi'], ['Kigali', 'Kampala', 'Nairobi', 'Lilongwe']),
  S('slovenia', 'Slovenia', ['Croatia', 'Slovakia', 'Austria'], ['Ljubljana', 'Zagreb', 'Bratislava', 'Vienna']),
  S('turkey', 'Turkey', ['Greece', 'Iran', 'Syria'], ['Ankara', 'Istanbul', 'Izmir', 'Athens']),
]);
export const byKey = key => STOPS.find(s => s.key === key) || null;
/** a word → a repeatable random (xmur3 + mulberry32) */
export function rng(word) {
  let a = 1779033703 ^ word.length;
  for (let i = 0; i < word.length; i++) { a = Math.imul(a ^ word.charCodeAt(i), 3432918353); a = a << 13 | a >>> 19; }
  return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function shuffled(list, r) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** `n` stops for a seed (`first`: that country leads) → [{ key, name, capital, asks: [{ choices, right }, { choices, right }] }]: dealt like a deck, nobody twice */
export function deal(seed, n = 5, first = null) {
  const r = rng(String(seed)), deck = shuffled(STOPS, r), lead = first && byKey(first), list = lead ? [lead, ...deck.filter(s => s !== lead)] : deck;
  return list.slice(0, Math.max(1, Math.min(n, list.length))).map(s => {
    const ask = (all, right) => { const choices = shuffled(all, r); return { choices, right: choices.indexOf(right) }; };
    return { key: s.key, name: s.name, capital: s.capital, asks: [ask(s.countries, s.name), ask(s.cities, s.capital)] };
  });
}
