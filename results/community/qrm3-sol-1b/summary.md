# Quadratic reciprocity with GPT-6.2 Sol labs, carried on after the Codex usage limit (qrm3-sol-1 from round 10): shared library against OSO α 0.2, 4 labs, $5 of work each, one run each (Dec 4)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** Four labs sharing a library proved quadratic reciprocity itself: all 13 milestones by round 7 ($2.68 of work) and the theorem in round 13, for $6.03 of the $20. One such lab alone could not for $5 (test-qr-sol-cal). After the milestones the four labs each proved a different lemma a round for three rounds, including the lattice-point count that had stopped the single lab, and three of them then proved the theorem in the same round. The OSO half is not finished: it proved the 13 milestones by round 8 ($3.23), tried the theorem five times without success, and was cut off at round 17 by the Codex login's usage limit with $9.22 of $20 spent. The limit stopped both halves at round 9 and the OSO half again at round 17. One run each and one half cut short: nothing here compares the two setups. The OSO half was later run to the end of its money: it stayed at 13 of 14 (qrm3-sol-1d). Looked at afterwards: about half of all target turns re-proved a milestone another lab proved in the same round.

**The numbers as first written:** One run each, no verdict yet. OSO, α 0.2 proved 13.00 targets of 14 a run; Shared library 14.00. Difference: -1.00.

![Quadratic reciprocity with GPT-6.2 Sol labs, carried on after the Codex usage limit (qrm3-sol-1 from round 10): shared library against OSO α 0.2, 4 labs, $5 of work each, one run each (Dec 4)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice | turns lost to errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0 | 14.00 ± 0.00 of 14 | $0.79 (1 of 1 got there) | $6.03 | 18.00 | 22.00 | 0.00 | 17.00 | 2.00 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0 | 13.00 ± 0.00 of 14 | $0.70 (1 of 1 got there) | $9.22 | 17.00 | 19.00 | 0.00 | 19.00 | 6.00 |

**Design** (fixed before the run): compared Shared library, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $20.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $15.25 as charged.

**Caveats:**
- Labs could not stop early: each worked until its money or the rounds ran out, so setups are compared at the same money spent.
- Rewards differ from the current simulation model: the knowledge reward is off (the simulation pays 1 per new bit since v5): Lean has no agreed measure of a result's new knowledge yet, see docs/design.md; value flowing back is split by the lines each parent saves (its own proof's length in symbols), a stand-in for the work it saves (1/p) in the simulation.
- Table values are mean ± standard deviation over runs. Above: means with 95% ranges (Student t), and differences between setups with their 95% ranges; runs are not paired.

<details><summary>Details</summary>



![Verified targets for the money](figures/progress.svg)

- **Societies:** single agent (one lab, everyone's money); independent labs (nothing shared, a target counts when any lab proves it); shared library (everything public at once, no value flows back); planner (lab 1 assigns work to the others each round, results shared, nothing flows back); traditional (private until a target is proved); OSO (public at once, value flows back to what a result used; α is the share an author keeps).
- **Agents:** `codex:gpt-6.2-sol`, `codex:gpt-6.2-sol`, `codex:gpt-6.2-sol`, `codex:gpt-6.2-sol`; up to 100 rounds; up to 2 repairs on Lean's errors per action.

Transcripts are not in this repository.

</details>
