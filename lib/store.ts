import type { IntakeResult } from "../src/intake/schema";
import type { analyseWorkload } from "../src/engine/cost";

export interface StoredReport {
  lines: IntakeResult["lines"];
  analysis: ReturnType<typeof analyseWorkload>;
}

const memory = new Map<string, unknown>();
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;

function sb(path: string, init?: RequestInit) {
  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key ?? "", Authorization: `Bearer ${key}`, "content-type": "application/json", ...init?.headers },
  });
}

// tables: reports(id text primary key, payload jsonb, created_at timestamptz default now())
//         leads(id bigserial, email text, company text, role text, spend_band text, report_id text, created_at timestamptz default now())
export async function saveReport(id: string, payload: StoredReport) {
  if (!url) { memory.set(id, payload); return; }
  const r = await sb("reports", { method: "POST", body: JSON.stringify({ id, payload }) });
  if (!r.ok) throw new Error("report insert failed");
}

export async function loadReport(id: string): Promise<StoredReport | null> {
  if (!url) return (memory.get(id) as StoredReport) ?? null;
  const r = await sb(`reports?id=eq.${encodeURIComponent(id)}&select=payload`);
  const rows = (await r.json()) as { payload: StoredReport }[];
  return rows[0]?.payload ?? null;
}

export async function saveLead(lead: Record<string, string | undefined>) {
  if (!url) { memory.set(`lead:${Date.now()}`, lead); return; }
  const r = await sb("leads", { method: "POST", body: JSON.stringify(lead) });
  if (!r.ok) throw new Error("lead insert failed");
}
