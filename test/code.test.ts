// The coding domain (src/code/domain.ts): the tiny set's reference passes its own hidden tests, wrong and unsafe
// submissions are refused, and a community of stand-in labs solves every target through the same harness as Lean.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { codeDomain, splitDef } from '../src/code/domain.ts';
import type { Citable } from '../src/domain.ts';

// Model-written code runs only inside the macOS sandbox; elsewhere these tests are skipped.
const sandbox = existsSync('/usr/bin/sandbox-exec');
const d = codeDomain('tiny');
const source = (short: string) => d.referenceWork(d.tasks.find((t) => t.short === short)!, new Map());
const library = (without: string[] = []): Citable[] => d.tasks.filter((t) => !without.includes(t.short)).map((t) => ({ name: t.name, ns: t.ns, short: t.short, signature: t.signature, work: source(t.short) }));
const task = (short: string) => d.tasks.find((t) => t.short === short)!;

test('coding set: the map is read from the reference (targets, depths, what each function uses)', () => {
  assert.equal(d.tasks.length, 12);
  assert.deepEqual(d.tasks.filter((t) => t.posted).map((t) => `${t.publicId} ${t.short}`), ['T1 tokenize', 'T2 parse', 'T3 fold_constants', 'T4 evaluate']);
  assert.deepEqual(task('evaluate').uses.sort(), ['tiny.eval_tree', 'tiny.parse', 'tiny.tokenize']);
  assert.equal(task('evaluate').depth, 4);
  // A function's parts: what a lab is shown (parameters and docstring) and what it is not (the body).
  const w = splitDef('def f(a: int, b: dict) -> int:\n    """Adds.\n\n    f(1, {}) == 1\n    """\n    return a\n')!;
  assert.deepEqual([w.name, w.signature.split('\n')[0], w.proof], ['f', '(a: int, b: dict) -> int:', '    return a']);
  assert.equal(splitDef('x = 1'), null);
});

test('coding set: every reference function passes its hidden tests and its own examples', { skip: !sandbox }, async () => {
  for (const t of d.tasks) {
    const lib = library([t.short]);
    const a = await d.checkAnswer(t, source(t.short), lib);
    assert.ok(a.ok, `${t.short}: ${a.errors[0]}`);
    assert.deepEqual([...a.uses].sort(), [...t.uses].sort(), `${t.short}: what it uses`);
    assert.ok((await d.checkWritten(d.parseWritten(source(t.short))!, lib)).ok, `${t.short}: its docstring examples`);
  }
});

test('coding checks: wrong answers, answers written to the examples, and unsafe code are refused', { skip: !sandbox }, async () => {
  const refused = async (short: string, code: string, lib = library([short])) => { const r = await d.checkAnswer(task(short), code, lib); assert.equal(r.ok, false, code); return r.errors[0]; };
  assert.match(await refused('precedence', 'def precedence(op: str) -> int:\n    return 1\n'), /Failed 9 of 11 hidden tests/);
  // Passing the docstring's examples is not passing the hidden tests.
  assert.match(await refused('apply_op', 'def apply_op(op, a, b):\n    if (op, a, b) == ("/", 7, 2): return 3\n    if (op, a, b) == ("%", -7, 2): return 1\n    return 1024\n'), /hidden tests/);
  // What should have come back is not shown: the tests stay hidden.
  assert.doesNotMatch(await refused('precedence', 'def precedence(op: str) -> int:\n    return 1\n'), /expected|should return 2/);
  assert.match(await refused('precedence', 'def precedence(op):\n    return len(open("/etc/passwd").read())\n'), /`open` is not allowed/);
  assert.match(await refused('precedence', 'def precedence(op):\n    return ().__class__.__bases__\n'), /not allowed/);
  assert.match(await refused('precedence', 'def precedence(op):\n    import os\n    return 1\n'), /imports are not allowed/);
  assert.match(await refused('precedence', 'def prec(op):\n    return 1\n'), /must be named precedence/);
  // A function that calls a helper the lab cannot see fails: the library is all it has.
  assert.match(await refused('tokenize', source('tokenize'), library(['tokenize', 'read_name'])), /NameError/);
});

test('coding checks: a helper joins the library when its own examples hold', { skip: !sandbox }, async () => {
  const helper = (code: string) => d.checkWritten(d.parseWritten(code)!, library());
  const good = await helper('def is_op(c: str) -> bool:\n    """True when c is a binary operator.\n\n    is_op("+") == True\n    is_op("x") == False\n    """\n    try:\n        precedence(c)\n        return True\n    except ValueError:\n        return False\n');
  assert.ok(good.ok); assert.deepEqual(good.uses, ['tiny.precedence']); assert.match(good.keep ?? '', /^def is_op/);
  assert.match((await helper('def double(n: int) -> int:\n    """Twice n.\n\n    double(2) == 4\n    double(3) == 7\n    """\n    return 2 * n\n')).errors[0], /1 of the docstring's 2 examples do not hold/);
  assert.match((await helper('def double(n: int) -> int:\n    """Twice n."""\n    return 2 * n\n')).errors[0], /at least two example lines/);
});

test('coding community: stand-in labs solve every target, and value flows back to the helpers under OSO', { skip: !sandbox, timeout: 120_000 }, async () => {
  const { runCommunity, referenceAgent } = await import('../src/lean/community.ts');
  const root = mkdtempSync(join(tmpdir(), 'oso-code-run-'));
  const base = { domain: 'code', problems: 'tiny' as never, agents: ['a', 'b', 'c', 'd'], budget: 5, rounds: 12, repairs: 2, alpha: 0.2, mint: 1, knowledge: 'off' as const, split: 'lines-saved' as const, effort: 'medium' as const };
  const run = (rules: 'shared' | 'oso') => runCommunity({ ...base, rules }, (com, i) => referenceAgent(com, i), () => 0.01, `code-${rules}`, () => {}, root);
  const [shared, oso] = [await run('shared'), await run('oso')];
  for (const r of [shared, oso]) assert.deepEqual([...new Set(r.library.filter((e) => e.target).map((e) => e.target))].sort(), ['T1', 'T2', 'T3', 'T4']);
  // Bounties 8 + 16 + 8 + 32 = 64 in both; only under OSO do the helpers' authors earn from them.
  const total = (r: typeof oso) => Math.round(r.earnings.reduce((a, b) => a + b, 0));
  assert.equal(total(shared), 64); assert.equal(total(oso), 64);
  assert.ok(shared.earnings.some((e) => e === 0) && oso.earnings.every((e) => e > 0), `shared ${shared.earnings}, oso ${oso.earnings}`);
  // The run's manifest records the coding set's own files, not Lean's.
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(join(root, 'code-oso', 'manifest.json'), 'utf8')).problems.files), ['code/tiny/reference.py', 'code/tiny/tests.json', 'code/tiny/set.json', 'code/runner.py']);
});

// The lang set: a small programming language in five layers, made to need helpers (the tiny set did not).
const lang = codeDomain('lang');
const langSource = (short: string) => lang.referenceWork(lang.tasks.find((t) => t.short === short)!, new Map());
const langLibrary = (without: string[] = []): Citable[] => lang.tasks.filter((t) => !without.includes(t.short)).map((t) => ({ name: t.name, ns: t.ns, short: t.short, signature: t.signature, work: langSource(t.short) }));

test('lang set: six targets on a map with no cycles; the interpreter is the deepest', () => {
  assert.equal(lang.tasks.length, 30);
  assert.deepEqual(lang.tasks.filter((t) => t.posted).map((t) => `${t.publicId} ${t.short}`), ['T1 tokenize', 'T2 parse_expression', 'T3 parse_program', 'T4 check_program', 'T5 run_program', 'T6 optimize_program']);
  const depth = (s: string) => lang.tasks.find((t) => t.short === s)!.depth;
  assert.ok(depth('run_program') > depth('parse_program') && depth('parse_program') > depth('tokenize'), `depths ${lang.tasks.map((t) => `${t.short} ${t.depth}`).join(', ')}`);
  assert.deepEqual(lang.tasks.find((t) => t.short === 'run_program')!.uses.sort(), ['lang.check_program', 'lang.exec_statements', 'lang.parse_program', 'lang.tokenize']);
});

test('lang set: every reference function passes its hidden tests and its own examples', { skip: !sandbox, timeout: 120_000 }, async () => {
  for (const t of lang.tasks) {
    const lib = langLibrary([t.short]);
    const a = await lang.checkAnswer(t, langSource(t.short), lib);
    assert.ok(a.ok, `${t.short}: ${a.errors[0]}`);
    assert.ok((await lang.checkWritten(lang.parseWritten(langSource(t.short))!, lib)).ok, `${t.short}: its docstring examples`);
  }
});
