// A language-model prover: one attempt is a first proof plus up to `repairs` corrections, each sent
// back with Lean's error messages (specification, section 6.2: "an agent proposes a statement and a
// proof, with a few repair turns on Lean's error messages").
import Anthropic from '@anthropic-ai/sdk';
import { execFile, spawn } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { check, type CheckOptions, type CheckResult } from './checker.ts';
import { definitions, opened, type Task } from './tasks.ts';

export interface Usage { input: number; output: number; cacheRead: number; cacheWrite: number; /** Dollars, when the provider reports it. */ cost?: number; /** The company that served the call (OpenRouter sends calls to many). */ provider?: string }
export interface Turn { proof: string | null; check: CheckResult | null; usage: Usage; stop: string }

/** One model call: the conversation so far → the reply's text, the raw content to send back, usage. */
export type Chat = (system: string, messages: { role: 'user' | 'assistant'; content: unknown }[]) =>
  Promise<{ text: string; content: unknown; usage: Usage; stop: string; reasoning?: string }>;

export type Provider = 'anthropic' | 'openrouter' | 'local';
export interface ModelSettings {
  provider: Provider; model: string; effort: 'low' | 'medium' | 'high' | 'max'; maxTokens: number;
  /** At most this many tokens of thinking (OpenRouter), so a reply always has room left for its answer; unset: by effort. */
  thinkTokens?: number;
  /** OpenRouter only: use only companies that cost at most this many times the cheapest one, for our kind of work. Default 2. */
  priceCap?: number;
  /** OpenRouter only: the companies allowed to serve the calls (tags); set, it replaces the price cap. */
  providers?: string[];
}

/** OpenRouter's API; OPENROUTER_URL points it elsewhere (the fault tests use a fake server). */
/** Wait before asking again after a dropped connection or a cut-off reply (shorter in tests). */
const RETRY_MS = Number(process.env.OPENROUTER_RETRY_MS ?? 15_000);
export const OPENROUTER_API = process.env.OPENROUTER_URL ?? 'https://openrouter.ai/api/v1';

/**
 * Dollars this key can still spend: the smaller of the key's own limit and the account's credit. A key can
 * show money left under its limit while the account behind it is empty (2026-11-06: $25 on the key, $0.02 in
 * the account), so both are read. Null if neither is known.
 */
/** What the OpenRouter key has used in all, as OpenRouter counts it (a check on our own totals); null if unknown. */
export async function keyUsage(key: string): Promise<number | null> {
  const r = await fetch(`${OPENROUTER_API}/key`, { headers: { Authorization: `Bearer ${key}` } }).then((x) => x.json()).catch(() => ({})) as { data?: { usage?: number } };
  return typeof r.data?.usage === 'number' ? r.data.usage : null;
}

export async function creditLeft(key: string): Promise<number | null> {
  const get = (path: string) => fetch(`${OPENROUTER_API}${path}`, { headers: { Authorization: `Bearer ${key}` } }).then((r) => r.json()).catch(() => ({})) as Promise<{ data?: Record<string, number | null> }>;
  const [k, c] = await Promise.all([get('/key'), get('/credits')]);
  const left = [k.data?.limit_remaining, c.data?.total_credits != null && c.data?.total_usage != null ? c.data.total_credits - c.data.total_usage : null].filter((x): x is number => typeof x === 'number');
  return left.length ? Math.min(...left) : null;
}

/** Our calls produce about 4 output tokens per input token (race-cheap: 23M out, 5M in), so output price matters most. */
const OUTPUT_PER_INPUT = 4;

/**
 * The companies OpenRouter may use for a model: those that support reasoning and long enough replies,
 * cost at most `cap` times the cheapest for our mix of input and output, cheapest first. Fetched once per model.
 */
const ranked = new Map<string, Promise<{ tag: string; name: string; perM: number }[]>>();
export function companiesFor(model: string, cap: number, maxTokens: number) {
  if (!ranked.has(model)) ranked.set(model, fetch(`${OPENROUTER_API}/models/${model}/endpoints`).then((r) => r.json()).then((d: { data?: { endpoints: { tag: string; provider_name: string; pricing: { prompt: string; completion: string }; supported_parameters?: string[]; max_completion_tokens?: number | null }[] } }) =>
    (d.data?.endpoints ?? []).filter((e) => e.supported_parameters?.includes('reasoning') && (e.max_completion_tokens ?? Infinity) >= maxTokens)
      .map((e) => ({ tag: e.tag, name: e.provider_name, perM: (Number(e.pricing.prompt) + OUTPUT_PER_INPUT * Number(e.pricing.completion)) * 1e6 / (1 + OUTPUT_PER_INPUT) }))
      .sort((a, b) => a.perM - b.perM)).catch(() => []));
  return ranked.get(model)!.then((xs) => xs.filter((x) => x.perM <= cap * (xs[0]?.perM ?? 0)));
}
export const DEFAULT_MODELS: Record<Provider, string> = { anthropic: 'claude-opus-5-5', openrouter: 'anthropic/claude-opus-5.5', local: 'hf.co/mradermacher/Goedel-Prover-V2-8B-GGUF:Q4_K_M' };
export const DEFAULT_MODEL: ModelSettings = { provider: 'anthropic', model: DEFAULT_MODELS.anthropic, effort: 'high', maxTokens: 32_000 };

/** The provider whose key is set: Anthropic first, then OpenRouter. */
export function defaultProvider(): Provider | null {
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.OPENROUTER_API_KEY) return 'openrouter';
  return null;
}

export function chatFor(settings: ModelSettings): Chat {
  return settings.provider === 'openrouter' ? openRouterChat(settings) : settings.provider === 'local' ? localChat(settings) : claudeChat(settings);
}

/** In a community's agent list, a model on this machine is written `local:<ollama model>`. */
export const LOCAL_PREFIX = 'local:';
/** Local calls cost nothing; to give budgets a meaning they are priced as a cheap open model would be served (dollars per million tokens). */
export const LOCAL_PRICE = { input: 0.1, output: 0.4 };
export const localPrice = (u: Usage) => ((u.input + u.cacheRead) * LOCAL_PRICE.input + u.output * LOCAL_PRICE.output) / 1e6;

/**
 * A model on this machine, served by Ollama (for testing at no cost). Streamed, so a long reply
 * doesn't hit fetch's 5-minute wait for the first byte. Its thinking is dropped from the reply when there is an answer.
 */
// By default one local call at a time: labs in a community call in parallel, and two copies of a model's
// working memory do not fit on a 24 GB machine next to Lean and Mathlib.
// LOCAL_PARALLEL lets several calls run at once (1 by default): with Ollama started with OLLAMA_NUM_PARALLEL, one
// copy of the model serves them together, and the total speed rises (M4, 24 GB, 8B prover: 18 tokens/s for one call,
// 82 for 8 at once; 2026-11-17). Each call still needs its own working memory, so long contexts allow fewer.
const LOCAL_PARALLEL = Math.max(1, Number(process.env.LOCAL_PARALLEL ?? 1));
let localRunning = 0;
const localWaiting: (() => void)[] = [];
async function localSlot<T>(f: () => Promise<T>): Promise<T> {
  if (localRunning >= LOCAL_PARALLEL) await new Promise<void>((go) => localWaiting.push(go));
  localRunning++;
  try { return await f(); } finally { localRunning--; localWaiting.shift()?.(); }
}

export function localChat(settings: ModelSettings): Chat {
  const url = process.env.OLLAMA_URL ?? 'http://localhost:11434';
  // A local reply can rightly take half an hour, so there is no overall limit; but if no tokens arrive
  // for LOCAL_IDLE_MS (5 minutes), Ollama is stuck and the call fails instead of waiting forever.
  const idleMs = Number(process.env.LOCAL_IDLE_MS ?? 5 * 60_000);
  const one: Chat = async (system, messages) => {
    const stop = new AbortController();
    let idle = setTimeout(() => stop.abort(), idleMs);
    const alive = () => { clearTimeout(idle); idle = setTimeout(() => stop.abort(), idleMs); };
    try {
    const res = await fetch(`${url}/api/chat`, {
      signal: stop.signal,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: settings.model,
        stream: true,
        keep_alive: '30m',
        // Ollama's default window (4k tokens) is too small for a library and a few repairs.
        options: { num_ctx: Number(process.env.LOCAL_CONTEXT ?? 32_768), num_predict: settings.maxTokens },
        messages: [
          { role: 'system', content: system },
          ...messages.map((m) => ({ role: m.role, content: m.content && typeof m.content === 'object' ? (m.content as { text: string }).text : String(m.content) })),
        ],
      }),
    }).catch((e) => { throw new Error(`Ollama is not reachable at ${url} (start it with: brew services start ollama): ${e.message}`); });
    if (!res.ok || !res.body) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
    let raw = '', thinking = '', buf = '', last: { done_reason?: string; prompt_eval_count?: number; eval_count?: number; error?: string } = {};
    const decoder = new TextDecoder();
    for await (const chunk of res.body) {
      alive();
      buf += decoder.decode(chunk as Uint8Array, { stream: true });
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
        if (!line) continue;
        const j = JSON.parse(line);
        if (j.error) throw new Error(`Ollama: ${j.error}`);
        raw += j.message?.content ?? '';
        thinking += j.message?.thinking ?? '';
        if (j.done) last = j;
      }
    }
    // Ollama splits a reply into thinking and answer; Goedel-Prover often never closes its thinking,
    // so the whole reply, proof included, lands in `thinking`. Then the thinking is the reply.
    const text = raw.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim() || thinking.trim();
    return {
      text,
      content: { text },
      usage: { input: last.prompt_eval_count ?? 0, output: last.eval_count ?? 0, cacheRead: 0, cacheWrite: 0, cost: 0, provider: 'local' },
      stop: last.done_reason === 'length' ? 'length' : (last.done_reason ?? 'stop'),
    };
    } catch (e) {
      if (stop.signal.aborted) throw new Error(`Ollama sent nothing for ${Math.round(idleMs / 1000)} s: stuck`);
      throw e;
    } finally { clearTimeout(idle); }
  };
  return (system, messages) => localSlot(() => one(system, messages));
}

/**
 * OpenRouter's chat API, for any model it serves (Claude, GPT, Gemini, open models). Reasoning is
 * requested at the same effort, and passed back between turns so the model keeps its earlier thinking.
 */
/** Labs on Claude through the Claude Code command on this machine (`code:haiku`, `code:sonnet`, …): the user's own
 *  login, no key. Money is the list cost Claude Code reports for each reply. */
export const CODE_PREFIX = 'code:';
/** A reply's cost: what Claude Code reported. Without it (a part of a reply, priced to split that reply's cost), token
 *  counts at nominal weights, output five times input: only the ratio is used. */
export const codePrice = (u: Usage) => u.cost ?? (u.input + 0.1 * u.cacheRead + 1.25 * u.cacheWrite + 5 * u.output) * 1e-6;
/** One reply from `claude -p`: no tools, nothing saved, our system prompt in place of Claude Code's, run from an empty
 *  folder so no project instructions are added. Headless mode takes one prompt, so the conversation so far (the lab's
 *  earlier replies and Lean's answers this turn) is written out in it. */
export function codeChat(settings: ModelSettings): Chat {
  const cwd = mkdtempSync(join(tmpdir(), 'oso-code-'));
  return (system, messages) => new Promise((resolve, reject) => {
    const text = (c: unknown) => (c && typeof c === 'object' ? (c as { text: string }).text : String(c));
    const prompt = messages.length === 1 ? text(messages[0].content)
      : messages.map((m, k) => (m.role === 'assistant' ? `--- Your earlier reply ---\n${text(m.content)}` : `--- ${k ? 'Answer to it' : 'The task'} ---\n${text(m.content)}`)).join('\n\n') + '\n\nReply to the last answer now.';
    const p = spawn('claude', ['-p', '--model', settings.model, '--system-prompt', system, '--tools', '', '--strict-mcp-config', '--no-session-persistence', '--output-format', 'json'], { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; });
    const timer = setTimeout(() => p.kill(), 20 * 60_000);
    p.on('error', (e) => reject(new Error(`Claude Code could not be started: ${e.message}`)));
    p.on('close', () => {
      clearTimeout(timer);
      let r: { result?: string; is_error?: boolean; stop_reason?: string; total_cost_usd?: number; usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number } };
      try { r = JSON.parse(out); } catch { return reject(new Error(`Claude Code gave no reply: ${(err || out).slice(0, 300)}`)); }
      if (r.is_error) return reject(new Error(`Claude Code: ${String(r.result).slice(0, 300)}`));
      const u = r.usage ?? {};
      resolve({ text: r.result ?? '', content: r.result ?? '', stop: r.stop_reason === 'max_tokens' ? 'length' : 'stop',
        usage: { input: u.input_tokens ?? 0, output: u.output_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0, cost: r.total_cost_usd ?? 0, provider: 'claude-code' } });
    });
    p.stdin.end(prompt);
  });
}

// Labs on OpenAI models through the Codex CLI on this machine (`codex:<model>`, e.g. `codex:gpt-6.2-sol`): no API
// key, the Codex login pays (`codex login`). Any model the login offers works; which ones it offers depends on the
// account (2026-12-03: a ChatGPT login refuses gpt-5.4-mini).
export const CODEX_PREFIX = 'codex:';

/** OpenAI list prices in dollars per million tokens: input, cached input, output (developers.openai.com/api/docs/pricing,
 *  standard tier, prompts up to 272K tokens, read 2026-12-03). For a model not listed here, give its prices with
 *  --codex-price. */
export const CODEX_PRICES: Record<string, [number, number, number]> = {
  'gpt-6.2-sol': [2, 0.1, 10], 'gpt-6.2-astra': [8, 0.4, 40], 'gpt-6.1-terra': [1, 0.05, 5], 'gpt-6.1-sol': [2, 0.1, 10],
  'gpt-6-astra': [10, 1, 50], 'gpt-6-sol': [2, 0.2, 10], 'gpt-6-luna': [0.1, 0.01, 0.5],
  'gpt-5.6-sol': [5, 0.5, 30], 'gpt-5.6-terra': [2, 0.2, 12], 'gpt-5.6-luna': [0.2, 0.02, 1.2],
};

/** List-price work for a Codex lab: budgets count this, so every setup gets the same work whoever pays.
 *  `given` is the --codex-price fallback for models without a listed price. Codex reports cached tokens within
 *  input_tokens; codexChat takes them out of `input`. */
export function codexPrice(model: string, u: Usage, given?: [number, number, number]): number {
  const name = model.slice(CODEX_PREFIX.length), p = Object.hasOwn(CODEX_PRICES, name) ? CODEX_PRICES[name] : given;
  if (!p) throw new Error(`No list price for ${model}: add --codex-price input,cached,output (dollars per million tokens)`);
  return (p[0] * u.input + p[1] * u.cacheRead + p[2] * u.output) * 1e-6;
}

/** Features of the Codex CLI a lab must not have: commands, sub-agents, apps and connectors, browsing, images, the
 *  user's plugins, hooks, goals and skills. Some tools cannot be switched off (codex-cli 0.167 still lists `exec` and
 *  the collaboration tools), so a turn that does anything but answer is also refused below. */
const CODEX_OFF = ['shell_tool', 'unified_exec', 'unified_exec_tty', 'plugins', 'hooks', 'apps', 'browser_use', 'browser_use_external', 'computer_use',
  'multi_agent', 'image_generation', 'goals', 'view_image', 'sleep_tool', 'skill_search', 'tool_suggest', 'in_app_browser', 'code_mode_host',
  'remote_plugin', 'plugin_discovery_prefetch', 'worktrees'];

/**
 * A Codex home for labs that holds the login and nothing else. In the user's own home (~/.codex) the CLI reads
 * AGENTS.md (the user's standing instructions), memories, apps and plugins, and `--ignore-user-config` skips only
 * config.toml: until 2026-12-04 every Codex lab was sent the user's AGENTS.md. The login is a link to the real
 * auth.json; if the CLI replaces the link with a new file (a refreshed login), it is copied back so the user's own
 * Codex stays logged in.
 */
let codexHome: { dir: string; real: string } | undefined;
function labCodexHome() {
  if (!codexHome) {
    const real = join(process.env.CODEX_HOME ?? join(homedir(), '.codex'), 'auth.json');
    if (!existsSync(real)) throw new Error('Codex CLI: not logged in (run `codex login`)');
    const dir = mkdtempSync(join(tmpdir(), 'oso-codex-home-'));
    symlinkSync(real, join(dir, 'auth.json'));
    codexHome = { dir, real };
  }
  return codexHome;
}
function keepLogin() {
  if (!codexHome) return;
  const link = join(codexHome.dir, 'auth.json');
  try {
    if (existsSync(link) && !lstatSync(link).isSymbolicLink()) { copyFileSync(link, codexHome.real); rmSync(link); symlinkSync(codexHome.real, link); }
  } catch { /* another lab's call is doing the same */ }
}

/** What a Codex lab's process may see of this machine's environment: where programs and temporary files are, and
 *  the clean Codex home. Nothing else: the harness's own environment can hold keys (.env is loaded into it). */
const labEnv = (codexHomeDir: string): NodeJS.ProcessEnv => ({
  ...Object.fromEntries(['PATH', 'HOME', 'TMPDIR', 'LANG', 'LC_ALL', 'USER', 'LOGNAME', 'SHELL', 'TERM', 'HTTPS_PROXY', 'HTTP_PROXY', 'NO_PROXY', 'https_proxy', 'http_proxy', 'no_proxy', 'SSL_CERT_FILE'].flatMap((k) => (process.env[k] !== undefined ? [[k, process.env[k]]] : []))),
  CODEX_HOME: codexHomeDir,
});

export function codexChat(model: string, effort: 'low' | 'medium' | 'high'): Chat {
  return (system, messages) => new Promise((resolve, reject) => {
    const cwd = mkdtempSync(join(tmpdir(), 'oso-codex-'));
    const args = [
      '-a', 'never', 'exec', '--json', '--ephemeral', '--ignore-user-config', '--ignore-rules',
      '--skip-git-repo-check', '-s', 'read-only', '-m', model.slice(CODEX_PREFIX.length),
      ...CODEX_OFF.flatMap((feature) => ['--disable', feature]),
      '-c', 'web_search="disabled"', '-c', `model_reasoning_effort="${effort}"`, '-',
    ];
    const home = labCodexHome();
    const child = execFile('codex', args, { cwd, timeout: 20 * 60_000, maxBuffer: 8 * 1024 * 1024, env: labEnv(home.dir) }, (err, stdout, stderr) => {
      rmSync(cwd, { recursive: true, force: true });
      keepLogin();
      if (err) return reject(new Error(`Codex CLI: ${(stderr || stdout || err.message).trim().slice(-400)}`));
      try {
        const events = stdout.trim().split('\n').map((line) => JSON.parse(line));
        const reply = events.findLast((event) => event.type === 'item.completed' && event.item?.type === 'agent_message')?.item.text;
        const usage = events.findLast((event) => event.type === 'turn.completed')?.usage;
        // Anything but an answer (a command, a file change, a tool or app call, a sub-agent) is a lab using a tool.
        if (events.some((event) => event.type === 'item.completed' && !['agent_message', 'reasoning', 'error'].includes(event.item?.type))) {
          throw new Error('the lab used a tool');
        }
        if (typeof reply !== 'string' || !Number.isFinite(usage?.input_tokens) || !Number.isFinite(usage?.output_tokens)) {
          throw new Error('missing reply or token counts');
        }
        const cacheRead = usage.cached_input_tokens ?? 0;
        if (!Number.isFinite(cacheRead) || cacheRead < 0 || cacheRead > usage.input_tokens || usage.input_tokens < 0 || usage.output_tokens < 0) throw new Error('token counts that cannot be right');
        resolve({ text: reply, content: reply, stop: 'stop',
          usage: { input: usage.input_tokens - cacheRead, output: usage.output_tokens, cacheRead, cacheWrite: 0, provider: 'codex-cli' } });
      } catch (e) {
        reject(new Error(`Codex CLI: ${(e as Error).message}`));
      }
    });
    child.stdin?.on('error', () => {});
    child.stdin?.end([
      'Act as the lab described below. Use only the supplied text. Reply in the requested lab format without using tools.',
      system,
      ...messages.map((message) => `${message.role === 'assistant' ? 'Your earlier reply' : 'Harness'}:\n${String(message.content)}`),
    ].join('\n\n'));
  });
}

export function openRouterChat(settings: ModelSettings): Chat {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY is not set');
  return async (system, messages) => {
    const cap = settings.priceCap ?? 2, allowed = settings.providers?.length ? settings.providers.map((tag) => ({ tag, name: tag })) : await companiesFor(settings.model, cap, settings.maxTokens);
    const body = {
      model: settings.model,
      max_tokens: settings.maxTokens,
      reasoning: settings.thinkTokens ? { max_tokens: settings.thinkTokens } : { effort: settings.effort === 'max' ? 'high' : settings.effort },
      usage: { include: true },
      // By default OpenRouter spreads calls across companies; in October 2026 that cost about 5.6x the listed price.
      // Only companies within the cap, cheapest first for our mix of input and output (OpenRouter's own
      // 'price' sort weighs input most); if none of them can serve, the call fails instead of costing more.
      provider: allowed.length ? { order: allowed.map((x) => x.tag), only: allowed.map((x) => x.tag) } : { sort: 'price' },
      messages: [
        { role: 'system', content: system },
        ...messages.map((m) => {
          if (m.role === 'assistant' && m.content && typeof m.content === 'object') {
            const c = m.content as { text: string; reasoning_details?: unknown };
            return { role: 'assistant', content: c.text, ...(c.reasoning_details ? { reasoning_details: c.reasoning_details } : {}) };
          }
          return { role: m.role, content: String(m.content) };
        }),
      ],
    };
    for (let tryNo = 1; ; tryNo++) {
      let res: Response;
      try {
        res = await fetch(`${OPENROUTER_API}/chat/completions`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'X-Title': 'OSO experiment: Lean pilot' },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(15 * 60_000),
        });
      } catch (e) {
        // A dropped connection (network change, sleep, provider reset): wait and try again.
        if (tryNo < 4) { await new Promise((ok) => setTimeout(ok, RETRY_MS * tryNo)); continue; }
        throw e;
      }
      if ((res.status === 429 || res.status >= 500) && tryNo < 4) {
        await new Promise((ok) => setTimeout(ok, 5000 * tryNo));
        continue;
      }
      type Reply = {
        error?: { message: string };
        provider?: string;
        choices?: { message: { content: string | null; reasoning?: string | null; reasoning_details?: { type?: string; text?: string; summary?: string }[] }; finish_reason: string }[];
        usage?: { prompt_tokens: number; completion_tokens: number; prompt_tokens_details?: { cached_tokens?: number }; cost?: number };
      };
      let json: Reply;
      try { json = await res.json() as Reply; } catch (e) {
        // The reply was cut off while arriving ("terminated"): ask again, as for a dropped connection.
        if (tryNo < 4) { await new Promise((ok) => setTimeout(ok, RETRY_MS * tryNo)); continue; }
        throw e;
      }
      if (!res.ok || json.error || !json.choices?.length) throw new Error(`OpenRouter ${res.status}: ${json.error?.message ?? 'no reply'}${res.status === 404 && allowed.length ? ` (none of the companies within the price cap could serve it: ${allowed.map((x) => x.name).join(', ')})` : ''}`);
      const choice = json.choices[0];
      const text = choice.message.content ?? '';
      // The model's thinking, kept so we can see why a lab chose what it did (plain text, or the text of its reasoning parts).
      const reasoning = choice.message.reasoning || (Array.isArray(choice.message.reasoning_details) ? choice.message.reasoning_details.map((r) => r.text ?? r.summary ?? '').join('\n') : '') || undefined;
      const u = json.usage;
      const cached = u?.prompt_tokens_details?.cached_tokens ?? 0;
      return {
        text,
        content: { text, reasoning_details: choice.message.reasoning_details },
        usage: { input: (u?.prompt_tokens ?? 0) - cached, output: u?.completion_tokens ?? 0, cacheRead: cached, cacheWrite: 0, cost: u?.cost, provider: json.provider },
        stop: choice.finish_reason === 'content_filter' ? 'refusal' : choice.finish_reason,
        ...(reasoning ? { reasoning } : {}),
      };
    }
  };
}

export function claudeChat(settings: ModelSettings = DEFAULT_MODEL): Chat {
  const client = new Anthropic();
  return async (system, messages) => {
    const stream = client.beta.messages.stream({
      model: settings.model,
      max_tokens: settings.maxTokens,
      thinking: { type: 'adaptive' },
      output_config: { effort: settings.effort },
      // If the model declines, the API retries on a fallback model.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: messages as Anthropic.Beta.BetaMessageParam[],
    });
    const m = await stream.finalMessage();
    const u = m.usage;
    return {
      text: m.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n'),
      // Sent back whole, so the model's earlier reasoning stays in the conversation.
      content: m.content,
      usage: { input: u.input_tokens, output: u.output_tokens, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0 },
      stop: m.stop_reason ?? 'unknown',
    };
  };
}

export function systemPrompt(allowGrind: boolean): string {
  return `You are a research agent proving theorems in Lean 4 (version 4.35.0). Only Lean's core library is available: there is no Mathlib. Core lemmas (about Nat, Int, List, Nat.gcd, …) and tactics such as simp, omega, decide, induction, cases and rw may be used freely.

The definitions every theorem is about:

\`\`\`lean
${definitions().trim()}
\`\`\`

Rules:
- Prove exactly the statement you are given. You may cite the theorems in your library by their full names; no other theorems of this project exist for you.
- Not allowed: sorry, admit, native_decide${allowGrind ? '' : ', grind'}, search tactics (exact?, apply?, …), commands (#eval, run_cmd, …), set_option, and new top-level declarations. Use \`have\` for helper facts inside the proof.
- For a proof by recursion, the theorem's own name is \`attempt\`.

Reply with your proof in one \`\`\`lean code block: the text that completes the declaration shown, starting with \`:=\` (for example \`:= by\` followed by tactics) or with \`|\` match arms. Do not repeat the statement.`;
}

export function taskPrompt(task: Pick<Task, 'ns' | 'signature'>, library: CheckOptions['library']): string {
  const lib = library.length
    ? `Your library (theorems proved earlier, which you may cite):\n\n\`\`\`lean\n${library.map((l) => `theorem ${l.name} ${l.signature}`).join('\n\n')}\n\`\`\``
    : 'Your library is empty: there are no earlier theorems to cite.';
  return `${lib}\n\nProve this, inside \`namespace ${task.ns}\`${task.ns === 'OSO' ? ` with \`open ${opened()}\`` : ''}:\n\n\`\`\`lean\ntheorem attempt ${task.signature}\n\`\`\``;
}

export function extractProof(text: string): string | null {
  const blocks = [...text.matchAll(/```(?:lean4?|)\s*\n([\s\S]*?)```/g)].map((m) => m[1].replace(/\s+$/, ''));
  if (!blocks.length) return null;
  let proof = blocks[blocks.length - 1];
  // Tolerate a repeated statement: keep what follows it.
  const head = /^\s*theorem\s+attempt\b[\s\S]*?(:=|\n\s*\|)/.exec(proof);
  if (head) proof = proof.slice(head.index + head[0].length - head[1].length).replace(/^\n/, '');
  return proof;
}

export interface AttemptResult { ok: boolean; turns: Turn[]; uses: string[]; failure?: string }

/** One attempt: a proof, then repairs on Lean's errors until it passes or the repairs run out. */
export async function attempt(task: Task, library: CheckOptions['library'], chat: Chat, { repairs = 3, allowGrind = false, onTurn = (_: Turn) => {} } = {}): Promise<AttemptResult> {
  const system = systemPrompt(allowGrind);
  const messages: { role: 'user' | 'assistant'; content: unknown }[] = [{ role: 'user', content: taskPrompt(task, library) }];
  const turns: Turn[] = [];
  for (let k = 0; k <= repairs; k++) {
    const reply = await chat(system, messages);
    if (reply.stop === 'refusal') {
      turns.push({ proof: null, check: null, usage: reply.usage, stop: reply.stop });
      return { ok: false, turns, uses: [], failure: 'refusal' };
    }
    const proof = extractProof(reply.text);
    const result = proof ? await check(task, proof, { library, allowGrind }) : null;
    turns.push({ proof, check: result, usage: reply.usage, stop: reply.stop });
    onTurn(turns[turns.length - 1]);
    if (result?.ok) return { ok: true, turns, uses: result.uses };
    messages.push({ role: 'assistant', content: reply.content });
    const feedback = !proof
      ? reply.stop === 'length' || reply.stop === 'max_tokens'
        ? 'Your reply was cut off by the length limit before it reached a proof. Think less, and send the proof.'
        : 'Your reply had no ```lean code block with a proof.'
      : `Lean rejected the proof:\n\n${result!.errors.join('\n\n').slice(0, 6000)}`;
    messages.push({ role: 'user', content: `${feedback}\n\nSend a corrected proof in one \`\`\`lean code block.` });
  }
  return { ok: false, turns, uses: [], failure: 'repairs exhausted' };
}
