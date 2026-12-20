# Tests

Run everything with `npm test` (plus `npm run typecheck` and `npm run lint`, all run in `.github/workflows/ci.yml`).

## Automated unit tests

| File | Covers |
|---|---|
| `src/engine/cost.test.ts` | current cost calculation, quality tier filter (`cheapestQualified`), frontier lines kept with no downgrade, no double counting of levers (caching priced on recommended model), 20% committed discount applied last, workload annual totals (6 tests) |
| `src/intake/schema.test.ts` | valid intake JSON, out-of-range values, non-JSON fallback (3 tests) |

## Manual checks run on 2026-12-20
- `npm run lint` — passed (0 errors)
- `npm run typecheck` — passed (0 errors)
- `npm test` — 9/9 passed
- `npm run build` — passed (all static and dynamic routes compiled cleanly on Next.js 14.2.35)
- Local `next start` probe after switching OG image to Edge runtime: `GET /r/nonexistent/opengraph-image` → `HTTP 200 | image/png | 22836 bytes`
- Production smoke test on Render (`https://llm-cost-optimizer-y09t.onrender.com`):
  - Landing page loads cleanly in an InPrivate window
  - Submitting default workload redirects to `/r/i7-v5oti` (`$140/mo` → `$3/mo`, `$1,648/yr`) and persists in Supabase
  - GitHub Actions (`ci / check`) and SonarCloud Code Analysis both pass on `main`

## Still to verify manually
- Live `/r/i7-v5oti/opengraph-image` after commit `50fefbe` deploys on Render
- End-to-end lead form → Supabase `leads` row → Resend confirmation email
- Real LLM intake prompts (once Anthropic API credits are added)
