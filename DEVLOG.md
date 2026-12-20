# Dev log

Running technical notes on bugs, decisions, and fixes while building and deploying TokenTrim.

## 2026-12-20 — Local setup and wrong working directory
- `npm install` failed with `ENOENT: open 'C:\Users\anshm\LlmCostOptimizer\package.json'`.
- The actual repo (and `.git`) is nested at `C:\Users\anshm\LlmCostOptimizer\LlmCostOptimizer`. That also explained `git status` returning `not a git repository` from the outer folder.
- Left an empty stray `package-lock.json` in the outer folder (safe to delete).
- `npm run lint` printed a warning about TypeScript `5.9.3` being newer than `@typescript-eslint` v7's supported ceiling (`<5.6.0`). Didn't fail CI, and went away after the `0.2.0` dependency update.

## 2026-12-20 — Failing cost engine test (`4b14650`)
- `src/engine/cost.test.ts` failed: `cheapestQualified(models, "chat", "good_enough")` returned `big` instead of `undefined`.
- Checked `src/engine/cost.ts`: `TIER_RANK` is `{ small: 0, mid: 1, frontier: 2 }` and `MIN_RANK` is `{ cheapest: 0, good_enough: 1, frontier: 2 }`. Filtering `>= need` means a `frontier` model qualifies for `good_enough`.
- The test expectation was wrong, not the engine. Fixed the test to assert `big` for `chat`/`good_enough` and `chat`/`frontier`, `small` for `extraction`/`good_enough`, and `big` for `extraction`/`frontier`.
- Note: the old assertion came back briefly when copying in the `0.2.0` files and got fixed again in `4b14650`.

## 2026-12-20 — SonarCloud Quality Gate fixes (`7e40d09`)
- GitHub Actions CI (`ci / check (push)`) passed in 23s, but SonarCloud failed with `C Security Rating` and `C Reliability Rating` on New Code (15 issues total).
- Root causes and fixes:
  - `.github/workflows/ci.yml` L13: changed `npm install` to `npm ci --ignore-scripts` (fixes both Security warnings).
  - `components/LeadForm.tsx` L24: added explicit `type="submit"` on `<button>`.
  - `src/engine/cost.ts` L94: added initial value `parts[0]` to `parts.reduce(...)`.
  - Accessibility & React maintainability: swapped `role="status"` `<p>` tags for `<output>` (`Calculator.tsx`, `LeadForm.tsx`), replaced `role="img"` on the decorative savings bar with `aria-hidden="true"` (`app/r/[id]/page.tsx`), merged duplicate `cost` imports, marked component props `Readonly<...>`, and replaced `key={i}` with a stable `id` per line in `Calculator.tsx` (deterministic `"line-0"` on initial SSR render to avoid hydration mismatches, stripped before POSTing to `/api/report`) and a deduplicated content-based key in `app/r/[id]/page.tsx`.
- Verified `npm run lint`, `npm run typecheck`, and `npm test` (9/9) all passed before pushing. Both checks turned green.

## 2026-12-20 — Supabase + Render deployment
- Created Supabase project `llm-cost-optimizer` (`reports` and `leads` tables) and enabled RLS on both tables so `leads` isn't publicly readable via the anon/publishable key.
- Supabase now defaults to `sb_secret_...` keys (legacy keys retiring early 2027). Because `lib/store.ts` sends both `apikey` and `Authorization: Bearer ${key}`, I used the legacy `service_role` key so no code change was needed to go live.
  - Follow-up: update `sb()` in `lib/store.ts` to skip `Authorization: Bearer` when the key starts with `sb_secret_`.
- Deployed on Render as a Node Web Service (`https://llm-cost-optimizer-y09t.onrender.com`) instead of Vercel:
  - Build: `npm ci && npm run build`
  - Start: `npm start` (auto-binds to Render's internal `PORT=10000`)
  - Env vars: `NODE_VERSION=20`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, plus later `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_SITE_URL`, and `ANTHROPIC_API_KEY`.
- Render's `npm ci` log showed `20 vulnerabilities (14 moderate, 2 high, 4 critical)` — audit notice only, didn't block build. Didn't run `npm audit fix --force` to avoid breaking Next 14 / ESLint 8.
- Smoke test: submitted default workload on live URL → redirected to `/r/i7-v5oti` (`$140/mo` → `$3/mo`, `$1,648/yr`), confirming Supabase writes/reads work.

## 2026-12-20 — `opengraph-image` 502 fix (`50fefbe`)
- Visiting `/r/i7-v5oti/opengraph-image` on Render returned `HTTP 502`.
- Reproduced locally with `next start`: `next/dist/compiled/@vercel/og/index.node.js:18988` executes:
  `fs.readFileSync(fileURLToPath(join(import.meta.url, "../noto-sans-v27-latin-regular.ttf")))`
  Using `path.join` on a `file://` URL corrupts it and throws `ERR_INVALID_URL` inside the response `ReadableStream`, dropping the connection (502 through Render's proxy).
- Switched `app/r/[id]/opengraph-image.tsx` to `export const runtime = "edge";` (`lib/store.ts` only uses `fetch` and `Map`, so it's Edge-compatible). Also changed `<div>${saved}</div>` to ``<div>{`$${saved}`}</div>`` and typed `params` as `Readonly<...>`.
- Rebuilt (`npm run build`) and verified with `curl --noproxy '*'` against local `next start`: `HTTP 200 | image/png | 22836 bytes`, zero stderr errors.

## Known follow-ups
- `app/api/lead/route.ts`: restrict `reportId` with a base64url regex (e.g. `/^[A-Za-z0-9_-]{8,20}$/`) before interpolating it into the HTML email link.
- `lib/store.ts`: support `sb_secret_...` keys (omit `Authorization: Bearer`) ahead of Supabase's 2027 legacy key retirement.
- Add rate-limit persistence (Redis/Upstash) if moving beyond demo traffic.
