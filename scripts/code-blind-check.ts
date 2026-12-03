// Is a coding set passable from what labs are shown? The reference's own tests cannot tell: the reference knows
// rules that may be written only in hidden helpers' docstrings (the lang set had three such rules, and a run
// stopped at 2 of 6 targets because of one; docs/ai-agent-results.md, section 4y).
//
//   node scripts/code-blind-check.ts spec <set> <folder>          writes SPEC.md (the definitions and the posted
//                                                                 targets, nothing else) and PROMPT.md (the task
//                                                                 for an agent that has not seen the reference)
//   node scripts/code-blind-check.ts score <set> <solution.py>    runs the targets' hidden tests, in the sandbox,
//                                                                 against that agent's file
//
// Between the two, give PROMPT.md to any agent in a session that cannot read this repository's code/ folder (or
// tell it not to), and let it write solution.py. Every failed test is a rule to add to the posted text, or a test
// that asks for more than the text says.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { codeDomain, runSandboxed } from '../src/code/domain.ts';

const [cmd, set, where] = process.argv.slice(2);
if (!set || !where || (cmd !== 'spec' && cmd !== 'score')) {
  console.error('usage: node scripts/code-blind-check.ts spec <set> <folder> | score <set> <solution.py>');
  process.exit(2);
}
const d = codeDomain(set);
const posted = d.tasks.filter((t) => t.posted).sort((a, b) => Number(a.publicId.slice(1)) - Number(b.publicId.slice(1)));

if (cmd === 'spec') {
  const dir = resolve(where);
  mkdirSync(dir, { recursive: true });
  const spec = `# Public specification (everything a lab is shown)\n\n## Definitions\n\n${d.definitions}\n\n## The posted functions (signature and docstring)\n\n${posted.map((t) => `# ${t.publicId}\ndef ${t.short}${t.signature}\n`).join('\n')}`;
  writeFileSync(join(dir, 'SPEC.md'), spec);
  writeFileSync(join(dir, 'PROMPT.md'), `You are testing whether a written specification is complete enough to implement from.

Read ONLY the file SPEC.md in this folder. Do not read anything else on this machine and do not search the web:
a reference solution exists, and looking at it defeats the purpose.

1. Write solution.py in this folder. It must define all ${posted.length} posted functions with exactly the posted names
   and parameters, plus any helper functions you like, of any length. Plain Python 3, no imports, no classes.
   Use lists, never tuples, in returned values. Report every error by raising ValueError.
   The sandbox refuses: imports, classes, global, nonlocal, with, attributes that start with an underscore, and
   the names eval, exec, open, compile, globals, locals, vars, getattr, setattr, delattr, input, type, object, super.
2. Check that every \`name(arguments) == value\` line in the docstrings holds against your file.
3. Follow the specification literally. Where it is silent or unclear, take the most natural reading and write
   the choice down.

Report: whether all the examples hold, then a numbered list of every gap, ambiguity or contradiction that could
change a result: the unclear sentence or the missing rule, what you chose, and the other plausible reading.
`);
  console.log(`${join(dir, 'SPEC.md')} (${spec.length} characters, ${posted.length} targets) and PROMPT.md written`);
} else {
  const source = readFileSync(resolve(where), 'utf8');
  const tests = JSON.parse(readFileSync(join('code', set, 'tests.json'), 'utf8')) as Record<string, [unknown[], { ok?: unknown; error?: string }][]>;
  // The same comparison as the harness makes: the value as JSON carries it, or the kind of error.
  const same = (got: { ok?: unknown; error?: string } | undefined, want: { ok?: unknown; error?: string }) =>
    !!got && ('error' in want ? got.error === want.error : !('error' in got) && JSON.stringify(got.ok) === JSON.stringify(want.ok));
  let failed = 0, total = 0;
  for (const t of posted) {
    const cases = tests[t.short];
    const r = await runSandboxed({ source, function: t.short, cases: cases.map(([args]) => args) }, 60);
    const wrong = r.refused ? cases.map(([args]) => ({ args, got: undefined as never })) : cases.map(([args, want], k) => ({ args, want, got: r.results?.[k] })).filter((c) => !same(c.got, c.want!));
    total += cases.length; failed += wrong.length;
    console.log(`${t.publicId} ${t.short}: ${cases.length - wrong.length} of ${cases.length}${r.refused ? ` (not run: ${r.refused.join('; ')})` : ''}`);
    for (const c of wrong.slice(0, 3)) console.log(`   ${t.short}(${JSON.stringify(c.args).slice(1, -1).slice(0, 400)})\n     gave ${JSON.stringify(c.got ?? null).slice(0, 300)}\n     want ${JSON.stringify((c as { want?: unknown }).want ?? null).slice(0, 300)}`);
  }
  console.log(`${total - failed} of ${total} hidden tests pass${failed ? `; ${failed} fail: each is a rule missing from the posted text, or a test that asks for more than it says` : ': the posted text is enough'}`);
  process.exitCode = failed ? 1 : 0;
}
