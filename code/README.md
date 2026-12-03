# Coding problem sets

A second subject for the community harness, beside Lean (`src/domain.ts` is what a subject provides; `src/code/domain.ts` is this one). A result is a Python function: its statement is its parameters and docstring, its work is its body.

- **A posted target** is a function labs must write as posted. It is accepted when it passes every hidden test.
- **A helper** (a lemma) is a function a lab adds by itself. It is accepted when the examples in its own docstring hold (at least two lines `name(arguments) == value`). Nothing else checks a helper: its worth shows when a target that calls it passes.
- **The library** shows each function's `def` line and docstring, not its body. A submission runs together with the library functions it can see.

## A set's files

| file | what it is |
| --- | --- |
| `<set>/reference.py` | The reference solution, one top-level function per task. The functions a body calls are what the task uses; depth and the hidden map come from that. A function may call itself, but no two functions may call each other: labs add one function at a time, so neither could come first (the set will not load). Where parts must recurse through each other (a statement holds a block of statements), one is handed to the other as an argument; a function named anywhere in a body, called or handed on, counts as used. |
| `<set>/set.json` | Which functions are posted as targets, the definitions every lab is shown, what the community is building, and optionally `maxSize`: the most code tokens a function's body may have. |
| `<set>/make_tests.py` | Writes `tests.json`: hidden test inputs with the reference's answers. Fixed seed. Run it after changing the reference. Every target needs tests; a helper is checked only by the examples in its own docstring. |
| `runner.py` | Runs a submission against test inputs, inside the sandbox. |

## The size limit

In code, unlike Lean, a model writes a long function as readily as a short one: without a limit, a single lab writes each target in one reply and needs nobody's helpers, so sharing cannot matter. A set's `maxSize` caps every function body at that many code tokens (names, numbers and symbols; the docstring and comments do not count), so a big target must be built from helpers, as a deep theorem is built from lemmas. A submission over the limit is refused, saying how long it is. `--max-size N` overrides the set's limit for a run, so the limit can be turned like a dial; it cannot go below the reference's own largest function, since the set must stay solvable.

## Safety

Model-written code runs under macOS `sandbox-exec`: no network, no writes outside a temporary folder, no reading under `/Users`. The runner also refuses imports, `open`, `eval`, `exec`, classes and underscore attributes, and stops after 10 seconds of computing. On a machine without `sandbox-exec` nothing runs unless `OSO_CODE_UNSANDBOXED=1` is set.

## Running

`node src/lean/cli.ts community --stub --domain code --problems tiny --societies traditional,shared,oso-0.2 --rounds 12 --budget 5 --run <id>` plays the reference with stand-in labs (no model). Without `--stub`, add `--agents`.

## Sets

- **tiny**: a small expression language (tokenizer, parser, evaluator), 12 functions, 4 targets. Made to test the plumbing; too easy: Claude Haiku solved all 4 targets in 3 rounds without helpers.
- **lang**: a small programming language with ints, bools, variables and scopes, if, while, functions and print. 48 functions in five layers (tokenizer, expression parser, program parser, type checker, interpreter) and an optimiser, each at most 200 code tokens (`maxSize`); 6 targets. Calls reach the interpreter through a `call` argument, and the statement parsers are handed `parse_statement`, which keeps the map free of cycles. **Without a limit it was too easy for Claude Haiku** (the first version, 30 functions): one lab alone solved all 6 targets in 8 rounds with no helpers of its own, writing each target in one reply and calling the targets it had already solved (results/community/test-lang-haiku-cal). Size alone does not make labs need each other in code: a model writes a 100-line function as readily as a 10-line one. Until 2026-12-03 the posted text left out three rules the hidden tests use (`else if`, the limit of 10,000 steps, and what the optimiser does): runs before that (code-lang-haiku-1, test-lang-haiku-cal2) could pass T3, T5 and T6 only by guessing them. On the corrected text one Claude Haiku lab solved all 6 targets in 48 turns for $0.53 of work (test-lang-haiku-cal3, 2026-12-03, 30 helpers): too easy to compare setups, since one lab needs nobody. Use db for comparisons.
- **db**: a small SQL database: tokenizer, expression and statement parsers, expression evaluation with NULLs, tables, joins, grouping and ordering, scripts with transactions, and three side branches (printing an expression in standard form, folding constants, formatting a result table). 98 functions, calls reach 13 deep, each at most 200 code tokens; 16 targets at 9 different depths (lang has 6), so a run's progress shows in finer steps. Checked three ways beyond its own tests: SQLite gives the same rows on about 2,000 random queries both understand (`SELECT` without `LIMIT`, division, or bare columns in a grouped query); printing a parsed expression and parsing it again gives the same tree; and folding constants never changes a value. Calibration (test-db-haiku-cal, 2026-12-03): one Claude Haiku lab with $1 of work solved 2 of 16 targets (tokenize and format_rows) in 53 rounds and had 20 helpers accepted; 30 of its 31 failed turns were functions over the size limit, and its best try at parse_expression failed 29 of 270 hidden tests. That calibration misled: four labs with $3 each solved all 16 targets in every setup for $1.84 to $2.58 of work in all (code-db-haiku-1). So targets solved is at its ceiling with four Haiku labs; compare setups by the work spent when the last target is solved.

## Checking a set before it is run

A target must be passable from what labs are shown: the definitions and the posted docstrings. The reference's own tests cannot show that, because the reference knows rules that may be written only in hidden helpers' docstrings (this happened: see lang above). So before a set is used, an agent that is given only the posted text writes the targets, and its code is run against the hidden tests; every failure is a rule to add to the definitions or a test to drop. `node scripts/code-blind-check.ts spec <set> <folder>` writes that text and the agent's task; `node scripts/code-blind-check.ts score <set> <solution.py>` runs the hidden tests on what the agent wrote.

## Not done yet

- The step chart on the Live page (which hidden functions a lab's helpers match) has no coding version.
- Helpers are not screened for being trivial or copies of one another.
- The harness's own rule sentences still say "prove" and "lemma".
