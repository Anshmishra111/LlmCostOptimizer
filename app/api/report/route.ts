import { randomBytes } from "node:crypto";
import { ipOf, limited } from "../../../lib/guard";
import { saveReport } from "../../../lib/store";
import { MODELS } from "../../../src/data/models";
import { analyseWorkload } from "../../../src/engine/cost";
import { intakeSchema } from "../../../src/intake/schema";

export async function POST(req: Request) {
  if (limited(ipOf(req), "report", 20, 60_000)) return Response.json({ error: "Too many requests" }, { status: 429 });
  const parsed = intakeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid workload" }, { status: 400 });
  const { lines } = parsed.data;
  if (lines.some((l) => !MODELS.some((m) => m.id === l.modelId))) return Response.json({ error: "Unknown model" }, { status: 400 });

  const analysis = analyseWorkload(lines, MODELS);
  const id = randomBytes(6).toString("base64url");
  await saveReport(id, { lines, analysis });
  return Response.json({ id });
}
