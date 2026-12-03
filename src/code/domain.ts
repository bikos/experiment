// Coding as a domain of the community harness (src/domain.ts): a result is a Python function, its statement is its
// parameters and docstring, its work is its body. A posted target is checked by hidden tests; a helper a lab adds is
// checked by the examples in its own docstring. Code runs in a sandbox (code/runner.py, started under macOS's
// sandbox-exec: no network, no writes outside a temporary folder, no reading of the user's files).
//
// A problem set is a folder under code/: reference.py (one function per task; the functions a body calls are what it
// uses), tests.json (hidden test inputs with the reference's answers, written by make_tests.py) and set.json (which
// functions are posted as targets, the definitions labs are shown, and what the community is building).
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Checked, Citable, Domain, DomainTask, Written } from '../domain.ts';
import { ROOT } from '../paths.ts';

export const CODE_DIR = join(ROOT, 'code');
export interface CodeTask extends DomainTask { /** The reference body (stand-in labs play it; labs never see it). */ reference: string }
type Outcome = { ok: unknown } | { error: string };

/** One function's text in its parts: `def name` + signature (parameters, return type and docstring) + body. */
export function splitDef(code: string): Written | null {
  const m = /^\s*def\s+([A-Za-z_]\w*)\s*(\([\s\S]*?\)\s*(?:->\s*[^:\n]+)?:)[ \t]*\n/.exec(code);
  if (!m) return null;
  const rest = code.slice(m[0].length);
  const doc = /^([ \t]+)("""[\s\S]*?"""|'''[\s\S]*?''')[ \t]*\n?/.exec(rest);
  const signature = m[2].replace(/\s+/g, ' ') + (doc ? `\n    ${doc[2]}` : '');
  const proof = (doc ? rest.slice(doc[0].length) : rest).replace(/\s+$/, '');
  return proof.trim() ? { name: m[1], signature, proof } : null;
}
const whole = (name: string, w: { signature: string; proof: string }) => `def ${name}${w.signature}\n${w.proof}\n`;
/** A function's text under another name (its own calls to itself included). */
const renamed = (source: string, to: string) => {
  const from = /^\s*def\s+([A-Za-z_]\w*)/.exec(source)?.[1];
  return from && from !== to ? source.replace(new RegExp(`(?<![\\w.])${from}(?!\\w)`, 'g'), to) : source;
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const show = (v: unknown) => { const s = JSON.stringify(v); return s.length > 160 ? s.slice(0, 160) + '…' : s; };

let runnerDir: string | undefined;
/** Runs one job in the sandbox and returns the runner's answer; a job that does not finish in time is refused. */
export function runSandboxed(job: { source: string; function: string; cases?: unknown[][]; examples?: boolean }, seconds = 10): Promise<{ refused?: string[]; results?: Outcome[]; examples?: [string, boolean][] }> {
  // The runner is copied outside the user's folders once: inside the sandbox those cannot be read.
  if (!runnerDir) { runnerDir = realpathSync(mkdtempSync(join(tmpdir(), 'oso-code-'))); writeFileSync(join(runnerDir, 'runner.py'), readFileSync(join(CODE_DIR, 'runner.py'))); }
  const dir = runnerDir;
  const profile = `(version 1)(allow default)(deny network*)(deny file-write*)(allow file-write* (subpath "${dir}"))(deny file-read* (subpath "/Users"))(deny file-read* (subpath "/Volumes"))`;
  const boxed = existsSync('/usr/bin/sandbox-exec');
  // Without sandbox-exec (not macOS) the runner's own screen and limits are the only guard: set OSO_CODE_UNSANDBOXED=1 to allow that.
  if (!boxed && !process.env.OSO_CODE_UNSANDBOXED) return Promise.resolve({ refused: ['no sandbox on this machine (sandbox-exec is missing); set OSO_CODE_UNSANDBOXED=1 to run without one'] });
  return new Promise((resolve) => {
    const args = ['-I', join(dir, 'runner.py')];
    const p = boxed ? spawn('/usr/bin/sandbox-exec', ['-p', profile, 'python3', ...args], { cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] }) : spawn('python3', args, { cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', (d) => { if (out.length < 8e6) out += d; }); p.stderr.on('data', (d) => { if (err.length < 4000) err += d; });
    const timer = setTimeout(() => p.kill('SIGKILL'), (seconds + 5) * 1000);
    p.on('error', (e) => { clearTimeout(timer); resolve({ refused: [`the sandbox could not start: ${e.message}`] }); });
    p.on('close', () => {
      clearTimeout(timer);
      try { resolve(JSON.parse(out)); } catch { resolve({ refused: [`the code did not finish within ${seconds} seconds of computing (or used too much memory)`] }); }
    });
    p.stdin.on('error', () => {});
    p.stdin.end(JSON.stringify({ ...job, seconds }));
  });
}

/** Whether code uses a function by name: calls it, or passes it on (a parser handed to another as an argument).
 * Strings and comments do not count. */
export const mentions = (code: string, name: string) =>
  new RegExp(`(?<![\\w.])${name}(?!\\w)`).test(code.replace(/"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*/g, ''));

/** Code tokens in a function body (names, numbers and symbols; comments not counted). */
export const codeSize = (body: string) => body.replace(/#[^\n]*/g, '').match(/[A-Za-z_]\w*|\d+|[^\s\w]/g)?.length ?? 0;

/** maxSize: the most code tokens a function's body may have; unset, the set's own limit (set.json maxSize), if any. */
export function codeDomain(set = 'tiny', maxSize?: number): Domain<CodeTask> {
  const dir = join(CODE_DIR, set);
  if (!existsSync(join(dir, 'set.json'))) throw new Error(`unknown coding set ${set}: no ${dir}/set.json`);
  const meta = JSON.parse(readFileSync(join(dir, 'set.json'), 'utf8')) as { about: string; work: string; targets: Record<string, string>; definitions: string[]; maxSize?: number };
  const limit = maxSize ?? meta.maxSize;
  const tests = JSON.parse(readFileSync(join(dir, 'tests.json'), 'utf8')) as Record<string, [unknown[], Outcome][]>;
  const parts = readFileSync(join(dir, 'reference.py'), 'utf8').split(/\n(?=def )/).map(splitDef).filter((w): w is Written => !!w);
  const names = parts.map((w) => w.name);
  const uses = (w: Written) => names.filter((n) => n !== w.name && mentions(w.proof, n));
  // A function may call itself but not be part of a cycle of several: labs add one function at a time, calling only
  // what the library already has, so no function of a cycle could ever be added first.
  const depths = new Map<string, number>();
  const depth = (name: string, open = new Set<string>()): number => {
    if (depths.has(name)) return depths.get(name)!;
    if (open.has(name)) throw new Error(`coding set ${set}: ${[...open, name].join(' → ')} call each other in a cycle; a lab could never add the first of them`);
    open.add(name);
    const d = 1 + Math.max(0, ...uses(parts.find((w) => w.name === name)!).map((n) => depth(n, open)));
    open.delete(name);
    depths.set(name, d);
    return d;
  };
  let hidden = 0;
  const tasks: CodeTask[] = parts.map((w) => ({
    name: `${set}.${w.name}`, ns: set, short: w.name, signature: w.signature, reference: w.proof, depth: depth(w.name), area: 'code',
    posted: meta.targets[w.name] ?? '', publicId: meta.targets[w.name] ?? `H-${String(++hidden).padStart(2, '0')}`, uses: uses(w).map((n) => `${set}.${n}`),
  }));
  // Targets are checked by hidden tests; a helper only by its own examples, so a helper may take what JSON cannot
  // carry (a function to call back).
  for (const t of tasks) if (t.posted && !tests[t.short]?.length) throw new Error(`coding set ${set}: no tests for target ${t.short} (run make_tests.py)`);
  // Under a size limit the set must still be solvable: every reference body fits.
  const over = limit ? tasks.filter((t) => codeSize(t.reference) > limit) : [];
  if (over.length) throw new Error(`coding set ${set}: limit ${limit} code tokens, but the reference ${over.map((t) => `${t.short} has ${codeSize(t.reference)}`).join(', ')}`);
  /** Why a function is too long, or null. */
  const tooLong = (w: Written) => { const n = codeSize(w.proof); return limit && n > limit ? `The body of ${w.name} is ${n} code tokens long; the limit is ${limit} (names, numbers and symbols, not counting the docstring or comments). Move parts of it into helper functions and call them.` : null; };

  /** The module a submission runs in: every library function it may call, under the name the library shows, then itself. */
  const moduleOf = (source: string, library: Citable[]) => [...library.filter((c) => c.work).map((c) => renamed(c.work!, c.short)), source].join('\n\n');
  const called = (source: string, library: Citable[]) => library.filter((c) => mentions(source, c.short)).map((c) => c.name);
  const refusedOr = (r: { refused?: string[] }): string[] | null => (r.refused ? r.refused.map((x) => `Not run: ${x}.`) : null);

  return {
    id: 'code',
    tasks,
    // A target in plain words: the first sentence of its docstring.
    plain: (publicId) => { const t = tasks.find((x) => x.publicId === publicId); const doc = /"""([\s\S]*?)"""/.exec(t?.signature ?? '')?.[1] ?? ''; return t ? `${t.short}: ${doc.split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim()}` : ''; },
    about: [meta.about],
    free: [], freeNames: [], isFree: () => false,
    files: [`code/${set}/reference.py`, `code/${set}/tests.json`, `code/${set}/set.json`, 'code/runner.py'],
    // A helper may not take the name of something Python already has in scope, or of a posted target.
    reserved: new Set(['len', 'range', 'int', 'str', 'list', 'dict', 'set', 'tuple', 'bool', 'abs', 'min', 'max', 'sum', 'sorted', 'reversed', 'enumerate', 'zip', 'map', 'filter', 'any', 'all', 'print', 'isinstance', 'divmod', 'pow', 'ord', 'chr', 'repr', 'round', 'iter', 'next']),

    work: meta.work,
    fence: 'python',
    comment: '#',
    definitions: meta.definitions.join('\n'),
    rules: () => `Code rules: plain Python 3. Not allowed: imports, classes, file or network access, eval or exec, global state, names that start with an underscore on an object, and these built-in names: type, object, super, getattr, setattr, delattr, vars, globals, locals, compile, open, input (use isinstance to tell kinds of values apart). Call library functions by the names shown; you see what each one promises, not its body. A function must finish within a few seconds.${limit ? ` Every function's body may have at most ${limit} code tokens (names, numbers and symbols; the docstring and comments do not count), about ${Math.round(limit / 8)} short lines: a bigger task must be built from helper functions.` : ''}`,
    replyFormat: (o) => `Each turn, take exactly one action, and reply with exactly one \`\`\`python code block holding exactly one function. A reply looks like this:
ACTION: target <ID>
\`\`\`python
def name(x: int) -> int:
    return x + 1
\`\`\`
- To solve a posted target, start your reply with the line ACTION: target <ID>, and give the whole function, with the name and parameters as posted. It is run against hidden tests and accepted when it passes all of them.
${o.conjectureBounty !== undefined ? `- To solve a posted conjecture, start your reply with the line ACTION: conjecture <ID>, and give the whole function as posted. A conjecture is a helper the community wants; it earns a bounty of ${o.conjectureBounty} when it is published, and can then be called by the name shown.\n` : ''}- To add a helper function of your own (called a lemma here), start with ACTION: lemma, and give the whole function. Its docstring must say exactly what it does and hold at least two example lines of the form \`name(arguments) == value\`; the examples are run, and the helper joins the library when they all hold. Choose helpers that bring a target within reach.${o.smallSteps ? ' Add one small helper each turn, one you can finish in a few lines. Do not write a whole target in one reply when it needs helpers that are not there yet: the library keeps what you add, and you can build on it next turn.' : ''}`,
    statementLine: (t) => `def ${t.short ?? 'function'}${t.signature}`,
    libraryLine: (e) => `def ${e.name}${e.signature}`,
    triedLine: (name, signature) => `def ${name ?? '?'}${signature.split('\n')[0]}`,
    plannerLemmaForm: 'lemma `def <name>(<parameters>)` and what it should do',
    checker: 'Tests',
    searchExample: 'read number token',

    parseReply: (text) => {
      const action = /ACTION:\s*(target|conjecture|lemma|helper)\s*([A-Za-z0-9-]*)/i.exec(text);
      const fenced = [...text.matchAll(/```(?:python3?|py|)\s*\n([\s\S]*?)(?:```|$)/g)].map((m) => m[1]).pop();
      const raw = fenced ?? (action ? text.slice(action.index).split('\n').slice(1).join('\n') : '');
      const lines = raw.split('\n').filter((l) => !/^\s*ACTION:/i.test(l));
      while (lines.length && !lines[0].trim()) lines.shift();
      while (lines.length && !lines.at(-1)!.trim()) lines.pop();
      return { action, code: lines.length ? lines.join('\n') : null };
    },
    formatError: 'Start with ACTION: target <ID> or ACTION: lemma, then one ```python code block holding one function.',
    parseWritten: splitDef,
    writtenError: () => 'Give one whole function: def <name>(<parameters>): then its docstring and its body.',
    answerBody: (code) => code,
    size: codeSize,

    checkAnswer: async (statement, work, library): Promise<Checked> => {
      const task = tasks.find((t) => t.short === statement.short);
      const w = splitDef(work);
      if (!task) return { ok: false, errors: ['That is not a posted function.'], uses: [] };
      if (!w) return { ok: false, errors: ['Give one whole function: def <name>(<parameters>): then its body.'], uses: [] };
      if (w.name !== task.short) return { ok: false, errors: [`The function must be named ${task.short}, as posted.`], uses: [] };
      const long = tooLong(w);
      if (long) return { ok: false, errors: [long], uses: [] };
      const cases = tests[task.short];
      const r = await runSandboxed({ source: moduleOf(work, library), function: task.short, cases: cases.map(([args]) => args) });
      const refused = refusedOr(r);
      if (refused) return { ok: false, errors: refused, uses: [] };
      const got = r.results ?? [];
      const wrong = cases.map(([args, want], k) => ({ args, want, got: got[k] })).filter((c) => !c.got || !same(c.got, c.want));
      if (wrong.length) {
        // What it was called with and what it did; what it should have given is not shown (the tests stay hidden).
        const lines = wrong.slice(0, 3).map((c) => `${task.short}(${c.args.map(show).join(', ')}) ${!c.got ? 'gave no answer' : 'error' in c.got ? `raised ${c.got.error}` : `returned ${show(c.got.ok)}`}${'error' in c.want ? ', but it should raise an error' : c.got && 'error' in c.got ? ', but it should return a value' : ''}`);
        return { ok: false, errors: [`Failed ${wrong.length} of ${cases.length} hidden tests. For example:\n${lines.join('\n')}`], uses: [] };
      }
      return { ok: true, errors: [], uses: called(work, library), keep: work };
    },
    checkWritten: async (w, library): Promise<Checked> => {
      const long = tooLong(w);
      if (long) return { ok: false, errors: [long], uses: [] };
      const source = whole(w.name, w);
      const r = await runSandboxed({ source: moduleOf(source, library), function: w.name, examples: true });
      const refused = refusedOr(r);
      if (refused) return { ok: false, errors: refused, uses: [] };
      const ex = r.examples ?? [], bad = ex.filter(([, ok]) => !ok);
      if (ex.length < 2) return { ok: false, errors: [`The docstring needs at least two example lines of the form ${w.name}(arguments) == value; found ${ex.length}.`], uses: [] };
      if (bad.length) return { ok: false, errors: [`${bad.length} of the docstring's ${ex.length} examples do not hold:\n${bad.slice(0, 3).map(([line]) => line).join('\n')}`], uses: [] };
      return { ok: true, errors: [], uses: called(source, library), keep: source };
    },
    // Not screened yet: any helper whose examples hold counts as new.
    trivial: async () => false,
    restates: async () => false,

    referenceWork: (task, names) => {
      let source = whole(task.short, { signature: task.signature, proof: task.reference });
      // Calls anywhere, and in the code itself also a function handed on by name (in a table of parsers, or as an argument).
      const inCode = (f: (code: string) => string) => source.replace(/("{3}[\s\S]*?"{3}|'{3}[\s\S]*?'{3}|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*)|([^"'#]+)/g, (_m, text: string | undefined, code: string | undefined) => text ?? f(code ?? ''));
      for (const [short, name] of names) if (name !== short) {
        source = source.replace(new RegExp(`(?<![\\w.])${short}(?=\\s*\\()`, 'g'), name);
        source = inCode((code) => code.replace(new RegExp(`(?<![\\w.])${short}(?!\\w)`, 'g'), name));
      }
      return source;
    },
    writtenCode: (_task, work) => work,
  };
}
