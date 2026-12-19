# Architecture

## System overview

```mermaid
flowchart TD
  Visitor[Visitor browser]
  UI[Next.js App Router UI]
  Local[Browser localStorage]
  Engine[Deterministic cost engine]
  Intake[POST /api/intake]
  Reports[POST /api/reports]
  Leads[POST /api/leads]
  Gemini[Gemini API]
  Supabase[(Supabase)]
  Resend[Resend]
  Public[Public report URL and Open Graph image]

  Visitor --> UI
  UI <--> Local
  UI --> Engine
  UI --> Intake
  Intake --> Gemini
  Gemini --> Intake
  Intake --> UI
  UI --> Reports
  Reports --> Engine
  Reports --> Supabase
  Supabase --> Public
  UI --> Leads
  Leads --> Supabase
  Leads --> Resend
```

## Request and data flow

1. The analyzer stores draft workload rows in browser `localStorage` through `useWorkloads`. No account is required.
2. Manual input is calculated by `calculatePortfolio` in `src/lib/calculations/costEngine.ts`. Plain-English input is sent to `POST /api/intake`.
3. The intake route validates the description length and rate-limits the request, then calls Gemini through `src/lib/ai/gemini.ts`. The response is parsed and validated by Zod before the UI displays it for review. AI does not calculate costs.
4. The results page calculates the savings locally. When a visitor saves a report, `POST /api/reports` validates the workloads and recalculates the portfolio on the server before writing the report to Supabase.
5. The public report page and its Open Graph image read report fields from Supabase. The public page selects report data only; the lead route writes contact fields to the separate `leads` table and sends the report link through Resend.

## Stack

- Next.js App Router, React, TypeScript, and Tailwind CSS
- Zod for request and model-output validation
- Gemini for plain-English workload extraction
- Supabase for saved reports and lead records
- Resend for transactional report email
- Vitest and ESLint for local verification; GitHub Actions runs type-checking, lint, and tests

## Cost, latency, and abuse controls

- AI intake input is limited to 2,000 characters in the request schema.
- Gemini calls have a 15-second timeout.
- The current code sets a 10-requests-per-minute per-IP limit and a default `$5` daily Gemini threshold.
- **Important deployment limitation:** both counters are in process memory, and the spend amount is recorded after a successful model response using a fixed estimate. Vercel can run multiple independent instances, so this is not a reliable global or hard spend cap. Before treating the deployed app as production-safe, move rate-limit and spend reservations to shared persistent storage with atomic updates, reserve conservatively before calling Gemini, and configure provider-side quotas where available.
- The application has a manual-input path when AI intake is unavailable.

## Pricing and recommendation limitations

The model catalog currently marks price values as illustrative. The displayed amounts must not be presented as verified provider pricing until every model price, cache price, and batch discount has been checked against its official source and recorded with a date in `PRICING_SOURCES.md`. Model-quality tiers also need evidence and task-specific caveats in `MODEL_TIERS.md`.

## Scaling to 10,000 reports per day

The current app is an MVP. At this volume I would:

1. Move rate limiting and daily spend reservations to an atomic shared store such as Postgres or Redis.
2. Add indexes and retention rules for report lookup, and monitor database query latency.
3. Queue transactional email delivery and retry it independently from report creation.
4. Add request IDs, structured error logging, and dashboards for intake failures, report creation, and cost.
5. Load-test the full report flow and set explicit database, provider, and application quotas.

These are proposed changes, not capabilities currently implemented.
