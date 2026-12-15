// THE BOUNCER — THE CREDITS of its art (B2a) + its sound (THE PACKAGE, PART 1): the seven guests are Blender Studio characters and most props are Sketchfab models, all
// CC BY 4.0 — rendered OFFLINE in Blender into sprites (scripts/bouncer-render/; the raw files never ship). A CC BY work needs its
// credit ON the site: these lines are in ☰ → CREDITS (ui/credits.js) AND on the lab's panel (the lab has no ☰). Each line is its
// author's own, from the .LICENSE.txt beside the source file. { group, title, by, licence, link }
const BY4 = 'CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) — rendered into sprites for THE BOUNCER';
const studio = name => ({ group: '3D MODELS', title: `"${name}" character by Blender Studio`, by: '(CC) Blender Foundation | studio.blender.org', licence: `${BY4}; re-rigged, re-lit, re-dressed`, link: 'https://studio.blender.org/characters/' });
const fab = (title, by, id) => ({ group: '3D MODELS', title: `"${title}" by ${by}`, by, licence: `${BY4}. Modified for THE BOUNCER`, link: `https://sketchfab.com/3d-models/${id}` });
// THE PACKAGE, PART 1 — THE SOUND (scripts/build-bouncer-sounds.py; the delivery's round-3\sound\list.md · round-5\notes-v2.md ·
// round-5b\notes.md + the .LICENSE.txt beside every master). The three streak stings are CC BY 4.0: their lines are the author's
// REQUIRED ones, word for word (+ what was changed, as the licence asks). Everything else is CC0 or made for the game — credited all
// the same.
const CC0 = 'CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) — no attribution required, credited as a courtesy';
const fs = (what, title, by, id) => ({ group: 'THE BOUNCER', title: `${what} — "${title}" by ${by}`, by: `${by} (Freesound)`, licence: CC0, link: `https://freesound.org/s/${id}/` });
const up = (n, id) => ({ group: 'THE BOUNCER', title: `The streak sting ×${n + 1}`, by: `"Level Up 0${n}" by rhodesmas (https://freesound.org/people/rhodesmas/sounds/${id}/), licensed under CC BY 4.0.`, licence: 'CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) — changed: trimmed, level-matched, made mono, re-encoded', link: `https://freesound.org/people/rhodesmas/sounds/${id}/` });
const SOUNDS = [
  { group: 'THE BOUNCER', title: 'The music through the club door — "Space City" by MintoDog', by: 'MintoDog (OpenGameArt)', licence: CC0, link: 'https://opengameart.org/content/space-city' },
  up(1, 320655), up(2, 320654), up(3, 320657),
  fs('The right call', 'correct', 'ertfelda', 243701), fs('The wrong call', 'Wrong Answer', '-Andreas', 648462), fs('The strike', 'Thud.wav', 'Bird_man', 275160),
  fs('The rope unclips', 'Karabiner_Click_03.wav', 'Rudmer_Rotteveel', 457455), fs('The rope hooks back', 'Karabiner_Click_01.wav', 'Rudmer_Rotteveel', 457457),
  fs('The club through the door (the thump, the bass)', 'Distant Dance Club.wav', 'DeVern', 586173),
  fs('The sign lights', 'fluorescent light flickering 1.wav', 'TemperMode', 484157), fs('The sign’s hum', 'JM_NOIZ_Buzz 01 - Neon Light.wav', 'Julien_Matthey', 118340),
  fs('The rain', 'Light rain on street.wav', 'BonnyOrbit', 380651), fs('Thunder', 'Thunder4', 'Yoyodaman234', 267549), fs('Thunder', 'Thunder3', 'Yoyodaman234', 267550),
  fs('A car on the wet road', 'Passing Car (Wet road)', 'Breviceps', 462862), fs('Footsteps', 'Footsteps on a wet sidewalk in Berlin', 'jop9798', 142029),
  fs('The line’s murmur', 'People on a party', 'unfa', 207994), fs('The line’s cheer', 'Cheer 2.wav', 'jayfrosting', 333404),
  { group: 'THE BOUNCER', title: 'The new-rule sting, the clock’s tick, time-up', by: 'Original sound design for NEON SPEAKEASY (synthesised)', licence: 'Own work — free to use', link: 'https://neonspeakeasy.com' },
];
export const BOUNCER_CREDITS = Object.freeze([
  studio('Snow'), studio('Rain'), studio('Victoria'), studio('Ellie'), studio('Rex'), studio('Jay'), studio('Phil'),
  fab('Baseball Cap', 'vanart (Scott VanArsdale)', 'baseball-cap-1c1d34d73fd94e6b9e8f82b1eb7194a0'),
  fab('Cowboy Hat', 'Badboy17Aiden (Pieter Ferreira)', 'cowboy-hat-13943f326b8041c0a26ee19f41cabdb6'),
  fab('Headphone', 'uday (udayjeet)', 'headphone-9fde82f5157140f3bae64b2fd5f94429'),
  fab('Neon Party Glasses', 'Berk Gedik (berkgedik)', 'neon-party-glasses-264513364e33486bb44c74bed49692f9'),
  fab('Umbrella', 'freshlybaked', 'umbrella-9e6604760d314e11bc8908a5677afdec'),
  fab('Stylized Skateboard', 'Saeed Safikhani', 'stylized-skateboard-73ea4b8e28ed43a584b24c011caa4f62'),
  fab('Red Balloon 3D Model', 'Skill Artist', 'red-balloon-3d-model-b6cc382b630b41f7b1573c583aaf4045'),
  fab('Neon boomBox', 'Giraffe7', 'neon-boombox-8c441ad3f10e4573b46a948dcacda7f0'),
  fab('Minimal Phone', 'MHKstudio', 'minimal-phone-4ff1dd1f0e1b44328ddf439fc216fa4d'),
  fab('Stylised Parrot', 'Joshua Henderson', 'stylised-parrot-32460f6d852e4a0ab8df360347f2b0db'),
  { group: 'ART', title: 'Bricks097 + Leather026 — THE BOUNCER’s doorway + leather jackets', by: 'ambientCG (https://ambientcg.com)', licence: 'CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) — no attribution required, credited as a courtesy', link: 'https://ambientcg.com/a/Bricks097' },
  { group: 'ART', title: 'THE BOUNCER’s guests in motion', by: 'Adobe Mixamo animation clips, played on the guests offline (only rendered sprites ship)', licence: 'Adobe Mixamo terms — royalty-free in games', link: 'https://www.mixamo.com/' },
  ...SOUNDS,
]);
