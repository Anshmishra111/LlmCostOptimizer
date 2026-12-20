import { ImageResponse } from "next/og";
import { loadReport } from "../../../lib/store";

export const runtime = "edge";
export const alt = "LLM cost savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: Readonly<{ params: { id: string } }>) {
  const r = await loadReport(params.id);
  const saved = r ? Math.round(r.analysis.annualSavings).toLocaleString("en-US") : "?";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0b6b4f", color: "#fff" }}>
        <div style={{ fontSize: 36 }}>Could save on LLM costs</div>
        <div style={{ fontSize: 140, fontWeight: 700 }}>{`$${saved}`}</div>
        <div style={{ fontSize: 36 }}>per year. Check yours with TokenTrim.</div>
      </div>
    ),
    size,
  );
}
