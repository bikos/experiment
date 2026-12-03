# Coding problem sets

A second subject for the community harness, beside Lean (`src/domain.ts` is what a subject provides; `src/code/domain.ts` is this one). A result is a Python function: its statement is its parameters and docstring, its work is its body.

- **A posted target** is a function labs must write as posted. It is accepted when it passes every hidden test.
- **A helper** (a lemma) is a function a lab adds by itself. It is accepted when the examples in its own docstring hold (at least two lines `name(arguments) == value`). Nothing else checks a helper: its worth shows when a target that calls it passes.
- **The library** shows each function's `def` line and docstring, not its body. A submission runs together with the library functions it can see.

## A set's files

| file | what it is |
| --- | --- |
| `<set>/reference.py` | The reference solution, one top-level function per task. The functions a body calls are what the task uses; depth and the hidden map come from that. A function may call itself, but no two functions may call each other: labs add one function at a time, so neither could come first (the set will not load). |
| `<set>/set.json` | Which functions are posted as targets, the definitions every lab is shown, and what the community is building. |
| `<set>/make_tests.py` | Writes `tests.json`: hidden test inputs with the reference's answers. Fixed seed. Run it after changing the reference. |
| `runner.py` | Runs a submission against test inputs, inside the sandbox. |

## Safety

Model-written code runs under macOS `sandbox-exec`: no network, no writes outside a temporary folder, no reading under `/Users`. The runner also refuses imports, `open`, `eval`, `exec`, classes and underscore attributes, and stops after 10 seconds of computing. On a machine without `sandbox-exec` nothing runs unless `OSO_CODE_UNSANDBOXED=1` is set.

## Running

`node src/lean/cli.ts community --stub --domain code --problems tiny --societies traditional,shared,oso-0.2 --rounds 12 --budget 5 --run <id>` plays the reference with stand-in labs (no model). Without `--stub`, add `--agents`.

## Sets

- **tiny**: a small expression language (tokenizer, parser, evaluator), 12 functions, 4 targets. Made to test the plumbing; too easy: Claude Haiku solved all 4 targets in 3 rounds without helpers.
- **lang**: a small programming language with ints, bools, variables and scopes, if, while, functions and print. 30 functions in five layers (tokenizer, expression parser, program parser, type checker, interpreter) and an optimiser; 6 targets, depth up to 7. Each target is too long to write well in one reply, so helpers pay. Calls reach the interpreter through a `call` argument, which keeps the map free of cycles. **Also too easy for Claude Haiku:** one lab alone solved all 6 targets in 8 rounds with no helpers of its own, writing each target in one reply and calling the targets it had already solved (results/community/test-lang-haiku-cal). Size alone does not make labs need each other in code: a model writes a 100-line function as readily as a 10-line one.

## Not done yet

- The step chart on the Live page (which hidden functions a lab's helpers match) has no coding version.
- Helpers are not screened for being trivial or copies of one another.
- The harness's own rule sentences still say "prove" and "lemma".
