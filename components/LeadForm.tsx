"use client";
import { useState } from "react";

export default function LeadForm({ reportId }: Readonly<{ reportId: string }>) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ reportId, email: f.get("email"), company: f.get("company") || undefined, role: f.get("role") || undefined, spendBand: f.get("spendBand") || undefined }) });
    setState(res.ok ? "done" : "error");
  }

  if (state === "done") return <output className="good" style={{ display: "block" }}>Saved. Check your inbox for the link.</output>;
  return (
    <form onSubmit={onSubmit} className="grid">
      <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required /></div>
      <div><label htmlFor="company">Company (optional)</label><input id="company" name="company" /></div>
      <div><label htmlFor="role">Role (optional)</label><input id="role" name="role" /></div>
      <div><label htmlFor="spendBand">Monthly LLM spend</label>
        <select id="spendBand" name="spendBand"><option value="">Prefer not to say</option><option>under $500</option><option>$500-$5k</option><option>$5k-$50k</option><option>over $50k</option></select></div>
      <div><button type="submit" disabled={state === "sending"}>Save report</button></div>
      {state === "error" && <p role="alert">Couldn't save that, check the email and try again.</p>}
    </form>
  );
}
