#!/usr/bin/env node
// A stand-in for the `gh` command, for test/shared-apply.test.ts: just the calls scripts/shared-apply.sh makes,
// answered from a JSON file ($FAKE_GH) instead of GitHub. It can be told to fail a call once, or to merge the
// robot's pull request in the middle of a run, which is how the test reproduces what a busy day does.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const file = process.env.FAKE_GH;
// `node --test` runs every file in test/, this one too: with no state file there is nothing to do.
if (!file) process.exit(0);
const s = JSON.parse(readFileSync(file, 'utf8'));
// Calls in a shell pipeline overlap, so only a call that changes something writes the file, and it is swapped in
// whole: a reader never meets a half-written file, and a read-only call never puts back an old copy.
const before = JSON.stringify(s);
const save = () => { const now = JSON.stringify(s); if (now === before) return; writeFileSync(`${file}.${process.pid}`, now); renameSync(`${file}.${process.pid}`, file); };
const a = process.argv.slice(2);
const flag = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const git = (...args) => execFileSync('git', ['--git-dir', s.origin, ...args], { encoding: 'utf8' }).trim();
const has = (ref) => { try { git('rev-parse', '-q', '--verify', ref); return true; } catch { return false; } };
const fail = (why) => { console.error(`fake gh: ${why}`); save(); process.exit(1); };
/** What GitHub does when CI passes on the robot's pull request: merge it and delete its branch. */
const mergeState = () => {
  const pr = s.prs.find((p) => p.head === 'shared-run/state' && p.state === 'OPEN');
  if (!pr || !has('refs/heads/shared-run/state')) return false;
  git('merge-base', '--is-ancestor', 'refs/heads/master', 'refs/heads/shared-run/state');
  git('update-ref', 'refs/heads/master', 'refs/heads/shared-run/state');
  git('update-ref', '-d', 'refs/heads/shared-run/state');
  pr.state = 'MERGED';
  return true;
};
/** A one-time instruction from the test for this call on this pull request: 'fail' or 'merge-state'. */
const hook = (call, pr) => {
  const i = s.hooks.findIndex((h) => h.call === call && h.pr === pr);
  if (i < 0) return;
  const [h] = s.hooks.splice(i, 1);
  if (h.do === 'merge-state') mergeState();
  if (h.do === 'fail') fail(`${call} on #${pr} fails (asked by the test)`);
};
const pr = (n) => s.prs.find((p) => p.number === Number(n)) ?? fail(`no pull request #${n}`);

if (a[0] === 'fake-merge-state') {
  console.log(mergeState() ? 'merged' : 'nothing to merge');
} else if (a[0] === 'pr' && a[1] === 'list') {
  const open = s.prs.filter((p) => p.state === 'OPEN');
  if (flag('--head')) { const p = open.find((x) => x.head === flag('--head')); if (p) console.log(p.number); }
  else { const sha = /headRefOid=="([^"]+)"/.exec(flag('--jq'))?.[1]; for (const p of open) if (p.sha === sha) console.log(p.number); }
} else if (a[0] === 'run' && a[1] === 'list' && flag('--branch')) {
  // The CI run that waits for approval on the robot's pull request.
  if (s.prs.some((p) => p.head === flag('--branch') && p.state === 'OPEN')) console.log(555);
} else if (a[0] === 'api' && /\/actions\/runs\/\d+\/approve$/.test(a.at(-1))) {
  s.ciStarts++;
} else if (a[0] === 'run' && a[1] === 'list') {
  for (const r of [...s.runs].sort((x, y) => x.createdAt.localeCompare(y.createdAt))) console.log(`${r.id} ${r.sha}`);
} else if (a[0] === 'run' && a[1] === 'download') {
  const r = s.runs.find((x) => x.id === Number(a[2])) ?? fail(`no run ${a[2]}`);
  mkdirSync(flag('-D'), { recursive: true });
  writeFileSync(join(flag('-D'), 'verdicts.json'), JSON.stringify(r.verdicts));
} else if (a[0] === 'pr' && a[1] === 'view') {
  console.log(flag('--json') === 'author' ? pr(a[2]).lab : pr(a[2]).createdAt);
} else if (a[0] === 'api' && /\/pulls\/\d+\/files$/.test(a[1])) {
  for (const f of Object.keys(pr(/pulls\/(\d+)/.exec(a[1])[1]).files)) console.log(f);
} else if (a[0] === 'api' && a[1].includes('/contents/')) {
  const [, path, sha] = /\/contents\/(.+)\?ref=(.+)$/.exec(a[1]);
  const p = s.prs.find((x) => x.sha === sha) ?? fail(`no pull request at ${sha}`);
  hook('contents', p.number);
  console.log(Buffer.from(p.files[path]).toString('base64'));
} else if (a[0] === 'pr' && a[1] === 'comment') {
  hook('comment', Number(a[2]));
  pr(a[2]).comments.push(readFileSync(flag('--body-file'), 'utf8'));
} else if (a[0] === 'pr' && a[1] === 'close') {
  hook('close', Number(a[2]));
  pr(a[2]).state = 'CLOSED';
} else if (a[0] === 'pr' && a[1] === 'create') {
  const number = 1000 + s.prs.filter((p) => p.head === flag('--head')).length;
  s.prs.push({ number, state: 'OPEN', head: flag('--head'), lab: 'oso-shared-run', files: {}, comments: [] });
  console.log(`https://github.com/test/test/pull/${number}`);
} else if (a[0] === 'pr' && a[1] === 'merge') {
  if (pr(a[2]).state !== 'OPEN') fail(`pull request #${a[2]} is not open`);
  pr(a[2]).auto = true;
} else fail(`call not known to the stand-in: ${a.join(' ')}`);
save();
