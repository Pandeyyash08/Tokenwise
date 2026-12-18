import { MODEL_CATALOG, getModelById } from '@/lib/pricing/models';
import type {
  ModelAlternative,
  ModelPricing,
  PortfolioResult,
  QualityRequirement,
  QualityTier,
  TaskType,
  WorkloadLine,
  WorkloadResult,
} from '@/types';

/** Documented flat assumed discount for Meterline committed capacity */
export const COMMITTED_CAPACITY_DISCOUNT = 0.2;

/**
 * Documented smart-routing split (% of remaining traffic routed to a small model)
 * only applied when a workload stays on a frontier/mid model.
 */
export const ROUTING_SPLIT_BY_TASK: Record<TaskType, number> = {
  chat: 0.4,
  classification: 0.6,
  summarization: 0.35,
  code: 0.2,
  rag: 0.3,
  agentic: 0.15,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Allowed quality tiers based on the user's requirement */
function getEligibleTiers(requirement: QualityRequirement): QualityTier[] {
  if (requirement === 'frontier') return ['frontier'];
  if (requirement === 'good_enough') return ['frontier', 'mid'];
  return ['frontier', 'mid', 'small'];
}

/** Base monthly cost without caching, batching, routing, or committed capacity */
export function calculateBaseMonthlyCost(
  model: ModelPricing,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const inputCost = (monthlyRequests * avgInputTokens * model.inputPerMillion) / 1_000_000;
  const outputCost = (monthlyRequests * avgOutputTokens * model.outputPerMillion) / 1_000_000;
  return inputCost + outputCost;
}

/** Pick the cheapest small model suitable for routing */
function getRoutingTargetModel(taskType: TaskType): ModelPricing | undefined {
  const smallModels = MODEL_CATALOG.filter(
    (m) => m.tier === 'small' && m.supportedTasks.includes(taskType)
  );
  if (smallModels.length === 0) {
    return MODEL_CATALOG.filter((m) => m.tier === 'small').sort(
      (a, b) => a.inputPerMillion + a.outputPerMillion - (b.inputPerMillion + b.outputPerMillion)
    )[0];
  }
  return smallModels.sort(
    (a, b) => a.inputPerMillion + a.outputPerMillion - (b.inputPerMillion + b.outputPerMillion)
  )[0];
}

/**
 * Deterministic sequential cost optimization for a single workload line.
 * Order (prevents double-counting):
 *   1. Current baseline monthly cost
 *   2. Model downgrade (cheapest eligible model meeting task + quality tier)
 *   3. Prompt caching (on the SELECTED model, using its actual cache-read price)
 *   4. Batch pricing (only on batchable share of the SELECTED model's remaining cost)
 *   5. Smart routing (only on non-batchable remaining share if still on frontier/mid)
 *   6. Committed capacity (flat 20% off remaining eligible spend)
 */
export function calculateWorkload(workload: WorkloadLine): WorkloadResult {
  const currentModel = getModelById(workload.modelId) ?? MODEL_CATALOG[0];
  const currentMonthlyCost = calculateBaseMonthlyCost(
    currentModel,
    workload.monthlyRequests,
    workload.avgInputTokens,
    workload.avgOutputTokens
  );

  // Eligible models for this task & quality requirement
  const eligibleTiers = getEligibleTiers(workload.qualityRequirement);
  const eligibleModels = MODEL_CATALOG.filter(
    (m) => eligibleTiers.includes(m.tier) && m.supportedTasks.includes(workload.taskType)
  );

  // Rank eligible models by base monthly cost
  const rankedModels = (eligibleModels.length > 0 ? eligibleModels : [currentModel])
    .map((model) => ({
      model,
      cost: calculateBaseMonthlyCost(
        model,
        workload.monthlyRequests,
        workload.avgInputTokens,
        workload.avgOutputTokens
      ),
    }))
    .sort((a, b) => a.cost - b.cost);

  // Step 2: Model Downgrade
  const bestCandidate = rankedModels[0];
  const recommendedModel = bestCandidate.cost < currentMonthlyCost ? bestCandidate.model : currentModel;
  const recommendedBaseCost =
    bestCandidate.cost < currentMonthlyCost ? bestCandidate.cost : currentMonthlyCost;
  const downgradeSavings = Math.max(0, currentMonthlyCost - recommendedBaseCost);
  let remainingCost = recommendedBaseCost;

  // Step 3: Prompt Caching (on recommendedModel only)
  let cachingSavings = 0;
  const prefixFraction = Math.min(100, Math.max(0, workload.repeatedPrefixPct)) / 100;
  if (
    prefixFraction > 0 &&
    recommendedModel.cachedInputPerMillion !== null &&
    recommendedModel.cachedInputPerMillion < recommendedModel.inputPerMillion
  ) {
    const inputCostPerReq =
      (workload.avgInputTokens * recommendedModel.inputPerMillion) / 1_000_000;
    const cachedDeltaPerReq =
      (workload.avgInputTokens *
        prefixFraction *
        (recommendedModel.inputPerMillion - recommendedModel.cachedInputPerMillion)) /
      1_000_000;
    cachingSavings = Math.min(remainingCost, Math.max(0, cachedDeltaPerReq * workload.monthlyRequests));
    // Guard against floating point quirks
    if (inputCostPerReq === 0) cachingSavings = 0;
    remainingCost -= cachingSavings;
  }

  // Step 4: Batch Pricing (applied only to batchable share of remaining cost)
  let batchSavings = 0;
  const batchFraction = Math.min(100, Math.max(0, workload.batchablePct)) / 100;
  if (batchFraction > 0 && recommendedModel.batchDiscount && recommendedModel.batchDiscount > 0) {
    batchSavings = remainingCost * batchFraction * recommendedModel.batchDiscount;
    remainingCost -= batchSavings;
  }

  // Step 5: Smart Routing (only on non-batchable remaining share if not already small tier)
  let routingSavings = 0;
  let routingAssumedSplitPct = 0;
  const nonBatchFraction = 1 - batchFraction;
  if (recommendedModel.tier !== 'small' && nonBatchFraction > 0) {
    const routingTarget = getRoutingTargetModel(workload.taskType);
    if (routingTarget) {
      const targetBaseCost = calculateBaseMonthlyCost(
        routingTarget,
        workload.monthlyRequests,
        workload.avgInputTokens,
        workload.avgOutputTokens
      );
      if (targetBaseCost < recommendedBaseCost) {
        const split = ROUTING_SPLIT_BY_TASK[workload.taskType];
        routingAssumedSplitPct = Math.round(split * 100);
        const unitSavingsRatio = 1 - targetBaseCost / recommendedBaseCost;
        routingSavings = remainingCost * nonBatchFraction * split * unitSavingsRatio;
        remainingCost -= routingSavings;
      }
    }
  }

  // Step 6: Committed Capacity (flat 20% off remaining spend)
  const committedCapacitySavings = remainingCost * COMMITTED_CAPACITY_DISCOUNT;
  remainingCost -= committedCapacitySavings;

  const optimizedMonthlyCost = Math.max(0, remainingCost);
  const monthlySavings = Math.max(0, currentMonthlyCost - optimizedMonthlyCost);
  const savingsPercentage =
    currentMonthlyCost > 0 ? (monthlySavings / currentMonthlyCost) * 100 : 0;

  // Top 3 model alternatives (excluding current if possible, always sorted by cheapest)
  const topAlternatives: ModelAlternative[] = rankedModels.slice(0, 3).map(({ model, cost }) => ({
    model,
    estimatedMonthlyCost: round2(cost),
    monthlySavingsVsCurrent: round2(currentMonthlyCost - cost),
    tradeOff: model.tierNote,
  }));

  const explanation =
    recommendedModel.id === currentModel.id
      ? `Staying on ${currentModel.name} is already the lowest-cost option for your quality tier; savings come from caching, batching, routing, and committed capacity.`
      : `Switching from ${currentModel.name} to ${recommendedModel.name} cuts baseline spend by $${round2(
          downgradeSavings
        ).toLocaleString()}/mo while meeting your "${workload.qualityRequirement.replace('_', ' ')}" quality requirement.`;

  return {
    workload,
    currentModel,
    recommendedModel,
    currentMonthlyCost: round2(currentMonthlyCost),
    optimizedMonthlyCost: round2(optimizedMonthlyCost),
    monthlySavings: round2(monthlySavings),
    savingsPercentage: round2(savingsPercentage),
    levers: {
      downgrade: round2(downgradeSavings),
      caching: round2(cachingSavings),
      batch: round2(batchSavings),
      routing: round2(routingSavings),
      committedCapacity: round2(committedCapacitySavings),
    },
    topAlternatives,
    explanation,
    routingAssumedSplitPct,
  };
}

export function calculatePortfolio(workloads: WorkloadLine[]): PortfolioResult {
  const results = workloads.map(calculateWorkload);
  const totalCurrentMonthly = round2(
    results.reduce((sum, r) => sum + r.currentMonthlyCost, 0)
  );
  const totalOptimizedMonthly = round2(
    results.reduce((sum, r) => sum + r.optimizedMonthlyCost, 0)
  );
  const totalMonthlySavings = round2(totalCurrentMonthly - totalOptimizedMonthly);
  const totalAnnualSavings = round2(totalMonthlySavings * 12);
  const savingsPercentage =
    totalCurrentMonthly > 0 ? round2((totalMonthlySavings / totalCurrentMonthly) * 100) : 0;

  const totalLevers = results.reduce(
    (acc, r) => ({
      downgrade: round2(acc.downgrade + r.levers.downgrade),
      caching: round2(acc.caching + r.levers.caching),
      batch: round2(acc.batch + r.levers.batch),
      routing: round2(acc.routing + r.levers.routing),
      committedCapacity: round2(acc.committedCapacity + r.levers.committedCapacity),
    }),
    { downgrade: 0, caching: 0, batch: 0, routing: 0, committedCapacity: 0 }
  );

  return {
    workloads: results,
    totalCurrentMonthly,
    totalOptimizedMonthly,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsPercentage,
    totalLevers,
  };
}
