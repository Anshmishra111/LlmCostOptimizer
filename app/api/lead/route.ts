import { z } from "zod";
import { ipOf, limited } from "../../../lib/guard";
import { saveLead } from "../../../lib/store";

const leadSchema = z.object({
  email: z.string().email().max(200),
  company: z.string().max(100).optional(),
  role: z.string().max(100).optional(),
  spendBand: z.string().max(40).optional(),
  reportId: z.string().max(20),
});

export async function POST(req: Request) {
  if (limited(ipOf(req), "lead", 3, 60_000)) return Response.json({ error: "Too many requests" }, { status: 429 });
  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Check your email address" }, { status: 400 });
  const l = parsed.data;

  await saveLead({ email: l.email, company: l.company, role: l.role, spend_band: l.spendBand, report_id: l.reportId });

  const link = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/r/${l.reportId}`;
  if (process.env.RESEND_API_KEY) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: l.email,
        subject: "Your LLM cost report",
        html: `<p>Here is your saved report: <a href="${link}">${link}</a></p>`,
      }),
    }).catch(() => undefined); // the lead is saved either way
  }
  return Response.json({ ok: true });
}
