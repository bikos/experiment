# Quadratic reciprocity, 13 milestones, money follows earnings: shared library against OSO α 0.2, 4 Claude Haiku labs, five runs each (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** Not a clean test of flow-back: the funding rule starved the labs. The funder released $0.013 a round for all four labs, half split equally, so a lab with no recent earnings got $0.0017 a round, less than one reply (about $0.002). Such a lab got one try a turn and no second try when Lean refused it: 54% of turns ended that way under the shared library, 60% under OSO. On the measure fixed in advance, targets proved of 14 (5 runs each): shared library (public at once, α 1, f 0.5) 3.8; OSO (public at once, α 0.2, f 0.5) 3.0, the same in every run. OSO minus shared −0.8 (95% range −2.4 to +0.8; too narrow, because OSO never moved). All 10 runs proved the same three targets by round 26; two shared runs went on to 4 and 6, and one of them proved Euclid's lemma. A lead on why: under the shared library the lab that proved the first targets kept all the earnings and got about $2.45 of the $4, enough to retry failed proofs, and it proved every later target. Under OSO flow-back spread the earnings ($0.5 to $1.8 a lab), so no lab had enough. Next: release enough each round to pay for a whole turn with its retries, then repeat.

**The numbers as first written:** OSO, α 0.2, money follows earnings proved 3.00 (95% range 3.00 to 3.00) targets of 14 a run; Shared library, money follows earnings 3.80 (95% range 2.18 to 5.42). Difference: -0.80 (95% range -2.42 to 0.82).

![Quadratic reciprocity, 13 milestones, money follows earnings: shared library against OSO α 0.2, 4 Claude Haiku labs, five runs each (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shared library, money follows earnings | public at once · α 1 · m 0 · m_bit 0 · f 0.5 | 3.80 ± 1.30 of 14 | $0.11 (5 of 5 got there) | $3.90 | 244.20 | 113.40 | 94.20 | 7.60 |
| OSO, α 0.2, money follows earnings | public at once · α 0.2 · m 0 · m_bit 0 · f 0.5 | 3.00 ± 0.00 of 14 | $0.11 (5 of 5 got there) | $4.00 | 220.20 | 96.20 | 52.20 | 8.80 |

**Design** (fixed before the run): compared Shared library, money follows earnings, OSO, α 0.2, money follows earnings · held the same: the same 4 agents (the single agent: the first, with all the money), $4.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 5 runs per setup, not paired. Cost: $39.51 as charged.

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
