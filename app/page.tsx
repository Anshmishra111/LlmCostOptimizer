import Calculator from "../components/Calculator";
import { MODELS } from "../src/data/models";

export default function Home() {
  return (
    <>
      <h1>Is your LLM bill bigger than it needs to be?</h1>
      <p className="muted">Describe your workload and see what it costs today, which cheaper models fit, and what caching, batch and routing would save.</p>
      {MODELS.length === 0 && <p className="note">No model prices loaded yet. Fill src/data/models.ts from the official pricing pages.</p>}
      <Calculator models={MODELS.map((m) => ({ id: m.id, provider: m.provider }))} />
    </>
  );
}
