# Coding, a small SQL database in Python with a size limit (98 functions of at most 200 code tokens, 16 targets): traditional, shared library, OSO α 0.2, 4 Claude Haiku labs, $3 of work each, one run each (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** First look, one run each: every setup solved all 16 targets, so targets solved cannot tell them apart. The work to get there differed: traditional $2.58 and 56 rounds, shared library $1.86 and 40 rounds, OSO α 0.2 $1.84 and 41 rounds (of $12 a setup). Sharing at once finished for about 28% less work; OSO was the same as the shared library, and no lab mentioned bounties or flow-back. One run each is a lead, not a finding: code-db-haiku-2 repeats it five times with work to solve all 16 as the measure fixed in advance.

**The numbers as first written:** One run each, no verdict yet. OSO, α 0.2 proved 16.00 targets of 16 a run; Shared library 16.00. Difference: 0.00.

![Coding, a small SQL database in Python with a size limit (98 functions of at most 200 code tokens, 16 targets): traditional, shared library, OSO α 0.2, 4 Claude Haiku labs, $3 of work each, one run each (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Traditional | public when a target is proved · α 1 · m 0 · m_bit 0 · f 0 | 16.00 ± 0.00 of 16 | $0.41 (1 of 1 got there) | $2.58 | 180.00 | 58.00 | 0.00 | 8.00 |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0 | 16.00 ± 0.00 of 16 | $0.32 (1 of 1 got there) | $1.86 | 104.00 | 82.00 | 0.00 | 21.00 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0 | 16.00 ± 0.00 of 16 | $0.27 (1 of 1 got there) | $1.84 | 110.00 | 80.00 | 0.00 | 29.00 |

**Design** (fixed before the run): compared Traditional, Shared library, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $12.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 16; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $6.28 as charged.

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
