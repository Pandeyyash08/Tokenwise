import { describe, it, expect } from 'vitest';
import { aiIntakeResponseSchema, leadCaptureSchema } from './schemas';

describe('Zod validation schemas', () => {
  it('1. accepts a valid AI intake JSON payload', () => {
    const parsed = aiIntakeResponseSchema.safeParse({
      workloads: [
        {
          id: 'w1',
          label: 'Customer support bot',
          provider: 'openai',
          modelId: 'openai-gpt-4.1',
          monthlyRequests: 40000,
          avgInputTokens: 1200,
          avgOutputTokens: 350,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixPct: 60,
          batchablePct: 0,
          inferredFields: ['avgInputTokens', 'avgOutputTokens'],
        },
      ],
      clarificationQuestions: ['How long is your average system prompt?'],
    });
    expect(parsed.success).toBe(true);
  });

  it('2. rejects malformed AI intake JSON with invalid provider or negative requests', () => {
    const parsed = aiIntakeResponseSchema.safeParse({
      workloads: [
        {
          id: 'w1',
          label: 'Bad line',
          provider: 'unknown-provider',
          modelId: 'fake',
          monthlyRequests: -50,
          avgInputTokens: 100,
          avgOutputTokens: 100,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixPct: 150,
          batchablePct: 0,
        },
      ],
    });
    expect(parsed.success).toBe(false);
  });

  it('3. rejects model IDs that are not in the supported catalog', () => {
    const parsed = aiIntakeResponseSchema.safeParse({
      workloads: [
        {
          id: 'w1',
          label: 'Customer support bot',
          provider: 'openai',
          modelId: 'made-up-model',
          monthlyRequests: 40000,
          avgInputTokens: 1200,
          avgOutputTokens: 350,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixPct: 60,
          batchablePct: 0,
        },
      ],
    });

    expect(parsed.success).toBe(false);
  });

  it('4. rejects a model selected under the wrong provider', () => {
    const parsed = aiIntakeResponseSchema.safeParse({
      workloads: [
        {
          id: 'w1',
          label: 'Customer support bot',
          provider: 'anthropic',
          modelId: 'openai-gpt-4.1',
          monthlyRequests: 40000,
          avgInputTokens: 1200,
          avgOutputTokens: 350,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixPct: 60,
          batchablePct: 0,
        },
      ],
    });

    expect(parsed.success).toBe(false);
  });

  it('5. validates lead capture email format', () => {
    expect(
      leadCaptureSchema.safeParse({
        reportId: 'tw_12345',
        email: 'not-an-email',
      }).success
    ).toBe(false);

    expect(
      leadCaptureSchema.safeParse({
        reportId: 'tw_12345',
        email: 'founder@example.com',
        companyName: 'Acme Corp',
      }).success
    ).toBe(true);
  });
});
