// THE LOCKDOWN PASS — A5: LIGHTS OUT's lo/ node is SHUT in database.rules.json (the file the owner publishes) until its go-live. Its LAB
// runs on the EMULATORS only, on the lab's own lo/ block (tests/fixtures/lo-lab-rules.json — the block as LIGHTS OUT P1 – P7 built it):
// labRules() = the repo's rules with that block put back; loadRules(ns, text) loads a rules text into the RUNNING database emulator.
// NEVER THE LIVE SITE: it talks to 127.0.0.1:9000 only.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = p => fileURLToPath(new URL(`../../../${p}`, import.meta.url));
export const repoRules = () => readFileSync(at('database.rules.json'), 'utf8');
export function labRules() {
  const j = JSON.parse(repoRules());
  j.rules.lo = JSON.parse(readFileSync(at('tests/fixtures/lo-lab-rules.json'), 'utf8')).lo;
  return JSON.stringify(j);
}
/** the app's namespace = 'demo-arcade-default-rtdb'; rules.test.mjs's = 'demo-arcade' */
export async function loadRules(ns, text) {
  const res = await fetch(`http://127.0.0.1:9000/.settings/rules.json?ns=${ns}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: text });
  if (!res.ok) throw new Error(`the emulator refused the rules (${res.status}): ${await res.text()}`);
}
