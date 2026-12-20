import { ipOf, limited, underDailyCap } from "../../../lib/guard";
import { intakePrompt, MAX_INTAKE_CHARS } from "../../../lib/prompt";
import { parseIntake } from "../../../src/intake/schema";

const fail = (reason: string, status = 200) => Response.json({ ok: false, reason }, { status });

export async function POST(req: Request) {
  if (limited(ipOf(req), "intake", 5, 60_000)) return fail("Too many tries, please use the manual form.", 429);

  const body = (await req.json().catch(() => ({}))) as { text?: unknown };
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (text.length < 10 || text.length > MAX_INTAKE_CHARS) return fail(`Describe your workload in 10-${MAX_INTAKE_CHARS} characters.`);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  const cap = Number(process.env.INTAKE_DAILY_CAP ?? 150);
  if (!apiKey || !underDailyCap(cap)) return fail("AI intake is unavailable right now. Please fill in the form by hand.");

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.INTAKE_MODEL ?? "claude-haiku-5-5",
        max_tokens: 800,
        system: intakePrompt(),
        messages: [{ role: "user", content: text }],
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return fail("AI intake failed. Please fill in the form by hand.");
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const raw = data.content?.map((c) => c.text ?? "").join("") ?? "";
    const parsed = parseIntake(raw);
    return parsed ? Response.json({ ok: true, lines: parsed.lines }) : fail("Couldn't read that description. Please fill in the form by hand.");
  } catch {
    return fail("AI intake timed out. Please fill in the form by hand.");
  }
}
