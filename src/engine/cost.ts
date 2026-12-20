import type { LineResult, LeverStep, ModelPrice, Quality, TaskType, Tier, WorkloadLine } from "./types";

export const COMMITTED_DISCOUNT = 0.2; // Meterline's flat discount, per the brief
export const ROUTED_SHARE = 0.5; // assumption: half of traffic is easy enough for the small model

const TIER_RANK: Record<Tier, number> = { small: 0, mid: 1, frontier: 2 };
const MIN_RANK: Record<Quality, number> = { cheapest: 0, good_enough: 1, frontier: 2 };

interface Part {
  model: ModelPrice;
  share: number; // share of requests handled by this model
}

interface PriceOpts {
  useCache: boolean;
  useBatch: boolean;
}

function blendedPerRequest(m: ModelPrice, line: WorkloadLine, o: PriceOpts, batchShare: number): number {
  const prefix = o.useCache && m.cacheReadPer1M !== undefined ? line.repeatedPrefixShare : 0;
  const cachedIn = line.inputTokens * prefix;
  const freshIn = line.inputTokens - cachedIn;
  const cacheRate = m.cacheReadPer1M ?? m.inPer1M;
  const perReq = (freshIn * m.inPer1M + cachedIn * cacheRate + line.outputTokens * m.outPer1M) / 1e6;
  const batchFrac = o.useBatch ? batchShare : 0;
  return perReq * (1 - batchFrac * (m.batchDiscount ?? 0));
}

function monthlyCost(parts: Part[], line: WorkloadLine, o: PriceOpts): number {
  return parts.reduce(
    (sum, p) => sum + blendedPerRequest(p.model, line, o, line.batchableShare) * line.requestsPerMonth * p.share,
    0,
  );
}

export function cheapestQualified(models: ModelPrice[], task: TaskType, quality: Quality): ModelPrice | undefined {
  const need = MIN_RANK[quality];
  return models
    .filter((m) => m.tiers[task] !== undefined && TIER_RANK[m.tiers[task] as Tier] >= need)
    .sort((a, b) => a.inPer1M + a.outPer1M - (b.inPer1M + b.outPer1M))[0];
}

/**
 * Levers are applied in a fixed order so savings never overlap:
 * 1. downgrade (or routing if no qualified cheaper model) - changes which model we price
 * 2. caching - priced on the model(s) we ended up with, not the old one
 * 3. batch - applied to what is left after caching
 * 4. committed discount - flat percentage on the final total
 */
export function analyseLine(line: WorkloadLine, models: ModelPrice[]): LineResult {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`unknown model: ${line.modelId}`);

  const none: PriceOpts = { useCache: false, useBatch: false };
  const currentMonthly = monthlyCost([{ model: current, share: 1 }], line, none);
  const steps: LeverStep[] = [];
  let running = currentMonthly;
  let parts: Part[] = [{ model: current, share: 1 }];

  const push = (lever: LeverStep["lever"], after: number) => {
    steps.push({ lever, costAfter: after, saved: running - after });
    running = after;
  };

  const target = cheapestQualified(models, line.task, line.quality);
  const targetCost = target ? monthlyCost([{ model: target, share: 1 }], line, none) : Infinity;

  if (target && target.id !== current.id && targetCost < running) {
    parts = [{ model: target, share: 1 }];
    push("downgrade", targetCost);
  } else if (line.quality !== "frontier") {
    const small = cheapestQualified(models, line.task, "cheapest");
    if (small && small.id !== current.id) {
      const mix: Part[] = [
        { model: current, share: 1 - ROUTED_SHARE },
        { model: small, share: ROUTED_SHARE },
      ];
      const mixCost = monthlyCost(mix, line, none);
      if (mixCost < running) {
        parts = mix;
        push("routing", mixCost);
      }
    }
  }

  const cached = monthlyCost(parts, line, { useCache: true, useBatch: false });
  if (cached < running) push("caching", cached);

  const batched = monthlyCost(parts, line, { useCache: true, useBatch: true });
  if (batched < running) push("batch", batched);

  push("committed", running * (1 - COMMITTED_DISCOUNT));

  const main = parts.reduce((a, b) => (b.share > a.share ? b : a), parts[0]);
  return { currentMonthly, steps, optimisedMonthly: running, recommendedModelId: main.model.id };
}

export function analyseWorkload(lines: WorkloadLine[], models: ModelPrice[]) {
  const results = lines.map((l) => analyseLine(l, models));
  const current = results.reduce((s, r) => s + r.currentMonthly, 0);
  const optimised = results.reduce((s, r) => s + r.optimisedMonthly, 0);
  return { results, currentMonthly: current, optimisedMonthly: optimised, annualSavings: (current - optimised) * 12 };
}
