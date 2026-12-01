// Which hidden steps of the reference proofs a run's labs have proved: `node scripts/match-steps.ts <run dir>`.
//
// Labs name and state their lemmas their own way, so a step counts as proved when Lean gets it from one lab lemma
// by `apply` alone: either side of an = or ↔ may come first, arguments in any order, other hypotheses at hand, and
// no computing through the definitions (with_reducible). A lab lemma is proved, so whatever it gives is really
// available: no step is coloured wrongly. A step proved in another shape (k·C against C·k) or split over several
// lemmas is missed by this first pass. A second pass takes each step still not reached and asks Lean for it by
// rewriting with the labs' lemmas only (`simp only`), or by chaining them (`solve_by_elim`, 4 deep), never unfolding
// definitions; Lean's axiom list names the lab
// lemmas it used, so the step counts as reached once the last of them was proved (`combos`). Posted targets a lab has
// proved (the QR set's milestones) are results it can cite too, so the second pass may use them. Where results are
// private, a lab's lemmas are tried with what other labs have published to it, not with their private ones.
// Works for any problem set: it reads the run's options and the set's reference files.
// Writes <run dir>/matches.json and checks only lemmas it has not checked before, so it can run every minute.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { atOnce, citable, type Action, type CommunityOptions } from '../src/lean/community.ts';
import { definitions, filesOf, FREE, LEAN_DIR, loadTasks, opened, type Problems } from '../src/lean/tasks.ts';
import { statementKey } from '../src/lean/search.ts';

const dir = process.argv[2];
if (!dir || !existsSync(join(dir, 'options.json'))) { console.error('usage: node scripts/match-steps.ts <run dir>'); process.exit(1); }
const opts = JSON.parse(readFileSync(join(dir, 'options.json'), 'utf8')) as CommunityOptions;
// The step matcher is Lean's: another subject's runs have no matches yet (the Live page then shows no step chart).
if ((opts.domain ?? 'lean') !== 'lean') process.exit(0);
const problems = (opts.problems ?? 'main') as Problems;
process.env.OSO_PROBLEMS = problems;
const out = join(dir, 'matches.json');
/** covers: lab lemma -> the steps it gives alone. combos: step -> the lab lemmas that give it together (second pass). */
type Matches = { checked: Record<string, string>; covers: Record<string, string[]>; combos?: Record<string, string[]>; combosAt?: number; combosFinal?: boolean;
  /** Second pass: step|pool -> how many full windows of that pool's lemmas failed already. */
  tried?: Record<string, number>;
  /** Second pass: step|pool -> how many lemmas the pool had for the step when it was last tried. */
  triedAt?: Record<string, number>;
  /** Second pass: steps the same rewriting proves with no lab lemma at all (true): never credited to lemmas together. */
  bare?: Record<string, boolean> };
const saved: Matches = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : { checked: {}, covers: {} };

const actions = (existsSync(join(dir, 'actions.jsonl')) ? readFileSync(join(dir, 'actions.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []) as Action[];
const fresh = actions.filter((a) => a.ok && a.entry && a.kind === 'lemma' && a.signature && saved.checked[a.entry] !== a.signature);
// The second pass (below) takes about a minute of Lean: while a run goes, at most every 15 minutes; once more when it ends.
// A run stopped by hand (stopped.json) has ended too.
const finished = existsSync(join(dir, 'result.json')) || existsSync(join(dir, 'stopped.json'));
const comboDue = !saved.combosFinal && (finished || Date.now() - (saved.combosAt ?? 0) > 15 * 60_000);
if (!fresh.length && !comboDue) process.exit(0);
// MATCH_DEBUG=1 prints the generated Lean file's path, to read Lean's own messages.
const DEBUG = process.env.MATCH_DEBUG;

// Cheap screen before Lean: the conclusion must use the same definitions and operators as the step's.
const defs = definitions(problems);
const vocab = new Set([
  ...[...defs.matchAll(/^\s*(?:def|abbrev|inductive|structure|instance)\s+([\w.]+)/gm)].map((m) => m[1].split('.').pop()!),
  // Constructors (`| succ : N → N`), not the arms of a match (`| a, zero =>`).
  ...[...defs.matchAll(/^\s*\|\s*([A-Za-z_][\w']*)\s*(?::|$)/gm)].map((m) => m[1]),
]);
const conclusion = (sig: string) => {
  let depth = 0, cut = -1;
  for (let i = 0; i < sig.length; i++) {
    const c = sig[i];
    if ('([{⟨'.includes(c)) depth++; else if (')]}⟩'.includes(c)) depth--;
    else if (c === ':' && depth === 0 && sig[i + 1] !== '=') { cut = i; break; }
  }
  let body = sig.slice(cut + 1);
  for (;;) { const m = /^\s*∀[^,]*,/.exec(body); if (!m) break; body = body.slice(m[0].length); }
  // After the last top-level arrow: the hypotheses before it do not have to match.
  depth = 0; let last = -1;
  for (let i = 0; i < body.length; i++) { const c = body[i]; if ('([{⟨'.includes(c)) depth++; else if (')]}⟩'.includes(c)) depth--; else if (c === '→' && depth === 0) last = i; }
  return body.slice(last + 1);
};
const shape = (sig: string) => [...new Set((conclusion(sig).match(/[A-Za-z_][\w.']*|[+*^∣≤<=↔∧∨¬≠%/-]/g) ?? []).map((t) => t.split('.').pop()!).filter((t) => vocab.has(t) || !/^[A-Za-z_]/.test(t)))].sort().join(' ');

/** The two sides of an equation at the top level (`l = r`, not inside brackets, not `→` or `↔`), or null. */
const splitEq = (body: string): [string, string] | null => {
  let depth = 0, at = -1;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if ('([{⟨'.includes(c)) depth++; else if (')]}⟩'.includes(c)) depth--;
    else if (depth === 0 && (c === '→' || c === '↔')) return null;
    else if (depth === 0 && c === '=' && !'<>≠:'.includes(body[i - 1] ?? '') && body[i + 1] !== '=') { if (at >= 0) return null; at = i; }
  }
  return at < 0 ? null : [body.slice(0, at), body.slice(at + 1)];
};
/** The definitions a statement mentions anywhere (binders included). */
const defsOf = (sig: string) => new Set((sig.match(/[A-Za-z_][\w.']*/g) ?? []).map((t) => t.split('.').pop()!).filter((t) => vocab.has(t)));

const steps = loadTasks(problems).filter((t) => !t.posted && !FREE.includes(t.name));
const pairs: { i: number; t: (typeof steps)[number] }[] = [];
fresh.forEach((a, i) => { const k = shape(a.signature!); for (const t of steps) if (shape(t.signature) === k) pairs.push({ i, t }); });

/** Runs Lean on a generated file and returns its output (errors included). */
function lean(lines: string[]) {
  const file = join(mkdtempSync(join(tmpdir(), 'oso-match-')), 'Match.lean');
  writeFileSync(file, lines.join('\n'));
  if (DEBUG) console.log('file', file);
  try { return execFileSync('lake', ['env', 'lean', '-DmaxErrors=1000000', file], { cwd: LEAN_DIR, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { return `${(e as { stdout?: string }).stdout ?? ''}${(e as { stderr?: string }).stderr ?? ''}`; }
}
const axiomLine = (sig: string) => (/^[:({]/.test(sig.trim()) ? sig : `: ${sig}`);
// Positive proof only: a check counts when Lean prints its axioms and they do not include sorryAx (a failed proof is
// closed with sorry). Silence never counts, so a cut-off log cannot make a match.
const proved = (log: string) => new Map([...log.matchAll(/'([\w.]+)' depends on axioms: \[([^\]]*)\]/g)].filter((m) => !m[2].includes('sorryAx')).map((m) => [m[1], m[2].split(',').map((x) => x.trim())]));

const covers: Record<string, string[]> = {};
if (pairs.length) {
  const open = opened(problems);
  const head = [...filesOf(problems).map(([f]) => `import Reference.${f}`), 'set_option autoImplicit false', '', 'namespace OSO.Lab', `open ${open}`,
    ...fresh.map((a, i) => `axiom e${i} ${axiomLine(a.signature!)}`), 'end OSO.Lab', ''];
  const lines = [...head], at: { from: number; to: number; i: number; name: string }[] = [];
  pairs.forEach(({ i, t }, k) => {
    const from = lines.length + 1, e = `OSO.Lab.e${i}`;
    lines.push(`namespace ${t.ns}`, ...(t.ns === 'OSO' ? [`open ${open}`] : []), 'set_option maxHeartbeats 20000 in',
      `theorem oso_match_${k} ${t.signature} := by`, '  intros', '  first',
      `  | (with_reducible apply ${e} <;> assumption)`, `  | (apply Eq.symm; with_reducible apply ${e} <;> assumption)`, `  | (apply Iff.symm; with_reducible apply ${e} <;> assumption)`, `end ${t.ns}`, `#print axioms ${t.ns}.oso_match_${k}`, '');
    at.push({ from, to: lines.length, i, name: `${t.ns}.oso_match_${k}`, step: t.name } as never);
  });
  const log = lean(lines);
  // A lab lemma Lean cannot read (rare: it was read once already, by the checker) gets no axiom, and its checks fail.
  const bad = [...log.matchAll(/Match\.lean:(\d+):\d+: error/g)].map((m) => Number(m[1])).filter((l) => l <= head.length);
  if (bad.length) console.error(`match-steps: Lean could not read ${bad.length} lab lemma line(s); their checks count as not matched`);
  const held = proved(log);
  for (const p of at as unknown as { i: number; name: string; step: string }[]) if (held.has(p.name)) (covers[fresh[p.i].entry!] ??= []).push(p.step);
}
for (const a of fresh) { saved.checked[a.entry!] = a.signature!; saved.covers[a.entry!] = covers[a.entry!] ?? []; }

// Second pass: steps no single lemma gives, from all the run's lab lemmas together, by rewriting with them only.
// Redone when due (a new lemma can complete a step). Hypotheses of the step may be used (`*`).
if (comboDue) {
  // What can be put together: lab lemmas, and posted targets a lab has proved (their statements are the set's own;
  // only the sets whose targets sit in the OSO namespace, as the deep and QR sets' do).
  const targetSig = new Map(loadTasks(problems).filter((t) => t.posted && t.ns === 'OSO').map((t) => [t.publicId, t.signature]));
  const sigOf = (a: Action) => (a.kind === 'lemma' ? a.signature : a.kind === 'target' && a.target ? targetSig.get(a.target) : undefined);
  const all = actions.filter((a) => a.ok && a.entry && sigOf(a));
  const at = new Map(all.map((a, i) => [a.entry!, i]));
  const single = new Set(Object.values(saved.covers).flat());
  // Labs that cannot see each other's results cannot put them together: where results are private (traditional,
  // independent, labs choosing what to publish) each lab has its own pool, not one for all. Pooled, qr-4's
  // traditional run got 5 of its 8 such steps from lemmas of different labs. A lab's pool is what it can cite: its
  // own results and those others have published (with a proved target, or by choice), in the order it got them.
  const pooled = atOnce(opts.rules) && opts.publishing !== 'choose';
  // The same target proved by several labs is one statement: once in a pool.
  const once = (items: number[]) => { const got = new Set<string>(); return items.filter((i) => all[i].kind !== 'target' || (!got.has(all[i].target!) && !!got.add(all[i].target!))); };
  const pools = (pooled ? [{ id: 'all', items: all.map((_, i) => i) }] : citable(actions, opts).map((names, lab) => ({ id: String(lab), items: names.map((n) => at.get(n)).filter((i): i is number => i !== undefined) })))
    .map((p) => ({ id: p.id, items: once(p.items) })).filter((p) => p.items.length);
  const holds = pools.map((p) => new Set(p.items.map((i) => all[i].entry!)));
  const combos: Record<string, string[]> = {};
  const tried = saved.tried ?? {}, triedAt = saved.triedAt ?? {};
  // A step the same tactics prove with no lab lemma (it holds by the definitions) is not the labs' work, whichever
  // lemmas the rewriting happened to touch: in qr-4 a zero-power step was credited to `zero_add` and `add_left_cancel`.
  // Checked once per step.
  const bare = saved.bare ?? {};
  const unknown = steps.filter((t) => bare[t.name] === undefined);
  if (unknown.length) {
    const open = opened(problems);
    const lines = [...filesOf(problems).map(([f]) => `import Reference.${f}`), 'set_option autoImplicit false', ''];
    unknown.forEach((t, k) => lines.push(`namespace ${t.ns}`, ...(t.ns === 'OSO' ? [`open ${open}`] : []), 'set_option maxHeartbeats 40000 in',
      `theorem oso_bare_${k} ${t.signature} := by`, '  intros', '  first', '  | rfl', '  | with_reducible simp only [*]', '  | with_reducible solve_by_elim (maxDepth := 4)', `end ${t.ns}`, `#print axioms ${t.ns}.oso_bare_${k}`, ''));
    const log = lean(lines), held = proved(log);
    unknown.forEach((t, k) => { const name = `${t.ns}.oso_bare_${k}`; if (log.includes(`'${name}'`)) bare[t.name] = held.has(name); });
  }
  saved.bare = bare;
  const kept = Object.fromEntries(Object.entries(saved.combos ?? {}).filter(([step, used]) => used.length && !single.has(step) && !bare[step] && holds.some((h) => used.every((e) => h.has(e)))));
  const left = steps.filter((t) => !single.has(t.name) && !kept[t.name] && !bare[t.name]);
  if (all.length && left.length) {
    const open = opened(problems);
    const lines = [...filesOf(problems).map(([f]) => `import Reference.${f}`), 'set_option autoImplicit false', '', 'namespace OSO.Lab', `open ${open}`,
      ...all.map((a, i) => `axiom e${i} ${axiomLine(sigOf(a)!)}`), 'end OSO.Lab', ''];
    const used = all.map((a) => defsOf(sigOf(a)!));
    const tries: { t: (typeof left)[number]; name: string; key: string }[] = [], full: Record<string, number> = {}, size: Record<string, number> = {};
    pools.forEach(({ id, items: pool }, g) => {
      // Lemmas that make the rewriting loop are left out: the reverse of an earlier lemma in the pool (`a + (b + c) =
      // a + b + c` after `a + b + c = a + (b + c)`: with both, every step in qr-4's libraries ran out of time), and an
      // equation whose left side is a bare variable with no condition (`a = a * 1`).
      const seen = new Set<string>(), loops = new Set<number>();
      for (const i of pool) {
        const sig = sigOf(all[i])!, body = conclusion(sig), eq = splitEq(body), head = sig.slice(0, sig.length - body.length);
        if (eq && ((!sig.includes('→') && /^\s*[\p{L}_][\p{L}\p{N}_']*\s*$/u.test(eq[0])) || seen.has(statementKey(`${head} ${eq[1]} = ${eq[0]}`)))) loops.add(i);
        seen.add(statementKey(sig));
      }
      left.forEach((t, k) => {
        // Only the lemmas whose definitions all appear in the step, tried in windows of 80 in library order (half
        // overlapping): with every lemma at once (300 and more), each step ran out of Lean's time and the pass found
        // nothing, so bigger libraries lost steps (qr-4, 2026-11-28). A window that proves the step is enough.
        // The list only grows at its end, so a window of 80 that failed stays failed: later passes start after it.
        const mine = defsOf(t.signature), key = `${t.name}|${id}`;
        const ok = pool.filter((i) => !loops.has(i) && [...used[i]].every((d) => mine.has(d)));
        // No new lemma for this step since it was last tried: the answer is the same.
        if (triedAt[key] === ok.length) return;
        size[key] = ok.length;
        full[key] = ok.length >= 80 ? Math.floor((ok.length - 80) / 40) + 1 : 0;
        for (let w = 40 * (tried[key] ?? 0); w === 0 || w + 40 < ok.length; w += 40) {
          const es = ok.slice(w, w + 80).map((i) => `OSO.Lab.e${i}`).join(', ');
          if (!es) break;
          const name = `oso_combo_${g}_${k}_${w / 40}`;
          tries.push({ t, name: `${t.ns}.${name}`, key });
          lines.push(`namespace ${t.ns}`, ...(t.ns === 'OSO' ? [`open ${open}`] : []), 'set_option maxHeartbeats 40000 in',
            `theorem ${name} ${t.signature} := by`, '  intros', '  first', `  | with_reducible simp only [${es}, *]`, `  | with_reducible solve_by_elim (maxDepth := 4) [${es}]`, `end ${t.ns}`, `#print axioms ${t.ns}.${name}`, '');
        }
      });
    });
    if (tries.length) {
      const log = lean(lines), held = proved(log);
      for (const { t, name } of tries) {
        const ax = held.get(name);
        if (ax && !combos[t.name]) combos[t.name] = ax.filter((x) => x.startsWith('OSO.Lab.e')).map((x) => all[Number(x.slice(9))].entry!);
      }
      // Windows count as tried only when Lean answered for every one of the step's (a cut-off log must not hide a
      // window for good): its axioms, or that the statement itself could not be read.
      const silent = new Set(tries.filter((x) => !log.includes(`'${x.name}'`)).map((x) => x.key));
      for (const [key, n] of Object.entries(full)) if (!silent.has(key)) { tried[key] = n; triedAt[key] = size[key]; }
    }
  }
  // A step the rewriting closes with no lab lemma at all would be the definitions alone: not the labs' work.
  // Steps found before stay found: lemmas never leave the library, so only a pass that ran out of time loses them.
  saved.combos = Object.fromEntries(Object.entries({ ...kept, ...combos }).filter(([step, used]) => used.length && !single.has(step)));
  saved.tried = tried; saved.triedAt = triedAt;
  saved.combosAt = Date.now();
  saved.combosFinal = finished;
}
// Written whole, then renamed: the live snapshot reads this file while a run goes and must never see half of it.
writeFileSync(out + '.tmp', JSON.stringify(saved, null, 1) + '\n');
renameSync(out + '.tmp', out);
const hit = Object.values(saved.covers).filter((c) => c.length).length;
console.log(`match-steps: ${fresh.length} new lemmas, ${pairs.length} checks; ${hit} of ${Object.keys(saved.covers).length} lemmas give a hidden step; ${Object.keys(saved.combos ?? {}).length} more steps from lemmas together`);
