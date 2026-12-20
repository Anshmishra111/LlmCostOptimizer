# Architecture

```mermaid
flowchart LR
  U[Visitor] --> P[Next.js page: form + plain-English box]
  P -- text --> I[/api/intake/]
  I -- guards: rate limit, length, daily cap --> L[LLM]
  L -- JSON --> V[zod validation]
  V -- ok --> P
  V -- fail or timeout --> P
  P -- reviewed lines --> R[/api/report/]
  R --> E[Cost engine - plain TypeScript]
  E --> S[(Supabase: reports)]
  S --> RP[/r/id page + OG image/]
  RP --> LF[/api/lead/]
  LF --> S2[(Supabase: leads)] --> M[Resend email]
```

## Data flow
1. The user types a description or fills the form (form state is kept in localStorage).
2. `/api/intake` checks the IP rate limit and text length, then the daily cap, then calls the LLM. The reply is parsed with zod. If anything fails the user sees a message and the manual form.
3. The user reviews and edits the lines; guessed fields are outlined.
4. `/api/report` validates again, runs the engine, stores the lines and results under a random id.
5. `/r/[id]` renders the report from storage. Email and company are never in this record; they are stored separately in `leads`.

## Why this stack
Next.js gives pages, API routes and OG image generation in one deploy (currently deployed as a Node Web Service on Render; also works on Vercel). The engine is plain TypeScript with no framework imports, so it is unit tested with vitest and the LLM never touches the maths.

The Open Graph image route (`app/r/[id]/opengraph-image.tsx`) runs on the Edge runtime because Next.js 14.2.35's Node `next/og` bundle threw `ERR_INVALID_URL` when resolving its bundled font file and caused a 502 on Render. `lib/store.ts` only uses `fetch`, so it works in both runtimes.

## Security and data separation
`reports` and `leads` in Supabase both have Row Level Security enabled so public anon/publishable keys can't read `leads`. The server talks to Supabase with the server-only `SUPABASE_SERVICE_KEY`. The public `/r/[id]` record never stores email or company.

## Keeping LLM cost and latency bounded
800 character input limit, 800 max output tokens, a small model by default, a 15 second timeout, 5 requests per minute per IP, and a daily call cap (`INTAKE_DAILY_CAP`, default 150). Worst case is roughly cap x cost of one capped call; check this against your model's price so it stays well under $5/day.

## Known limits
Rate limits and the daily counter are in memory, so on serverless they reset on cold starts and are per instance. Fine for a demo; for real traffic use Redis or a database table.

## At 10,000 reports a day
Move the limits to Redis, put a cache in front of `/r/[id]`, generate OG images once and store them, queue lead emails, add database indexes and retention rules, and add monitoring on the LLM spend.
