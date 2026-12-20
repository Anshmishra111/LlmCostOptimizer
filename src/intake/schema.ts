import { z } from "zod";

const share = z.number().min(0).max(1);

export const intakeLineSchema = z.object({
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  inputTokens: z.number().int().positive().max(2_000_000),
  outputTokens: z.number().int().nonnegative().max(500_000),
  task: z.enum(["chat", "extraction", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  repeatedPrefixShare: share,
  batchableShare: share,
  /** names of fields the model guessed instead of reading from the text */
  inferred: z.array(z.string()).default([]),
});

export const intakeSchema = z.object({ lines: z.array(intakeLineSchema).min(1).max(10) });
export type IntakeResult = z.infer<typeof intakeSchema>;

/** Models sometimes wrap JSON in prose or fences. Returns null if nothing valid comes out. */
export function parseIntake(raw: string): IntakeResult | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const parsed = intakeSchema.safeParse(JSON.parse(raw.slice(start, end + 1)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
