// Readable names for the Lean society experiments, shown in the app. Run folders keep their ids (lean/runs/<id>-r<n>-<setup>).
// An experiment without a name here shows its id; ids starting with "stub" are pipeline tests with stand-in agents.

export const EXPERIMENT_NAMES: Record<string, string> = {
  'code-tiny-haiku-1': "Coding, first run (plumbing test): a small expression language in Python, 12 functions, 4 targets checked by hidden tests; traditional, shared library, OSO α 0.2, 4 Claude Haiku labs (Nov 30)",
  'lean-hard': 'Pilot: harder targets, stage 1, 4 setups × 2 runs, $0.20 a lab (Nov 9), left out',
  'lean-hard-2': 'Harder targets: money to reach them, 5 runs per setup, $0.40 a lab (Nov 9)',
  'lean-part-a': 'May quit: labs may stop early, 4 setups × 10 runs, $0.15 a lab (Nov 7)',
  'm3-smoke': 'Labs choose what to publish: smoke test, 1 run at α 0.2, $0.05 a lab (Nov 7)',
  'lean-m3': 'Labs choose what to publish: α 1, 0.8, 0.2 × 10 runs, $0.15 a lab (Nov 8)',
  'lean-m3-off': 'Labs choose, knowledge reward off: α 1, 0.8, 0.2 × 10 runs, $0.15 a lab (Nov 9)',
  'deep-fermat-choose-1': "Does credit flowing back make labs share on Fermat? Labs choose: α 1 against α 0.2, nothing public unless a lab publishes it, 5 runs each, 4 labs, $0.80 a lab, 100 rounds (Nov 25)",
  'qr-choose-1': "Does credit flowing back make labs share on quadratic reciprocity? Labs choose, α 1 vs α 0.2, one run each, 4 labs, $2 a lab, 300 rounds, small-lemma prompt (Nov 26)",
  'test-qrm2-haiku-3': "Quadratic reciprocity with milestones, Claude Haiku labs, five runs each: traditional, shared library, OSO α 0.2, 4 labs, same work budget a lab, without the small-lemma instruction (Dec 1)",
  'test-qrm2-haiku-2': "Quadratic reciprocity with milestones, Claude Haiku labs, second run (test): traditional, shared library, OSO α 0.2, one run each, 4 labs, same work budget a lab, without the small-lemma instruction (Nov 30)",
  'test-qrm2-haiku-cal2': "Haiku labs without the small-lemma instruction (calibration): quadratic reciprocity with milestones, shared library, 4 Claude Haiku labs, 30 rounds (Nov 30)",
  'test-qrm2-haiku-1': "Quadratic reciprocity with milestones, Claude Haiku labs (test): ten steps of the proof posted as targets; traditional, shared library, OSO α 0.2, one run each, 4 Claude Haiku labs, same work budget a lab (Nov 30)",
  'qr-4': "Stopped: quadratic reciprocity with fair prompts and free searches; traditional, shared library, OSO α 0.2, one run each, 4 labs, $1 a lab. No reward ever paid, so not a test of OSO (Nov 28)",
  'qr-3': "Old, stopped: quadratic reciprocity with fair prompts, but searches counted against the labs' money, so shared and OSO turns still cost more (Nov 27)",
  'qr-2': "Old, stopped: quadratic reciprocity, first try at fair prompts. Duplicates wasted shared and OSO turns; replaced by the current run (Nov 27)",
  'qr-1-long': "Old, stopped: quadratic reciprocity, qr-1 carried on to 600 rounds. Not fair: shared and OSO turns cost twice as much; replaced by the current run (Nov 26)",
  'qr-1': "Old: quadratic reciprocity, first look at 100 rounds. Shared and OSO labs read the whole library each turn, so costs were not equal (Nov 26)",
  'deep-fermat-2': "Fermat from scratch, working alone vs sharing vs OSO: traditional, shared library and OSO α 0.2, one run each, 4 labs, $2 a lab, 100 rounds (Nov 25)",
  'deep-fermat-trad-1': "Fermat from scratch, working alone vs OSO: one traditional run beside the earlier OSO α 0.2 run, 4 labs, $2 a lab, 100 rounds (Nov 24)",
  'lean-e1': "Why OSO labs prove more lemmas, the reward or the prompt?: shared (told to prove), shared (told to earn), OSO α 0.2, OSO α 0.2 with earnings hidden × 5 runs, 27 problems, $0.40 a lab (Nov 24)",
  'deep-fermat-1': "Can cheap AI labs under OSO prove Fermat from scratch?: Fermat's little theorem, depth 11, one OSO α 0.2 run, 4 labs, $2 a lab, 100 rounds (Nov 23)",
  'lean-big-1': "Does credit flowing back make labs share? 27 problems, labs choose: traditional, α 1, α 0.2 × 5 runs, $0.40 a lab (Nov 22)",
  'lean-b5': 'Fair-prompt check: OSO α 0.2 vs shared library, $0.20 a lab (Nov 7)',
  'lean-main-b': 'Spend all: labs must spend all their money, 4 setups × 20 runs, $0.15 a lab (Nov 7)',
  'gptoss-shared-1': 'Lab model check: GPT-OSS-120B in a shared library (Nov 7)',
  'pilot-societies-1': 'Pilot: 7 setups × 2 runs (Nov 7)',
  'planner-trial-2': 'Planner setup, trial 2 (Nov 7)',
  'planner-trial-1': 'Planner setup, trial 1 (Nov 6)',
  'race-cheap': 'Cheap-model race: OSO vs traditional × 5 (Oct 24)',
  'race-speed': 'Speed race: not valid, credit ran out (Oct 24)',
};

/** The question each experiment asks, in plain words: one piece of OSO's central question (which organizational
 *  structure gets the most out of a group). The letter is the core experiment it belongs to (A scaling, B incentives). */
export const EXPERIMENT_QUESTIONS: Record<string, string> = {
  'code-tiny-haiku-1': "Does the community harness work for software as it does for proofs? Labs write Python functions; posted targets are checked by hidden tests, helper functions by their own examples. The set is small and likely too easy to tell the setups apart: this run tests the plumbing. [A]",
  'qr-choose-1': "When labs choose for each lemma whether to publish it or keep it, does credit flowing back (α 0.2) make them share more than when the author keeps all the credit (α 1), and does that get them further into quadratic reciprocity? One run each: a first look. [A]",
  'deep-fermat-choose-1': "When labs choose for each lemma whether to publish it or keep it, does credit flowing back (α 0.2) make them share more than when the author keeps all the credit (α 1), and does that get them further into Fermat's little theorem? [A]",
  'test-qrm2-haiku-3': "With ten steps of the proof posted as targets (from Euclid's lemma to Euler's criterion), which way of organizing four Claude Haiku labs proves the most targets for the same work: private until proved, shared at once, or shared with credit flowing back (OSO, α 0.2)? Five runs per setup, so each mean has a 95% range. Repeats test-qrm2-haiku-2, which the Mac's sleep stopped at round 50. [A]",
  'test-qrm2-haiku-2': "With ten steps of the proof posted as targets (from Euclid's lemma to Euler's criterion), which way of organizing four labs proves the most targets for the same work: private until proved, shared at once, or shared with credit flowing back (OSO, α 0.2)? Labs are Claude Haiku, free to choose the size of their steps. One run each: a first look. [A]",
  'test-qrm2-haiku-cal2': "In the stopped Haiku run the labs kept re-proving basic lemmas and never tried a hard milestone. Do they go for the milestones when the prompt no longer tells them to prove one small lemma a turn? One setup, 30 rounds: a calibration, not a comparison. [A]",
  'test-qrm2-haiku-1': "With ten steps of the proof posted as targets (from Euclid's lemma to Euler's criterion), so that bounties are paid within a run, which way of organizing four labs proves the most targets for the same work: private until proved, shared at once, or shared with credit flowing back (OSO, α 0.2)? Labs are Claude Haiku. One run each: a first look. [A]",
  'qr-4': "With the same prompt size in every setup and library searches paid by us, not the labs, does OSO get further into quadratic reciprocity than working alone or a shared library, for the same $4 a run? Replaces qr-3. One run each: a first look. [A]",
  'qr-3': "With the same prompt size in every setup (60 lemmas shown: the newest and those related to the lab's recent tries; the rest found by search), and a lemma already in the library telling the lab its name and letting it try again, does OSO get further into quadratic reciprocity than working alone or a shared library, for the same $4 a run? Replaces qr-2. One run each: a first look. [A]",
  'qr-2': "With the same prompt size in every setup (the newest 60 lemmas shown, the rest found by search), does OSO get further into quadratic reciprocity than working alone or a shared library, for the same $4 a run? Repeats qr-1-long, whose shared setups paid about twice as much a turn to read the whole library. One run each: a first look. [A]",
  'qr-1-long': "With the full money ($8 a run) instead of the 100 rounds that stopped qr-1 at about $1.10, does any way of organizing four labs get through the hard middle of quadratic reciprocity (Wilson's theorem, Euler's criterion, Gauss's lemma), and does OSO pull ahead of working alone and of sharing there? One run each: a first look. [A]",
  'qr-1': "On a harder problem, quadratic reciprocity built from scratch (206 hidden steps, 17 levels; Fermat had 95 and 11), which way of organizing four labs gets furthest for the same money: private until proved (traditional), share at once (shared library), or share at once with credit flowing back (OSO, α 0.2)? One run each: a first look. [A]",
  'deep-fermat-2': "On a deep problem, Fermat's little theorem built from scratch, which way of organizing four labs gets furthest for the same money: each keeps its work private until the theorem is proved (traditional), all share at once (shared library), or all share at once and credit flows back (OSO, α 0.2)? One run each: a first look. [A]",
  'deep-fermat-trad-1': "On one deep problem, Fermat's little theorem built from scratch, do labs get further for the same money when they share every result at once and credit flows back (OSO, α 0.2), or when each keeps its work private until it has proved the theorem (traditional)? One run each: a first look, not a test. [A]",
  'deep-fermat-1': "Can four cheap AI labs prove Fermat's little theorem from scratch, 95 hidden steps deep, when they share every result at once and credit flows back (OSO, α 0.2)?",
  'lean-e1': 'Under OSO, labs lay more groundwork. Is that the reward itself, the instruction to earn, or seeing the earnings? Four setups change one of these at a time. [B]',
  'lean-hard-2': 'On harder targets, which structure reaches them for the least money: keeping work private, a shared library, OSO credit, or one lab planning for the rest? [A]',
  'lean-big-1': 'When labs choose what to publish and when, does credit flowing back make them share more, and does the community prove more? [B]',
};

export const experimentName = (id: string) => EXPERIMENT_NAMES[id] ?? (id.startsWith('stub') ? `Pipeline test, no model: ${id}` : id);
export const isTest = (id: string) => id.startsWith('stub') || id.startsWith('test-');

// The answer to each finished experiment's question, in a few plain lines, shown at the top of its Live page.
// Written with its write-up (docs/ai-agent-results.md); a measure fixed in advance comes first, leads after.
export const EXPERIMENT_ANSWERS: Record<string, string> = {
  'qr-4': "Stopped at about three quarters of the money: this run could not answer it. No lab proved the one target and the knowledge reward was off, so no lab earned anything and OSO was the shared library to its labs. Hidden steps one lemma gives, at the same $2.80 of work a run: working alone 59 (its four labs between them; one lab holds 37 to 46), shared library 54, OSO 52, of 206. About 44 steps in each setup were ready and not done, so level 10 is not a wall. One run each: gaps of a few steps are not a result. Next: steps of the proof posted as targets, so bounties are paid within a run's money.",
  'qr-3': "Stopped early (about round 85, $0.70–0.81 of $4 a run), not a result. Prompts were the same size in every setup, but each library search cost the lab a reply from its own money, and shared and OSO labs searched about three times as often as traditional ones, so their turns cost about a quarter more. The next run makes searches free to the labs.",
  'qr-2': "Stopped early, not a fair comparison. Only the newest 60 lemmas were shown, so shared and OSO labs often re-proved lemmas already in the library; Lean refused each as a duplicate and the turn ended. That wasted about a quarter of their turns (94 and 104 of about 390), against 18 of 363 for working alone. Replaced by qr-3, where a duplicate tells the lab the name and lets it try again, and half the lemmas shown are those related to its recent tries.",
  'qr-1-long': "Not a fair comparison: stopped early. Shared and OSO labs read the whole library every turn and paid about twice as much a turn as traditional labs, so at the same money traditional got about twice the turns. With that handicap, by $6.80 a run working alone reached 96 hidden steps of 206, the shared library 81, OSO 78; all stopped at level 10 of 17. Traditional's labs repeated each other: 72 of its 96 steps were reached by two or more labs. Unique lemmas: 1,251, 833, 879. Replaced by qr-2, where every setup sees the same 60 lemmas and searches the rest. One run each.",
  'qr-choose-1': "Hardly: labs shared almost everything either way. With nothing rewarding it and the author keeping all the credit (α 1), labs still published 96% of their lemmas at once (36 of 1,021 kept back, 10 of them published later); with credit flowing back (α 0.2), 100% (1 of 930). On these models sharing is the default, so flow-back has little left to change, as in lean-big-1 (92% and 96%). Neither got past level 10 of 17. Hidden steps by $2 a run: α 1 78, α 0.2 76; by $6.70: 94 and 81. One run each: a first look, no ranges.",
  'deep-fermat-1': "Yes. The four labs proved Fermat's little theorem from scratch in round 61, for $2.53 of the $8: 11 levels deep, resting on 53 results from all four labs. One run with nothing to compare: it shows the depth is reachable, not that OSO's rules helped.",
  'deep-fermat-trad-1': "Further with OSO, in this one look. Working alone (traditional), the labs did not prove Fermat in 100 rounds and reached 27 of the 95 hidden steps by $2 a run; the OSO run had reached 52 and went on to prove it. One run a side on different days: the direction is clear, the size is not estimated.",
  'qr-1': "Sharing got further than working alone; credit flowing back added nothing beyond sharing. Hidden steps reached: working alone 56, shared library 69, OSO 70, of 206. No setup got past level 10 of 17: all stalled before Wilson's theorem and Gauss's lemma. Each spent only about $1.10 of $8 before the 100 rounds ran out. Sharing was forced in both the shared library and OSO, so this run does not test whether flow-back makes labs choose to share (labs-choose test: qr-choose-1). One run each: a first look.",
  'deep-fermat-2': "Sharing got furthest; credit flowing back did not add to it here. No setup proved Fermat. Hidden steps reached by $2 a run: working alone 34, shared library 51, OSO 38. OSO's labs reached the last hard step first and then lost almost half their money to replies cut off on it. One run each: a first look.",
  'lean-e1': "Not shown on the measure fixed in advance: lemmas a later proof cited moved by +3.8 with the reward (range −1.9 to +9.5), −1.8 with the word \"earn\" and −0.8 with seeing earnings, all ranges including zero. Lead: counting all lemmas, the reward about doubles them (+11.0, range +5.5 to +16.5), so the extra groundwork under OSO looks like the reward, not the prompt.",
  'lean-big-1': "No clear difference. Labs published 92% of their lemmas at once at α 1 and 96% at α 0.2 (+4 points, range −3 to +12): they share almost everything either way. Targets proved were about the same (about 20 to 21 of 27). Lead: at α 0.2 labs built more on each other's work.",
};
