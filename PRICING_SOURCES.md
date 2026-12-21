# Pricing Sources — TokenWise

Model rates are centralized in `src/lib/pricing/models.ts`. The catalog currently marks its entries with `isIllustrative: true`; source URLs and `lastVerified` metadata do **not** mean the displayed figures have been confirmed against current provider terms. Treat cost results as illustrative until each rate and discount is verified.

## Official provider references

| Provider | Catalog entries | Official reference | Catalog status |
| --- | --- | --- | --- |
| OpenAI | GPT-4.1, GPT-4.1 mini, GPT-4.1 nano | [API pricing](https://openai.com/api/pricing/) | Illustrative; verify model availability, cached input, and Batch eligibility |
| Anthropic | Claude Opus 4, Sonnet 4, Haiku 3.5 | [Pricing](https://www.anthropic.com/pricing) | Illustrative; verify prompt-cache read/write and Message Batches terms |
| Google Gemini | Gemini 2.5 Pro, Flash, Flash-Lite | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) | Illustrative; verify context caching and batch terms |
| Mistral | Mistral Large, Medium, Small | [Mistral pricing](https://mistral.ai/pricing/) | Illustrative; verify exact model and endpoint rates |
| DeepSeek | DeepSeek-R1, DeepSeek-V3 | [API pricing](https://api-docs.deepseek.com/quick_start/pricing) | Illustrative; verify cache-hit and cache-miss rates and batch availability |
| Groq | Llama 3.3 70B, Llama 3.1 8B | [Groq pricing](https://groq.com/pricing/) | Illustrative; verify hosted model IDs and current per-token rates |

## Verification checklist

For each catalog model, record the official source page, exact model/version, input and output rates, cache rates and conditions, batch discount and eligibility, currency/unit, region or context-tier distinctions, and the date checked. Confirm that the production calculator uses the same assumptions. Update `isIllustrative` only after review; do not treat a catalog date alone as evidence of verification.

The current cost engine assumes prices are USD per million tokens, applies caching only to the repeated-input share, applies batch discounts to the eligible batchable share, and applies a flat 20% committed-capacity discount to remaining spend. Discounts may not be available together or apply to every model. Those assumptions need provider-specific verification before presenting results as quotes or guaranteed savings.
