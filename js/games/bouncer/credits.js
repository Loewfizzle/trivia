// THE BOUNCER — THE CREDITS of its art (B2a): the seven guests are Blender Studio characters and most props are Sketchfab models, all
// CC BY 4.0 — rendered OFFLINE in Blender into sprites (scripts/bouncer-render/; the raw files never ship). A CC BY work needs its
// credit ON the site: these lines are in ☰ → CREDITS (ui/credits.js) AND on the lab's panel (the lab has no ☰). Each line is its
// author's own, from the .LICENSE.txt beside the source file. { group, title, by, licence, link }
const BY4 = 'CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) — rendered into sprites for THE BOUNCER';
const studio = name => ({ group: '3D MODELS', title: `"${name}" character by Blender Studio`, by: '(CC) Blender Foundation | studio.blender.org', licence: `${BY4}; re-rigged, re-lit, re-dressed`, link: 'https://studio.blender.org/characters/' });
const fab = (title, by, id) => ({ group: '3D MODELS', title: `"${title}" by ${by}`, by, licence: `${BY4}. Modified for THE BOUNCER`, link: `https://sketchfab.com/3d-models/${id}` });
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
]);
