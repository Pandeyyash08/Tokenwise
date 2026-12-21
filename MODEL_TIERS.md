# Model Tiers — TokenWise

The `frontier`, `mid`, and `small` labels in `src/lib/pricing/models.ts` are coarse product classifications used to constrain recommendations. They are not provider-defined standards or independent benchmark results. Model quality depends on the task, prompt, context, latency needs, and evaluation method; validate candidates on representative data before switching production traffic.

## Current catalog labels

| Provider | Frontier | Mid | Small |
| --- | --- | --- | --- |
| OpenAI | GPT-4.1 | GPT-4.1 mini | GPT-4.1 nano |
| Anthropic | Claude Opus 4 | Claude Sonnet 4 | Claude Haiku 3.5 |
| Google Gemini | Gemini 2.5 Pro | Gemini 2.5 Flash | Gemini 2.5 Flash-Lite |
| Mistral | Mistral Large | Mistral Medium | Mistral Small |
| DeepSeek | DeepSeek-R1 | DeepSeek-V3 | Not represented |
| Groq-hosted Llama | Not represented | Llama 3.3 70B Versatile | Llama 3.1 8B Instant |

Names and IDs reflect the current catalog and may become outdated. Check official provider documentation before deployment or pricing claims.

## Recommendation constraints in the calculator

- `frontier` quality requirement permits frontier-tier models only.
- `good_enough` permits frontier- and mid-tier models.
- `cheapest` permits frontier-, mid-, and small-tier models.
- Eligible alternatives are ranked by estimated base monthly cost. The engine does not test actual task quality.
- Routing uses a task-specific assumed split and a low-cost small-model target; it is an estimate, not an observed classifier or routing policy.

Before adopting a recommendation, compare candidate outputs on a labeled task set and include quality, latency, reliability, and total provider charges in the decision.
