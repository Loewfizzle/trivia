// BREACH — THE CREDITS (P3 — docs/breach.md "THE WIN" + "THE SOUND"; P4b): what a licence asks to be credited WHERE IT IS SERVED (a *.md never
// deploys — .vercelignore): P4b MOVED them from the lab's TUNE to the site's ☰ CREDITS (ui/credits.js — shown once BREACH's daily is live: its
// `game`). GENERIC on purpose (THE PUBLIC REPO RULE): no place, no scene id, no coordinate. { game, group, title, by, licence, link? }
export const BREACH_CREDITS = Object.freeze([
  Object.freeze({ group: 'BREACH', title: 'The secret files — satellite pictures', by: 'Contains modified Copernicus Sentinel data (2024, 2026)', licence: 'Copernicus Sentinel Data Open Licence (free + open, attribution required)', link: 'https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice' }),
  Object.freeze({ group: 'BREACH', title: 'The secret files — a picture from orbit', by: 'NASA ISS imagery (public domain)', licence: 'Public domain (a US Government work)' }),
  Object.freeze({ group: 'BREACH', title: 'The secret files — aerial pictures', by: 'USDA Farm Service Agency (NAIP) / USGS The National Map', licence: 'Public domain (a US Government work)' }),
  Object.freeze({ group: 'BREACH', title: 'The room, the terminal’s moments + the drone', by: 'Sound effects generated with ElevenLabs', licence: 'Generated on a paid ElevenLabs plan (commercial licence) — credited as a courtesy' }),
  Object.freeze({ group: 'BREACH', title: 'The intro + the card IT SEES YOU', by: 'Made for NEON SPEAKEASY with Grok Imagine (xAI)', licence: 'AI-generated — made for NEON SPEAKEASY' }),
  Object.freeze({ group: 'BREACH', title: 'The terminal’s letters — VT323', by: 'Peter Hull (baked into the rendered picture — the font file is not shipped)', licence: 'SIL Open Font License 1.1', link: 'https://fonts.google.com/specimen/VT323' }),
].map(c => Object.freeze({ game: 'breach', ...c })));
