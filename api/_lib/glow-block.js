// GLOW WORDS — THE BLOCKLIST (DAILY A — docs/glow.md "THE WORD LIST"; the owner: KID-SAFE). PURE data, shared by the list's builder
// (scripts/glow-words.mjs — a blocked word never enters api/_lib/glow-words.js) and the grid (api/_lib/glow.js — THE RE-ROLL).
// TWO TIERS (DAILY B — the owner, Dec 9: docs/games/plan.md "GLOW WORDS — DAILY B"):
//   RUDE — profanity, slurs, sexual words: NEVER a word AND never traceable — a grid on which any RUDE entry can be traced is rolled again
//          (BLOCK_TRACE), so a rude word can't even be spelled on the tiles, listed or not.
//   MILD — potty words, HELL, BRA, BUM, BUTT, PUKE, FART, LUST, the drugs…: NEVER a word (they never score) but a grid MAY show one traceable —
//          rolling for them cost most of DAILY A's re-rolls for words a kid hears every day.
// Each tier in up to three kinds, so it never eats an ordinary word:
//   IN     — blocked anywhere inside a word (the harshest: "bullshit", "motherf…") — RUDE only
//   START  — blocked as a word's start (its forms: "bitches", "nipples")
//   WORDS  — blocked as the whole word only (a short one inside innocent words: ASS in "class", TIT in "title", CUM in "document")
// UNBLOCKED (the owner, Dec 9): NAKED + GROIN play as words; BREAST- compounds play (BREASTSTROKE, BREASTPLATE) — BREAST / BREASTS themselves stay
// MILD (the named call). Upper case, A–Z only. A pass that changes a word re-runs `node scripts/glow-words.mjs` (the list) — the grids re-check by
// themselves (a day already built never moves: its record is stored).
export const BLOCK_IN = Object.freeze([
  'FUCK', 'SHIT', 'CUNT', 'NIGGER', 'NIGGA', 'FAGGOT', 'PORN', 'WHORE', 'SLUT', 'BITCH', 'MASTURB', 'EJACUL', 'ORGASM',
  'PENIS', 'CLITOR', 'DILDO', 'BLOWJOB', 'HANDJOB', 'PEDOPH', 'PAEDOPH', 'BOLLOCK', 'ASSHOLE', 'ARSEHOLE', 'DUMBASS', 'JACKASS',
  'GODDAM', 'DIPSHIT', 'COCKSUCK', 'PUSSY', 'BUTTHOLE', 'BUTTOCK', 'SEXUAL',
]);
/** RUDE starts: profanity, sexual words, slurs */
export const BLOCK_START = Object.freeze([
  'BASTARD', 'TWAT', 'WANK', 'VAGIN', 'BUGGER', 'NIPPLE', 'BOOB', 'SCROT', 'TESTIC', 'GENITAL', 'PUBIC', 'PUBES',
  'SPERM', 'SEMEN', 'EROTIC', 'NUDE', 'NUDIS', 'NUDIT', 'HORNY', 'KINKY', 'RAPE', 'RAPIN', 'RAPIST', 'INCEST',
  'MOLEST', 'PROSTITUT', 'HOOKER', 'STRIPPER', 'STRIPTEAS', 'RETARD', 'NAZI', 'LESBO',
  'TRANNY', 'WETBACK', 'REDSKIN', 'DARKIE', 'DARKY', 'GOLLIWOG', 'NEGRO', 'HONKY', 'HONKIE', 'BEANER', 'KIKE', 'CHINK', 'GOOK',
  'DYKE', 'VULVA', 'LABIA', 'PANTIES', 'PANTY', 'BROTHEL', 'BIMBO', 'BITCHY', 'BONER', 'BOOTY',
  'COITUS', 'COITAL', 'FELLAT', 'CUNNIL', 'SODOM', 'BESTIAL', 'HARLOT', 'STRUMPET', 'TROLLOP', 'LECHER', 'LEWD',
  'OBSCEN', 'SMUT', 'PERVERT', 'PERVERS', 'THREESOME', 'VIBRATOR', 'KINKI', 'FETISH', 'SADIS', 'MASOCH', 'TWERK', 'CUCKOLD', 'HORNI',
  'BALLSI', 'FORESKIN', 'CIRCUMCIS', 'CASTRAT', 'LIBIDO', 'FORNICAT', 'PROMISCU', 'COPULAT',
  'GIGOLO', 'CONCUBINE', 'COURTESAN', 'FLOOZ', 'GYPSY', 'GYPSIES', 'MULATTO', 'COOLIE', 'SPASTIC', 'MIDGET',
]);
/** RUDE whole words */
export const BLOCK_WORDS = Object.freeze([
  'ASS', 'ASSES', 'ARSE', 'ARSES', 'TIT', 'TITS', 'TITTY', 'TITTIES', 'CUM', 'CUMS', 'SEX', 'SEXY', 'SEXES',
  'SEXED', 'SEXIER', 'SEXIEST', 'FAG', 'FAGS', 'JAP', 'JAPS', 'GYP', 'GYPS', 'GYPPED', 'WOP', 'WOPS', 'COON', 'COONS', 'SPIC', 'SPICS', 'HOMO',
  'HOMOS', 'PAKI', 'PRICK', 'PRICKS', 'BOOB', 'BOOBS', 'BOOBY', 'HOOTERS', 'BAZOOMS', 'FANNY', 'COCK', 'COCKS', 'DICK', 'DICKS', 'ANUS',
  'ANUSES', 'ANAL', 'PIMP', 'PIMPS', 'PIMPED', 'PIMPING', 'SPICK', 'SQUAW', 'SQUAWS', 'CONDOM', 'CONDOMS', 'SHAG', 'SHAGS', 'SHAGGED',
  'SHAGGING', 'SPUNK', 'MILF', 'MILFS', 'ORGY', 'ORGIES', 'BONDAGE', 'BALLSY', 'HYMEN', 'HYMENS', 'ERECTION', 'ERECTIONS', 'ERECTILE',
  'INTERCOURSE', 'BUXOM', 'PUSSIES', 'GRINGO', 'GRINGOS',
]);
/** MILD starts: never a word, may show on a grid */
export const MILD_START = Object.freeze([
  'DAMN', 'CRAP', 'PISS', 'TURD', 'FECES', 'FAECES', 'URINAT', 'ENEMA', 'BRASSIERE', 'MORON', 'CRETIN', 'SEXIS', 'MENSTRU', 'TAMPON',
  'LINGERIE', 'JOCKSTRAP', 'ADULTER', 'HAREM', 'SEDUC', 'HUSSY',
]);
/** MILD whole words: never a word, may show on a grid */
export const MILD_WORDS = Object.freeze([
  'BUTT', 'BUTTS', 'BUM', 'BUMS', 'POO', 'POOS', 'POOP', 'POOPS', 'POOPED', 'PEE', 'PEES', 'PEED', 'PEEING', 'HELL', 'HELLS', 'HELLISH',
  'BRA', 'BRAS', 'PUKE', 'PUKED', 'PUKES', 'TURDS', 'WILLY', 'TUSH', 'TUSHY', 'RECTUM', 'RECTAL', 'FART', 'FARTS', 'FARTED', 'FARTING',
  'LUST', 'LUSTS', 'LUSTY', 'LUSTFUL', 'LUSTED', 'LUSTING', 'CROTCH', 'CROTCHES', 'COCAINE', 'HEROIN', 'HEROINS', 'CRACKHEAD', 'JUNKIE',
  'JUNKIES', 'BREAST', 'BREASTS', 'BREASTED',
]);
/** THE RE-ROLL's list: every RUDE entry as a word to trace on a grid (IN + START + WORDS, 3+ letters — a 2-letter one can never be a word) */
export const BLOCK_TRACE = Object.freeze([...new Set([...BLOCK_IN, ...BLOCK_START, ...BLOCK_WORDS].filter(w => w.length >= 3))]);
/** is a word (upper case) RUDE? (never a word, never traceable) */
export function rude(w) {
  const s = String(w || '').toUpperCase();
  return BLOCK_WORDS.includes(s) || BLOCK_START.some(b => s.startsWith(b)) || BLOCK_IN.some(b => s.includes(b));
}
/** is a word MILD? (never a word; a grid may show it) */
export function mild(w) {
  const s = String(w || '').toUpperCase();
  return MILD_WORDS.includes(s) || MILD_START.some(b => s.startsWith(b));
}
/** is a word blocked from the list? (either tier — it never scores) */
export const blocked = w => rude(w) || mild(w);
