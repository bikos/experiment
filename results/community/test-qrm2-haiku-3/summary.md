# Societies compared: targets proved for the money (test-qrm2-haiku-3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

> **Read this first.** Not a test of OSO; do not read this as sharing beating OSO. The labs ignored OSO's rule (with the knowledge reward off its prompt differs from the shared library's by one sentence, and no lab mentioned bounties or earnings in about 2,500 turns), so OSO ran as a shared library. Targets proved of 11, 5 runs each: shared 7.0, traditional 5.0, OSO 4.2. Each run's score came down to one milestone, M3 (Euclid's lemma): runs that proved it reached 6–7, the rest stayed at 2–3. Shared proved M3 in 5 of 5 runs, OSO in 2 of 5, a split chance gives about 1 time in 6–12. The 95% range of the difference (−5.5 to −0.1) is too narrow because shared sat at the ceiling of 7. See section 4x.

**Numbers as computed:** OSO, α 0.2 proved 4.20 (95% range 1.50 to 6.90) targets of 11 a run; Shared library 7.00 (95% range 7.00 to 7.00). Difference: -2.80 (95% range -5.50 to -0.10).

![Societies compared: targets proved for the money (test-qrm2-haiku-3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice | turns lost to errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Traditional | public when a target is proved · α 1 · m 0 · m_bit 0 · f 0 | 5.00 ± 1.87 of 11 | $0.09 (5 of 5 got there) | $4.01 | 393.40 | 49.20 | 164.20 | 2.40 | 358.00 |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0 | 7.00 ± 0.00 of 11 | $0.08 (5 of 5 got there) | $4.00 | 245.20 | 138.60 | 91.40 | 11.20 | 357.80 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0 | 4.20 ± 2.17 of 11 | $0.09 (5 of 5 got there) | $4.00 | 245.00 | 127.60 | 110.60 | 3.80 | 365.80 |

**Design** (fixed before the run): compared Traditional, Shared library, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $4.00 in all, Lean checks every proof · measure: targets proved by the end of a run, of 11; money to reach 2 targets is shown beside it, higher is better · 5 runs per setup, not paired. Cost: $60.07 as charged.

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
