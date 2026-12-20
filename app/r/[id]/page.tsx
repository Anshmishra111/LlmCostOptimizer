import { notFound } from "next/navigation";
import LeadForm from "../../../components/LeadForm";
import { loadReport } from "../../../lib/store";
import { MODELS } from "../../../src/data/models";
import { analyseLine, cheapestQualified } from "../../../src/engine/cost";
import type { Lever } from "../../../src/engine/types";

export const dynamic = "force-dynamic";
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const LEVERS: Lever[] = ["downgrade", "routing", "caching", "batch", "committed"];

export async function generateMetadata({ params }: { params: { id: string } }) {
  const r = await loadReport(params.id);
  const saved = r ? usd(r.analysis.annualSavings) : "";
  return {
    title: r ? `Could save ${saved}/year on LLM costs` : "LLM cost report",
    description: "Cost breakdown from TokenTrim, a free LLM cost optimizer.",
    twitter: { card: "summary_large_image" },
  };
}

export default async function Report({ params }: Readonly<{ params: { id: string } }>) {
  const report = await loadReport(params.id);
  if (!report) notFound();
  const { lines, analysis } = report;
  const monthlySaved = analysis.currentMonthly - analysis.optimisedMonthly;

  const totals = LEVERS.map((l) => ({ l, saved: analysis.results.reduce((s, r) => s + (r.steps.find((x) => x.lever === l)?.saved ?? 0), 0) }));
  const maxSaved = Math.max(...totals.map((t) => t.saved), 1);
  const seenLineKeys = new Map<string, number>();
  const keyedLines = lines.map((line, i) => {
    const baseKey = `${line.modelId}-${line.task}-${line.quality}-${line.requestsPerMonth}-${line.inputTokens}-${line.outputTokens}`;
    const count = (seenLineKeys.get(baseKey) ?? 0) + 1;
    seenLineKeys.set(baseKey, count);
    return { line, res: analysis.results[i], key: `${baseKey}-${count}` };
  });

  return (
    <>
      <h1>Your LLM cost report</h1>
      <div className="grid">
        <div className="card"><span className="muted">Spend today</span><div className="big">{usd(analysis.currentMonthly)}/mo</div></div>
        <div className="card"><span className="muted">Optimised</span><div className="big">{usd(analysis.optimisedMonthly)}/mo</div></div>
        <div className="card"><span className="muted">Annual savings</span><div className="big good">{usd(analysis.annualSavings)}</div></div>
      </div>

      {monthlySaved > 1000 && <div className="card"><strong>Your savings are large enough to talk about committed capacity.</strong> Meterline's 20% committed discount is already counted above, and our gateway can route traffic for you. <a href="#save">Book a call</a> after saving your report.</div>}
      {monthlySaved < 50 && <div className="card note">Honest answer: your setup is already efficient. We found under $50/month, so we aren't going to invent more. Leave your email below and we'll tell you when prices drop for your stack.</div>}

      <h2>Where the savings come from</h2>
      <div className="card">
        {totals.map(({ l, saved }) => (
          <div key={l} style={{ margin: "8px 0" }}>
            <div>{l} <span className="muted">{usd(saved)}/mo</span></div>
            <div className="bar" style={{ width: `${(saved / maxSaved) * 100}%` }} aria-hidden="true" />
          </div>
        ))}
        <p className="muted">Levers are applied in this order: downgrade or routing, then caching, then batch, then the 20% committed discount. Each is priced on what the previous step left.</p>
      </div>

      <h2>Per line</h2>
      {keyedLines.map(({ line, res, key }) => {
        const main = res.steps.filter((s) => s.lever !== "committed").map((s) => s.lever).join(" + ") || "committed discount only";
        const options = MODELS.filter((m) => cheapestQualified([m], line.task, line.quality))
          .map((m) => ({ m, cost: analyseLine({ ...line, modelId: m.id }, MODELS).currentMonthly }))
          .sort((a, b) => a.cost - b.cost).slice(0, 3);
        return (
          <div className="card" key={key}>
            <strong>{line.modelId}</strong>: {usd(res.currentMonthly)} to {usd(res.optimisedMonthly)} per month
            <p className="muted">Recommended: {res.recommendedModelId}. Levers used: {main}.</p>
            <table><caption className="muted">Top options for this line</caption><thead><tr><th>Model</th><th>Tier</th><th>Cost/mo</th></tr></thead>
              <tbody>{options.map(({ m, cost }) => (<tr key={m.id}><td>{m.id}</td><td>{m.tiers[line.task as keyof typeof m.tiers]}</td><td>{usd(cost)}</td></tr>))}</tbody></table>
          </div>
        );
      })}

      <h2 id="save">Save this report</h2>
      <div className="card"><LeadForm reportId={params.id} /></div>
      <p className="muted">This page is public and shows models, volumes and savings only. Email and company are never shown here.</p>
    </>
  );
}
