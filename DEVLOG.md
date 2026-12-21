# Developer Log — TokenWise

A concise record of implementation decisions and follow-up work. Entries describe repository milestones, not user research or production measurements.

## Foundation and cost engine

- Centralized model and provider data in `src/lib/pricing/models.ts`.
- Built the deterministic portfolio calculator in `src/lib/calculations/costEngine.ts`.
- Apply optimization levers sequentially so each lever works from the spend remaining after the previous step.
- Added Vitest coverage for cost calculations and Zod validation.

## Intake and report flow

- Added optional Gemini-based extraction behind `POST /api/intake`; validated input and model output with Zod.
- Kept manual workload entry available so AI intake is optional.
- Persist draft workloads in browser `localStorage`; save reports and private lead records through separate Supabase tables.
- Added Resend delivery for report emails and dynamic Open Graph report images.

## Reliability and security notes

- Intake and lead endpoints use a lightweight in-memory per-IP request limiter.
- Gemini intake has a configurable daily threshold and records a fixed estimated cost after a successful model response.
- Those in-memory controls are suitable only for a single-instance MVP. Concurrent requests and multiple server instances can exceed the intended threshold; use atomic shared storage and provider-side quotas before treating it as a production hard limit.
- Keep API credentials in server-side environment variables, never in browser code or committed files. Rotate credentials if they may have been exposed.

## Follow-up

- Verify and timestamp each model price and discount against official provider documentation.
- Validate model-quality tiers with task-specific evaluation data rather than treating tier labels as universal benchmarks.
- Add integration tests for provider failures and persistence/email behavior.
- Add shared, atomic rate and spend controls before relying on them across multiple instances.
