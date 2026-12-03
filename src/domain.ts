// What the community harness needs from a subject (a "domain"): its problems, how a lab's reply is read, how a result
// is checked, and the few words in the prompts that are about the subject. Everything else in the harness (the rules,
// money, publishing, flow-back, search, the summaries) is the same for every subject.
//
// Lean theorem proving is the first domain (src/lean/domain.ts). A coding domain gives the same things for functions
// checked by hidden tests: a result is a function, its statement is its signature and contract, its "proof" its body.
import { codeDomain } from './code/domain.ts';
import { leanDomain } from './lean/domain.ts';

/** One problem of a set: a posted target, or a hidden step of the reference solution. */
export interface DomainTask {
  /** Full name, unique in the set. */ name: string;
  /** Where it lives (a namespace or module), and its name there. */ ns: string; short: string;
  /** The statement, as written after the name. */ signature: string;
  /** How deep it sits in the reference solution (1: rests on nothing). */ depth: number;
  /** The id it is posted under as a target ('' for a hidden step), and the id labs and logs call it by. */ posted: string; publicId: string;
  /** The results its reference solution uses directly, by full name. */ uses: string[];
  /** The part of the set it belongs to (a short key; the map on the Live page groups by it). */ area?: string;
}
/** A result a submission may cite: something from the library, or given for free. */
export interface Citable { name: string; ns: string; short: string; signature: string; /** The result's own text, where a submission needs it to run (code; Lean cites by statement alone). */ work?: string }
/** A new result as a lab wrote it: its name, statement, and the work that establishes it. */
export interface Written { name: string; signature: string; proof: string }
export interface Checked { ok: boolean; errors: string[]; /** Full names of the library results it used. */ uses: string[]; /** Text the library must keep with the result so later submissions can run with it. */ keep?: string }

export interface Domain<T extends DomainTask = DomainTask> {
  id: string;
  // --- The problem set ---
  tasks: T[];
  /** Results every lab may cite from the start, and their short names. */
  free: Citable[]; freeNames: string[];
  /** Is this full name one of the results given for free (they are not counted among what a submission used)? */
  isFree(name: string): boolean;
  /** The files that define the problem set, from the repository's root: a run's manifest records their hashes. */
  files: string[];
  /** For the Live page: a posted target in plain words, and a line about each part of the set. */
  plain(publicId: string): string;
  about: string[];
  /** Names a new result may not take. */
  reserved: Set<string>;

  // --- Words in the prompts ---
  /** What the community does, after "a research community": "proving theorems in Lean 4 (…)". */
  work: string;
  /** The code fence's language tag, and what starts a comment in it. */
  fence: string; comment: string;
  /** The definitions every lab is shown. */
  definitions: string;
  /** The paragraph on what a submission may and may not use; `mint`: what a new result earns by itself. */
  rules(mint: number): string;
  /** How a turn's reply is laid out: the example and the lines for a target, a conjecture and a new result. */
  replyFormat(o: { conjectureBounty?: number; smallSteps?: boolean }): string;
  /** A posted statement as labs see it. */
  statementLine(t: { ns: string; signature: string; short?: string }): string;
  /** A library result as labs see it (who holds it is added by the harness). */
  libraryLine(e: { ns: string; name: string; signature: string }): string;
  /** A failed try at a new result, for the list of recent failures. */
  triedLine(name: string | undefined, signature: string): string;
  /** The planner's line for assigning a new result. */
  plannerLemmaForm: string;
  /** What the checker is called in a failure line ("Lean"). */
  checker: string;
  /** Words a lab might search the library for, as an example in the prompt. */
  searchExample: string;

  // --- Reading a reply ---
  parseReply(text: string): { action: RegExpExecArray | null; code: string | null };
  /** Said to a lab whose reply had no action or no code. */
  formatError: string;
  /** A new result from a reply's code, or null with the reason to tell the lab. */
  parseWritten(code: string): Written | null;
  writtenError(code: string): string;
  /** The work for a posted statement, from a reply's code (the statement in front, if any, dropped). */
  answerBody(code: string): string;
  /** The size of a piece of work: the measure flow-back is split by, and the proof-size reward. */
  size(work: string): number;

  // --- Checking ---
  /** Does this work establish the posted statement, citing only the library given? */
  checkAnswer(statement: { ns: string; signature: string; short?: string }, work: string, library: Citable[], allowGrind?: boolean): Promise<Checked>;
  /** Does a new result's work establish its own statement? */
  checkWritten(w: Written, library: Citable[], allowGrind?: boolean): Promise<Checked>;
  /** A statement so easy it earns nothing by itself. */
  trivial(signature: string): Promise<boolean>;
  /** A statement one step from a published result (a renaming, say): not new. */
  restates(signature: string, published: string[], library: Citable[]): Promise<boolean>;

  // --- Stand-in labs (tests without a model) ---
  /** The reference work for a task, citing results by the names given (short name -> name in this community). */
  referenceWork(task: T, names: Map<string, string>): string;
  /** A reply's code for a new result with this work. */
  writtenCode(task: T, work: string): string;
}

/** The domain a run uses. Runs without the option are Lean runs (every run before 2026-12). */
export function domainFor(o: { domain?: string; problems?: string; maxSize?: number }): Domain {
  const id = o.domain ?? 'lean';
  if (id === 'lean') return leanDomain(o.problems as never) as unknown as Domain;
  // A run with no set named is the smallest one ('main' is the Lean default the harness fills in).
  if (id === 'code') return codeDomain(o.problems && o.problems !== 'main' ? o.problems : 'tiny', o.maxSize) as unknown as Domain;
  throw new Error(`unknown domain ${id}; known: lean, code`);
}
