# Tests

Run everything with `npm test`.

| File | Covers |
|---|---|
| src/engine/cost.test.ts | current cost, quality tier filter, frontier lines kept, no double counting of levers, committed discount order, workload totals (6 tests) |
| src/intake/schema.test.ts | valid intake JSON, out-of-range values, non-JSON fallback (3 tests) |
