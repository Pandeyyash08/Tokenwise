import { z } from 'zod';
import { getModelById } from '@/lib/pricing/models';

export const providerIdSchema = z.enum([
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'groq',
]);

export const taskTypeSchema = z.enum([
  'chat',
  'classification',
  'summarization',
  'code',
  'rag',
  'agentic',
]);

export const qualityRequirementSchema = z.enum([
  'frontier',
  'good_enough',
  'cheapest',
]);

export const workloadLineSchema = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1).max(120),
    provider: providerIdSchema,
    modelId: z.string().min(1),
    monthlyRequests: z.number().int().min(1).max(1_000_000_000),
    avgInputTokens: z.number().int().min(1).max(2_000_000),
    avgOutputTokens: z.number().int().min(1).max(200_000),
    taskType: taskTypeSchema,
    qualityRequirement: qualityRequirementSchema,
    repeatedPrefixPct: z.number().min(0).max(100),
    batchablePct: z.number().min(0).max(100),
    inferredFields: z.array(z.string()).optional(),
  })
  .superRefine((workload, ctx) => {
    const model = getModelById(workload.modelId);

    if (!model) {
      ctx.addIssue({
        code: 'custom',
        path: ['modelId'],
        message: 'Choose a supported model.',
      });
      return;
    }

    if (model.provider !== workload.provider) {
      ctx.addIssue({
        code: 'custom',
        path: ['provider'],
        message: 'The selected model does not belong to this provider.',
      });
    }
  });

export const aiIntakeRequestSchema = z.object({
  description: z.string().trim().min(10, 'Please describe your workload in at least 10 characters.').max(2000),
});

export const aiIntakeResponseSchema = z.object({
  workloads: z.array(workloadLineSchema).min(1).max(10),
  clarificationQuestions: z.array(z.string()).default([]),
});

export const leadCaptureSchema = z.object({
  reportId: z.string().min(1),
  email: z.string().email('Please enter a valid email address.'),
  companyName: z.string().max(120).optional().or(z.literal('')),
  jobRole: z.string().max(120).optional().or(z.literal('')),
  spendBand: z
    .enum(['under_500', '500_2k', '2k_10k', '10k_50k', 'over_50k'])
    .optional(),
  wantPriceAlerts: z.boolean().optional(),
});
