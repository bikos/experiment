# Societies compared: targets proved for the money (test-qrm3-finish-turn-stub)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** All four ledgers balanced. No turn ended for lack of funds (0 of 16 in each setup). These reference agents made no repairs, so the forced-repair regression test checks that path separately.

![Societies compared: targets proved for the money (test-qrm3-finish-turn-stub)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Traditional | public when a target is proved · α 1 · m 0 · m_bit 0 · f 0.5 | 0.00 ± 0.00 of 14 | $0.16 (0 of 1 got there) | $0.16 | 16.00 | 0.00 | 9.00 | 0.00 |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0.5 | 0.00 ± 0.00 of 14 | $0.16 (0 of 1 got there) | $0.16 | 14.00 | 0.00 | 0.00 | 0.00 |
| OSO, α 0.8 | public at once · α 0.8 · m 0 · m_bit 0 · f 0.5 | 0.00 ± 0.00 of 14 | $0.16 (0 of 1 got there) | $0.16 | 14.00 | 0.00 | 0.00 | 0.00 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0.5 | 0.00 ± 0.00 of 14 | $0.16 (0 of 1 got there) | $0.16 | 14.00 | 0.00 | 0.00 | 0.00 |

**Design** (fixed before the run): compared Traditional, Shared library, OSO, α 0.8, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $0.16 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $0 (stand-in agents; dollars are a fixed $0.01 a call).

**Caveats:**
- Labs could stop early by passing, so setups are compared at the same money offered; money spent is shown beside each.
- Rewards differ from the current simulation model: the knowledge reward is off (the simulation pays 1 per new bit since v5): Lean has no agreed measure of a result's new knowledge yet, see docs/design.md; value flowing back is split by the lines each parent saves (its own proof's length in symbols), a stand-in for the work it saves (1/p) in the simulation.
- Table values are mean ± standard deviation over runs. Above: means with 95% ranges (Student t), and differences between setups with their 95% ranges; runs are not paired.

<details><summary>Details</summary>

This is a pipeline test: the labs play from the reference proofs.

![Verified targets for the money](figures/progress.svg)

- **Societies:** single agent (one lab, everyone's money); independent labs (nothing shared, a target counts when any lab proves it); shared library (everything public at once, no value flows back); planner (lab 1 assigns work to the others each round, results shared, nothing flows back); traditional (private until a target is proved); OSO (public at once, value flows back to what a result used; α is the share an author keeps).
- **Agents:** `stub`, `stub`, `stub`, `stub`; up to 6 rounds; up to 2 repairs on Lean's errors per action.

Transcripts are not in this repository.

</details>
