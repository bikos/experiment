# Calibration: one GPT-6.2 Sol lab (Codex login) alone on quadratic reciprocity with 13 milestones, $2 of listed work (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** Too strong for this set: one lab proved all 13 milestones in its first 13 turns, one a turn, for $1.46 of listed work (Wilson's theorem alone took $0.35), with no helper lemma first. Only Q1, quadratic reciprocity itself, was left; its last $0.54 went on three lemmas toward it, one accepted. Claude Haiku labs prove 3 or 4 of these 14. With GPT-6.2 Sol labs the milestones cannot separate setups; only the stretch to Q1 could. One run.

**The numbers as first written:** Most targets proved: Single agent, 13.00 of 14.

![Calibration: one GPT-6.2 Sol lab (Codex login) alone on quadratic reciprocity with 13 milestones, $2 of listed work (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Single agent | never shared · α 1 · m 0 · m_bit 0 · f 0 · one lab, all the money | 13.00 ± 0.00 of 14 | $0.23 (1 of 1 got there) | $2.00 | 1.00 | 0.00 | 0.00 | 0.00 |

**Design** (fixed before the run): compared Single agent · held the same: the same 1 agents (the single agent: the first, with all the money), $2.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $2.00 as charged.

**Caveats:**
- Labs could not stop early: each worked until its money or the rounds ran out, so setups are compared at the same money spent.
- Rewards differ from the current simulation model: the knowledge reward is off (the simulation pays 1 per new bit since v5): Lean has no agreed measure of a result's new knowledge yet, see docs/design.md; value flowing back is split by the lines each parent saves (its own proof's length in symbols), a stand-in for the work it saves (1/p) in the simulation.
- Table values are mean ± standard deviation over runs. Above: means with 95% ranges (Student t), and differences between setups with their 95% ranges; runs are not paired.

<details><summary>Details</summary>



![Verified targets for the money](figures/progress.svg)

- **Societies:** single agent (one lab, everyone's money); independent labs (nothing shared, a target counts when any lab proves it); shared library (everything public at once, no value flows back); planner (lab 1 assigns work to the others each round, results shared, nothing flows back); traditional (private until a target is proved); OSO (public at once, value flows back to what a result used; α is the share an author keeps).
- **Agents:** `codex:gpt-6.2-sol`; up to 240 rounds; up to 2 repairs on Lean's errors per action.

Transcripts are not in this repository.

</details>
