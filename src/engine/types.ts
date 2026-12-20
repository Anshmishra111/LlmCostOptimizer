export type Tier = "small" | "mid" | "frontier";
export type TaskType = "chat" | "extraction" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";

export interface ModelPrice {
  id: string;
  provider: string;
  inPer1M: number;
  outPer1M: number;
  /** price for cached input tokens; undefined = provider has no caching */
  cacheReadPer1M?: number;
  /** fraction taken off when run through the batch API, e.g. 0.5 */
  batchDiscount?: number;
  tiers: Partial<Record<TaskType, Tier>>;
}

export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  /** 0..1 share of input that is an identical prefix across requests */
  repeatedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h */
  batchableShare: number;
}

export type Lever = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface LeverStep {
  lever: Lever;
  costAfter: number;
  saved: number;
}

export interface LineResult {
  currentMonthly: number;
  steps: LeverStep[];
  optimisedMonthly: number;
  recommendedModelId: string;
}
