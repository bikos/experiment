# Societies compared: targets proved for the money (test-qrm2-ladder-f)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

> **Read this first.** Not a test of OSO; one run each. As in test-qrm2-haiku-3 (section 4x), the run turned on one milestone, M3 (Euclid's lemma): shared proved it and reached 7, OSO did not and stayed at 3. The labs were not shown or paid anything that made OSO's rule matter.

**Numbers as computed:** One run each, no verdict yet. OSO, α 0.2 proved 3.00 targets of 11 a run; Shared library 7.00. Difference: -4.00.

![Societies compared: targets proved for the money (test-qrm2-ladder-f)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0 | 7.00 ± 0.00 of 11 | $0.06 (1 of 1 got there) | $1.00 | 207.00 | 139.00 | 10.00 | 5.00 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0 | 3.00 ± 0.00 of 11 | $0.05 (1 of 1 got there) | $1.00 | 242.00 | 169.00 | 30.00 | 0.00 |

**Design** (fixed before the run): compared Shared library, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $1.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 11; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $2.00 as charged.

**Caveats:**
- Labs could not stop early: each worked until its money or the rounds ran out, so setups are compared at the same money spent.
- Rewards differ from the current simulation model: the knowledge reward is off (the simulation pays 1 per new bit since v5): Lean has no agreed measure of a result's new knowledge yet, see docs/design.md; value flowing back is split by the lines each parent saves (its own proof's length in symbols), a stand-in for the work it saves (1/p) in the simulation.
- Table values are mean ± standard deviation over runs. Above: means with 95% ranges (Student t), and differences between setups with their 95% ranges; runs are not paired.

<details><summary>Details</summary>



![Verified targets for the money](figures/progress.svg)

- **Societies:** single agent (one lab, everyone's money); independent labs (nothing shared, a target counts when any lab proves it); shared library (everything public at once, no value flows back); planner (lab 1 assigns work to the others each round, results shared, nothing flows back); traditional (private until a target is proved); OSO (public at once, value flows back to what a result used; α is the share an author keeps).
- **Agents:** `deepseek/deepseek-v4.1-flash`, `deepseek/deepseek-v4.1-flash`, `deepseek/deepseek-v4.1-flash`, `deepseek/deepseek-v4.1-flash`; up to 200 rounds; up to 2 repairs on Lean's errors per action.

Transcripts are not in this repository.

</details>
