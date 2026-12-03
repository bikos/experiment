# The same check with GPT-6 Luna labs through the Codex login: four setups with money following earnings (f 0.5), 4 labs, $0.18 a lab, 60 rounds, one run each (Dec 3)

**Question:** For the same agents, checker and money, does a community prove more targets when value flows back (OSO) than when results are only shared, or kept private until a target is proved?

**Answer:** Passed, but a weak test: GPT-6 Luna proved no target in any setup, so nothing was earned, every lab got the same money, and money was rarely tight. No turn was cut short by round funding in 960 turns; all 815 refused first tries got another try (113 then accepted). One lab ended $0.0025 over its money; all four audits balance (with nothing paid out); one turn failed because the lab tried to use a tool. The Haiku check (test-qrm3-finish-turn-haiku) is the real test.

**The numbers as first written:** One run each, no verdict yet. OSO, α 0.8 proved 0.00 targets of 14 a run; Shared library 0.00. Difference: 0.00. OSO, α 0.2 proved 0.00 targets of 14 a run; Shared library 0.00. Difference: 0.00.

![The same check with GPT-6 Luna labs through the Codex login: four setups with money following earnings (f 0.5), 4 labs, $0.18 a lab, 60 rounds, one run each (Dec 3)](figures/progress.svg)

| society | OSO parameters | targets proved | money to 2 targets | spent | lemmas proved | built on another lab | lemmas proved twice | targets proved twice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Traditional | public when a target is proved · α 1 · m 0 · m_bit 0 · f 0.5 | 0.00 ± 0.00 of 14 | $0.72 (0 of 1 got there) | $0.56 | 26.00 | 0.00 | 9.00 | 0.00 |
| Shared library | public at once · α 1 · m 0 · m_bit 0 · f 0.5 | 0.00 ± 0.00 of 14 | $0.72 (0 of 1 got there) | $0.69 | 52.00 | 41.00 | 3.00 | 0.00 |
| OSO, α 0.8 | public at once · α 0.8 · m 0 · m_bit 0 · f 0.5 | 0.00 ± 0.00 of 14 | $0.72 (0 of 1 got there) | $0.65 | 42.00 | 24.00 | 0.00 | 0.00 |
| OSO, α 0.2 | public at once · α 0.2 · m 0 · m_bit 0 · f 0.5 | 0.00 ± 0.00 of 14 | $0.72 (0 of 1 got there) | $0.63 | 41.00 | 25.00 | 0.00 | 0.00 |

**Design** (fixed before the run): compared Traditional, Shared library, OSO, α 0.8, OSO, α 0.2 · held the same: the same 4 agents (the single agent: the first, with all the money), $0.72 in all, Lean checks every proof · measure: targets proved by the end of a run, of 14; money to reach 2 targets is shown beside it, higher is better · 1 run per setup, not paired. Cost: $2.53 as charged.

**Caveats:**
- Labs could not stop early: each worked until its money or the rounds ran out, so setups are compared at the same money spent.
- Rewards differ from the current simulation model: the knowledge reward is off (the simulation pays 1 per new bit since v5): Lean has no agreed measure of a result's new knowledge yet, see docs/design.md; value flowing back is split by the lines each parent saves (its own proof's length in symbols), a stand-in for the work it saves (1/p) in the simulation.
- Table values are mean ± standard deviation over runs. Above: means with 95% ranges (Student t), and differences between setups with their 95% ranges; runs are not paired.

<details><summary>Details</summary>



![Verified targets for the money](figures/progress.svg)

- **Societies:** single agent (one lab, everyone's money); independent labs (nothing shared, a target counts when any lab proves it); shared library (everything public at once, no value flows back); planner (lab 1 assigns work to the others each round, results shared, nothing flows back); traditional (private until a target is proved); OSO (public at once, value flows back to what a result used; α is the share an author keeps).
- **Agents:** `codex:gpt-6-luna`, `codex:gpt-6-luna`, `codex:gpt-6-luna`, `codex:gpt-6-luna`; up to 60 rounds; up to 2 repairs on Lean's errors per action.

Transcripts are not in this repository.

</details>
