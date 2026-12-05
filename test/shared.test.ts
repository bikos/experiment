// The shared run's posted steps: a step counts as proved only by a library lemma with exactly its statement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepLists, stepStatus, type Entry, type StepList } from '../scripts/shared.ts';

const list: StepList = {
  target: '1052.even_of_isUnitaryPerfect', about: '', checked: '', open: ['Erdos1052'],
  steps: [{ id: 'S1', plain: '', statement: '(n : ℕ) (hn : 1 < n) : 0 < n', after: [] }, { id: 'S2', plain: '', statement: '(n : ℕ) : n ≤ n', after: ['S1'] }],
};
const entry = (id: string, statement: string, open = ['Erdos1052'], kind: Entry['kind'] = 'lemma'): Entry =>
  ({ id, name: `OSO.${id}`, lab: 'alice', pr: 1, at: '', kind, target: null, statement, proof: '', open, uses: [] });

test('a step is proved by a library lemma with the same statement, whitespace aside', () => {
  const [l] = stepStatus([list], [entry('L1', '(n : ℕ)   (hn : 1 < n) :  0 < n')]);
  assert.deepEqual(l.steps[0].provedBy, { id: 'L1', name: 'OSO.L1', lab: 'alice' });
  assert.equal(l.steps[1].provedBy, null);
});

test('a lemma in other namespaces, of another statement, or a target does not prove a step', () => {
  const [l] = stepStatus([list], [entry('L1', '(n : ℕ) (hn : 1 < n) : 0 < n', []), entry('L2', '(m : ℕ) : m ≤ m'), entry('L3', '(n : ℕ) : n ≤ n', ['Erdos1052'], 'target')]);
  assert.equal(l.steps[0].provedBy, null);
  assert.equal(l.steps[1].provedBy, null);
});

test('posted step lists are well formed: ids unique, "after" names earlier steps', () => {
  for (const l of stepLists()) {
    const ids = l.steps.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length, l.target);
    l.steps.forEach((s, i) => { for (const a of s.after) assert.ok(ids.slice(0, i).includes(a), `${l.target} ${s.id} after ${a}`); });
    for (const s of l.steps) assert.ok(s.statement && !s.statement.includes(':='), `${l.target} ${s.id}`);
  }
});

test('lab issues: a title is done once its target or posted step is proved', async () => {
  const { doneBy } = await import('../scripts/shared-labs.ts');
  const s = {
    targets: [{ id: '23.variants.n1', solvedBy: 'bikos' }, { id: '1052.even_of_isUnitaryPerfect', solvedBy: null }],
    steps: [{ target: '1052.even_of_isUnitaryPerfect', steps: [{ id: 'S1a', provedBy: { name: 'OSO.L17', lab: 'himalayajung' } }, { id: 'S2c', provedBy: null }] }],
  };
  assert.match(doneBy('Lab: working on 23.variants.n1', s)!, /proved by @bikos/);
  assert.match(doneBy('Lab: working on 1052 lemma step_1052_S1a', s)!, /step S1a .* \(OSO\.L17\)/);
  assert.equal(doneBy('Lab: working on 1052 lemma step_1052_S2c', s), null);
  assert.equal(doneBy('Lab: working on 1052.even_of_isUnitaryPerfect', s), null);
});

test('a plan: steps become hypotheses of one lemma that concludes the target', async () => {
  const { asProp, planStatement, badPlan } = await import('../scripts/shared.ts');
  assert.equal(asProp('(n : ℕ) (hn : 0 < n) : n ≠ 0'), '∀ (n : ℕ) (hn : 0 < n), n ≠ 0');
  assert.equal(asProp(': (0 : ℕ) < 1'), '(0 : ℕ) < 1');
  assert.equal(asProp('{s : Finset ℕ} [inst : Fact (1 < 2)] (h : ∀ x : ℕ, x ∈ s) : s.card = 0'), '∀ {s : Finset ℕ} [inst : Fact (1 < 2)] (h : ∀ x : ℕ, x ∈ s), s.card = 0');
  const steps = [{ id: 'A', plain: 'a', statement: '(n : ℕ) : n ≤ n' }, { id: 'B', plain: 'b', statement: ': True', after: ['A'] }];
  assert.equal(planStatement(steps, { name: 'Erdos23.erdos_23' }), '(A : ∀ (n : ℕ), n ≤ n) (B : True) : type_of% @Erdos23.erdos_23');
  const plan = { kind: 'plan' as const, target: '23.main', about: 'the route', steps, proof: ':= sorry' };
  assert.deepEqual(badPlan(plan), []);
  const bad = (change: object, re: RegExp) => assert.ok(badPlan({ ...plan, ...change }).some((e) => re.test(e)), String(re));
  bad({ about: '' }, /about/);
  bad({ steps: [] }, /1 to 30/);
  bad({ steps: [steps[0], steps[0]] }, /used twice/);
  bad({ steps: [{ ...steps[0], id: '1a' }] }, /step id/);
  bad({ steps: [{ ...steps[0], statement: '(n : ℕ) : n = n := rfl' }] }, /:=/);
  bad({ steps: [{ ...steps[0], statement: ': True\ntheorem x : False' }] }, /step A/);
  bad({ steps: [{ ...steps[0], after: ['B'] }, steps[1]] }, /earlier steps/);
  bad({ steps: [{ ...steps[0], plain: '' }] }, /plain/);
});

test('a plan in the library posts its steps; when all are proved it carries the proof that finishes the target', async () => {
  const { planLists, finishProof } = await import('../scripts/shared.ts');
  const plan: Entry = { ...entry('L5', '(A : ∀ (n : ℕ), n ≤ n) (B : True) : type_of% @T', ['Erdos23']), lab: 'carol',
    plan: { target: '23.main', about: 'the route', steps: [{ id: 'A', plain: 'a', statement: '(n : ℕ) : n ≤ n' }, { id: 'B', plain: 'b', statement: ': True', after: ['A'] }] } };
  const lists = planLists([entry('L1', ': True'), plan]);
  assert.equal(lists.length, 1);
  assert.deepEqual([lists[0].target, lists[0].by, lists[0].plan, lists[0].open], ['23.main', 'carol', 'L5', ['Erdos23']]);
  assert.match(lists[0].checked, /Proposed by carol.*OSO\.L5.*Nobody has checked that each step is true/);
  assert.deepEqual(lists[0].steps.map((s) => s.after), [[], ['A']]);
  const half = [plan, entry('L6', '(n : ℕ) : n ≤ n', ['Erdos23'])];
  assert.equal(finishProof(stepStatus(planLists(half), half)[0], half), null);
  // The plan lemma is not one of its own steps, and a step counts only in the plan's namespaces.
  const all = [...half, entry('L7', ': True', []), entry('L8', ': True', ['Erdos23'])];
  assert.equal(finishProof(stepStatus(planLists(all), all)[0], all), ':= OSO.L5 OSO.L6 OSO.L8');
});

test('a plan for a posted step: the step\'s statement is the conclusion, and its finishing proof is a lemma for the step', async () => {
  const { planStatement, planLists, finishProof } = await import('../scripts/shared.ts');
  const steps = [{ id: 'A', plain: 'a', statement: '(n : ℕ) : n ≤ n' }, { id: 'B', plain: 'b', statement: ': True' }];
  assert.equal(planStatement(steps, { name: 'T' }, { statement: '(m : ℕ) (hm : 0 < m) : m ≠ 0', open: [] }), '(A : ∀ (n : ℕ), n ≤ n) (B : True) (m : ℕ) (hm : 0 < m) : m ≠ 0');
  assert.equal(planStatement(steps, { name: 'T' }, { statement: ': 1 ≠ 0', open: [] }), '(A : ∀ (n : ℕ), n ≤ n) (B : True) : 1 ≠ 0');
  const plan: Entry = { ...entry('L5', '(A : ∀ (n : ℕ), n ≤ n) (B : True) (m : ℕ) : m ≠ 0', ['Erdos23']), lab: 'carol', plan: { target: '23.main', step: 'S2', about: 'r', steps } };
  const lib = [plan, entry('L6', '(n : ℕ) : n ≤ n', ['Erdos23']), entry('L7', ': True', ['Erdos23'])];
  const [l] = stepStatus(planLists(lib), lib);
  assert.equal(l.step, 'S2');
  assert.match(l.checked, /prove step S2 /);
  assert.equal(finishProof(l, lib), ':= by apply OSO.L5 OSO.L6 OSO.L7 <;> assumption');
});

test('a plan for a step can name the list its step is in', async () => {
  const { parentStep } = await import('../scripts/shared.ts');
  const mk = (id: string, statement: string): Entry => ({ ...entry(id, 'x', ['Erdos23']), plan: { target: '23.main', about: 'r', steps: [{ id: 'S1', plain: 'p', statement }] } });
  const lib = [mk('L5', ': 1 = 1'), mk('L6', ': 2 = 2')];
  assert.equal(parentStep({ target: '23.main', step: 'S1' }, lib)!.statement, ': 1 = 1');
  assert.equal(parentStep({ target: '23.main', step: 'S1', of: 'L6' }, lib)!.statement, ': 2 = 2');
  assert.equal(parentStep({ target: '23.main', step: 'S1', of: 'posted' }, lib), undefined);
  assert.equal(parentStep({ target: '23.main', step: 'S9', of: 'L5' }, lib), undefined);
});
