# Build Log — TokenWise

**Repository:** [Pandeyyash08/Tokenwise](https://github.com/Pandeyyash08/Tokenwise)  
**Live deployment:** [tokenwise-virid.vercel.app](https://tokenwise-virid.vercel.app/)  
**Stack:** Next.js 16, React, TypeScript, Tailwind CSS, Zod, Recharts, Vitest, Gemini, Supabase, Resend, and Vercel.

This log summarizes the implementation milestones. Treat pricing, savings, and deployment claims as estimates unless independently verified; see [PRICING_SOURCES.md](./PRICING_SOURCES.md) for the current catalog caveats.

## Day 1 — Architecture and deterministic cost engine

- Set up the Next.js App Router application, shared TypeScript types, validation schemas, and centralized model catalog.
- Implemented the portfolio cost engine with five sequential optimization levers: model selection, prompt caching, batching, routing, and an assumed committed-capacity discount.
- Added the initial landing page and reusable UI components.
- Kept cost calculations in TypeScript rather than asking an LLM to calculate financial results.

## Day 2 — Intake, reports, and integrations

- Added optional plain-English workload extraction through `POST /api/intake`, with schema validation and a Gemini integration using `gemini-3.5-flash-lite`.
- Built the analyzer, browser-persisted drafts, results view, and shareable report flow.
- Added Supabase-backed report and lead persistence, Resend email delivery, and dynamic report Open Graph images.
- Added per-IP rate limiting and an in-memory daily spend estimate for Gemini intake.

## Debugging notes

- Verify that App Router pages and API handlers live under `src/app/` so Next.js includes them in its route build.
- Keep the GitHub Actions workflow under `.github/workflows/` for GitHub to discover it.
- Model identifiers can be deprecated or unavailable for a particular API account. Keep the intake model configurable in code and verify it against the provider before relying on it.

## Current verification

GitHub Actions is configured to run TypeScript type-checking, ESLint, and Vitest on pushes and pull requests targeting `main`. These checks do not replace integration tests against Gemini, Supabase, or Resend. The local production build should be checked with `npm run build`; this document does not claim that a particular local build was run as part of this documentation update.

## Known gaps

- The pricing catalog entries are marked illustrative and need official-source verification.
- Rate limiting and spend tracking use process memory. They are not shared across instances and the spend figure is an estimate, not a provider bill or guaranteed hard cap.
- Automated integration and end-to-end smoke tests are not currently documented.
