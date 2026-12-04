# Quadratic reciprocity, 13 milestones, money follows earnings, repeat with whole turns: shared library against OSO α 0.2, 4 Claude Haiku labs, five runs each (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** On the measure fixed in advance, the shared library proved more: 6.4 targets of 14 a run (6, 9, 4, 7, 6) against 3.8 for OSO α 0.2 (3, 4, 5, 3, 4); OSO minus shared −2.6 (95% range −5.1 to −0.1). The run was clean: no turn cut short by round funding, every refused first try retried, no provider errors, all ten payout audits balance. The gap again comes down to one milestone: Euclid's lemma was proved in 4 of 5 shared runs (rounds 63 to 107) and 1 of 5 OSO runs (round 249); a run with it reached 5 to 9, a run without it 3 or 4. A lead on why: when half the money follows earnings and the prover keeps a whole bounty, money gathers in one lab ($1.5 to $2.5 of the $4), and in 3 of the 4 shared runs that lab proved Euclid's lemma; with flow-back the earnings spread ($1.1 to $1.7 for the best-paid lab). So this is evidence against flow-back combined with money following earnings, on these targets with these labs; it is not a test of flow-back with fixed budgets. No lab spoke of flow-back; bounties came up in 9 of about 17,500 replies.

**The numbers as first written:** OSO, α 0.2, money follows earnings proved 3.80 (95% range 2.76 to 4.84) targets of 14 a run; Shared library, money follows earnings 6.40 (95% range 4.14 to 8.66). Difference: -2.60 (95% range -5.09 to -0.11).

![Quadratic reciprocity, 13 milestones, money follows earnings, repeat with whole turns: shared library against OSO α 0.2, 4 Claude Haiku labs, five runs each (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shared library, money follows earnings | public at once · α 1 · m 0 · m_bit 0 · f 0.5 | 6.40 ± 1.82 of 14 | $0.08 (5 of 5 got there) | $4.01 | 236.40 | 124.00 | 91.40 | 5.00 |
| OSO, α 0.2, money follows earnings | public at once · α 0.2 · m 0 · m_bit 0 · f 0.5 | 3.80 ± 0.84 of 14 | $0.09 (5 of 5 got there) | $4.01 | 251.80 | 117.20 | 172.40 | 7.80 |

**Design** (fixed before the run): compared Shared library, money follows earnings, OSO, α 0.2, money follows earnings · held the same: the same 4 agents (the single agent: the first, with all the money), $4.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 5 runs per setup, not paired. Cost: $40.11 as charged.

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
