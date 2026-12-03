// The shared run under load: many labs submit at once, the robot's own pull request merges in the middle of a run,
// GitHub fails a call. scripts/shared-apply.sh runs for real against a local copy of the repository; only `gh` is
// a stand-in (test/fake-gh.mjs). The rule checked after every case: a submission that was closed is recorded on
// master exactly once, and nothing is recorded twice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

interface Pr { number: number; state: string; head: string; sha?: string; lab: string; createdAt?: string; files: Record<string, string>; comments: string[] }
interface Gh { origin: string; prs: Pr[]; runs: { id: number; sha: string; createdAt: string; verdicts: unknown[] }[]; hooks: { call: string; pr: number; do: string }[]; calls: string[]; ciStarts: number }

const lemma = (i: number) => ({ kind: 'lemma', statement: `(n : ℕ) : n + ${i} = ${i} + n`, proof: ':= by omega' });

/** A copy of the repository as GitHub holds it (an empty library on master), and the stand-in `gh`. */
function world() {
  const dir = mkdtempSync(join(tmpdir(), 'oso-apply-')), seed = join(dir, 'seed'), origin = join(dir, 'origin.git'), bin = join(dir, 'bin');
  for (const d of ['scripts', 'src', 'shared-run/steps']) cpSync(d, join(seed, d), { recursive: true });
  mkdirSync(join(seed, 'shared-run/state'), { recursive: true });
  copyFileSync('shared-run/state/board.json', join(seed, 'shared-run/state/board.json'));
  writeFileSync(join(seed, 'shared-run/state/library.json'), '[]\n');
  writeFileSync(join(seed, 'shared-run/state/verdicts.json'), '[]\n');
  copyFileSync('package.json', join(seed, 'package.json'));
  const git = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();
  git(seed, 'init', '-q', '-b', 'master');
  git(seed, 'add', '-A');
  git(seed, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'start');
  git(dir, 'clone', '-q', '--bare', seed, origin);
  mkdirSync(bin);
  copyFileSync(resolve('test/fake-gh.mjs'), join(bin, 'gh'));
  chmodSync(join(bin, 'gh'), 0o755);
  const state = join(dir, 'gh.json');
  writeFileSync(state, JSON.stringify({ origin, prs: [], runs: [], hooks: [], calls: [], ciStarts: 0 } satisfies Gh));
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, FAKE_GH: state, GITHUB_REPOSITORY: 'test/test' };
  const gh = () => JSON.parse(readFileSync(state, 'utf8')) as Gh;
  const edit = (f: (s: Gh) => void) => { const s = gh(); f(s); writeFileSync(state, JSON.stringify(s)); };
  let n = 0, clock = 0, runs = 0;
  const w = {
    gh,
    /** A lab opens a pull request with these submissions; `checked` adds the check's passing verdicts. */
    submit(lab: string, subs: object[], { checked = true, uses = [] as string[] } = {}) {
      const number = ++n, sha = `sha${number}`, createdAt = new Date(Date.UTC(2026, 0, 1, 0, clock++)).toISOString();
      const files = Object.fromEntries(subs.map((x, i) => [`shared-run/submissions/${lab}-${number}-${i}.json`, JSON.stringify(x, null, 1)]));
      edit((s) => {
        s.prs.push({ number, state: 'OPEN', head: `lab-${number}`, sha, lab, createdAt, files, comments: [] });
        if (checked) s.runs.push({ id: 100 + number, sha, createdAt, verdicts: subs.map((x, i) => ({ file: `submitted/${lab}-${number}-${i}.json`, ok: true, errors: [], uses, submission: x })) });
      });
      return number;
    },
    /** The check of a pull request finishes later than it was opened (checks of other pull requests got ahead). */
    checkLate(number: number) { edit((s) => { s.runs.find((r) => r.id === 100 + number)!.createdAt = new Date(Date.UTC(2026, 0, 2, 0, clock++)).toISOString(); }); },
    once(call: string, pr: number, what: string) { edit((s) => s.hooks.push({ call, pr, do: what })); },
    /** One run of the apply workflow: a fresh checkout of master, then the script. */
    apply() {
      const work = join(dir, `run${++runs}`);
      git(dir, 'clone', '-q', origin, work);
      const r = spawnSync('sh', ['scripts/shared-apply.sh'], { cwd: work, env, encoding: 'utf8' });
      return { ok: r.status === 0, out: `${r.stdout}\n${r.stderr}` };
    },
    /** CI passes on the robot's pull request, so GitHub merges it. */
    ci: () => execFileSync(join(bin, 'gh'), ['fake-merge-state'], { env, encoding: 'utf8' }).trim(),
    master: <T>(f: string) => JSON.parse(git(origin, 'show', `master:shared-run/state/${f}`)) as T,
    /** The rule: every closed submission is on master exactly once; ids run L1..Ln; no lemma is there twice. */
    sound() {
      const lib = w.master<{ id: string; kind: string; statement: string; pr: number; lab: string }[]>('library.json');
      const log = w.master<{ pr: number; ok: boolean; id: string | null }[]>('verdicts.json');
      const s = gh();
      for (const p of s.prs.filter((x) => x.head.startsWith('lab-'))) {
        const mine = log.filter((v) => v.pr === p.number).length, files = Object.keys(p.files).length;
        if (p.state === 'CLOSED') assert.equal(mine, files, `#${p.number} is closed: its ${files} submission(s) should be recorded once each, found ${mine}`);
        else assert.ok(mine === 0 || mine === files, `#${p.number} is open and half recorded`);
        if (p.state === 'CLOSED') assert.ok(p.comments.length >= 1, `#${p.number} was closed without a comment`);
      }
      assert.deepEqual(lib.map((e) => e.id), lib.map((_, i) => `L${i + 1}`));
      const lemmas = lib.filter((e) => e.kind === 'lemma').map((e) => e.statement);
      assert.equal(new Set(lemmas).size, lemmas.length, 'a lemma is in the library twice');
      assert.equal(log.filter((v) => v.ok).length, lib.length, 'accepted verdicts and library entries differ');
      assert.ok(!s.prs.some((p) => p.head === 'shared-run/state' && p.state === 'OPEN'), 'the robot\'s pull request is still open');
      return { lib, log, prs: s.prs };
    },
    /** Runs the workflow and CI until nothing is waiting, as the 30-minute timer would. */
    settle() { for (let i = 0; i < 4; i++) { w.apply(); w.ci(); } },
  };
  return w;
}

test('a burst: 12 pull requests from 4 labs in one run, each recorded once', () => {
  const w = world();
  for (let i = 0; i < 12; i++) w.submit(`lab${i % 4}`, i % 5 === 0 ? [lemma(i), lemma(100 + i)] : [lemma(i)]);
  assert.ok(w.apply().ok);
  assert.equal(w.gh().ciStarts, 1, 'the CI run waiting on the robot\'s pull request is approved');
  assert.equal(w.ci(), 'merged');
  const { lib, prs } = w.sound();
  assert.equal(lib.length, 15);
  assert.ok(prs.filter((p) => p.head.startsWith('lab-')).every((p) => p.state === 'CLOSED'));
  // Nothing new: the next run changes nothing and opens no pull request.
  assert.ok(w.apply().ok);
  assert.equal(w.ci(), 'nothing to merge');
  assert.equal(w.sound().lib.length, 15);
});

test('two labs prove the same lemma at once: one is accepted, the other is told so', () => {
  const w = world();
  const a = w.submit('alice', [lemma(1)]), b = w.submit('bob', [lemma(1)]);
  w.settle();
  const { lib, prs } = w.sound();
  assert.equal(lib.length, 1);
  assert.equal(lib[0].lab, 'alice');
  assert.match(prs.find((p) => p.number === a)!.comments[0], /Accepted/);
  const told = prs.find((p) => p.number === b)!.comments[0];
  assert.doesNotMatch(told, /Accepted/, 'bob is told his lemma was accepted, but alice\'s was recorded');
  assert.match(told, /already in the library/);
});

test('two labs prove the same target: both are kept, the bounty goes to the one opened first', async () => {
  const w = world();
  const target = w.master<{ id: string; bounty: number }[]>('board.json')[0];
  const first = w.submit('alice', [{ kind: 'target', target: target.id, proof: ':= by simp' }]);
  w.submit('bob', [{ kind: 'target', target: target.id, proof: ':= by omega' }]);
  w.checkLate(first); // bob's check finishes first, so bob is recorded first
  w.settle();
  const { lib } = w.sound();
  assert.deepEqual(lib.map((e) => e.lab), ['bob', 'alice']);
  const { credit } = await import('../scripts/shared.ts');
  assert.deepEqual(credit(lib as never, [target] as never).labs, { alice: target.bounty });
});

test('waves: the robot\'s pull request waits for CI across three runs, then merges with everything', () => {
  const w = world();
  for (let wave = 0; wave < 3; wave++) {
    for (let i = 0; i < 5; i++) w.submit(`lab${i}`, [lemma(wave * 10 + i)]);
    assert.ok(w.apply().ok);
  }
  assert.equal(w.gh().prs.filter((p) => p.head === 'shared-run/state').length, 1, 'one pull request carries all three runs');
  assert.equal(w.ci(), 'merged');
  assert.equal(w.sound().lib.length, 15);
});

test('the robot\'s pull request merges in the middle of a run: the later verdicts are not lost', () => {
  const w = world();
  w.submit('alice', [lemma(1)]);
  assert.ok(w.apply().ok); // its pull request is now open, CI running
  w.submit('bob', [lemma(2)]);
  const c = w.submit('carol', [lemma(3)]);
  w.once('comment', c, 'merge-state'); // CI passes while the next run is at carol's
  w.submit('dave', [lemma(4)]);
  w.apply();
  w.settle();
  assert.equal(w.sound().lib.length, 4);
});

test('GitHub fails a comment in the middle of a run: nothing closed is lost, nothing is recorded twice', () => {
  const w = world();
  w.submit('alice', [lemma(1)]);
  const b = w.submit('bob', [lemma(2)]);
  w.submit('carol', [lemma(3)]);
  w.once('comment', b, 'fail');
  w.apply();
  w.settle();
  const { lib, prs } = w.sound();
  assert.equal(lib.length, 3);
  assert.ok(prs.filter((p) => p.head.startsWith('lab-')).every((p) => p.state === 'CLOSED'));
});

test('GitHub fails to close a recorded pull request: the next run closes it without recording it again', () => {
  const w = world();
  const a = w.submit('alice', [lemma(1)]);
  w.once('close', a, 'fail');
  w.apply();
  w.ci();
  w.settle();
  const { lib, log, prs } = w.sound();
  assert.equal(lib.length, 1);
  assert.equal(log.length, 1);
  assert.equal(prs.find((p) => p.number === a)!.state, 'CLOSED');
});

test('GitHub fails to hand over a submission file: the proof is not recorded as a failure, the next run records it', () => {
  const w = world();
  const a = w.submit('alice', [lemma(1)]);
  w.once('contents', a, 'fail');
  w.apply();
  assert.equal(w.gh().prs.find((p) => p.number === a)!.state, 'OPEN');
  w.settle();
  const { lib, log } = w.sound();
  assert.equal(lib.length, 1);
  assert.equal(log.length, 1);
});

test('a pull request whose check has not passed is left alone', () => {
  const w = world();
  const a = w.submit('alice', [lemma(1)], { checked: false });
  w.submit('bob', [lemma(2)]);
  w.settle();
  const { lib, prs } = w.sound();
  assert.equal(lib.length, 1);
  assert.equal(prs.find((p) => p.number === a)!.state, 'OPEN');
});
