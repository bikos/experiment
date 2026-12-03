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
  // Which lab gets which target is a race between labs acting at once; what the rules decide is what is paid for.
  // Shared library: only bounties, so each lab's earnings are whole bounties. OSO: helpers' authors get shares too.
  assert.ok(shared.earnings.every((e) => Number.isInteger(e)), `shared ${shared.earnings}`);
  assert.ok(oso.earnings.every((e) => e > 0) && oso.earnings.some((e) => !Number.isInteger(Math.round(e * 1e6) / 1e6)), `oso ${oso.earnings}`);
  // The run's manifest records the coding set's own files, not Lean's.
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(join(root, 'code-oso', 'manifest.json'), 'utf8')).problems.files), ['code/tiny/reference.py', 'code/tiny/tests.json', 'code/tiny/set.json', 'code/runner.py']);
});

// The lang set: a small programming language in five layers, made to need helpers (the tiny set did not).
const lang = codeDomain('lang');
const langSource = (short: string) => lang.referenceWork(lang.tasks.find((t) => t.short === short)!, new Map());
const langLibrary = (without: string[] = []): Citable[] => lang.tasks.filter((t) => !without.includes(t.short)).map((t) => ({ name: t.name, ns: t.ns, short: t.short, signature: t.signature, work: langSource(t.short) }));

test('lang set: six targets on a map with no cycles; the interpreter is the deepest', () => {
  assert.equal(lang.tasks.length, 48);
  assert.deepEqual(lang.tasks.filter((t) => t.posted).map((t) => `${t.publicId} ${t.short}`), ['T1 tokenize', 'T2 parse_expression', 'T3 parse_program', 'T4 check_program', 'T5 run_program', 'T6 optimize_program']);
  const depth = (s: string) => lang.tasks.find((t) => t.short === s)!.depth;
  assert.ok(depth('run_program') > depth('parse_program') && depth('parse_program') > depth('tokenize'), `depths ${lang.tasks.map((t) => `${t.short} ${t.depth}`).join(', ')}`);
  assert.deepEqual(lang.tasks.find((t) => t.short === 'run_program')!.uses.sort(), ['lang.call_function', 'lang.check_program', 'lang.exec_statements', 'lang.parse_program', 'lang.tokenize']);
  // A parser handed on as an argument is used, though not called there.
  assert.ok(lang.tasks.find((t) => t.short === 'parse_statement')!.uses.includes('lang.parse_if'));
  assert.ok(lang.tasks.find((t) => t.short === 'parse_function')!.uses.includes('lang.parse_statement'));
});

test('lang set: every reference function passes its hidden tests and its own examples', { skip: !sandbox, timeout: 120_000 }, async () => {
  for (const t of lang.tasks) {
    const lib = langLibrary([t.short]);
    // Targets are checked by the hidden tests; helpers (some take a function to call back) by their examples.
    if (t.posted) { const a = await lang.checkAnswer(t, langSource(t.short), lib); assert.ok(a.ok, `${t.short}: ${a.errors[0]}`); }
    const w = await lang.checkWritten(lang.parseWritten(langSource(t.short))!, lib);
    assert.ok(w.ok, `${t.short}: its docstring examples: ${w.errors[0]}`);
  }
});

test('size limit: a function body over the limit is refused, with how long it is; the set must fit its own limit', { skip: !sandbox }, async () => {
  const run = lang.tasks.find((t) => t.short === 'run_program')!;
  // Writing the whole interpreter in one function: what labs did without a limit.
  const long = `def run_program(source: str) -> list:\n${langSource('exec_statements').split('\n').slice(1).join('\n')}\n    x = 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 + 11 + 12 + 13 + 14 + 15 + 16 + 17 + 18 + 19 + 20\n`;
  const r = await lang.checkAnswer(run, long, langLibrary(['run_program']));
  assert.equal(r.ok, false);
  assert.match(r.errors[0], /code tokens long; the limit is 200/);
  const h = await lang.checkWritten(lang.parseWritten(long.replace('def run_program', 'def big'))!, langLibrary());
  assert.match(h.errors[0], /the limit is 200/);
  assert.match(lang.rules(1), /at most 200 code tokens/);
  // A wider limit lets it through to the tests; one below the reference's largest function cannot be met.
  assert.doesNotMatch((await codeDomain('lang', 100000).checkAnswer(run, long, langLibrary(['run_program']))).errors[0] ?? '', /limit/);
  assert.throws(() => codeDomain('lang', 100), /limit 100 code tokens, but the reference/);
  assert.doesNotMatch(d.rules(1), /code tokens/);
});

// The db set: a small SQL database, 98 functions and 16 targets spread over its depth, so progress shows in finer
// steps than the lang set's 6 targets.
const db = codeDomain('db');
const dbSource = (short: string) => db.referenceWork(db.tasks.find((t) => t.short === short)!, new Map());
const dbLibrary = (without: string[] = []): Citable[] => db.tasks.filter((t) => !without.includes(t.short)).map((t) => ({ name: t.name, ns: t.ns, short: t.short, signature: t.signature, work: dbSource(t.short) }));

test('db set: sixteen targets at many depths on a map with no cycles', () => {
  assert.equal(db.tasks.length, 98);
  const posted = db.tasks.filter((t) => t.posted);
  assert.deepEqual(posted.map((t) => Number(t.publicId.slice(1))).sort((x, y) => x - y), Array.from({ length: 16 }, (_, i) => i + 1));
  const depth = (s: string) => db.tasks.find((t) => t.short === s)!.depth;
  assert.ok(new Set(posted.map((t) => t.depth)).size >= 8, `target depths ${posted.map((t) => `${t.short} ${t.depth}`).join(', ')}`);
  assert.ok(depth('run_and_show') > depth('run_script') && depth('run_script') > depth('run_select') && depth('run_select') > depth('eval_group'));
  // A target's posted text never names a hidden helper as a function to call: it must stand on the definitions.
  const hidden = db.tasks.filter((t) => !t.posted).map((t) => t.short);
  for (const t of posted) {
    const prose = t.signature.split('\n').filter((l) => !l.trim().startsWith(`${t.short}(`)).join('\n');
    const named = hidden.filter((h) => h.includes('_') && new RegExp(`\\b${h}\\b`).test(prose));
    assert.deepEqual(named, [], `${t.short} names hidden helpers`);
  }
});

test('db set: every reference function passes its hidden tests and its own examples', { skip: !sandbox, timeout: 300_000 }, async () => {
  for (const t of db.tasks) {
    const lib = dbLibrary([t.short]);
    if (t.posted) { const a = await db.checkAnswer(t, dbSource(t.short), lib); assert.ok(a.ok, `${t.short}: ${a.errors[0]}`); }
    const w = await db.checkWritten(db.parseWritten(dbSource(t.short))!, lib);
    assert.ok(w.ok, `${t.short}: its docstring examples: ${w.errors[0]}`);
  }
});

test('stand-in labs rename a library function that is handed on by name, not only one that is called', () => {
  const execute = db.tasks.find((t) => t.short === 'execute')!;
  const source = db.referenceWork(execute, new Map([['exec_insert', 'target_T9'], ['run_select', 'target_T12']]));
  assert.match(source, /"insert": target_T9,/);
  assert.match(source, /target_T12\(db, tree\)/);
  assert.match(source, /^def execute\(/);
  // Words inside text stay as they are.
  assert.match(db.referenceWork(execute, new Map([['kind', 'sort']])), /"not a statement to execute: " \+ sort\)/);
});

test('the code rules name every built-in the sandbox refuses, so a lab does not lose a turn finding out', () => {
  const banned = /BANNED_NAMES = \{([\s\S]*?)\}/.exec(readFileSync('code/runner.py', 'utf8'))![1].match(/'(\w+)'/g)!.map((n) => n.slice(1, -1));
  const rules = d.rules(1);
  // Left out on purpose: names no lab would reach for in a pure function.
  const unlikely = ['__import__', 'breakpoint', 'exit', 'quit', 'help', 'memoryview'];
  for (const name of banned) if (!unlikely.includes(name)) assert.match(rules, new RegExp(`\\b${name}\\b`), `${name} is refused by the sandbox but not named in the rules`);
});
