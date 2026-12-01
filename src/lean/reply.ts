// How a Lean lab's reply is read: its action line, its code, and a new lemma's parts.

/** A proof's size: its names, numbers and signs, with comments and spaces left out. Give it the proof only, not the statement. */
export const proofSize = (proof: string) =>
  proof.replace(/\/-[\s\S]*?-\//g, '').replace(/--[^\n]*/g, '').match(/[A-Za-z_][\w'.]*|\d+|[^\s\w]/g)?.length ?? 0;

/** Splits an agent's `theorem name signature := proof` into its parts. */
export function parseLemma(code: string): { name: string; signature: string; proof: string } | null {
  const m = /^\s*(?:theorem|lemma)\s+([A-Za-z_][\w']*)\s+([\s\S]*)$/.exec(code);
  if (!m) return null;
  const rest = m[2];
  const assign = rest.indexOf(':=');
  const alt = rest.search(/\n\s*\|/);
  const cut = alt >= 0 && (assign < 0 || alt < assign) ? alt + 1 : assign;
  if (cut < 0) return null;
  return { name: m[1], signature: rest.slice(0, cut).trim(), proof: rest.slice(cut).replace(/^\n/, '') };
}

/** A reply's action and its code. Labs often leave out the code fence, put the ACTION line inside it, or wrap the proof in
 *  namespace lines; these are read the same way, and the code then goes through the same checks. */
export function parseReply(text: string): { action: RegExpExecArray | null; code: string | null } {
  const action = /ACTION:\s*(target|conjecture|lemma)\s*([A-Za-z0-9-]*)/i.exec(text);
  const fenced = [...text.matchAll(/```(?:lean4?|)\s*\n([\s\S]*?)(?:```|$)/g)].map((m) => m[1]).pop();
  const raw = fenced ?? (action ? text.slice(action.index).split('\n').slice(1).join('\n') : '');
  let lines = raw.split('\n').filter((l) => !/^\s*ACTION:/i.test(l));
  const trim = () => { while (lines.length && !lines[0].trim()) lines.shift(); while (lines.length && !lines.at(-1)!.trim()) lines.pop(); };
  trim();
  for (let open = /^\s*namespace\s+([\w.]+)\s*$/.exec(lines[0] ?? ''); open && new RegExp(`^\\s*end\\s+${open[1].replace(/\./g, '\\.')}\\s*$`).test(lines.at(-1) ?? ''); open = /^\s*namespace\s+([\w.]+)\s*$/.exec(lines[0] ?? '')) { lines = lines.slice(1, -1); trim(); }
  return { action, code: lines.length ? lines.join('\n') : null };
}

/** A posted target's proof from a lab's code: any `theorem name statement` in front is dropped, and a bare `by` gets its `:=`. */
export const proofBody = (code: string) => {
  const body = code.replace(/^\s*(?:theorem|lemma)\s+[\w'.]+\b[\s\S]*?(?=:=|\n\s*\|)/, '');
  return /^\s*by\b/.test(body) ? ':= ' + body.trimStart() : body;
};
