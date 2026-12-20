# TokenTrim (LlmCostOptimizer)

A free web app for engineers and founders who pay for LLM APIs. Describe your workload (or write it in plain English) and get a cost breakdown, cheaper model options, and savings from caching, batch pricing and routing. Every report has a public share link.

## Run locally
    npm install
    cp .env.example .env.local   # fill in keys, all optional for local dev
    npm run dev                  # http://localhost:3000
    npm test

Without Supabase keys, reports are kept in memory (lost on restart). Without an Anthropic key, plain-English intake falls back to the manual form.

## Deploy
Deploy to Vercel, add the variables from `.env.example`, and create the `reports` and `leads` tables (columns are listed at the top of `lib/store.ts`).

## Abuse protection
Per-IP rate limits on intake, report and lead routes; 800 character intake limit; a daily cap on LLM calls (`INTAKE_DAILY_CAP`). Limits live in memory, so on serverless they reset on cold starts. Move them to Redis or the database before real traffic.
