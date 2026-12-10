// GLOW WORDS — THE BLOCKLIST (DAILY A — docs/glow.md "THE WORD LIST"; the owner: KID-SAFE, "a rude word can never be found"). PURE data,
// shared by the list's builder (scripts/glow-words.mjs — a blocked word never enters api/_lib/glow-words.js) and the grid (api/_lib/glow.js —
// THE RE-ROLL: a grid on which ANY entry below can be traced is rolled again, so a rude word can't even be spelled on the tiles, listed or not).
// Generous on purpose: profanity, slurs, sexual + body words a kid shouldn't meet. Three kinds:
//   IN     — blocked anywhere inside a word (the harshest: "bullshit", "motherf…")
//   START  — blocked as a word's start (its forms: "bitches", "nipples")
//   WORDS  — blocked as the whole word only (a short one inside innocent words: ASS in "class", TIT in "title", CUM in "document")
// Upper case, A–Z only. A pass that adds a word re-runs `node scripts/glow-words.mjs` (the list) — the grids re-check by themselves.
export const BLOCK_IN = Object.freeze([
  'FUCK', 'SHIT', 'CUNT', 'NIGGER', 'NIGGA', 'FAGGOT', 'PORN', 'WHORE', 'SLUT', 'BITCH', 'MASTURB', 'EJACUL', 'ORGASM',
  'PENIS', 'CLITOR', 'DILDO', 'BLOWJOB', 'HANDJOB', 'PEDOPH', 'PAEDOPH', 'BOLLOCK', 'ASSHOLE', 'ARSEHOLE', 'DUMBASS', 'JACKASS',
  'GODDAM', 'DIPSHIT', 'COCKSUCK', 'PUSSY', 'BUTTHOLE', 'BUTTOCK', 'SEXUAL',
]);
export const BLOCK_START = Object.freeze([
  'BASTARD', 'TWAT', 'WANK', 'VAGIN', 'DAMN', 'CRAP', 'PISS', 'BUGGER', 'TURD', 'NIPPLE', 'BOOB', 'BREAST', 'SCROT', 'TESTIC', 'GENITAL', 'PUBIC', 'PUBES',
  'SPERM', 'SEMEN', 'EROTIC', 'NUDE', 'NUDIS', 'NUDIT', 'NAKED', 'HORNY', 'KINKY', 'SEXIS', 'RAPE', 'RAPIN', 'RAPIST', 'INCEST',
  'MOLEST', 'PROSTITUT', 'HOOKER', 'STRIPPER', 'STRIPTEAS', 'RETARD', 'MORON', 'NAZI', 'FECES', 'FAECES', 'URINAT', 'ENEMA', 'LESBO',
  'TRANNY', 'WETBACK', 'REDSKIN', 'DARKIE', 'DARKY', 'GOLLIWOG', 'NEGRO', 'HONKY', 'HONKIE', 'BEANER', 'KIKE', 'CHINK', 'GOOK',
  'DYKE', 'VULVA', 'LABIA', 'PANTIES', 'PANTY', 'BRASSIERE', 'SEDUC', 'BROTHEL', 'HAREM', 'BIMBO', 'BITCHY', 'BONER', 'BOOTY',
  'COITUS', 'COITAL', 'FELLAT', 'CUNNIL', 'SODOM', 'BESTIAL', 'ADULTER', 'HARLOT', 'STRUMPET', 'TROLLOP', 'HUSSY', 'LECHER', 'LEWD',
  'OBSCEN', 'SMUT', 'PERVERT', 'PERVERS', 'THREESOME', 'VIBRATOR', 'KINKI', 'FETISH', 'SADIS', 'MASOCH', 'TWERK', 'CUCKOLD', 'HORNI',
  'BALLSI', 'FORESKIN', 'CIRCUMCIS', 'CASTRAT', 'MENSTRU', 'TAMPON', 'LIBIDO', 'FORNICAT', 'PROMISCU', 'COPULAT', 'LINGERIE', 'JOCKSTRAP',
  'GIGOLO', 'CONCUBINE', 'COURTESAN', 'FLOOZ', 'GYPSY', 'GYPSIES', 'MULATTO', 'COOLIE', 'SPASTIC', 'MIDGET', 'CRETIN',
]);
export const BLOCK_WORDS = Object.freeze([
  'ASS', 'ASSES', 'ARSE', 'ARSES', 'BUTT', 'BUTTS', 'BUM', 'BUMS', 'TIT', 'TITS', 'TITTY', 'TITTIES', 'CUM', 'CUMS', 'SEX', 'SEXY', 'SEXES',
  'SEXED', 'SEXIER', 'SEXIEST', 'POO', 'POOS', 'POOP', 'POOPS', 'POOPED', 'PEE', 'PEES', 'PEED', 'PEEING', 'HELL', 'HELLS', 'HELLISH', 'FAG',
  'FAGS', 'JAP', 'JAPS', 'GYP', 'GYPS', 'GYPPED', 'WOP', 'WOPS', 'COON', 'COONS', 'SPIC', 'SPICS', 'HOMO', 'HOMOS', 'PAKI', 'BRA', 'BRAS',
  'PUKE', 'PUKED', 'PUKES', 'GROIN', 'GROINS', 'PRICK', 'TURDS', 'WILLY', 'BOOB', 'BOOBS', 'BOOBY', 'HOOTERS', 'BAZOOMS', 'TUSH', 'TUSHY',
  'FANNY', 'COCK', 'COCKS', 'DICK', 'DICKS', 'ANUS', 'ANUSES', 'ANAL', 'RECTUM', 'RECTAL', 'PIMP', 'PIMPS', 'PIMPED', 'PIMPING', 'FART',
  'FARTS', 'FARTED', 'FARTING', 'PRICKS', 'SPICK', 'LUST', 'LUSTS', 'LUSTY', 'LUSTFUL', 'LUSTED', 'LUSTING', 'SQUAW', 'SQUAWS', 'CONDOM', 'CONDOMS', 'CROTCH', 'CROTCHES', 'SHAG', 'SHAGS', 'SHAGGED', 'SHAGGING', 'SPUNK', 'MILF', 'MILFS', 'ORGY', 'ORGIES', 'BONDAGE', 'BALLSY', 'HYMEN', 'HYMENS',
  'ERECTION', 'ERECTIONS', 'ERECTILE', 'INTERCOURSE', 'BUXOM', 'PUSSIES', 'COCAINE', 'HEROIN', 'HEROINS', 'CRACKHEAD', 'JUNKIE', 'JUNKIES', 'GRINGO', 'GRINGOS',
]);
/** every entry as a word to trace on a grid (THE RE-ROLL): IN + START + WORDS, 3+ letters (a 2-letter one can never be a word here) */
export const BLOCK_TRACE = Object.freeze([...new Set([...BLOCK_IN, ...BLOCK_START, ...BLOCK_WORDS].filter(w => w.length >= 3))]);
/** is a word (upper case) blocked? */
export function blocked(w) {
  const s = String(w || '').toUpperCase();
  return BLOCK_WORDS.includes(s) || BLOCK_START.some(b => s.startsWith(b)) || BLOCK_IN.some(b => s.includes(b));
}
