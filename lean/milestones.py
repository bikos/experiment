"""Writes reference-dag-qrm.md: the QR set's map (reference-dag-qr.md) with eight of its steps posted as targets
M1 to M8, by depth. `python3 milestones.py`, after `python3 levels.py qr`. The file is git-ignored like the QR map.

Why: in qr-4 (2026-11-28/29) no lab proved the one target, a lemma earned nothing by itself, so no money ever
moved and OSO (α 0.2) was the shared setup to the labs. With milestones posted, bounties are paid within a run's
money and the reward rules have something to act on.

How the eight were picked, from qr-4's three runs (one lemma gives the step):
- two every setup reached (modEq_mul, modEq_pow), so some bounty is paid early in every setup;
- three no setup reached though everything under them was proved, each with many steps resting on it
  (modEq_of_add, half_lt, modEq_add_left_cancel);
- three further on that much of the proof rests on (modEq_zero_iff_dvd, dvd_of_modEq_add, modEq_cancel_left).
"""
import pathlib, re
MILESTONES = ['modEq_of_add', 'half_lt', 'modEq_add_left_cancel', 'modEq_zero_iff_dvd', 'dvd_of_modEq_add', 'modEq_mul', 'modEq_cancel_left', 'modEq_pow']
here = pathlib.Path(__file__).parent
src = (here / 'reference-dag-qr.md').read_text().splitlines()
row = re.compile(r'^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|([^|]*)\|([^|]*)\|(.*)\|$')
depth = {m.group(2): int(m.group(1)) for m in map(row.match, src) if m}
missing = [n for n in MILESTONES if n not in depth]
assert not missing, f'not in the QR map: {missing}'
ids = {n: f'M{k + 1}' for k, n in enumerate(sorted(MILESTONES, key=lambda n: (depth[n], n)))}
out = []
for line in src:
    m = row.match(line)
    if m and m.group(2) in ids:
        assert not m.group(4).strip(), f'{m.group(2)} is posted already'
        line = f'| {m.group(1)} | `{m.group(2)}` |{m.group(3)}| {ids[m.group(2)]} |{m.group(5)}|'
    out.append(line)
out[0] = '# Reference lemma DAG, QR set with milestones (Peano to quadratic reciprocity; M1 to M8 posted on the way)'
(here / 'reference-dag-qrm.md').write_text('\n'.join(out) + '\n')
print('posted:', ', '.join(f'{v} {k} (depth {depth[k]})' for k, v in sorted(ids.items(), key=lambda kv: int(kv[1][1:]))))
