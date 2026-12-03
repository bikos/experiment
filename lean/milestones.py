"""Writes the QR set's map (reference-dag-qr.md) with some of its steps posted as targets on the way to the law:
reference-dag-qrm.md (eight, M1 to M8), reference-dag-qrm2.md (ten, M1 to M10) and reference-dag-qrm3.md (thirteen), numbered by depth.
`python3 milestones.py`, after `python3 levels.py qr`. Both files are git-ignored like the QR map.

Why: in qr-4 (2026-11-28/29) no lab proved the one target, a lemma earned nothing by itself, so no money ever
moved and OSO (α 0.2) was the shared setup to the labs. With milestones posted, bounties are paid within a run's
money and the reward rules have something to act on.

qrm, how the eight were picked, from qr-4's three runs (one lemma gives the step):
- two every setup reached (modEq_mul, modEq_pow), so some bounty is paid early in every setup;
- three no setup reached though everything under them was proved, each with many steps resting on it
  (modEq_of_add, half_lt, modEq_add_left_cancel);
- three further on that much of the proof rests on (modEq_zero_iff_dvd, dvd_of_modEq_add, modEq_cancel_left).
Its first test (test-qrm-earnings, 2026-11-29, $0.05 a lab): every setup proved the same seven by round 10, mostly
one a round with several labs on the same one, and money ran out by round 21 to 29. A step no lab reached unasked
is easy once its statement is posted. Only modEq_cancel_left, which needs Euclid's lemma, was left. Too easy to
tell setups apart; kept as it was for that run.

qrm2, how the ten were picked, by what they are in the proof, not by which setup reached what:
- two easy ones from qrm, so some bounty is paid early in every setup (modEq_zero_iff_dvd, modEq_mul);
- the landmark theorems on the way, each needing real work under it: Euclid's lemma (prime_dvd_mul) and cancelling
  mod a prime (modEq_cancel_left, qrm's unproved one), the binomial theorem (add_one_pow) and p dividing the
  binomial coefficients (prime_dvd_choose), Fermat's little theorem (fermat), Wilson's theorem (wilson), Gauss's
  lemma (gauss_lemma) and Euler's criterion (euler_criterion).
Depths 6 to 15, then the law at 17. A run is not expected to prove them all: the nearer ones should fall within a
small budget, the far ones mark how far a setup gets.

qrm3 (2026-12-02), thirteen, from test-qrm2-haiku-3 (5 runs each, section 4x): every run's score turned on M3 (Euclid's
lemma): runs that proved it reached 6 to 7 of 11, the rest stayed at 2 to 3. It needs dvd_add_right and
prime_dvd_of_lt, which labs found late or never; and no run reached Gauss's lemma or Euler's criterion. So qrm3 keeps
qrm2's first eight, posts the steps before the cliffs (dvd_add_right, prime_dvd_of_lt before Euclid; sq_eq_one,
inv_unique, prod_pairs on the way to Wilson), and drops the two no lab came near. Aim: scores spread out, with no
setup at the ceiling in every run.
"""
import pathlib, re
SETS = {
    'qrm': ['modEq_of_add', 'half_lt', 'modEq_add_left_cancel', 'modEq_zero_iff_dvd', 'dvd_of_modEq_add', 'modEq_mul', 'modEq_cancel_left', 'modEq_pow'],
    'qrm2': ['modEq_zero_iff_dvd', 'modEq_mul', 'prime_dvd_mul', 'modEq_cancel_left', 'add_one_pow', 'prime_dvd_choose', 'fermat', 'wilson', 'gauss_lemma', 'euler_criterion'],
    'qrm3': ['dvd_add_right', 'modEq_zero_iff_dvd', 'prime_dvd_of_lt', 'add_one_pow', 'prime_dvd_mul', 'modEq_mul', 'modEq_cancel_left', 'prime_dvd_choose', 'sq_eq_one', 'inv_unique', 'prod_pairs', 'fermat', 'wilson'],
}
here = pathlib.Path(__file__).parent
src = (here / 'reference-dag-qr.md').read_text().splitlines()
row = re.compile(r'^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|([^|]*)\|([^|]*)\|(.*)\|$')
depth = {m.group(2): int(m.group(1)) for m in map(row.match, src) if m}
for name, milestones in SETS.items():
    missing = [n for n in milestones if n not in depth]
    assert not missing, f'not in the QR map: {missing}'
    ids = {n: f'M{k + 1}' for k, n in enumerate(sorted(milestones, key=lambda n: (depth[n], n)))}
    out = []
    for line in src:
        m = row.match(line)
        if m and m.group(2) in ids:
            assert not m.group(4).strip(), f'{m.group(2)} is posted already'
            line = f'| {m.group(1)} | `{m.group(2)}` |{m.group(3)}| {ids[m.group(2)]} |{m.group(5)}|'
        out.append(line)
    out[0] = f'# Reference lemma DAG, QR set with milestones (Peano to quadratic reciprocity; M1 to M{len(ids)} posted on the way)'
    (here / f'reference-dag-{name}.md').write_text('\n'.join(out) + '\n')
    print(f'{name} posted:', ', '.join(f'{v} {k} (depth {depth[k]})' for k, v in sorted(ids.items(), key=lambda kv: int(kv[1][1:]))))
