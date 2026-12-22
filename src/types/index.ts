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
  /** Input ke 1 million tokens ka USD price */
  inputPerMillion: number;
  /** Output ke 1 million tokens ka USD price */
  outputPerMillion: number;
  /** Cached input ke 1 million tokens ka price */
  cachedInputPerMillion: number | null;
  /** Batch API discount, jaise 0.5 matlab 50% */
  batchDiscount: number | null;
  /** Is tier par model ke liye suitable tasks */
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
  /** 0 se 100 ke beech */
  repeatedPrefixPct: number;
  /** 0 se 100 ke beech */
  batchablePct: number;
  /** AI ne jo fields guess ki hain */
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
