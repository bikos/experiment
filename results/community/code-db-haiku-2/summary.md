# Coding, a small SQL database in Python with a size limit (98 functions, 16 targets): traditional, shared library, OSO α 0.2, 4 Claude Haiku labs, $3 of work each, five runs each (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** Cut short, the planned measure was not obtained. 53 minutes in, all 15 runs hit the Claude subscription's 5-hour usage limit; every later turn was an error and the runs ended at round 300 with none finished (86 to 156 real turns each, $1.18 to $1.95 of the $12 a run). Looked at afterwards, targets solved at the same $1.20 of work a run: traditional 7.8, shared library 7.4, OSO α 0.2 8.0 of 16; shared minus traditional −0.4 (95% range −4.1 to +3.3), OSO minus shared +0.6 (−3.0 to +4.2). No difference shown this early in the project, and no lab mentioned bounties or flow-back. The runs can be carried on to the planned measure with --continue.

**The numbers as first written (they count the error turns as rounds; do not read them as results):** OSO, α 0.2 proved 10.40 (95% range 6.71 to 14.09) targets of 16 a run; Shared library 9.20 (95% range 4.04 to 14.36). Difference: 1.20 (95% range -5.14 to 7.54).

![Coding, a small SQL database in Python with a size limit (98 functions, 16 targets): traditional, shared library, OSO α 0.2, 4 Claude Haiku labs, $3 of work each, five runs each (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice | turns lost to errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Traditional | public when a target is proved · α 1 · m 0 · m_bit 0 · f 0 | 8.20 ± 1.30 of 16 | $0.39 (5 of 5 got there) | $1.31 | 91.60 | 9.60 | 0.00 | 2.00 | 1084.00 |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0 | 9.20 ± 4.15 of 16 | $0.34 (5 of 5 got there) | $1.72 | 78.00 | 50.20 | 0.00 | 8.20 | 1084.00 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0 | 10.40 ± 2.97 of 16 | $0.40 (5 of 5 got there) | $1.79 | 87.40 | 61.40 | 0.00 | 9.20 | 1071.40 |

**Design** (fixed before the run): compared Traditional, Shared library, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $12.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 16; money to reach 2 targets is shown beside it, higher is better · 5 runs per setup, not paired. Cost: $24.09 as charged.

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
