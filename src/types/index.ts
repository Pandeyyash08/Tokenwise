export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'groq';

export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarization'
  | 'code'
  | 'rag'
  | 'agentic';

export type QualityRequirement =
  | 'frontier'
  | 'good_enough'
  | 'cheapest';

export type QualityTier = 'frontier' | 'mid' | 'small';

export interface ModelPricing {
  id: string;
  provider: ProviderId;
  providerLabel: string;
  name: string;
  tier: QualityTier;
  /** USD per 1M input tokens */
  inputPerMillion: number;
  /** USD per 1M output tokens */
  outputPerMillion: number;
  /** USD per 1M cached input read tokens (null if unsupported) */
  cachedInputPerMillion: number | null;
  /** Discount fraction for batch API (e.g. 0.5 = 50% off; null if unsupported) */
  batchDiscount: number | null;
  /** Task types this model is suitable for at its tier */
  supportedTasks: TaskType[];
  sourceUrl: string;
  lastVerified: string;
  isIllustrative?: boolean;
  tierNote: string;
}

export interface WorkloadLine {
  id: string;
  label: string;
  provider: ProviderId;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** 0 to 100 */
  repeatedPrefixPct: number;
  /** 0 to 100 */
  batchablePct: number;
  /** Fields inferred by AI intake (for UI confirmation badges) */
  inferredFields?: string[];
}

export interface LeverBreakdown {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committedCapacity: number;
}

export interface ModelAlternative {
  model: ModelPricing;
  estimatedMonthlyCost: number;
  monthlySavingsVsCurrent: number;
  tradeOff: string;
}

export interface WorkloadResult {
  workload: WorkloadLine;
  currentModel: ModelPricing;
  recommendedModel: ModelPricing;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  savingsPercentage: number;
  levers: LeverBreakdown;
  topAlternatives: ModelAlternative[];
  explanation: string;
  routingAssumedSplitPct: number;
}

export interface PortfolioResult {
  workloads: WorkloadResult[];
  totalCurrentMonthly: number;
  totalOptimizedMonthly: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsPercentage: number;
  totalLevers: LeverBreakdown;
}
