const hits = new Map<string, number[]>();

export function ipOf(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

/** true when this ip already used up its allowance for the bucket */
export function limited(ip: string, bucket: string, max: number, windowMs: number): boolean {
  const k = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(k) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return true;
  recent.push(now);
  hits.set(k, recent);
  return false;
}

let day = "";
let used = 0;
/** counts LLM calls per UTC day; false once the cap is reached */
export function underDailyCap(cap: number): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; used = 0; }
  if (used >= cap) return false;
  used += 1;
  return true;
}
