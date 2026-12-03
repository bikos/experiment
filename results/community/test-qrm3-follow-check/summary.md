# Check before qrm3-follow-1: does money follow earnings with real labs? Shared library and OSO α 0.2, money follows earnings, 4 Claude Haiku labs, $0.25 a lab, one run each (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** Passed every rule set for it, but missed the fault that shaped the main run. A bounty was paid by round 5; under OSO all four labs earned, under the shared library two labs earned nothing; no usage-limit errors. Both setups proved 3 of 14 targets. Not checked: 30 to 36% of turns already ended after one failed try with no second try, because a round's money was less than one reply. In qrm3-follow-1 that rose to 54 to 60%.

**The numbers as first written:** One run each, no verdict yet. OSO, α 0.2, money follows earnings proved 3.00 targets of 14 a run; Shared library, money follows earnings 3.00. Difference: 0.00.

![Check before qrm3-follow-1: does money follow earnings with real labs? Shared library and OSO α 0.2, money follows earnings, 4 Claude Haiku labs, $0.25 a lab, one run each (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shared library, money follows earnings | public at once · α 1 · m 0 · m_bit 0 · f 0.5 | 3.00 ± 0.00 of 14 | $0.08 (1 of 1 got there) | $0.82 | 84.00 | 53.00 | 0.00 | 7.00 |
| OSO, α 0.2, money follows earnings | public at once · α 0.2 · m 0 · m_bit 0 · f 0.5 | 3.00 ± 0.00 of 14 | $0.08 (1 of 1 got there) | $0.93 | 101.00 | 60.00 | 7.00 | 10.00 |

**Design** (fixed before the run): compared Shared library, money follows earnings, OSO, α 0.2, money follows earnings · held the same: the same 4 agents (the single agent: the first, with all the money), $1.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $1.76 as charged.

**Caveats:**
- Labs could not stop early: each worked until its money or the rounds ran out, so setups are compared at the same money spent.
- Rewards differ from the current simulation model: the knowledge reward is off (the simulation pays 1 per new bit since v5): Lean has no agreed measure of a result's new knowledge yet, see docs/design.md; value flowing back is split by the lines each parent saves (its own proof's length in symbols), a stand-in for the work it saves (1/p) in the simulation.
- Table values are mean ± standard deviation over runs. Above: means with 95% ranges (Student t), and differences between setups with their 95% ranges; runs are not paired.

<details><summary>Details</summary>



![Verified targets for the money](figures/progress.svg)

- **Societies:** single agent (one lab, everyone's money); independent labs (nothing shared, a target counts when any lab proves it); shared library (everything public at once, no value flows back); planner (lab 1 assigns work to the others each round, results shared, nothing flows back); traditional (private until a target is proved); OSO (public at once, value flows back to what a result used; α is the share an author keeps).
- **Agents:** `code:haiku`, `code:haiku`, `code:haiku`, `code:haiku`; up to 60 rounds; up to 2 repairs on Lean's errors per action.

Transcripts are not in this repository.

</details>
