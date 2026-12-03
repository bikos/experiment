# Check of the fix after qrm3-follow-1: a started turn finishes with its retries. Four setups with money following earnings (f 0.5), 4 Claude Haiku labs, $0.18 a lab, 60 rounds, one run each (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** Passed. No turn was cut short by round funding (54 to 60% were in qrm3-follow-1), and all 283 refused first tries got another try; 189 of them were then accepted. Labs that owed waited: each setup took 135 to 176 turns of the 240 possible. Money followed earnings (best-paid lab $0.28 to $0.43 of the $0.72, others $0.09 to $0.20); no lab ended more than $0.011 over its money; all four payout audits balance; no provider errors. Targets proved of 14: traditional 4, shared library 3, OSO α 0.8 4, OSO α 0.2 3. One run each: not a comparison.

**The numbers as first written:** One run each, no verdict yet. OSO, α 0.8 proved 4.00 targets of 14 a run; Shared library 3.00. Difference: 1.00. OSO, α 0.2 proved 3.00 targets of 14 a run; Shared library 3.00. Difference: 0.00.

![Check of the fix after qrm3-follow-1: a started turn finishes with its retries. Four setups with money following earnings (f 0.5), 4 Claude Haiku labs, $0.18 a lab, 60 rounds, one run each (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Traditional | public when a target is proved · α 1 · m 0 · m_bit 0 · f 0.5 | 4.00 ± 0.00 of 14 | $0.04 (1 of 1 got there) | $0.60 | 137.00 | 16.00 | 36.00 | 1.00 |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0.5 | 3.00 ± 0.00 of 14 | $0.13 (1 of 1 got there) | $0.63 | 90.00 | 50.00 | 4.00 | 6.00 |
| OSO, α 0.8 | public at once · α 0.8 · m 0 · m_bit 0 · f 0.5 | 4.00 ± 0.00 of 14 | $0.13 (1 of 1 got there) | $0.70 | 105.00 | 51.00 | 1.00 | 5.00 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0.5 | 3.00 ± 0.00 of 14 | $0.05 (1 of 1 got there) | $0.73 | 101.00 | 58.00 | 4.00 | 1.00 |

**Design** (fixed before the run): compared Traditional, Shared library, OSO, α 0.8, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $0.72 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $2.67 as charged.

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
