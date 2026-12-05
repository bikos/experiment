// The Lean pilot (specification, section 6.2): `npm run pilot -- <command>`.
//   selftest                      run every reference proof through the checker
//   calibrate [options]           a real agent attempts every theorem; needs ANTHROPIC_API_KEY
//     --dry-run                   only count attempts, calls and prompt tokens
//     --stub                      answer with the reference proofs (tests the pipeline, no model)
//     --attempts N (3)  --repairs N (3)  --concurrency N (4)
//     --only A3,B-02,...          some theorems only
//     --conditions library,alone  which conditions (both)
//     --provider anthropic|openrouter (whichever key is set)  --model NAME  --effort low|medium|high|max
//     --think N                   at most N tokens of thinking a reply (OpenRouter), leaving room for the answer
//     --grind (allow grind)
//     --run ID                    resume or name a run (default: today's date and time)
//   summary <run>                 rewrite the public summary of a run
//   world <run>                   write worlds/lean-measured.json and spaces/lean-measured.yaml
//   compare <id> <run> <run> ...  several runs (one per model) side by side
//   series <id>                   combine finished races <id>-r1, <id>-r2, … into one summary
//   community [options]           real-agent communities, traditional and OSO, on the same budget
//     --agents m1,m2,...  --budget DOLLARS (per agent)  --rounds N (30)  --repairs N (2)
//     --rules traditional,oso  --effort low|medium|high (medium)  --run ID  --stub  --dry-run
//     --knowledge off|flat-mint|proof-size (off): what a new result earns for itself; off: nothing, only bounties
//     --societies choose-1,choose-0.8,choose-0.2: labs choose what to publish, with the knowledge reward by proof size
//     --societies choose-off-1,choose-off-0.8,choose-off-0.2: the same with the knowledge reward off (these setups set it; --knowledge does not change a choose setup)
//     --agents A,B,...            one model per lab: an OpenRouter id, code:haiku (Claude Code login), codex:gpt-6.2-sol (Codex login), local:<ollama model>
//     --codex-price IN,CACHED,OUT list prices, dollars per million tokens, for a codex: model without one in src/lean/agent.ts
//     --follow F                  money follows earnings: released round by round, a share F of it by recent earnings (0: equal); unset: a fixed budget per lab
//     --pricing reference|charged (reference): budgets count tokens at the model's fixed reference price (src/lean/prices.ts), or what the provider charged
//     --providers TAG,...         OpenRouter companies allowed to serve the calls (e.g. deepinfra/fp8); default: any within the price cap
//     --may-stop yes|no (yes): may a lab pass and stop early? no: every lab works until its money or the rounds run out
//     --only A5,...               post only these targets (the set's others are not shown to the labs)
//     --continue ID               carry each run on from run ID's same setup and repeat (same options, more --rounds)
//     --small-steps yes|no (no)   ask labs for one small lemma a turn
//     --max-size N                coding: the most code tokens a function's body may have (default: the set's own limit)
//     --show-failures N (0)       show labs the last N failed tries they can see, and why (replay test 4o used 20)
//     --stuck-note N (4)          a target that has failed N times with no success gets a note in the prompt, with the
//                                 checker's last answer in full. 0: no note (runs before 2026-12-01)
//     --related yes|no (yes)      with --library-search: half the shown results are the newest, half those related to the lab's last tries
//     --retry-duplicates yes|no (yes)  a lemma already in the library does not end the turn: the lab is told its name, tries again
//     --free-coordination yes|no (yes)  searches do not count against the lab's budget (the harness pays, recorded as
//                                 coordCost): labs pay for every reply that tries a proof, the retry after a duplicate too
//     --free-search-tokens N|all (100)  with --free-coordination: output tokens of a search reply the harness pays for;
//                                 beyond that the lab is thinking, and pays. all: the whole reply is free (qr-4 and before)
//     --library-search N (60)     show only the newest N library results a turn, the same in every setup; labs search the
//                                 rest (ACTION: search). 0: the whole library (runs before 2026-11-27; use it with --continue)
import { chatFor, creditLeft, DEFAULT_MODEL, DEFAULT_MODELS, defaultProvider, type Provider } from './agent.ts';
import { referenceCost } from './prices.ts';
import { estimate, readRun, writeComparison, referenceChat, runPilot, writeMeasuredWorld, writeSummary, type Condition, type PilotOptions } from './pilot.ts';
import { stayAwake } from './awake.ts';
import { selftest } from './selftest.ts';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LEAN_DIR, leanAvailable, loadTasks } from './tasks.ts';

const args = process.argv.slice(2);
const [cmd, arg] = args;
// Help only prints the usage above: a bare command with defaults would start a paid run.
if (!cmd || args.includes('--help') || args.includes('-h')) {
  console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
  process.exit(0);
}
const flag = (name: string) => args.includes(`--${name}`);
const value = (name: string, fallback: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
// --problems wins over OSO_PROBLEMS, for every command (selftest, calibrate and runs alike).
if (flag('problems')) process.env.OSO_PROBLEMS = value('problems', 'main');

if (!leanAvailable()) {
  console.error('The Lean problem set is not here: lean/Reference/ and lean/reference-dag.md are missing.');
  process.exit(1);
}

if (cmd === 'selftest') {
  const rows = await selftest();
  const fail = rows.filter((r) => !r.withGrind);
  const wrongUses = rows.filter((r) => r.withGrind && !r.usesOk);
  const grindMismatch = rows.filter((r) => r.withGrind && r.noGrind === r.usesGrind);
  console.log(`\n${rows.length} reference proofs: ${rows.length - fail.length} pass with grind allowed; ${rows.filter((r) => !r.noGrind).length} need grind.`);
  for (const r of fail) console.log(`  FAIL ${r.task.name}: ${r.errors.join(' | ').slice(0, 400)}`);
  for (const r of wrongUses) console.log(`  uses differ from the reference DAG: ${r.task.name}`);
  for (const r of grindMismatch) console.log(`  grind ban inconsistent: ${r.task.name}`);
  process.exit(fail.length || wrongUses.length || grindMismatch.length ? 1 : 0);
}

if (cmd === 'calibrate') {
  const opts: PilotOptions = {
    attempts: Number(value('attempts', '3')),
    repairs: Number(value('repairs', '3')),
    concurrency: Number(value('concurrency', '4')),
    allowGrind: flag('grind'),
    conditions: value('conditions', 'library,alone').split(',') as Condition[],
    only: value('only', '').split(',').filter(Boolean),
    model: (() => {
      const provider = value('provider', defaultProvider() ?? 'anthropic') as Provider;
      // A local model writes 8-10 tokens a second here (measured on a 24 GB M4 with Mathlib loaded): a 32k-token reply would take about an hour.
      return { ...DEFAULT_MODEL, provider, model: value('model', DEFAULT_MODELS[provider]), effort: value('effort', DEFAULT_MODEL.effort) as PilotOptions['model']['effort'],
        maxTokens: Number(value('max-tokens', provider === 'local' ? '8000' : String(DEFAULT_MODEL.maxTokens))), ...(flag('think') ? { thinkTokens: Number(value('think', '0')) } : {}) };
    })(),
  };
  const e = estimate(opts);
  console.log(`${e.attempts} attempts; at most ${e.maxCalls} model calls; first prompts about ${Math.round(e.firstPromptTokens / 1000)}k tokens in all (repairs and thinking add more).`);
  if (flag('dry-run')) process.exit(0);
  const stub = flag('stub');
  if (!stub) stayAwake(`Run ${value('run', 'calibrate')}`);
  const keyVar = opts.model.provider === 'openrouter' ? 'OPENROUTER_API_KEY' : 'ANTHROPIC_API_KEY';
  if (!stub && opts.model.provider !== 'local' && !process.env[keyVar]) {
    console.error(`Set ${keyVar} in .env to run with ${opts.model.provider} (or use --dry-run or --stub).`);
    process.exit(1);
  }
  if (!stub) console.log(`Agent: ${opts.model.model} via ${opts.model.provider}, effort ${opts.model.effort}.`);
  const runId = value('run', `${stub ? 'stub-' : ''}${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`);
  const records = await runPilot(opts, stub ? referenceChat(loadTasks()) : chatFor(opts.model), runId);
  const dir = writeSummary(runId, records, opts, stub ? 'This is a pipeline test: the "agent" answers with the reference proofs.' : '');
  console.log(`\n${records.filter((r) => r.ok).length}/${records.length} attempts proved. Summary: ${dir}/summary.md; transcripts: lean/runs/${runId}/`);
  process.exit(0);
}

if (cmd === 'community') {
  const { runCommunity, referenceAgent, listPrices, writeCommunityComparison } = await import('./community.ts');
  const { openRouterChat, localChat, localPrice, LOCAL_PREFIX, codeChat, codePrice, CODE_PREFIX, codexChat, codexPrice, CODEX_PREFIX, CODEX_PRICES } = await import('./agent.ts');
  const stub = flag('stub');
  // A race designed in the app comes as a config file; flags set the rest.
  const cfg = flag('config') ? JSON.parse((await import('node:fs')).readFileSync(value('config', ''), 'utf8')) as Record<string, unknown> : {};
  const pick = (name: string, fallback: string) => (cfg[name] !== undefined ? String(Array.isArray(cfg[name]) ? (cfg[name] as unknown[]).join(',') : cfg[name]) : value(name, fallback));
  const agents = pick('agents', 'deepseek/deepseek-v4.1-flash,google/gemini-3.8-flash,openai/gpt-5.6-terra,deepseek/deepseek-v4.1-flash').split(',');
  // --codex-price: list prices for Codex models the table does not have (dollars per million tokens: input, cached input, output).
  const codexGiven = pick('codex-price', '') ? pick('codex-price', '').split(',').map((x) => (x.trim() === '' ? NaN : Number(x))) as [number, number, number] : undefined;
  const base = {
    agents, budget: Number(pick('budget', '0.5')), rounds: Number(pick('rounds', '30')), repairs: Number(pick('repairs', '2')),
    alpha: 0.8, mint: 1, knowledge: pick('knowledge', 'off') as 'off' | 'flat-mint' | 'proof-size', split: 'lines-saved' as const, pricing: pick('pricing', 'reference') as 'reference' | 'charged', ...(pick('providers', '') ? { providers: pick('providers', '').split(',') } : {}), ...(pick('follow', '') !== '' ? { follow: Number(pick('follow', '')) } : {}), effort: pick('effort', 'medium') as 'low' | 'medium' | 'high', allowGrind: stub,
    personas: (cfg.personas as string[] | undefined) ?? [],
    personaNames: (cfg.personaNames as string[] | undefined) ?? [],
    repairsByLab: cfg.repairsByLab as number[] | undefined,
    effortByLab: cfg.effortByLab as ('low' | 'medium' | 'high')[] | undefined,
    reuseByLab: cfg.reuseByLab as boolean[] | undefined,
    conjectures: (cfg.conjectures as string[] | undefined) ?? (value('conjectures', '') ? value('conjectures', '').split(',') : []),
    conjectureBounty: Number(pick('conjectureBounty', '1')),
    mayStop: pick('may-stop', 'yes') !== 'no',
    ...(pick('small-steps', 'no') === 'yes' ? { smallSteps: true } : {}),
    ...(Number(pick('show-failures', '0')) > 0 ? { showFailures: Number(pick('show-failures', '0')) } : {}),
    ...(Number(pick('library-search', '60')) > 0 ? { librarySearch: Number(pick('library-search', '60')), ...(pick('related', 'yes') === 'yes' ? { relatedLemmas: true } : {}) } : {}),
    ...(pick('retry-duplicates', 'yes') === 'yes' ? { retryDuplicates: true } : {}),
    ...(Number(pick('stuck-note', '4')) > 0 ? { stuckNote: Number(pick('stuck-note', '4')) } : {}),
    ...(pick('max-size', '') ? { maxSize: Number(pick('max-size', '')) } : {}),
    ...(pick('free-coordination', 'yes') === 'yes' ? { freeCoordination: true, ...(pick('free-search-tokens', '100') !== 'all' ? { freeSearchTokens: Number(pick('free-search-tokens', '100')) } : {}) } : {}),
    counted: (cfg.counted as string[] | undefined) ?? (value('counted', '') ? value('counted', '').split(',') : []),
    only: (cfg.only as string[] | undefined) ?? (value('only', '') ? value('only', '').split(',') : []),
    // --domain code: labs write Python functions checked by hidden tests (src/code/domain.ts); --problems then names a
    // set under code/ (tiny). Unset: Lean.
    ...(pick('domain', 'lean') !== 'lean' ? { domain: pick('domain', 'lean'), problems: pick('problems', 'tiny') as never } : {}),
    ...(pick('domain', 'lean') === 'lean' && ['hard', 'big', 'deep', 'qr', 'qrm', 'qrm2', 'qrm3'].includes(pick('problems', process.env.OSO_PROBLEMS ?? 'main')) ? { problems: pick('problems', process.env.OSO_PROBLEMS ?? 'main') as 'qrm2' | 'qrm' | 'hard' | 'big' | 'deep' | 'qr' } : {}),
  };
  const rules = pick('rules', 'traditional,oso').split(',') as ('traditional' | 'oso')[];
  // The next experiment: several societies with the same agents and total money (src/lean/societies.ts).
  const societies = pick('societies', '').split(',').filter(Boolean);
  if (societies.length) rules.splice(0, rules.length, ...(societies as never[]));
  // Stop a bad run before it spends: an unknown flag (a typo runs with the default), or a setting out of range.
  const KNOWN = ['codex-price', 'stuck-note', 'max-size', 'domain', 'problems', 'config', 'agents', 'budget', 'rounds', 'repairs', 'knowledge', 'pricing', 'providers', 'follow', 'effort', 'conjectures', 'conjectureBounty', 'may-stop', 'counted', 'only', 'rules', 'societies', 'dry-run', 'stub', 'run', 'repeats', 'from-rep', 'k', 'parallel', 'max-tokens', 'think', 'design', 'small-steps', 'show-failures', 'continue', 'free-search-tokens', 'library-search', 'related', 'retry-duplicates', 'free-coordination'];
  const unknown = args.filter((a) => a.startsWith('--') && !KNOWN.includes(a.slice(2)));
  const { checkOptions } = await import('./community.ts');
  const { societyOptions } = await import('./societies.ts');
  const bad = [
    ...unknown.map((a) => `unknown option ${a}`),
    ...(['yes', 'no'].includes(pick('may-stop', 'yes')) ? [] : [`may-stop must be yes or no (got ${pick('may-stop', 'yes')})`]),
    ...(['yes', 'no'].includes(pick('small-steps', 'no')) ? [] : [`small-steps must be yes or no (got ${pick('small-steps', 'no')})`]),
    ...(Number.isInteger(Number(pick('library-search', '60'))) && Number(pick('library-search', '60')) >= 0 ? [] : [`library-search must be a whole number (got ${pick('library-search', '60')})`]),
    ...(pick('free-search-tokens', '100') === 'all' || (/^\d+$/.test(pick('free-search-tokens', '100'))) ? [] : [`free-search-tokens must be a whole number or all (got ${pick('free-search-tokens', '100')})`]),
    ...(/^\d+$/.test(pick('stuck-note', '4')) ? [] : [`stuck-note must be a whole number (got ${pick('stuck-note', '4')})`]),
    ...(!pick('max-size', '') || /^[1-9]\d*$/.test(pick('max-size', '')) ? [] : [`max-size must be a whole number, at least 1 (got ${pick('max-size', '')})`]),
    ...(Number.isInteger(Number(pick('show-failures', '0'))) && Number(pick('show-failures', '0')) >= 0 ? [] : [`show-failures must be a whole number (got ${pick('show-failures', '0')})`]),
    ...[['repeats', '1'], ['from-rep', '1'], ['k', '2']].filter(([n, d]) => !(Number.isInteger(Number(pick(n, d))) && Number(pick(n, d)) >= 1)).map(([n, d]) => `${n} must be a whole number, at least 1 (got ${pick(n, d)})`),
    // --continue cannot carry money-follows-earnings state: refused here, before any setup spends (a mixed run would
    // continue its other setups and then stop at the first one with follow).
    ...(() => { try { return pick('continue', '') && rules.some((r) => (societies.length ? societyOptions(r, { ...base, rules: 'oso' }) : base).follow !== undefined) ? ['--continue does not carry money-follows-earnings state yet: leave out the setups with follow'] : []; } catch { return []; } })(),
    ...(() => { try { return [...new Set(rules.flatMap((r) => checkOptions(societies.length ? societyOptions(r, { ...base, rules: 'oso' }) : { ...base, rules: r })))]; } catch (e) { return [(e as Error).message]; } })(),
  ];
  for (const model of agents) {
    if (model.startsWith('codex:') && !Object.hasOwn(CODEX_PRICES, model.slice(6)) && !(codexGiven?.length === 3 && codexGiven.every((x) => Number.isFinite(x) && x >= 0))) bad.push(`No list price for ${model}: add --codex-price input,cached,output (dollars per million tokens). Listed: ${Object.keys(CODEX_PRICES).join(', ')}`);
  }
  if (bad.length) { console.error(`Not started:\n- ${bad.join('\n- ')}`); process.exit(1); }
  console.log(`${rules.length} communities × ${agents.length} labs × $${base.budget} = $${(rules.length * agents.length * base.budget).toFixed(2)} at most; up to ${base.rounds} rounds.`);
  if (flag('dry-run')) process.exit(0);
  // Models on this machine (`local:<ollama model>`) need no key and cost nothing; see LOCAL_PRICE.
  const isLocal = (m: string) => m.startsWith(LOCAL_PREFIX);
  // Labs on Claude through Claude Code on this machine (`code:haiku`): no key; money is the list cost it reports.
  const isCode = (m: string) => m.startsWith(CODE_PREFIX);
  const isCodex = (m: string) => m.startsWith(CODEX_PREFIX);
  const remote = [...new Set(agents.filter((m) => !isLocal(m) && !isCode(m) && !isCodex(m)))];
  if (!stub && agents.some(isCodex)) {
    try {
      // One call per Codex model before anything is spent: a login that does not offer a model refuses it here.
      for (const m of new Set(agents.filter(isCodex))) await codexChat(m, 'low')('Reply with exactly OK.', [{ role: 'user', content: 'Reply now.' }]);
    } catch (e) {
      console.error(`Not started: ${(e as Error).message}`);
      process.exit(1);
    }
  }
  if (!stub && remote.length && !process.env.OPENROUTER_API_KEY) { console.error('Set OPENROUTER_API_KEY in .env (or use --stub, or local: models).'); process.exit(1); }
  const prices = stub ? null : remote.length ? await listPrices(remote) : {};
  // Budgets count what OpenRouter charged; list prices understate it (about 5x in October 2026), so they are only a fallback.
  // With --pricing reference (the default), at the model's fixed reference price when it has one, so money means the same on any day.
  const price = (m: string, u: { input: number; output: number; cacheRead: number; cacheWrite: number; cost?: number }) => (!prices ? 0.01 : isLocal(m) ? localPrice(u) : isCode(m) ? codePrice(u) : isCodex(m) ? codexPrice(m, u, codexGiven)
    : (base.pricing === 'reference' ? referenceCost(m, u) : null) ?? u.cost ?? (u.input + u.cacheRead) * prices[m].input + u.output * prices[m].output);
  if (!stub && remote.length) {
    // Refuse to start a test the key cannot pay for: running out midway makes the result useless.
    // Only the runs still to do (--from-rep skips the ones done earlier).
    let most = rules.length * agents.length * base.budget * (Number(pick('repeats', '1')) - Number(pick('from-rep', '1')) + 1);
    const left = await creditLeft(process.env.OPENROUTER_API_KEY!);
    // At the reference price, budgets can buy tokens that cost more on the day (2026-11-17: the cheapest company
    // charged about twice DeepSeek's reference price; qr-1-long, 2026-11-27: 1.6 times), so the credit must cover that too.
    // Calls pinned to Baidu alone charged about 0.98 times the reference price (2026-11-27), so 1.2 covers them.
    if (base.pricing === 'reference') most *= base.providers?.length === 1 && base.providers[0] === 'baidu' ? 1.2 : 1.8;
    // Free coordination (searches) is paid on top of the budgets. With the whole search reply free it reached 50-66%
    // of work (qr-4); with only the search line free it is the reply's input tokens, a small part.
    if (base.freeCoordination && base.librarySearch) most *= base.freeSearchTokens === undefined ? 1.7 : 1.3;
    if (left != null && left < most * 1.1) { console.error(`The key has $${left.toFixed(2)} left; this test can spend up to $${most.toFixed(2)}. Add credit first.`); process.exit(1); }
  }
  const id = pick('run', `${stub ? 'stub-' : ''}community-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`);
  if (!stub) stayAwake(`Run ${id}`);
  const repeats = Number(pick('repeats', '1'));
  const chat = (com: import('./community.ts').Community, i: number) => {
    const m = com.opts.agents[i];
    return stub ? referenceAgent(com, i)
      : isCode(m) ? codeChat({ provider: 'local', model: m.slice(CODE_PREFIX.length), effort: base.effort, maxTokens: 32_000 })
      : isCodex(m) ? codexChat(m, com.opts.effortByLab?.[i] ?? base.effort)
      : isLocal(m) ? localChat({ provider: 'local', model: m.slice(LOCAL_PREFIX.length), effort: base.effort, maxTokens: Number(pick('max-tokens', '8000')) })
      : openRouterChat({ provider: 'openrouter', model: m, effort: com.opts.effortByLab?.[i] ?? base.effort, maxTokens: 32_000, providers: base.providers, ...(pick('think', '') ? { thinkTokens: Number(pick('think', '')) } : {}) });
  };
  if (societies.length) {
    // Paired runs: run k of every society before run k + 1 of any, so a stop midway leaves complete pairs.
    const { societyOptions, writeSocieties } = await import('./societies.ts');
    const { readCommunity } = await import('./community.ts');
    const k = Number(pick('k', '2'));
    const opts = { ...base, rules: 'oso' as const, allowGrind: stub };
    const done = [];
    // The plan, so the viewer's Progress page can show runs still waiting.
    writeFileSync(join(LEAN_DIR, 'runs', `${id}.plan.json`), JSON.stringify({ id, societies, repeats, k, startedAt: Date.now(), ...(cfg.effects ? { effects: cfg.effects } : {}) }) + '\n');
    // The comparisons fixed in advance, if the plan names them (added to the plan file before results are read).
    const planEffects = () => (JSON.parse(readFileSync(join(LEAN_DIR, 'runs', `${id}.plan.json`), 'utf8')) as { effects?: import('./societies.ts').Effects }).effects;
    // --parallel: every run not yet done goes at once (a redo of an earlier run included), so they all meet
    // the same provider speed and load. --from-rep N: runs before N were done earlier under the same --run
    // id; they are read, not rerun (one that is missing is run).
    const parallel = flag('parallel'), fromRep = Number(pick('from-rep', '1'));
    const one = async (key: string, rep: number) => {
      const runId = `${id}-r${rep}-${key}`;
      console.log(`\nRun ${rep} of ${repeats}, ${key}:`);
      const log = parallel ? (line: string) => console.log(`[r${rep} ${key}] ${line.trimStart()}`) : console.log;
      const from = pick('continue', '') ? join(LEAN_DIR, 'runs', `${pick('continue', '')}-r${rep}-${key}`) : undefined;
      return { key, rep, runId, result: await runCommunity(societyOptions(key, opts), chat, price, runId, log, undefined, from) };
    };
    const have = (key: string, rep: number) => rep < fromRep && existsSync(join(LEAN_DIR, 'runs', `${id}-r${rep}-${key}`, 'result.json'));
    if (parallel) {
      const jobs = [];
      for (let rep = 1; rep <= repeats; rep++) for (const key of societies) {
        if (have(key, rep)) done.push({ key, rep, runId: `${id}-r${rep}-${key}`, result: readCommunity(`${id}-r${rep}-${key}`) });
        else jobs.push(one(key, rep));
      }
      done.push(...(await Promise.all(jobs)));
      done.sort((a, b) => a.rep - b.rep || societies.indexOf(a.key) - societies.indexOf(b.key));
      writeSocieties(id, done, k, stub ? 'This is a pipeline test: the labs play from the reference proofs.' : String(cfg.design ?? value('design', '')), stub, planEffects());
    }
    for (let rep = 1; rep <= repeats && !parallel; rep++) {
      for (const key of societies) {
        if (have(key, rep)) done.push({ key, rep, runId: `${id}-r${rep}-${key}`, result: readCommunity(`${id}-r${rep}-${key}`) });
        else done.push(await one(key, rep));
      }
      writeSocieties(id, done, k, stub ? 'This is a pipeline test: the labs play from the reference proofs.' : String(cfg.design ?? value('design', '')), stub, planEffects());
    }
    console.log(`\nSummary: results/community/${id}/summary.md`);
    process.exit(0);
  }
  if (repeats > 1) {
    // A series: both communities, run after run, then one summary on the measure fixed in advance.
    const { writeRaceSeries } = await import('./community.ts');
    const pairs = [];
    for (let k = 1; k <= repeats; k++) {
      const out: Record<string, import('./community.ts').CommunityResult> = {};
      for (const r of rules) {
        console.log(`\nRun ${k} of ${repeats}, ${r === 'oso' ? 'OSO' : 'Traditional'} community:`);
        out[r] = await runCommunity({ ...base, rules: r }, chat, price, `${id}-r${k}-${r}`);
      }
      pairs.push({ rep: k, traditional: out.traditional, oso: out.oso });
      writeRaceSeries(id, pairs, String(cfg.design ?? value('design', 'A series of races with the same labs and budget on both sides.')));
    }
    console.log(`\nSummary: results/community/${id}/summary.md`);
    process.exit(0);
  }
  const results = [];
  for (const r of rules) {
    console.log(`\n${r === 'oso' ? 'OSO' : 'Traditional'} community:`);
    const result = await runCommunity({ ...base, rules: r }, chat, price, `${id}-${r}`);
    results.push({ runId: `${id}-${r}`, result });
  }
  const dir = writeCommunityComparison(id, results, stub ? 'This is a pipeline test: the labs play from the reference proofs.' : '', stub);
  console.log(`\nSummary: ${dir}/summary.md`);
  process.exit(0);
}

if (cmd === 'series') {
  if (!arg) throw new Error('usage: npm run pilot -- series <id>');
  const { readCommunity, writeRaceSeries } = await import('./community.ts');
  const { existsSync, readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { LEAN_DIR } = await import('./tasks.ts');
  const pairs = [];
  for (let k = 1; k < 100; k++) {
    const done = (r: string) => existsSync(join(LEAN_DIR, 'runs', `${arg}-r${k}-${r}`, 'result.json'));
    if (!existsSync(join(LEAN_DIR, 'runs', `${arg}-r${k}-traditional`)) && !existsSync(join(LEAN_DIR, 'runs', `${arg}-r${k}-oso`))) break;
    if (done('traditional') && done('oso')) pairs.push({ rep: k, traditional: readCommunity(`${arg}-r${k}-traditional`), oso: readCommunity(`${arg}-r${k}-oso`) });
  }
  if (!pairs.length) throw new Error(`no finished pair of races for ${arg}`);
  const cfgFile = join(LEAN_DIR, 'runs', `${arg}.config.json`);
  const c = existsSync(cfgFile) ? JSON.parse(readFileSync(cfgFile, 'utf8')) as { title?: string; design?: string; question?: string; compare?: string; fixed?: string; caveats?: string[]; primary?: { kind: 'spendTo'; k: number }; invalid?: string } : {};
  const design = { title: c.title, prose: c.design, question: c.question, compare: c.compare, fixed: c.fixed, caveats: c.caveats, primary: c.primary, invalid: c.invalid };
  console.log(`${pairs.length} finished pair(s): ${writeRaceSeries(arg, pairs, design)}/summary.md`);
  process.exit(0);
}

if (cmd === 'compare') {
  const [, id, ...runIds] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
  if (!id || !runIds.length) throw new Error('usage: npm run pilot -- compare <id> <run> <run> ...');
  console.log(`${writeComparison(id, runIds, value('title', 'models compared'))}/summary.md`);
  process.exit(0);
}

if (cmd === 'summary' || cmd === 'world') {
  if (!arg) throw new Error(`usage: npm run pilot -- ${cmd} <run>`);
  const { records, opts } = readRun(arg);
  if (cmd === 'summary') console.log(`${writeSummary(arg, records, opts)}/summary.md`);
  else console.log(Object.values(writeMeasuredWorld(arg, records)).join('\n'));
  process.exit(0);
}

console.log('Usage: npm run pilot -- selftest | calibrate [--dry-run | --stub] [options] | summary <run> | world <run>');
