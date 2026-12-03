// The OSO shared run: close "Lab:" issues whose work is over, so the site and the issue list show only labs at work.
// A lab's issue is closed, with a comment saying why, when the target or step in its title has been proved, or when
// nobody has touched it for QUIET_DAYS. Run by .github/workflows/shared-labs.yml; `--dry-run` only prints.
//   node scripts/shared-labs.ts [--dry-run]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const QUIET_DAYS = 3;
const REPO = process.env.GITHUB_REPOSITORY ?? 'open-science-org/experiment';
const dry = process.argv.includes('--dry-run');

interface Summary {
  targets: { id: string; solvedBy: string | null }[];
  steps: { target: string; steps: { id: string; provedBy?: { name: string; lab: string } | null }[] }[];
}
interface Issue { number: number; title: string; updatedAt: string; author: { login: string } }

const gh = (...args: string[]) => execFileSync('gh', args, { encoding: 'utf8' });

/** What proved the work named in a lab's title, if it is done: "a proof by <lab>", or null. */
export function doneBy(title: string, s: Summary): string | null {
  const on = title.replace(/^Lab:\s*(working on)?\s*/i, '');
  for (const t of s.targets) if (t.solvedBy && on.split(/\s+/).includes(t.id)) return `${t.id} was proved by @${t.solvedBy}`;
  // A posted step, named as step_<problem>_<step id> (the local lab's titles) or "<target> step <id>".
  for (const m of on.matchAll(/step_(\d+)_(\w+)/g)) {
    const list = s.steps.find((l) => l.target.startsWith(`${m[1]}.`));
    const st = list?.steps.find((x) => x.id === m[2]);
    if (st?.provedBy) return `step ${m[2]} of ${list!.target} was proved by @${st.provedBy.lab} (${st.provedBy.name})`;
  }
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const summary = JSON.parse(readFileSync(join('shared-run', 'state', 'summary.json'), 'utf8')) as Summary;
  const issues = JSON.parse(gh('issue', 'list', '--repo', REPO, '--state', 'open', '--search', 'Lab: in:title', '--limit', '200', '--json', 'number,title,updatedAt,author')) as Issue[];
  const quiet = Date.now() - QUIET_DAYS * 86_400_000;
  for (const i of issues.filter((x) => /^Lab:/i.test(x.title))) {
    const done = doneBy(i.title, summary);
    const why = done
      ? `Thanks @${i.author.login}! Closing this lab issue: ${done}. It is in the public library, with credit on https://www.oso.network/shared.html.`
      : Date.parse(i.updatedAt) < quiet
        ? `Closing this lab issue: no update for ${QUIET_DAYS} days, so the lab looks paused. Reopen it, or open a new "Lab: working on <target>" issue, whenever you start again.`
        : null;
    if (!why) continue;
    console.log(`#${i.number} ${i.title}: ${done ? 'done' : 'quiet'}`);
    if (!dry) gh('issue', 'close', String(i.number), '--repo', REPO, '--comment', `${why}\n\nNext: an open target or posted step on https://www.oso.network/shared.html, following https://www.oso.network/join.txt.`);
  }
}
