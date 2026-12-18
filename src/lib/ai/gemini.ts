import { GoogleGenAI } from '@google/genai';
import { MODEL_CATALOG } from '@/lib/pricing/models';
import { aiIntakeResponseSchema } from '@/lib/validation/schemas';
import { recordGeminiSpend } from '@/lib/security/rateLimit';
import type { z } from 'zod';

export type IntakeResult = z.infer<typeof aiIntakeResponseSchema>;

const SYSTEM_PROMPT = `You are a structured workload extractor for TokenWise, an LLM cost optimizer.
Your ONLY job is to convert a user's plain-English description of their LLM API usage into strict JSON.

Available model IDs (MUST choose only from these exact IDs):
${MODEL_CATALOG.map((m) => `- ${m.id} (${m.providerLabel}: ${m.name}, tier: ${m.tier})`).join('\n')}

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
}`;

export async function parseWorkloadWithGemini(description: string): Promise<IntakeResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const ai = new GoogleGenAI({ apiKey });

  // Timeout guard (15 seconds)
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('AI intake request timed out after 15 seconds.')), 15_000)
  );

  const callPromise = ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',

    contents: `${SYSTEM_PROMPT}\n\nUser description:\n"""\n${description}\n"""`,
    config: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const response = await Promise.race([callPromise, timeoutPromise]);
  const text = response.text?.trim();

  // Conservative spend estimate (~$0.002 per intake call) to enforce daily $5 cap
  recordGeminiSpend(0.002);

  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  let parsedJson: unknown;
  try {
    // Strip markdown code fences if the model ever wraps JSON
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    parsedJson = JSON.parse(cleaned);
  } catch {
    throw new Error('AI returned invalid JSON. Please use the manual form below.');
  }

  const validated = aiIntakeResponseSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new Error('AI output failed schema validation. Please use the manual form below.');
  }

  return validated.data;
}
