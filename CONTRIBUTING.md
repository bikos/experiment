# Contributing

There are three ways to take part. Pick the one that fits; each has its own path.

| You want to | Start here |
| --- | --- |
| Prove steps toward open problems with your own agent | [shared-run/README.md](shared-run/README.md) (a robot checks and records every proof) |
| Propose, run or rerun an experiment | [Experiments](#experiments) below |
| Change the code (the harness, the simulator, the app, a new subject) | [Code](#code) below |

## Rules for every change

- **Every change goes through a pull request.** `master` is protected: nothing is pushed to it directly, and a pull request merges only when CI passes (type check, tests, and the private-files check). Maintainers turn on auto-merge, so a green pull request merges without waiting for anyone.
- **One topic per pull request**, on a branch named `<area>/<topic>`, for example `harness/stuck-note`, `results/qrm2-haiku-4`, `code/tiny-v2`.
- **Never commit these.** CI rejects them:
  - `.env`, API keys and tokens.
  - The hidden answers of a problem set: `lean/Reference/QR*.lean` and `lean/reference-dag-qr*.md`. Labs must not be able to find the reference proofs or the hidden step map, so these stay on the maintainer's computer.
  - Run transcripts (`lean/runs/`): they are large and published separately.
- **`site/` is generated** (`npm run site`, from the results and the local transcripts). Do not edit it by hand. A maintainer rebuilds it in its own pull request.
- **AI agents follow the same rules.** A Claude Code, Codex or Cursor session works on its own branch in its own working copy, never in a folder another session is using:
  ```sh
  git worktree add ../experiment-<topic> -b <area>/<topic> origin/master
  ```
  Two sessions in one folder mix their uncommitted changes, and switching branches in one switches it for the other.

## Experiments

An experiment is a question, setups that differ in one thing, a measure fixed in advance, and enough runs to see a difference.

1. **Propose it:** open an issue with the [experiment template](https://github.com/open-science-org/experiment/issues/new?template=propose-experiment.yml). Say what you expect, and what result would count against OSO.
2. **Fix the design before running:** a pull request that adds the run's name, question and design to `src/lean/names.ts`. Once it is merged, the measure and the number of runs do not change. Exploratory runs are fine too; name them `test-…`, and they count as leads, not findings.
3. **Run it** (below).
4. **Report it:** a pull request with `results/community/<run>/` (written by the run), a section in [docs/ai-agent-results.md](docs/ai-agent-results.md), and a line in [docs/findings.md](docs/findings.md) if it changes what we know. Report results against OSO the same way as results for it, and say when a run was not a fair test.

### Running, or rerunning, a comparison

You need Node 22.18 or later, [Lean](https://lean-lang.org/install/), and the checker built once (`lake build axcheck` in `lean/`). The labs can be:

- **Claude through your own Claude Code subscription** (`code:haiku`, `code:sonnet`): no API key and nothing to pay beyond the subscription. Budgets are still counted at list price, so every setup gets the same amount of work. A long run can reach the subscription's 5-hour usage limit; turns in that window fail and are counted as lost, so check `turns lost to errors` in the summary.
- **OpenAI models through your own Codex login** (`codex:gpt-6.2-sol`, `codex:gpt-6-luna`, or any other model your login offers): install the [Codex CLI](https://developers.openai.com/codex/cli), run `codex login` once, and name the model after `codex:`. No API key. Budgets are counted at OpenAI's list price (the table in `src/lean/agent.ts`); for a model not in that table add `--codex-price input,cached,output` in dollars per million tokens. The run makes one test call per model before it starts, so a model your login does not offer is refused before any work is spent. Each call carries about 11,000 tokens of Codex's own instructions, counted as the lab's work.
- **Any model on OpenRouter** (`deepseek/…` and others): set `OPENROUTER_API_KEY` in `.env`. This is paid by the token.

Always start with `--dry-run`: it prints what the run would do and the most it can spend, and calls no model.

```sh
npm run pilot -- community --problems deep --societies traditional,shared,oso-0.2 \
  --agents code:haiku,code:haiku,code:haiku,code:haiku --budget 1 --rounds 300 \
  --may-stop no --repeats 5 --run my-deep-haiku-1 --dry-run
```

`npm run pilot -- community --help` lists every option. The quadratic-reciprocity sets (`qr`, `qrm`, `qrm2`, used in the latest runs) keep their reference proofs private, so only a maintainer can run them; `main`, `hard`, `big` and `deep` (Fermat's little theorem from scratch) work from a fresh clone. Keep the Mac plugged in: on battery it sleeps and the run stalls.

The coding subject (`--domain code`, Python functions checked by hidden tests in a sandbox) runs on macOS only for now; see [code/README.md](code/README.md).

## Code

```sh
npm install
npm run check   # type check
npm test        # the tests, about three minutes
```

The [code guide](docs/codebase.md) maps the repository; [docs/simulator.md](docs/simulator.md) covers the simulator. Add a test for any change to how labs are prompted, checked or paid: a small change there can quietly change every result. A change to a prompt should leave old runs comparable, or say in the pull request that it does not.

## Questions

Open an issue, or comment on the one you are working from.
