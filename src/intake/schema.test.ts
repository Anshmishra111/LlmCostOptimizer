import { describe, expect, it } from "vitest";
import { parseIntake } from "./schema";

const good = { lines: [{ modelId: "big", requestsPerMonth: 40000, inputTokens: 3000, outputTokens: 300,
  task: "chat", quality: "good_enough", repeatedPrefixShare: 0.6, batchableShare: 0, inferred: ["inputTokens"] }] };

describe("intake validation", () => {
  it("accepts valid JSON, even when wrapped in prose", () => {
    expect(parseIntake("Sure! " + JSON.stringify(good))?.lines).toHaveLength(1);
  });
  it("rejects out-of-range shares and unknown tasks", () => {
    const bad = { lines: [{ ...good.lines[0], repeatedPrefixShare: 1.4 }] };
    expect(parseIntake(JSON.stringify(bad))).toBeNull();
    expect(parseIntake(JSON.stringify({ lines: [{ ...good.lines[0], task: "poetry" }] }))).toBeNull();
  });
  it("returns null for non-JSON output so the form can fall back to manual", () => {
    expect(parseIntake("I could not understand that")).toBeNull();
  });
});
