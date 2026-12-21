# Project Retrospective — TokenWise

## What is working well

- **Separation of responsibilities:** Gemini extracts workload fields; the TypeScript cost engine computes the displayed estimates.
- **Reviewable AI output:** Extracted workload rows are validated and presented for user review rather than silently treated as confirmed billing data.
- **Optional AI path:** Manual entry keeps the core analyzer usable without an AI request.
- **Focused automated tests:** Existing unit tests cover important calculation and validation behavior.

## Friction and risks

- **Framework routing conventions matter:** Files outside the expected App Router and GitHub workflow folders are not discovered as routes or CI jobs.
- **Provider model availability changes:** A model name or account entitlement can change independently of the application, so the intake integration needs ongoing checks and clear fallback behavior.
- **Pricing and quality evidence are incomplete:** The catalog's values are marked illustrative, and model tiers are product heuristics rather than benchmark results.
- **In-memory controls do not scale across instances:** Rate-limit and spend state is process-local, and the fixed spend estimate is not a guaranteed provider cost ceiling.

## What to improve next

1. Replace illustrative price data with reviewed, dated official-source values and document discount eligibility.
2. Move intake rate and spend reservation to atomic shared storage and configure provider-side quotas.
3. Add integration tests for Gemini, Supabase, and Resend failure paths.
4. Evaluate model recommendations against representative tasks and quality requirements.
5. Add privacy-conscious product analytics only after defining consent, retention, and data-minimization requirements.
