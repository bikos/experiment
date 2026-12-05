# Quadratic reciprocity, 13 milestones, fixed budgets, carried on after the Claude Code usage limit (qrm3-fixed-1 complete): shared library against OSO α 0.2, 4 Claude Haiku labs, five runs each (Dec 4)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** No clear difference on the measure fixed in advance, and the measure hit its ceiling. Targets proved of 14: shared library 12.8 (13, 13, 12, 13, 13), OSO α 0.2 12.2 (12, 13, 12, 12, 12); OSO minus shared −0.6 (95% range −1.4 to +0.2). Every run proved the same first 12 milestones and none proved the theorem; the whole difference is Wilson's theorem, proved in 4 of 5 shared runs and 1 of 5 OSO runs. The second question has a clear answer across runs: with fixed budgets the shared library proved 12.8 targets, against 6.4 when half the money followed earnings (qrm3-follow-2): +6.4 (95% range +4.1 to +8.7); OSO 12.2 against 3.8. So releasing money round by round by earnings cost far more than anything that separates the two setups, and the lead from qrm3-follow-2, that gathering money in one lab helps, does not hold: equal fixed budgets did much better. Looked at afterwards: the shared library reached 12 targets for $1.35 of work, OSO for $1.89 (+$0.53, 95% range +$0.14 to +$0.92). Repeats 3 to 5 were stopped by the Claude Code usage limit and carried on; 1 to 4 turns a run were lost to it.

**The numbers as first written:** OSO, α 0.2 proved 12.20 (95% range 11.64 to 12.76) targets of 14 a run; Shared library 12.80 (95% range 12.24 to 13.36). Difference: -0.60 (95% range -1.39 to 0.19).

![Quadratic reciprocity, 13 milestones, fixed budgets, carried on after the Claude Code usage limit (qrm3-fixed-1 complete): shared library against OSO α 0.2, 4 Claude Haiku labs, five runs each (Dec 4)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice | turns lost to errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0 | 12.80 ± 0.45 of 14 | $0.05 (5 of 5 got there) | $4.00 | 240.80 | 151.00 | 60.60 | 18.40 | 2.40 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0 | 12.20 ± 0.45 of 14 | $0.06 (5 of 5 got there) | $4.01 | 276.80 | 164.80 | 41.00 | 20.20 | 1.20 |

**Design** (fixed before the run): compared Shared library, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $4.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 5 runs per setup, not paired. Cost: $40.05 as charged.

**Caveats:**
- Labs could not stop early: each worked until its money or the rounds ran out, so setups are compared at the same money spent.
- Rewards differ from the current simulation model: the knowledge reward is off (the simulation pays 1 per new bit since v5): Lean has no agreed measure of a result's new knowledge yet, see docs/design.md; value flowing back is split by the lines each parent saves (its own proof's length in symbols), a stand-in for the work it saves (1/p) in the simulation.
- Table values are mean ± standard deviation over runs. Above: means with 95% ranges (Student t), and differences between setups with their 95% ranges; runs are not paired.

<details><summary>Details</summary>



![Verified targets for the money](figures/progress.svg)

- **Societies:** single agent (one lab, everyone's money); independent labs (nothing shared, a target counts when any lab proves it); shared library (everything public at once, no value flows back); planner (lab 1 assigns work to the others each round, results shared, nothing flows back); traditional (private until a target is proved); OSO (public at once, value flows back to what a result used; α is the share an author keeps).
- **Agents:** `code:haiku`, `code:haiku`, `code:haiku`, `code:haiku`; up to 300 rounds; up to 2 repairs on Lean's errors per action.

Transcripts are not in this repository.

</details>
