# Build log

## Day 1 — 2026-12-20
**Hours worked:** ~5 (afternoon and evening, broken up across setup, fixes, and deploy)

**Shipped today:**
- Got the repo running locally after realising I'd opened the outer folder (`LlmCostOptimizer`) while the actual project and `.git` sat one level deeper inside `LlmCostOptimizer/LlmCostOptimizer`.
- Fixed the failing unit test in `src/engine/cost.test.ts` (`cheapestQualified(models, "chat", "good_enough")` returned `big`, not `undefined`) and got all 9 tests, `typecheck`, and `lint` green.
- Split the initial commit history into 18 small commits on `main` (`858ad3f` through `83cc115`) covering CI, engine types, cost engine, tests, intake schema, Next.js 14 app config, helpers, API routes, UI components, share page, and docs. Added `*.tsbuildinfo` to `.gitignore`.
- Fixed the `cost.test.ts` regression that slipped back in when the `0.2.0` files were copied over (`4b14650`).
- Cleared all 15 SonarCloud issues (`7e40d09`) so both CI and SonarCloud went green on GitHub:
  - Security (2): switched `npm install` to `npm ci --ignore-scripts` in `.github/workflows/ci.yml`.
  - Reliability (2): added `type="submit"` to the submit button in `components/LeadForm.tsx` and an initial value (`parts[0]`) to `parts.reduce(...)` in `src/engine/cost.ts`.
  - Maintainability (11): merged duplicate `cost` imports, replaced `role="img"` / `role="status"` with `aria-hidden="true"` and `<output>`, switched list keys off raw array index (`key={i}`), and marked component props `Readonly<...>`.
- Set up Supabase (`llm-cost-optimizer` project), created the `reports` and `leads` tables, and turned on Row Level Security on both.
- Deployed the Next.js 14 app as a Render Web Service (`https://llm-cost-optimizer-y09t.onrender.com`) on Node `20.20.2` using `npm ci && npm run build` and `npm start`. Created a test report (`/r/i7-v5oti`) and confirmed it saved and reloaded from Supabase.
- Caught a `502` on `/r/i7-v5oti/opengraph-image`, traced it to a Next.js 14.2.35 `next/og` Node runtime bug (`ERR_INVALID_URL` on `noto-sans-v27-latin-regular.ttf`), switched `app/r/[id]/opengraph-image.tsx` to `runtime = "edge"`, verified `HTTP 200 | image/png | 22836 bytes` locally, and pushed the fix (`50fefbe`).
- Generated a Resend API key and wired `RESEND_API_KEY`, `EMAIL_FROM`, and `NEXT_PUBLIC_SITE_URL` in Render. Created an Anthropic key (account balance is `$0` on evaluation access, so AI intake still falls back cleanly to the manual form until credits are added).
- Updated `README.md` (`9e368e6`).

**Learned:**
- SonarCloud ran automatically through the GitHub App even without a `sonar-project.properties` file. Changing `.github` wouldn't have fixed the red X — checking the actual issue list made it straightforward to clear all 15 in one commit.
- On Render's free tier, `next start` binds to internal port `10000` automatically; you don't need to set `PORT` manually. Setting `NODE_VERSION=20` kept it aligned with CI even though my local machine runs Node `v24.15.0`.
- Supabase's newer projects show `sb_secret_...` keys alongside a banner saying legacy keys retire in early 2027. Since `lib/store.ts` sends `Authorization: Bearer ${key}`, I used the legacy `service_role` key for now.
- Always click the generated `/opengraph-image` link after deploying — the report page itself worked fine while the OG route was throwing a `502`.

**Stuck on / still to do:**
- Test the Resend confirmation email end-to-end with `anshmishra75436@gmail.com` (`onboarding@resend.dev` only delivers to the account owner until a custom domain is verified).
- Verify `/r/i7-v5oti/opengraph-image` on the live Render URL once `50fefbe` finishes redeploying.
- Replace the provisional class-based model tiers in `MODEL_TIERS.md` with per-task benchmark links, and recheck the Google, DeepSeek, and Groq rows in `PRICING_SOURCES.md`.
- Run real prompts against the Anthropic intake endpoint (once funded) and record actual failures/fixes in `PROMPTS.md` and `RETRO.md`.
- Do the three real customer conversations and write them up in `CUSTOMER_CONVERSATIONS.md`.
- Fill in my own 1-10 self-ratings in `RETRO.md`.

**Tomorrow:**
- Run through the real intake prompt tests, verify the live OG image and Resend email, and update `lib/store.ts` if I want to switch from the legacy `service_role` key to the newer `sb_secret_` key.
