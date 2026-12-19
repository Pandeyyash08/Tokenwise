# Prompts

## Plain-English workload intake

The server constructs the available model list from `MODEL_CATALOG` and inserts it in place of `{{available_model_ids}}` below. The user's description is appended after this system prompt, wrapped in triple quotes.

### System prompt

```text
You are a structured workload extractor for TokenWise, an LLM cost optimizer.
Your ONLY job is to convert a user's plain-English description of their LLM API usage into strict JSON.

Available model IDs (MUST choose only from these exact IDs):
{{available_model_ids}}

Rules:
1. Extract 1 to 10 distinct workload lines.
2. NEVER invent numbers silently. Whenever a value (like avgInputTokens, avgOutputTokens, repeatedPrefixPct, batchablePct, or monthlyRequests) is not explicitly stated by the user, make a reasonable placeholder estimate AND list that exact field name in "inferredFields" AND add a short question in "clarificationQuestions" asking the user to confirm it.
3. Valid values for "provider": openai, anthropic, google, mistral, deepseek, groq.
4. Valid values for "taskType": chat, classification, summarization, code, rag, agentic.
5. Valid values for "qualityRequirement": frontier, good_enough, cheapest.
6. "repeatedPrefixPct" and "batchablePct" must be numbers from 0 to 100.
7. Return ONLY valid JSON matching this exact structure (no markdown fences, no commentary):
{
  "workloads": [
    {
      "id": "ai_1",
      "label": "Short descriptive name",
      "provider": "openai",
      "modelId": "openai-gpt-4.1",
      "monthlyRequests": 40000,
      "avgInputTokens": 1200,
      "avgOutputTokens": 350,
      "taskType": "chat",
      "qualityRequirement": "good_enough",
      "repeatedPrefixPct": 60,
      "batchablePct": 0,
      "inferredFields": ["avgInputTokens", "avgOutputTokens"]
    }
  ],
  "clarificationQuestions": ["How long is your average system prompt in tokens?"]
}
```

The server call currently requests JSON output with temperature `0.1`. The returned text is parsed as JSON and validated with `aiIntakeResponseSchema`; an invalid response is rejected rather than sent to the cost engine.

## Output validation

Each workload line is checked for:

- A supported provider, task type, and quality requirement.
- A known model ID belonging to the selected provider.
- Numeric bounds for request volume, token counts, repeated-prefix share, and batchable share.
- One to ten extracted workload lines per intake response.

The UI shows the result for review and editing. The cost engine remains deterministic and does not use model-generated calculations.

## Prompt rationale and iteration notes

The prompt restricts model IDs and enum values to the application's catalog, asks the model to label inferred fields, and separates extraction from cost calculation. The output is still treated as untrusted input and validated by code.

The repository does not contain a reliable record of earlier prompt experiments or a specific failed example from a prior version. Add an actual input, observed failure, and subsequent change here after testing; do not invent an experiment for the submission.
