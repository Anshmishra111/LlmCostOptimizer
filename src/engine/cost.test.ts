import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload, cheapestQualified } from "./cost";
import type { ModelPrice, WorkloadLine } from "./types";

// fake prices, only for exercising the maths
const big: ModelPrice = { id: "big", provider: "x", inPer1M: 10, outPer1M: 30, cacheReadPer1M: 1, batchDiscount: 0.5,
  tiers: { chat: "frontier", extraction: "frontier" } };
const small: ModelPrice = { id: "small", provider: "x", inPer1M: 0.5, outPer1M: 1.5, cacheReadPer1M: 0.05, batchDiscount: 0.5,
  tiers: { chat: "small", extraction: "mid" } };
const models = [big, small];

const base: WorkloadLine = { modelId: "big", requestsPerMonth: 100_000, inputTokens: 1000, outputTokens: 200,
  task: "extraction", quality: "good_enough", repeatedPrefixShare: 0, batchableShare: 0 };

describe("cost engine", () => {
  it("prices the current model from per-token rates", () => {
    // (1000*10 + 200*30)/1e6 = 0.016 per request
    expect(analyseLine({ ...base, quality: "frontier" }, models).currentMonthly).toBeCloseTo(1600, 2);
  });

  it("only recommends models that meet the quality requirement", () => {
    // for chat only "big" is rated above small, so small must never be picked here
    expect(cheapestQualified(models, "chat", "good_enough")?.id).toBe("big");
    expect(cheapestQualified(models, "chat", "frontier")?.id).toBe("big");
    // for extraction, small is rated mid, so it qualifies for "good enough" but not "frontier"
    expect(cheapestQualified(models, "extraction", "good_enough")?.id).toBe("small");
    expect(cheapestQualified(models, "extraction", "frontier")?.id).toBe("big");
  });

  it("keeps a frontier line on its model and offers no downgrade", () => {
    const r = analyseLine({ ...base, quality: "frontier" }, models);
    expect(r.steps.some((s) => s.lever === "downgrade" || s.lever === "routing")).toBe(false);
  });

  it("does not double count: caching is priced on the recommended model, not the old one", () => {
    const line = { ...base, repeatedPrefixShare: 0.8, batchableShare: 0.5 };
    const r = analyseLine(line, models);
    const saved = r.steps.reduce((s, x) => s + x.saved, 0);
    expect(r.currentMonthly - saved).toBeCloseTo(r.optimisedMonthly, 6);
    expect(r.recommendedModelId).toBe("small");
    // caching on "big" would have saved far more than the whole small-model bill; it must not show up
    const caching = r.steps.find((s) => s.lever === "caching")!;
    expect(caching.saved).toBeLessThan(r.steps[0].costAfter);
  });

  it("applies the 20% committed discount last", () => {
    const r = analyseLine(base, models);
    const last = r.steps[r.steps.length - 1];
    expect(last.lever).toBe("committed");
    expect(last.saved).toBeCloseTo((last.costAfter / 0.8) * 0.2, 6);
  });

  it("sums annual savings across lines", () => {
    const out = analyseWorkload([base, base], models);
    expect(out.annualSavings).toBeCloseTo((out.currentMonthly - out.optimisedMonthly) * 12, 6);
  });
});
