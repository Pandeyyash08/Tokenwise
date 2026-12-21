# Landing Copy — TokenWise

Copy direction based on the current product. Estimates should not be described as guaranteed savings, and catalog pricing should remain clearly qualified until verified.

## Hero

- **Headline:** Understand and Optimize Your LLM API Costs.
- **Subheadline:** Enter your workloads manually or draft them in plain English. Compare estimated costs and optimization scenarios across six providers with deterministic calculations and no login required.
- **Primary CTA:** Analyze My AI Costs → `/analyzer`
- **Secondary CTA:** See How It Works → `#how-it-works`
- **Qualification:** Results depend on the workload details and pricing assumptions you provide. Verify current provider rates and test model quality before making changes.

## Value propositions

1. **AI-assisted entry, deterministic calculations.** Optional Gemini intake drafts structured workload rows. Review its assumptions; the TypeScript calculator computes the cost estimate.
2. **Sequential scenarios.** Explore model changes, caching, batching, routing, and an assumed committed-capacity discount without stacking each lever on the original baseline.
3. **Manual entry remains available.** Use the analyzer without AI intake.
4. **Shareable reports.** Save and share a report when the required persistence services are configured. Contact details are handled separately from public report data.

## FAQ copy direction

- **Does AI calculate my savings?** No. AI can help draft workload inputs; the cost calculations run in the application.
- **Are the results guaranteed?** No. They are estimates based on entered usage and catalog assumptions. Check current provider pricing and validate recommendations against your actual workloads.
- **Do I need AI intake?** No. You can enter workload details manually.
- **Are committed-capacity savings guaranteed?** No. The calculator currently models an assumed 20% reduction. Actual programs and eligibility vary by provider and agreement.
- **Is my information stored?** Drafts are stored in browser `localStorage`. Saved report and lead data use separate Supabase tables; review the deployed privacy policy and configuration before entering sensitive information.
