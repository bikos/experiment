// Lean theorem proving as a domain of the community harness (src/domain.ts): the problem sets, Lean as the checker,
// and the Lean words in the prompts. The wording is the same as before the harness was split from it (2026-11-30).
import type { Checked, Citable, Domain, Written } from '../domain.ts';
import { check } from './checker.ts';
import { parseLemma, parseReply, proofBody, proofSize } from './reply.ts';
import { referenceProof } from './selftest.ts';
import { problemFiles } from './manifest.ts';
import { AREAS, definedNames, definitions, FREE, loadTasks, parseReference, PLAIN, type Problems, type Task } from './tasks.ts';

/** Statements one basic tactic proves: citable, but they earn nothing. */
const TRIVIAL = [':= by rfl', ':= by decide', ':= by simp', ':= by omega', ':= by simp_all', ':= by simp [u]'];
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

export function leanDomain(problems: Problems = 'main'): Domain<Task> {
  const ref = parseReference(problems), tasks = loadTasks(problems);
  const checked = async (statement: { ns: string; signature: string }, proof: string, library: Citable[], allowGrind?: boolean): Promise<Checked> =>
    check(statement, proof, { library, ...(allowGrind !== undefined ? { allowGrind } : {}), problems });
  return {
    id: 'lean',
    tasks,
    plain: (publicId) => PLAIN[publicId] ?? '',
    about: [...new Set(tasks.map((t) => t.area))].map((a) => AREAS[a]).filter(Boolean),
    free: FREE.filter((name) => ref.has(name)).map((name) => ({ name, ...ref.get(name)! })),
    freeNames: FREE.map((f) => f.split('.').pop()!),
    isFree: (name) => FREE.includes(name),
    files: problemFiles(problems).map((f) => `lean/${f}`),
    reserved: new Set(definedNames(problems)),

    work: 'proving theorems in Lean 4 (version 4.35.0, core library only, no Mathlib)',
    fence: 'lean',
    comment: '--',
    definitions: definitions(problems).trim(),
    rules: (mint) => `Proof rules: core lemmas and tactics such as simp, omega, decide, induction, cases and rw may be used. Not allowed: sorry, admit, native_decide, grind, search tactics (exact?, apply?), commands and set_option. Cite library results by the names shown. A lemma that a single basic tactic proves (rfl, decide, simp, omega) counts as trivial: you may cite it${mint ? ', but it earns no mint' : ''}.`,
    replyFormat: (o) => `Each turn, take exactly one action, and reply with exactly one \`\`\`lean code block. A reply looks like this:
ACTION: target <ID>
\`\`\`lean
:= by
  simp
\`\`\`
- To prove a posted target, start your reply with the line ACTION: target <ID>, and give the proof that completes \`theorem attempt <statement>\` (starting with := or with | match arms).
${o.conjectureBounty !== undefined ? `- To prove a posted conjecture, start your reply with the line ACTION: conjecture <ID>, and give the proof that completes \`theorem attempt <statement>\` (starting with := or with | match arms). A conjecture is an intermediate result the community wants; it earns a bounty of ${o.conjectureBounty} when it is published, and can then be cited by the name shown.\n` : ''}- To state and prove a new lemma, start with ACTION: lemma, and give the whole declaration: \`theorem <name> <statement> := <proof>\`. Choose lemmas that bring a target within reach.${o.smallSteps ? ' Prove one small lemma each turn, one you can finish in a few lines. Do not work out the whole proof of a target in one reply: the library keeps what you prove, and you can build on it next turn.' : ''}`,
    statementLine: (t) => `theorem attempt ${norm(t.signature)}${t.ns === 'OSO.M2' ? '   -- stated inside namespace M2' : ''}`,
    libraryLine: (e) => `theorem ${e.ns === 'OSO' ? '' : e.ns.replace(/^OSO\./, '') + '.'}${e.name} ${e.signature}`,
    triedLine: (name, signature) => `theorem ${name ?? '?'} ${norm(signature)}`,
    plannerLemmaForm: 'lemma `theorem <name> <statement>`',
    checker: 'Lean',
    searchExample: 'prod mod prime',

    parseReply,
    formatError: 'Start with ACTION: target <ID> or ACTION: lemma, then one ```lean code block.',
    parseWritten: parseLemma,
    writtenError: (code) => (/^\s*(?:theorem|lemma)\s+[\w']+\./.test(code) ? 'Lemma names cannot contain a dot: use a plain name such as pow_add.' : 'Give the whole declaration: theorem <name> <statement> := <proof>.'),
    answerBody: proofBody,
    size: (work) => proofSize(work.replace(/^\s*:=/, '')),

    checkAnswer: (statement, work, library, allowGrind) => checked(statement, proofBody(work), library, allowGrind),
    // A lemma may call itself (recursion): inside the check its own name is `attempt`.
    checkWritten: (w: Written, library, allowGrind) => checked({ ns: 'OSO', signature: w.signature }, w.proof.replace(new RegExp(`(?<![\\w.])${w.name}(?![\\w'])`, 'g'), 'attempt'), library, allowGrind),
    trivial: async (signature) => {
      for (const tac of TRIVIAL) if ((await check({ ns: 'OSO', signature }, tac, { library: [], problems })).ok) return true;
      return false;
    },
    restates: async (signature, published, library) =>
      (await check({ ns: 'OSO', signature }, `:= by first ${published.map((n) => `| (apply ${n} <;> assumption) | (apply ${n}; done)`).join(' ')}`, { library, problems })).ok,

    referenceWork: (task, names) => {
      let proof = referenceProof(task);
      for (const [short, name] of names) if (name !== short) proof = proof.replace(new RegExp(`(?<![\\w.])${short}(?![\\w'])`, 'g'), name);
      return proof;
    },
    writtenCode: (task, work) => `theorem ${task.short} ${task.signature} ${work.trimStart().startsWith('|') ? '\n' + work : work}`,
  };
}
