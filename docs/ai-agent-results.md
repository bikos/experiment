# AI agents on the Lean problems: results so far

Last updated: 2026-12-04. Every result here has its own page under `results/` (the links), with its design, caveats and logs. This page only gathers them. Setup names are short labels for their [OSO parameters](lean-experiment.md#the-setups): when results go public, α, the flat mint m, the knowledge reward m_bit, and f.

## TL;DR

Checked after every run; last checked 2026-12-03, after the first coding run (4w), the Claude Haiku runs on QR with milestones (4x) the lang coding run (4y), the first db coding run (4z), QR with money following earnings (4aa) and the checks of its fix; before that 2026-11-29, after E1 (4k), the Fermat runs (4l, 4m), the QR test run (4n), the replay test of the prompt fix (4o), the first QR comparison (4p), labs choose on QR (4q) and the stopped fair QR run qr-4 (4v).

- **Fix after 4aa, checked (2026-12-03):** with money released round by round, a lab now finishes a turn it has started, retries included, and waits until what it owes is paid. Four Claude Haiku labs, four setups, one run each: no turn cut short (54 to 60% were in 4aa), all 283 refused first tries got another try, labs that owed waited, payout audits balance, no lab more than $0.011 over. The same check with GPT-6 Luna labs through Codex also had no cutoffs, but Luna proved no target. The repeat of 4aa can now run.
- **Lemmas help weak models.** DeepSeek proves 4 of 16 targets alone, 12 of 16 with the lemmas they need.
- **Sharing lets labs build on each other** (Spend all: 2.2 results a run in the shared library, 0.4 under traditional), but it has not raised targets proved. A plain shared library gets this too, so it is not unique to OSO. **Repeated work is not a general result:** traditional labs proved the same lemma about 20 times a run in the small cheap race (5 runs), but only 0.4 times in Spend all (20 runs per setup; shared library 0.2).
- **Flow-back (OSO's own rule): no clear gain in targets proved yet.** Against the shared library, OSO α 0.2 proved about the same: +0.4 (Spend all), +0.5 (Fair-prompt check), +0.0 (May quit), all with ranges that include zero.
- **Lead: flow-back goes with more lemmas** in all 5 experiments where only flow-back paid for lemmas (about twice as many with fair prompts), and more of them get used: lemmas a later proof cites rose by 1 to 5 a run at α 0.2 (section 4d). Lemmas were never the measure fixed in advance. About half of all lemmas are never cited, and in Labs choose α 1 labs proved as many once publishing paid a small reward.
- **A lead that did not hold: low α gets there sooner.** OSO α 0.2 reached 5 of the 8 targets for the least money in all four earlier experiments (section 4e, ranges overlapping, count picked after looking); on the harder targets the shared library was cheaper (section 4g).
- **Lead, not a finding:** the hardest target, B5, comes up more at low α, but the gap shrank with fair prompts and B5 was picked after looking.
- **Flow-back and sharing: direction as predicted, not shown.** With the knowledge reward off, labs published 58% of lemmas at α 1 and 93% at α 0.2 (section 4h); the planned difference, +35 points, has a range from −18 to +87. Labs proved only 8 lemmas at α 1. With publishing paid they shared 98–100% at every α.
- **Bigger set (27 targets), labs choose, reward off (section 4i): no clear difference.** Lemmas published at once: 92% at α 1, 96% at α 0.2 (+4 points, range −3 to +12). Targets proved of 27: traditional 20.0, α 1 20.6, α 0.2 21.2; α 0.2 minus traditional +1.2 (range −0.3 to +2.7). Lead, not fixed in advance: results built on another lab's work rose from 6.4 (traditional) to 11.4 (α 1) and 16.0 (α 0.2) a run, and α 0.2 proved more lemmas (23 against 14).
- **Against OSO:** with publishing paid, labs did not share more with flow-back (they published nearly everything at every α), and did not clearly keep working longer (α 0.8: about 2 rounds longer; α 0.2: no clear change).
- **Money was wasted in every run so far.** About 23% of model replies ran out of length while thinking and gave no answer, costing roughly 39% of the money (section 5). It affects all setups, more in the shared library (27%) than at α 0.2 (23%). In small tests no setting helped: high, medium or low effort, or a cap on thinking, left about 71–75% of replies cut off on hard targets without lemmas (section 5).
- **Pilot: three harder targets kept.** Alone the model proved none of 6 candidates (0 of 24 attempts). With the lemmas, 3 passed the rule fixed in advance (H4 and H5 4 of 4, H6 3 of 4); 3 were still too hard (0 of 4 each). Four attempts each is a rough screen.
- **Harder targets, main run (6 setups × 5 runs, $0.40 a lab; too few runs for 95% ranges):** the four sharing setups proved 10.4 to 11 of the 11 targets a run, traditional 7.6 and the plain planner 7.8; but those two ran at a higher price per token, so their dollar budgets bought about a quarter less thinking (correction below). At the same price, traditional reached 7 targets for $0.42, between the shared library ($0.34) and OSO α 0.2 ($0.48). The planner with a good strategy was cheapest at every count and proved all 11 in every run, but the same role without our hints (the plain planner) was among the worst, so the gain came from the hints. Flow-back alone (OSO α 0.2 against the shared library) showed no gain here: the shared library was somewhat cheaper. Section 4g.
- **E1, reward or instruction (section 4k, 5 runs per setup): no effect shown on the measure fixed in advance.** Lemmas cited later: reward (OSO α 0.2 − shared, both told to earn) +3.8 (range −1.9 to +9.5); the instruction to earn −1.8 (−6.2 to +2.6); seeing earnings −0.8 (−6.1 to +4.5). **Lead:** counting all lemmas, the reward goes with about twice as many (+11.0, range +5.5 to +16.5) and being told to earn with no reward goes with fewer (−6.8, range −12.6 to −1.0); seeing the earnings made no difference. So the extra groundwork under OSO looks like the reward, not the prompt, but much of it is not used later.
- **Flow-back, everything so far in one place:** [flow-back](flow-back.md). Labs restate the rule in their thinking; in the shared library they call a lemma a gift to rivals. Whether the prompt or the earnings drive the extra groundwork is not separated yet.
- **Our hints may matter more than the rules.** The strategy advice and failure reports we gave only the planner made the biggest difference in any run so far. A lead: give them to every lab and compare again.
- **Why the tests may be blind:** five of the 8 targets are nearly always proved, so "targets proved" barely moves. Flow-back should matter most on deep problems, not tested yet.
- **Money is now counted at one fixed price per token** (from 2026-11-17; correction below). The model's price doubled between Nov 8 and Nov 9; dollar figures below are repriced.
- **The setup checks out** (proof checker, fault tests, public benchmark). Flow-back was split by money spent instead of lines saved until 2026-11-08; the counts stand (correction below).
- **Deep set: a community of cheap models proved Fermat's little theorem from scratch** (one run, OSO α 0.2, section 4j): 11 levels deep, from their own numbers, in round 61 for $2.53. The proof rests on 53 results from all 4 labs; one step took 57 failed tries before a lab broke it. One run with no comparison: it shows the depth is reachable, not that OSO's rules helped.
- **Deep set, traditional (one run, section 4l): Fermat not proved in 100 rounds** ($4.65 spent, 34 of 95 hidden steps; labs worked alone and proved 22 lemmas twice). At $2 a run it had reached 27 steps against the OSO run's 52. One run a side, different days: direction as predicted, size not estimated.
- **Deep set, three setups side by side (one run each, section 4m): Fermat not proved in any.** Hidden steps by $2 a run: traditional 34, shared library 51, OSO α 0.2 38. OSO's labs reached the last hard step first (round 28) and then lost 46% of their money to replies cut off on it. Across the Fermat runs, sharing at once beat traditional in all four pairs; flow-back over plain sharing is open.
- **QR with fair prompts and free searches, qr-4 (one run each, section 4v): stopped at about three quarters of the money, not a test of OSO.** No lab proved the one target and the knowledge reward was off, so nothing was ever earned and OSO α 0.2 was the shared library to its labs. Hidden steps one lemma gives, at the same $2.80 of work a run: traditional 59, shared library 54, OSO α 0.2 52, of 206. Traditional's 59 is what its four labs reached between them; one of its labs holds 37 to 46. Gaps of a few steps in one run each are not a result. In every setup about 44 steps had everything under them proved and were still not done, so the earlier reading that the setups stall at level 10 was wrong: level is not difficulty. Next: the QR set with milestones posted as targets, so bounties are paid within a run's money.
- **QR carried on to 600 rounds (section 4s): not a fair comparison, stopped.** Shared and OSO labs read the whole library every turn and paid about twice as much a turn; traditional reached the most hidden steps (96 against 81 and 78) with much repeated work. Replaced by qr-2 with the same prompt size in every setup; library search halves the cost of a turn (4r).
- **QR, labs choose what to publish (one run each, section 4q): labs share almost everything either way.** Published at once: 96% at α 1, 100% at α 0.2, with nothing rewarding it. Flow-back has little to change when sharing is already the default. Hidden steps by $2 a run: 78 and 76.
- **QR, three setups side by side (one run each, section 4p): the deepest step reached was at level 10 of 17 in every setup.** Hidden steps reached of 206: traditional 56, shared library 69, OSO α 0.2 70. Lead, not a result: sharing got further than working alone (+13 and +14); flow-back added nothing beyond sharing (+1). None reached Wilson's theorem or Gauss's lemma. Level 10 is not a wall: in the later run qr-4 (4v) about 44 steps at lower levels were ready and not done in every setup. With the small-lemma prompt, each run spent only $1.02 to $1.24 of $8 before the 100 rounds ran out, so counts are at 100 rounds, not equal money. One run each: no ranges.
- **Asking for one small lemma a turn cuts wasted money (replay test, section 4o).** Retaking 90 turns of the Fermat OSO run per prompt: lemmas accepted per turn 0.11 with the prompt as run, 0.31 asking for one small lemma (+0.20, range +0.08 to +0.32), 0.36 also showing recent failures (+0.24, range +0.13 to +0.36). Replies cut off before an answer fell from 70% of model replies to 40% and 14%. Lemmas per dollar: 7, 26, 49. One run's moments only; accepted lemmas, not hidden steps.
- **QR set ready (test run, not a result, section 4n).** A new problem: quadratic reciprocity from scratch, 206 hidden steps, 17 levels deep (Fermat: 95, 11). One cheap OSO α 0.2 run (20 rounds, $0.18) reached 34 hidden steps, the deepest at level 10. Everything worked: checker, step map, live snapshot.
- **Bigger problem set (27 targets), model check:** 4 cheap models, each target alone and with its lemmas, 2 attempts each ($3.34). Targets that needed their lemmas (0 of 2 alone, at least 1 of 2 with them): DeepSeek V4.1 Flash 10, GLM-5.3 Flash 8, Qwen 3.7 Flash 16 (but it proved only 27 of 54 even with lemmas), Claude Haiku 5.5 1 (it proved 50 of 54 alone: too strong for this set). Results: `results/pilot/big-panel-*`.
- **Coding is now a second subject** (section 4w): labs write Python functions checked by hidden tests. The first run only tested the plumbing: all setups solved the 4 easy targets by round 3 with no helpers, so it compares nothing yet.
- **Haiku labs, QR with milestones, 5 runs each (section 4x): not a test of OSO.** The labs ignored the bounty rule (no lab mentioned it), so OSO ran as the shared library. Shared 7.0 of 11, traditional 5.0, OSO 4.2; each run's score came down to whether it proved M3 (Euclid's lemma), and the split looks like chance.
- **Coding with a size limit, lang set (section 4y): not a comparison.** A rule (`else if`) was missing from the posted text, so T3 could not be passed and T4 to T6 depend on it; every setup stopped at 2 of 6. Two more rules (the step limit, the optimiser's rules) were missing for T5 and T6. On the corrected text one Haiku lab solves all 6 alone for $0.53, so lang is too easy; the db set (16 targets, one lab solves 2 for $1) is the one to compare on. The text is corrected, and coding sets are now checked by an agent that sees only the posted text.
- **Coding, db set, first look (section 4z, one run each):** every setup solved all 16 targets. Work to get there: traditional $2.58, shared library $1.86, OSO α 0.2 $1.84. A lead that sharing at once saves work in coding; OSO equals the shared library, and no lab mentioned flow-back. Five runs each follow.
- **QR with 13 milestones, money follows earnings, 5 runs each (section 4aa): not a clean test of flow-back.** A round's money was less than one reply for a lab with no recent earnings, so 54 to 60% of turns were one try with no second try. Targets proved of 14: shared library (f 0.5) 3.8, OSO α 0.2 (f 0.5) 3.0 in every run; OSO minus shared −0.8 (95% range −2.4 to +0.8). A lead: under the shared library one lab kept the earnings, got about $2.45 of the $4 and proved every later target; under OSO flow-back spread the money and no lab could afford to retry. Next: a round's money must pay for a whole turn.
- **The repeat with the fault fixed (section 4ac, 5 runs each): the shared library proved more than OSO α 0.2 when money follows earnings.** Targets of 14: shared 6.4, OSO 3.8; OSO minus shared −2.6 (95% range −5.1 to −0.1), the measure fixed in advance, in a clean run. The gap goes with one milestone (Euclid's lemma: 4 of 5 shared runs, 1 of 5 OSO runs). Lead: with the prover keeping the bounty, money gathered in one lab, which got further; flow-back spread it. Evidence against flow-back combined with money following earnings; not a test of flow-back with fixed budgets. The concentration lead did not hold up in 4ae.
- **Stronger labs prove the whole theorem under the shared library (section 4ad, one run each):** four GPT-6.2 Sol labs sharing a library proved quadratic reciprocity itself, 13 milestones and the theorem, in 13 rounds for $6.03 of listed work; one such lab alone could not for $5. The OSO α 0.2 run proved the 13 milestones and then nothing more: 50 failed turns on the theorem and one step toward it, all $20 spent. One run a side: a lead, not a comparison.
- **Fixed budgets, all three setups (section 4ae, 5 runs each): sharing beats working alone; flow-back adds nothing on top.** Targets of 14: traditional 11.4, shared library 12.8, OSO α 0.2 12.2. Shared minus traditional +1.4 (95% range +0.5 to +2.3); OSO minus traditional +0.8 (−0.1 to +1.7); OSO minus shared −0.6 (−1.4 to +0.2). Near a ceiling: the differences are two milestones. Traditional labs proved 387 lemmas a run against 241 and 277. Against 4ac, fixed budgets did far better than money following earnings (shared 12.8 against 6.4). Traditional was run a day after the other two.
- **Coding, db set, five runs each (section 4ab): cut short by the subscription's usage limit**, so the planned measure (work to solve all 16) was not obtained. At the same $1.20 of work a run: traditional 7.8, shared library 7.4, OSO α 0.2 8.0 targets of 16; no difference shown this early. The runs can be carried on.

## Correction: the model's price changed between runs (found 2026-11-13)

**The error.** Budgets were in dollars, at whatever OpenRouter charged on the day. For DeepSeek V4.1 Flash that was about $0.20 per million output tokens in every run to 2026-11-08, $0.30 in the main runs on the harder targets (Nov 9), and $0.39–0.40 in the harder-targets pilot, Labs choose with the reward off, and the harder-targets follow-up (traditional and the plain planner). Tokens per try did not change. So later runs got less thinking for the same budget, and their money to reach K targets was inflated.

**The fix.** Money is now tokens at a fixed reference price per model ([src/lean/prices.ts](../src/lean/prices.ts): DeepSeek $0.06 input, $0.20 output, $0.006 cached input per million, fitted to the charges to Nov 8). New runs count budgets this way; old runs are repriced when read. Every summary and graph has been regenerated. The cost of each experiment still shows what was charged.

**What it changes.** Runs to Nov 8 barely change. Within one batch run together, comparisons were fair. Across batches they were not: Labs choose with the reward off cost about half of what was shown, and on the harder targets traditional and the plain planner, which ran later, cost about half. Repricing cannot give back thinking that higher prices cut short, so their target counts may still be low.

## Correction: the graph weights for flow-back were wrong (found 2026-11-08)

**The error.** Under OSO, value that reaches a result flows back to the results its proof cited, split by graph weights. The design (docs/design.md, and the simulation) says each cited result's weight should be the work it saves, relative to the other results the same proof cites. The Lean code instead split it by the **money spent proving** each cited result. That is a poor stand-in: an easy lemma that needed several repairs could take most of the share from a harder one proved at the first try. Every Lean run up to and including Labs choose what to publish used the wrong split. Summaries listed it as a known gap, but it was not fixed. **Since 2026-11-08** the split is by lines saved: each cited result's proof length in symbols, relative to the others the same proof cites. Commit 361b9e7.

**Which runs it touched.** Only OSO setups with α below 1, where value flows back: OSO α 0.8 and α 0.2 in Spend all, the Fair-prompt check and May quit; Labs choose α 0.8 and α 0.2; and the earlier race and pilot. Traditional, the shared library and every α 1 setup pay no flow-back, so they are unaffected.

**How much it changed the payouts.** Each affected run's payouts replayed with both splits (`scripts/lean-resplit.ts`). The replay with the old split matches the recorded payouts exactly for every main experiment.

| Experiment, setup | Runs | Earnings that would move to another lab | Worst run | Runs where the labs' order by earnings changes | Results citing 2+ results | Average change in their split |
| --- | --- | --- | --- | --- | --- | --- |
| Spend all, OSO α 0.8 | 20 | 0.8% | 4.5% | 0 | 27 | 23% |
| Spend all, OSO α 0.2 | 20 | 4.6% | 17.6% | 5 | 41 | 29% |
| Fair-prompt check, OSO α 0.2 | 10 | 3.9% | 19.0% | 3 | 30 | 22% |
| May quit, OSO α 0.8 | 10 | 1.0% | 5.0% | 1 | 12 | 32% |
| May quit, OSO α 0.2 | 10 | 1.1% | 8.3% | 2 | 3 | 24% |
| Labs choose, α 0.8 | 10 | 1.4% | 2.9% | 1 | 35 | 21% |
| Labs choose, α 0.2 | 10 | 4.7% | 10.3% | 2 | 46 | 31% |

Where a proof cited two or more results, the split between them was often quite different (by about a quarter on average). But such proofs are few, and most of what labs earn is the share they keep of their own bounties, so overall only 1–5% of earnings would have gone to a different lab. In the worst run, a fifth would have. At α 0.2, where more value flows back, the error mattered more.

**How it affects the results.**
- **The measures do not depend on the split:** targets proved, lemmas proved, building on others, money spent, and the share published are counted from what labs did, not from what they were paid. Those numbers stand as reported.
- **What could have changed is behaviour.** Each round a lab saw its own earnings, which were slightly off, and it acted on them. We cannot replay that. Labs could not see how the split was worked out, only that value flows back, and earnings moved by a few percent, so the effect on what they chose to do was probably small. We cannot rule it out, most of all for OSO α 0.2.
- **No finding rests on who earned what.** The pattern (about twice the groundwork with flow-back, targets about the same) is unaffected as a count. Whether it would be stronger or weaker with the right weights is open: the next runs use them.

## 1. Do lemmas help a model? (single model, no community)

[Model panel, 2026-10-19](../results/pilot/panel-2026-10-19/summary.md): each model tried each of 16 targets alone, and again with the lemmas the target needs.

| Model | Proved with lemmas | Proved alone |
| --- | --- | --- |
| Claude Opus 5.5 | 16 of 16 | 16 of 16 |
| Claude Sonnet 5.5 | 16 of 16 | 16 of 16 |
| GPT-5.6 Terra | 16 of 16 | 11 of 16 |
| Gemini 3.8 Flash | 14 of 16 | 11 of 16 |
| DeepSeek V4.1 Flash | 12 of 16 | 4 of 16 |

**What it means:** the strong models need no help on these problems, so they cannot show what sharing is worth. DeepSeek V4.1 Flash gains the most from lemmas and is cheap, so the races use it.

## 2. OSO against traditional (4 DeepSeek labs)

| Test | Runs | Result | Status |
| --- | --- | --- | --- |
| [First race](../results/community/community-2026-10-20b/summary.md), 2026-10-20 (mixed models, $0.40 a lab) | 1 per side | both proved 4 of 8 targets | no verdict: one run |
| [Cheap-model race](../results/community/race-cheap/summary.md), 2026-10-24 ($0.15 a lab) | 5 paired | see below | **the main result so far** |
| [Speed race](../results/community/race-speed/summary.md), 2026-10-24 | 5 paired | no difference | **not valid:** the key ran out of money; 950 calls refused |

**The cheap-model race.** Hard targets ("counted": A3, X2, B5, A5) are those DeepSeek never proved alone.

| | Traditional | OSO |
| --- | --- | --- |
| Counted targets proved (of 4) | 1.6 | 2.0 |
| Runs that reached 2 counted targets | 3 of 5 | **5 of 5** |
| Money to reach 2, when reached | $0.24 | **$0.13** |
| Lemmas and conjectures proved twice | 20.0 | 0 |
| Targets proved twice (two labs in the same round) | 0.4 | 2.4 |
| Used another lab's result | 0 | 5.2 |

Money to reach 2 counted targets, run by run (OSO / traditional): $0.25 / never, $0.11 / never, $0.07 / $0.18, $0.13 / $0.26, $0.11 / $0.28. OSO was cheaper in every run. The spend measure was chosen after the run (exploratory); budgets were at list prices, and OpenRouter charged about 5.6× more on both sides.

**What it means:** OSO's lead comes from what the simulation predicts: sharing at once stops labs proving the same groundwork again (20 repeats a run against none), and labs build on each other's results. But OSO here was also sharing, so this race cannot say how much is due to flow-back.

## 3. Seven setups (pilot, 2026-11-07)

[pilot-societies-1](../results/community/pilot-societies-1/summary.md): 4 DeepSeek labs, $0.15 a lab, 2 runs per setup, $4.58 in all. It separates sharing from flow-back: a shared library (sharing without flow-back) against OSO.

| Setup | Settings | Money to 2 targets | Targets proved (of 8) |
| --- | --- | --- | --- |
| Single agent | never shared, one lab with all the money, α 1, m 1 | $0.04 | 4.0 |
| Independent labs | never shared, α 1, m 1 | $0.03 | 3.0 |
| Shared library | public at once, α 1, m 1 | $0.05 | 5.0 |
| Planner with a good strategy | public at once, α 1, m 1, lab 1 assigns the work; [it also gets strategy advice and failure reports](lean-experiment.md#the-advantages-of-the-planner-with-a-good-strategy) | $0.12 | 3.5 |
| Traditional | public when a target is proved, α 1, m 1 | $0.07 | 3.5 |
| OSO, α 0.8 | public at once, α 0.8, m 1 | $0.03 | 4.5 |
| OSO, α 0.2 | public at once, α 0.2, m 1 | $0.02 | **6.0** |

**What it means:**
- **The measure was too easy.** Every setup reached 2 targets for a few cents, so the comparison says nothing yet. The main experiment needs a harder measure (3 or more targets, or only the hard ones).
- **A lead to test, not a result:** OSO α 0.2 proved the most targets (6 of 8 in both runs), the shared library 5.
- **Runs vary a lot** (the planner took $0.22 to reach 2 targets in one run, $0.02 in the other), so the main experiment needs many runs per setup.
- **Old rewards:** these runs paid a flat mint per result. New runs have the knowledge reward off ([why](design.md#the-knowledge-reward-in-lean)).
- One OSO α 0.2 run was spoiled when the laptop slept; it was rerun.

**The planner setup works:** in a [trial](../results/community/planner-trial-2/summary.md), DeepSeek labs followed their assignment 10 times out of 12. GPT-OSS-120B labs gave up at once, so it is not used as a lab model.

**Choosing the lab model.** A lab model must keep working and gain from lemmas. DeepSeek V4.1 Flash is the cheapest tested model that does both. GPT-OSS-120B is cheaper but gave up as a lab. In the [lemma panel](../results/pilot/panel-gpt-oss-120b/summary.md) it gained a little (2 of 16 alone, 7 with lemmas). It has not been tried in a plain race, so it may have failed only in the planner trial's setup. The strong Claude models prove every target alone, so they cannot show what sharing is worth.

## 4. Spend all: labs must spend all their money (2026-11-07)

**Setups:** traditional (public when a target is proved, α 1), shared library (public at once, α 1), OSO (public at once, α 0.8 and 0.2). m 0, m_bit 0, f 0 throughout.

**Question, fixed in advance** (the design is in the local notes, `notes/lean-main-experiment.md`): at the same money **spent**, does a community prove more when value flows back (OSO) than when results are only shared (a shared library)? 4 DeepSeek V4.1 Flash labs, $0.15 each; labs could not stop early, so nearly every run spent its money (about $0.61; one OSO α 0.8 run proved all 8 targets by round 13 and ended at $0.45); 20 runs per setup; knowledge reward off; bounties 4 · 2^(depth − 1). Results: [lean-main-b](../results/community/lean-main-b/summary.md). Traditional (20 runs) was added afterwards as a reference point; its runs came after the others'. Full design: [the Lean experiment](lean-experiment.md).

**A known flaw:** the setups' prompts differed by more than the rules. The shared library's had an extra line, "Other results earn nothing by themselves", and the OSO prompts explained flow-back at length. Some of any difference between setups could come from the wording. New runs use one template, where only the rule lines differ.

### The answer: about the same

Targets proved by the end, of 8 (the measure fixed in advance), means with 95% ranges:

| Setup | Targets proved | Spread | Minus the shared library |
| --- | --- | --- | --- |
| Traditional | 5.80 (5.44–6.16) | 4–7 | −0.05 (−0.50 to +0.40) |
| Shared library (α 1) | 5.85 (5.58–6.12) | 4–7 | |
| OSO, α 0.8 | 5.80 (5.33–6.27) | 4–8 | −0.05 (−0.59 to +0.49) |
| OSO, α 0.2 | 6.25 (5.80–6.70) | 5–8 | +0.40 (−0.13 to +0.93) |

The plan's rule, a difference of two standard errors, put neither OSO setting ahead of the shared library. Sharing alone did not raise the number of targets: the shared library proved about as many as traditional. Runs varied less than in the pilot (about ±0.8 targets against ±1.4).

### What changed: which targets, and how labs worked (exploratory)

Looked for after seeing the results, so these are leads, not findings.

**Which targets** (runs out of 20 that proved each):

| Setup | B5, merge sort = insertion sort (depth 5, bounty 64, 5 lemmas in our proof) | X1, Cassini's identity (depth 3, bounty 16, 2 lemmas) | The other six |
| --- | --- | --- | --- |
| Traditional | 3 | 14 | about the same in every setup: C3, A3, C4, B3, X2 nearly always; A5 almost never |
| Shared library | **0** | 17 | |
| OSO, α 0.8 | **5** | 10 | |
| OSO, α 0.2 | **11** | 13 | |

**How labs worked** (per run):

| Setup | Lemmas proved | Results built on another lab's work | Lemmas proved twice | Targets proved twice |
| --- | --- | --- | --- | --- |
| Traditional | 7.2 | 0.4 | 0.4 | 2.6 |
| Shared library | 7.2 | 2.2 | 0.2 | 3.6 |
| OSO, α 0.8 | 10.7 | 3.6 | 0.2 | 3.0 |
| OSO, α 0.2 | 13.8 | 5.8 | 0.2 | 2.9 |

A target is proved twice when a lab proves it after another lab already has: nearly always in the same round (2 later cases in all, both under traditional). "Built on another lab", here and below, counts only the first proof of each statement (recounted 2026-11-08; the pages under `results/` still show the older, higher counts). (An earlier version of this table counted both kinds together as "lemmas proved twice".)

**What it suggests:**
- **Sharing changes how labs work:** labs built on each other's results 2.2 times a run in the shared library, against 0.4 under traditional.
- **Flow-back goes with more groundwork:** traditional and the shared library proved the same number of lemmas (7.2 a run); OSO proved more, and more the lower the α (10.7 at α 0.8, 13.8 at α 0.2). Labs also built on each other more.
- **And with B5:** the hard target that needs the most lemmas was proved more often the more value flowed back (0, 5 and 11 runs of 20).
- **The total barely moves,** because the measure fixed in advance counts every target the same.
- These go together; they do not show that flow-back caused them. The prompts differed by more than the rules (above), and these patterns were looked for after the results.

**How to confirm it:** with the prompts fixed, a run fixed in advance on B5 alone: is B5 proved, OSO α 0.2 against the shared library, about 40 runs each.

**Also:** "money to reach 3 targets" was too easy; every run got there for $0.04–0.05.

## 4a. Fair-prompt check (2026-11-07 to 08)

**Setups:** shared library (public at once, α 1), OSO (public at once, α 0.2). m 0, m_bit 0, f 0 throughout.

[Result](../results/community/lean-b5/summary.md). Plan fixed before the runs (roadmap M1): Spend all's B5 lead, tested again with one prompt template, so that the setups' prompts differ only in their rules. Shared library against OSO α 0.2, labs cannot stop, 10 runs per setup, 20 in all, $16.10. **Labs had $0.20 each here, against $0.15 in Spend all**, so two things changed at once: the prompts and the money.

| Setup | B5 proved | Targets proved (of 8) | Lemmas proved | Built on another lab | Rounds a lab worked |
| --- | --- | --- | --- | --- | --- |
| Shared library | 3 of 10 (0.11–0.60) | 6.1 (5.6–6.6) | 8.5 (4.6–12.4) | 3.1 (1.2–5.1) | 16.9 (16.0–17.7) |
| OSO, α 0.2 | 4 of 10 (0.17–0.69) | 6.6 (5.9–7.3) | 17.2 (13.6–20.8) | 7.0 (4.7–9.3) | 19.6 (18.0–21.1) |
| OSO minus shared | +0.10 (−0.28 to +0.45) | +0.5 (−0.4 to +1.4) | +8.7 (+3.4 to +14.0) | +3.9 (+0.9 to +6.9) | +2.7 (+0.9 to +4.4) |

**B5:** much closer than in Spend all (11 of 20 against 0 of 20, a gap of 0.55). The range here (−0.28 to +0.45) leaves room for a gap of up to about 0.45, so the B5 question is still open, and we cannot say whether the fair prompts or the extra money closed the gap. We did not add the 10 extra runs the plan allowed: May quit and M3 were already using the provider, and the lemma result was what bore on M3.

**Lemmas and building on others:** with flow-back, labs proved about twice as many lemmas and built on another lab's result more often. This is the same direction as in Spend all. Targets: +0.5, with a range from slightly fewer to about one more. Lead, not a finding: OSO α 0.2 proved A5 in 3 of 10 runs, the shared library in 0.

**What labs thought** (runs 6–10, `scripts/lean-thinking.py`, a rough keyword count checked by hand on 10 matches per setup): on lemma turns, 64% of OSO labs' thinking mentions being paid through flow-back, against 20% in the shared library, where it mostly notes that nothing flows back. So labs notice the rule, often quoting it. Whether it drives their choice is not shown: in about half the OSO samples the lab mentions flow-back and then goes for a target.

## 4b. May quit: labs may stop early (2026-11-08)

**Setups:** traditional (public when a target is proved, α 1), shared library (public at once, α 1), OSO (public at once, α 0.8 and 0.2). m 0, m_bit 0, f 0 throughout.

[Result](../results/community/lean-part-a/summary.md). Plan fixed before the runs (roadmap M2). Same setups and money as Spend all ($0.15 a lab, prompts from the one template), but a lab that passes stops for good. 10 runs per setup, 40 in all, $11.90. Main comparison: OSO α 0.2 against the shared library.

**The question:** does flow-back keep labs working, and get further with the same money offered?

| Setup | Targets proved (of 8) | Targets per dollar | Money spent, of $0.60 | Rounds a lab worked | Labs that never passed | Lemmas proved | Built on another lab |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Traditional | 5.0 (4.4–5.6) | 19.0 (15.8–22.3) | $0.27 (0.23–0.31) | 5.5 (4.8–6.2) | 2 of 40 | 1.0 (0.1–1.9) | 0.2 (0.0–0.5) |
| Shared library | 5.0 (4.3–5.7) | 17.9 (14.5–21.4) | $0.29 (0.24–0.34) | 5.6 (4.8–6.4) | 2 of 40 | 0.3 (0.0–0.7) | 0.7 (0.1–1.3) |
| OSO, α 0.8 | 5.1 (4.5–5.7) | 16.3 (12.8–19.8) | $0.34 (0.27–0.40) | 7.7 (6.4–9.0) | 5 of 40 | 3.7 (2.1–5.3) | 1.4 (0.5–2.3) |
| OSO, α 0.2 | 5.0 (4.5–5.5) | 17.8 (14.9–20.7) | $0.29 (0.24–0.35) | 6.4 (5.4–7.4) | 1 of 40 | 2.5 (1.8–3.2) | 1.1 (0.5–1.7) |

Against the shared library, with 95% ranges:

| | Targets | Targets per dollar | Money spent | Rounds a lab worked | Lemmas | Built on another lab |
| --- | --- | --- | --- | --- | --- | --- |
| OSO α 0.2 | +0.0 (−0.8 to +0.8) | −0.2 (−4.6 to +4.3) | +$0.00 (−0.07 to +0.07) | +0.8 (−0.5 to +2.1) | +2.2 (+1.4 to +3.0) | +0.4 (−0.5 to +1.3) |
| OSO α 0.8 | +0.1 (−0.8 to +1.0) | −1.7 (−6.6 to +3.2) | +$0.04 (−0.04 to +0.13) | +2.1 (+0.6 to +3.6) | +3.4 (+1.8 to +5.0) | +0.7 (−0.4 to +1.8) |

Means with 95% ranges (Student t; for differences, degrees of freedom from the smaller group, slightly wider than usual). B5 and A5: proved in no May quit run. Definitions and the script: `scripts/lean-estimates.py` ("rounds a lab worked" leaves out passes and turns with no valid action; lemmas leave out those the checker marked trivial).

**What it shows:**
- **Targets: about the same in every setup** (about 5 of 8), and the ranges allow at most about one target either way.
- **Labs stopped early everywhere,** after 5 to 8 rounds, with about half their money unspent.
- **With flow-back, labs proved more lemmas** (α 0.2: +2.2 a run). At α 0.8 they also worked about two rounds longer. Building on each other: +0.7 a run at α 0.8 and +0.4 at α 0.2, with ranges that include zero. The plan's warning sign, spending more for the same targets, fits α 0.8 weakly (+$0.04, range −0.04 to +0.13, for the same targets); at α 0.2 money spent was the same.
- **Against Spend all** (labs could not stop, so they spent all their money): May quit proved 0.7 to 1.25 fewer targets per setup (shared library −0.85, range −1.6 to −0.1; OSO α 0.2 −1.25, range −1.9 to −0.6) for about half the money. The prompts differ too (Spend all used the older wording), so this is not only the effect of stopping.

## 4c. Labs choose what to publish (2026-11-08, roadmap M3)

**Setups:** the lab chooses when to publish, α 1, 0.8 and 0.2; m 0, m_bit by proof size (at most 4), f 0.

[Result](../results/community/lean-m3/summary.md). Plan fixed before the runs. Each lab, after proving a lemma, says whether to publish it now or keep it private; a kept lemma goes public only with a target its author proves on it. A new result earns a small reward by proof length (at most 4) when it is published, if no lab published it first. α 1, 0.8 and 0.2; labs cannot stop; $0.15 a lab; 10 runs per setup, 30 in all, $17.94.

**The question:** does flow-back make labs choose to share?

| Setup | Lemmas published at once | Predicted (simulation, matched) | Targets proved (of 8) | Lemmas proved | B5 proved |
| --- | --- | --- | --- | --- | --- |
| Labs choose, α 1 | 99% (98–100%) | 17% | 6.3 (5.6–7.0) | 19.6 (14.0–25.2) | 4 of 10 |
| Labs choose, α 0.8 | 99% (97–100%) | 20% | 6.1 (5.3–6.9) | 19.6 (15.3–23.9) | 4 of 10 |
| Labs choose, α 0.2 | 100% (99–100%) | 93% | 6.7 (5.9–7.5) | 20.4 (16.3–24.5) | 8 of 10 |

α 0.2 minus α 1: share published +1 point (−1 to +2); targets +0.4 (−0.6 to +1.4); B5 +0.4 (−0.02 to +0.67).

**The answer: labs published nearly everything at every α** (599 of 606 lemmas published at once, 6 kept, 1 with no PUBLISH line; without trivial lemmas, 589 of 596). This is the outcome the plan named as "against": the share published does not rise with flow-back, because it is already at the top. The simulation predicted that agents at α 1 keep most lemmas, to avoid helping rivals to the next bounty.

**Why, from the labs' thinking:** they publish to collect the new-result reward, which a kept lemma loses ("Publishing now gives up to 4"; "Keeping private doesn't earn unless used in a solved target"). They rarely weigh the risk that publishing helps a rival win the next target. In the simulation the same reward exists, but agents weigh that risk. So with this reward, keeping costs an AI lab more than it gains, at any α.

**Other measures:**
- **No sign of padding:** median lemma proof 69–79 symbols, against 82 in Spend all.
- **Lead, not a finding:** α 0.2 proved B5 in 8 of 10 runs, α 1 in 4 of 10 (difference +0.4, range −0.02 to +0.67). B5 keeps coming up with low α, but not yet as a planned measure.
- Compared with Spend all's OSO setups (everything published by rule, no new-result reward), labs here proved more lemmas (about 20 against 11–14 a run). The rules and prompts differ, so this is not a clean comparison.

**What it means for the next step:** with a reward paid on publication, AI labs share by default, so this setup cannot show flow-back raising sharing. To test that, the incentive to keep has to be real: run the same setups with the new-result reward off (then keeping costs nothing at α 1). Not yet run.

## 4d. Lemmas a later proof cites (looked at after the results)

Lemmas count as useful groundwork only if another result's proof used them. First proofs only, trivial lemmas left out. Means with 95% ranges (`scripts/lean-estimates.py`).

| Experiment | Shared library (or α 1) | OSO α 0.8 | OSO α 0.2 | α 0.2 minus shared (or α 1) |
| --- | --- | --- | --- | --- |
| Spend all | 2.2 (1.3–3.1) | 4.4 (2.8–6.1) | 6.3 (4.0–8.5) | +4.1 (+1.6 to +6.5) |
| Fair-prompt check | 3.3 (0.9–5.7) | not run | 8.4 (5.1–11.7) | +5.1 (+1.0 to +9.2) |
| May quit | 0.0 | 2.1 (1.5–2.7) | 1.1 (0.6–1.6) | +1.1 (+0.6 to +1.6) |
| Labs choose (against α 1) | 8.8 (5.2–12.4) | 8.8 (5.4–12.2) | 10.5 (7.5–13.5) | +1.7 (−3.0 to +6.4) |

With flow-back, labs proved more lemmas that others went on to use, except in Labs choose, where publishing paid at every α. About half of all lemmas are not cited by any later proof.

## 4e. How soon setups reach the targets (looked at after the results)

Every run records each action's round and cost, so this comes from the saved runs. `npm run speed -- <experiment id>` writes the tables for any experiment. Money is what all labs together had spent by the end of the round in which the proof came in. Runs that never got there count as "not reached", so no setup is flattered by leaving them out. Details per experiment: [Spend all](../results/community/lean-main-b/speed.md), [Fair-prompt check](../results/community/lean-b5/speed.md), [May quit](../results/community/lean-part-a/speed.md), [Labs choose](../results/community/lean-m3/speed.md).

**The graphs are in the app:** Experiments → Results, for each experiment. Click a main question, and the graph changes to answer it.

Median money to reach 5 of the 8 targets (range covering at least 95%):

*Corrected 2026-11-08: an off-by-one made the ranges in the first version too narrow (they covered about 88–89%, not 95%). The medians did not change.*

*Changed 2026-11-09: money now counts the whole round. Labs work at the same time, so counting only up to the moment a proof came in left out the calls still running. Medians rose by a few percent to about a quarter.*

| Experiment | Traditional | Shared library (or α 1) | OSO α 0.8 | OSO α 0.2 |
| --- | --- | --- | --- | --- |
| Spend all | $0.249 (0.190–0.334) | $0.290 (0.180–0.390) | $0.246 (0.176–0.320) | $0.172 (0.119–0.235) |
| Fair-prompt check | not run | $0.316 (0.172–0.436) | not run | $0.218 (0.166–0.338) |
| May quit | $0.243 (0.085 to not reached) | $0.231 (0.182 to not reached) | $0.287 (0.159 to not reached) | $0.190 (0.097 to not reached) |
| Labs choose (against α 1) | not run | $0.235 (0.124–0.403) | $0.248 (0.134–0.369) | $0.142 (0.102–0.257) |

**What it suggests:** OSO α 0.2 reached 5 targets for the least money in all four experiments, about 20–40% less than the shared library or α 1, though most ranges overlap. It does not hold at every count: at 4 targets the order varies, and at 6 targets Spend all's shared library was cheapest ($0.336, against $0.382 for OSO α 0.2). A lead: the count of 5 was picked after looking. At 7 targets, more OSO α 0.2 runs got there in Spend all (10 of 20, against 1 of 20 in the shared library) and Labs choose (7 of 10, against 4 of 10).

## 4f. Harder targets, stage 1 (pilot, 2026-11-09; left out)

**Setups:** public at once in all: OSO α 0.2 (m 0), shared library (α 1, m 0), planner with a good strategy (α 1, m 0; lab 1 assigns the work, and [gets strategy advice and failure reports the others do not](lean-experiment.md#the-advantages-of-the-planner-with-a-good-strategy)), pay per lemma (α 1, m 1). m_bit 0, f 0.

8 runs, 2 per setup, $0.20 a lab, $6.16 in all. The rule fixed in advance needed each of H4, H5 and H6 to be proved in some runs but not all, or at least two of them. Results pooled over the setups, so the check did not look at who was ahead.

| Target | Runs that proved it (of 8) | Attempts, all runs | Money |
| --- | --- | --- | --- |
| H6 | 7 | 23 | $0.28 |
| H5 | 0 | 5 (in 1 run) | $0.14 |
| H4 | 0 | 0 | $0 |
| B5 | 0 | 2 | $0.07 |
| A5 | 0 | 2 | $0.07 |
| X1 | 4 | 90 | $2.08 |

Only H6 met the rule, so stage 2 was not started. Labs spent $0.77 of each run's $0.80, a third of all the money on X1 alone. Runs proved 5 to 7 targets. 28% of replies were empty (95% range 25–31%), above the 23% of earlier runs. With 2 runs per setup this says nothing about which setup is better.

## 4g. Harder targets, main run (2026-11-09)

[Result](../results/community/lean-hard-2/summary.md) · [How soon each setup got there](../results/community/lean-hard-2/speed.md). 6 setups × 5 runs, 4 DeepSeek labs, $0.40 a lab, medium effort, labs cannot stop early; $37.86 in all. The plain planner and traditional were added after the other four had run, and ran later, at a higher price per token (correction above): their $0.40 bought about a quarter less thinking. Money below is repriced to one fixed price.

**Setups** ([OSO parameters](lean-experiment.md#the-setups); m_bit 0 and f 0 in all): OSO (public at once, α 0.2, m 0); shared library (at once, α 1, m 0); planner with a good strategy (at once, α 1, m 0; lab 1 assigns the work and also gets [strategy advice and failure reports](lean-experiment.md#the-advantages-of-the-planner-with-a-good-strategy)); plain planner (the same with the labs' information only); pay per lemma (at once, α 1, m 1); traditional (public when a target is proved, α 1, m 0).

**Measure, fixed in advance:** median money, all labs together, to reach K of the 11 targets, with K the highest count that more than half the runs of every setup reached: **K = 7**. With 5 runs a setup there is no 95% range for a median (it needs 6), so these are estimates only.

| Setup | Runs that reached 7 | Median money to 7 | Targets proved by the end (mean) | Money spent (mean) | Lemmas proved (mean) |
| --- | --- | --- | --- | --- | --- |
| Planner with a good strategy | 5 of 5 | **$0.134** | 11.0 | $0.54 | 22.6 |
| Shared library | 5 of 5 | $0.335 | 10.4 | $1.08 | 21.8 |
| Traditional | 4 of 5 | $0.418 | 7.6 | $0.83 | 20.0 |
| Pay per lemma | 5 of 5 | $0.453 | 10.6 | $1.10 | 63.0 |
| OSO, α 0.2 | 5 of 5 | $0.484 | 10.8 | $0.84 | 26.4 |
| Plain planner | 4 of 5 | $0.587 | 7.8 | $0.61 | 13.0 |

**What it suggests:**
- **Sharing at once proved more targets, but not for less money.** The four setups that publish at once proved 10.4 to 11 targets a run; traditional proved 7.6. At the same price, though, traditional reached 7 targets for less than OSO α 0.2 and pay per lemma, and its runs had about a quarter less thinking, which may explain part of its lower count.
- **The planner's hints, not the planning, did it.** The planner with a good strategy was cheapest at every count (to 10 targets: $0.268, against $0.616 to $0.769 for the other sharing setups) and proved all 11 in every run, for half the money. The plain planner, the same role with the labs' information, proved 7.8 and was the most expensive to 7.
- **Flow-back, the only difference between OSO α 0.2 and the shared library:** no gain here. The shared library was cheaper to 7 ($0.335 against $0.484) and to 10 ($0.652 against $0.769); OSO spent less in all ($0.84 against $1.08) and proved about the same. Five runs each, so this is not settled.
- **A flat reward per lemma (pay per lemma against the shared library: only m differs)** tripled the lemmas proved (63 against 22) and changed little else.
- **The harder targets work at $0.40 a lab.** In the four sharing setups H4 was proved in 19 of 20 runs and H5 in 20 of 20; in traditional and the plain planner, 1 to 3 of 5.
- **Empty replies rose again:** 34% (3,087 of 9,088), against 23% in earlier runs and 28% in stage 1.

**Caveats:** K is set by the setups that reach the fewest targets, so the four sharing setups are compared at 7 of 11, well below what they reached; the counts above 7 were looked at afterwards. Two setups ran later, at a higher price per token. Five more runs per setup would give ranges.

## 4h. Labs choose, knowledge reward off (2026-11-09 to 10)

[Result](../results/community/lean-m3-off/summary.md). The same as Labs choose (4c) with one change: a new result earns nothing when published (m_bit 0). **Setups:** the lab chooses when to publish; α 1, 0.8 and 0.2; m 0, m_bit 0, f 0. 4 DeepSeek labs, $0.15 a lab, labs cannot stop, 10 runs per α, 30 in all, $18.57. **Measure fixed in advance:** the share of lemmas published at once, α 0.2 against α 1; flow-back counts only if α 0.2 is clearly higher. **Prediction,** from the simulation matched to these runs: 16% at α 1, 16% at α 0.8, 93% at α 0.2.

**Departures from the plan** (`notes/lean-main-experiment.md`, 2026-11-08):
- α 0.8 was added; the plan had α 1 and α 0.2 only.
- The plan's first step, 2 runs at α 1 to check that labs keep at least 15% of their lemmas, was skipped: all 30 runs started at once. The check would have passed (3 of 8 kept).
- 30 runs instead of 20, $18.57 instead of about $14.
- Not the same as 4c apart from the reward: flow-back is split by lines saved here (fixed 2026-11-08), by money spent in 4c; the prompt no longer says how it is split; the runs are a day later.

| α | Published at once (mean over runs) | Pooled lemmas | Predicted | Lemma attempts | Lemmas proved a run | Targets proved (of 8) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 58% (7–100%), 6 runs with a lemma | 5 of 8 | 16% | 17 | 0.7 (0.2–1.2) | 4.1 (3.3–4.9) |
| 0.8 | 63% (31–94%) | 22 of 28 | 16% | 40 | 2.7 (1.4–4.1) | 4.6 (4.1–5.1) |
| 0.2 | 93% (84–100%) | 27 of 30 | 93% | 45 | 3.0 (1.6–4.4) | 4.8 (4.1–5.5) |

**The planned measure, α 0.2 minus α 1: +35 points (−18 to +87).** Pooling all lemmas instead: +28 points (−1 to +60). Both ranges include zero, so by the plan's rule flow-back did **not** clearly raise sharing.

α 0.2 minus α 1, also: lemmas +2.3 (+0.8 to +3.8), lemmas cited later +1.1 (+0.2 to +2.0), built on another lab +1.1 (+0.1 to +2.1), targets +0.7 (−0.3 to +1.7). B5 and A5: proved in no run.

**What it shows:**
- **Direction as predicted, not shown.** At α 0.2 the labs matched the prediction (93% against 93%). At α 1 and 0.8 they shared more than predicted, but the α 1 share rests on 8 lemmas.
- **Without the reward, labs mostly stopped proving lemmas:** 17 attempts at α 1 against 366 with the reward. They went for targets instead.
- **Flow-back still went with more groundwork:** about 4 times the lemmas at α 0.2 as at α 1 (lead).
- **Targets: fewer than with the reward** (4.1–4.8 against 6.1–6.7 in 4c), and no deep target proved.
- **Why labs kept lemmas** (all 12 kept lemmas read): mostly because keeping cost nothing ("if we keep it private and then prove C4 using it, it will be published automatically"); once because a rival might use it ("If we publish the lemma, others could use it to prove B3 faster").

**Caveats:** the number of lemmas depends on α, so the share is measured on different amounts of work. To measure sharing at α 1, labs need to prove more lemmas there: more runs, or more money a lab.

## 4i. Labs choose on the bigger set, knowledge reward off (2026-11-22 to 23)

[Result](../results/community/lean-big-1/summary.md). **Setups:** traditional (public when a target is proved, α 1, m 0, m_bit 0, f 0); the lab chooses when to publish with α 1 or α 0.2 (m 0, m_bit 0, f 0). 4 DeepSeek V4.1 Flash labs, $0.40 a lab ($1.60 a run), labs cannot stop early, 5 runs per setup, 15 in all, about $24 at the fixed reference price. 27 targets, depth 1 to 7. Streamed live on oso.network.

**Measure fixed in advance:** the share of lemmas published at once, α 0.2 against α 1. **Result:** 92% (95% range 85% to 98%) at α 1, 96% (93% to 99%) at α 0.2; difference +4 points (−3 to +12). No clear difference: labs shared nearly everything at both α.

**Targets proved, of 27** (mean, 95% range over 5 runs): traditional 20.0 (18.5 to 21.5), α 1 20.6 (19.5 to 21.7), α 0.2 21.2 (20.6 to 21.8). α 0.2 minus traditional +1.2 (−0.3 to +2.7); α 0.2 minus α 1 +0.6 (−0.5 to +1.7). Every run stalled at 20 to 21 targets; the deepest ones (X1, X6) were tried and failed to the end of the money.

**Looked at after the results (leads only):** results that built on another lab's work: 6.4 a run (traditional), 11.4 (α 1), 16.0 (α 0.2). Lemmas proved: 14.6, 14.0, 23.0. Targets proved again by a second lab: 11.0, 12.6, 19.2, so more building on others came with more repeated target work too.

## 4j. Deep set: Fermat's little theorem from scratch (one run, 2026-11-23 to 24)

[Result](../results/community/deep-fermat-1/summary.md). **Setup:** OSO α 0.2 (public at once, α 0.2, m 0, m_bit 0, f 0). 4 DeepSeek V4.1 Flash labs, $2 a lab, up to 100 rounds, labs cannot stop early. One run, no other setup: it shows what a community can reach, not whether OSO's rules help. The deep set has its own numbers built from zero (no Mathlib) and one posted target, P1, Fermat's little theorem, at depth 11; the 95 steps below it are hidden. Stand-in labs replaying the reference proofs reach P1 in round 27.

**Result:** P1 was proved in round 61, for $2.53 at the reference price (about a third of the $8; the run ends when the target is proved). The proof rests on 53 results, from all 4 labs. Labs proved 82 lemmas; 63 results built on another lab's work. Lean matched 50 of the 95 hidden steps to lab lemmas as stated (steps proved in another form or split over several lemmas are not counted).

**The bottleneck:** from round 25 the labs kept trying one step, (k+1)·C(n+1,k+1) = (n+1)·C(n,k), and failed 57 times (counting tries of this statement and its close variants). Lab 1 proved it in round 59. In round 60 lab 4 used it to show that a prime p divides C(p,k), and in round 61 it proved P1.

**Harness:** 245 of 568 replies (43%) ran out of length and gave no answer; 28 turns were lost to provider errors. The laptop slept during rounds 8 to 15, which only slowed the run. This run started before the payout ledger existed (2026-11-24), so its earnings cannot be audited.

## 4k. E1: reward, instruction or seeing earnings? (2026-11-24 to 25)

[Result](../results/community/lean-e1/summary.md). **Question:** under OSO, labs lay more groundwork. Is that the reward itself (value flowing back), the instruction to earn in every prompt, or seeing the earnings each round? **Setups** (all public at once, m 0, m_bit 0, f 0): shared library told only to prove targets, no rewards mentioned or shown (α 1); shared library told to earn (α 1, as in all earlier runs); OSO α 0.2 told to earn, earnings shown; OSO α 0.2 told to earn, earnings paid but not shown. Big set (27 targets), 4 DeepSeek V4.1 Flash labs, $0.40 a lab, up to 60 rounds, labs cannot stop. 5 runs per setup, 20 in all, started at once; $32.18 as charged. **Measure fixed before the run:** lemmas cited later (first proofs of non-trivial lemmas, not targets, that a later proof used), compared in three pairs.

**Result (5 runs per setup, mean a run with 95% range):**

| Setup | Lemmas cited later | All lemmas | Targets (of 27) | Replies cut off |
| --- | --- | --- | --- | --- |
| Shared, told to prove | 11.0 (7.5 to 14.5) | 19.0 | 21.4 | 18% |
| Shared, told to earn | 9.2 (5.2 to 13.2) | 12.2 | 21.0 | 34% |
| OSO α 0.2 | 13.0 (7.7 to 18.3) | 23.2 | 21.4 | 30% |
| OSO α 0.2, earnings hidden | 13.8 (11.8 to 15.8) | 23.8 | 21.8 | 27% |

**The three comparisons fixed in advance** (difference in lemmas cited later, Welch 95% range): reward (OSO − shared, both told to earn) **+3.8 (−1.9 to +9.5)**; instruction (told to earn − told to prove, both without reward) **−1.8 (−6.2 to +2.6)**; seeing earnings (shown − hidden) **−0.8 (−6.1 to +4.5)**. All three ranges include zero: **no effect shown on the measure fixed in advance**, at this size.

**Leads (all lemmas, not the measure fixed in advance):** the reward goes with about twice the lemmas (OSO − shared, told to earn: +11.0, range +5.5 to +16.5), and being told to earn with nothing to earn goes with fewer (told to earn − told to prove: −6.8, range −12.6 to −1.0). Seeing the earnings made no difference (−0.6, range −4.7 to +3.5). So the extra lemmas under OSO look like the reward, not the word "earn" and not the scoreboard; but many of the extra lemmas are not cited later, which is why the main measure moves less. Targets were the same everywhere (21 to 22 of 27: the set saturates). Replies cut off were fewer when labs were told to prove (18% against 27–34%), a lead to check.

**Harness:** every run was audited (payout ledger balances, spending equals the sum of action costs). Plan and comparisons were fixed on 2026-11-24 before any run started; the comparisons chart was added before any result was read.

## 4l. Deep set: traditional on Fermat's little theorem (one run, 2026-11-24 to 25)

[Result](../results/community/deep-fermat-trad-1/summary.md). **Setup:** traditional (public when a target is proved, α 1, m 0, m_bit 0, f 0), otherwise as section 4j: 4 DeepSeek V4.1 Flash labs, $2 a lab, up to 100 rounds, labs cannot stop. One run, on a different day from the OSO run: a first look, not a test (an exception to 5 runs per setup, by choice). With one target, nothing is public until P1 is proved, so each lab works alone.

**Result:** P1 was **not proved** in 100 rounds; the run spent $4.65. Labs proved 175 lemmas, 22 of them a second time (another lab had it privately), and no result built on another lab's work. 34 of the 95 hidden steps were reached (Lean, both matcher passes).

**Against the OSO run (section 4j), at the same money** (`scripts/deep-steps.ts`, $2 a run): traditional reached 27 hidden steps, deepest level 7; OSO reached 52, deepest level 8, and went on to prove P1 for $2.53. One run a side, different days: the direction is what sharing predicts, the size is not estimated. A shared-library run and fresh runs of both are going (deep-fermat-2).

**Harness:** 47% of this run's replies were cut off before an answer. (The OSO run predates logging of the stop reason, so its 43% in section 4j was counted from empty replies.)

## 4m. Deep set: traditional, shared library and OSO side by side (one run each, 2026-11-25)

[Result](../results/community/deep-fermat-2/summary.md). **Setups:** traditional (public when a target is proved · α 1 · m 0 · m_bit 0 · f 0), shared library (public at once · α 1 · m 0 · m_bit 0 · f 0), OSO (public at once · α 0.2 · m 0 · m_bit 0 · f 0). Otherwise as sections 4j and 4l: 4 DeepSeek V4.1 Flash labs, $2 a lab, up to 100 rounds, labs cannot stop. One run each, started together: a first look, not a test (by choice). In the two sharing setups every lemma is public at once by the rules, so labs did not choose to share.

**Result:** no setup proved P1 in 100 rounds.

| | Traditional | Shared library | OSO α 0.2 |
| --- | --- | --- | --- |
| Hidden steps reached by $2 a run (of 95) | 34 | 51 | 38 |
| Deepest level by $2 | 7 | 8 | 7 |
| Hidden steps reached by the end | 38 | 60 | 53 |
| Lemmas accepted | 190 | 119 | 86 |
| Built on another lab's work | 0 | 94 | 68 |
| Spent | $4.30 | $5.56 | $5.85 |
| Replies cut off | 41% | 57% | 60% |

**Why OSO fell behind the shared library here (looked at after the run):** Lean rejected about as many proofs in each setup (161, 180, 166); the gap is turns where every reply ran out of length with no answer (48, 91, 137; 21%, 32% and 46% of the money). In round 28 an OSO lab proved that Fermat follows from (1+a)^p ≡ 1 + a^p mod p. After round 33 every OSO turn opened on that last step (shared 57%, traditional 16%), which needs p | C(p,k), the bottleneck of section 4j; labs tried to plan the rest of the proof in one reply and ran out of length. OSO labs did not talk about earnings more (they mentioned credit less than shared labs). So sharing took OSO to the hard step sooner, and then all four labs stalled on it together; the shared library never had the shortcut and spread over more, smaller steps.

**Traditional proves the most lemmas and gets the least far,** as in section 4l: 27 of its lemmas re-prove a hidden step another lab had already proved privately (shared 1, OSO 0).

**With the earlier runs** (hidden steps by $2 a run; different days, not pooled): traditional 27 and 34, OSO 52 and 38, shared library 51. Sharing at once got further than traditional in all four pairs; whether flow-back adds anything over plain sharing is open.

## 4n. QR set: test run (one cheap run, 2026-11-25)

[Result](../results/community/qr-smoke-1/summary.md). A test of the new QR set before any paid comparison, not a result.

- **The QR set:** quadratic reciprocity, from scratch, on the deep set's own numbers. One posted target (Q1, depth 17). The hidden proof has 206 steps: 88 of the deep set's lemmas and 118 new ones (remainders, products, Wilson, Euler's criterion, Gauss's lemma, Eisenstein's count). Fermat: 95 steps, depth 11. The hidden proof and step map stay out of git until the QR runs end.
- **Setup:** OSO α 0.2 (public at once, α 0.2, m 0, m_bit 0, f 0), 4 DeepSeek V4.1 Flash labs, $0.25 each, 20 rounds, labs could not stop.
- **What happened:** the 20 rounds ran out first, at $0.18 spent. 80 turns: 62 lemmas accepted, 18 failed. 44 lemmas built on another lab's; 11 proved twice. **34 of the 206 hidden steps reached, the deepest at level 10.** Q1 not proved, as expected.
- **Checks:** the checker accepted the labs' proofs on the QR definitions; the step matcher found hidden steps; the live snapshot builds (206-step map, Q1 at depth 17). Not pushed to the Live page, since it is a test.

## 4o. Replay test: one small lemma a turn, and showing failures (2026-11-26)

Why: in the Fermat OSO run (4m), 46% of the money went on turns with no answer, mostly replies cut off while thinking. Run with `scripts/replay-turn.ts`, $3.20; data in the run folder (not in git, like all transcripts).

- **Design:** the OSO α 0.2 run of deep-fermat-2, rebuilt as it stood at rounds 40, 55 and 70. Each lab retakes its turn 30 times per round under each prompt (90 turns a prompt): *as run*; *small* (asks for one small lemma a turn); *small + failures* (also shows the last 20 failed tries and why). Lean checks every reply, as in a run.

| Prompt | Lemmas accepted a turn (95% range) | Turns with an answer | Replies cut off | Money | Lemmas per dollar |
| --- | --- | --- | --- | --- | --- |
| As run | 0.11 (0.05–0.18) | 49 of 90 | 186 of 267 (70%) | $1.48 | 7 |
| Small | 0.31 (0.22–0.41) | 84 of 90 | 99 of 247 (40%) | $1.06 | 26 |
| Small + failures | 0.36 (0.26–0.45) | 90 of 90 | 32 of 236 (14%) | $0.66 | 49 |

- **Differences, lemmas accepted a turn:** small − as run +0.20 (range +0.08 to +0.32); small + failures − as run +0.24 (+0.13 to +0.36); small + failures − small +0.04 (−0.09 to +0.18).
- **Reading:** both changes help clearly against the prompt as run, at lower cost. Showing failures adds little more in lemmas but halves the money a turn again. At round 70 (the hard last step) the gains shrink: 1, 5 and 7 lemmas accepted of 30.
- **Limits:** one run, three moments; turns at one moment share the same state, so the ranges are too narrow if anything. "Accepted" counts lemmas Lean passed, not hidden steps reached or targets proved. Small lemmas may also be easier and less useful.
- **Decision this informs:** turn on `smallSteps` and `showFailures` for the QR runs, for every setup alike.

## 4p. QR set: traditional, shared library and OSO side by side (one run each, 2026-11-26)

[Result](../results/community/qr-1/summary.md). The next step in difficulty after Fermat (4m): quadratic reciprocity from scratch, 206 hidden steps, 17 levels deep.

- **Setup:** traditional (public when a target is proved, α 1, m 0, m_bit 0, f 0), shared library (public at once, α 1, m 0, m_bit 0, f 0) and OSO (public at once, α 0.2, m 0, m_bit 0, f 0). 4 DeepSeek V4.1 Flash labs, $2 each, 100 rounds, labs could not stop. Prompt fix on for all (one small lemma a turn; the last 20 failed tries shown; section 4o). One run each, as agreed: a first look, no ranges.
- **Main measure, hidden steps reached (of 206):** traditional 56, shared library 69, OSO α 0.2 70. The budget was $2 a lab ($8 a run), but no run spent even $2 before the 100 rounds ran out, so these are counts at 100 rounds, not at equal money.
- **Deepest level:** 10 of 17 in all three. Q1 not proved in any.
- **Where they stopped:** most steps reached are the deep set's basics and the congruence stage (S1). A handful reach products (S2) and single pieces of Gauss's lemma and the parity facts (S4, S5); almost none of Wilson's theorem or Euler's criterion (S3).
- **Money:** $1.16, $1.24 and $1.02 spent of $8 a run; the 100 rounds ran out first. Cheap turns are the prompt fix at work (4o), so more rounds, not more money, would go further.
- **Work:** lemmas accepted 351, 306, 313; built on another lab's 0, 277, 265; proved twice 52, 32, 43.
- **Reading:** a lead to test, not a result: sharing got further than working alone (+13, +14 steps), as on Fermat, and OSO's flow-back added nothing on top of sharing (+1). Sharing was forced in both the shared library and OSO, so this run does not test whether flow-back makes labs *choose* to share; that is the labs-choose test (qr-choose-1). Fewer than 2 runs a side, so none of these gaps has a range.
- **Limits:** the prompt fix shows each lab recent failed tries, but traditional labs see only their own, while shared and OSO labs see everyone's. That fits each setup's rules, but part of the sharing gap may come from shared failures, not shared lemmas.
- **Next:** the same three setups with many more rounds (money was not the limit), and then 5 runs a setup if a gap remains.

## 4q. QR set: labs choose what to publish, α 1 vs α 0.2 (one run each, 2026-11-27)

[Result](../results/community/qr-choose-1/summary.md). Follows 4p, where sharing was forced: here each lab chooses, for every lemma, whether to publish it at once or keep it.

- **Setup:** labs choose (public at once only if the lab says so), knowledge reward off (nothing pays for publishing), α 1 against α 0.2, m 0, m_bit 0, f 0. 4 DeepSeek V4.1 Flash labs, $2 each, 300 rounds, labs could not stop. Prompt fix on (4o).
- **Main measure, share of lemmas published at once:** α 1 96% (36 of 1,021 kept back, 10 of those published later); α 0.2 100% (1 of 930). Difference +3 points (+4 in lean-big-1, range −3 to +12). Replies with no PUBLISH line left out: 11 and 24.
- **Hidden steps reached (of 206):** by $2 a run, α 1 78, α 0.2 76; by $6.70 a run, 94 and 81. Deepest level 10 of 17 in both; Q1 not proved.
- **Money:** $6.78 and $7.94 of $8 a run.
- **Reading:** labs share almost everything even when nothing rewards it and they keep all the credit. On these models sharing is the default, so flow-back has little left to change; lean-big-1 found the same on the main set. The step gap at $6.70 (+13 for α 1) cannot come from sharing, which was nearly equal; one run each, so it has no range.
- **Limits:** one run each. The labs are one model, trained to be helpful, told the rules; people or models that guard their work may act differently. The prompt names publishing as a choice, which may itself push toward yes.
- **Next:** testing whether flow-back makes labs share needs labs that sometimes keep work back, e.g. a cost to publishing or a reward for being first to a target.

## 4r. Replay test: library search (2026-11-27)

Why: on QR, shared and OSO labs read the whole library every turn (about 800 lemmas, 50,000 tokens by round 200) and think longer over it, so a turn cost about twice a traditional one. Run with `scripts/replay-turn.ts`, $0.27; data in the run folder (not in git).

- **Design:** the α 0.2 run of qr-choose-1 (930 lemmas), rebuilt at rounds 200 and 280; 10 turns a round under each prompt (20 a prompt). *As run* (small lemmas and failures shown, whole library); *search* (the same, but only the newest 60 lemmas shown; labs ask for others with `ACTION: search <words>`, matched in code, up to 3 a turn).

| Prompt | Cost a turn | Lemmas accepted | Replies cut off | Lemmas per dollar |
| --- | --- | --- | --- | --- |
| Whole library | $0.0093 | 15 of 20 | 11 of 35 | 81 |
| Newest 60 + search | $0.0043 | 12 of 20 | 1 of 90 | 140 |

- **Reading:** search halves the cost of a turn and nearly ends replies cut off; labs used it about 3 times a turn. Lemmas accepted a turn may be a little lower (0.60 against 0.75); 20 turns a prompt is too few to say.
- **Limits:** one run, two moments, 20 turns a prompt: no ranges. Word matching only.
- **Decision this informs:** from 2026-11-27 every setup shows the newest 60 lemmas it can see and has search (`--library-search 60`, the default), so a turn's prompt is about the same size in every setup.

## 4s. QR set: qr-1 carried on to 600 rounds (one run each, stopped 2026-11-27)

**Disclaimer: not a fair comparison.** The cost of a turn differed between setups. Shared and OSO labs saw the whole library in every prompt (about 800 lemmas by round 200) and paid about twice as much a turn as traditional labs, which see only their own (4r). At the same money, traditional got about twice the turns. Stopped on 2026-11-27 (traditional at round 464, $6.91; shared and OSO had spent their $8) and replaced by qr-2, where every setup sees the newest 60 lemmas and searches the rest.

- **Setup:** qr-1 (4p) carried on with `--continue` from round 101: traditional, shared library and OSO (public at once, α 0.2, m 0, m_bit 0, f 0); 4 DeepSeek V4.1 Flash labs, $2 each; labs could not stop; small lemmas and failures shown.
- **Hidden steps reached by $6.80 a run (of 206):** traditional 96, shared library 81, OSO α 0.2 78. Deepest level 10 of 17 in all three; Q1 not proved.
- **Repeated work:** 72 of traditional's 96 steps were reached by two or more of its labs (shared 4, OSO 3). Unique lemmas (same statement or a rewording of steps already reached left out): 1,251, 833, 879.
- **Cost a turn:** traditional $0.0034, shared $0.0068, OSO $0.0065 at the reference price. OpenRouter charged about 1.6 times the reference price.
- **Reading:** under these prompts, reading the whole shared library cost more than the repeated work it saved. That is a fault of the prompt, not of sharing; qr-2 tests the setups with prompts of the same size.

## 4t. QR set: qr-2, first fair-prompt run (stopped 2026-11-27)

**Disclaimer: stopped early, not a result.** Every setup saw the newest 60 lemmas and searched the rest (4r), at $1 a lab on Baidu. Turn costs were now equal ($0.0019–0.0022), but a new flaw showed: shared and OSO labs often re-proved lemmas already in the library that were not among the 60 shown, and Lean refused each as a duplicate, which ended the turn. Duplicates ended 94 of 383 shared turns and 104 of 396 OSO turns, against 18 of 363 for working alone. Stopped at about round 90 ($2.18 at the reference price). Replaced by qr-3: a duplicate tells the lab the name and lets it try again in the same turn (up to 2 times, no repair used), and half the lemmas shown are those related to the lab's last tries.

## 4u. QR set: qr-3, second fair-prompt run (stopped 2026-11-27)

**Disclaimer: stopped early, not a result.** As qr-2 (4t), with two fixes: a lemma already in the library told the lab its name and let it try again in the same turn, and half the 60 lemmas shown were those related to the lab's last tries. Duplicates no longer ended turns (3 of 60 by round 30). But every search and every retry after a duplicate was paid from the lab's own money, and shared and OSO labs did both far more often: about 4 replies a turn against 2.2 for working alone, so their turns cost about a quarter more ($0.0023–0.0025 against $0.0019). Stopped at about round 85 ($0.70–0.81 of $4 a run).

- **Hidden steps by then:** traditional 58, shared library 54, OSO α 0.2 48. 30 of traditional's steps were reached by two or more of its labs (shared 5, OSO 11).
- **What changed after it:** free coordination (`--free-coordination`, on by default). Searches and the reply after a duplicate are paid by us, not the lab, and recorded apart (coordCost). A lab's money buys only its own tries and its fixes after Lean's errors, the same in every setup. The Live page then shows work spent on the money axis and what coordination cost each setup.

## 4v. QR set: qr-4, fair prompts and free searches (one run each, stopped 2026-11-29)

**Disclaimer: stopped by hand, and not a test of OSO.** The only reward on was the bounty for the one target (Q1); the knowledge reward was off. No lab proved Q1, so no lab earned anything and nothing flowed back: to its labs, OSO α 0.2 was the shared library. The runs were stopped on 2026-11-29 at about three quarters of the money, at the same time of day and so at different rounds: traditional 408, shared library 324, OSO 390.

- **Setup:** traditional, shared library and OSO (public at once, α 0.2, m 0, m_bit 0, f 0); 4 DeepSeek V4.1 Flash labs, $1 each, up to 600 rounds, Baidu; every setup saw 60 lemmas and searched the rest; a search reply was paid by us (coordination), every reply that tried a proof by the lab (work).
- **Work spent when stopped:** traditional $2.83, shared $3.07, OSO $3.22. The counts below are at $2.80 of work a run, the same in each.
- **Hidden steps one lemma gives (of 206):**

| work spent a run | traditional (four labs between them) | shared library | OSO α 0.2 |
| --- | --- | --- | --- |
| $1.00 | 55 | 46 | 43 |
| $2.00 | 58 | 51 | 47 |
| $2.80 | 59 | 54 | 52 |

- **What one lab can use:** a shared or OSO lab can cite every step its setup reached (54, 52). A traditional lab can cite only its own: 38, 37, 38 and 46 (mean 40). 46 of traditional's 59 steps were reached by two or more of its labs (shared 23, OSO 14).
- **Steps from several lemmas together** (counted apart, at the stop): traditional 10, shared 9, OSO 15. This count is rough: only lemmas close together in the library are tried together, which misses more in a pooled library.
- **Not a wall at level 10:** the deepest step reached was at level 10 of 17 in all three, but 44, 44 and 43 steps had everything under them proved and were not done. Level is not difficulty; the earlier reading that the setups stall at level 10 was wrong.
- **Turns and cost:** a turn of work cost $0.0017 (traditional), $0.0024 (shared), $0.0021 (OSO). Lemmas accepted by $2.80: 1,127, 655, 732 (traditional's include the same lemma from several labs). Coordination on top of work: $1.50, $2.03, $1.70 (53%, 66%, 53%), because the whole search reply was free, thinking included.
- **Reading:** on the union count traditional was ahead at every point, by 5 to 12 steps; against what one traditional lab holds, sharing was ahead by 6 to 17. One run each, a measure not fixed in advance, and no reward acting: neither is a result.
- **Limits:** the Mac slept about 11 hours on the night of 2026-11-28, the same for all three. The step matcher changed during the run; the counts here are from one re-match of the finished logs with the final code.
- **What changed after it:** only the search line of a search reply is free (`--free-search-tokens 100`); thinking in it is the lab's. The QR set with milestones (`--problems qrm`) posts steps of the proof as targets, so bounties are paid within a run's money. First test: `test-qrm-earnings`.

## 4w. Coding, first run: plumbing test (one run each, 2026-11-30)

[Summary](../results/community/code-tiny-haiku-1/summary.md). **A test of the harness on a second subject, not a comparison.**

- **Setup:** labs write Python functions instead of Lean proofs (`--domain code --problems tiny`): a small expression language, 12 functions, 4 posted as targets and checked by hidden tests; a helper counts when the examples in its own docstring hold. Code runs in a macOS sandbox. Traditional, shared library and OSO α 0.2; 4 Claude Haiku labs, $0.50 each, up to 15 rounds.
- **Result:** every setup solved all 4 targets by round 3, for about $0.01 of work. No lab wrote a helper: each wrote the targets straight out, and the later turns re-solved targets already done (8 duplicate solves a setup).
- **Reading:** the plumbing works (sandbox, hidden tests, money, summary, Live page). The set is far too easy to tell setups apart.
- **Next:** a coding set whose targets are too big for one turn, so labs need helpers and sharing can matter; then 5 runs per setup.

## 4x. QR with milestones, Claude Haiku labs, five runs each (2026-12-01 to 02)

[Summary](../results/community/test-qrm2-haiku-3/summary.md). **Not a test of OSO: the labs ignored its rule.** With the knowledge reward off, the OSO prompt differs from the shared library's by one sentence (the bounty rule). In about 2,500 turns a setup no lab mentioned bounties, earnings or flow-back, so OSO behaved as the shared library.

- **Setup:** quadratic reciprocity with ten milestones posted as targets plus Q1 (`--problems qrm2`, 11 targets); traditional, shared library and OSO (public at once, α 0.2, m 0, m_bit 0, f 0); 4 Claude Haiku labs through Claude Code, $1 of work each (list price), up to 300 rounds; 5 runs per setup, all 15 at once. $60.07 at list price.
- **Targets proved (of 11, mean over 5 runs):** shared library 7.0 (7 in every run), traditional 5.0 (sd 1.9), OSO 4.2 (sd 2.2). OSO minus shared −2.8 (95% range −5.5 to −0.1). The range is too narrow: shared sat at the ceiling (no run in any setup proved M8), so its spread is zero.
- **One milestone decided each run.** Once M3 (Euclid's lemma) was proved, M6 and M4 followed within 1–3 rounds and M7 soon after; runs with M3 reached 6–7, runs without stayed at 2–3. M3 proved: shared 5 of 5 (rounds 29–46), traditional 3 of 5 (32, 179, 202), OSO 2 of 5 (158, 160). With 10 runs, a 5-of-5 vs 2-of-5 split happens by chance about 1 time in 6–12.
- **What made M3 come early:** the helper `dvd_add_right` (if a divides b and b + c, it divides c). Shared libraries had it by round 14–28 in 4 of 5 runs, M3 a few rounds later; OSO got it at round 143 or 178, or never. Some runs fixed on one other target first: OSO run 3 tried M2 106 times and M3 3 times; shared run 1 tried M8 174 times, but after M3.
- **Not a matter of lemma choice:** OSO's early lemmas were no more basic than shared's (mean level 3.35 vs 3.21 on the hidden map, rounds 1–60).
- **Turns lost:** 5,405 turns hit the Claude Code 5-hour usage limit, in one window, all setups alike (341–383 a run). They cost $0.86 in all; every lab still spent its full $1, ending at round 216–278 of 300. Lost time, not work.
- **Reading:** no evidence about flow-back either way; the gap is consistent with chance in which runs reached M3.
- **What changes next:** flow-back must be felt by the labs (knowledge reward on, or each lab shown its earnings each turn), and milestones should add up more gradually so runs do not end at either 3 or 7.

## 4y. Coding with a size limit, lang set: a rule missing from the posted text (one run each, 2026-12-02 to 03)

[Summary](../results/community/code-lang-haiku-1/summary.md). **Not a comparison of the setups: one target could not be passed from what the labs were shown.**

- **Setup:** the lang set (a small programming language, 48 functions of at most 200 code tokens, 6 targets), traditional, shared library and OSO α 0.2; 4 Claude Haiku labs through Claude Code, $1 of work each at list price, up to 300 rounds, all three at once. $12.04 at list price.
- **Result:** every setup solved T1 (tokenize) and T2 (parse_expression) by round 12 and nothing after. Money ran out at round 80 (traditional), 83 (shared) and 69 (OSO).
- **Why:** the reference accepts `else if`, and 13 of T3's 191 hidden tests use it, but only two hidden helpers' descriptions said so; the definitions showed `if (EXPR) { ... } else { ... }` alone. T3 was tried 117, 244 and 152 times. The best try in every setup failed the same 12 hidden tests. T4 to T6 are built on T3, so they were out of reach too.
- **The earlier calibration hid this:** the one-lab run that solved 3 of 6 (test-lang-haiku-cal2) passed T3 at round 70 because that lab guessed the rule from a failing example. So "one lab solves 3 of 6" measured a guess, not difficulty.
- **Helpers accepted:** traditional 134, shared 57, OSO 84; built on another lab's function: 14, 29, 57. With the targets blocked, these counts say how labs spent turns, not which setup works better.
- **Flow-back:** no lab mentioned bounties, flow-back or credit in any setup (one use of "earn", in traditional), as in 4x.
- **Two more rules were missing, found afterwards:** an agent given only the posted text (with `else if` added) passed every hidden test of T1 to T4 but failed 1 of T5's 205 (the limit of 10,000 steps was written only in a hidden helper) and 36 of T6's 159 (so were the optimiser's rules). So T5 and T6 were not passable either.
- **What changed:** the lang text now states all three rules; a second agent, again given only the posted text, passes all 1,070 hidden tests of the six targets. Every coding set is now checked this way before it is run (the db set passed all 2,944 before any run).
- **On the corrected text the set is too easy** (test-lang-haiku-cal3, one Haiku lab, $1): all 6 targets in 48 turns for $0.53 of work, with 30 helpers; 11 of its 12 failed turns were functions over the size limit. One lab needs nobody, so lang cannot separate the setups. The db set can: one Haiku lab with $1 solved 2 of its 16 targets (test-db-haiku-cal).
- **Reading:** nothing about the setups. The next coding comparison should be on db, with more than $1 a lab.

## 4z. Coding, db set: first look (one run each, 2026-12-03)

[Summary](../results/community/code-db-haiku-1/summary.md). **A first look, not a comparison: one run each, and the measure fixed in advance hit its ceiling.**

- **Setup:** the db set (a small SQL database, 98 functions of at most 200 code tokens, 16 targets), traditional, shared library and OSO α 0.2; 4 Claude Haiku labs through Claude Code, $3 of work each at list price, up to 300 rounds, all three at once. A run ends when every target is solved.
- **Measure fixed before the run: targets solved, of 16.** Every setup solved all 16, so it says nothing.
- **Work to solve all 16 (looked at afterwards):** traditional $2.58 in 56 rounds (224 turns), shared library $1.86 in 40 rounds (160 turns), OSO α 0.2 $1.84 in 41 rounds (164 turns). Sharing at once finished for about 28% less work than traditional; OSO and the shared library were the same.
- **Where traditional's extra work went:** helpers. Its labs had 180 helpers accepted against 104 and 110, because each lab wrote its own until a target was solved. Built on another lab's function: 58, 82, 80.
- **Targets solved again after they were done:** 8, 21 and 29. With everything public, labs still re-solved finished targets; that is wasted work in the sharing setups too.
- **The one-lab calibration misled:** one lab with $1 solved 2 of 16 (test-db-haiku-cal), yet four labs finished everything for $0.46 to $0.65 a lab. That lab lost 30 of 53 turns to the size limit; here 9 to 18 of 160 to 224 turns failed. One lab, one run: it was a poor guide.
- **Flow-back:** no lab mentioned bounties, flow-back, credit or earning in any setup. OSO ran as the shared library, as in 4x and 4y.
- **Reading:** a lead that sharing at once saves work on a coding project, and nothing about flow-back. One run each.
- **Next:** code-db-haiku-2, five runs per setup, with the work spent when the 16th target is solved as the measure fixed in advance.

## 4aa. QR with 13 milestones, money follows earnings (five runs each, 2026-12-02 to 03)

[Summary](../results/community/qrm3-follow-1/summary.md). **Not a clean test of flow-back: the funding rule starved the labs.** A round's money was less than one reply for a lab with no recent earnings, so most turns were one try with no second try.

- **Setup:** quadratic reciprocity with 13 milestones posted as targets plus Q1 (`--problems qrm3`, 14 targets). Two setups, both with money following earnings: shared library (public at once, α 1, m 0, m_bit 0, f 0.5) and OSO (public at once, α 0.2, m 0, m_bit 0, f 0.5). Knowledge reward off, stuck note on. 4 Claude Haiku labs through Claude Code, $4 of work a run at list price, 300 rounds; 5 runs per setup, 10 in all, two repeats at a time. $39.51 at list price. No usage-limit errors; every run reached round 300.
- **Measure fixed in advance, targets proved of 14:** shared library 3.8 (runs: 3, 4, 6, 3, 3; 95% range 2.2 to 5.4), OSO 3.0 (3 in every run). OSO minus shared −0.8 (95% range −2.4 to +0.8). The range is too narrow: OSO's score never moved, so its spread is zero.
- **No split on one milestone, but a floor.** All 10 runs proved the same three targets by round 26, for $0.10 to $0.32 of work: M1 (`dvd_add_right`), M2 (`modEq_zero_iff_dvd`) and M7 (`modEq_mul`). Eight runs proved nothing after that. Shared run 2 added M3 (`add_one_pow`, round 123); shared run 3 added M3, M4 (`prime_dvd_of_lt`) and M5 (Euclid's lemma, round 182). The aim that the median run proves about half the targets was missed: the median was 3 of 14.
- **Why so little: the money came in too thin.** The funder released $4 over 300 rounds, $0.013 a round for all labs: half split equally ($0.0017 a lab), half by recent earnings. A reply cost about $0.002. A lab with no recent earnings could pay for one try a turn; when Lean refused the proof, its money was gone and it got no second try (normally up to two). Turns that ended this way: 54% under the shared library, 60% under OSO.
- **Where the money went differs by setup, and that is the likely cause of the gap.** Under the shared library the prover keeps a bounty, so the lab that proved the first targets got $2.44 to $2.47 of the $4 and the other three $0.51 to $0.54 each. The rich lab lost 4% of its turns to an empty purse, the others 76%, and the rich lab proved every later target (M3 twice, M4, M5). Under OSO 80% of a bounty flows back to the lemmas used, so earnings reached 3 or 4 labs in every run and money was spread: $1.23 to $1.84 for the best-paid lab, $0.51 to $1.26 for the others. Even the best-paid lab lost 34% of its turns, the others 69%. No OSO lab had enough to work a hard target through.
- **Secondary measures.** Euclid's lemma: proved in 1 of 5 shared runs (at $2.37 of work), in none under OSO. Lemmas a later proof cites: shared 79.0 a run, OSO 56.6; OSO minus shared −22.4 (95% range −42.6 to −2.2).
- **Looked at afterwards:** OSO's labs had more lemmas accepted as trivial (176 a run against 88) and proved fewer lemmas twice (52 against 94).
- **Did labs notice the money?** Yes, mostly to say they had none ("I have no budget left ($0.000)"). In 6 to 49 turns a run a lab took no action for that reason. Bounties were named in 14 of about 18,400 replies; flow-back or credit in none.
- **Against 4x:** there each lab had a fixed $1 from the start, and the shared library proved Euclid's lemma in 5 of 5 runs. Here 1 run of 10 did, though two steps toward it were posted as targets. The sets differ and 4x had no stuck note, so this is a lead: releasing money this thinly cost more than anything the setups differ in.
- **The check before the run missed it.** test-qrm3-follow-check passed every rule set for it (a bounty by round 5, flow-back reaching all four OSO labs, different spreads of money), but 30 to 36% of its turns already ended with no second try. That was not one of the rules.
- **Reading:** nothing about flow-back as such. A lead about funding: when money follows earnings and is released a little each round, one lab holding most of it got further than four labs sharing it, because only that lab could afford to retry.
- **What changes next:** a round's equal share must pay for a whole turn with its retries (fewer, larger rounds, or let a turn that has started finish), with the share of turns cut short as a rule in the check run. Then repeat, 5 runs per setup.
- **The fix, and its checks (2026-12-03):** a lab funded round by round now finishes a turn it has started, with its searches and retries. It pays for every reply and waits until the money released to it covers what it owes; total money is unchanged. Checks, one run per setup of traditional, shared library, OSO α 0.8 and OSO α 0.2 (all f 0.5), 4 labs, $0.18 a lab, 60 rounds: [Claude Haiku labs](../results/community/test-qrm3-finish-turn-haiku/summary.md): no turn cut short, all 283 refused first tries got another try (189 then accepted), each setup took 135 to 176 of 240 possible turns because labs that owed waited, the best-paid lab got $0.28 to $0.43 of $0.72, no lab ended more than $0.011 over, audits balance; targets proved 4, 3, 4, 3 of 14 (not a comparison). [GPT-6 Luna labs through Codex](../results/community/test-qrm3-finish-turn-codex/summary.md): no cutoffs in 960 turns, but no target proved, so nothing was earned and money was rarely tight: a weak test.
- **Calibration of a stronger model (2026-12-03):** [one GPT-6.2 Sol lab](../results/community/test-qrm3-sol-cal/summary.md), through the Codex login, alone with $2 of listed work: all 13 milestones in its first 13 turns for $1.46, only Q1 left. Too strong for this set: the milestones cannot separate setups for such labs. Haiku labs prove 3 or 4 of the 14.
- **The same model on the whole theorem (2026-12-03):** [one GPT-6.2 Sol lab on full quadratic reciprocity](../results/community/test-qr-sol-cal/summary.md), only the final theorem posted, $5 of listed work: 14 lemmas in its first 14 turns for $1.44 (up to Euler's criterion and the count in Gauss's lemma), then 23 failed turns, $3.57, on one step, the lattice-point count. It never tried the theorem. So full quadratic reciprocity is beyond one such lab at this money and can serve as the test bed for labs of this strength. One run.

## 4ab. Coding, db set, five runs each: cut short by the usage limit (2026-12-03)

[Summary](../results/community/code-db-haiku-2/summary.md). **The planned measure was not obtained.**

- **Setup:** as 4z, five runs per setup, all 15 at once. Measure fixed before the runs: the work a setup has spent when its 16th target is solved.
- **What happened:** 53 minutes in, every run hit the Claude subscription's 5-hour usage limit. Each later turn was an error that cost nothing but used up a round, so the runs ended at round 300 with none finished. Real turns per run: 86 to 156. Work per run: $1.18 to $1.95 of $12. The first look (4z) had used part of the same 5-hour window.
- **Looked at afterwards, at the same $1.20 of work a run:** targets solved of 16: traditional 7.8 (7, 7, 8, 8, 9), shared library 7.4 (10, 6, 9, 3, 9), OSO α 0.2 8.0 (9, 8, 9, 6, 8). Shared minus traditional −0.4 (95% range −4.1 to +3.3); OSO minus shared +0.6 (−3.0 to +4.2). One traditional run had spent only $1.18 and is counted where it stopped.
- **Reading:** no difference shown in the first third or so of the project. The first look's lead (sharing finishes for about 28% less work) is about the whole project and is neither confirmed nor contradicted. Shared runs varied most (3 to 10).
- **Flow-back:** no lab mentioned bounties, flow-back, credit or earning.
- **Harness change:** a usage-limit error now ends a run cleanly (as running out of credit does) instead of using up its rounds, and the run can be carried on with `--continue`.
- **Next:** carry these 15 runs on to the planned measure, a few at a time so they stay under the limit. About a third of a 5-hour window of the subscription is needed, so it waits for the user's word.

## 4ac. QR with 13 milestones, money follows earnings, repeat with whole turns (five runs each, 2026-12-03 to 04)

[Summary](../results/community/qrm3-follow-2/summary.md). **The shared library proved more targets than OSO α 0.2, on the measure fixed in advance.** This is the repeat of 4aa with its fault fixed.

- **Setup:** as 4aa: `--problems qrm3`, 14 targets; shared library (public at once, α 1, m 0, m_bit 0, f 0.5) and OSO (public at once, α 0.2, m 0, m_bit 0, f 0.5); knowledge reward off, stuck note on; 4 Claude Haiku labs, $4 of work a run at list price, 300 rounds; 5 runs per setup, 10 in all, two repeats at a time. $40.11 at list price. The one change: a lab finishes a turn it has started, retries included, and waits until it has paid for it.
- **The run was clean.** No turn was cut short by round funding (54 to 60% were in 4aa); every run ended $0.01 over its $4, the last turns the labs were let finish; all 3,545 refused first tries got another try; no provider or usage-limit errors; every run reached round 298 to 300; all ten payout audits balance. Labs that owed waited: they took 2,687 turns under the shared library and 3,020 under OSO, of 6,000 possible.
- **Measure fixed in advance, targets proved of 14:** shared library 6.4 (runs: 6, 9, 4, 7, 6; 95% range 4.1 to 8.7), OSO 3.8 (3, 4, 5, 3, 4; 2.8 to 4.8). OSO minus shared −2.6 (95% range −5.1 to −0.1). No setup had the same score in every run.
- **The gap goes with one milestone.** Euclid's lemma (M5): proved in 4 of 5 shared runs (rounds 63, 99, 102, 107) and 1 of 5 OSO runs (round 249). A run with it reached 5 to 9 targets, a run without it 3 or 4; the lemma itself accounts for 0.6 of the 2.6 targets, and these runs do not show that reaching it caused the rest. With 10 runs, a 4-of-5 against 1-of-5 split happens by chance about 1 time in 5, so the size of the gap rests on few events even though the range excludes zero.
- **Where the money went.** Under the shared library the best-paid lab got $1.49 to $2.46 of the $4, and in 3 of the 4 runs that proved Euclid's lemma it was that lab that proved it (in the fourth, a lab with $1.45, a close second). Under OSO earnings reached all four labs and the best-paid lab got $1.15 to $1.67. This is the lead from 4aa, now without the fault: money following earnings gathers in one lab when the prover keeps the bounty, and that lab gets further than four labs with the money spread.
- **Secondary:** lemmas proved 236 a run (shared) and 252 (OSO); lemmas proved twice 91 and 172; built on another lab 124 and 117 (summary table).
- **Did labs act on the rule?** Not visibly: bounties were named in 9 of about 17,500 replies, flow-back or credit in none. The money acted on them all the same, through how many turns each lab could pay for.
- **Reading:** evidence against flow-back when it is combined with money following earnings (f 0.5), on these targets with Haiku labs. It is not a test of flow-back with fixed budgets, and with the knowledge reward off a lemma earns only through a target's bounty. The simulation's case for OSO with f > 0 assumes earnings mark the labs worth funding; here the lab that proves the first easy targets is funded, under either rule, and concentration helped.
- **Next:** separate the two effects: the same pair with fixed budgets (f 0) and the stuck note, and the shared library with f 0 against f 0.5, to see whether concentration alone explains the gap.

## 4ad. QR with stronger labs: four GPT-6.2 Sol labs prove the theorem under the shared library, not under OSO (one run each, 2026-12-04)

[Summary](../results/community/qrm3-sol-1b/summary.md) (the run from round 10; rounds 1 to 9 are [qrm3-sol-1](../results/community/qrm3-sol-1/summary.md)). The OSO run's last rounds are [qrm3-sol-1d](../results/community/qrm3-sol-1d/summary.md). **A first look, not a comparison: one run each.**

- **Why this run:** one GPT-6.2 Sol lab proves the 13 milestones alone for $1.46 (test-qrm3-sol-cal) but not the theorem for $5: it stuck for 23 turns on the lattice-point count (test-qr-sol-cal). So the theorem is the part one lab cannot do.
- **Setup:** `--problems qrm3` (13 milestones and the theorem Q1, 14 targets); shared library (public at once, α 1, m 0, m_bit 0, f 0) and OSO (public at once, α 0.2, m 0, m_bit 0, f 0); 4 GPT-6.2 Sol labs through the Codex login, $5 of work each at list price, up to 100 rounds; one run per setup, both at once.
- **Interruptions:** the Codex login's usage limit stopped both runs at round 9, 25 minutes in, and the OSO run again at round 17. Each time the run was carried on with `--continue` after the reset. The first stop was recorded as "out of credit": the limit's message mentions credits (fixed, PR #94).
- **Shared library: the theorem was proved.** All 13 milestones by round 7 ($2.68 of work), the theorem in round 13; $6.03 of the $20 spent when the run ended. After the milestones each lab proved a different lemma a round for three rounds (12 lemmas, the lattice-point count among them), and three of the four labs then proved the theorem in the same round.
- **OSO α 0.2: 13 of 14, the theorem not proved.** Milestones by round 8 ($3.23). It then also split the work, and from round 14 on nothing more was accepted: all 50 turns failed, on the theorem (11 tries) and on one step toward it, a permutation of folded residues, tried under many names by all four labs. It spent its whole $20 in 28 rounds. The usage limit stopped it at rounds 9, 17 and 23; each time it was carried on.
- **Looked at afterwards, repeated work:** labs often proved the same milestone in the same round: 17 of 32 target turns under the shared library and 19 of 37 under OSO re-proved a target another lab had just proved. With everything public at once, labs still cannot see what the others are doing within a round.
- **Reading:** four labs of this strength sharing results did what one could not for about the same money. The OSO run did not, for more than three times the money. One run a side: the two runs took different routes after the milestones, and the OSO run's route ran into a step nobody could close, as the single lab's did. That may be chance. It is a lead worth repeats, not evidence about flow-back.
- **Caveat on every Codex-lab run up to here** (this one, test-qrm3-sol-cal, test-qr-sol-cal, test-qrm3-finish-turn-codex): each lab call was also sent the user's own standing instructions file from the Codex home folder, and more of the CLI's tools were reachable than intended. It was the same in every setup, so it does not favour one, but the labs' prompts were not only ours. Fixed on 2026-12-04 (PR #97, #98).
- **Next:** repeats, with the cleaned-up Codex labs. The Codex login allows about 25 minutes of eight such labs per window, so five runs per setup need either a larger allowance or several days of windows.

## 4ae. QR with 13 milestones, fixed budgets (five runs each, 2026-12-04)

[Summary](../results/community/qrm3-fixed-1b/summary.md) (all ten runs; [qrm3-fixed-1](../results/community/qrm3-fixed-1/summary.md) is the run as the usage limit left it). **Sharing beat working alone; flow-back added nothing on top; all near a ceiling. Fixed budgets did far better than money following earnings.**

- **Why this run:** in 4ac the shared library beat OSO α 0.2 when half the money followed earnings, and the lead was that money gathering in one lab helped. Here every lab has a fixed $1 from the start, so money cannot gather.
- **Setup:** as 4ac but f 0: `--problems qrm3`, 14 targets; shared library (public at once, α 1, m 0, m_bit 0, f 0) and OSO (public at once, α 0.2, m 0, m_bit 0, f 0); knowledge reward off, stuck note on; 4 Claude Haiku labs, $1 of work each at list price, 300 rounds; 5 runs per setup, 10 in all, two repeats at a time. $40.05 at list price.
- **Interruption:** the Claude Code 5-hour limit stopped repeats 3 and 4 at rounds 95 to 113 and repeat 5 before it began. The run stopped cleanly (the change in 4ab) and was carried on with `--continue` after the reset; 1 to 4 turns a run were lost. Every run then spent its $4; all ten payout audits balance.
- **Traditional added (2026-12-05):** the first ten runs had no traditional baseline. Five traditional runs (public when a target is proved, α 1, m 0, m_bit 0, f 0) were run a day later with the same settings, $20.03 more; no usage limit hit them. So the three setups were not run side by side.
- **Measure fixed in advance, targets proved of 14:** traditional 11.4 (runs: 11, 12, 11, 12, 11), shared library 12.8 (13, 13, 12, 13, 13), OSO 12.2 (12, 13, 12, 12, 12). Shared minus traditional +1.4 (95% range +0.5 to +2.3); OSO minus traditional +0.8 (−0.1 to +1.7); OSO minus shared −0.6 (−1.4 to +0.2).
- **Sharing against working alone:** traditional labs each built their own groundwork, 387 lemmas a run against 241 (shared) and 277 (OSO), with 101 lemmas proved twice against 61 and 41. They reached 12 targets in 2 of 5 runs (at $2.58 and $3.00 of work); every sharing run did, for $1.15 to $2.25. One milestone (M11) was missed in 3 of 5 traditional runs and in no sharing run; Wilson's theorem was proved in no traditional run.
- **A ceiling, and one milestone.** Every sharing run proved the same first 12 milestones, and no run of any setup proved the theorem (Q1). Between the two sharing setups the whole difference is Wilson's theorem (M13): 4 of 5 shared runs (at $2.00 to $2.37 of work) and 1 of 5 OSO runs ($2.96). A 4-of-5 against 1-of-5 split happens by chance about 1 time in 5. With every run at 12 or 13 the measure cannot separate the setups here.
- **Fixed budgets against money following earnings (the second question, across runs):** the shared library proved 12.8 targets with fixed budgets and 6.4 with f 0.5 (4ac): +6.4 (95% range +4.1 to +8.7). OSO: 12.2 against 3.8. Same labs, targets, money and harness; only how the money is handed out differs. Releasing money round by round, half of it by earnings, cost about half the targets under either rule.
- **The lead from 4ac does not hold.** There, money gathered in one lab under the shared library and that lab got furthest, which suggested concentration helps. With equal fixed budgets both setups did much better than either did with money following earnings. The handicap in 4ac was the funding rule itself: a lab's money arrived a little each round, and labs took about half the turns they had rounds for.
- **Looked at afterwards, work to reach 12 targets:** shared library $1.35 (runs: 1.26, 1.51, 1.52, 1.15, 1.33), OSO $1.89 (2.25, 1.71, 2.08, 1.60, 1.80); OSO minus shared +$0.53 (95% range +$0.14 to +$0.92). Not fixed in advance; a lead that the shared library was quicker to the same milestones.
- **Secondary:** lemmas proved 241 a run (shared) and 277 (OSO); built on another lab 151 and 165; lemmas proved twice 61 and 41; targets proved twice 18 and 20 (summary table).
- **Reading:** with fixed budgets, sharing at once gets further than working alone (shared +1.4 targets, and the same milestones for about half the work). Flow-back adds nothing on top of sharing in targets proved; a lead that the shared library gets to the same place for less work than OSO. Money following earnings, as built here, hurts.
- **Next:** a measure that is not at its ceiling for Haiku labs with fixed budgets: work to reach 12 targets, fixed in advance, or harder targets between Wilson's theorem and the full theorem. And before any more runs with f above 0, look at why round-by-round release costs so much (waiting, or thin money early on).

## 5. Is the test setup sound? (harness checks)

| Check | Result |
| --- | --- |
| [Proof checker stress test](../results/bench/stress/summary.md) | 32 of 32 cases right; one cheat found and closed (faking Lean's report on which axioms a proof uses) |
| Fault tests | server errors, stuck models, no credit, missing costs, the budget limit and replies cut off partway are all handled (9 tests) |
| [Public benchmark](../results/bench/or-gptoss120b-50x4/summary.md) (FormalMATH-Lite, 50 problems, GPT-OSS-120B) | 12 of 50 with one try, 17 with any of 4, for $0.10; **no proof lost by our harness**; 2 benchmark statements look broken |
| Books balance (`node scripts/audit-runs.ts`, 2026-11-24) | 327 of 336 saved runs: each lab's spending equals its actions' costs. The 9 others are races of Oct 20–21, from before failed turns were logged (Nov 7): money spent on turns that hit "out of credit" has no action. Labs spent 0.9% beyond their budgets in all (the call that crosses a budget is allowed to finish). From Nov 24 every payout is in a ledger and each run audits itself. |

Faults found and fixed on the way: wrong error labels, proofs without a code block, planner lines dropped, dotted lemma names, replies cut off partway, and runs spoiled by the laptop sleeping. Budgets count the actual charge since 2026-10-21.

### Replies that gave no answer

Each model reply may use up to 32,000 tokens, including its thinking. In the four main experiments 5,646 of 24,902 replies (23%) used all of them and gave no text at all. Each cost about $0.0066, so about $37 of the $94.63 spent. All setups are affected: 27% of replies in the shared library, 25% traditional, 22–23% OSO, 16–18% Labs choose. Costs on this page include this waste.

A further 22% of replies (5,385) had text that never reached Lean, mostly because of its format. From 2026-11-08 these are read more tolerantly, and the prompt shows an example; the same checks still apply. Read again by the new code, 3,517 of those saved replies would now reach Lean; whether they would pass is not known. Runs after that date are not directly comparable with earlier ones on cost.

**Does effort change it? (pilot, 2026-11-08; 24 attempts at each effort, H4, H5, H6, alone and with lemmas.)** No clear change between high and medium. The community runs above were all at medium, so the empty replies happen there too. Replies stopped by the length limit: 50 of 69 at medium effort, 54 of 69 at high. Cost: $0.60 and $0.62. With lemmas: 12 of 12 proved at medium, 11 of 12 at high. Alone, every reply at both efforts hit the limit (48 of 48) and nothing was proved: the model keeps thinking when it is stuck. Too small to show a difference in quality.

**Would a lower limit fix it?** From saved single-reply turns (1,203, all at medium effort, the setting of every community run so far), not a new test: replies that gave an answer used a median of 14,875 tokens, and a limit of 16,000 would have cut 41% of those Lean accepted. So a lower limit would cost proofs.

**Is retrying after an empty reply worth it?** When the first reply was empty, 29% of turns still ended in an accepted proof (717 of 2,483). When the first empty reply came second, 4% did (57 of 1,269); third, none (0 of 387).

**Can a setting stop it? (test, 2026-11-24; 24 attempts each, H4, H5, H6, alone and with lemmas, DeepSeek V4.1 Flash.)** No: three settings, the same waste. Replies cut off with no answer: medium effort 50 of 70 (71%, range 60–81%); medium effort with thinking capped at 20,000 tokens 51 of 72 (71%, 59–80%); low effort 49 of 65 (75%, 64–84%). Proved: 11, 9 and 12 of 24. Cost: $0.70, $0.72, $0.65. The cut-offs are the attempts without lemmas: in all three, every one of those used up its turns and proved nothing, while with lemmas the model mostly answered. The cap was sent, but replies still ran to the 32,000-token limit, so it seems not to be honoured on long replies; not checked further. Results: [medium](../results/pilot/waste-medium/summary.md), [capped](../results/pilot/waste-think20k/summary.md), [low](../results/pilot/waste-low/summary.md).

## 6. What is still open

1. **Does flow-back make labs choose to share?** Labs choose found no answer: labs published nearly everything at every α, to collect the new-result reward. Next: the same setups with that reward off, α 1 against α 0.2, so keeping costs nothing at α 1.
2. **Does flow-back open hard targets?** B5 keeps coming up at low α (Spend all, Labs choose), but the fair-prompt check gave a much smaller gap. Next: B5 as the measure fixed in advance.
3. **Does flow-back keep labs working?** May quit: no clear change at α 0.2, about 2 rounds longer at α 0.8 (+0.6 to +3.6); labs stopped after 5 to 8 rounds in every setup. 10 runs each.
4. **More groundwork, same targets:** flow-back raised lemmas in Spend all, the fair-prompt check and May quit, but not in Labs choose (where publishing paid at every α), and not targets proved. Lemmas a later proof cites are the better measure. Whether the extra groundwork pays off on harder problems is open (roadmap M4b, M5).
5. **One model, one small problem set (42 theorems).** Results may not carry over to other models or harder mathematics.
