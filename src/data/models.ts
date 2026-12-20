import type { ModelPrice, Tier } from "../engine/types";

const TASKS = ["chat", "extraction", "summarisation", "code", "rag", "agentic"] as const;

/**
 * Provisional tiers: one tier per model class, applied to every task.
 * See MODEL_TIERS.md - per-task placements still need benchmark links.
 */
function classTier(tier: Tier): ModelPrice["tiers"] {
  return Object.fromEntries(TASKS.map((t) => [t, tier]));
}

// Every number below has a matching entry in PRICING_SOURCES.md (checked 2026-12-20).
// Six providers. Google and DeepSeek need a recheck against the live pages before launch (see PRICING_SOURCES.md).
export const MODELS: ModelPrice[] = [
  { id: "gpt-5.5", provider: "OpenAI", inPer1M: 5, outPer1M: 30, cacheReadPer1M: 0.5, batchDiscount: 0.5, tiers: classTier("frontier") },
  { id: "gpt-5.4-mini", provider: "OpenAI", inPer1M: 0.75, outPer1M: 4.5, cacheReadPer1M: 0.075, batchDiscount: 0.5, tiers: classTier("mid") },
  { id: "gpt-5.4-nano", provider: "OpenAI", inPer1M: 0.2, outPer1M: 1.25, cacheReadPer1M: 0.02, batchDiscount: 0.5, tiers: classTier("small") },
  { id: "claude-opus-5-5", provider: "Anthropic", inPer1M: 4, outPer1M: 20, cacheReadPer1M: 0.2, batchDiscount: 0.5, tiers: classTier("frontier") },
  { id: "claude-sonnet-5-5", provider: "Anthropic", inPer1M: 2, outPer1M: 10, cacheReadPer1M: 0.1, batchDiscount: 0.5, tiers: classTier("mid") },
  // Haiku 5.5 price below applies to prompts up to 100k tokens; longer prompts cost 5x more
  { id: "claude-haiku-5-5", provider: "Anthropic", inPer1M: 0.1, outPer1M: 0.5, cacheReadPer1M: 0.01, batchDiscount: 0.5, tiers: classTier("small") },
  // Google: copy of Google's page dated 2026-06-02; newer Flash models exist, recheck the live page
  { id: "gemini-3.1-pro-preview", provider: "Google", inPer1M: 2, outPer1M: 12, cacheReadPer1M: 0.2, batchDiscount: 0.5, tiers: classTier("frontier") },
  { id: "gemini-3.5-flash", provider: "Google", inPer1M: 1.5, outPer1M: 9, cacheReadPer1M: 0.15, batchDiscount: 0.5, tiers: classTier("mid") },
  { id: "gemini-3.1-flash-lite", provider: "Google", inPer1M: 0.25, outPer1M: 1.5, cacheReadPer1M: 0.025, batchDiscount: 0.5, tiers: classTier("small") },
  // Mistral
  { id: "mistral-large-4", provider: "Mistral", inPer1M: 0.7, outPer1M: 2.1, cacheReadPer1M: 0.07, batchDiscount: 0.5, tiers: classTier("frontier") },
  { id: "mistral-small-4", provider: "Mistral", inPer1M: 0.15, outPer1M: 0.6, cacheReadPer1M: 0.015, batchDiscount: 0.5, tiers: classTier("mid") },
  { id: "ministral-3-3b", provider: "Mistral", inPer1M: 0.1, outPer1M: 0.1, batchDiscount: 0.5, tiers: classTier("small") },
  // DeepSeek: peak-hour list prices (off-peak is half). Only two models, so no mid tier.
  { id: "deepseek-v4-pro", provider: "DeepSeek", inPer1M: 1.32, outPer1M: 3.96, cacheReadPer1M: 0.044, tiers: classTier("frontier") },
  { id: "deepseek-v4.1-flash", provider: "DeepSeek", inPer1M: 0.3, outPer1M: 1.2, cacheReadPer1M: 0.006, tiers: classTier("small") },
  // Open-weight Llama served by Groq (no prompt caching listed for these)
  { id: "groq-llama-3.3-70b", provider: "Groq (Llama)", inPer1M: 0.59, outPer1M: 0.79, batchDiscount: 0.5, tiers: classTier("mid") },
  { id: "groq-llama-4-scout", provider: "Groq (Llama)", inPer1M: 0.11, outPer1M: 0.34, batchDiscount: 0.5, tiers: classTier("small") },
  { id: "groq-llama-3.1-8b", provider: "Groq (Llama)", inPer1M: 0.05, outPer1M: 0.08, batchDiscount: 0.5, tiers: classTier("small") },
];
