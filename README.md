Deploy Link : https://llm-cost-optimizer-y09t.onrender.com
LLM Cost report and Sending mails : https://llm-cost-optimizer-y09t.onrender.com/r/i7-v5oti



# TokenTrim

TokenTrim is a free web app that shows engineers and founders what their LLM API bill could be. You describe your workload (or write it in plain English), and it works out your cost today, which cheaper models would still meet your quality needs, and how much caching, batch pricing and routing would save. Every report gets a public link with a share preview, so it can be passed to a cofounder or posted.

It is built for the person who picked one frontier model at launch and never revisited it, and it is a lead-generation tool for Meterline (a fictional company that sells discounted committed API capacity).

## What it does

1. **Workload input:** one or more lines, each with model, requests per month, input and output tokens, task type, quality requirement, repeated-prefix share and share that can wait 24 hours. Form state survives a reload.
2. **Plain-English intake:** an LLM turns a description into those fields. The output is validated with zod, guessed values are outlined for review, and any failure falls back to the manual form.
3. **Cost engine:** plain TypeScript, no AI. Levers are applied in a fixed order (downgrade or routing, caching, batch, committed discount) so savings are never double counted.
4. **Results page:** headline numbers, per-line breakdown, top three model options, a chart of what each lever contributes, and honest messages for very large or very small savings.
5. **Lead capture:** email after results, stored in Supabase, with a confirmation email through Resend.
6. **Share link:** public page with email and company removed and a generated Open Graph image showing the savings.

## Quick start

Requires Node 20 or newer.

```bash
git clone https://github.com/Anshmishra111/LlmCostOptimizer.git
cd LlmCostOptimizer
npm install
cp .env.example .env.local     # on Windows: copy .env.example .env.local
npm run dev                    # http://localhost:3000
```

Run the checks:

```bash
npm test            # 9 tests
npm run typecheck
npm run lint
```

With no keys set the app still works: reports are kept in memory and the AI intake box falls back to the manual form.

### Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | Plain-English intake | Server only. Without it intake falls back to the form. |
| `INTAKE_MODEL` | Intake | Defaults to `claude-haiku-5-5`. |
| `INTAKE_DAILY_CAP` | Cost safety | Max LLM calls per day, default 150. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | Storing reports and leads | Server only. Without them data is kept in memory. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Confirmation email | Without them the lead is saved but no email is sent. |
| `NEXT_PUBLIC_SITE_URL` | Links in emails | Your deployed URL. |

### Database

Create two tables in Supabase (SQL editor):

```sql
create table reports (id text primary key, payload jsonb not null, created_at timestamptz default now());
create table leads (id bigserial primary key, email text, company text, role text, spend_band text, report_id text, created_at timestamptz default now());
```

### Deploy

1. Push the repo to GitHub and import it in Vercel.
2. Add the environment variables above (never commit them).
3. Deploy, create a report, and open its link in a private window to check the public page and preview image.
4. Set a spending limit on the LLM key in the provider's console as a second guard.

## Cost and abuse protection

- Per-IP rate limits on the intake, report and lead routes.
- Intake text is limited to 800 characters and the model reply to 800 tokens, with a 15 second timeout.
- A daily cap on LLM calls (`INTAKE_DAILY_CAP`). When it is reached, intake shows a message and the manual form keeps working.
- Limits live in memory, so on serverless they reset on cold starts. See Decisions.

## Project layout

```
src/engine/     cost engine and types (no framework code)
src/intake/     zod schema and parser for LLM output
src/data/       model prices and tiers
lib/            guards, storage, intake prompt
app/            pages, API routes, share page, OG image
components/     calculator and lead form
```

## Decisions

1. **The LLM only does intake, never the maths.** Cost and recommendations are deterministic code so the same input always gives the same answer and can be tested. The cost is a model that might misread a description, which is why every inferred field is shown for review before anything is calculated.
2. **Fixed lever order.** Downgrade (or routing) first, then caching, then batch, then the 20% committed discount, each priced on what is left. Applying caching to a model you've just replaced would overstate savings. The trade-off is that the order decides how savings are attributed to each lever, though the total is not affected by double counting.
3. **Routing assumes 50% of traffic can go to a small model.** It only applies when no cheaper model qualifies for a straight swap and quality isn't "must stay frontier". The split is a guess; a real number needs gateway data, so it is a constant (`ROUTED_SHARE`) that is easy to change.
4. **Rate limits in memory, not Redis.** It keeps the project to one deploy with no extra service. The cost is that limits reset on serverless cold starts and aren't shared across instances. The provider-side spend limit is the hard guarantee. At real traffic this moves to Redis.
5. **Tiers by model class for now.** Flagship is frontier, mid is mid, smallest is small, for every task. This is simple and easy to explain, but it is a judgment, not a benchmark result. `MODEL_TIERS.md` lists what is left to source per task.

## Known limits

- Cache write costs and storage fees are not modelled, so caching savings are slightly optimistic.
- DeepSeek prices use peak hours; Google and Groq numbers should be rechecked against the live pages (see `PRICING_SOURCES.md`).
- Prices change often; each has a source URL and the date it was checked.

## Documentation

`ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`.
