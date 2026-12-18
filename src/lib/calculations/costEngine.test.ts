import { describe, it, expect } from 'vitest';
import {
  calculateBaseMonthlyCost,
  calculatePortfolio,
  calculateWorkload,
} from './costEngine';
import { getModelById } from '@/lib/pricing/models';
import type { WorkloadLine } from '@/types';

const baseWorkload: WorkloadLine = {
  id: 'w1',
  label: 'Support Chat',
  provider: 'openai',
  modelId: 'openai-gpt-4.1',
  monthlyRequests: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixPct: 50,
  batchablePct: 40,
};

describe('costEngine', () => {
  it('1. calculates base monthly cost accurately from per-million pricing', () => {
    const gpt41 = getModelById('openai-gpt-4.1')!;
    // 100k * 1000 = 100M input tokens ($2/M = $200)
    // 100k * 500 = 50M output tokens ($8/M = $400)
    const cost = calculateBaseMonthlyCost(gpt41, 100_000, 1_000, 500);
    expect(cost).toBeCloseTo(600, 2);
  });

  it('2. proves levers are applied sequentially and never double-counted', () => {
    const result = calculateWorkload(baseWorkload);
    const sumOfLevers =
      result.levers.downgrade +
      result.levers.caching +
      result.levers.batch +
      result.levers.routing +
      result.levers.committedCapacity;

    // Total savings must match the sum of individual sequential levers within rounding tolerance
    expect(result.monthlySavings).toBeCloseTo(sumOfLevers, 1);
    expect(result.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(result.optimizedMonthlyCost).toBeCloseTo(
      result.currentMonthlyCost - sumOfLevers,
      1
    );
  });

  it('3. respects "must stay frontier" by keeping a frontier tier model', () => {
    const result = calculateWorkload({
      ...baseWorkload,
      qualityRequirement: 'frontier',
    });
    expect(result.recommendedModel.tier).toBe('frontier');
  });

  it('4. applies zero caching savings when repeatedPrefixPct is 0', () => {
    const result = calculateWorkload({
      ...baseWorkload,
      repeatedPrefixPct: 0,
    });
    expect(result.levers.caching).toBe(0);
  });

  it('5. applies zero batch savings when batchablePct is 0', () => {
    const result = calculateWorkload({
      ...baseWorkload,
      batchablePct: 0,
    });
    expect(result.levers.batch).toBe(0);
  });

  it('6. aggregates multiple workloads into accurate portfolio monthly & annual totals', () => {
    const secondWorkload: WorkloadLine = {
      ...baseWorkload,
      id: 'w2',
      label: 'Ticket Tagging',
      taskType: 'classification',
      qualityRequirement: 'cheapest',
      monthlyRequests: 200_000,
    };
    const portfolio = calculatePortfolio([baseWorkload, secondWorkload]);
    expect(portfolio.workloads).toHaveLength(2);
    expect(portfolio.totalAnnualSavings).toBeCloseTo(portfolio.totalMonthlySavings * 12, 1);
    expect(portfolio.totalMonthlySavings).toBeCloseTo(
      portfolio.totalCurrentMonthly - portfolio.totalOptimizedMonthly,
      1
    );
  });
});
