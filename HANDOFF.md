# Handoff notes

## 2026-12-03 02:30 · Shared-run robot proven under load; db coding set; lang set had three missing rules (code-lang-haiku-1 not a comparison)
Session: 5395b3b5-9fb6-444c-a460-9b596e26a18e · worktree ../experiment-stress · last commit: merge of #67

**Done**
- Shared-run robot: stress test `test/shared-apply.test.ts` (real `scripts/shared-apply.sh`, stand-in `gh` in `test/fake-gh.mjs`, 9 cases). Faults fixed (#55, #58): verdicts lost when the robot's pull request merged mid-run or a GitHub call failed; a lab told "Accepted" when another lab's same lemma got in first; a file that could not be fetched recorded as a failed proof. Each verdict is now pushed before its pull request is closed; `shared.ts apply` records a pull request once (`--out`).
- Proven on GitHub: #56 → robot pull request #57 stuck (a manually started CI run does not count for required checks; the pull-request run waits for approval). The robot now approves that run itself; #59 → #60 merged hands-free. Library has L34, L35.
- Live stream: lock names its owner and is taken over when the owner is gone; live checkout and lock are the main folder's, so other worktrees can stream (tried by hand only).
- db coding set (#62): small SQL database, 98 functions, 16 targets, 200-token limit. Checked: SQLite agrees on 1,991 random queries; round trips; stand-in labs 16 of 16; an agent given only the posted text passes all 2,944 hidden tests.
- lang set (#63): `else if`, the 10,000-step limit and the optimiser's rules were only in hidden helpers' docstrings. code-lang-haiku-1 stopped at 2 of 6 in every setup for that reason: written up as 4y, not a comparison. Text corrected; blind agent passes 1,070 of 1,070.
- `scripts/code-blind-check.ts` (#64): `spec <set> <folder>` then `score <set> <solution.py>`. Run it on every new coding set.
- Coding rules now name the built-ins the sandbox refuses (#65).
- Calibrations, one Haiku lab, $1: db 2 of 16 (#66); corrected lang 6 of 6 for $0.53 (#67): lang is too easy, db is the set to compare on.
- Findings page and results header caught up (#61). Memory: keep-working-overnight-review-at-milestones.

**Decisions**
- "Stress tested to coordinate" was read as: the setup that lets several labs and sessions work at once must hold under load (my reading).
- No coding comparison was started: lang is too easy, db needs more than $1 a lab, labs still ignore the bounty rule (0 mentions in code-lang-haiku-1), and the subscription was in use by qrm3-follow-1.

**Open threads**
1. db comparison: choose the budget per lab (one lab got 2 of 16 for $1; 30 of 31 failed turns were over the size limit) or loosen `maxSize`; then 5 runs per setup, measure fixed in advance. Needs the user's word on budget and on running before #43 is settled.
2. #43 for coding: no lab mentioned bounties in any coding run.
3. Site rebuild (`npm run site`) not done for 4y, the two calibrations and the README changes.
4. Lock takeover and streaming from another worktree have no automated test.
5. Worktrees to remove when their runs are no longer needed: ../experiment-stress (holds lean/runs of test-db-haiku-cal and test-lang-haiku-cal3), ../experiment-docs.

**Watch out**
- Main folder: untracked `results/community/code-lang-haiku-1/` and a modified `results/README.md` from the run. Master now tracks that folder (card and summary corrected), so `git pull` there refuses until the untracked copy is moved aside; then `git checkout results/README.md`.
- The other session's handoff entry (2026-12-02 22:08) is a local commit in the main folder; this entry was added by pull request, so expect a small conflict at the top of this file.
- Coding runs before 2026-12-03 used the old lang text and the shorter rules sentence.
- Never `rm` (denied): move files to the scratchpad.

## 2026-12-02 21:42 · Repo set up for collaboration (master by PR only); coding lang set with size limit; first coding comparison running
Session: 6c772604-22a1-436b-8272-515faa10dfb2 · branch master · last commit 86769bc5

**Done**
- Collaboration (#39): CONTRIBUTING.md (three lanes: shared-run proofs, experiments, code), PR template, CI job `private-files` (fails on .env, lean/runs, QR reference proofs/maps), site/data marked generated, README results + Take part. Ruleset on master (id 28590198): PR + CI (`test`, `private-files`) required, no force push/deletion; auto-merge and delete-branch-on-merge on. Starter issues #41, #42, #43.
- Shared-run robot under protection: scripts/shared-apply.sh puts verdicts on branch `shared-run/state`, opens one PR, auto-merges, starts CI by hand (workflow_dispatch). Checkout is full depth.
- Stuck note + B3 follow setups + calibration results merged (#40); site rebuild (#44).
- Coding: lang set (#45), a small language, 6 targets; too easy without a limit (#46: one Haiku lab 6/6 in 8 rounds). Size limit per function (#47): set.json `maxSize` (lang: 200 code tokens), `--max-size N`; lang split into 48 functions; a function handed on as an argument counts as used; only targets need hidden tests; race-proof community test. Calibration under limit (#49): one Haiku lab 3/6 in 80 rounds, 28 helpers.
- Live page for coding: targets' hidden tests passed instead of unique lemmas (#54 + site f68268e).
- Memory: experiment-repo-changes-by-pull-request.

**Decisions**
- Master by PR only, with auto-merge so the user approves nothing by hand (user: "yes go ahead").
- GitHub will not let the Actions token bypass a ruleset, so the robot goes through a PR too.
- Coding: a size limit (user chose it over harder problems / bigger project) so labs need helpers.

**Open threads**
1. `code-lang-haiku-1` running (--parallel, traditional/shared/oso-0.2, 4 code:haiku labs, $1 each, 300 rounds) from the main folder, live-push streaming. Write it up when it ends (targets, tests passed, helpers, built on others, any bounty mentions for #43).
2. First real shared-run submission under protection: check the "Shared run: verdicts" PR opens and auto-merges.
3. #43: make flow-back felt by labs (labs ignored the bounty rule in haiku-3).
4. Leftovers: worktrees ../experiment-code and ../experiment-domain; review/harness-matcher branch; aborted test-qrm2-ladder-r1-* folders; notes/roadmap.md commit not pushed (notes repo: ask first).

**Watch out**
- This HANDOFF commit is on local master only: master is protected, so it reaches origin only by a PR; `git pull --ff-only` in this folder fails until then (use `git pull --rebase`).
- Two sessions use this repo: work in your own worktree on a branch, never switch branches in a shared folder.
- GitHub Actions had an outage on 2026-12-02: if a PR shows no checks, `gh workflow run CI --ref <branch>`.
- lean/runs/code-lang-haiku-1.sequential-stopped.log is the first (sequential) start, stopped after 25 rounds and redone in parallel.

## 2026-11-29 14:31 · qr-4 run, reviewed and stopped; money and matcher fixes; QR set with milestones
Session: 90870b0a-f511-4b27-b6c7-53a9ac091381 · branch master · last commit 0297f159

**Done**
- Review of the fair-QR harness, then fixes: only searches free, work and coordination priced apart (`costOf`, `coordOf`, `coordUsage`), error turns keep their coordination cost, credit check counts searches (26a3a8d4). Credit margin 1.2x for Baidu-only runs (bfc25de0). Test `test-qr-fair-money` (232024c8).
- qr-4 (traditional, shared, oso-0.2; 4 labs, $1 each, Baidu): started 2026-11-28, stopped by hand 2026-11-29 13:30 at rounds 408 / 324 / 390, about three quarters of the money. `stopped.json` in each run folder says why.
- Step matcher (scripts/match-steps.ts): combined-step pass no longer loses steps as libraries grow (loop-making lemmas left out, windows of 80; f2c8cdb1); per-lab pools where results are private, passes try only what is new (b62b7df7); no credit for a step that holds with no lab lemma (351968b1); crash from that commit fixed (0297f159). qr-4 re-matched once from the final code: single-lemma steps 59 / 54 / 52, combined 10 / 9 / 15.
- Search rule: `--free-search-tokens 100` (default): the harness pays a search reply's input and first 100 output tokens; thinking beyond that is the lab's (0f4c69e1). `all` keeps the old rule. Tests 37/37.
- Live snapshot: by-round total money, turns, turns lost to duplicates, where turns went (7eef824b); combined steps apart, steps each lab holds where results are private, `lemmaPay` (351968b1).
- New problem set `--problems qrm`: the QR set with eight steps posted as targets M1 to M8 (lean/milestones.py writes lean/reference-dag-qrm.md, git-ignored). Stand-in labs prove all nine targets (415667dd).
- Site data rebuilt (`npm run site`, f7ff4b36): it is a manual step; Recent results on the home page goes stale without it.

**Decisions**
- qr-4 cannot test OSO: knowledge reward off and no target proved, so no lab earned anything; oso-0.2 was the shared setup to the labs. Its gaps (a few steps, one run each) are not a result.
- Main step count is steps one lemma gives; combined steps are reported apart. For traditional, also report what one lab holds (best 46, mean about 40, union 59).
- The "all setups hit a wall at depth 10" reading was wrong: about 44 steps per setup were open (everything under them proved) and not done; depth is not difficulty.
- Before more money: targets that get proved within budget (qrm), the measure fixed in advance (targets proved, then single-lemma steps where the curve still rises), repeats over length (5 short runs per setup).

**Open threads**
1. `test-qrm-earnings` finished 2026-11-29 (about $0.62; results committed): every setup proved the same 7 of 9 targets (M1-M5, M7, M8) by round 7-10 and nothing after; M6 was tried once and Q1 never. Earnings 3512 points per setup: traditional [2088, 1168, 256, 0], shared [16, 256, 3112, 128], oso-0.2 [435, 832, 1849, 396] (flow-back reaches all four labs). Searches cost the harness under $0.005 a setup under the new rule. So money flows, but these milestones are too easy to separate setups: pick harder ones (further on, like M6) before the real run.
2. Write up qr-4: section 4v and a TL;DR line in docs/ai-agent-results.md, docs/findings.md, names for `qr-4` in src/lean/names.ts (title, question, answer), then `npm run site` and push.
3. Ask the user before the real comparison on qrm: 5 short runs per setup (about $0.25 a lab is about $15; credit is $7.13). Fix the measure in writing first. Milestones may need to be harder or more.
4. `options.json` records alpha 0.8 for traditional and shared (ignored by the code, misleading). The fix is in src/lean/societies.ts, which has the user's uncommitted changes.
5. Offered, not asked for: make the site rebuild part of the write-up step.

**Watch out**
- `src/lean/societies.ts` uncommitted (B3 setups, kept on purpose).
- qr-4 ran under the old search rule (whole search reply free: 53-66% on top of work). `--continue qr-4` needs `--free-search-tokens all`.
- During qr-4 the matcher changed several times and `matches.json` for OSO and traditional was edited by hand once (combined steps copied in from test copies); the final re-match from clean code replaced all of that.
- The Mac slept about 11 hours overnight on battery (00:40 to noon, 2026-11-29); it hit all three setups alike.
- The matcher crash (351968b1 to 0297f159, about an hour) hit only passes that reached the combined-step check.
- This session was started in the home folder, so `/code-review ultra` saw no repo: start the next session in this folder.

## 2026-11-27 23:08 · Fair QR harness: search, duplicate retries, free coordination; three QR runs stopped
Session: cb6b4a2c-2b0b-4d9d-b868-103b51b9603e · branch master · last commit 5af2de08

**Done**
- Live streams: step matcher in the background, outside the lock (56c3a48a); `--continue` carries matches.json (e5c8e9c3); a run with `stopped.json` counts as finished (58a25695).
- Money page by day; continued runs count only their own turns (a767c563). Lemma chart counts unique lemmas: same statement or rewording of reached steps left out (ca3b5af5, 7453e8d7).
- Fair-prompt harness, all on by default: `--library-search 60` with ACTION: search (src/lean/search.ts; 67d487ae, 68f947e3), `--related` (30 newest + 30 related) and `--retry-duplicates` (e29a1880), `--free-coordination`: searches and the reply after a duplicate are paid by the harness, recorded as coordCost (f0b56648). Credit check factor 1.8 (1649a160). Live: x-axis "work spent", coordination cost per setup (5af2de08, site 4db99ca). Tests 35/35.
- Results: qr-choose-1 written up (4q: 96% vs 100% published at once). Replay test of search (4r, $0.27). qr-1-long stopped, not fair (4s). qr-2 stopped (4t, duplicates ended a quarter of shared/OSO turns). qr-3 stopped (4u, searches charged to labs). Old QR titles say Old/stopped (0ab8e51a).
- Erdős lab: tries see Lean's errors and real Mathlib names (scripts/shared.ts suggestions); loop read the board wrong and crashed every pass, fixed (70f59a26); launchd job at 3 tries. S3c proved (PR #17): 4 of 19.
- Push hook ~/.claude/hooks/push-gate.py: git push allowed in OSO repos except notes, asks elsewhere (replaced the global ask rule).

**Decisions**
- Labs pay only for work (own tries + fixes after Lean errors); coordination is free to them and reported apart: main measure at equal work, coordination dollars as the second number.
- Calls pinned to Baidu (`--providers baidu`): charges ~0.98x reference; DeepInfra charged 1.69x.
- QR at $1 a lab ($4 a run): qr-1-long reached most of its steps by $4. One run per setup (credit ~$22).
- No DeepSeek lab on Erdős (user said no); local Goedel 8B only.

**Open threads**
1. Test run `test-qr-free-coord` (40 rounds, $0.10 a lab, Baidu) running: past round 20 check work $/turn is about equal across setups and no turns end on duplicates; then ask the user before the full run.
2. Full fair QR comparison (qr-4): traditional, shared, oso-0.2, $1 a lab, 600 rounds, Baidu, defaults on; ~$12 lab money + coordination (~$15–16 real). Needs the user's go. Write names first.
3. Erdős: launchd loop keeps trying 7 ready steps with the local model.
4. Unique lemmas still text-based; Lean check against earlier lemmas would catch off-map rewordings (offered, not asked for).

**Watch out**
- `src/lean/societies.ts` uncommitted (B3 setups, kept on purpose).
- Credit $22.72 (OpenRouter account: $422.79 used of $450). Mac was on battery at 21:31: runs stall when it sleeps.
- `--continue` on an old run now needs `--library-search 0 --related no --retry-duplicates no --free-coordination no` to match its options.
- Shared-run bot commits to master often: pull --rebase --autostash before pushing.

## 2026-11-26 23:18 · QR set built and run; prompt fix; --continue; Erdős lab loop
Session: d9a08bd6-9ee5-45f0-9b1d-b8874a70e358 · branch master · last commit 6196d849

**Done** — QR problem set: hidden proof `lean/Reference/QR.lean` (129 theorems, git-ignored), map `python3 levels.py qr` → `lean/reference-dag-qr.md` (206 steps, depth 17, git-ignored), `--problems qr` (346f3432); selftest 206/206. Runs: qr-smoke-1 (4n), replay test 4o (small + failures: lemmas/turn 0.11 → 0.36), qr-1 (4p: traditional 56, shared 69, OSO 70 of 206, all level 10). CLI `--small-steps`, `--show-failures` (0987941b), `--continue ID` (2b5dce04, tested free). Erdős 1052 steps 5 → 19 (2bd51bf4); `scripts/shared-lab-loop.sh` (91977e75). Live: legend on every chart (site bdcc998).
**Decisions** — push without asking; only spending > $5 needs OK (memory oso-push-cadence). Prompt fix on for all QR runs. qr-1 answer says sharing was forced, so flow-back-makes-sharing is the qr-choose-1 question.
**Open threads** — 1. qr-1-long running (continues qr-1 from round 101 to 600, ≤ ~$20; log lean/runs/qr-1-long.log, live-push running): write up as 4q when done, text user, refresh live. 2. qr-choose-1 running (labs choose, α 1 vs 0.2, 300 rounds): write up, measure = share published at once. 3. Erdős lab: launchd job network.oso.lab runs the loop from ~/oso-lab/experiment (log ~/Library/Logs/oso-lab.log); 3 of 19 steps proved (S1b, S4a, S4d). 4. Scaling proper needs 5 runs a setup on Fermat and QR with the same prompt (~$100–150; credit ~$50 after running jobs).
**Watch out** — `src/lean/societies.ts` uncommitted (B3 setups, kept). QR proof and maps must never be pushed. Mac must stay plugged in. DeepDAG skips `eq_*` names (only eq_one_of_lt_two, unused).

## 2026-11-24 17:13 · Deep Fermat set and run, live page graphs, step matcher, stay-awake
Session: c47e3b16-8be4-4ac2-81b3-3c703bdb6a60 · branch master · last commit 9408854

**Done**
- Deep problem set `--problems deep`, "Peano to Fermat": its own numbers, no Mathlib, one target P1 (Fermat's little theorem), depth 11, 95 hidden results (c67808a). All reference proofs pass; stand-in labs solve it in round 27.
- Paid run `deep-fermat-1` (OSO α 0.2, 4 DeepSeek V4.1 Flash, $2 each, 100 rounds) is RUNNING on the Mac since 2026-11-23 23:07, streaming every minute. At 17:13: round 47, about 76 lemmas, $1.7 spent, no target try. The labs are stuck on (k+1)·C(n+1,k+1) = (n+1)·C(n,k): 15+ failed tries.
- Empty-reply test done and pushed (68ecb02): medium, low and capped thinking all leave 71–75% of replies cut off; the thinking cap seems ignored.
- `--think N` and `--only` options; the local lab sees library lemmas (f4af264).
- Live page (site repo): About this run; problems and lemmas plots; one DAG where proved steps take the lab's colour and off-map lemmas sit in a lane (site 16eda69, UNPUSHED).
- `scripts/match-steps.ts` (9408854, UNPUSHED): Lean checks which hidden steps a lab lemma gives (apply, with_reducible, positive #print axioms only, -DmaxErrors). Runs in live-push.sh each minute; writes <run dir>/matches.json. Works on deep and big sets.
- Stay-awake: `src/lean/awake.ts`. Every run uses caffeinate -i -s and warns on battery (screen + text to OSO_TEXT_TO in .env) (bdab2d2). live-push.sh: SSH timeouts so a push can't hang and hold the lock (b8f60da).
- Goedel local lab run-4 finished: 3 lemmas accepted (PRs #11–13); the 1052 target failed.

**Decisions**
- No 50-deep set: chains grow slowly with size; padding would be fake. Fermat at depth 11 was approved.
- Push rule (memory): results push at once, in their own commit; code and site wait for "push".
- Two plots, not a second y-axis.

**Open threads**
1. Push 9408854 (experiment) and 16eda69 (site) when the user says "push".
2. When deep-fermat-1 ends: text the user, write the TL;DR + findings, push the results. Report whether any lab broke the binomial identity.
3. Offered, waiting for a go: a traditional comparison run on the deep set ($8 max); running paid runs on GitHub Actions (the Mac is for testing).
4. Older offers: fix the stale join issue #2; DeepSeek lab on 1052 ($2); remove the lab-2 worktree; Pages auto-retry.

**Watch out**
- The Mac was on battery at 15:11: the run stalls when it sleeps (rounds 8–15 took 12 hours). The deep-fermat-1 run started before awake.ts, so it gets no battery warning; a `caffeinate -s -w 7730` hold was added by hand.
- Matches skip steps proved in another shape or split over several lemmas: grey means "not proved in this form".
- Ollama Goedel is idle; no local lab running.

## 2026-11-08 17:32 · Lean M1–M3 done, app rework, flow-back fix, money follows earnings, epochs
Session: 25a0cabb-cf52-4331-b873-073049b023d5 · branch master · last commit 6a71d76

**Done**
- App: menu grouped (Simulation, AI agents (Lean), About); Home page (question, running now, money, milestones, findings); Money page with cost per experiment (7fc60c9, 9d0e174, 3c4f3cd).
- Lean "labs choose what to publish" (PUBLISH yes/no) and a proof-length knowledge reward, reviewed twice (170dadd, e245416, c972b30).
- Experiments renamed: Spend all (lean-main-b), May quit (lean-part-a), Fair-prompt check (lean-b5), Labs choose what to publish (lean-m3) (3f7631b).
- Results written up in docs/ai-agent-results.md 4a–4c with 95% ranges from scripts/lean-estimates.py (8da8dd8, afecc49).
- Flow-back now split by graph weights from lines saved (361b9e7); the earlier money-spent split is documented as a correction, replayed by scripts/lean-resplit.ts (07e4d0e).
- --follow f: money follows earnings in Lean (a0e8900). Simulation epochs setting and result results/epochs (a14577c, 6a71d76).
- Pushed up to f24b640 only.

**Decisions**
- Estimates with 95% ranges, no clear/not-clear verdicts.
- Lemma counts leave out trivial ones.
- Labs choose: 99–100% published at every α, because the knowledge reward pays only on publishing.

**Open threads**
1. Core test: labs choose with the knowledge reward off, α 1 vs α 0.2, 10 each (~$12). Needs the user's go; write the plan in notes first.
2. B5 at low α as a planned measure (~$16).
3. M4b: weak OSO community vs one strong model, same money; check first that the problems are hard enough.
4. Push the local commits since f24b640 when the user says.

**Watch out**
- Untracked results (bench, m3-smoke, pilot-societies-1, planner-trial-*) are not committed.
- Credit is about $49.
- The viewer runs on :8791 (node src/viewer/server.ts); restart it after server.ts or names.ts changes.

## 2026-10-25 19:29 · model v5, step by step, deep graphs, docs cut, UI fixes
Session: 325534a2-fc59-4bd5-9a6c-c5af07c5d3b1 · branch master · last commit 5d5841f

**Done**
- Model versioning: `src/engine/version.ts`, `docs/model-versions.md`; every result card has `modelVersion`; History has a Model column, Results flags older models (79c260a).
- v4 knowledge reward: `rules.mintPerBit` (pay per new bit on publication), `rules.alpha0` (its absorption rate, null = α) (79c260a). v5: flat mint off everywhere, knowledge reward 1 per bit everywhere (cd9fb92).
- Measures: knowledge found / published / per money, in bits (10c7482).
- Step by step tab on New and Equations (`STEPS`, `withStep` in `src/viewer/design.ts`, `docs/equations-steps.md`): 1 simple, 2 agents choose, 3 f = 0.5, 4 agent kinds, 5 gamer + validation; step 5 = full model's agents and mechanisms (5d5841f). Results view "sharing and this measure, by α" for steps 2–5 (5a1854d).
- Generator option `newBits` (each step equally hard); deep sweeps at 10/20/40/80 levels; depth meta-analysis: traditional ÷ OSO 7.6× → 14.9× (99f92ba, 8d9bed7).
- Presets renamed `example-deep-field`, `example-narrow-stages`, `example-tightly-linked`; old reports archived in `reports/earlier/*-2026-10-25` (eea61cd).
- Docs cut from ~21,400 to ~9,600 words: README, design.md, simulator.md (now a code guide) (7c2d388).
- UI fixes: one-chain chart and answer, route aliases, Live panels in society colours, meta-analysis labels (`basedOn`) (682761f, 2f2d184, 64ab334).
- All results rerun at v5; pushed up to 1184e6b. The 10 commits since are local.

**Decisions**
- Flat mint off; the knowledge reward replaces it (gaming earns nothing; it removed a spam-funded concentration that propped up traditional in the full model).
- From step 2, β is an outcome (agents choose), not a setting.
- Presets are examples, not evidence.
- Every experiment includes a low α (0.2) society.
- Saved experiment YAMLs carry their own fixed settings; when fixed settings change, update the saved files too.

**Open threads**
1. Push the 10 local commits when the user says so.
2. Offered, not answered: a "fund one lab heavily" traditional baseline (money concentration reduces repeated work).
3. Offered: make scaling meta-analyses interactive; chart thumbnails on Results cards; interactive charts on preset reports.
4. Offered: relabel the log–log slope table as "× per doubling".
5. Waste is higher (51–58%) when agents choose than with imposed sharing (31%); worth a look.
6. Depth gap exceeds 12× at 80 levels; cause not checked.
7. Older open items in `../notes/experiment.md` (per-idea α, averaging over many graphs, AI tests at scale, collaborator update).

**Watch out**
- Never use `rm` (denied); move files to the scratchpad instead.
- The viewer server dies on restart from some shells; start it detached: `nohup caffeinate -i node --env-file-if-exists=.env src/viewer/server.ts > /tmp/claude-501/viewer.log 2>&1 & disown`.
- Puppeteer checks: hash-only navigation does not reload the page; load `about:blank` first.
