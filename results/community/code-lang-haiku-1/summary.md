# Coding, a small programming language in Python with a size limit (48 functions of at most 200 code tokens, 6 targets): traditional, shared library, OSO α 0.2, 4 Claude Haiku labs, one run each (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** Not a comparison of the setups: a rule was missing from the posted text. The reference accepts "else if", but only hidden helpers' descriptions said so, and 13 of T3's 191 hidden tests use it. Every setup solved T1 and T2 and then stopped at T3 (117, 244 and 152 tries); the best try in each setup failed the same 12 tests. T4 to T6 need T3. No lab mentioned bounties or flow-back. The set's text is corrected; see section 4y of docs/ai-agent-results.md.

**The numbers, for the record:** One run each, no verdict yet. OSO, α 0.2 proved 2.00 targets of 6 a run; Shared library 2.00. Difference: 0.00.

![Coding, a small programming language in Python with a size limit (48 functions of at most 200 code tokens, 6 targets): traditional, shared library, OSO α 0.2, 4 Claude Haiku labs, one run each (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Traditional | public when a target is proved · α 1 · m 0 · m_bit 0 · f 0 | 2.00 ± 0.00 of 6 | $0.59 (1 of 1 got there) | $4.01 | 134.00 | 14.00 | 0.00 | 2.00 |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0 | 2.00 ± 0.00 of 6 | $0.27 (1 of 1 got there) | $4.01 | 57.00 | 29.00 | 0.00 | 3.00 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0 | 2.00 ± 0.00 of 6 | $0.41 (1 of 1 got there) | $4.02 | 84.00 | 57.00 | 0.00 | 3.00 |

**Design** (fixed before the run): compared Traditional, Shared library, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $4.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 6; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $12.04 as charged.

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
