# Tests

Run the automated unit tests with:

```powershell
npm test
```

## Cost engine

`src/lib/calculations/costEngine.test.ts` contains six tests:

1. Calculates input and output token cost from per-million prices.
2. Checks that sequential lever savings sum to total savings and do not double-count.
3. Keeps a frontier-tier model when the workload requires frontier quality.
4. Returns zero caching savings when the repeated-prefix share is zero.
5. Returns zero batch savings when the batchable share is zero.
6. Aggregates multiple workload lines into monthly and annual portfolio totals.

## Validation

`src/lib/validation/schemas.test.ts` contains five tests:

1. Accepts a valid AI intake response.
2. Rejects malformed intake data, including an invalid provider and negative request count.
3. Rejects a model ID not present in the supported catalog.
4. Rejects a model whose provider does not match the selected provider.
5. Rejects an invalid lead email and accepts a valid one.

## Other checks

The GitHub Actions workflow runs the following checks on pushes and pull requests targeting `main`:

```powershell
npx tsc --noEmit
npm run lint
npm test
```

The production build can be checked locally with `npm run build`. There are not yet automated integration tests for the Supabase, Gemini, or Resend endpoints.
