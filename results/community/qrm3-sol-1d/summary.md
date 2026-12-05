# Quadratic reciprocity with GPT-6.2 Sol labs, the OSO half to the end of its money (qrm3-sol-1 complete): OSO α 0.2, 4 labs, $5 of work each, one run (Dec 4)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** One run each, both now complete. Shared library: all 13 milestones by round 7 and the theorem in round 13, for $6.03 of the $20. OSO α 0.2: the 13 milestones by round 8, then no further progress: all 50 turns from round 14 on failed, on the theorem (11 tries) and on one step toward it (a permutation of folded residues) that no lab got Lean to accept; it spent its whole $20 in 28 rounds and ended at 13 of 14. So four labs sharing a library proved quadratic reciprocity where one lab alone could not (test-qr-sol-cal), and the OSO run did not. One run a side cannot say whether that is flow-back or chance in which route the labs took: the two runs split on one hard step. The Codex login's usage limit stopped the OSO run four times; each time it was carried on. Until 2026-12-04 Codex labs were also sent the user's own standing instructions file (the same in both setups).

**The numbers as first written:** Most targets proved: OSO, α 0.2, 13.00 of 14.

![Quadratic reciprocity with GPT-6.2 Sol labs, the OSO half to the end of its money (qrm3-sol-1 complete): OSO α 0.2, 4 labs, $5 of work each, one run (Dec 4)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice | turns lost to errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0 | 13.00 ± 0.00 of 14 | $0.70 (1 of 1 got there) | $20.19 | 17.00 | 19.00 | 0.00 | 19.00 | 10.00 |

**Design** (fixed before the run): compared OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $20.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $20.19 as charged.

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
