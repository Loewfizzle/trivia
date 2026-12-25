// BORDERLINE — THE CREDITS (docs/borderline.md "THE LAB"; DAILY B): served to the site's ☰ CREDITS (js/ui/credits.js — shown once its daily is live: its `game`); the lab's own line says the same.
const row = (title, by, licence, link) => Object.freeze({ game: 'borderline', group: 'BORDERLINE', title, by, licence, ...(link ? { link } : {}) });
export const BORDERLINE_CREDITS = Object.freeze([
  row('The borders + the cities', 'Made with Natural Earth; five small cities from the U.S. Census Bureau', 'Public domain', 'https://www.naturalearthdata.com/'),
  row('The city lights: Black Marble 2016', 'NASA Earth Observatory', 'Public domain (a US Government work)', 'https://earthobservatory.nasa.gov/'),
  row('The hills', 'Imagery by Jesse Allen, NASA’s Earth Observatory, using data from the General Bathymetric Chart of the Oceans (GEBCO) produced by the British Oceanographic Data Centre', 'Free to use with this credit', 'https://www.gebco.net/'),
  row('The sounds', 'Sound effects generated with ElevenLabs', 'Generated on a paid ElevenLabs plan (commercial licence), credited as a courtesy'),
]);
