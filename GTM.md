# Go-to-market

> Draft. The numbers are assumptions, not data. Replace them with what your three customer conversations tell you.

## Target user
A founding engineer, staff engineer or CTO at a seed to Series A software company (5 to 30 engineers) that shipped an LLM feature in the last year and now pays $2,000 to $30,000 a month in API bills. They chose one frontier model at launch and haven't revisited it. Not "AI startups" in general: the person who gets the invoice and also writes the code.

## The moment they need it
The monthly bill jumped, a finance person or cofounder asks "why is OpenAI our third biggest cost?", or a new feature (a nightly job, a long system prompt) just multiplied token use. They search for things like "reduce OpenAI API cost", "LLM cost calculator", "is prompt caching worth it", "gpt-5 mini vs gpt-5 for classification".

## Where they are
- Hacker News (Show HN, and the comments on API price-change posts)
- Reddit: r/LocalLLaMA, r/ChatGPTCoding, r/SaaS
- X: AI engineering accounts and lists, replies under posts about price changes or model launches
- Discord and Slack communities for LangChain, LlamaIndex and AI engineering meetups
- Newsletters that cover AI engineering; pitch a short "we found $X of savings in 40 real workloads" item

## First 100 users in 30 days, no paid budget
1. Week 1: launch on Show HN with the tool itself plus one honest finding ("most workloads we looked at could cut spend by X% just by turning on caching"). Be present in comments all day. Target: 30 to 40 of the 100.
2. Week 1 to 4: reply to people complaining about API bills on X and Reddit with a link to their own report, not the homepage. Target: 5 a day for 20 days, expecting ~1 in 4 to use it, so about 25.
3. Week 2: post a teardown on X using one anonymised public report: "a support bot on a frontier model, here is where the savings came from". Target: 15.
4. Week 2 to 3: DM 40 people who recently posted about LLM costs and offer to run a report with them live. Expect about 10 to reply.
5. Week 3: submit to AI tool directories and newsletters. Target: 10.

## A channel only Meterline can use
Meterline's routing gateway sees real request data. With customers' permission, publish a monthly "LLM price and savings index" built from aggregate, anonymised gateway traffic (average share of requests that could go to a small model, real cache hit rates). Nobody else has that data, it makes the tool's assumptions more credible, and it is link-worthy content. A second use: offer a "re-run this report on your real traffic" step that runs the gateway in shadow mode and replaces guessed numbers with measured ones.

## What good week-1 numbers look like (targets)
- 1,500 visits and 400 completed reports
- 25% of reports opened by someone other than the creator (the share loop works)
- 8% of reports leave an email, so about 30 leads
- 15% of reports over $1,000/month in savings
- 2 to 3 calls booked, and the intake AI falling back to manual in under 10% of tries
