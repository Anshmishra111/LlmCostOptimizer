# Model tiers

Status: **provisional**. Right now `src/data/models.ts` uses `classTier(tier)` so every model gets the same tier across all six tasks (`chat`, `extraction`, `summarisation`, `code`, `rag`, `agentic`) based on its class: flagship = `frontier`, mid-size = `mid`, smallest = `small`.

That keeps the first version honest and easy to explain, but it is a judgment call — not a benchmark result. In practice, small models are much more likely to hold up on simple `extraction` or `summarisation` than on `code` or `agentic` tasks.

## Current provisional mapping (matches `src/data/models.ts`)

| Provider | Model ID | Assigned tier (all tasks) | Notes |
|---|---|---|---|
| OpenAI | `gpt-5.5` | `frontier` | Flagship |
| OpenAI | `gpt-5.4-mini` | `mid` | Mid-size |
| OpenAI | `gpt-5.4-nano` | `small` | Smallest |
| Anthropic | `claude-opus-5-5` | `frontier` | Flagship |
| Anthropic | `claude-sonnet-5-5` | `mid` | Mid-size |
| Anthropic | `claude-haiku-5-5` | `small` | Pricing applies up to 100k input tokens |
| Google | `gemini-3.1-pro-preview` | `frontier` | Recheck live Google pricing/models |
| Google | `gemini-3.5-flash` | `mid` | Recheck live Google pricing/models |
| Google | `gemini-3.1-flash-lite` | `small` | Recheck live Google pricing/models |
| Mistral | `mistral-large-4` | `frontier` | Flagship |
| Mistral | `mistral-small-4` | `mid` | Mid-size |
| Mistral | `ministral-3-3b` | `small` | Smallest; no caching listed |
| DeepSeek | `deepseek-v4-pro` | `frontier` | Peak-hour list price; no mid model listed |
| DeepSeek | `deepseek-v4.1-flash` | `small` | Peak-hour list price |
| Groq (Llama) | `groq-llama-3.3-70b` | `mid` | Open-weight, no caching modelled |
| Groq (Llama) | `groq-llama-4-scout` | `small` | Open-weight, no caching modelled |
| Groq (Llama) | `groq-llama-3.1-8b` | `small` | Open-weight, no caching modelled |

## What still needs benchmark backing
Before treating these as final recommendations, add at least one public benchmark or leaderboard link per task type:
- **Chat:** LMArena / general instruction-following leaderboards
- **Code:** SWE-bench or LiveCodeBench
- **Extraction / summarisation:** task-specific evals and provider docs stating intended use
- **RAG / agentic:** tool-calling and long-context reliability benchmarks

Record any placement where I override a leaderboard score and why — especially `small` models on `code` and `agentic` work, and whether `deepseek-v4-pro` / `mistral-large-4` belong alongside OpenAI/Anthropic flagships on every task.
