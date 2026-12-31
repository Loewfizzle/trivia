// FR6 FIXES A (G5) — THE CLOUD TRIGGER. LOBBY 2.0 B's tagged final push was ONE docs commit (every code group had gone up untagged
// earlier): GitHub's `paths:` / `paths-ignore` filter judged that push's diff, matched nothing and created NO run at all — before the
// `if:` could read the tag. The fix: no path filter on push; the TAG decides (the top commit's message, like Vercel's ignoreCommand, or any
// commit's in the push). This test reads the two workflows and EVALUATES their own `if:` + concurrency expressions (a small evaluator for the
// GitHub expression syntax they use) against simulated events — no cloud minutes spent to prove it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(`.github/workflows/${f}`, root), 'utf8');

// ── a tiny evaluator for GitHub's expressions (identifiers with . and .*., 'strings', ( ), ||, &&, ==, !=, !, contains(), join(), format())
function tokens(src) {
  const out = []; let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === "'") { let j = i + 1, s = ''; for (;;) { if (src[j] === "'" && src[j + 1] === "'") { s += "'"; j += 2; continue; } if (src[j] === "'") break; s += src[j++]; } out.push({ t: 'str', v: s }); i = j + 1; continue; }
    const two = src.slice(i, i + 2);
    if (['||', '&&', '==', '!='].includes(two)) { out.push({ t: 'op', v: two }); i += 2; continue; }
    if ('()!,'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    const m = /^[A-Za-z_][\w-]*(?:\.(?:\*|[A-Za-z_][\w-]*))*/.exec(src.slice(i));
    if (!m) throw new Error(`can't read the expression at: ${src.slice(i, i + 30)}`);
    out.push({ t: 'id', v: m[0] }); i += m[0].length;
  }
  return out;
}
function evaluate(src, ctx) {
  const tk = tokens(src); let k = 0;
  const peek = () => tk[k], eat = (v) => { const t = tk[k++]; if (v && t?.v !== v) throw new Error(`wanted ${v}, got ${t?.v}`); return t; };
  const lookup = (path) => {
    if (path === 'true') return true; if (path === 'false') return false;
    let vals = [ctx], spread = false;
    for (const part of path.split('.')) {
      if (part === '*') { vals = vals.flatMap(v => (Array.isArray(v) ? v : [])); spread = true; continue; }
      vals = vals.map(v => (v == null ? undefined : v[part]));
    }
    return spread ? vals : vals[0];
  };
  const fns = {
    contains: (a, b) => Array.isArray(a) ? a.includes(b) : String(a ?? '').toLowerCase().includes(String(b).toLowerCase()),
    join: (a, sep = ',') => (Array.isArray(a) ? a.join(sep) : String(a ?? '')),
    format: (f, ...a) => f.replace(/\{(\d+)\}/g, (_, n) => a[n]),
    fromJSON: (s) => JSON.parse(s),
  };
  const primary = () => {
    const t = eat();
    if (t.t === 'str') return t.v;
    if (t.v === '(') { const v = or(); eat(')'); return v; }
    if (t.v === '!') return !primary();
    if (t.t === 'id' && peek()?.v === '(') {
      eat('('); const args = [];
      while (peek()?.v !== ')') { args.push(or()); if (peek()?.v === ',') eat(','); }
      eat(')');
      assert.ok(fns[t.v], `unknown function ${t.v}`);
      return fns[t.v](...args);
    }
    return lookup(t.v);
  };
  const cmp = () => { let a = primary(); while (['==', '!='].includes(peek()?.v)) { const o = eat().v, b = primary(); a = o === '==' ? a === b : a !== b; } return a; };
  const and = () => { let a = cmp(); while (peek()?.v === '&&') { eat(); const b = cmp(); a = a ? b : a; } return a; };
  const or = () => { let a = and(); while (peek()?.v === '||') { eat(); const b = and(); a = a || b; } return a; };
  const v = or();
  assert.equal(k, tk.length, `unread tokens in ${src}`);
  return v;
}
const ifs = (yml) => [...yml.matchAll(/^\s+if: (github\..+)$/gm)].map(m => m[1]);
const group = (yml) => /group: [\w-]+\$\{\{ github\.ref \}\}-\$\{\{ (.+) \}\}\s*$/m.exec(yml)[1];
const pushBlock = (yml) => /^ {2}push:\n((?: {4}.*\n|\s*#.*\n)*)/m.exec(yml)[1];

// the events
const push = (...messages) => ({
  event_name: 'push',
  event: { head_commit: { message: messages.at(-1) }, commits: messages.map(message => ({ message })) },
});
const TAG = { ci: '[' + 'ci]', harbor: '[' + 'harbor]' };       // (built, so this file never carries a tag by accident)
const B2_FINAL = push(`LOBBY 2.0 B: the end — docs/harbor/passes/lobby-2b.md ${TAG.harbor}`);   // the push that never ran
const UNTAGGED_CODE = push('FR6 FIXES A — Group 1: the dogs keep one look');
const UNTAGGED_DOCS = push('docs: plan.md — the owner\'s notes');
const CI_PASS = push('a game pass, its code', `the end ${TAG.ci}`);
const HARBOR_DEEP = push(`an early commit ${TAG.harbor}`, 'then an untagged one on top');
const DISPATCH = { event_name: 'workflow_dispatch', event: {} };
const PR = { event_name: 'pull_request', event: {} };
const runs = (yml, ev) => ifs(yml).every(e => evaluate(e, { github: ev }));

for (const f of ['harbor.yml', 'tests.yml']) {
  test(`${f}: no path filter on push (it drops a tagged docs-only push before the tag is read)`, () => {
    const block = pushBlock(read(f));
    assert.doesNotMatch(block, /^\s+paths(-ignore)?:/m, `${f}'s push trigger still filters by path:\n${block}`);
  });
}

test('harbor.yml: a tagged push runs whatever it touched — LOBBY 2.0 B\'s docs-only final push included', () => {
  const y = read('harbor.yml');
  assert.ok(ifs(y).length >= 1);
  assert.equal(runs(y, B2_FINAL), true, '2B\'s final push must run the harbor suite');
  assert.equal(runs(y, HARBOR_DEEP), true, 'a tag on any commit of the push still counts');
  assert.equal(runs(y, DISPATCH), true, 'Run workflow by hand');
  assert.equal(runs(y, UNTAGGED_CODE), false, 'an untagged push = skipped (0 minutes)');
  assert.equal(runs(y, UNTAGGED_DOCS), false);
  assert.equal(runs(y, CI_PASS), false, 'the game tag runs tests.yml only');
  assert.equal(evaluate(group(y), { github: B2_FINAL }), 'full', 'a tagged push is a FULL run (a skipped push never cancels it)');
  assert.equal(evaluate(group(y), { github: UNTAGGED_CODE }), 'skip');
});

test('tests.yml: either tag runs it, docs-only or not; an untagged push skips; a PR + by hand always run', () => {
  const y = read('tests.yml');
  assert.equal(ifs(y).length, 6, 'unit · api · browser · solo · glow · phone: each job reads the tag');
  assert.equal(runs(y, B2_FINAL), true);
  assert.equal(runs(y, CI_PASS), true);
  assert.equal(runs(y, HARBOR_DEEP), true);
  assert.equal(runs(y, PR), true);
  assert.equal(runs(y, DISPATCH), true);
  assert.equal(runs(y, UNTAGGED_CODE), false);
  assert.equal(runs(y, UNTAGGED_DOCS), false);
  assert.equal(evaluate(group(y), { github: B2_FINAL }), 'full');
  assert.equal(evaluate(group(y), { github: UNTAGGED_DOCS }), 'skip');
});

test('the evaluator itself: the OLD harbor rule + its path filter really dropped 2B\'s push', () => {
  // the old if: alone would have said "run" — it was the path filter (no run created) that lost it; the old filter matched no file of it
  const oldIf = "github.event_name == 'workflow_dispatch' || contains(join(github.event.commits.*.message, ' '), '" + TAG.harbor + "')";
  assert.equal(evaluate(oldIf, { github: B2_FINAL }), true);
  const oldPaths = ['js/screens/harbor/**', 'js/core/harbor-*.js', 'index.html', 'database.rules.json', 'tests/integration/harbor-e2e/**'];
  const glob = (g) => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '§').replace(/\*/g, '[^/]*').replace(/§/g, '.*') + '$');
  assert.equal(oldPaths.some(g => glob(g).test('docs/harbor/passes/lobby-2b.md')), false);
});

// FR7 FIXES B — THE PRIVATE-REPO WORKFLOW (D1, the owner: no self-hosted runner): the workflows read the repo's OWN visibility. PUBLIC =
// exactly as before; PRIVATE = a pass's final push runs only the LIGHT tests workflow (unit · rules → /api · smoke), the harbor workflow
// skips itself on a push (by hand still runs it).
const vis = (ev, priv) => ({ ...ev, event: { ...ev.event, repository: { private: priv } } });
test('THE PRIVATE-REPO WORKFLOW — public: exactly as before (both workflows, both tags)', () => {
  const h = read('harbor.yml'), t = read('tests.yml');
  for (const ev of [B2_FINAL, HARBOR_DEEP]) { assert.equal(runs(h, vis(ev, false)), true); assert.equal(runs(t, vis(ev, false)), true); }
  assert.equal(runs(t, vis(CI_PASS, false)), true);
  assert.equal(runs(h, vis(UNTAGGED_CODE, false)), false);
  assert.equal(evaluate(group(h), { github: vis(B2_FINAL, false) }), 'full');
});
test('THE PRIVATE-REPO WORKFLOW — private: the harbor workflow never runs on a push (by hand it does); the light tests workflow does', () => {
  const h = read('harbor.yml'), t = read('tests.yml');
  assert.equal(runs(h, vis(B2_FINAL, true)), false, 'a harbor-tagged push of a PRIVATE repo: no cloud Harbor run');
  assert.equal(runs(h, vis(HARBOR_DEEP, true)), false);
  assert.equal(runs(h, vis(DISPATCH, true)), true, 'gh workflow run harbor still works');
  assert.equal(evaluate(group(h), { github: vis(B2_FINAL, true) }), 'skip', 'a skipped push never cancels a by-hand run');
  assert.equal(runs(t, vis(B2_FINAL, true)), true, 'the harbor tag runs the LIGHT tests workflow instead');
  assert.equal(runs(t, vis(CI_PASS, true)), true);
  assert.equal(runs(t, vis(UNTAGGED_CODE, true)), false, 'an untagged push still skips');
  // the light set: CONN + presence only while public (the step's shell reads the visibility)
  assert.match(t, /PRIVATE_REPO: \$\{\{ github\.event\.repository\.private \}\}/);
  assert.match(t, /if \[ "\$PRIVATE_REPO" != "true" \]; then\n\s+node e2e-conn\.mjs[^\n]*\n\s+SHOTS=0 node e2e-presence\.mjs[^\n]*\n\s+fi/);
  for (const f of ['harbor.yml', 'tests.yml']) assert.match(read(f), /^env:\n {2}GIT_HTTP_LOW_SPEED_LIMIT: 1000\n {2}GIT_HTTP_LOW_SPEED_TIME: 60$/m, `${f}: a checkout on a dead line gives up + asks again`);
  // (U8: … and a line too slow to be of use: 3 minutes, then a second checkout on a new line — in every job)
  for (const [f, n] of [['harbor.yml', 1], ['tests.yml', 6]]) {
    const two = "      - uses: actions/checkout@v5\n        id: code\n        timeout-minutes: 3\n        continue-on-error: true\n      - uses: actions/checkout@v5\n        if: steps.code.outcome != 'success'\n", y = read(f);
    assert.equal(y.split(two).length - 1, n, `${f}: every job's checkout is bounded + tried twice`);
    assert.equal(y.split('actions/checkout@').length - 1, n * 2, `${f}: no checkout beside them`);
  }
  for (const f of ['harbor.yml', 'tests.yml']) assert.match(read(f), /^permissions:\n {2}contents: read$/m, `${f}: read-only token`);
});
// THE SPLIT (PAY THE WINNER WHO LEAVES, Dec 22): the one emulator job took 24 min 56 s of its 25 minutes. Two jobs side by side now. THE ONE LIST
// of what they run: a suite added to or dropped from tests.yml is a line here too.
const CLOUD = {
  api: ['rules', 'server', 'accounts', 'progression', 'sightings', 'lab', 'vault-2b', 'vault-2c', 'daily-module', 'password', 'coastclear', 'daily-turn', 'daily-places', 'daily-week', 'daily-glow',
    'daily-breach', 'daily-borderline', 'daily-highrise', 'daily-freefall', 'daily-sideways', 'daily-jaywalk', 'daily-lost-start', 'daily-drop', 'daily-release', 'server-review-dailies', 'e2e-days', 'friends', 'holdem-server',
    'botblitz-server', 'botblitz-test', 'ccsolo-server', 'glowany-server', 'borderline-match', 'room-races'].map(f => `node --test ${f}.test.mjs`),
  browser: ['node e2e-smoke.mjs "$CHROME" ./shots', 'ROUNDS=3 node e2e-sideways-nogl.mjs "$CHROME" ./shots', 'node e2e-fix-pass.mjs "$CHROME"',
    'FAST=1 SHOTS=0 node e2e-prism.mjs "$CHROME" ./shots-prism', 'node e2e-oc-end.mjs "$CHROME"', 'node e2e-conn.mjs "$CHROME" ./shots', 'SHOTS=0 node e2e-presence.mjs "$CHROME" ./shots-presence'],
  // (OC SOLO — BUG HUNT, Dec 22: its own job — the browser one had no room for it)
  solo: ['node e2e-oc-solo.mjs', 'node e2e-oc-lost.mjs --only slow,drop40,closed,refresh,nogo', 'node lightsout-sfx.mjs "$CHROME"', 'node e2e-room-doors.mjs "$CHROME" ./shots'],   // (THE ROOF SIGNS, Dec 26: + the doors, from the browser job)
  // (GLOW WORDS ANY TIME, Dec 27: its own job — real rounds of 80 seconds)
  glow: ['node glowany-foot.mjs "$CHROME"', 'node e2e-glowany.mjs "$CHROME" ./shots-glowany --only=solo,match'],
  // (PHONE BEHAVIOUR — BUG HUNT, Dec 23: its own job — real runs, on a server with every daily open)
  phone: ['suite node e2e-phone-dailies.mjs --par 2 --only answer-jaywalk,deaf-highrise,second-jaywalk,lost-highrise,back-highrise,gone-breach,thrown-breach,between-breach,awake-password,awake-coastclear,awake-glow,awake-breach,awake-jaywalk',
    'suite node e2e-phone-hands.mjs --par 2 --only nosig-highrise,nogo-jaywalk,again-highrise,taps-highrise', 'suite node e2e-phone-solo.mjs --par 2 --only end-highrise,lock-jaywalk,gone-prism',
    'suite node e2e-phone-sound.mjs --par 2 --only highrise,daily-password,daily-glow', 'suite node e2e-phone-update.mjs --par 2 --only highrise,solo-jaywalk',
    'suite node e2e-ccsolo.mjs "$CHROME" ./shots-ccsolo', 'suite node e2e-coastclear.mjs "$CHROME" ./shots-coastclear', 'suite node password-late.mjs "$CHROME" --par 2',
    'suite node password-nordhouse.mjs "$CHROME" --only places,day,switch,life,stop,out,files,bar,page', 'suite node ticket-icons.mjs "$CHROME"'],
};
/** tests.yml's jobs → { name: its text } */
const jobsOf = yml => { const body = yml.slice(yml.indexOf('\njobs:\n') + 7), at = [...body.matchAll(/^ {2}([\w-]+):$/gm)]; return Object.fromEntries(at.map((m, i) => [m[1], body.slice(m.index, at[i + 1] ? at[i + 1].index : undefined)])); };
/** a job's commands that run a suite, in order */
const suitesOf = job => job.split('\n').map(l => l.trim()).filter(l => !l.startsWith('#') && /(^| )node (--test )?[\w-]+\.mjs|(^| )node --test [\w-]+\.test\.mjs/.test(l));
test('THE SPLIT — the emulator jobs: every suite runs in exactly one of them, exactly once', () => {
  const J = jobsOf(read('tests.yml'));
  assert.deepEqual(Object.keys(J), ['unit', 'api', 'browser', 'solo', 'glow', 'phone']);
  assert.deepEqual(suitesOf(J.api), CLOUD.api, 'the api job');
  assert.deepEqual(suitesOf(J.browser), CLOUD.browser, 'the browser job');
  assert.deepEqual(suitesOf(J.solo), CLOUD.solo, 'the solo job');
  assert.deepEqual(suitesOf(J.glow), CLOUD.glow, 'the glow job');
  assert.deepEqual(suitesOf(J.phone), CLOUD.phone, 'the phone job');
  const all = [...suitesOf(J.api), ...suitesOf(J.browser), ...suitesOf(J.solo), ...suitesOf(J.glow), ...suitesOf(J.phone)];
  assert.equal(all.length, 57, '34 node suites + 7 browser suites + 4 solo suites + 2 glow suites + 10 phone suites');
  assert.equal(new Set(all.map(l => /[\w-]+(\.test)?\.mjs/.exec(l)[0])).size, 57, 'none twice');
  assert.equal(suitesOf(J.unit).length, 0);
  for (const l of all) assert.ok(existsSync(new URL(`tests/integration/${/[\w-]+(\.test)?\.mjs/.exec(l)[0]}`, root)), l);
});
test('a script between single quotes holds no apostrophe of its own (NORDHOUSE, Dec 31: one in a comment ended the phone job before its first suite)', () => {
  let n = 0;
  for (const f of ['tests.yml', 'harbor.yml']) {
    const L = read(f).split('\n');
    for (let i = 0; i < L.length; i++) {
      if (!/emulators:exec .* '$/.test(L[i])) continue;
      const pad = /^ */.exec(L[i])[0], end = L.findIndex((l, k) => k > i && l === `${pad}'`); n++;
      assert.ok(end > i, `${f}:${i + 1}: its closing quote stands alone on a line`);
      for (let k = i + 1; k < end; k++) assert.ok(!L[k].includes("'"), `${f}:${k + 1}: ${L[k].trim().slice(0, 120)}`);
    }
  }
  assert.ok(n >= 4, `${n} such scripts`);
});
test('THE SPLIT — side by side: the same tags, neither waits for the other, a red suite ends its job, room to spare on the clock', () => {
  const J = jobsOf(read('tests.yml'));
  // (U8: the bounded first checkout may fail — a second one follows, and ITS failure is the job's. Nothing else in any job may swallow a red)
  const FIRST = "      - uses: actions/checkout@v5\n        id: code\n        timeout-minutes: 3\n        continue-on-error: true\n      - uses: actions/checkout@v5\n        if: steps.code.outcome != 'success'\n";
  for (const [id, b] of Object.entries(J)) assert.doesNotMatch(b.split(FIRST).join(''), /continue-on-error/, `${id}: no red is swallowed`);
  for (const id of ['api', 'browser', 'solo', 'glow', 'phone']) {
    assert.deepEqual(ifs(J[id]), ifs(J.unit), `${id}: the unit job's own if:`);
    assert.doesNotMatch(J[id].split(FIRST).join(''), /^\s+(needs|continue-on-error):/m, id);
    assert.equal((J[id].match(/emulators:exec/g) || []).length, 1, `${id}: its own emulators`);
    assert.match(J[id], /emulators:exec [^\n]*'\n\s+set -e\n/, `${id}: set -e first`);
    assert.doesNotMatch(J[id], /\|\| true/, id);
  }
  assert.match(J.browser, /if: failure\(\)\n\s+uses: actions\/upload-artifact@v4\n[\s\S]*path: tests\/integration\/shots\//, 'the screenshots of a red run');
  assert.doesNotMatch(J.api, /CHROME|serve\.mjs/, 'no page is ever open beside the /api suites (friends.test + holdem-server want the emulators to themselves)');
});

// (Ben, Dec 23: the first red phone suite used to hide the ones after it)
test('THE PHONE JOB — every suite runs whatever the one before it did; each result is printed; red at the end if any was', () => {
  const b = jobsOf(read('tests.yml')).phone, L = b.split('\n').map(l => l.trim());
  assert.ok(L.includes('suite() { echo "===== $2"; if timeout -k 10 600 "$@"; then r=GREEN; else r="RED (exit $?)"; red=1; fi; echo "===== $r: $2"; all="$all$r: $2; "; }'));
  assert.ok(L.indexOf('red=0; all=""') < L.findIndex(l => l.startsWith('suite node ')));
  const last = L.map(l => l.startsWith('suite node ')).lastIndexOf(true);
  assert.deepEqual(L.slice(last + 1, last + 4), ['echo "===== THE PHONE SUITES: $all"', 'exit $red', "'"], 'the verdict is the last word');
  assert.equal((b.match(/red=/g) || []).length, 2, 'nothing sets it back');
});

// THE NO-RED PASS (Dec 10) — THE DEPLOY WATCH: it watches exactly the pushes Vercel must deploy — the HEAD commit's message carries one of the
// three tags vercel.json's ignoreCommand builds on (a tag deeper in the push deploys nothing: Vercel reads the head only)
test('deploy-watch.yml: its if: = vercel.json\'s ignoreCommand — the same three tags, the head commit only', () => {
  const y = read('deploy-watch.yml');
  const cond = /^\s+if: (contains\(.+)$/m.exec(y)[1];
  const TAG3 = { ...TAG, deploy: '[' + 'deploy]' };
  const gate = JSON.parse(readFileSync(new URL('vercel.json', root), 'utf8')).ignoreCommand;
  const tags = /\\\[\((.+?)\)\\\]/.exec(gate)[1].split('|').sort();
  assert.deepEqual(tags, ['ci', 'deploy', 'harbor'], 'the gate\'s tags');
  const builds = (ev) => tags.some(t => ev.event.head_commit.message.includes(`[${t}]`));
  for (const ev of [B2_FINAL, CI_PASS, push(`a hotfix ${TAG3.deploy}`), UNTAGGED_CODE, UNTAGGED_DOCS, HARBOR_DEEP]) {
    assert.equal(evaluate(cond, { github: ev }), builds(ev), ev.event.head_commit.message);
  }
  assert.match(y, /^permissions:\n {2}contents: read\n {2}statuses: read\n {2}deployments: read$/m, 'a read-only token');
});
