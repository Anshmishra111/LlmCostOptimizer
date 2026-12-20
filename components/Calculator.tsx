"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Line = {
  id: string;
  modelId: string; requestsPerMonth: number; inputTokens: number; outputTokens: number;
  task: string; quality: string; repeatedPrefixShare: number; batchableShare: number; inferred: string[];
};
const TASKS = ["chat", "extraction", "summarisation", "code", "rag", "agentic"];
const QUALITY: [string, string][] = [["frontier", "Must stay frontier"], ["good_enough", "Good enough is fine"], ["cheapest", "Cheapest that works"]];
const STORE_KEY = "tokentrim:form:v1";

let nextLineId = 1;
const makeId = () => `line-${Date.now()}-${nextLineId++}`;

const blank = (modelId: string, id = makeId()): Line => ({ id, modelId, requestsPerMonth: 10000, inputTokens: 1000, outputTokens: 300,
  task: "chat", quality: "good_enough", repeatedPrefixShare: 0, batchableShare: 0, inferred: [] });

export default function Calculator({ models }: Readonly<{ models: { id: string; provider: string }[] }>) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([blank(models[0]?.id ?? "", "line-0")]);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLines(parsed.map((l: Line) => (l.id ? l : { ...l, id: makeId() })));
        }
      }
    } catch { /* ignore broken storage */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(lines)); } catch { /* storage full or blocked */ }
  }, [lines]);

  const update = (i: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch, inferred: l.inferred.filter((f) => !(f in patch)) } : l)));

  async function runIntake() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
      const data = await res.json();
      if (data.ok) {
        setLines((data.lines as Omit<Line, "id">[]).map((l) => ({ ...l, id: makeId() })));
        setMsg("Check the fields below. Dashed boxes are guesses, please correct them.");
      }
      else setMsg(data.reason);
    } catch { setMsg("AI intake failed. Please fill in the form by hand."); }
    setBusy(false);
  }

  async function submit() {
    setBusy(true); setMsg("");
    const payload = lines.map((l) => ({
      modelId: l.modelId,
      requestsPerMonth: l.requestsPerMonth,
      inputTokens: l.inputTokens,
      outputTokens: l.outputTokens,
      task: l.task,
      quality: l.quality,
      repeatedPrefixShare: l.repeatedPrefixShare,
      batchableShare: l.batchableShare,
      inferred: l.inferred,
    }));
    const res = await fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lines: payload }) });
    const data = await res.json();
    if (res.ok) router.push(`/r/${data.id}`);
    else { setMsg(data.error ?? "Something went wrong"); setBusy(false); }
  }

  const num = (i: number, f: keyof Line, label: string, step = 1) => (
    <div><label htmlFor={`${f}${i}`}>{label}</label>
      <input id={`${f}${i}`} type="number" min={0} step={step} value={lines[i][f] as number}
        className={lines[i].inferred.includes(f) ? "inferred" : ""}
        onChange={(e) => update(i, { [f]: Number(e.target.value) } as Partial<Line>)} /></div>
  );

  return (
    <>
      <div className="card">
        <label htmlFor="intake">Or describe it in your own words</label>
        <textarea id="intake" rows={3} maxLength={800} value={text} onChange={(e) => setText(e.target.value)}
          placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." />
        <p><button type="button" onClick={runIntake} disabled={busy || text.length < 10}>Fill the form for me</button></p>
        {msg && <output className="note" style={{ display: "block", marginTop: 12 }}>{msg}</output>}
      </div>

      {lines.map((l, i) => (
        <fieldset key={l.id} className="card"><legend>Workload line {i + 1}</legend>
          <div className="grid">
            <div><label htmlFor={`m${i}`}>Current model</label>
              <select id={`m${i}`} value={l.modelId} className={l.inferred.includes("modelId") ? "inferred" : ""} onChange={(e) => update(i, { modelId: e.target.value })}>
                {models.map((m) => <option key={m.id} value={m.id}>{m.provider} / {m.id}</option>)}
              </select></div>
            {num(i, "requestsPerMonth", "Requests per month")}
            {num(i, "inputTokens", "Avg input tokens")}
            {num(i, "outputTokens", "Avg output tokens")}
            <div><label htmlFor={`t${i}`}>Task</label>
              <select id={`t${i}`} value={l.task} onChange={(e) => update(i, { task: e.target.value })}>{TASKS.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div><label htmlFor={`q${i}`}>Quality needed</label>
              <select id={`q${i}`} value={l.quality} className={l.inferred.includes("quality") ? "inferred" : ""} onChange={(e) => update(i, { quality: e.target.value })}>
                {QUALITY.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div>
            {num(i, "repeatedPrefixShare", "Repeated prefix share (0-1)", 0.05)}
            {num(i, "batchableShare", "Can wait 24h share (0-1)", 0.05)}
          </div>
          {lines.length > 1 && <p><button type="button" className="ghost" onClick={() => setLines(lines.filter((_, x) => x !== i))}>Remove line</button></p>}
        </fieldset>
      ))}
      <p>
        <button type="button" className="ghost" onClick={() => setLines([...lines, blank(models[0]?.id ?? "")])}>Add another line</button>{" "}
        <button type="button" onClick={submit} disabled={busy || models.length === 0}>Show my savings</button>
      </p>
    </>
  );
}
