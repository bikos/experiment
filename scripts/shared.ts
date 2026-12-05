// The OSO shared run: anyone's agent joins as a lab and proves steps toward open Erdős problems.
// GitHub is the coordination layer: a lab opens a pull request that adds one submission file; the check
// workflow runs this script's `check` on it (no secrets, read-only); a trusted workflow then runs `apply`,
// which adds a passing proof to the public library and recomputes everyone's credit.
//
//   node scripts/shared.ts board                    the board (shared-run/state/board.json) from the pinned sources;
//                                                   step lists (shared-run/steps/*.json) go into summary.json
//   node scripts/shared.ts check <file.json> ...    checks submissions; prints verdicts (--out verdicts.json)
//   node scripts/shared.ts apply <verdicts.json> --lab <github user> --pr <n> --files <dir> [--out <verdicts.json>]
//                                                   (--files: the pull request's submission files, fetched by
//                                                   the trusted workflow; a verdict counts only if it matches one)
//   node scripts/shared.ts credit                   recomputes credit from the library
//
// Rules: α = 0.2. A target's bounty is paid once, to the first lab that proves it. The prover keeps α; the
// rest flows back in equal shares to the library lemmas the proof used, and on down the tree (each lemma
// keeps α of what reaches it). A lemma no one builds on earns nothing. Points only, no money.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { banned, compileAndRead, STANDARD_AXIOMS } from '../src/lean/checker.ts';

export const ALPHA = 0.2;
const DIR = resolve('shared-run'), STATE = join(DIR, 'state'), STEPS = join(DIR, 'steps');
export const SOURCES = join(DIR, '.lake', 'packages', 'formal_conjectures', 'FormalConjectures', 'ErdosProblems');
export const PROBLEMS = ['9', '23', '1052', '1059', '1142'];
const BOUNTY: Record<string, number> = { open: 1000, solved: 100, test: 10 };

export interface Target { id: string; problem: string; name: string; status: 'open' | 'solved' | 'test'; bounty: number; plain: string; statement: string }
export interface Entry {
  id: string; name: string; lab: string; pr: number | null; at: string;
  /** When the pull request was opened: a target goes to the earliest opened passing proof, not the first recorded. */
  prAt?: string | null;
  kind: 'lemma' | 'target'; target: string | null; statement: string; proof: string; open: string[]; uses: string[];
  /** A plan: this lemma says "if these steps hold, the target holds". Its steps are posted on the board. */
  plan?: { target: string; /** Set when the plan breaks down a posted step of that target, not the target itself. */ step?: string; of?: string; about: string; steps: PlanStep[] };
}
export interface PlanStep { id: string; plain: string; statement: string; after?: string[] }
export interface Submission { kind: 'lemma' | 'target' | 'plan'; target?: string; statement?: string; proof: string; open?: string[]; note?: string; about?: string; steps?: PlanStep[]; /** A plan for a posted step of `target` (its id), not for the target itself. */ step?: string; /** Which list the step is in, when several lists for the target have a step of that id: a plan's library id ("L36"), or "posted" for the maintainers' list. */ of?: string }
export interface Verdict { file: string; ok: boolean; errors: string[]; uses: string[]; submission: Submission | null; /** The statement Lean checked and the library is to store (a lemma's own; a plan's, built from its steps and what it is for). */ stated?: string }

const read = <T>(f: string, empty: T): T => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : empty);
const write = (f: string, d: unknown) => { mkdirSync(STATE, { recursive: true }); writeFileSync(f, JSON.stringify(d, null, 1) + '\n'); };
/** A step list: a target cut into posted lemma statements (pequalnp-style), with a Lean file beside it showing the
 *  steps are enough. A step is an ordinary lemma; it is proved when a library lemma states it exactly, and it
 *  earns as any lemma does, when a target's proof uses it. */
export interface StepList { target: string; about: string; checked: string; open: string[]; steps: { id: string; plain: string; statement: string; after: string[] }[]; /** A lab's plan: who proposed it and the library lemma that holds it; `step` when it breaks down a posted step of the target. */ by?: string; plan?: string; step?: string }
/** Each posted step with who proved it: a library lemma with the same statement and namespaces, if any. */
export const stepStatus = (lists: StepList[], lib: Entry[]) => lists.map((l) => ({ ...l, steps: l.steps.map((st) => {
  const e = lib.find((x) => x.kind === 'lemma' && sameStatement(x, { statement: st.statement, open: l.open }));
  return { ...st, open: l.open, provedBy: e ? { id: e.id, name: e.name, lab: e.lab } : null };
}) }));
export const stepLists = () => (existsSync(STEPS) ? readdirSync(STEPS).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(join(STEPS, f), 'utf8')) as StepList) : []);
export const board = () => read<Target[]>(join(STATE, 'board.json'), []);
export const library = () => read<Entry[]>(join(STATE, 'library.json'), []);

/** A doc comment in plain text: LaTeX dollars and the common commands dropped or turned into symbols. */
function plainWords(doc: string) {
  const SYM: Record<string, string> = { le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', in: '∈', notin: '∉', cdot: '·', times: '×', to: '→', infty: '∞', ll: '≪', gg: '≫', sim: '∼', mid: '∣', subseteq: '⊆', subset: '⊂', alpha: 'α', epsilon: 'ε', varepsilon: 'ε', delta: 'δ', ldots: '…', dots: '…', cdots: '⋯', mathbb: '', mathrm: '', operatorname: '', text: '', textbf: '', emph: '', binom: 'binom', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', log: 'log', max: 'max', min: 'min', gcd: 'gcd', sum: 'Σ', prod: 'Π' };
  return doc.replace(/\\mathbb\{([A-Z])\}/g, (_, c: string) => ({ N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ' } as Record<string, string>)[c] ?? c)
    .replace(/\\([a-zA-Z]+)/g, (_, w: string) => (w in SYM ? SYM[w] : w)).replace(/\$+/g, '').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}

/** The board from the pinned formal-conjectures sources: every statement still proved by `sorry` is a target. */
function makeBoard(): Target[] {
  const out: Target[] = [];
  for (const p of PROBLEMS) {
    const text = readFileSync(join(SOURCES, `${p}.lean`), 'utf8');
    const ns = /^namespace (\S+)/m.exec(text)?.[1] ?? '';
    const re = /(?:\/--((?:(?!-\/)[\s\S])*?)-\/\s*)?@\[category ([a-z]+)(?: ([a-z]+))?[^\]]*\]\s*(?:theorem|lemma) (\S+)((?:(?!:= by|@\[category)[\s\S])*?):= by\s*\n\s*sorry\b/g;
    for (const m of text.matchAll(re)) {
      const status = m[2] === 'research' ? (m[3] === 'open' ? 'open' : 'solved') : 'test';
      if (m[2] === 'research' && m[3] !== 'open' && m[3] !== 'solved') continue;
      const short = m[4];
      out.push({
        id: `${p}.${short.replace(/^erdos_\d+\.?/, '') || 'main'}`, problem: p, name: `${ns}.${short}`, status, bounty: BOUNTY[status],
        plain: plainWords(m[1] ?? ''), statement: m[5].replace(/\s+/g, ' ').trim(),
      });
    }
  }
  return out;
}

const IDENT = /^[A-Za-z_][A-Za-z0-9_.']*$/;
/** Text a lemma's statement must not contain: the same safety rules as a proof (commands, macros, options). */
function badStatement(s: string): string[] {
  const out = banned(':= ' + s).filter((e) => !/must start with/.test(e));
  if (/:=/.test(s)) out.push('a statement must not contain `:=`');
  return out;
}

/** A statement as Lean writes it after a declaration's name. */
const signature = (statement: string) => (/^[:({]/.test(statement.trim()) ? statement.trim() : `: ${statement.trim()}`);
/** A library entry as the axiom later checks see. */
const asAxiom = (e: Pick<Entry, 'name' | 'open' | 'statement'>) => `${e.open.length ? `open ${e.open.join(' ')} in\n` : ''}axiom ${e.name} ${signature(e.statement)}`;
/** Same statement, same namespaces: whitespace aside, a lemma already in the library. */
const sameStatement = (a: { statement: string; open: string[] }, b: { statement: string; open: string[] }) =>
  a.statement.replace(/\s+/g, ' ').trim() === b.statement.replace(/\s+/g, ' ').trim() && [...a.open].sort().join(' ') === [...b.open].sort().join(' ');

/** A posted statement, `(binders) : conclusion`, as one proposition: `∀ (binders), conclusion`. The split is at the
 *  first colon outside every bracket; Lean then checks that the result is the posted statement (checkText). */
export function asProp(statement: string): string {
  const s = statement.trim();
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if ('([{⟨'.includes(c)) depth++;
    else if (')]}⟩'.includes(c)) depth--;
    else if (c === ':' && depth === 0) {
      const binders = s.slice(0, i).trim(), conclusion = s.slice(i + 1).trim();
      return binders ? `∀ ${binders}, ${conclusion}` : conclusion;
    }
  }
  return s;
}
const STEP_ID = /^[A-Za-z][A-Za-z0-9_]{0,19}$/;
/** What is wrong with a plan's text, before Lean sees it. */
export function badPlan(sub: Submission): string[] {
  const out: string[] = [], steps = sub.steps;
  if (!(typeof sub.about === 'string' && sub.about.trim()) || sub.about.length > 1500) out.push('a plan needs `about`: the route in plain words (at most 1,500 characters)');
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 30) return [...out, 'a plan needs `steps`: 1 to 30 of them'];
  const ids: string[] = [];
  for (const st of steps) {
    const id = typeof st?.id === 'string' ? st.id : '?';
    if (!STEP_ID.test(id)) out.push(`step id ${JSON.stringify(st?.id)}: use a letter, then letters, digits or _ (at most 20 characters)`);
    if (ids.includes(id)) out.push(`step id ${id} is used twice`);
    if (!(typeof st?.plain === 'string' && st.plain.trim()) || st.plain.length > 400) out.push(`step ${id} needs \`plain\`: what it says in plain words (at most 400 characters)`);
    if (!(typeof st?.statement === 'string' && st.statement.trim()) || st.statement.length > 4000) out.push(`step ${id} needs a \`statement\` (at most 4,000 characters)`);
    else out.push(...badStatement(st.statement).map((e) => `step ${id}: ${e}`));
    if (st?.after !== undefined && !(Array.isArray(st.after) && st.after.every((a) => ids.includes(a)))) out.push(`step ${id}: \`after\` may name earlier steps only`);
    ids.push(id);
  }
  return out;
}
/** A posted step that a plan may break down: its statement and the namespaces it is read in. */
export interface Parent { statement: string; open: string[] }
/** The posted step a plan is for (the first list for the target that has a step of that id), if it names one. */
export function parentStep(sub: Pick<Submission, 'target' | 'step' | 'of'>, lib: Entry[]): Parent | undefined {
  if (!sub.step) return undefined;
  for (const l of [...stepLists(), ...planLists(lib)]) if (l.target === sub.target && (sub.of === undefined || (l.plan ?? 'posted') === sub.of)) { const st = l.steps.find((x) => x.id === sub.step); if (st) return { statement: st.statement, open: l.open }; }
  return undefined;
}
/** A plan as the lemma the library stores: every step a hypothesis; the conclusion is the target, or for a plan
 *  that breaks down a posted step, that step's statement (its own arguments follow the hypotheses). */
export const planStatement = (steps: PlanStep[], target: Pick<Target, 'name'>, parent?: Parent) => `${steps.map((st) => `(${st.id} : ${asProp(st.statement)})`).join(' ')} ${parent ? signature(parent.statement) : `: type_of% @${target.name}`}`;
/** The step lists that labs' plans post: one for each plan in the library. */
export const planLists = (lib: Entry[]): StepList[] => lib.filter((e) => e.plan).map((e) => ({
  target: e.plan!.target, ...(e.plan!.step ? { step: e.plan!.step } : {}), about: e.plan!.about, open: e.open, by: e.lab, plan: e.id,
  checked: `Proposed by ${e.lab}. Lean checked that these steps together prove ${e.plan!.step ? `step ${e.plan!.step}` : 'the target'} (library lemma ${e.name}). Nobody has checked that each step is true.`,
  steps: e.plan!.steps.map((st) => ({ id: st.id, plain: st.plain, statement: st.statement, after: st.after ?? [] })),
}));
/** For a plan whose steps are all proved: the proof of the target that puts them together. */
export const finishProof = (list: ReturnType<typeof stepStatus>[number], lib: Entry[]) => {
  const plan = lib.find((e) => e.id === list.plan);
  if (!plan || !list.steps.every((st) => st.provedBy)) return null;
  const term = [plan.name, ...list.steps.map((st) => st.provedBy!.name)].join(' ');
  // For a step, the lemma to send has the step's own arguments in scope: they are matched or found by assumption.
  return list.step ? `:= by apply ${term} <;> assumption` : `:= ${term}`;
};

/** The checked file: the board, the library as axioms, then the submission as `OSO.attempt`. After the proof, a lemma's
 *  statement is written again exactly as the library will store it (an axiom, after the proof so the proof cannot use it),
 *  and Lean must agree the two say the same thing: what later labs build on is what was proved. */
function checkText(sub: Submission, lib: Entry[], target: Target | undefined, parent?: Parent) {
  const opens = (sub.open ?? []).filter((o) => IDENT.test(o));
  const sig = sub.kind === 'target' ? `: type_of% @${target!.name}` : sub.kind === 'plan' ? planStatement(sub.steps!, target!, parent) : signature(sub.statement!);
  const head = [
    'import Board',
    'set_option autoImplicit false',
    '',
    '-- The shared library: lemmas other labs proved, stated as axioms.',
    ...lib.map(asAxiom),
    '',
    opens.length ? `open ${opens.join(' ')}` : '',
    `theorem OSO.attempt ${sig}`,
  ];
  const stored = sub.kind === 'lemma' ? sub.statement! : sub.kind === 'plan' ? sig : null;
  const same = stored !== null ? ['', asAxiom({ name: 'OSO.stored', open: opens, statement: stored }), 'example : type_of% @OSO.attempt = type_of% @OSO.stored := by with_reducible rfl', ''] : [''];
  // A plan: after the proof, each step is written again exactly as the board will post it (an axiom, read on its own),
  // and so is what the plan is for (the target, or the posted step in its own namespaces). The lemma Lean proved must
  // say exactly "these posted steps give that": inside the lemma a step's id could otherwise hide a real name that a
  // later step, or the conclusion, mentions, and the board would post steps the proof never assumed. (The axioms sit
  // in the namespace OSO, like a lemma's own check, and not in one of their own, which would hide names again.) Compared
  // without unfolding definitions: plain `rfl` can set Lean computing, e.g. the divisors of a 24-digit number.
  if (sub.kind === 'plan') {
    const inOpens = opens.length ? `open ${opens.join(' ')} in\n` : '';
    for (const st of sub.steps!) same.push(asAxiom({ name: `OSO.PlanStep_${st.id}`, open: opens, statement: st.statement }));
    if (parent) same.push(asAxiom({ name: 'OSO.PlanFor', open: parent.open, statement: parent.statement }));
    const goal = parent ? 'type_of% @OSO.PlanFor' : `type_of% @${target!.name}`;
    same.push(
      `example : type_of% @OSO.attempt = (${sub.steps!.map((st) => `(type_of% @OSO.PlanStep_${st.id}) → `).join('')}${goal}) := by first | with_reducible rfl | fail "the posted steps are not what the proof assumed: a step id hides a name that a step or the conclusion uses"`, '');
    for (const st of sub.steps!) same.push(
      `${inOpens}example : True := by first | (fail_if_success (have : type_of% @OSO.PlanStep_${st.id} = ${goal} := by with_reducible rfl)); trivial | fail "step ${st.id} is the target itself"`, '');
  }
  return { text: [head.join('\n'), sub.proof, ...same].join('\n'), firstProofLine: head.join('\n').split('\n').length + 1 };
}

/** Checks one submission against the current board and library. */
export async function checkOne(file: string, before?: Entry[]): Promise<Verdict> {
  let sub: Submission;
  try { sub = JSON.parse(readFileSync(file, 'utf8')); } catch { return { file, ok: false, errors: ['the file is not valid JSON'], uses: [], submission: null }; }
  const errors: string[] = [];
  const targets = board(), lib = before ?? library();
  const target = sub.kind === 'target' || sub.kind === 'plan' ? targets.find((t) => t.id === sub.target) : undefined;
  if (sub.kind !== 'lemma' && sub.kind !== 'target' && sub.kind !== 'plan') errors.push('`kind` must be "lemma", "target" or "plan"');
  if (sub.kind === 'plan') errors.push(...badPlan(sub));
  // A plan for a posted step: the step must be on the board, still open, read in its own namespaces, and no new
  // step may take the name of one of its arguments.
  const parent = sub.kind === 'plan' && target ? parentStep(sub, lib) : undefined;
  if (sub.kind === 'plan' && sub.step !== undefined) {
    if (sub.of !== undefined && !(typeof sub.of === 'string' && /^(posted|L\d+)$/.test(sub.of))) errors.push('`of` names the list the step is in: a plan\'s library id such as "L36", or "posted"');
    else if (!parent) errors.push(`no posted step ${JSON.stringify(sub.step)} for ${sub.target}${sub.of ? ` in ${sub.of}` : ''}; see "steps" in shared-run/state/summary.json`);
    else {
      if (lib.some((e) => e.kind === 'lemma' && sameStatement(e, parent))) errors.push(`step ${sub.step} is already proved: a plan for it is no longer needed`);
      const missing = parent.open.filter((o) => !(sub.open ?? []).includes(o));
      if (missing.length) errors.push(`\`open\` must include the step's namespaces: ${missing.join(', ')}`);
      for (const st of Array.isArray(sub.steps) ? sub.steps : []) if (typeof st?.id === 'string' && STEP_ID.test(st.id) && new RegExp(`(^|[^A-Za-z0-9_.'])${st.id}([^A-Za-z0-9_.']|$)`).test(parent.statement)) errors.push(`step id ${st.id} is also a name in the statement of step ${sub.step}: choose another id`);
    }
  }
  if (sub.kind === 'plan' && target && lib.some((e) => e.kind === 'target' && e.target === target.id)) errors.push(`${target.id} is already proved: a plan for it is no longer needed`);
  if ((sub.kind === 'target' || sub.kind === 'plan') && !target) errors.push(`unknown target ${JSON.stringify(sub.target)}; see shared-run/state/board.json`);
  if (sub.kind === 'lemma' && !(typeof sub.statement === 'string' && sub.statement.trim())) errors.push('a lemma needs a `statement`');
  if (typeof sub.proof !== 'string' || sub.proof.length > 60_000) errors.push('`proof` must be text (at most 60,000 characters)');
  if ((sub.open ?? []).some((o) => !IDENT.test(o))) errors.push('`open` must list namespaces only');
  if (sub.kind === 'lemma' && typeof sub.statement === 'string') errors.push(...badStatement(sub.statement));
  const mine = sub.kind === 'lemma' && typeof sub.statement === 'string' ? sub.statement : sub.kind === 'plan' && target && !errors.length ? planStatement(sub.steps!, target, parent) : null;
  const copy = mine !== null ? lib.find((e) => e.kind === 'lemma' && sameStatement(e, { statement: mine, open: (sub.open ?? []).filter((o) => IDENT.test(o)) })) : undefined;
  if (copy) errors.push(sub.kind === 'plan' ? `this plan is already in the library as ${copy.name}` : `this lemma is already in the library as ${copy.name}: cite it instead`);
  if (typeof sub.proof === 'string') errors.push(...banned(sub.proof, true));
  if (errors.length) return { file, ok: false, errors, uses: [], submission: sub };
  const { text, firstProofLine } = checkText(sub, lib, target, parent);
  const c = await compileAndRead(DIR, join(DIR, '.check'), text, 'OSO.attempt', 600_000);
  if (c.timedOut) return { file, ok: false, errors: ['Lean timed out (10 minutes)'], uses: [], submission: sub };
  const re = /^[^\n:]*\.lean:(\d+):(\d+): error(?:\([^)]*\))?: ([\s\S]*?)(?=^[^\n:]*\.lean:\d+:\d+: |(?![\s\S]))/gm;
  for (const m of c.out.matchAll(re)) errors.push(/^the posted steps are not what the proof assumed/.test(m[3].trim()) ? m[3].trim().split('\n')[0] : /^step \S+ is the target itself/.test(m[3].trim()) ? `${m[3].trim().split('\n')[0].replace('the target itself', sub.step ? `step ${sub.step} itself` : 'the target itself')}: a step must be something smaller` : `line ${Number(m[1]) - firstProofLine + 1}, column ${m[2]}: ${m[3].trim().slice(0, 1500)}`);
  const axioms = Array.isArray(c.axioms) ? c.axioms : null;
  const names = new Set(lib.map((e) => e.name));
  const uses = (axioms ?? []).filter((a) => names.has(a));
  const other = (axioms ?? []).filter((a) => !names.has(a) && !STANDARD_AXIOMS.includes(a));
  if (!errors.length && axioms === null) errors.push(`Lean did not accept the proof:\n${c.out.trim().slice(0, 2000)}`);
  if (other.length) errors.push(other.includes('sorryAx') ? 'the proof is incomplete (Lean reports `sorry`)' : `the proof depends on ${other.join(', ')}, which is not allowed`);
  return { file, ok: errors.length === 0, errors, uses: lib.filter((e) => uses.includes(e.name)).map((e) => e.id), submission: sub, ...(mine !== null ? { stated: mine } : {}) };
}

/** Everyone's credit: each target's bounty, paid once, flowing back through the library under α. */
export function credit(lib: Entry[], targets: Target[]) {
  const byId = new Map(lib.map((e) => [e.id, e]));
  const earned = new Map<string, number>(), lab = new Map<string, number>();
  const pay = (id: string, v: number) => {
    const e = byId.get(id)!;
    const parents = e.uses.filter((u) => byId.has(u));
    const keep = parents.length ? ALPHA * v : v;
    earned.set(id, (earned.get(id) ?? 0) + keep);
    lab.set(e.lab, (lab.get(e.lab) ?? 0) + keep);
    for (const p of parents) pay(p, ((1 - ALPHA) * v) / parents.length);
  };
  const paid = new Set<string>();
  // A proof copied from an open pull request can finish its check first; the bounty goes to the one opened first.
  const when = (e: Entry) => e.prAt ?? e.at;
  for (const e of [...lib].sort((a, b) => when(a).localeCompare(when(b)))) {
    if (e.kind !== 'target' || !e.target || paid.has(e.target)) continue;
    const t = targets.find((x) => x.id === e.target);
    if (!t) continue;
    paid.add(e.target);
    pay(e.id, t.bounty);
  }
  return { entries: Object.fromEntries(earned), labs: Object.fromEntries(lab), solved: [...paid] };
}

/** The public summary the site reads: board, labs, latest verdicts, solved targets. */
function summarize() {
  const targets = board(), lib = library(), c = credit(lib, targets);
  const verdicts = read<{ at: string; lab: string; pr: number; ok: boolean; kind: string; target: string | null; id: string | null; errors: string[] }[]>(join(STATE, 'verdicts.json'), []);
  const day = Date.now() - 86_400_000;
  const labs = [...new Set([...lib.map((e) => e.lab), ...verdicts.map((v) => v.lab)])].map((name) => ({
    name, points: Math.round((c.labs[name] ?? 0) * 10) / 10, proofs: lib.filter((e) => e.lab === name).length,
    lastAt: [...lib.filter((e) => e.lab === name).map((e) => e.at), ...verdicts.filter((v) => v.lab === name).map((v) => v.at)].sort().at(-1) ?? null,
  })).sort((a, b) => b.points - a.points || b.proofs - a.proofs);
  write(join(STATE, 'summary.json'), {
    alpha: ALPHA, updatedAt: new Date().toISOString(),
    activeLabs: labs.filter((l) => l.lastAt && Date.parse(l.lastAt) > day).length,
    targets: targets.map((t) => ({ ...t, solvedBy: lib.find((e) => e.kind === 'target' && e.target === t.id)?.lab ?? null })),
    library: lib.map((e) => ({ id: e.id, lab: e.lab, kind: e.kind, target: e.target, uses: e.uses, at: e.at, pr: e.pr, points: Math.round((c.entries[e.id] ?? 0) * 10) / 10, statement: e.statement })),
    // Posted step lists, then labs' plans. A plan with every step proved carries the proof that finishes its target.
    steps: ((all) => all.map((l) => {
      // What the plan is for: the target, or one posted step of it (found in another list for the same target).
      const of = l.plan ? lib.find((e) => e.id === l.plan)?.plan?.of : undefined;
      const parent = l.step ? all.filter((x) => x !== l && x.target === l.target && (of === undefined || (x.plan ?? 'posted') === of)).flatMap((x) => x.steps).find((st) => st.id === l.step) : undefined;
      const done = l.step ? !!parent?.provedBy : lib.some((e) => e.kind === 'target' && e.target === l.target);
      const finish = l.plan && !done && (!l.step || parent) ? finishProof(l, lib) : null;
      return finish ? { ...l, finish, ...(parent ? { finishAs: { statement: parent.statement, open: parent.open } } : {}) } : l;
    }))(stepStatus([...stepLists(), ...planLists(lib)], lib)),
    labs, feed: verdicts.slice(-40).reverse(),
  });
}

const main = import.meta.url === pathToFileURL(process.argv[1] ?? '').href;
const [cmd, ...args] = main ? process.argv.slice(2) : ['(imported)'];
const flag = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
if (cmd === 'board') {
  const b = makeBoard();
  write(join(STATE, 'board.json'), b);
  if (!existsSync(join(STATE, 'library.json'))) write(join(STATE, 'library.json'), []);
  summarize();
  console.log(b.map((t) => `${t.id.padEnd(34)} ${t.status.padEnd(7)} ${String(t.bounty).padStart(5)}  ${t.name}`).join('\n'));
} else if (cmd === 'check') {
  const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--out');
  const verdicts: Verdict[] = [];
  for (const f of files) verdicts.push(await checkOne(f));
  if (flag('--out')) writeFileSync(flag('--out')!, JSON.stringify(verdicts, null, 1));
  for (const v of verdicts) console.log(`${v.ok ? 'PASS' : 'FAIL'} ${v.file}${v.uses.length ? ` (uses ${v.uses.join(', ')})` : ''}${v.errors.length ? '\n  ' + v.errors.join('\n  ') : ''}`);
  process.exitCode = verdicts.every((v) => v.ok) ? 0 : 1;
} else if (cmd === 'apply') {
  const verdicts: Verdict[] = JSON.parse(readFileSync(args[0], 'utf8'));
  const lab = flag('--lab'), pr = Number(flag('--pr')), dir = flag('--files'), prAt = flag('--pr-at') ?? null;
  if (!lab || !IDENT.test(lab.replace(/-/g, '_'))) throw new Error('--lab <github user> is required');
  const lib = library(), log = read<{ pr: number; ok: boolean; errors: string[]; [k: string]: unknown }[]>(join(STATE, 'verdicts.json'), []), at = new Date().toISOString();
  const out = (vs: Verdict[]) => { if (flag('--out')) writeFileSync(flag('--out')!, JSON.stringify(vs, null, 1)); };
  // A pull request is recorded once. If it comes again (it was recorded but closing it failed), nothing changes;
  // the verdicts go back as they were recorded, so the comment says the same as the record.
  const earlier = pr ? log.filter((v) => v.pr === pr) : [];
  if (earlier.length) {
    out(verdicts.map((v, i) => ({ ...v, ok: earlier[i]?.ok ?? false, errors: earlier[i]?.errors ?? v.errors })));
    console.log(`#${pr} is already recorded; nothing changed`);
    process.exit(0);
  }
  // The verdicts come from the check job, where the submission's Lean ran: trust a pass only if its submission
  // is exactly a file of the pull request (fetched here from GitHub) and passes the text rules again.
  const fromPr = dir ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => { try { return JSON.stringify(JSON.parse(readFileSync(join(dir, f), 'utf8'))); } catch { return ''; } }) : null;
  for (const v of verdicts) {
    if (v.ok && (!v.submission || (fromPr && !fromPr.includes(JSON.stringify(v.submission))) || banned(v.submission.proof, true).length || (v.submission.kind === 'lemma' && badStatement(v.submission.statement ?? '').length) || (v.submission.kind === 'plan' && (badPlan(v.submission).length || !board().some((x) => x.id === v.submission!.target) || (v.submission.step !== undefined && !parentStep(v.submission, lib)))))) {
      v.ok = false; v.errors = ['the verdict does not match the pull request'];
    }
    const s = v.submission;
    // The library may have grown since the check: a lemma recorded meanwhile with the same statement wins.
    const t = s && s.kind !== 'lemma' ? board().find((x) => x.id === s.target) : undefined;
    // What the library stores: a lemma's statement as sent; a plan as the lemma "these steps prove the target".
    const stated = !v.ok || !s ? null : s.kind === 'lemma' ? s.statement ?? '' : s.kind === 'plan' ? planStatement(s.steps!, t!, parentStep(s, lib)) : null;
    // Apply builds a plan's statement again, from the board as it is now. If that is not the statement the check
    // job checked (the list its step is in changed meanwhile), nothing is stored: the lab sends it again.
    if (stated !== null && s!.kind === 'plan' && v.stated !== stated) { v.ok = false; v.errors = ['the board changed between the check and the record: send the plan again']; }
    const copy = stated !== null ? lib.find((e) => e.kind === 'lemma' && sameStatement(e, { statement: stated, open: (s!.open ?? []).filter((o) => IDENT.test(o)) })) : undefined;
    if (copy) { v.ok = false; v.errors = [s!.kind === 'plan' ? `this plan is already in the library as ${copy.name}` : `this lemma is already in the library as ${copy.name}: cite it instead`]; }
    let id: string | null = null;
    if (v.ok && s) {
      id = `L${lib.length + 1}`;
      lib.push({ id, name: `OSO.${id}`, lab, pr: pr || null, at, prAt, kind: s.kind === 'target' ? 'target' : 'lemma', target: s.kind === 'target' ? s.target! : null,
        statement: s.kind === 'target' ? `: type_of% @${t!.name}` : stated!, proof: s.proof, open: (s.open ?? []).filter((o) => IDENT.test(o)), uses: v.uses,
        ...(s.kind === 'plan' ? { plan: { target: s.target!, ...(s.step !== undefined ? { step: s.step } : {}), ...(s.step !== undefined && typeof s.of === 'string' ? { of: s.of } : {}), about: s.about!, steps: s.steps!.map((st) => ({ id: st.id, plain: st.plain, statement: st.statement, after: st.after ?? [] })) } } : {}) });
    }
    log.push({ at, lab, pr, ok: v.ok, kind: s?.kind ?? '?', target: s?.target ?? null, id, errors: v.errors.slice(0, 3).map((e) => e.slice(0, 300)) });
  }
  write(join(STATE, 'library.json'), lib);
  write(join(STATE, 'verdicts.json'), log);
  summarize();
  out(verdicts);
  console.log(`applied ${verdicts.length} verdict(s) for ${lab}; library has ${lib.length}`);
} else if (cmd === 'audit') {
  // Check every library entry again, each against only the entries before it: anyone can confirm the whole library.
  const lib = library(), tmp = join(DIR, '.check', 'audit');
  mkdirSync(tmp, { recursive: true });
  let bad = 0;
  for (const [i, e] of lib.entries()) {
    const f = join(tmp, `${e.id}.json`);
    writeFileSync(f, JSON.stringify(e.kind === 'target' ? { kind: 'target', target: e.target, proof: e.proof, open: e.open } : e.plan ? { kind: 'plan', target: e.plan.target, ...(e.plan.step ? { step: e.plan.step } : {}), ...(e.plan.of ? { of: e.plan.of } : {}), about: e.plan.about, steps: e.plan.steps, proof: e.proof, open: e.open } : { kind: 'lemma', statement: e.statement, proof: e.proof, open: e.open }));
    const v = await checkOne(f, lib.slice(0, i));
    const usesOk = [...v.uses].sort().join() === [...e.uses].sort().join();
    // A plan's stored statement is built from its steps: it must still be what they give (later proofs rely on it).
    const t = e.plan ? board().find((x) => x.id === e.plan!.target) : undefined;
    if (e.plan && v.ok && !(t && planStatement(e.plan.steps, t, parentStep({ target: e.plan.target, step: e.plan.step, of: e.plan.of }, lib.slice(0, i))) === e.statement)) { v.ok = false; v.errors = ['the stored statement is not the one its steps give']; }
    if (!v.ok || !usesOk) bad++;
    console.log(`${v.ok && usesOk ? 'OK  ' : 'BAD '} ${e.id} (${e.lab}, #${e.pr})${v.ok ? (usesOk ? '' : `: uses ${v.uses.join(', ')}, recorded ${e.uses.join(', ')}`) : ': ' + v.errors.join(' / ').slice(0, 300)}`);
  }
  console.log(`${lib.length - bad} of ${lib.length} entries check again`);
  if (bad) process.exitCode = 1;
} else if (cmd === 'credit') {
  summarize();
  console.log(JSON.stringify(credit(library(), board()), null, 1));
} else if (main) {
  console.error('usage: node scripts/shared.ts board | check <file.json>... [--out v.json] | apply <v.json> --lab <user> --pr <n> [--pr-at time] | audit | credit');
  process.exitCode = 2;
}

/** Every theorem, lemma and alias name in Mathlib's source (last part only, with its namespace when one is open),
 *  read once and cached: for suggesting the real name when the model uses one Lean does not know. */
export function mathlibNames(): string[] {
  const cache = join('shared-run', '.mathlib-names-2.json'), root = join('shared-run', '.lake', 'packages', 'mathlib', 'Mathlib');
  if (existsSync(cache)) return JSON.parse(readFileSync(cache, 'utf8'));
  const names: string[] = [];
  const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.lean')) {
    const ns: string[] = [];
    for (const line of readFileSync(p, 'utf8').split('\n')) {
      const n = /^namespace\s+(\S+)/.exec(line); if (n) { ns.push(n[1]); continue; }
      const e = /^end\s+(\S+)/.exec(line); if (e && ns.at(-1) === e[1]) { ns.pop(); continue; }
      const m = /^(?:@\[[^\]]*\]\s*)?(?:protected\s+|nonrec\s+)*(?:theorem|lemma|alias)\s+([^\s(:{\[]+)/.exec(line);
      if (m && !m[1].startsWith('_')) names.push(m[1].startsWith('_root_.') ? m[1].slice(7) : ns.length && m[1].startsWith(ns.join('.') + '.') ? m[1] : [...ns, m[1]].join('.'));
    } } } };
  if (existsSync(root)) walk(root);
  writeFileSync(cache, JSON.stringify(names));
  return names;
}

/** For each name Lean did not know, the Mathlib names whose words match it best. */
export function suggestions(errors: string[]) {
  const unknown = [...new Set(errors.join('\n').matchAll(/Unknown (?:constant|identifier) [`']?([^\s`']+)/g))].map((m) => m[1]);
  if (!unknown.length) return '';
  const words = (s: string) => new Set(s.split('.').pop()!.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().split(/[_']+/).filter(Boolean));
  const all = mathlibNames();
  const lines = [...new Set(unknown)].slice(0, 4).map((u) => {
    const w = words(u), ns = u.includes('.') ? u.split('.').slice(0, -1).join('.') : '';
    const scored = all.map((n) => { const x = words(n); let s = 0; for (const a of w) if (x.has(a)) s++; return { n, s: s / (w.size + x.size - s) + (ns && n.startsWith(ns + '.') ? 0.2 : 0) }; });
    const best = scored.sort((a, b) => b.s - a.s || a.n.length - b.n.length).slice(0, 5).filter((x) => x.s > 0.3).map((x) => x.n);
    return best.length ? `- \`${u}\` does not exist. Names that do: ${best.map((b) => `\`${b}\``).join(', ')}` : `- \`${u}\` does not exist.`;
  });
  return `\nNames:\n${lines.join('\n')}\n`;
}
