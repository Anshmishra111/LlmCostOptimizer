# Pricing sources

Prices are USD per 1M tokens, list price, checked 2026-12-20. Cache write cost is not modelled (the engine only prices cache reads), so caching savings are slightly optimistic for low-reuse prefixes.

## OpenAI
- gpt-5.5: input $5.00 / output $30.00 / cached input $0.50 - https://openai.com/api/pricing/ - checked 2026-12-20
- gpt-5.4-mini: input $0.75 / output $4.50 / cached input $0.075 - https://openai.com/api/pricing/ - checked 2026-12-20
- gpt-5.4-nano: input $0.20 / output $1.25 / cached input $0.02 - https://developers.openai.com/docs/models/gpt-5.4-nano - checked 2026-12-20
- Batch: 50% off standard rates - https://developers.openai.com/api/docs/pricing - checked 2026-12-20

## Anthropic
All from https://platform.claude.com/docs/en/about-claude/pricing - checked 2026-12-20
- claude-opus-5-5: input $4 / output $20 / cache hit $0.20 (5m write $5)
- claude-sonnet-5-5: input $2 / output $10 / cache hit $0.10 (5m write $2.50)
- claude-haiku-5-5: input $0.10 / output $0.50 / cache hit $0.01 for prompts up to 100k tokens (5m write $0.125)
- Batch processing: 50% off input and output (same page, "Batch processing")

## Google Gemini (recheck before launch)
The copy of the page I could read was dated "Last updated 2026-06-02"; search results show newer Flash models (3.6 to 3.8) and price changes starting 2027-01-01, so these may be out of date. All from https://ai.google.dev/gemini-api/docs/pricing - checked 2026-12-20
- gemini-3.1-pro-preview: input $2.00 / output $12.00 / cache read $0.20 (prompts up to 200k)
- gemini-3.5-flash: input $1.50 / output $9.00 / cache read $0.15
- gemini-3.1-flash-lite: input $0.25 / output $1.50 / cache read $0.025
- Batch: 50% off ("Batch API (50% cost reduction)" on the same page). Cache storage fees ($/1M tokens/hour) are not modelled.

## Mistral
https://docs.mistral.ai/inference/pricing - checked 2026-12-20
- mistral-large-4: input $0.70 / output $2.10 / cached input $0.07
- mistral-small-4: input $0.15 / output $0.60 / cached input $0.015
- ministral-3-3b: input $0.10 / output $0.10 (no cached price listed)
- Batch 50% off: https://mistral.ai/pricing/api/ (page text: "Save 50% on batch API requests")

## DeepSeek (recheck before launch)
https://api-docs.deepseek.com/quick_start/pricing - checked 2026-12-20. Prices differ for peak and off-peak hours; I used peak rates (off-peak is half). I only saw fragments of the official page and confirmed the numbers against two articles that cite it, so open the page and verify. Older articles list much lower prices that are no longer current. No batch discount is modelled.
- deepseek-v4-pro (peak): input $1.32 / output $3.96 / cache hit $0.044
- deepseek-v4.1-flash (peak): input $0.30 / output $1.20 / cache hit $0.006

## Open-weight on Groq (Llama)
https://groq.com/pricing - checked 2026-12-20. Per-model numbers came from pages that quote Groq's list, not from a full read of groq.com/pricing, so verify there.
- llama-3.3-70b-versatile: input $0.59 / output $0.79
- llama-4-scout-17b-16e-instruct: input $0.11 / output $0.34
- llama-3.1-8b-instant: input $0.05 / output $0.08
- Batch: 50% off (reported in a Groq pricing summary, verify on the page). No prompt caching modelled.

## Known gaps
Cache write costs and Google's cache storage fees are not in the engine. DeepSeek has no mid-tier model; Mistral Medium 3.5 was left out because it appears to be deprecated.
